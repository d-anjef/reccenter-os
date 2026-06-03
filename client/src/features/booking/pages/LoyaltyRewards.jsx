import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../../components/layout/DashboardShell'
import { getLoyaltyStatusApi } from '../services/booking.api'
import './LoyaltyRewards.css'

const LoyaltyRewards = () => {
  const [loyaltyStatus, setLoyaltyStatus] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLoyaltyStatus()
  }, [])

  const fetchLoyaltyStatus = async () => {
    setLoading(true)
    try {
      const response = await getLoyaltyStatusApi()
      setLoyaltyStatus(response.data.data)
    } catch (error) {
      console.error('Failed to fetch loyalty status:', error)
    } finally {
      setLoading(false)
    }
  }

  const gamesPlayed = loyaltyStatus?.gamesPlayed || 0
  const freeAvailable = loyaltyStatus?.freeGamesAvailable || 0
  const gamesUntilNext = loyaltyStatus?.gamesUntilNextFree ?? (10 - (gamesPlayed % 10))
  const progressPercent = ((gamesPlayed % 10) / 10) * 100

  return (
    <DashboardShell>
      <div className="loyalty-page">
        {/* Header */}
        <div className="lr-header">
          <div>
            <h1 className="lr-title">
              Loyalty Rewards <span className="lr-star">⭐</span>
            </h1>
            <p className="lr-subtitle">Play more, win free games</p>
          </div>
          <Link to="/member/book" className="lr-book-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Book a Game
          </Link>
        </div>

        {loading ? (
          <div className="lr-loading">
            <div className="lr-spinner" />
            <p>Loading rewards…</p>
          </div>
        ) : (
          <>
            {/* Hero progress card */}
            <div className="lr-hero-card">
              <div className="lr-hero-top">
                <div>
                  <div className="lr-hero-label">Your Progress</div>
                  <div className="lr-hero-headline">
                    {gamesUntilNext === 0
                      ? "🎉 You've unlocked a free game!"
                      : `${gamesUntilNext} more game${gamesUntilNext === 1 ? '' : 's'} to your next reward`}
                  </div>
                </div>
                <div className="lr-hero-count">
                  <div className="lr-hero-count-num">{gamesPlayed % 10}</div>
                  <div className="lr-hero-count-total">/ 10</div>
                </div>
              </div>

              <div className="lr-progress-track">
                <div className="lr-progress-fill" style={{ width: `${progressPercent}%` }} />
                <div className="lr-progress-dots">
                  {Array.from({ length: 10 }, (_, i) => (
                    <div
                      key={i}
                      className={`lr-dot ${i < gamesPlayed % 10 ? 'is-done' : ''}`}
                    />
                  ))}
                </div>
              </div>

              <div className="lr-hero-bottom">
                <span>
                  <strong>{gamesPlayed}</strong> total games played
                </span>
                <span>
                  Earn <strong>1 free game</strong> every 10 sessions
                </span>
              </div>
            </div>

            {/* Stat cards */}
            <div className="lr-stats-grid">
              <StatCard
                color="teal"
                label="Games Played"
                value={gamesPlayed}
                hint="All-time total"
                icon="🎮"
              />
              <StatCard
                color="orange"
                label="Free Games Available"
                value={freeAvailable}
                hint={freeAvailable > 0 ? 'Ready to redeem!' : 'Keep playing to earn'}
                icon="🎁"
                highlight={freeAvailable > 0}
              />
              <StatCard
                color="blue"
                label="Until Next Reward"
                value={gamesUntilNext}
                hint="Games remaining"
                icon="🏆"
              />
            </div>

            {/* Expiry warning */}
            {loyaltyStatus?.freeGameExpiry && freeAvailable > 0 && (
              <div className="lr-expiry">
                <div className="lr-expiry-icon">⏰</div>
                <div>
                  <strong>Use it before it expires!</strong>
                  <p>Your free game expires on {loyaltyStatus.freeGameExpiry}</p>
                </div>
                <Link to="/member/book" className="lr-expiry-cta">
                  Redeem now →
                </Link>
              </div>
            )}

            {/* How it works */}
            <section className="lr-howto">
              <h2 className="lr-howto-title">How It Works</h2>
              <div className="lr-steps">
                <Step
                  num="1"
                  color="teal"
                  title="Play & Track"
                  desc="Every futsal game you book and complete is automatically tracked."
                />
                <Step
                  num="2"
                  color="orange"
                  title="Earn Free Games"
                  desc="Hit 10 games and you'll unlock 1 free game automatically."
                />
                <Step
                  num="3"
                  color="blue"
                  title="Redeem in 30 Days"
                  desc="Apply your free game at checkout. Valid for 30 days from earning."
                />
              </div>
            </section>
          </>
        )}
      </div>
    </DashboardShell>
  )
}

const StatCard = ({ color, label, value, hint, icon, highlight }) => (
  <div className={`lr-stat lr-stat-${color} ${highlight ? 'is-highlight' : ''}`}>
    <div className="lr-stat-top">
      <span className="lr-stat-label">{label}</span>
      <span className="lr-stat-emoji">{icon}</span>
    </div>
    <div className="lr-stat-value">{value}</div>
    <div className="lr-stat-hint">{hint}</div>
  </div>
)

const Step = ({ num, color, title, desc }) => (
  <div className="lr-step">
    <div className={`lr-step-num lr-step-${color}`}>{num}</div>
    <div className="lr-step-content">
      <h4>{title}</h4>
      <p>{desc}</p>
    </div>
  </div>
)

export default LoyaltyRewards