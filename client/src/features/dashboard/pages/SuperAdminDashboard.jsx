import DashboardShell from '../../../components/layout/DashboardShell'
import { Link }       from 'react-router-dom'

const SuperAdminDashboard = () => {
  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Super Admin Dashboard</h1>
        <Link to="/admin/centers" className="btn btn-primary btn-sm">
          Manage Centers
        </Link>
      </div>

      {/* Platform Stats */}
      <div className="grid-4 mb-8">
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Centers</span>
            <span className="stat-value">12</span>
            <span className="stat-change positive">↑ 2 this month</span>
          </div>
          <div className="stat-icon primary">🏢</div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Monthly Revenue (MRR)</span>
            <span className="stat-value">Rs. 85K</span>
            <span className="stat-change positive">↑ 15.3%</span>
          </div>
          <div className="stat-icon success">💰</div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Users</span>
            <span className="stat-value">1,248</span>
          </div>
          <div className="stat-icon info">👥</div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Suspended</span>
            <span className="stat-value">1</span>
          </div>
          <div className="stat-icon danger">⚠️</div>
        </div>
      </div>

      {/* Recent Centers */}
      <div className="dash-section">
        <div className="dash-section-header">
          <h2 className="dash-section-title">Recent Centers</h2>
          <Link to="/admin/centers" className="dash-section-action">
            View all →
          </Link>
        </div>

        <div className="card">
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Center</th>
                  <th>Plan</th>
                  <th>Members</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Peak Fitness Center</strong></td>
                  <td><span className="badge badge-info">Pro</span></td>
                  <td>245</td>
                  <td><span className="badge badge-success">Active</span></td>
                  <td>2024-01-15</td>
                </tr>
                <tr>
                  <td><strong>Himalaya Sports Club</strong></td>
                  <td><span className="badge badge-muted">Basic</span></td>
                  <td>89</td>
                  <td><span className="badge badge-success">Active</span></td>
                  <td>2024-02-20</td>
                </tr>
                <tr>
                  <td><strong>Valley Rec Center</strong></td>
                  <td><span className="badge badge-muted">Basic</span></td>
                  <td>34</td>
                  <td><span className="badge badge-danger">Suspended</span></td>
                  <td>2024-03-05</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}

export default SuperAdminDashboard