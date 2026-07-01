import mongoose from 'mongoose'

const broadcastSchema = new mongoose.Schema(
  {
    centerId: {
      type    : mongoose.Schema.Types.ObjectId,
      ref     : 'Center',
      required: true,
      index   : true,
    },

    sentBy: {
      type    : mongoose.Schema.Types.ObjectId,
      ref     : 'User',
      required: true,
    },

    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },

    audienceFilter: {
      type: String,
      enum: ['all', 'active', 'trusted', 'inactive_30d', 'facility'],
      default: 'all',
    },

    facilityTypes: { type: [String], default: [] },

    channels: {
      email: { type: Boolean, default: true  },
      push : { type: Boolean, default: false },
    },

    stats: {
      total    : { type: Number, default: 0 },
      sent     : { type: Number, default: 0 },
      failed   : { type: Number, default: 0 },
      pushSent : { type: Number, default: 0 },
    },

    status: {
      type   : String,
      enum   : ['draft', 'sending', 'completed', 'failed'],
      default: 'draft',
      index  : true,
    },

    startedAt : { type: Date, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
)

broadcastSchema.index({ centerId: 1, createdAt: -1 })

const Broadcast = mongoose.model('Broadcast', broadcastSchema)
export default Broadcast