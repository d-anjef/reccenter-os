import { useState, useEffect } from 'react'
import { useParams, Link }     from 'react-router-dom'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance           from '../../../services/axiosInstance'
import {
  ArrowLeftIcon, MailIcon, PhoneIcon,
  AwardIcon, CalendarIcon, UsersIcon,
  InfoIcon, TrainerIcon,
} from '../components/TrainerIcons'
import '../trainer.styles.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']

const DAYS_FULL = {
  MON: 'Monday',
  TUE: 'Tuesday',
  WED: 'Wednesday',
  THU: 'Thursday',
  FRI: 'Friday',
  SAT: 'Saturday',
  SUN: 'Sunday',
}

const TAG_CLASS = {
  futsal  : 'tag-futsal',
  gym     : 'tag-gym',
  swimming: 'tag-swimming',
  cardio  : 'tag-cardio',
  zumba   : 'tag-zumba',
}

const getInitials = (name) =>
  name?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() ?? '?'

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long',
  }) : null

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const ProfileSkeleton = () => (
  <div style={{ padding: '32px', maxWidth: 820, margin: '0 auto' }}>
    <div className="tr-skeleton" style={{ width: 120, height: 14, marginBottom: 24, borderRadius: 7 }} />
    <div className="trainer-profile-hero" style={{ marginBottom: 24 }}>
      <div className="tr-skeleton" style={{ width: 96, height: 96, borderRadius: '50%' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
        <div className="tr-skeleton" style={{ width: '55%', height: 28 }} />
        <div className="tr-skeleton" style={{ width: '35%', height: 13 }} />
        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <div className="tr-skeleton" style={{ width: 130, height: 13 }} />
          <div className="tr-skeleton" style={{ width: 90,  height: 13 }} />
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
          <div className="tr-skeleton" style={{ width: 60, height: 22, borderRadius: 100 }} />
          <div className="tr-skeleton" style={{ width: 50, height: 22, borderRadius: 100 }} />
        </div>
      </div>
    </div>
    <div className="trainer-stats-row" style={{ marginBottom: 20 }}>
      {[0,1,2].map((i) => (
        <div key={i} className="trainer-stat-card">
          <div className="tr-skeleton" style={{ width: 60, height: 10 }} />
          <div className="tr-skeleton" style={{ width: 48, height: 28, marginTop: 4 }} />
          <div className="tr-skeleton" style={{ width: 80, height: 10 }} />
        </div>
      ))}
    </div>
    <div className="trainer-profile-section" style={{ marginBottom: 16 }}>
      <div className="trainer-section-header">
        <div className="tr-skeleton" style={{ width: 80, height: 13 }} />
      </div>
      <div className="trainer-section-body">
        <div className="tr-skeleton" style={{ width: '100%', height: 13, marginBottom: 8 }} />
        <div className="tr-skeleton" style={{ width: '85%',  height: 13, marginBottom: 8 }} />
        <div className="tr-skeleton" style={{ width: '70%',  height: 13 }} />
      </div>
    </div>
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const TrainerProfile = () => {
  const { id }                  = useParams()
  const [trainer, setTrainer]   = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notFound, setNotFound]   = useState(false)

  useEffect(() => {
    const fetchTrainer = async () => {
      try {
        const res = await axiosInstance.get(`/trainers/${id}`)
        const data = res.data?.data ?? res.data?.data?.data ?? null
        if (!data) { setNotFound(true); return }
        setTrainer(data)
      } catch {
        setNotFound(true)
      } finally {
        setIsLoading(false)
      }
    }
    fetchTrainer()
  }, [id])

  if (isLoading) {
    return (
      <DashboardShell>
        <ProfileSkeleton />
      </DashboardShell>
    )
  }

  if (notFound || !trainer) {
    return (
      <DashboardShell>
        <div style={{ padding: '32px' }}>
          <div className="tr-empty">
            <div className="tr-empty-icon"><TrainerIcon /></div>
            <div className="tr-empty-title">Trainer not found</div>
            <div className="tr-empty-desc">
              This trainer may have been removed or is no longer available.
            </div>
            <Link
              to="/member/trainers"
              className="tr-btn tr-btn-ghost"
              style={{ marginTop: 12, height: 36 }}
            >
              <ArrowLeftIcon />
              Back to Trainers
            </Link>
          </div>
        </div>
      </DashboardShell>
    )
  }

  // ── Derived data ──
  const availableDays   = trainer.availability ?? []
  const certifications  = trainer.certifications ?? []
  const sessionCount    = trainer.sessionCount    ?? 0
  const memberCount     = trainer.memberCount     ?? 0
  const experienceYears = trainer.experienceYears ?? null
  const joinedDate      = fmtDate(trainer.joinedAt ?? trainer.createdAt)

  return (
    <DashboardShell>
      <div className="tr-root">
        <div className="tr-page">
          <div className="trainer-profile-wrap">

            {/* ── Back ── */}
            <Link to="/member/trainers" className="tr-back-link">
              <ArrowLeftIcon />
              All Trainers
            </Link>

            {/* ── Hero ── */}
            <div className="trainer-profile-hero">

              {/* Photo */}
              <div className="trainer-profile-photo">
                {trainer.profilePhoto ? (
                  <img src={trainer.profilePhoto} alt={trainer.name} />
                ) : (
                  getInitials(trainer.name)
                )}
              </div>

              {/* Info */}
              <div className="trainer-profile-info">
                <h1 className="trainer-profile-name">{trainer.name}</h1>

                <p className="trainer-profile-role">
                  {trainer.role === 'owner' ? 'Head Trainer & Owner' : 'Staff Trainer'}
                  {joinedDate && (
                    <span style={{ color: 'var(--tr-text-4)', marginLeft: 8 }}>
                      · Joined {joinedDate}
                    </span>
                  )}
                </p>

                {/* Contact */}
                <div className="trainer-profile-contact">
                  {trainer.email && (
                    <a
                      href={`mailto:${trainer.email}`}
                      className="trainer-contact-item"
                    >
                      <MailIcon />
                      {trainer.email}
                    </a>
                  )}
                  {trainer.phone && (
                    <a
                      href={`tel:${trainer.phone}`}
                      className="trainer-contact-item"
                    >
                      <PhoneIcon />
                      {trainer.phone}
                    </a>
                  )}
                </div>

                {/* Scope tags */}
                {trainer.facilityScope?.length > 0 && (
                  <div className="trainer-profile-tags">
                    {trainer.facilityScope.map((f) => (
                      <span
                        key={f}
                        className={`trainer-scope-tag ${TAG_CLASS[f] ?? ''}`}
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* ── Stats Row ── */}
            <div className="trainer-stats-row">
              <div className="trainer-stat-card">
                <span className="trainer-stat-label">Sessions</span>
                <span className="trainer-stat-value">
                  {sessionCount > 0 ? sessionCount.toLocaleString() : '—'}
                </span>
                <span className="trainer-stat-sub">Total completed</span>
              </div>

              <div className="trainer-stat-card">
                <span className="trainer-stat-label">Members</span>
                <span className="trainer-stat-value">
                  {memberCount > 0 ? memberCount.toLocaleString() : '—'}
                </span>
                <span className="trainer-stat-sub">Trained this month</span>
              </div>

              <div className="trainer-stat-card">
                <span className="trainer-stat-label">Experience</span>
                <span className="trainer-stat-value">
                  {experienceYears ?? '—'}
                </span>
                <span className="trainer-stat-sub">
                  {experienceYears ? 'Years in the field' : 'Not listed'}
                </span>
              </div>
            </div>

            {/* ── Bio ── */}
            {trainer.bio && (
              <div className="trainer-profile-section">
                <div className="trainer-section-header">
                  <span className="trainer-section-title">
                    <InfoIcon />
                    About
                  </span>
                </div>
                <div className="trainer-section-body">
                  <p className="trainer-bio-text">{trainer.bio}</p>
                </div>
              </div>
            )}

            {/* ── Certifications ── */}
            {certifications.length > 0 && (
              <div className="trainer-profile-section">
                <div className="trainer-section-header">
                  <span className="trainer-section-title">
                    <AwardIcon />
                    Certifications
                  </span>
                </div>
                <div className="trainer-section-body">
                  <div className="trainer-cert-list">
                    {certifications.map((cert, i) => (
                      <div key={i} className="trainer-cert-item">
                        <div className="trainer-cert-icon">
                          <AwardIcon />
                        </div>
                        <div className="trainer-cert-info">
                          <div className="trainer-cert-name">
                            {cert.name ?? cert}
                          </div>
                          {cert.issuer && (
                            <div className="trainer-cert-issuer">
                              {cert.issuer}
                              {cert.year && ` · ${cert.year}`}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Availability ── */}
            {availableDays.length > 0 && (
              <div className="trainer-profile-section">
                <div className="trainer-section-header">
                  <span className="trainer-section-title">
                    <CalendarIcon />
                    Availability
                  </span>
                </div>
                <div className="trainer-section-body">
                  <div className="trainer-schedule-grid">
                    {DAYS.map((day) => {
                      const isAvailable = availableDays.includes(day)
                      return (
                        <div
                          key={day}
                          className={`trainer-schedule-day${isAvailable ? ' available' : ''}`}
                          title={DAYS_FULL[day]}
                        >
                          <span className="tr-sched-day-label">{day}</span>
                          <span className="tr-sched-dot" />
                        </div>
                      )
                    })}
                  </div>
                  <p style={{
                    marginTop: 12,
                    fontSize: 12,
                    color: 'var(--tr-text-4)',
                    letterSpacing: '-0.01em',
                  }}>
                    {availableDays.length} day{availableDays.length !== 1 ? 's' : ''} per week
                  </p>
                </div>
              </div>
            )}

            {/* ── Specializations Detail ── */}
            {trainer.facilityScope?.length > 0 && (
              <div className="trainer-profile-section">
                <div className="trainer-section-header">
                  <span className="trainer-section-title">
                    <UsersIcon />
                    Specializations
                  </span>
                </div>
                <div className="trainer-section-body">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {trainer.facilityScope.map((f) => (
                      <span
                        key={f}
                        className={`trainer-scope-tag ${TAG_CLASS[f] ?? ''}`}
                        style={{ fontSize: 13, padding: '6px 14px' }}
                      >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </DashboardShell>
  )
}

export default TrainerProfile