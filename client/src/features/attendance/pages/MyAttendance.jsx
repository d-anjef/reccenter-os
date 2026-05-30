import { useState, useEffect } from 'react'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance            from '../../../services/axiosInstance'
import '../attendance.styles.css'

const MyAttendance = () => {
  const [records, setRecords]     = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const response = await axiosInstance.get('/attendance', { params: { limit: 50 } })
        setRecords(response.data?.data?.attendance ?? [])
      } catch {
        setRecords([])
      } finally {
        setIsLoading(false)
      }
    }
    fetchAttendance()
  }, [])

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    })
  }

  const formatTime = (dateStr) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit',
    })
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">My Attendance</h1>
      </div>

      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : records.length > 0 ? (
        <div className="card">
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Facility</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Method</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record._id}>
                    <td>{formatDate(record.checkInTime)}</td>
                    <td>{record.facilityId?.name ?? '—'}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{formatTime(record.checkInTime)}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      {record.checkOutTime ? formatTime(record.checkOutTime) : (
                        <span className="badge badge-success">Active</span>
                      )}
                    </td>
                    <td>
                      <span className={'badge ' + (
                        record.method === 'qr' ? 'badge-success' :
                        record.method === 'manual' ? 'badge-info' : 'badge-warning'
                      )}>
                        {record.method}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="empty-state card">
          <div className="empty-state-icon">✅</div>
          <h3 style={{ color: 'var(--color-text)' }}>No attendance records</h3>
          <p className="text-muted text-sm">Your check-in history will appear here.</p>
        </div>
      )}
    </DashboardShell>
  )
}

export default MyAttendance