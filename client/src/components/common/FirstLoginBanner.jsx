import { useAuth } from '../../context/AuthContext'

const FirstLoginBanner = () => {
  const { showFirstLoginBanner, firstLoginBannerMessage } = useAuth()

  if (!showFirstLoginBanner) return null

  return (
    <div style={{
      background   : '#fefce8',
      border       : '1px solid #fde047',
      borderRadius : 0,
      padding      : '10px 20px',
      display      : 'flex',
      alignItems   : 'center',
      gap          : 10,
      fontSize     : 13,
      fontWeight   : 500,
      color        : '#854d0e',
      width        : '100%',
    }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round"
        style={{ flexShrink: 0 }}>
        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        <path d="M12 9v4M12 17h.01" />
      </svg>
      {firstLoginBannerMessage}
      <a
        href="/auth/change-password"
        style={{
          marginLeft    : 'auto',
          color         : '#854d0e',
          fontWeight    : 700,
          textDecoration: 'underline',
          whiteSpace    : 'nowrap',
        }}
      >
        Change Password
      </a>
    </div>
  )
}

export default FirstLoginBanner