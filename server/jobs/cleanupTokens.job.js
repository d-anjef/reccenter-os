import cron        from 'node-cron'
import redisClient from '../config/redis.js'

cron.schedule('0 3 * * *', async () => {
  console.log('[CRON] cleanupTokens — running')

  try {
    const keys = await redisClient.keys('bl:*')
    console.log('[CRON] Active blacklisted tokens in Redis:', keys.length)
  } catch (error) {
    console.error('[CRON] cleanupTokens error:', error.message)
  }
})