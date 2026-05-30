import 'dotenv/config'
import http        from 'http'
import { Server }  from 'socket.io'
import app         from './app.js'
import connectDB   from './config/db.js'

const PORT       = process.env.PORT || 5000
const httpServer = http.createServer(app)

export const io = new Server(httpServer, {
  cors: {
    origin     : process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  },
})

io.on('connection', (socket) => {
  const userId = socket.handshake.query.userId
  if (userId) socket.join('user:' + userId)
  socket.on('disconnect', () => {})
})

const boot = async () => {
  try {
    await connectDB()

    // Load cron jobs after DB connected
    await import('./jobs/expireMemberships.job.js')
    await import('./jobs/sendReminders.job.js')
    await import('./jobs/cleanupTokens.job.js')
    await import('./jobs/checkSubscriptions.job.js')
    await import('./jobs/autoCancelCash.job.js')
    await import('./jobs/sendRatingPrompts.job.js')

    httpServer.listen(PORT, () => {
      console.log('Server running on port ' + PORT + ' [' + process.env.NODE_ENV + ']')
      console.log('Health: http://localhost:' + PORT + '/health')
    })
  } catch (error) {
    console.error('Boot failed:', error.message)
    process.exit(1)
  }
}

boot()