// Layout module icons — all SVG, no emoji
// Stroke-based, consistent 1.8px weight

const SVG = ({ children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
)

export const HomeIcon = () => (
  <SVG>
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
    <polyline points="9,22 9,12 15,12 15,22" />
  </SVG>
)

export const CalendarIcon = () => (
  <SVG>
    <rect x="3" y="4" width="18" height="17" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </SVG>
)

export const ListIcon = () => (
  <SVG>
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </SVG>
)

export const CreditCardIcon = () => (
  <SVG>
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <path d="M2 10h20M6 15h2M10 15h4" />
  </SVG>
)

export const UserIcon = () => (
  <SVG>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </SVG>
)

export const UsersIcon = () => (
  <SVG>
    <circle cx="9" cy="7" r="3" />
    <path d="M3 21v-2a4 4 0 014-4h4a4 4 0 014 4v2" />
    <circle cx="17" cy="8" r="2.5" />
    <path d="M21 20v-1.5A3.5 3.5 0 0018 15" />
  </SVG>
)

export const SettingsIcon = () => (
  <SVG>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
  </SVG>
)

export const BarChartIcon = () => (
  <SVG>
    <line x1="12" y1="20" x2="12" y2="10" />
    <line x1="18" y1="20" x2="18" y2="4" />
    <line x1="6" y1="20" x2="6" y2="16" />
  </SVG>
)

export const ActivityIcon = () => (
  <SVG>
    <polyline points="22,12 18,12 15,21 9,3 6,12 2,12" />
  </SVG>
)

export const GridIcon = () => (
  <SVG>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </SVG>
)

export const LogOutIcon = () => (
  <SVG>
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
    <polyline points="16,17 21,12 16,7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </SVG>
)

export const TagIcon = () => (
  <SVG>
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </SVG>
)

export const ClipboardIcon = () => (
  <SVG>
    <path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2" />
    <rect x="8" y="2" width="8" height="4" rx="1" />
  </SVG>
)

export const BuildingIcon = () => (
  <SVG>
    <path d="M3 21h18M3 7l9-4 9 4M4 21V7M20 21V7" />
    <path d="M9 21v-4a2 2 0 012-2h2a2 2 0 012 2v4" />
    <path d="M9 10h.01M15 10h.01M9 14h.01M15 14h.01" />
  </SVG>
)

export const CheckSquareIcon = () => (
  <SVG>
    <polyline points="9,11 12,14 22,4" />
    <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
  </SVG>
)

export const MailIcon = () => (
  <SVG>
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </SVG>
)

export const MenuIcon = () => (
  <SVG>
    <line x1="3"  y1="6"  x2="21" y2="6"  />
    <line x1="3"  y1="12" x2="21" y2="12" />
    <line x1="3"  y1="18" x2="21" y2="18" />
  </SVG>
)

export const BellIcon = () => (
  <SVG>
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 01-3.46 0" />
  </SVG>
)

/* ─── Brand icon (replaces 🏋️ emoji) ─────────────────────────── */
export const BrandIcon = () => (
  <SVG>
    <rect x="2.5" y="9" width="3" height="6" rx="1" />
    <rect x="18.5" y="9" width="3" height="6" rx="1" />
    <rect x="5.5" y="7" width="2.5" height="10" rx="1" />
    <rect x="16" y="7" width="2.5" height="10" rx="1" />
    <path d="M8 12h8" strokeWidth="2.5" />
  </SVG>
)