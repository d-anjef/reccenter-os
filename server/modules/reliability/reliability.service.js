import User from '../user/user.model.js'
import {
  RELIABILITY_TIERS,
  RELIABILITY_THRESHOLDS,
  SCORE_EVENTS,
} from '../../constants/paymentStatus.js'

const clampScore = (n) => Math.max(0, Math.min(100, n))

const computeTier = (user) => {
  if (user.reliability?.manuallyTier) return user.reliability.tier

  const score    = user.reliability?.score ?? 50
  const completed = user.reliability?.completedCount ?? 0
  const noShows   = user.reliability?.noShowCount ?? 0

  if (noShows >= 2) return RELIABILITY_TIERS.HIGH_RISK
  if (completed >= RELIABILITY_THRESHOLDS.TRUSTED_MIN_BOOKINGS && score >= RELIABILITY_THRESHOLDS.TRUSTED_MIN_SCORE) {
    return RELIABILITY_TIERS.TRUSTED
  }
  if (completed === 0) return RELIABILITY_TIERS.NEW
  if (score >= RELIABILITY_THRESHOLDS.AVERAGE_MIN_SCORE) return RELIABILITY_TIERS.AVERAGE
  return RELIABILITY_TIERS.HIGH_RISK
}

export const adjustScore = async (memberId, event) => {
  const user = await User.findById(memberId)
  if (!user) return null

  const delta = SCORE_EVENTS[event] ?? 0
  const currentScore = user.reliability?.score ?? 50

  if (!user.reliability) user.reliability = {}
  user.reliability.score = clampScore(currentScore + delta)
  user.reliability.lastUpdatedAt = new Date()

  if (event === 'COMPLETED_BOOKING') user.reliability.completedCount = (user.reliability.completedCount ?? 0) + 1
  if (event === 'NO_SHOW')           user.reliability.noShowCount    = (user.reliability.noShowCount ?? 0) + 1
  if (event.startsWith('CANCELLED')) user.reliability.cancelledCount = (user.reliability.cancelledCount ?? 0) + 1

  user.reliability.tier = computeTier(user)
  user.markModified('reliability')
  await user.save()

  return user.reliability
}

export const setManualTier = async (memberId, tier, staffId) => {
  const user = await User.findById(memberId)
  if (!user) throw new Error('Member not found')

  if (!Object.values(RELIABILITY_TIERS).includes(tier)) {
    throw new Error('Invalid tier')
  }

  if (!user.reliability) user.reliability = {}
  user.reliability.tier = tier
  user.reliability.manuallyTier = true
  user.reliability.lastUpdatedAt = new Date()
  user.markModified('reliability')
  await user.save()

  return user.reliability
}

export const getMemberTier = (user) => {
  if (!user?.reliability) return RELIABILITY_TIERS.NEW
  return user.reliability.tier ?? RELIABILITY_TIERS.NEW
}