import mongoose from 'mongoose'

const attendanceSchema = new mongoose.Schema(
  {
    centerId: {
      type    : mongoose.Schema.Types.ObjectId,
      ref     : 'Center',
      required: true,
    },
    memberId: {
      type    : mongoose.Schema.Types.ObjectId,
      ref     : 'User',
      required: true,
    },
    facilityId: {
      type    : mongoose.Schema.Types.ObjectId,
      ref     : 'Facility',
      required: true,
    },
    bookingId: {
      type   : mongoose.Schema.Types.ObjectId,
      ref    : 'Booking',
      default: null,
    },
    checkInTime : { type: Date, required: true, default: Date.now },
    checkOutTime: { type: Date, default: null },
    method      : {
      type    : String,
      enum    : ['qr', 'manual', 'walkin'],
      required: true,
    },
    markedBy: {
      type    : mongoose.Schema.Types.ObjectId,
      ref     : 'User',
      required: true,
    },
    isCheckedOut     : { type: Boolean, default: false },
    studentIdVerified: { type: Boolean, default: false },
    notes            : { type: String, trim: true, default: '' },
  },
  { timestamps: true }
)

attendanceSchema.index({ centerId  : 1 })
attendanceSchema.index({ memberId  : 1 })
attendanceSchema.index({ facilityId: 1 })
attendanceSchema.index({ centerId  : 1, checkInTime: -1 })
attendanceSchema.index({ memberId  : 1, checkInTime: -1 })
attendanceSchema.index({ facilityId: 1, isCheckedOut: 1 })

const Attendance = mongoose.model('Attendance', attendanceSchema)
export default Attendance