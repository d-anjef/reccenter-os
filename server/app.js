import express              from 'express'
import cors                 from 'cors'
import helmet               from 'helmet'
import cookieParser         from 'cookie-parser'
import 'dotenv/config'

import './config/cloudinary.js'

import errorHandler         from './middleware/errorHandler.middleware.js'
import { perCenterLimiter } from './middleware/rateLimiter.middleware.js'
import resolveTenant        from './middleware/tenant.middleware.js'

// ─── Module Routes ────────────────────────────────────────────────────────────
import authRoutes           from './modules/auth/auth.routes.js'
import userRoutes           from './modules/user/user.routes.js'
import centerRoutes         from './modules/center/center.routes.js'
import facilityRoutes       from './modules/facility/facility.routes.js'
import bookingRoutes        from './modules/booking/booking.routes.js'
import membershipRoutes     from './modules/membership/membership.routes.js'
import paymentRoutes        from './modules/payment/payment.routes.js'
import attendanceRoutes     from './modules/attendance/attendance.routes.js'
import trainerRoutes        from './modules/trainer/trainer.routes.js'
import notificationRoutes   from './modules/notification/notification.routes.js'
import reportRoutes         from './modules/report/report.routes.js'
import subscriptionRoutes   from './modules/subscription/subscription.routes.js'
import refundRoutes         from './modules/refund/refund.routes.js'
import walkinRoutes         from './modules/walkin/walkin.routes.js'
import shiftRoutes          from './modules/shift/shift.routes.js'
import promoRoutes          from './modules/promo/promo.routes.js'
import ratingRoutes         from './modules/rating/rating.routes.js'
import eventRoutes          from './modules/event/event.routes.js'


const app = express()

// ─── Security ─────────────────────────────────────────────────────────────────
app.use(helmet())

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (Postman, mobile apps, server-to-server)
    if (!origin) return callback(null, true)

    const allowedOrigins = [
      process.env.CLIENT_URL,
      'http://localhost:3000',
      'http://localhost:5173',
    ]

    // Allow exact matches
    if (allowedOrigins.includes(origin)) return callback(null, true)

    // Allow any *.reccenteros.com subdomain
    if (/^https?:\/\/[\w-]+\.reccenteros\.com$/.test(origin)) {
      return callback(null, true)
    }

    callback(new Error('Not allowed by CORS: ' + origin))
  },
  credentials   : true,
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Center-ID',
    'X-Tenant-Slug',
    'X-Custom-Domain',
  ],
  exposedHeaders: ['Authorization'],
  methods       : ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
}))



// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(cookieParser())

// ─── Per-Center Rate Limiting ─────────────────────────────────────────────────
app.use('/api/', perCenterLimiter)

// ─── Tenant Resolution (runs on every request) ────────────────────────────────
app.use('/api/', resolveTenant)

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth',          authRoutes)
app.use('/api/users',         userRoutes)
app.use('/api/centers',       centerRoutes)
app.use('/api/facilities',    facilityRoutes)
app.use('/api/bookings',      bookingRoutes)
app.use('/api/memberships',   membershipRoutes)
app.use('/api/payments',      paymentRoutes)
app.use('/api/attendance',    attendanceRoutes)
app.use('/api/trainers',      trainerRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/reports',       reportRoutes)
app.use('/api/subscriptions', subscriptionRoutes)
app.use('/api/refunds',       refundRoutes)
app.use('/api/walkin',        walkinRoutes)
app.use('/api/shifts',        shiftRoutes)
app.use('/api/promos',        promoRoutes)
app.use('/api/ratings',       ratingRoutes)
app.use('/api/events',        eventRoutes)

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'RecCenter API is running' })
})

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' })
})

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(errorHandler)

export default app