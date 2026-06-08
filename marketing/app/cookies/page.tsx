// marketing/app/cookies/page.tsx

import type { Metadata } from 'next'
import LegalPage from '@/components/marketing/LegalPage'
import { SITE, COMPANY } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: `How ${SITE.name} uses cookies and similar tracking technologies.`,
}

export default function CookiesPage() {
  return (
    <LegalPage title="Cookie Policy" lastUpdated="December 1, 2026">
      <p>
        This Cookie Policy explains how <strong>{SITE.name}</strong> uses
        cookies and similar technologies on our website. By using our site, you
        consent to the cookies described below.
      </p>

      <h2>1. What Are Cookies?</h2>
      <p>
        Cookies are small text files stored on your device when you visit a
        website. They help websites remember your preferences, login state, and
        usage patterns.
      </p>

      <h2>2. Types of Cookies We Use</h2>

      <h3>2.1 Essential Cookies (Always Active)</h3>
      <p>
        These cookies are necessary for the website to function. You cannot opt
        out of these.
      </p>
      <table>
        <thead>
          <tr>
            <th>Cookie</th>
            <th>Purpose</th>
            <th>Duration</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>accessToken</td>
            <td>Authentication — keeps you logged in</td>
            <td>1 hour</td>
          </tr>
          <tr>
            <td>refreshToken</td>
            <td>Auto-renew your session</td>
            <td>7 days</td>
          </tr>
          <tr>
            <td>tenantSlug</td>
            <td>Identify your center</td>
            <td>Session</td>
          </tr>
        </tbody>
      </table>

      <h3>2.2 Functional Cookies (Optional)</h3>
      <p>
        These remember your preferences (language, theme, sidebar state) for a
        better experience.
      </p>

      <h3>2.3 Analytics Cookies (Optional)</h3>
      <p>
        We may use privacy-friendly analytics (such as Plausible or Vercel
        Analytics) to understand how visitors use our marketing site. These do
        NOT track you across other websites.
      </p>
      <table>
        <thead>
          <tr>
            <th>Provider</th>
            <th>Data Collected</th>
            <th>Privacy</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Plausible / Vercel Analytics</td>
            <td>Page views, referrer, country, device type</td>
            <td>No personal data, no cross-site tracking</td>
          </tr>
        </tbody>
      </table>

      <h3>2.4 Marketing Cookies (Optional)</h3>
      <p>
        Currently, we do <strong>NOT</strong> use marketing or advertising
        cookies. If this changes, we will update this policy and request your
        consent.
      </p>

      <h2>3. Third-Party Cookies</h2>
      <p>Some features use third-party services that set their own cookies:</p>
      <ul>
        <li>
          <strong>Khalti</strong> — payment processing on checkout pages
        </li>
        <li>
          <strong>eSewa</strong> — payment processing on checkout pages
        </li>
        <li>
          <strong>Google Fonts</strong> — typography (via Next.js, self-hosted
          where possible)
        </li>
        <li>
          <strong>Cloudinary</strong> — image and file delivery
        </li>
      </ul>
      <p>
        We do not control these third-party cookies. Refer to their respective
        privacy policies for more information.
      </p>

      <h2>4. Managing Cookies</h2>

      <h3>4.1 Browser Settings</h3>
      <p>
        Most browsers let you control cookies through settings. You can:
      </p>
      <ul>
        <li>View what cookies are stored on your device</li>
        <li>Delete existing cookies</li>
        <li>Block cookies from specific sites or all sites</li>
        <li>Set browsers to notify you before accepting cookies</li>
      </ul>

      <p>Find instructions for your browser:</p>
      <ul>
        <li>
          <a
            href="https://support.google.com/chrome/answer/95647"
            target="_blank"
            rel="noreferrer"
          >
            Google Chrome
          </a>
        </li>
        <li>
          <a
            href="https://support.mozilla.org/en-US/kb/cookies-information-websites-store-on-your-computer"
            target="_blank"
            rel="noreferrer"
          >
            Mozilla Firefox
          </a>
        </li>
        <li>
          <a
            href="https://support.apple.com/guide/safari/manage-cookies-sfri11471/mac"
            target="_blank"
            rel="noreferrer"
          >
            Safari
          </a>
        </li>
        <li>
          <a
            href="https://support.microsoft.com/en-us/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09"
            target="_blank"
            rel="noreferrer"
          >
            Microsoft Edge
          </a>
        </li>
      </ul>

      <h3>4.2 Impact of Blocking Cookies</h3>
      <p>
        Blocking essential cookies may break core features like login,
        bookings, and payments. Functional and analytics cookies can be safely
        disabled without affecting core functionality.
      </p>

      <h2>5. Do Not Track</h2>
      <p>
        We respect Do Not Track (DNT) signals. If your browser sends a DNT
        request, we will not enable optional analytics or marketing cookies.
      </p>

      <h2>6. Changes to This Policy</h2>
      <p>
        We may update this Cookie Policy as we add features or work with new
        service providers. Material changes will be highlighted on our site or
        notified via email.
      </p>

      <h2>7. Contact</h2>
      <p>For questions about cookies or tracking:</p>
      <ul>
        <li>
          Email:{' '}
          <a href="mailto:hello@reccenteros.com">hello@reccenteros.com</a>
        </li>
        <li>Phone: {COMPANY.phone}</li>
      </ul>
    </LegalPage>
  )
}