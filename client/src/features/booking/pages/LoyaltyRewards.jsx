import { useState, useEffect } from 'react'
import DashboardShell from '../../../components/layout/DashboardShell'
import { getLoyaltyStatusApi } from '../services/booking.api'
import '../../../components/layout/layout.styles.css'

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

  if (loading) {
    return (
      <DashboardShell>
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" />
        </div>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Loyalty Rewards</h1>
        <p className="text-muted">Track your futsal rewards</p>
      </div>

      <div className="grid-3">
        <div className="card" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
          <div className="card-body">
            <div className="stat-info">
              <span className="stat-label" style={{ color: 'rgba(255,255,255,0.8)' }}>Games Played</span>
              <span className="stat-value" style={{ color: 'white' }}>{loyaltyStatus?.gamesPlayed || 0}</span>
            </div>
          </div>
        </div>

        <div className="card" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
          <div className="card-body">
            <div className="stat-info">
              <span className="stat-label" style={{ color: 'rgba(255,255,255,0.8)' }}>Free Games Available</span>
              <span className="stat-value" style={{ color: 'white' }}>{loyaltyStatus?.freeGamesAvailable || 0}</span>
            </div>
          </div>
        </div>

        <div className="card" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
          <div className="card-body">
            <div className="stat-info">
              <span className="stat-label" style={{ color: 'rgba(255,255,255,0.8)' }}>Games Until Next Free</span>
              <span className="stat-value" style={{ color: 'white' }}>{loyaltyStatus?.gamesUntilNextFree || 0}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card mt-6">
        <div className="card-header">
          <h2>How It Works</h2>
        </div>
        <div className="card-body">
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div className="badge badge-primary" style={{ width: '2rem', height: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>1</div>
              <div>
                <h4 style={{ margin: '0 0 0.25rem' }}>Play & Earn</h4>
                <p className="text-muted" style={{ margin: 0 }}>
                  Book and play futsal games to earn loyalty points
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="badge badge-success" style={{ width: '2rem', height: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>2</div>
              <div>
                <h4 style={{ margin: '0 0 0.25rem' }}>Unlock Rewards</h4>
                <p className="text-muted" style={{ margin: 0 }}>
                  Every 10 games played earns you 1 free game
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="badge badge-warning" style={{ width: '2rem', height: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>3</div>
              <div>
                <h4 style={{ margin: '0 0 0.25rem' }}>Redeem & Enjoy</h4>
                <p className="text-muted" style={{ margin: 0 }}>
                  Free games are valid for 30 days from the date earned
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {loyaltyStatus?.freeGameExpiry && (
        <div className="alert alert-info mt-6">
          <strong>⏰ Free game expires on: {loyaltyStatus.freeGameExpiry}</strong>
        </div>
      )}
    </DashboardShell>
  )
}

export default LoyaltyRewards