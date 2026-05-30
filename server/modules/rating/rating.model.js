import mongoose from 'mongoose'

const ratingSchema = new mongoose.Schema(
  {
    centerId  : { type: mongoose.Schema.Types.ObjectId, ref: 'Center',   required: true },
    facilityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Facility', required: true },
    memberId  : { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
    bookingId : { type: mongoose.Schema.Types.ObjectId, ref: 'Booking',  required: true },

    rating  : { type: Number, required: true, min: 1, max: 5 },
    comment : { type: String, trim: true, default: '' },
    isPublic: { type: Boolean, default: true },

    ownerResponse  : { type: String, trim: true, default: null },
    ownerRespondedAt: { type: Date, default: null },
  },
  { timestamps: true }
)

ratingSchema.index({ centerId  : 1 })
ratingSchema.index({ facilityId: 1 })
ratingSchema.index({ memberId  : 1 })
ratingSchema.index({ bookingId : 1 }, { unique: true })

const Rating = mongoose.model('Rating', ratingSchema)
export default Rating