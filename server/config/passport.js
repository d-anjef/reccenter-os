import passport                      from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'
import { Strategy as FacebookStrategy } from 'passport-facebook'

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

export default passport
