import { useState } from 'react'
import DashboardShell from '../../../components/layout/DashboardShell'
import MemberSearchInput from '../components/MemberSearchInput'
import CheckInModal from '../components/CheckInModal'
import '../styles/staff.styles.css'

const ManualCheckIn = () => {
  const [selectedId, setSelectedId] = useState(null)

  return (
    <DashboardShell>
      <div className="st-page">
        <div className="st-header">
          <div>
            <h1 className="st-title">Manual Check-in</h1>
            <p className="st-subtitle">Search a member by name, email, or phone</p>
          </div>
        </div>

        <div className="st-checkin-card">
          <MemberSearchInput onSelect={(m) => setSelectedId(m._id)} />

          <div className="st-checkin-hint">
            <strong>💡 Tip:</strong> Ask the member for their name, registered email, or
            phone number. Use the QR scanner for faster check-ins.
          </div>
        </div>

        {selectedId && (
          <CheckInModal
            memberId={selectedId}
            onClose={() => setSelectedId(null)}
            onSuccess={() => setSelectedId(null)}
          />
        )}
      </div>
    </DashboardShell>
  )
}

export default ManualCheckIn