import AuditLog from './auditlog.model.js'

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
    await AuditLog.create({ centerId, actorId, action, resource, resourceId, meta, ipAddress })
  } catch {
    // Non-critical — never throw from audit logging
  }
}