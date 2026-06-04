import { useState } from 'react'
import DashboardShell from '../../../components/layout/DashboardShell'
import MemberSearchInput from '../components/MemberSearchInput'
import CheckInModal from '../components/CheckInModal'
import '../styles/staff.styles.css'

const ManualCheckIn = () => {
  const [target, setTarget] = useState(null) // { memberId, searchQuery }

  const handleSelect = (member) => {
    // searchQuery: use email (unique, exact match works on backend regex)
    setTarget({
      memberId: member._id,
      searchQuery: member.email || member.phone || member.name,
    })
  }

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
          <MemberSearchInput onSelect={handleSelect} />

          <div className="st-checkin-hint">
            <strong>💡 Tip:</strong> Ask the member for their name, registered email, or
            phone number. Use the QR scanner for faster check-ins.
          </div>
        </div>

        {target && (
          <CheckInModal
            mode="manual"
            memberId={target.memberId}
            searchQuery={target.searchQuery}
            onClose={() => setTarget(null)}
            onSuccess={() => setTarget(null)}
          />
        )}
      </div>
    </DashboardShell>
  )
}

export default ManualCheckIn