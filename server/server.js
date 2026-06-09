import 'dotenv/config'
import http from 'http'
import { Server } from 'socket.io'

import app from './app.js'
import connectDB from './config/db.js'
import User from './modules/user/user.model.js'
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

const cleanupOldIndexes = async () => {
  try {
    const indexes = await User.collection.getIndexes()

    console.log('📋 Current indexes:', Object.keys(indexes))

    if (indexes.username_1) {
      await User.collection.dropIndex('username_1')
      console.log('✅ Dropped old username_1 index')
    }

    if (indexes.facebookId_1) {
      await User.collection.dropIndex('facebookId_1')
      console.log('✅ Dropped old facebookId_1 index')
    }
  } catch (err) {
    console.log('Index cleanup skipped:', err.message)
  }
}

const debugDB = async () => {
  try {
    const users = await User.find(
      {},
      {
        name: 1,
        email: 1,
        username: 1,
        role: 1,
        centerId: 1,
      }
    ).lean()

    console.log('📊 USERS IN DB:', users.length)

    users.forEach((u) => {
      console.log(
        '  -',
        u.role,
        '|',
        u.name,
        '|',
        u.email,
        '| username:',
        u.username,
        '| centerId:',
        u.centerId
      )
    })
  } catch (err) {
    console.error('Debug DB failed:', err.message)
  }
}

const boot = async () => {
  try {
    console.log('🚀 Starting RecCenterOS...')

    await connectDB()
    await cleanupOldIndexes()

    // Only debug in development
    if (process.env.NODE_ENV !== 'production') {
      await debugDB()
    }

    await import('./jobs/expireMemberships.job.js')

    httpServer.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`)
      console.log(`🌍 Environment: ${process.env.NODE_ENV}`)
    })
  } catch (error) {
    console.error('❌ Boot failed:', error)
    process.exit(1)
  }
}

const gracefulShutdown = async (signal) => {
  console.log(`\n🛑 ${signal} received. Shutting down gracefully...`)

  try {
    // Stop accepting new connections
    await new Promise((resolve) => {
      httpServer.close(() => {
        console.log('✅ HTTP server closed')
        resolve()
      })
    })

    // Close Socket.IO
    io.close(() => {
      console.log('✅ Socket.IO closed')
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