import Loyalty  from './loyalty.model.js'
import ApiError from '../../utils/ApiError.js'

const GAMES_FOR_FREE = 10
const FREE_VALIDITY_DAYS = 30

export const trackFutsalGame = async (centerId, memberId, bookingId) => {
  let loyalty = await Loyalty.findOne({ centerId, memberId })

  if (!loyalty) {
    loyalty = await Loyalty.create({
      centerId,
      memberId,
      futsalGamesPlayed: 1,
      history: [{ action: 'game_played', bookingId }],
    })
  } else {
    loyalty.futsalGamesPlayed += 1
    loyalty.history.push({ action: 'game_played', bookingId })

    if (loyalty.futsalGamesPlayed % GAMES_FOR_FREE === 0) {
      loyalty.futsalFreeEarned += 1
      loyalty.futsalFreeExpiry = new Date(
        Date.now() + FREE_VALIDITY_DAYS * 24 * 60 * 60 * 1000
      ).toISOString().split('T')[0]

      loyalty.history.push({ action: 'free_earned', bookingId })
    }

    await loyalty.save()
  }

  return loyalty
}

export const useFreeGame = async (centerId, memberId, bookingId) => {
  const loyalty = await Loyalty.findOne({ centerId, memberId })

  if (!loyalty || loyalty.futsalFreeEarned <= loyalty.futsalFreeUsed) {
    throw new ApiError(400, 'No free games available')
  }

  if (loyalty.futsalFreeExpiry && loyalty.futsalFreeExpiry < new Date().toISOString().split('T')[0]) {
    throw new ApiError(400, 'Free game has expired')
  }

  loyalty.futsalFreeUsed += 1
  loyalty.history.push({ action: 'free_used', bookingId })
  await loyalty.save()

  return loyalty
}

export const getLoyaltyStatus = async (centerId, memberId) => {
  let loyalty = await Loyalty.findOne({ centerId, memberId })

  if (!loyalty) {
    loyalty = await Loyalty.create({ centerId, memberId })
  }

  const available = loyalty.futsalFreeEarned - loyalty.futsalFreeUsed
  const gamesUntilNext = GAMES_FOR_FREE - (loyalty.futsalGamesPlayed % GAMES_FOR_FREE)

  return {
    gamesPlayed: loyalty.futsalGamesPlayed,
    freeGamesAvailable: available,
    gamesUntilNextFree: gamesUntilNext,
    freeGameExpiry: loyalty.futsalFreeExpiry,
  }
}