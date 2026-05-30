import mongoose    from 'mongoose'
import Booking     from '../booking/booking.model.js'
import Payment     from '../payment/payment.model.js'
import Membership  from '../membership/membership.model.js'
import Attendance  from '../attendance/attendance.model.js'
import User        from '../user/user.model.js'
import ApiError    from '../../utils/ApiError.js'

export const getRevenueReport = async (centerId, { from, to, groupBy = 'day' }) => {
  if (!from || !to) throw new ApiError(400, 'Date range (from, to) is required')

  const centerObjectId = new mongoose.Types.ObjectId(centerId)

  const matchStage = {
    centerId : centerObjectId,
    status   : 'completed',
    createdAt: {
      $gte: new Date(from),
      $lte: new Date(to + 'T23:59:59.999Z'),
    },
  }

  const groupFormats = {
    day  : { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
    month: { $dateToString: { format: '%Y-%m',    date: '$createdAt' } },
  }

  const groupFormat = groupFormats[groupBy] ?? groupFormats.day

  const revenueByPeriod = await Payment.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id             : groupFormat,
        totalRevenue    : { $sum: '$amount' },
        totalVat        : { $sum: '$vatAmount' },
        transactionCount: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ])

  const revenueByMethod = await Payment.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id         : '$method',
        totalRevenue: { $sum: '$amount' },
        count       : { $sum: 1 },
      },
    },
  ])

  const revenueByReferenceType = await Payment.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id         : '$referenceType',
        totalRevenue: { $sum: '$amount' },
        count       : { $sum: 1 },
      },
    },
  ])

  const totalRevenue = revenueByPeriod.reduce(
    (sum, r) => sum + (r.totalRevenue ?? 0), 0
  )

  return { revenueByPeriod, revenueByMethod, revenueByReferenceType, totalRevenue }
}

export const getUtilizationReport = async (centerId, { from, to }) => {
  if (!from || !to) throw new ApiError(400, 'Date range is required')

  const centerObjectId = new mongoose.Types.ObjectId(centerId)

  const bookingsByFacility = await Booking.aggregate([
    {
      $match: {
        centerId: centerObjectId,
        date    : { $gte: from, $lte: to },
        status  : { $in: ['confirmed', 'completed'] },
      },
    },
    {
      $group: {
        _id          : '$facilityId',
        totalBookings: { $sum: 1 },
        totalRevenue : { $sum: '$amountPaid' },
      },
    },
    {
      $lookup: {
        from        : 'facilities',
        localField  : '_id',
        foreignField: '_id',
        as          : 'facility',
      },
    },
    { $unwind: { path: '$facility', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        facilityName : { $ifNull: ['$facility.name', 'Unknown'] },
        facilityType : { $ifNull: ['$facility.type', 'unknown'] },
        totalBookings: 1,
        totalRevenue : 1,
      },
    },
    { $sort: { totalBookings: -1 } },
  ])

  const hourlyHeatmap = await Booking.aggregate([
    {
      $match: {
        centerId: centerObjectId,
        date    : { $gte: from, $lte: to },
        status  : { $in: ['confirmed', 'completed'] },
      },
    },
    {
      $group: {
        _id  : { $substr: ['$startTime', 0, 2] },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ])

  return { bookingsByFacility, hourlyHeatmap }
}

export const getMemberReport = async (centerId, { from, to }) => {
  const centerObjectId = new mongoose.Types.ObjectId(centerId)

  const dateFilter = from && to ? {
    $gte: new Date(from),
    $lte: new Date(to + 'T23:59:59.999Z'),
  } : undefined

  const memberFilter = { centerId: centerObjectId, role: 'member' }
  if (dateFilter) memberFilter.createdAt = dateFilter

  const newMembersCount = await User.countDocuments(memberFilter)

  const activeMemberships = await Membership.countDocuments({
    centerId: centerObjectId,
    status  : 'active',
  })

  const expiredMemberships = await Membership.countDocuments({
    centerId: centerObjectId,
    status  : 'expired',
  })

  const membersByMonth = await User.aggregate([
    { $match: { centerId: centerObjectId, role: 'member' } },
    {
      $group: {
        _id  : { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $limit: 12 },
  ])

  return { newMembersCount, activeMemberships, expiredMemberships, membersByMonth }
}

export const getAttendanceReport = async (centerId, { from, to, facilityId }) => {
  if (!from || !to) throw new ApiError(400, 'Date range is required')

  const centerObjectId = new mongoose.Types.ObjectId(centerId)

  const matchFilter = {
    centerId   : centerObjectId,
    checkInTime: {
      $gte: new Date(from),
      $lte: new Date(to + 'T23:59:59.999Z'),
    },
  }

  if (facilityId) {
    matchFilter.facilityId = new mongoose.Types.ObjectId(facilityId)
  }

  const attendanceByDay = await Attendance.aggregate([
    { $match: matchFilter },
    {
      $group: {
        _id  : { $dateToString: { format: '%Y-%m-%d', date: '$checkInTime' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ])

  const attendanceByFacility = await Attendance.aggregate([
    { $match: matchFilter },
    {
      $group: {
        _id  : '$facilityId',
        count: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from        : 'facilities',
        localField  : '_id',
        foreignField: '_id',
        as          : 'facility',
      },
    },
    { $unwind: { path: '$facility', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        facilityName: { $ifNull: ['$facility.name', 'Unknown'] },
        facilityType: { $ifNull: ['$facility.type', 'unknown'] },
        count       : 1,
      },
    },
    { $sort: { count: -1 } },
  ])

  const totalAttendance = attendanceByDay.reduce(
    (sum, d) => sum + (d.count ?? 0), 0
  )

  return { attendanceByDay, attendanceByFacility, totalAttendance }
}