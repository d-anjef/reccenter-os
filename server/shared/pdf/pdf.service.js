import puppeteer from 'puppeteer'
import { uploadBufferToCloudinary } from '../../middleware/upload.middleware.js'

let browserInstance = null

const getBrowser = async () => {
  if (browserInstance) return browserInstance
  browserInstance = await puppeteer.launch({
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
    ],
  })
  return browserInstance
}

/**
 * Generate an invoice PDF buffer from a payment record.
 */
export const generateInvoicePdf = async ({ payment, member, center }) => {
  const html = buildInvoiceHtml({ payment, member, center })

  const browser = await getBrowser()
  const page = await browser.newPage()

  try {
    await page.setContent(html, { waitUntil: 'networkidle0' })
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20mm', right: '15mm', bottom: '20mm', left: '15mm' },
    })
    return pdfBuffer
  } finally {
    await page.close()
  }
}

/**
 * Generate PDF and upload to Cloudinary, return secure URL.
 */
export const generateAndStoreInvoice = async ({ payment, member, center }) => {
  const pdfBuffer = await generateInvoicePdf({ payment, member, center })

  const result = await uploadBufferToCloudinary(pdfBuffer, 'invoices', {
    public_id    : 'invoice_' + payment._id,
    resource_type: 'raw',
    format       : 'pdf',
    overwrite    : true,
  })

  return result.secure_url
}

/**
 * Cleanup on shutdown.
 */
export const closeBrowser = async () => {
  if (browserInstance) {
    await browserInstance.close()
    browserInstance = null
  }
}

// ───────────────────────────────────────────────────────────────────────────
// HTML Template
// ───────────────────────────────────────────────────────────────────────────

const buildInvoiceHtml = ({ payment, member, center }) => {
  const date = new Date(payment.createdAt || Date.now()).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
  const invoiceNo = 'INV-' + String(payment._id).slice(-8).toUpperCase()
  const subtotal = (payment.amount || 0) - (payment.vatAmount || 0)
  const primaryColor = center?.branding?.primaryColor || '#0f766e'

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<title>Invoice ${invoiceNo}</title>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: #0f172a; margin: 0; padding: 0;
    background: white;
  }
  .invoice {
    max-width: 720px;
    margin: 0 auto;
    padding: 40px;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    border-bottom: 3px solid ${primaryColor};
    padding-bottom: 24px;
    margin-bottom: 32px;
  }
  .brand h1 {
    margin: 0;
    color: ${primaryColor};
    font-size: 28px;
    font-weight: 700;
  }
  .brand p {
    margin: 4px 0 0;
    color: #64748b;
    font-size: 13px;
  }
  .invoice-meta {
    text-align: right;
  }
  .invoice-meta .label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #94a3b8;
    margin-bottom: 4px;
  }
  .invoice-meta .number {
    font-size: 20px;
    font-weight: 700;
    color: #0f172a;
  }
  .invoice-meta .date {
    margin-top: 12px;
    color: #64748b;
    font-size: 13px;
  }
  .bill-to {
    background: #f8fafc;
    border-radius: 8px;
    padding: 20px;
    margin-bottom: 32px;
  }
  .bill-to .label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #94a3b8;
    margin-bottom: 8px;
  }
  .bill-to .name {
    font-size: 16px;
    font-weight: 600;
    color: #0f172a;
  }
  .bill-to .meta {
    margin-top: 4px;
    color: #64748b;
    font-size: 13px;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 24px;
  }
  thead {
    background: #f1f5f9;
  }
  th {
    padding: 12px 16px;
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  th:last-child, td:last-child { text-align: right; }
  td {
    padding: 14px 16px;
    border-bottom: 1px solid #f1f5f9;
    font-size: 14px;
    color: #0f172a;
  }
  .totals {
    margin-left: auto;
    width: 280px;
  }
  .totals-row {
    display: flex;
    justify-content: space-between;
    padding: 8px 16px;
    font-size: 14px;
  }
  .totals-row .label { color: #64748b; }
  .totals-row .value { color: #0f172a; font-weight: 600; }
  .totals-total {
    background: ${primaryColor};
    color: white;
    padding: 14px 16px;
    border-radius: 6px;
    margin-top: 8px;
    display: flex;
    justify-content: space-between;
    font-size: 16px;
    font-weight: 700;
  }
  .totals-total .value { color: white; }
  .payment-info {
    background: #f0fdfa;
    border: 1px solid ${primaryColor}33;
    border-radius: 8px;
    padding: 16px 20px;
    margin-top: 32px;
  }
  .payment-info .label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: ${primaryColor};
    margin-bottom: 8px;
    font-weight: 700;
  }
  .payment-info .detail {
    font-size: 13px;
    color: #0f172a;
    margin: 2px 0;
  }
  .payment-info .detail strong { color: #64748b; min-width: 100px; display: inline-block; }
  .footer {
    margin-top: 48px;
    padding-top: 24px;
    border-top: 1px solid #e2e8f0;
    text-align: center;
    color: #94a3b8;
    font-size: 12px;
  }
  .footer p { margin: 4px 0; }
  .badge {
    display: inline-block;
    padding: 4px 10px;
    background: #d1fae5;
    color: #065f46;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
</style>
</head>
<body>
  <div class="invoice">

    <div class="header">
      <div class="brand">
        <h1>${escapeHtml(center?.name || 'RecCenter')}</h1>
        <p>${escapeHtml(center?.address || '')}</p>
        <p>${escapeHtml(center?.phone || '')} ${center?.email ? '· ' + escapeHtml(center.email) : ''}</p>
      </div>
      <div class="invoice-meta">
        <div class="label">Invoice</div>
        <div class="number">${invoiceNo}</div>
        <div class="date">Issued: ${date}</div>
        <div style="margin-top: 8px;">
          <span class="badge">PAID</span>
        </div>
      </div>
    </div>

    <div class="bill-to">
      <div class="label">Billed To</div>
      <div class="name">${escapeHtml(member?.name || 'Member')}</div>
      <div class="meta">${escapeHtml(member?.email || '')} ${member?.phone ? '· ' + escapeHtml(member.phone) : ''}</div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th>Reference</th>
          <th>Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${labelForReference(payment.referenceType)}</td>
          <td style="color: #64748b; font-family: monospace; font-size: 12px;">
            ${String(payment.referenceId).slice(-8).toUpperCase()}
          </td>
          <td>Rs ${formatNumber(subtotal)}</td>
        </tr>
      </tbody>
    </table>

    <div class="totals">
      <div class="totals-row">
        <span class="label">Subtotal</span>
        <span class="value">Rs ${formatNumber(subtotal)}</span>
      </div>
      <div class="totals-row">
        <span class="label">VAT (${payment.vatPercent || 13}%)</span>
        <span class="value">Rs ${formatNumber(payment.vatAmount || 0)}</span>
      </div>
      <div class="totals-total">
        <span>Total</span>
        <span class="value">Rs ${formatNumber(payment.amount)}</span>
      </div>
    </div>

    <div class="payment-info">
      <div class="label">Payment Information</div>
      <div class="detail"><strong>Method:</strong> ${formatMethod(payment.method)}</div>
      ${payment.gatewayRef ? `<div class="detail"><strong>Reference:</strong> ${escapeHtml(payment.gatewayRef)}</div>` : ''}
      ${payment.bankReferenceNumber ? `<div class="detail"><strong>Bank Ref:</strong> ${escapeHtml(payment.bankReferenceNumber)}</div>` : ''}
      <div class="detail"><strong>Date:</strong> ${date}</div>
    </div>

    <div class="footer">
      <p>Thank you for your business!</p>
      <p>This is a computer-generated invoice and does not require a signature.</p>
      <p>Powered by RecCenterOS</p>
    </div>

  </div>
</body>
</html>`
}

const labelForReference = (type) => {
  const labels = {
    booking    : 'Facility Booking',
    membership : 'Membership Plan',
    daypass    : 'Day Pass',
    ticket     : 'Entry Ticket',
    enrollment : 'Class Enrollment',
    walkin     : 'Walk-in Payment',
  }
  return labels[type] || 'Payment'
}

const formatMethod = (m) => {
  const labels = {
    esewa        : 'eSewa',
    khalti       : 'Khalti',
    cash         : 'Cash',
    bank_transfer: 'Bank Transfer',
  }
  return labels[m] || m
}

const formatNumber = (n) => Number(n || 0).toLocaleString('en-IN')

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')