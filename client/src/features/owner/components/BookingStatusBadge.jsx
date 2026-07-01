const STATUS_CONFIG = {
  confirmed                : { label: 'Confirmed',        color: 'confirmed'   },
  pending_cash             : { label: 'Pending Cash',     color: 'pending'     },
  pending_bank_verification: { label: 'Bank Transfer',    color: 'pending'     },
  pending                  : { label: 'Pending',          color: 'pending'     },
  tentative                : { label: 'Tentative',        color: 'tentative'   },
  cancelled                : { label: 'Cancelled',        color: 'cancelled'   },
  completed                : { label: 'Completed',        color: 'completed'   },
  no_show                  : { label: 'No Show',          color: 'no-show'     },
  refunded                 : { label: 'Refunded',         color: 'refunded'    },
}

const BookingStatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] ?? { label: status, color: 'default' }
  return (
    <span className={`ob-status-badge ob-status-${config.color}`}>
      {config.label}
    </span>
  )
}

export default BookingStatusBadge