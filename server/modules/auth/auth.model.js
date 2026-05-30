import mongoose from 'mongoose'

const OTP_EXPIRY_MINUTES = 10

const otpSchema = new mongoose.Schema(
  {
    email: {
      type     : String,
      required : true,
      lowercase: true,
      trim     : true,
    },
    otp: {
      type    : String,
      required: true,
    },
    type: {
      type    : String,
      enum    : ['email_verification', 'company_verification', 'password_reset'],
      required: true,
    },
    expiresAt: {
      type   : Date,
      default: () => new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
    },
    attempts: { type: Number, default: 0  },
    isUsed  : { type: Boolean, default: false },
  },
  { timestamps: true }
)

otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
otpSchema.index({ email: 1, type: 1 })

const OTP = mongoose.model('OTP', otpSchema)
export default OTP