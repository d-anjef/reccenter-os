// client/src/features/auth/components/AuthFormElements.jsx

import { useState, forwardRef } from 'react'
import { EyeIcon, EyeOffIcon, AlertCircleIcon } from './AuthIcons'

// ─── Floating Label Input ────────────────────────────────────
export const FloatingInput = forwardRef(
  ({ label, error, icon, type = 'text', ...props }, ref) => {
    const [showPwd, setShowPwd] = useState(false)
    const isPassword = type === 'password'
    const actualType = isPassword && showPwd ? 'text' : type

    return (
      <div className="fi-wrap">
        <div className={`fi-field ${error ? 'fi-error' : ''}`}>
          {icon && <span className="fi-icon">{icon}</span>}
          <input
            ref={ref}
            type={actualType}
            placeholder=" "
            className={`fi-input ${icon ? 'fi-input-has-icon' : ''}`}
            {...props}
          />
          <label className={`fi-label ${icon ? 'fi-label-has-icon' : ''}`}>
            {label}
          </label>
          {isPassword && (
            <button
              type="button"
              className="fi-toggle"
              onClick={() => setShowPwd((v) => !v)}
              aria-label={showPwd ? 'Hide password' : 'Show password'}
            >
              {showPwd ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          )}
        </div>
        {error && (
          <span className="fi-error-text">
            <AlertCircleIcon />
            {error}
          </span>
        )}
      </div>
    )
  }
)

FloatingInput.displayName = 'FloatingInput'

// ─── Primary Button ───────────────────────────────────────────
export const PrimaryButton = ({
  children,
  loading,
  className = '',
  ...props
}) => (
  <button
    {...props}
    disabled={loading || props.disabled}
    className={`pb-btn ${className}`}
  >
    {loading && <span className="pb-spinner" />}
    <span>{loading ? 'Please wait...' : children}</span>
  </button>
)

// ─── Divider with text ────────────────────────────────────────
export const Divider = ({ children }) => (
  <div className="div-line">
    <div className="div-bar" />
    <span className="div-text">{children}</span>
    <div className="div-bar" />
  </div>
)

// ─── Alert (error message) ────────────────────────────────────
export const Alert = ({ children, type = 'error' }) => (
  <div className={`alert alert-${type}`}>
    <AlertCircleIcon />
    <span>{children}</span>
  </div>
)