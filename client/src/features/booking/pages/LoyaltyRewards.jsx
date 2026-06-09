import { useState, useEffect }  from 'react'
import { Link }                  from 'react-router-dom'
import DashboardShell            from '../../../components/layout/DashboardShell'
import { getLoyaltyStatusApi }   from '../services/booking.api'
import {
  StarIcon, TrophyIcon, GiftIcon,
  AlertIcon, PlusIcon, CalendarIcon,
} from '../components/BookingIcons'
import '../booking.styles.css'

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const LoyaltySkeleton = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    {[260, 200, 160].map((h, i) => (
      <div
        key={i}
        style={{
          height        : h,
          borderRadius  : 16,
          background    : 'linear-gradient(90deg,#f5f5f5 25%,#fafafa 50%,#f5f5f5 75%)',
          backgroundSize: '800px 100%',
          animation     : `bk-shimmer 1.4s ease-in-out ${i * 100}ms infinite`,
        }}
      />
    ))}
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const LoyaltyRewards = () => {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getLoyaltyStatusApi()
      .then((res) => setData(res.data?.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const gamesPlayed    = data?.gamesPlayed         ?? 0
  const freeAvailable  = data?.freeGamesAvailable  ?? 0
  const gamesUntilNext = data?.gamesUntilNextFree  ?? (10 - (gamesPlayed % 10))
  const progress       = ((gamesPlayed % 10) / 10) * 100
  const currentStreak  = gamesPlayed % 10

  return (
    <DashboardShell>
      <div className="bk-root">
        <div className="lr-page">

          {/* ── Header ── */}
          <div className="bk-header">
            <div className="bk-header-left">
              <span className="bk-eyebrow">Rewards</span>
              <h1 className="bk-title">Loyalty Rewards</h1>
              <p className="bk-subtitle">Play more, earn free games</p>
            </div>
            <Link to="/member/book" className="bk-btn bk-btn-primary">
              <PlusIcon />
              Book a Game
            </Link>
          </div>

          {loading ? (
            <LoyaltySkeleton />
          ) : (
            <>
              {/* ── Hero Progress Card ── */}
              <div className="lr-hero">
                <div className="lr-hero-top">
                  <div>
                    <div className="lr-hero-label">Your Progress</div>
                    <div className="lr-hero-headline">
                      {gamesUntilNext === 0
                        ? "You've unlocked a free game!"
                        : `${gamesUntilNext} more game${gamesUntilNext === 1 ? '' : 's'} until your next reward`
                      }
                    </div>
                  </div>
                  <div className="lr-hero-count">
                    <span className="lr-hero-count-num">{currentStreak}</span>
                    <span className="lr-hero-count-denom">/ 10</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="lr-progress-wrap">
                  <div className="lr-progress-track">
                    <div
                      className="lr-progress-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  {/* Dot indicators */}
                  <div className="lr-dots">
                    {Array.from({ length: 10 }, (_, i) => (
                      <div
                        key={i}
                        className={`lr-dot${i < currentStreak ? ' done' : ''}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="lr-hero-bottom">
                  <span>
                    <strong>{gamesPlayed}</strong> total games played
                  </span>
                  <span>
                    1 free game every <strong>10 sessions</strong>
                  </span>
                </div>
              </div>

              {/* ── Stats Grid ── */}
              <div className="lr-stats-grid">
                <div className="lr-stat">
                  <div className="lr-stat-icon"><StarIcon /></div>
                  <span className="lr-stat-label">Games Played</span>
                  <span className="lr-stat-value">{gamesPlayed}</span>
                  <span className="lr-stat-sub">All-time total</span>
                </div>

                <div className={`lr-stat${freeAvailable > 0 ? ' highlight' : ''}`}>
                  <div className="lr-stat-icon"><GiftIcon /></div>
                  <span className="lr-stat-label">Free Games</span>
                  <span className="lr-stat-value">{freeAvailable}</span>
                  <span className="lr-stat-sub">
                    {freeAvailable > 0 ? 'Ready to redeem!' : 'Keep playing to earn'}
                  </span>
                </div>

                <div className="lr-stat">
                  <div className="lr-stat-icon"><TrophyIcon /></div>
                  <span className="lr-stat-label">Until Next</span>
                  <span className="lr-stat-value">{gamesUntilNext}</span>
                  <span className="lr-stat-sub">Games remaining</span>
                </div>
              </div>

              {/* ── Expiry Warning ── */}
              {data?.freeGameExpiry && freeAvailable > 0 && (
                <div className="lr-expiry">
                  <div className="lr-expiry-icon"><AlertIcon /></div>
                  <div className="lr-expiry-body">
                    <div className="lr-expiry-title">Use it before it expires!</div>
                    <div className="lr-expiry-desc">
                      Your free game expires on {data.freeGameExpiry}
                    </div>
                  </div>
                  <Link to="/member/book" className="lr-expiry-cta">
                    Redeem now →
                  </Link>
                </div>
              )}

              {/* ── How It Works ── */}
              <div className="lr-howto">
                <h2 className="lr-howto-title">How It Works</h2>
                <div className="lr-steps">
                  <div className="lr-step">
                    <div className="lr-step-num">1</div>
                    <div className="lr-step-body">
                      <div className="lr-step-title">Play & Track</div>
                      <div className="lr-step-desc">
                        Every futsal game you book and complete is automatically counted.
                      </div>
                    </div>
                  </div>
                  <div className="lr-step">
                    <div className="lr-step-num">2</div>
                    <div className="lr-step-body">
                      <div className="lr-step-title">Earn Free Games</div>
                      <div className="lr-step-desc">
                        Hit 10 games and you unlock 1 free game automatically.
                      </div>
                    </div>
                  </div>
                  <div className="lr-step">
                    <div className="lr-step-num">3</div>
                    <div className="lr-step-body">
                      <div className="lr-step-title">Redeem in 30 Days</div>
                      <div className="lr-step-desc">
                        Apply your free game at checkout. Valid for 30 days from earning.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default LoyaltyRewards