// All SVG icons for notification types — no emoji

const SVG = ({ children, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {children}
  </svg>
)

// ─── Notification type icons ─────────────────────────────────────────────────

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

export const MoneyIcon = () => (
  <SVG>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v10M9.5 9.5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5c0 2.5-5 2.5-5 5 0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5" />
  </SVG>
)

export const BankIcon = () => (
  <SVG>
    <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M8 10v11M12 10v11M16 10v11M20 10v11" />
  </SVG>
)

export const TrophyIcon = () => (
  <SVG>
    <path d="M6 9H4.5a2.5 2.5 0 010-5H6M18 9h1.5a2.5 2.5 0 000-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0012 0V2z" />
  </SVG>
)

export const AlertIcon = () => (
  <SVG>
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
    <path d="M12 9v4M12 17h.01" />
  </SVG>
)

export const BanIcon = () => (
  <SVG>
    <circle cx="12" cy="12" r="9" />
    <path d="M4.93 4.93l14.14 14.14" />
  </SVG>
)

export const RepeatIcon = () => (
  <SVG>
    <polyline points="17,1 21,5 17,9" />
    <path d="M3 11V9a4 4 0 014-4h14" />
    <polyline points="7,23 3,19 7,15" />
    <path d="M21 13v2a4 4 0 01-4 4H3" />
  </SVG>
)

export const InboxIcon = () => (
  <SVG>
    <path d="M1 9h3.5L6 12h4l1.5-3H15" />
    <path d="M2.5 3h11L15 9H1L2.5 3z" />
  </SVG>
)

export const BellIcon = () => (
  <SVG>
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 01-3.46 0" />
  </SVG>
)

export const CalendarCheckIcon = () => (
  <SVG>
    <rect x="3" y="4" width="18" height="17" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
    <polyline points="9,16 11,18 15,14" />
  </SVG>
)

export const ArrowRightIcon = () => (
  <SVG>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </SVG>
)

// ─── Type → icon + color mapping ─────────────────────────────────────────────

export const NOTIFICATION_TYPE_MAP = {
  booking_confirmed       : { Icon: CalendarCheckIcon, color: 'green'  },
  booking_cancelled       : { Icon: XCircleIcon,       color: 'red'    },
  payment_received        : { Icon: MoneyIcon,         color: 'green'  },
  payment_rejected        : { Icon: XCircleIcon,       color: 'red'    },
  bank_transfer_approved  : { Icon: BankIcon,          color: 'green'  },
  bank_transfer_rejected  : { Icon: BankIcon,          color: 'red'    },
  event_tomorrow          : { Icon: TrophyIcon,        color: 'purple' },
  membership_expiring     : { Icon: AlertIcon,         color: 'amber'  },
  membership_expired      : { Icon: XCircleIcon,       color: 'red'    },
  subscription_overdue    : { Icon: AlertIcon,         color: 'amber'  },
  subscription_suspended  : { Icon: BanIcon,           color: 'red'    },
  recurring_generated     : { Icon: RepeatIcon,        color: 'blue'   },
}

export const getNotificationConfig = (type) =>
  NOTIFICATION_TYPE_MAP[type] ?? { Icon: BellIcon, color: 'gray' }