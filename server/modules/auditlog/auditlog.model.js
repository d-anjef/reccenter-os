import mongoose from 'mongoose'

const auditLogSchema = new mongoose.Schema(
  {
    centerId  : { type: mongoose.Schema.Types.ObjectId, ref: 'Center', default: null },
    actorId   : { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },
    action    : { type: String, required: true },
    resource  : { type: String, required: true },
    resourceId: { type: mongoose.Schema.Types.ObjectId, default: null },
    meta      : { type: mongoose.Schema.Types.Mixed,    default: {} },
    ipAddress : { type: String, default: null },
  },
  { timestamps: true }
)

auditLogSchema.index({ centerId: 1, createdAt: -1 })
auditLogSchema.index({ actorId : 1 })
auditLogSchema.index({ action  : 1 })

const AuditLogLegacy = mongoose.model('AuditLogLegacy', auditLogSchema)
export default AuditLogLegacy