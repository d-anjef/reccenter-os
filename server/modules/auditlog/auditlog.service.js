// server/modules/auditlog/auditlog.service.js
import AuditLogLegacy from './auditlog.model.js'

export const auditLog = async ({
  centerId   = null,
  actorId,
  action,
  resource,
  resourceId = null,
  meta       = {},
  ipAddress  = null,
}) => {
  try {
    await AuditLogLegacy.create({ centerId, actorId, action, resource, resourceId, meta, ipAddress })
  } catch {
    // Non-critical
  }
}