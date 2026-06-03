import mongoose from 'mongoose'

const loyaltySchema = new mongoose.Schema(
  {
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    
    futsalGamesPlayed : { type: Number, default: 0 },
    futsalFreeEarned  : { type: Number, default: 0 },
    futsalFreeUsed    : { type: Number, default: 0 },
    futsalFreeExpiry  : { type: String, default: null },

    history: [
      {
        date     : { type: Date, default: Date.now },
        action   : { type: String, enum: ['game_played', 'free_earned', 'free_used', 'expired'] },
        bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
      }
    ],
  },
  { timestamps: true }
)

loyaltySchema.index({ centerId: 1, memberId: 1 }, { unique: true })

const Loyalty = mongoose.model('Loyalty', loyaltySchema)
export default Loyalty