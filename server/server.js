import 'dotenv/config'
import http from 'http'
import { Server } from 'socket.io'

import app from './app.js'
import connectDB from './config/db.js'
import { closeBrowser } from './shared/pdf/pdf.service.js'
import expireTentativesJob from './jobs/expireTentativeBookings.job.js'
import autoNoShowJob from './jobs/autoNoShow.job.js'
import bookingRemindersJob from './jobs/bookingReminders.job.js'
import waitlistOfferExpiryJob from './jobs/waitlistOfferExpiry.job.js'
import autoCancelJob from './jobs/autoCancelUnconfirmed.job.js'
import paymentWindowExpiryJob from './jobs/paymentWindowExpiry.job.js'

const PORT = process.env.PORT || 5000

const httpServer = http.createServer(app)

export const io = new Server(httpServer, {
  cors: {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true)

      const allowedOrigins = [
        'https://reccenteros.xyz',
        'https://www.reccenteros.xyz',
        'https://app.reccenteros.xyz',
        'http://localhost:3000',
        'http://localhost:3001',
        'http://localhost:5173',
        process.env.CLIENT_URL,
        process.env.MARKETING_URL,
      ].filter(Boolean)

      if (allowedOrigins.includes(origin)) return callback(null, true)

      // Tenant subdomains
      if (
        /^https:\/\/[\w-]+\.reccenteros\.xyz$/.test(origin) ||
        /^https:\/\/[\w-]+\.reccenteros\.com$/.test(origin) ||
        /^https?:\/\/[\w-]+\.localhost:\d+$/.test(origin)
      ) {
        return callback(null, true)
      }

      callback(new Error('Socket CORS blocked: ' + origin))
    },
    credentials: true,
    methods    : ['GET', 'POST'],
  },
})

const boot = async () => {
  try {
    console.log('🚀 Starting RecCenterOS...')

    await connectDB()

    // Start background jobs
    await import('./jobs/expireMemberships.job.js')
    await import('./jobs/autoCancelUnconfirmed.job.js') 

    httpServer.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`)
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`)
    })
  } catch (error) {
    console.error('❌ Boot failed:', error)
    process.exit(1)
  }
}

const gracefulShutdown = async (signal) => {
  console.log(`\n🛑 ${signal} received. Shutting down gracefully...`)

  try {
    // Stop accepting new HTTP connections
    await new Promise((resolve) => {
      httpServer.close(() => {
        console.log('✅ HTTP server closed')
        resolve()
      })
    })

    // Close Socket.IO
    await new Promise((resolve) => {
      io.close(() => {
        console.log('✅ Socket.IO closed')
        resolve()
      })
    })

    // Close Puppeteer browser used by PDF service
    await closeBrowser()
    console.log('✅ PDF browser closed')

    console.log('👋 Shutdown complete')
    process.exit(0)
  } catch (err) {
    console.error('❌ Shutdown error:', err)
    process.exit(1)
  }
}

///jobs
expireTentativesJob.start
autoNoShowJob.start()
bookingRemindersJob.start()
waitlistOfferExpiryJob.start()
autoCancelJob.start()
paymentWindowExpiryJob.start()



process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
process.on('SIGINT', () => gracefulShutdown('SIGINT'))

boot()