export const PAYMENT_STATUS = Object.freeze({
  PENDING                  : 'pending',
  PENDING_CASH             : 'pending_cash',
  PENDING_BANK_VERIFICATION: 'pending_bank_verification',
  COMPLETED                : 'completed',
  FAILED                   : 'failed',
  REJECTED                 : 'rejected',
  REFUNDED                 : 'refunded',
})

export const PAYMENT_METHODS = Object.freeze({
  ESEWA        : 'esewa',
  KHALTI       : 'khalti',
  CASH         : 'cash',
  BANK_TRANSFER: 'bank_transfer',
})

export const BOOKING_STATUS = Object.freeze({
  TENTATIVE                : 'tentative',
  PENDING_CASH             : 'pending_cash',
  PENDING                  : 'pending',
  PENDING_BANK_VERIFICATION: 'pending_bank_verification',
  CONFIRMED                : 'confirmed',
  CANCELLED                : 'cancelled',
  COMPLETED                : 'completed',
  NO_SHOW                  : 'no_show',
  REFUNDED                 : 'refunded',
})

export const ACTIVE_BOOKING_STATUSES = Object.freeze([
  'tentative', 'confirmed', 'pending', 'pending_cash', 'pending_bank_verification',
])

export const RELIABILITY_TIERS = Object.freeze({
  NEW       : 'new',
  TRUSTED   : 'trusted',
  AVERAGE   : 'average',
  HIGH_RISK : 'high_risk',
})

export const RELIABILITY_THRESHOLDS = Object.freeze({
  TRUSTED_MIN_SCORE   : 80,
  AVERAGE_MIN_SCORE   : 40,
  TRUSTED_MIN_BOOKINGS: 10,
})

export const SCORE_EVENTS = Object.freeze({
  COMPLETED_BOOKING     : 10,
  CANCELLED_EARLY       : 0,
  CANCELLED_MEDIUM      : -2,
  CANCELLED_LATE        : -5,
  CANCELLED_EMERGENCY   : -10,
  NO_SHOW               : -15,
})