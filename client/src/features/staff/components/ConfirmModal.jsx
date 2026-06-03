const ConfirmModal = ({
  title = 'Confirm action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary', // primary | danger | success
  onConfirm,
  onClose,
  loading = false,
  children,
}) => {
  return (
    <div className="st-modal-overlay" onClick={onClose}>
      <div className="st-modal" onClick={(e) => e.stopPropagation()}>
        <div className="st-modal-head">
          <h2>{title}</h2>
          <button className="st-modal-close" onClick={onClose}>×</button>
        </div>

        <div className="st-modal-body">
          {message && <p className="st-modal-text">{message}</p>}
          {children}
        </div>

        <div className="st-modal-foot">
          <button className="st-btn st-btn-ghost" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </button>
          <button
            className={`st-btn st-btn-${variant}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Processing…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal