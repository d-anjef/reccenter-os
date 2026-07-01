import { RELIABILITY_TIERS } from '../../constants/paymentStatus.js'

const DEFAULT_DEPOSITS = {
  new      : 0,
  trusted  : 0,
  average  : 30,
  highRisk : 100,
}

const DEFAULT_HOLD_HOURS = {
  farFuture : 6,
  nearFuture: 3,
  sameDay   : 1,
  immediate : 0,
}

const DEFAULT_CUTOFF_MINUTES = 60

export const calculateRequiredDeposit = (member, slotPrice, center) => {
  const policy = center?.bookingPolicy?.deposits ?? DEFAULT_DEPOSITS
  const tier   = member?.reliability?.tier ?? RELIABILITY_TIERS.NEW

  const percentMap = {
    [RELIABILITY_TIERS.NEW]      : policy.new ?? 0,
    [RELIABILITY_TIERS.TRUSTED]  : policy.trusted ?? 0,
    [RELIABILITY_TIERS.AVERAGE]  : policy.average ?? 30,
    [RELIABILITY_TIERS.HIGH_RISK]: policy.highRisk ?? 100,
  }

  const percent = percentMap[tier] ?? 0
  return Math.round((slotPrice * percent) / 100)
}

export const calculateTentativeHoldHours = (slotDate, slotStartTime, center) => {
  const config = center?.bookingPolicy?.tentativeHoldHours ?? DEFAULT_HOLD_HOURS

  const slotMoment   = new Date(`${slotDate}T${slotStartTime}:00`)
  const hoursUntil   = (slotMoment.getTime() - Date.now()) / (1000 * 60 * 60)

  if (hoursUntil >= 24)  return config.farFuture
  if (hoursUntil >= 12)  return config.nearFuture
  if (hoursUntil >= 4)   return config.sameDay
  return config.immediate
}

export const getCancellationCutoffMinutes = (center) =>
  center?.bookingPolicy?.cancellationCutoffMinutes ?? DEFAULT_CUTOFF_MINUTES

export const isWithinCancellationCutoff = (booking, center) => {
  const cutoffMins = getCancellationCutoffMinutes(center)
  const slotMoment = new Date(`${booking.date}T${booking.startTime}:00`)
  const minutesUntilSlot = (slotMoment.getTime() - Date.now()) / (1000 * 60)
  return minutesUntilSlot < cutoffMins
}

export const classifyCancellationTiming = (booking) => {
  const slotMoment = new Date(`${booking.date}T${booking.startTime}:00`)
  const hoursUntilSlot = (slotMoment.getTime() - Date.now()) / (1000 * 60 * 60)

  if (hoursUntilSlot >= 24) return 'CANCELLED_EARLY'
  if (hoursUntilSlot >= 12) return 'CANCELLED_MEDIUM'
  if (hoursUntilSlot >= 1)  return 'CANCELLED_LATE'
  return 'CANCELLED_EMERGENCY'
}

const DEFAULT_PAYMENT_WINDOW_MINUTES = {
  farFuture : 15,
  nearFuture: 10,
  sameDay   : 5,
  immediate : 3,
}

export const calculatePaymentWindowMinutes = (slotDate, slotStartTime, center) => {
  const config = center?.bookingPolicy?.paymentWindowMinutes ?? DEFAULT_PAYMENT_WINDOW_MINUTES

  const slotMoment = new Date(`${slotDate}T${slotStartTime}:00`)
  const hoursUntil = (slotMoment.getTime() - Date.now()) / (1000 * 60 * 60)

  if (hoursUntil >= 24) return config.farFuture
  if (hoursUntil >= 12) return config.nearFuture
  if (hoursUntil >= 4)  return config.sameDay
  return config.immediate
}