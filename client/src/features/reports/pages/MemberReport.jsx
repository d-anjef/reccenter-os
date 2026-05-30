import { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts'
import DashboardShell         from '../../../components/layout/DashboardShell'
import ReportDateFilter       from '../components/ReportDateFilter'
import axiosInstance           from '../../../services/axiosInstance'
import '../reports.styles.css'

const getDefaultDates = () => {
  const to   = new Date()
  const from = new Date()
  from.setMonth(from.getMonth() - 6)
  return { from: from.toISOString().split('T')[0], to: to.toISOString().split('T')[0] }
}

const MemberReport = () => {
  const defaults = getDefaultDates()

  const [from, setFrom]         = useState(defaults.from)
  const [to, setTo]             = useState(defaults.to)
  const [isLoading, setIsLoading] = useState(true)
  const [data, setData]         = useState({
    newMembersCount   : 0,
    activeMemberships : 0,
    expiredMemberships: 0,
    membersByMonth    : [],
  })

  useEffect(() => {
    const fetchReport = async () => {
      setIsLoading(true)
      try {
        const response = await axiosInstance.get('/reports/members', {
          params: { from, to },
        })
        setData(response.data?.data ?? {
          newMembersCount: 0, activeMemberships: 0,
          expiredMemberships: 0, membersByMonth: [],
        })
      } catch {
        setData({
          newMembersCount: 0, activeMemberships: 0,
          expiredMemberships: 0, membersByMonth: [],
        })
      } finally {
        setIsLoading(false)
      }
    }
    fetchReport()
  }, [from, to])

  const monthlyChartData = data.membersByMonth.map((item) => ({
    month: item._id,
    count: item.count,
  }))

  const churnRate = data.activeMemberships + data.expiredMemberships > 0
    ? ((data.expiredMemberships / (data.activeMemberships + data.expiredMemberships)) * 100).toFixed(1)
    : 0

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Member Report</h1>
      </div>

      <ReportDateFilter
        from={from}
        to={to}
        onFromChange={setFrom}
        onToChange={setTo}
      />

      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="report-summary-grid">
            <div className="report-summary-item">
              <div className="report-summary-label">New Members</div>
              <div className="report-summary-value" style={{ color: 'var(--color-success)' }}>
                {data.newMembersCount}
              </div>
            </div>
            <div className="report-summary-item">
              <div className="report-summary-label">Active Memberships</div>
              <div className="report-summary-value" style={{ color: 'var(--color-primary-light)' }}>
                {data.activeMemberships}
              </div>
            </div>
            <div className="report-summary-item">
              <div className="report-summary-label">Expired</div>
              <div className="report-summary-value" style={{ color: 'var(--color-danger)' }}>
                {data.expiredMemberships}
              </div>
            </div>
            <div className="report-summary-item">
              <div className="report-summary-label">Churn Rate</div>
              <div className="report-summary-value">
                {churnRate}%
              </div>
            </div>
          </div>

          {/* Monthly Signups Chart */}
          <div className="report-chart-card">
            <div className="report-chart-title">Member Signups Over Time</div>
            {monthlyChartData.length > 0 ? (
              <div className="report-chart-wrapper">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#273449" />
                    <XAxis
                      dataKey="month"
                      stroke="#475569"
                      fontSize={11}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="#475569"
                      fontSize={11}
                      tickLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--color-surface)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '8px',
                        fontSize: '13px',
                      }}
                    />
                    <Bar dataKey="count" name="New Members" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="report-no-data">
                <div className="report-no-data-icon">👥</div>
                <p>No member signup data for this period</p>
              </div>
            )}
          </div>

          {/* Membership Breakdown */}
          <div className="report-chart-card">
            <div className="report-chart-title">Membership Status Breakdown</div>
            <div className="report-breakdown-list">
              <div className="report-breakdown-item">
                <div className="flex items-center" style={{ gap: '8px' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--color-success)' }} />
                  <span className="report-breakdown-label">Active Memberships</span>
                </div>
                <span className="report-breakdown-value">{data.activeMemberships}</span>
              </div>
              <div className="report-breakdown-item">
                <div className="flex items-center" style={{ gap: '8px' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--color-danger)' }} />
                  <span className="report-breakdown-label">Expired Memberships</span>
                </div>
                <span className="report-breakdown-value">{data.expiredMemberships}</span>
              </div>
              <div className="report-breakdown-item">
                <div className="flex items-center" style={{ gap: '8px' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--color-primary-light)' }} />
                  <span className="report-breakdown-label">New Signups (Period)</span>
                </div>
                <span className="report-breakdown-value">{data.newMembersCount}</span>
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  )
}

export default MemberReport