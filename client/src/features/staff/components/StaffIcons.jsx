const SVG = ({ children, ...props }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    width="1em"
    height="1em"
    style={{ flexShrink: 0 }}
    {...props}
  >
    {children}
  </svg>
)
// ─── Action icons ────────────────────────────────────────────────────────────

export const QrIcon = () => (
  <SVG>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <path d="M14 14h2v2h-2zM18 14h3M14 18h1M17 18h3M14 21h3M20 18v3" />
  </SVG>
)

export const SearchCheckIcon = () => (
  <SVG>
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.35-4.35" />
    <polyline points="8,11 10,13 14,9" />
  </SVG>
)

export const CashIcon = () => (
  <SVG>
    <rect x="1" y="4" width="22" height="16" rx="2" />
    <circle cx="12" cy="12" r="3" />
    <path d="M1 9h4M19 9h4M1 15h4M19 15h4" />
  </SVG>
)

export const BankIcon = () => (
  <SVG>
    <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M8 10v11M12 10v11M16 10v11M20 10v11" />
  </SVG>
)

export const UserCheckIcon = () => (
  <SVG>
    <circle cx="9" cy="7" r="3" />
    <path d="M3 21v-2a4 4 0 014-4h4a4 4 0 014 4v2" />
    <polyline points="16,11 18,13 22,9" />
  </SVG>
)

export const TrophyIcon = () => (
  <SVG>
    <path d="M6 9H4.5a2.5 2.5 0 010-5H6M18 9h1.5a2.5 2.5 0 000-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0012 0V2z" />
  </SVG>
)

// ─── Stat icons ──────────────────────────────────────────────────────────────

export const CalendarIcon = () => (
  <SVG>
    <rect x="3" y="4" width="18" height="17" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </SVG>
)

export const CheckIcon = () => (
  <SVG>
    <polyline points="4,12 9,17 20,6" />
  </SVG>
)

// ─── Facility icons ──────────────────────────────────────────────────────────

export const FutsalIcon = () => (
  <SVG>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M12 2.5c0 4-4 7-4 7s4 3 4 7M12 2.5c0 4 4 7 4 7s-4 3-4 7" />
    <path d="M2.5 12h19" />
  </SVG>
)

export const GymIcon = () => (
  <SVG>
    <rect x="2.5" y="9" width="3" height="6" rx="1" />
    <rect x="18.5" y="9" width="3" height="6" rx="1" />
    <rect x="5.5" y="7" width="2.5" height="10" rx="1" />
    <rect x="16" y="7" width="2.5" height="10" rx="1" />
    <path d="M8 12h8" strokeWidth="2.5" />
  </SVG>
)

export const SwimmingIcon = () => (
  <SVG>
    <circle cx="18" cy="6" r="1.5" />
    <path d="M5 18c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0" />
    <path d="M5 14c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0" />
    <path d="M15.5 10l-5-4L8 10M8 10v4" />
  </SVG>
)

export const CardioIcon = () => (
  <SVG>
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
  </SVG>
)

export const ZumbaIcon = () => (
  <SVG>
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </SVG>
)

export const FACILITY_ICON_MAP = {
  futsal  : FutsalIcon,
  gym     : GymIcon,
  swimming: SwimmingIcon,
  cardio  : CardioIcon,
  zumba   : ZumbaIcon,
}

// Add to client/src/features/staff/components/StaffIcons.jsx

export const CloseIcon = () => (
  <SVG>
    <path d="M18 6L6 18M6 6l12 12" />
  </SVG>
)

export const EyeIcon = () => (
  <SVG>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </SVG>
)

export const BellAlertIcon = () => (
  <SVG>
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 01-3.46 0" />
  </SVG>
)

export const PartyIcon = () => (
  <SVG>
    <circle cx="12" cy="12" r="9" />
    <polyline points="8,12 11,15 16,9" />
  </SVG>
)

export const InfoIcon = () => (
  <SVG>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v.01M12 11v5" />
  </SVG>
)

export const AlertIcon = () => (
  <SVG>
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
    <path d="M12 9v4M12 17h.01" />
  </SVG>
)

export const CheckCircleIcon = () => (
  <SVG>
    <circle cx="12" cy="12" r="9" />
    <polyline points="8,12 11,15 16,9" />
  </SVG>
)

export const XCircleIcon = () => (
  <SVG>
    <circle cx="12" cy="12" r="9" />
    <path d="M15 9l-6 6M9 9l6 6" />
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

export const SearchIcon = () => (
  <SVG>
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.35-4.35" />
  </SVG>
)

export const TrendingUpIcon = () => (
  <SVG>
    <polyline points="22,7 13.5,15.5 8.5,10.5 2,17" />
    <polyline points="16,7 22,7 22,13" />
  </SVG>
)

export const MapPinIcon = () => (
  <SVG>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
    <circle cx="12" cy="10" r="3" />
  </SVG>
)

export const ExternalLinkIcon = () => (
  <SVG>
    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
    <polyline points="15,3 21,3 21,9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </SVG>
)

export const SaveIcon = () => (
  <SVG>
    <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
    <polyline points="17,21 17,13 7,13 7,21" />
    <polyline points="7,3 7,8 15,8" />
  </SVG>
)

export const MailIcon = () => (
  <SVG>
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </SVG>
)

export const PhoneIcon = () => (
  <SVG>
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.8 19.79 19.79 0 01.01 2.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16h-.08z" />
  </SVG>
)

export const WalkInIcon = () => (
  <SVG>
    <circle cx="13" cy="4" r="1.5" />
    <path d="M7.5 7L10 14l4-3 2 5M9.5 8.5L7 13M14 8.5L16 7" />
  </SVG>
)

export const TicketIcon = () => (
  <SVG>
    <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2v-5a2 2 0 010-4V7a2 2 0 00-2-2H5a2 2 0 00-2 2z" />
    <line x1="13" y1="5" x2="13" y2="7" />
    <line x1="13" y1="11" x2="13" y2="13" />
    <line x1="13" y1="17" x2="13" y2="19" />
  </SVG>
)

export const ClockIcon = () => (
  <SVG>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12,6 12,12 16,14" />
  </SVG>
)   

export const UserIcon = () => (
  <SVG>
    <path d="M20 21v-2a4 4 0 00-3-3.87M4 21v-2a4 4 0 013-3.87M16 7a4 4 0 11-8 0 4 4 0 018 0z" />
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

export const getFacilityIcon = (type) =>
  FACILITY_ICON_MAP[type] ?? CalendarIcon