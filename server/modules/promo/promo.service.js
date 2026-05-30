import Promo, { PromoUsage } from './promo.model.js'
import ApiError              from '../../utils/ApiError.js'
import { paginate }          from '../../utils/pagination.js'

export const createPromo = async (centerId, promoData) => {
  const existing = await Promo.findOne({
    centerId,
    code: promoData.code.toUpperCase(),
  })

  if (existing) throw new ApiError(409, 'Promo code already exists for this center')

  const promo = await Promo.create({
    ...promoData,
    centerId,
    code: promoData.code.toUpperCase(),
  })

  return promo
}

export const getPromos = async (centerId, query) => {
  const filter = { centerId }
  if (query.isActive !== undefined) {
    filter.isActive = query.isActive === 'true'
  }

  const totalCount            = await Promo.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const promos = await Promo.find(filter)
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean()

  return { promos, meta }
}

export const getPromoById = async (promoId, centerId) => {
  const promo = await Promo.findOne({ _id: promoId, centerId }).lean()
  if (!promo) throw new ApiError(404, 'Promo not found')
  return promo
}

export const updatePromo = async (promoId, centerId, updates) => {
  const allowedUpdates = [
    'type', 'value', 'applicableTo', 'minAmount',
    'maxUses', 'perMemberLimit', 'validFrom', 'validTo', 'isActive',
  ]

  const filteredUpdates = Object.fromEntries(
    Object.entries(updates).filter(([key]) => allowedUpdates.includes(key))
  )

  const promo = await Promo.findOneAndUpdate(
    { _id: promoId, centerId },
    filteredUpdates,
    { new: true }
  )

  if (!promo) throw new ApiError(404, 'Promo not found')
  return promo
}

export const deactivatePromo = async (promoId, centerId) => {
  const promo = await Promo.findOne({ _id: promoId, centerId })
  if (!promo) throw new ApiError(404, 'Promo not found')

  promo.isActive = false
  await promo.save()
  return promo
}

export const recordPromoUsage = async (promoId, memberId, paymentId) => {
  await PromoUsage.create({ promoId, memberId, paymentId })
  await Promo.findByIdAndUpdate(promoId, { $inc: { usedCount: 1 } })
}

export const getPromoUsage = async (promoId, centerId) => {
  const promo = await Promo.findOne({ _id: promoId, centerId }).lean()
  if (!promo) throw new ApiError(404, 'Promo not found')

  const usages = await PromoUsage.find({ promoId })
    .populate('memberId', 'name email')
    .sort({ usedAt: -1 })
    .lean()

  return { promo, usages }
}