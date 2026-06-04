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
  PENDING_CASH             : 'pending_cash',
  PENDING                  : 'pending',
  PENDING_BANK_VERIFICATION: 'pending_bank_verification',
  CONFIRMED                : 'confirmed',
  CANCELLED                : 'cancelled',
  COMPLETED                : 'completed',
  REFUNDED                 : 'refunded',
})

// Helper: statuses that "hold" a slot (block other bookings)
export const ACTIVE_BOOKING_STATUSES = Object.freeze([
  'confirmed', 'pending', 'pending_cash', 'pending_bank_verification',
])