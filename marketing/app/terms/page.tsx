// marketing/app/terms/page.tsx

import type { Metadata } from 'next'
import LegalPage from '@/components/marketing/LegalPage'
import { SITE, COMPANY } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: `Terms of Service for ${SITE.name} — the rules and agreements governing your use of our platform.`,
}

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" lastUpdated="December 1, 2026">
      <p>
        Welcome to <strong>{SITE.name}</strong> (&quot;we,&quot;
        &quot;us,&quot; or &quot;our&quot;), operated by {COMPANY.legalName},
        based in {COMPANY.address}. By accessing or using our platform
        (&quot;Service&quot;), you agree to be bound by these Terms of Service
        (&quot;Terms&quot;).
      </p>

      <p>
        If you do not agree to these Terms, please do not use our Service.
      </p>

      <h2>1. Eligibility</h2>
      <p>
        You must be at least 18 years old and legally capable of entering into
        binding contracts under the laws of Nepal to use {SITE.name}. By
        registering, you represent that you meet these requirements.
      </p>

      <h2>2. Account Registration</h2>
      <h3>2.1 Account Creation</h3>
      <p>
        To use most features, you must create an account. You agree to:
      </p>
      <ul>
        <li>Provide accurate, current, and complete information</li>
        <li>Maintain and update your information as needed</li>
        <li>Keep your password secure and confidential</li>
        <li>Notify us immediately of any unauthorized account access</li>
        <li>Accept responsibility for all activities under your account</li>
      </ul>

      <h3>2.2 Account Types</h3>
      <p>
        We offer different account types: Owner, Staff, Member, and SuperAdmin.
        Each role has specific permissions and limitations described in your
        plan.
      </p>

      <h2>3. Free Trial &amp; Subscription Plans</h2>
      <h3>3.1 Free Trial</h3>
      <p>
        We offer a 14-day free trial for new customers. No credit card is
        required to start the trial. At the end of the trial, you may choose to
        subscribe to a paid plan or your account will become read-only.
      </p>

      <h3>3.2 Subscription Plans</h3>
      <p>
        We offer multiple subscription tiers (Starter, Pro, Enterprise) with
        different features and limits. Plan details and pricing are available
        on our <a href="/pricing">pricing page</a>.
      </p>

      <h3>3.3 Billing &amp; Renewals</h3>
      <ul>
        <li>Subscriptions are billed monthly in Nepali Rupees (NPR)</li>
        <li>Payment is collected via Khalti, eSewa, or bank transfer</li>
        <li>
          Subscriptions auto-renew unless cancelled before the renewal date
        </li>
        <li>
          Failed payments enter a 14-day grace period, after which the account
          may be suspended
        </li>
      </ul>

      <h3>3.4 Upgrades &amp; Downgrades</h3>
      <p>
        You may upgrade your plan at any time through your account dashboard.
        Plan upgrades require approval and payment verification by our team.
        Downgrades take effect at the end of the current billing cycle.
      </p>

      <h2>4. Acceptable Use</h2>
      <p>You agree NOT to use {SITE.name} to:</p>
      <ul>
        <li>Violate any laws or regulations of Nepal or any jurisdiction</li>
        <li>Infringe on intellectual property rights</li>
        <li>Transmit harmful code, viruses, or malicious software</li>
        <li>Attempt unauthorized access to our systems</li>
        <li>Engage in fraud, money laundering, or illegal activities</li>
        <li>Send spam, harass others, or impersonate any person or entity</li>
        <li>Scrape, copy, or reverse-engineer our platform</li>
        <li>Resell, sublicense, or redistribute our Service without consent</li>
      </ul>

      <h2>5. Your Content &amp; Data</h2>
      <h3>5.1 Ownership</h3>
      <p>
        You retain all rights to the content and data you upload to {SITE.name}
        (&quot;Customer Data&quot;), including member information, booking
        records, and business data.
      </p>

      <h3>5.2 License to Us</h3>
      <p>
        You grant us a limited, non-exclusive license to host, store, and
        process your Customer Data solely to provide the Service.
      </p>

      <h3>5.3 Data Export</h3>
      <p>
        You may export your data at any time through your account dashboard or
        by contacting us. We provide standard formats (CSV, JSON).
      </p>

      <h2>6. Service Availability</h2>
      <p>
        We strive for 99.9% uptime but do not guarantee uninterrupted access.
        Scheduled maintenance will be announced in advance. We are not liable
        for downtime caused by:
      </p>
      <ul>
        <li>Internet service provider issues</li>
        <li>Third-party services (Khalti, eSewa, Cloudinary, etc.)</li>
        <li>Force majeure events (natural disasters, government actions)</li>
        <li>Your own network or hardware failures</li>
      </ul>

      <h2>7. Payment Processing</h2>
      <p>
        We integrate with third-party payment processors (Khalti, eSewa, and
        bank transfers). By using payment features, you also agree to the terms
        of those services. We are not responsible for failures, delays, or
        disputes related to third-party payment providers.
      </p>

      <h2>8. Intellectual Property</h2>
      <p>
        The {SITE.name} platform, including all software, designs, logos, text,
        and content, is owned by {COMPANY.legalName} and protected by
        intellectual property laws. You may not copy, modify, distribute, or
        create derivative works without our written permission.
      </p>

      <h2>9. Termination</h2>
      <h3>9.1 Cancellation by You</h3>
      <p>
        You may cancel your subscription anytime through your account dashboard
        or by emailing us. Cancellations take effect at the end of the current
        billing period. No refunds are provided for unused time (see our{' '}
        <a href="/refund-policy">Refund Policy</a>).
      </p>

      <h3>9.2 Termination by Us</h3>
      <p>
        We may suspend or terminate your account if you:
      </p>
      <ul>
        <li>Violate these Terms</li>
        <li>Fail to pay fees when due (after the 14-day grace period)</li>
        <li>Engage in fraudulent or illegal activities</li>
        <li>Pose a security risk to our platform or other users</li>
      </ul>

      <h3>9.3 Effect of Termination</h3>
      <p>
        Upon termination, your access ends immediately, but you may export your
        data for 30 days. After 30 days, data may be permanently deleted from
        our active systems (backups retained for 90 days for legal compliance).
      </p>

      <h2>10. Disclaimers</h2>
      <p>
        {SITE.name} IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot;
        WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. We do not warrant
        that the Service will be error-free, secure, or meet your specific
        requirements.
      </p>

      <h2>11. Limitation of Liability</h2>
      <p>
        To the maximum extent permitted by Nepali law, {COMPANY.legalName}
        shall not be liable for any indirect, incidental, special, or
        consequential damages, including lost profits, data loss, or business
        interruption.
      </p>
      <p>
        Our total liability for any claim shall not exceed the amount you paid
        us in the 12 months preceding the claim.
      </p>

      <h2>12. Indemnification</h2>
      <p>
        You agree to indemnify and hold {COMPANY.legalName} harmless from any
        claims, damages, or expenses arising from your use of the Service, your
        violation of these Terms, or your infringement of any rights of third
        parties.
      </p>

      <h2>13. Changes to Terms</h2>
      <p>
        We may update these Terms occasionally. Material changes will be
        notified via email or in-app notification at least 30 days before
        taking effect. Continued use after changes constitutes acceptance.
      </p>

      <h2>14. Governing Law &amp; Disputes</h2>
      <p>
        These Terms are governed by the laws of Nepal. Any disputes shall be
        resolved exclusively in the courts of Kathmandu, Nepal. Before pursuing
        legal action, parties agree to attempt good-faith negotiation.
      </p>

      <h2>15. Contact</h2>
      <p>
        For questions about these Terms, contact us at:
      </p>
      <ul>
        <li>Email: <a href="mailto:hello@reccenteros.com">hello@reccenteros.com</a></li>
        <li>Phone: {COMPANY.phone}</li>
        <li>Address: {COMPANY.address}</li>
      </ul>
    </LegalPage>
  )
}