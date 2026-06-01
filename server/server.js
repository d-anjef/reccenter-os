import 'dotenv/config'
import http from 'http'
import { Server } from 'socket.io'

import app from './app.js'
import connectDB from './config/db.js'
import User from './modules/user/user.model.js'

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
    console.log('🚀 Starting server...')

    // CONNECT TO MONGODB FIRST
    await connectDB()

    // ONLY AFTER DB CONNECTION
    await cleanupOldIndexes()

    // DEBUG USERS
    await debugDB()

    // LOAD CRON JOBS
    await import('./jobs/expireMemberships.job.js')

    httpServer.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('❌ Boot failed:', error)
    process.exit(1)
  }
}

boot()