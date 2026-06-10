import 'dotenv/config'
import http from 'http'
import { Server } from 'socket.io'

import app from './app.js'
import connectDB from './config/db.js'
import { closeBrowser } from './shared/pdf/pdf.service.js'

const PORT = process.env.PORT || 5000

const httpServer = http.createServer(app)

export const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  },
})

io.on('connection', (socket) => {
  const userId = socket.handshake.query.userId

  if (userId) {
    socket.join(`user:${userId}`)
  }

  socket.on('disconnect', () => {})
})

const boot = async () => {
  try {
    console.log('🚀 Starting RecCenterOS...')

    await connectDB()

    // Start background jobs
    await import('./jobs/expireMemberships.job.js')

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

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
process.on('SIGINT', () => gracefulShutdown('SIGINT'))

boot()