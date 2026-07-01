// server/app.js
import express              from 'express'
import cors                 from 'cors'
import helmet               from 'helmet'
import cookieParser         from 'cookie-parser'
import 'dotenv/config'

import './config/cloudinary.js'

import errorHandler          from './middleware/errorHandler.middleware.js'
import { perCenterLimiter }  from './middleware/rateLimiter.middleware.js'
import resolveTenant         from './middleware/tenant.middleware.js'
import { checkSubscription } from './middleware/checkSubscription.js'

// ─── Routes ───────────────────────────────────────────────────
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
import superadminRoutes     from './modules/superadmin/superadmin.routes.js'
import domainRoutes         from './modules/domain/domain.routes.js'
import upgradeRequestRoutes from './modules/upgraderequest/upgradeRequest.routes.js'
import contactRoutes        from './modules/contact/contact.routes.js'
import pushRoutes           from './modules/push/push.routes.js'
import waitlistRoutes from './modules/waitlist/waitlist.routes.js'
import teamConfirmationRoutes from './modules/teamConfirmation/teamConfirmation.routes.js'
import broadcastRoutes from './modules/broadcast/broadcast.routes.js'


const app = express()

// ─── Security ─────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}))

// ─── Trust proxy (required for Render) ───────────────────────
app.set('trust proxy', 1)

// ─── CORS ─────────────────────────────────────────────────────
app.use(cors({
  origin: (origin, callback) => {
    // Allow no-origin (Postman, mobile apps, server-to-server)
    if (!origin) return callback(null, true)

    const allowedOrigins = [
      // Production
      'https://reccenteros.xyz',
      'https://www.reccenteros.xyz',
      'https://app.reccenteros.xyz',
      'https://reccenter-os.onrender.com',
      // Development
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:5173',
      // From env
      process.env.CLIENT_URL,
      process.env.MARKETING_URL,
    ].filter(Boolean)

    if (allowedOrigins.includes(origin)) return callback(null, true)

    // Tenant subdomains
    if (
      /^https:\/\/[\w-]+\.reccenteros\.xyz$/.test(origin)      ||
      /^https:\/\/[\w-]+\.app\.reccenteros\.xyz$/.test(origin) ||
      /^https?:\/\/[\w-]+\.reccenteros\.com$/.test(origin)     ||
      /^https?:\/\/[\w-]+\.localhost:\d+$/.test(origin)
    ) {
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
    'Cache-Control',
    'Pragma',
    'Expires',
    'If-Modified-Since',
    'If-None-Match',
    'Accept',
    'Origin',
    'X-Requested-With',
  ],
  exposedHeaders: ['Authorization', 'Set-Cookie'],
  methods       : ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  maxAge        : 600,
}))

// ─── Body Parsing ─────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(cookieParser())

// ─── No-cache for auth endpoints ──────────────────────────────
app.use(['/api/users/me', '/api/auth'], (req, res, next) => {
  res.set({
    'Cache-Control'    : 'no-store, no-cache, must-revalidate, private',
    'Pragma'           : 'no-cache',
    'Expires'          : '0',
    'Surrogate-Control': 'no-store',
  })
  next()
})

// ─── Rate Limiting ────────────────────────────────────────────
app.use('/api/', perCenterLimiter)

// ─── Tenant Resolution ────────────────────────────────────────
app.use('/api/', resolveTenant)

// ─── Subscription Enforcement ─────────────────────────────────
app.use('/api/', checkSubscription)

// ─── API Routes ───────────────────────────────────────────────
app.use('/api/auth',             authRoutes)
app.use('/api/users',            userRoutes)
app.use('/api/centers',          centerRoutes)
app.use('/api/facilities',       facilityRoutes)
app.use('/api/bookings',         bookingRoutes)
app.use('/api/memberships',      membershipRoutes)
app.use('/api/payments',         paymentRoutes)
app.use('/api/attendance',       attendanceRoutes)
app.use('/api/trainers',         trainerRoutes)
app.use('/api/notifications',    notificationRoutes)
app.use('/api/reports',          reportRoutes)
app.use('/api/subscriptions',    subscriptionRoutes)
app.use('/api/refunds',          refundRoutes)
app.use('/api/walkins',          walkinRoutes)
app.use('/api/shifts',           shiftRoutes)
app.use('/api/promos',           promoRoutes)
app.use('/api/ratings',          ratingRoutes)
app.use('/api/events',           eventRoutes)
app.use('/api/superadmin',       superadminRoutes)
app.use('/api/domain',           domainRoutes)
app.use('/api/upgrade-requests', upgradeRequestRoutes)
app.use('/api/contact',          contactRoutes)
app.use('/api/push',             pushRoutes)
app.use('/api/waitlist', waitlistRoutes)
app.use('/api/team-confirmation', teamConfirmationRoutes)
app.use('/api/broadcasts', broadcastRoutes)



// ─── Health Check ─────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status   : 'ok',
    timestamp: new Date().toISOString(),
    env      : process.env.NODE_ENV,
  })
})
// ─── 404 ──────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' })
})

// ─── Error Handler ────────────────────────────────────────────
app.use(errorHandler)

export default app