// marketing/app/refund-policy/page.tsx

import type { Metadata } from 'next'
import LegalPage from '@/components/marketing/LegalPage'
import { SITE, COMPANY } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'Refund Policy',
  description: `${SITE.name} refund and cancellation policy.`,
}

export default function RefundPolicyPage() {
  return (
    <LegalPage title="Refund Policy" lastUpdated="December 1, 2026">
      <p>
        At <strong>{SITE.name}</strong>, we want you to be confident in your
        purchase. This Refund Policy explains when refunds apply, how to
        request one, and what to expect.
      </p>

      <h2>1. Free Trial</h2>
      <p>
        We offer a <strong>14-day free trial</strong> for all new customers.
        You can test all features risk-free, with no credit card required. If
        you don&apos;t want to continue, simply don&apos;t upgrade — your
        account will become read-only after the trial ends. <strong>No
        charges, no refund needed.</strong>
      </p>

      <h2>2. Subscription Plans</h2>

      <h3>2.1 Monthly Subscriptions</h3>
      <p>Monthly subscriptions are billed in advance. Because:</p>
      <ul>
        <li>You have full access to all features within your plan</li>
        <li>Services are delivered immediately upon activation</li>
        <li>You can cancel anytime to prevent future charges</li>
      </ul>
      <p>
        <strong>
          Refunds are NOT issued for the current month after the plan is
          activated.
        </strong>{' '}
        Cancellations take effect at the end of the current billing period —
        you retain access until then.
      </p>

      <h3>2.2 Annual Subscriptions (if applicable)</h3>
      <p>
        For annual prepayments, partial refunds may be issued if cancelled
        within 30 days of purchase, prorated for unused months.
      </p>

      <h2>3. Eligible Refund Situations</h2>
      <p>We provide refunds in the following cases:</p>

      <h3>3.1 Duplicate Charges</h3>
      <p>
        If you were accidentally charged twice for the same billing period, we
        will refund the duplicate amount within 7 business days.
      </p>

      <h3>3.2 Service Failure</h3>
      <p>
        If our platform has prolonged downtime (more than 48 consecutive hours)
        due to our fault, you may request a prorated refund for the affected
        period.
      </p>

      <h3>3.3 Billing Errors</h3>
      <p>
        Charges made due to system errors will be reversed immediately upon
        verification.
      </p>

      <h3>3.4 Unauthorized Charges</h3>
      <p>
        If your account was charged without authorization, contact us within 30
        days for investigation and refund.
      </p>

      <h2>4. Non-Refundable Situations</h2>
      <p>Refunds will <strong>NOT</strong> be issued for:</p>
      <ul>
        <li>Voluntary cancellation mid-billing period</li>
        <li>Account suspensions due to Terms of Service violations</li>
        <li>Failure to use the Service after activation</li>
        <li>Downgrading from a higher plan to a lower plan</li>
        <li>Third-party payment processing fees</li>
        <li>
          Issues caused by third parties (Khalti, eSewa, internet outages)
        </li>
        <li>Setup or onboarding services already rendered</li>
      </ul>

      <h2>5. How to Request a Refund</h2>
      <p>To request a refund:</p>
      <ol>
        <li>
          Email{' '}
          <a href="mailto:billing@reccenteros.com">billing@reccenteros.com</a>{' '}
          with subject &quot;Refund Request — [Center Name]&quot;
        </li>
        <li>
          Include: your account email, transaction ID, amount, and reason for
          refund
        </li>
        <li>Provide supporting evidence (screenshots, bank statements)</li>
        <li>Allow 5-10 business days for review</li>
      </ol>

      <h2>6. Refund Processing Time</h2>
      <table>
        <thead>
          <tr>
            <th>Payment Method</th>
            <th>Refund Timeline</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Khalti</td>
            <td>3-5 business days</td>
          </tr>
          <tr>
            <td>eSewa</td>
            <td>3-7 business days</td>
          </tr>
          <tr>
            <td>Bank Transfer</td>
            <td>5-10 business days</td>
          </tr>
        </tbody>
      </table>

      <p>
        Refunds are issued to the original payment method. We cannot send
        refunds to alternative accounts.
      </p>

      <h2>7. Account Closure &amp; Data</h2>
      <p>
        After cancellation, your data remains accessible for{' '}
        <strong>30 days</strong> for export. After 30 days, your data may be
        permanently deleted from our active systems. Backups are retained for
        90 days for disaster recovery.
      </p>

      <h2>8. Member Refunds (Your Customers)</h2>
      <p>
        <strong>Important:</strong> This Refund Policy applies to YOUR
        subscription to {SITE.name}.
      </p>
      <p>
        For refunds to your own customers (members booking your facilities),
        the refund policy is set by YOUR center independently. {SITE.name} is
        not responsible for refund disputes between you and your members.
      </p>
      <p>
        You can configure your center&apos;s refund policy in your dashboard
        under Settings &gt; Refund Policy.
      </p>

      <h2>9. Disputes</h2>
      <p>
        If you disagree with a refund decision, you may:
      </p>
      <ol>
        <li>Request a review by emailing hello@reccenteros.com</li>
        <li>Provide additional supporting information</li>
        <li>If unresolved, pursue mediation under Nepali consumer law</li>
      </ol>

      <h2>10. Changes to This Policy</h2>
      <p>
        We may update this Refund Policy. Changes apply to future purchases —
        not refund requests already in progress. You will be notified of
        material changes via email.
      </p>

      <h2>11. Contact</h2>
      <p>For refund requests or questions:</p>
      <ul>
        <li>
          Billing email:{' '}
          <a href="mailto:billing@reccenteros.com">billing@reccenteros.com</a>
        </li>
        <li>
          General email:{' '}
          <a href="mailto:hello@reccenteros.com">hello@reccenteros.com</a>
        </li>
        <li>Phone: {COMPANY.phone}</li>
      </ul>
    </LegalPage>
  )
}