import { useEffect } from 'react'
import { CloseIcon } from './StaffIcons'

const ConfirmModal = ({
  title         = 'Confirm action',
  message,
  confirmLabel  = 'Confirm',
  cancelLabel   = 'Cancel',
  variant       = 'primary',  // primary | danger | success
  onConfirm,
  onClose,
  loading       = false,
  children,
}) => {

  // ESC to close
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !loading) onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, loading])

  // Map variant to button class
  const btnClassMap = {
    primary: 'st-btn-primary',
    danger : 'st-btn-danger',
    success: 'st-btn-success',
  }
  const btnClass = btnClassMap[variant] ?? 'st-btn-primary'

  return (
    <div className="st-modal-overlay" onClick={loading ? undefined : onClose}>
      <div className="st-modal" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="st-modal-head">
          <h2>{title}</h2>
          <button
            className="st-modal-close"
            onClick={onClose}
            disabled={loading}
            type="button"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Body */}
        <div className="st-modal-body">
          {message && <p className="st-modal-text">{message}</p>}
          {children}
        </div>

        {/* Footer */}
        <div className="st-modal-foot">
          <button
            className="st-btn st-btn-ghost"
            onClick={onClose}
            disabled={loading}
          >
            {cancelLabel}
          </button>
          <button
            className={`st-btn ${btnClass}`}
            onClick={onConfirm}
            disabled={loading}
            style={{ minWidth: 120 }}
          >
            {loading ? 'Processing…' : confirmLabel}
          </button>
        </div>

      </div>
    </div>
  )
}

export default ConfirmModal