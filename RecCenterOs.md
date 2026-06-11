# 🏟️ RecCenterOS

> Multi-tenant SaaS for managing recreation centers in Nepal — futsal, swimming, gym, cardio, zumba.

**Live:** [reccenteros.xyz](https://reccenteros.xyz) · [app.reccenteros.xyz](https://app.reccenteros.xyz)

---

## What it does

One platform that lets rec center owners run their entire business:
- 📅 **Bookings** — Slot-based (futsal), ticket-based (swimming), membership-based (gym/cardio/zumba), and walk-ins
- 💳 **Payments** — Cash, eSewa, Khalti, bank transfer with screenshot verification
- 👥 **Members** — Registration, approval, QR check-in, attendance tracking
- ⭐ **Loyalty** — Automatic free game rewards for repeat customers
- 🎉 **Events** — Block facilities for tournaments and classes
- 📊 **Reports** — Revenue, occupancy, attendance analytics
- 🏢 **Branding** — Each center gets `{slug}.reccenteros.xyz` with custom logo/colors

---

## Tech Stack

| Layer       | Technology                                          |
|-------------|-----------------------------------------------------|
| Frontend    | React 18, Vite, React Router, Axios, PWA (Workbox) |
| Backend     | Node.js 20, Express, MongoDB, Mongoose, JWT        |
| Email       | Resend + Nodemailer                                |
| Images      | Cloudinary                                         |
| Payments    | eSewa, Khalti, bank transfer + cash                |
| Hosting     | Vercel (frontend), Render (backend), MongoDB Atlas |

---

## Architecture

**Multi-tenant subdomain routing:**
- `reccenteros.xyz` → Marketing landing page
- `app.reccenteros.xyz` → Platform admin (RecCenterOS team)
- `{slug}.reccenteros.xyz` → Tenant rec center sites

**Tenant isolation:** Every document has a required `centerId`. The `resolveTenant` middleware reads `X-Tenant-Slug` from the frontend and scopes all queries — zero data leakage between centers.

**Roles:** `superadmin` → `owner` → `staff` → `member`

---

## Key Features

### For Members
- Browse facilities + book slots/memberships
- Recurring weekly bookings with 10% discount
- 4 payment methods including bank transfer screenshots
- QR code for venue check-in
- Loyalty rewards (10th game free)
- Email notifications for every booking event

### For Staff
- Today's bookings dashboard
- Walk-in bookings (no-account customers)
- Dual cash flow: "Confirm Booking" (reserve now, pay later) or "Collect Cash" (paid fully)
- Bank transfer screenshot verification
- QR + manual member check-in

### For Owners
- Facility management (pricing tiers, hours, capacity)
- Membership plan configuration
- Event blocking
- Revenue + occupancy reports
- Staff account management
- Tenant site customization

---

## Production Status

✅ All core features live and tested  
✅ Mobile responsive (iOS safe-area support)  
✅ PWA installable on Android/iOS  
✅ Auto-cancel cron for unconfirmed bookings  
✅ Email notifications for all events  
✅ Multi-tenant subdomain routing  

---

## Roadmap

- [ ] NFC tap-to-enter attendance
- [ ] Native iOS/Android apps
- [ ] SMS notifications (local Nepali provider)
- [ ] Nepali language support
- [ ] WhatsApp booking confirmations

---

## Built By

**[Anjef Dangol]** — Solo developer, 13 sessions, ~3 months  
contact@reccenteros.xyz