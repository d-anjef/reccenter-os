export const PAYMENT_STATUS = Object.freeze({
  PENDING     : 'pending',
  PENDING_CASH: 'pending_cash',
  COMPLETED   : 'completed',
  FAILED      : 'failed',
  REFUNDED    : 'refunded',
})

export const PAYMENT_METHODS = Object.freeze({
  ESEWA : 'esewa',
  KHALTI: 'khalti',
  CASH  : 'cash',
})

export const BOOKING_STATUS = Object.freeze({
  PENDING_CASH: 'pending_cash',
  PENDING     : 'pending',
  CONFIRMED   : 'confirmed',
  CANCELLED   : 'cancelled',
  COMPLETED   : 'completed',
  REFUNDED    : 'refunded',
})