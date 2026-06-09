import { useState, useEffect, useCallback } from 'react'
import { Link }                              from 'react-router-dom'
import DashboardShell                        from '../../../components/layout/DashboardShell'
import { useAuth }                           from '../../../context/AuthContext'
import {
  getDashboardStatsApi,
  getRecentActivityApi,
} from '../../reports/services/reports.api'
import PendingApprovalsWidget from '../components/PendingApprovalsWidgget'
import {
  RevenueIcon, BookingIcon, MembersIcon, PendingIcon,
  CashIcon, MembershipIcon, FacilityIcon, ChartIcon,
  PlanIcon, ArrowRightIcon, ActivityIcon, TrendUpIcon,
  TrendDownIcon, SettingsIcon, TrainerIcon,
} from '../../owner/components/OwnerIcons'
import '../../owner/owner.styles.css'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmtMoney = (n) =>
  'Rs. ' + (n ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })

const fmtTime = (timestamp) => {
  const diff    = Date.now() - new Date(timestamp).getTime()
  const minutes = Math.floor(diff / 60_000)
  const hours   = Math.floor(diff / 3_600_000)
  const days    = Math.floor(diff / 86_400_000)
  if (minutes < 1)  return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours   < 24) return `${hours}h ago`
  if (days    < 7)  return `${days}d ago`
  return new Date(timestamp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

const getTodayGreeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

const DOT_COLOR_MAP = {
  green : 'green',
  blue  : 'blue',
  yellow: 'amber',
  orange: 'amber',
  red   : 'red',
  gray  : 'gray',
}

// ─── Skeleton Loaders ─────────────────────────────────────────────────────────

const KpiSkeleton = () => (
  <div className="owner-kpi-card" style={{ cursor: 'default' }}>
    <div className="kpi-top">
      <div className="o-skeleton" style={{ width: 80, height: 12, borderRadius: 4 }} />
      <div className="o-skeleton" style={{ width: 32, height: 32, borderRadius: 8 }} />
    </div>
    <div className="o-skeleton kpi-value loading" />
    <div className="o-skeleton" style={{ width: 60, height: 12, borderRadius: 4, marginTop: 8 }} />
  </div>
)

const ActivitySkeleton = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
    {Array.from({ length: 6 }).map((_, i) => (
      <div key={i} className="activity-row">
        <div className="o-skeleton" style={{ width: 6, height: 6, borderRadius: '50%', marginTop: 6, flexShrink: 0 }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div className="o-skeleton" style={{ width: `${60 + (i % 3) * 15}%`, height: 12, borderRadius: 4 }} />
          <div className="o-skeleton" style={{ width: 48, height: 10, borderRadius: 4 }} />
        </div>
      </div>
    ))}
  </div>
)

// ─── KPI Card ────────────────────────────────────────────────────────────────

const KpiCard = ({
  label,
  value,
  changePct,
  changeText,
  ctaLabel,
  ctaTo,
  icon: Icon,
  iconColor = 'black',
  accentColor = '',
  loading = false,
}) => {
  if (loading) return <KpiSkeleton />

  const hasChange = changePct !== undefined && changePct !== 0
  const isUp      = hasChange && changePct > 0

  return (
    <div className={`owner-kpi-card${accentColor ? ` kpi-${accentColor}` : ''}`}>
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        <div className={`kpi-icon kpi-icon-${iconColor}`}>
          <Icon />
        </div>
      </div>

      <div className="kpi-value">{value}</div>

      <div className="kpi-meta">
        {hasChange && (
          <span className={`kpi-change ${isUp ? 'up' : 'down'}`}>
            {isUp ? <TrendUpIcon /> : <TrendDownIcon />}
            {Math.abs(changePct)}%
          </span>
        )}
        {changeText && (
          <span className="kpi-meta-text">{changeText}</span>
        )}
        {ctaLabel && ctaTo && (
          <Link to={ctaTo} className="kpi-cta">
            {ctaLabel} <ArrowRightIcon />
          </Link>
        )}
      </div>
    </div>
  )
}

// ─── Metric Card (secondary) ─────────────────────────────────────────────────

const MetricCard = ({ label, value, sub, icon: Icon, loading }) => (
  <div className="owner-metric-card">
    <div className="metric-left">
      <span className="metric-label">{label}</span>
      {loading
        ? <div className="o-skeleton" style={{ width: 64, height: 22, borderRadius: 4 }} />
        : <span className="metric-value">{value}</span>
      }
      {sub && <span className="metric-sub">{sub}</span>}
    </div>
    <div className="metric-right">
      <Icon />
    </div>
  </div>
)

// ─── Quick Action Card ────────────────────────────────────────────────────────

const ActionCard = ({ to, icon: Icon, label, desc, badge }) => (
  <Link to={to} className="owner-action-card">
    {badge > 0 && (
      <div className="action-badge">{badge > 99 ? '99+' : badge}</div>
    )}
    <div className="action-icon-wrap">
      <Icon />
    </div>
    <div className="action-text-wrap">
      <span className="action-label">{label}</span>
      <span className="action-desc">{desc}</span>
    </div>
  </Link>
)

// ─── Mini Revenue Chart ───────────────────────────────────────────────────────

const MiniRevenueChart = ({ data = [] }) => {
  if (!data.length) return null
  const max = Math.max(...data.map((d) => d.value), 1)

  return (
    <div className="mini-chart" title="Last 7 days revenue">
      {data.map((d, i) => (
        <div
          key={i}
          className={`mini-bar${i === data.length - 1 ? ' today' : ''}`}
          style={{ height: `${Math.max((d.value / max) * 100, 8)}%` }}
          title={`${d.label}: Rs. ${d.value.toLocaleString()}`}
        />
      ))}
    </div>
  )
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

const INITIAL_STATS = {
  monthlyRevenue     : 0,
  revenueChangePct   : 0,
  totalBookings      : 0,
  bookingsChangePct  : 0,
  activeMembers      : 0,
  newMembersThisMonth: 0,
  pendingCash        : 0,
  pendingApprovals   : 0,
  activeMemberships  : 0,
  dailyRevenue       : [],   // [{label, value}] — last 7 days
}

const OwnerDashboard = () => {
  const { user }    = useAuth()
  const [loading, setLoading]   = useState(true)
  const [stats, setStats]       = useState(INITIAL_STATS)
  const [activity, setActivity] = useState([])
  const [livePending, setLivePending] = useState(0)

  // Sync livePending from stats
  useEffect(() => {
    setLivePending(stats.pendingApprovals)
  }, [stats.pendingApprovals])

  const fetchDashboard = useCallback(async () => {
    try {
      const [statsRes, activityRes] = await Promise.allSettled([
        getDashboardStatsApi(),
        getRecentActivityApi(8),
      ])
      if (statsRes.status === 'fulfilled') {
        setStats((prev) => ({ ...prev, ...statsRes.value.data?.data }))
      }
      if (activityRes.status === 'fulfilled') {
        setActivity(activityRes.value.data?.data ?? [])
      }
    } catch (err) {
      console.error('[Dashboard]', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchDashboard() }, [fetchDashboard])

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month  : 'long',
    day    : 'numeric',
  })

  return (
    <DashboardShell>
      <div className="owner-root">
        <div className="owner-page">

          {/* ── Header ── */}
          <div className="owner-header">
            <div className="owner-header-left">
              <span className="owner-header-eyebrow">{today}</span>
              <h1 className="owner-header-title">
                {getTodayGreeting()}, {user?.name?.split(' ')[0] ?? 'there'} 👋
              </h1>
              <p className="owner-header-subtitle">
                Here's what's happening at your center today.
              </p>
            </div>
            <div className="owner-header-actions">
              <Link to="/owner/settings" className="o-btn o-btn-ghost">
                <SettingsIcon />
                Settings
              </Link>
              <Link to="/owner/reports/revenue" className="o-btn o-btn-primary">
                <ChartIcon />
                View Reports
              </Link>
            </div>
          </div>

          {/* ── Primary KPI Grid (4 cols) ── */}
          <div className="owner-kpi-grid">
            <KpiCard
              label="Monthly Revenue"
              value={loading ? '' : fmtMoney(stats.monthlyRevenue)}
              changePct={stats.revenueChangePct}
              changeText="vs last month"
              icon={RevenueIcon}
              iconColor="green"
              accentColor="green"
              loading={loading}
            />
            <KpiCard
              label="Bookings This Month"
              value={loading ? '' : stats.totalBookings.toLocaleString()}
              changePct={stats.bookingsChangePct}
              changeText="vs last month"
              icon={BookingIcon}
              iconColor="blue"
              accentColor="blue"
              loading={loading}
            />
            <KpiCard
              label="Active Members"
              value={loading ? '' : stats.activeMembers.toLocaleString()}
              changeText={
                stats.newMembersThisMonth > 0
                  ? `+${stats.newMembersThisMonth} this month`
                  : undefined
              }
              icon={MembersIcon}
              iconColor="black"
              accentColor="black"
              loading={loading}
            />
            <KpiCard
              label="Pending Approvals"
              value={loading ? '' : livePending.toString()}
              ctaLabel={livePending > 0 ? 'Review' : undefined}
              ctaTo="/owner/approvals"
              icon={PendingIcon}
              iconColor="amber"
              accentColor={livePending > 0 ? 'amber' : ''}
              loading={loading}
            />
          </div>

          {/* ── Secondary Metrics Row (3 cols) ── */}
          <div className="owner-metrics-row">
            <MetricCard
              label="Pending Cash"
              value={loading ? '' : stats.pendingCash.toString()}
              sub={stats.pendingCash > 0 ? 'Requires verification' : 'All clear'}
              icon={CashIcon}
              loading={loading}
            />
            <MetricCard
              label="Active Memberships"
              value={loading ? '' : stats.activeMemberships.toLocaleString()}
              sub="Currently subscribed"
              icon={MembershipIcon}
              loading={loading}
            />
            <MetricCard
              label="New Members"
              value={loading ? '' : `+${stats.newMembersThisMonth}`}
              sub="Joined this month"
              icon={MembersIcon}
              loading={loading}
            />
          </div>

          {/* ── Quick Actions ── */}
          <div className="owner-section-label">Quick Actions</div>
          <div className="owner-actions-grid">
            <ActionCard
              to="/owner/facilities"
              icon={FacilityIcon}
              label="Facilities"
              desc="Add, edit, manage courts"
            />
            <ActionCard
              to="/owner/members"
              icon={MembersIcon}
              label="Members"
              desc="View all registered members"
            />
            <ActionCard
              to="/owner/approvals"
              icon={PendingIcon}
              label="Approvals"
              desc="Pending member requests"
              badge={livePending}
            />
            <ActionCard
              to="/owner/reports/revenue"
              icon={ChartIcon}
              label="Revenue"
              desc="Analytics & reports"
            />
            <ActionCard
              to="/owner/plans"
              icon={PlanIcon}
              label="Plans"
              desc="Membership plan builder"
            />
            <ActionCard
              to="/owner/trainers"
              icon={TrainerIcon}
              label="Trainers"
              desc="Manage trainer profiles"
            />
            <ActionCard
              to="/owner/payments"
              icon={CashIcon}
              label="Payments"
              desc="Payment history & cash"
              badge={stats.pendingCash}
            />
            <ActionCard
              to="/owner/settings"
              icon={SettingsIcon}
              label="Settings"
              desc="Center info, branding, hours"
            />
          </div>

          <div className="o-divider" />

          {/* ── Content Grid: Activity + Approvals ── */}
          <div className="owner-content-grid">

            {/* Left — Recent Activity */}
            <div className="owner-panel">
              <div className="owner-panel-header">
                <span className="owner-panel-title">
                  <ActivityIcon />
                  Recent Activity
                </span>
                <Link to="/owner/reports/revenue" className="owner-panel-action">
                  View all <ArrowRightIcon />
                </Link>
              </div>
              <div className="owner-panel-body">
                {loading ? (
                  <ActivitySkeleton />
                ) : activity.length > 0 ? (
                  <div className="activity-feed">
                    {activity.map((item, i) => (
                      <div className="activity-row" key={i}
                        style={{ animationDelay: `${i * 40}ms` }}>
                        <div className={`activity-indicator ${DOT_COLOR_MAP[item.dotColor] ?? 'gray'}`} />
                        <div className="activity-content">
                          <div
                            className="activity-message"
                            dangerouslySetInnerHTML={{
                              __html: item.message.replace(
                                /—\s(.+?)(\s\(|$)/,
                                '— <strong>$1</strong>$2'
                              ),
                            }}
                          />
                          <div className="activity-time">{fmtTime(item.timestamp)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="owner-empty">
                    <div className="owner-empty-icon"><ActivityIcon /></div>
                    <div className="owner-empty-title">No activity yet</div>
                    <div className="owner-empty-desc">
                      Bookings, payments, and member events will show here.
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right — Pending Approvals */}
            <div className="owner-panel">
              <div className="owner-panel-header">
                <span className="owner-panel-title">
                  <PendingIcon />
                  Pending Approvals
                  {livePending > 0 && (
                    <span className="o-badge o-badge-amber" style={{ marginLeft: 6 }}>
                      {livePending}
                    </span>
                  )}
                </span>
                {livePending > 0 && (
                  <Link to="/owner/approvals" className="owner-panel-action">
                    See all <ArrowRightIcon />
                  </Link>
                )}
              </div>
              <div className="owner-panel-body">
                <PendingApprovalsWidget onCountChange={setLivePending} />
              </div>
            </div>

          </div>

        </div>
      </div>
    </DashboardShell>
  )
}

export default OwnerDashboard