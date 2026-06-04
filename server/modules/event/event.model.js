import mongoose from 'mongoose'

const EVENT_STATUSES = ['scheduled', 'ongoing', 'completed', 'cancelled']
const BLOCK_TYPES = ['full_day', 'time_range']

const eventSchema = new mongoose.Schema(
  {
    centerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Center',
      required: true,
    },
    facilityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Facility',
      required: true,
    },

    name: { type: String, required: true, trim: true, maxLength: 120 },
    description: { type: String, trim: true, default: '', maxLength: 1000 },
    posterImage: { type: String, default: null }, // Cloudinary URL

    // Date range
    startDate: { type: String, required: true }, // YYYY-MM-DD
    endDate: { type: String, required: true },

    // Block type: full day OR specific hours
    blockType: { type: String, enum: BLOCK_TYPES, default: 'full_day' },
    startTime: { type: String, default: null }, // HH:MM (only for time_range)
    endTime: { type: String, default: null },

    // Event details (optional)
    organizer: { type: String, trim: true, default: '' },
    contactPhone: { type: String, trim: true, default: '' },
    contactEmail: { type: String, trim: true, default: '' },
    registrationFee: { type: Number, default: 0, min: 0 },
    maxParticipants: { type: Number, default: null, min: 1 },
    registrationLink: { type: String, default: '' }, // External link (Google Form, etc.)

    status: { type: String, enum: EVENT_STATUSES, default: 'scheduled' },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
)

eventSchema.index({ centerId: 1 })
eventSchema.index({ facilityId: 1, startDate: 1, endDate: 1 })
eventSchema.index({ centerId: 1, status: 1 })

// Pre-save: validate dates
eventSchema.pre('save', function (next) {
  if (this.endDate < this.startDate) {
    return next(new Error('End date must be on or after start date'))
  }
  if (this.blockType === 'time_range' && (!this.startTime || !this.endTime)) {
    return next(new Error('Time range events require startTime and endTime'))
  }
  next()
})

const Event = mongoose.model('Event', eventSchema)
export default Event