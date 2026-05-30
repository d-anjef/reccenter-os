import { useState, useEffect } from 'react'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance            from '../../../services/axiosInstance'
import toast                   from 'react-hot-toast'

const ManageCenters = () => {
  const [centers, setCenters]     = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchCenters = async () => {
      try {
        const response = await axiosInstance.get('/centers?limit=50')
        setCenters(response.data?.data?.centers ?? [])
      } catch {
        setCenters([])
      } finally {
        setIsLoading(false)
      }
    }
    fetchCenters()
  }, [])

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    })
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Manage Centers</h1>
      </div>

      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : centers.length > 0 ? (
        <div className="card">
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Center</th>
                  <th>Slug</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>Facilities</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {centers.map((center) => (
                  <tr key={center._id}>
                    <td>
                      <strong>{center.name}</strong>
                      <div className="text-xs text-muted">{center.email}</div>
                    </td>
                    <td className="text-sm" style={{ fontFamily: 'var(--font-mono)' }}>
                      {center.slug}
                    </td>
                    <td>
                      <span className={'badge ' + (
                        center.subscriptionPlan === 'enterprise' ? 'badge-warning' :
                        center.subscriptionPlan === 'pro' ? 'badge-info' : 'badge-muted'
                      )} style={{ textTransform: 'capitalize' }}>
                        {center.subscriptionPlan}
                      </span>
                    </td>
                    <td>
                      <span className={'badge ' + (
                        center.subscriptionStatus === 'active' ? 'badge-success' :
                        center.subscriptionStatus === 'grace'  ? 'badge-warning' : 'badge-danger'
                      )}>
                        {center.subscriptionStatus}
                      </span>
                    </td>
                    <td>
                      <div className="flex flex-gap-2" style={{ flexWrap: 'wrap' }}>
                        {center.enabledFacilities?.map((f) => (
                          <span key={f} className="plan-facility-tag">{f}</span>
                        ))}
                      </div>
                    </td>
                    <td className="text-sm text-muted">{formatDate(center.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="empty-state card">
          <div className="empty-state-icon">🏢</div>
          <h3 style={{ color: 'var(--color-text)' }}>No centers registered</h3>
        </div>
      )}
    </DashboardShell>
  )
}

export default ManageCenters