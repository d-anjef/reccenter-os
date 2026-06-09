import passport                       from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'
import { Strategy as FacebookStrategy } from 'passport-facebook'

// ─── Google OAuth (only if configured) ───────────────────────
if (
  process.env.GOOGLE_CLIENT_ID &&
  process.env.GOOGLE_CLIENT_SECRET &&
  process.env.GOOGLE_CLIENT_ID !== 'disabled'
) {
  passport.use(
    new GoogleStrategy(
      {
        clientID    : process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL : `${process.env.OAUTH_CALLBACK_URL}/google/callback`,
      },
      (_accessToken, _refreshToken, profile, done) => done(null, profile)
    )
  )
  console.log('✅ Google OAuth configured')
} else {
  console.log('⚠️  Google OAuth disabled (no credentials)')
}

// ─── Facebook OAuth (only if configured) ─────────────────────
if (
  process.env.FACEBOOK_APP_ID &&
  process.env.FACEBOOK_APP_SECRET &&
  process.env.FACEBOOK_APP_ID !== 'disabled'
) {
  passport.use(
    new FacebookStrategy(
      {
        clientID     : process.env.FACEBOOK_APP_ID,
        clientSecret : process.env.FACEBOOK_APP_SECRET,
        callbackURL  : `${process.env.OAUTH_CALLBACK_URL}/facebook/callback`,
        profileFields: ['id', 'displayName', 'emails', 'photos'],
      },
      (_accessToken, _refreshToken, profile, done) => done(null, profile)
    )
  )
  console.log('✅ Facebook OAuth configured')
} else {
  console.log('⚠️  Facebook OAuth disabled (no credentials)')
}

export default passport