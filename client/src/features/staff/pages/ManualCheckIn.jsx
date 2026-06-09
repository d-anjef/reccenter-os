import { useState } from 'react'
import DashboardShell    from '../../../components/layout/DashboardShell'
import MemberSearchInput from '../components/MemberSearchInput'
import CheckInModal      from '../components/CheckInModal'
import { InfoIcon }      from '../components/StaffIcons'
import '../styles/staff.styles.css'

const ManualCheckIn = () => {
  const [target, setTarget] = useState(null)

  const handleSelect = (member) => {
    setTarget({
      memberId   : member._id,
      searchQuery: member.email ?? member.phone ?? member.name,
    })
  }

  return (
    <DashboardShell>
      <div className="st-root">
        <div className="st-page">

          <div className="st-header">
            <div className="st-header-left">
              <span className="st-eyebrow">Staff</span>
              <h1 className="st-title">Manual Check-in</h1>
              <p className="st-subtitle">
                Search a member by name, email, or phone number
              </p>
            </div>
          </div>

          <div className="st-checkin-card">
            <MemberSearchInput onSelect={handleSelect} />

            <div className="st-checkin-hint">
              <InfoIcon />
              <div>
                <strong>Tip:</strong> Ask the member for their name,
                registered email, or phone number. Use the QR scanner
                for faster check-ins.
              </div>
            </div>
          </div>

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
    </DashboardShell>
  )
}

export default ManualCheckIn