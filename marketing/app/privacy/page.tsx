// marketing/app/privacy/page.tsx

import type { Metadata } from 'next'
import LegalPage from '@/components/marketing/LegalPage'
import { SITE, COMPANY } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `How ${SITE.name} collects, uses, and protects your personal information.`,
}

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" lastUpdated="December 1, 2026">
      <p>
        At <strong>{SITE.name}</strong>, your privacy matters. This Privacy
        Policy explains what data we collect, how we use it, and your rights.
        By using our Service, you agree to this Policy.
      </p>

      <h2>1. Who We Are</h2>
      <p>
        {COMPANY.legalName} (&quot;we,&quot; &quot;our,&quot; &quot;us&quot;)
        operates the {SITE.name} platform from {COMPANY.address}. We are the
        data controller for the personal information you provide.
      </p>

      <h2>2. Information We Collect</h2>

      <h3>2.1 Information You Provide</h3>
      <p>When you use {SITE.name}, you may provide us:</p>
      <ul>
        <li>
          <strong>Account information</strong> — name, email, phone, password,
          company name
        </li>
        <li>
          <strong>Profile information</strong> — photo, address, date of birth
        </li>
        <li>
          <strong>Payment information</strong> — bank account details,
          transaction IDs (we do NOT store full card numbers)
        </li>
        <li>
          <strong>Business data</strong> — facility info, member records,
          bookings, schedules
        </li>
        <li>
          <strong>Communications</strong> — emails, support messages, demo
          requests
        </li>
      </ul>

      <h3>2.2 Information Collected Automatically</h3>
      <ul>
        <li>
          <strong>Usage data</strong> — pages visited, features used, time spent
        </li>
        <li>
          <strong>Device info</strong> — browser, IP address, device type, OS
        </li>
        <li>
          <strong>Cookies</strong> — see our{' '}
          <a href="/cookies">Cookie Policy</a> for details
        </li>
        <li>
          <strong>Log data</strong> — error reports, security events
        </li>
      </ul>

      <h3>2.3 Information from Third Parties</h3>
      <p>We may receive data from:</p>
      <ul>
        <li>Payment processors (Khalti, eSewa) — transaction confirmations</li>
        <li>OAuth providers (Google) — if you sign in with Google</li>
        <li>Email service (Resend) — delivery status of our emails</li>
      </ul>

      <h2>3. How We Use Your Information</h2>
      <p>We use your data to:</p>
      <ul>
        <li>Provide, maintain, and improve the Service</li>
        <li>Process payments and send invoices</li>
        <li>Send service-related emails (account, billing, security)</li>
        <li>Respond to support requests</li>
        <li>Send marketing communications (you can opt out anytime)</li>
        <li>Detect fraud, abuse, and security threats</li>
        <li>Comply with legal obligations under Nepali law</li>
        <li>Analyze usage to improve features and performance</li>
      </ul>

      <h2>4. Legal Basis for Processing</h2>
      <p>We process your data based on:</p>
      <ul>
        <li>
          <strong>Contract</strong> — to deliver the Service you signed up for
        </li>
        <li>
          <strong>Legitimate interest</strong> — to improve our products and
          prevent fraud
        </li>
        <li>
          <strong>Consent</strong> — for marketing emails and non-essential
          cookies
        </li>
        <li>
          <strong>Legal obligation</strong> — to comply with tax and regulatory
          requirements
        </li>
      </ul>

      <h2>5. Sharing Your Information</h2>
      <p>
        We <strong>do NOT sell your personal data</strong>. We share data only
        with:
      </p>
      <ul>
        <li>
          <strong>Service providers</strong> we depend on:
          <ul>
            <li>MongoDB Atlas — database hosting</li>
            <li>Cloudinary — image and file storage</li>
            <li>Resend — transactional email delivery</li>
            <li>Render / Vercel — application hosting</li>
            <li>Khalti, eSewa — payment processing</li>
          </ul>
        </li>
        <li>
          <strong>Legal authorities</strong> — when required by law (court
          order, subpoena, government request)
        </li>
        <li>
          <strong>Business transfers</strong> — in case of merger, acquisition,
          or sale (you will be notified)
        </li>
        <li>
          <strong>With your consent</strong> — for any other sharing not listed
        </li>
      </ul>

      <h2>6. Data Retention</h2>
      <ul>
        <li>
          <strong>Active accounts</strong> — data kept as long as your account
          is active
        </li>
        <li>
          <strong>Cancelled accounts</strong> — exportable for 30 days, then
          deleted
        </li>
        <li>
          <strong>Backups</strong> — retained for 90 days for disaster recovery
        </li>
        <li>
          <strong>Financial records</strong> — retained 5 years per Nepal tax
          law
        </li>
        <li>
          <strong>Logs</strong> — retained 90 days for security analysis
        </li>
      </ul>

      <h2>7. Your Rights</h2>
      <p>You have the right to:</p>
      <ul>
        <li>
          <strong>Access</strong> — request a copy of your data
        </li>
        <li>
          <strong>Correct</strong> — update inaccurate information
        </li>
        <li>
          <strong>Delete</strong> — request deletion of your data
        </li>
        <li>
          <strong>Export</strong> — receive your data in CSV/JSON format
        </li>
        <li>
          <strong>Object</strong> — to certain types of processing
        </li>
        <li>
          <strong>Withdraw consent</strong> — for marketing emails or cookies
        </li>
        <li>
          <strong>Complain</strong> — to relevant data protection authorities
        </li>
      </ul>
      <p>
        To exercise these rights, email{' '}
        <a href="mailto:hello@reccenteros.com">hello@reccenteros.com</a>. We
        will respond within 30 days.
      </p>

      <h2>8. Data Security</h2>
      <p>We protect your data through:</p>
      <ul>
        <li>HTTPS encryption for all data in transit</li>
        <li>Encrypted storage of passwords (bcrypt) and sensitive fields</li>
        <li>Regular security audits and updates</li>
        <li>Access controls and role-based permissions</li>
        <li>Automated backups and disaster recovery</li>
        <li>Rate limiting and intrusion detection</li>
      </ul>
      <p>
        Despite our best efforts, no system is 100% secure. We will notify you
        within 72 hours of any data breach affecting your information.
      </p>

      <h2>9. International Data Transfers</h2>
      <p>
        Your data may be processed in countries outside Nepal where our service
        providers operate (e.g., USA, EU). We ensure these transfers comply
        with applicable data protection laws and use providers with
        industry-standard security.
      </p>

      <h2>10. Children&apos;s Privacy</h2>
      <p>
        {SITE.name} is not intended for users under 18. We do not knowingly
        collect data from children. If you believe a child has provided us
        data, contact us for immediate removal.
      </p>

      <h2>11. Cookies &amp; Tracking</h2>
      <p>
        We use cookies and similar technologies. See our{' '}
        <a href="/cookies">Cookie Policy</a> for details on what we use and how
        to control them.
      </p>

      <h2>12. Third-Party Links</h2>
      <p>
        Our platform may contain links to third-party websites. We are not
        responsible for their privacy practices. Review their policies before
        providing any data.
      </p>

      <h2>13. Changes to This Policy</h2>
      <p>
        We may update this Privacy Policy. Material changes will be notified
        via email or in-app at least 30 days before taking effect. The
        &quot;Last updated&quot; date at the top reflects the most recent
        version.
      </p>

      <h2>14. Contact Us</h2>
      <p>For privacy-related questions or to exercise your rights:</p>
      <ul>
        <li>Email: <a href="mailto:hello@reccenteros.com">hello@reccenteros.com</a></li>
        <li>Phone: {COMPANY.phone}</li>
        <li>Address: {COMPANY.address}</li>
      </ul>
    </LegalPage>
  )
}