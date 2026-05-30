import Redis from 'ioredis'

const redisClient = new Redis(process.env.REDIS_URL, {
  maxRetriesPerRequest: 3,
  retryStrategy: (times) => {
    if (times > 3) {
      console.error('Redis: max retries reached. Giving up.')
      return null
    }
    return Math.min(times * 200, 2000)
  },
})

redisClient.on('connect', () => console.log('Redis connected'))
redisClient.on('error',   (err) => console.error(`Redis error: ${err.message}`))

export default redisClient