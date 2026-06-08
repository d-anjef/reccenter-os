// server/shared/pdf/subscriptionInvoice.service.js

import puppeteer from "puppeteer";
import { v2 as cloudinary } from "cloudinary";
import Center from "../../modules/center/center.model.js";

function uploadBufferToCloudinary(buffer, options) {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(options, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    }).end(buffer);
  });
}

export async function generateSubscriptionInvoice({
  invoiceNumber,
  centerId,
  plan,
  amount,
  periodStart,
  periodEnd,
}) {
  const center = await Center.findById(centerId).select("name contact");

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', sans-serif; padding: 48px; color: #1a1a2e; }
        .header { display: flex; justify-content: space-between; margin-bottom: 48px; }
        .brand { font-size: 24px; font-weight: 800; color: #6c63ff; }
        .brand span { color: #1a1a2e; }
        .invoice-meta { text-align: right; }
        .invoice-meta h2 { font-size: 28px; color: #6c63ff; margin-bottom: 4px; }
        .invoice-meta p { color: #666; font-size: 14px; }
        .divider { border: none; border-top: 2px solid #f0f0f0; margin: 32px 0; }
        .parties { display: flex; justify-content: space-between; margin-bottom: 40px; }
        .party h4 { font-size: 12px; text-transform: uppercase; color: #999; margin-bottom: 8px; }
        .party p { font-size: 15px; font-weight: 600; margin-bottom: 2px; }
        .party span { font-size: 13px; color: #666; }
        .table { width: 100%; border-collapse: collapse; margin-bottom: 32px; }
        .table th { text-align: left; padding: 12px 16px; background: #f8f8ff; font-size: 12px; text-transform: uppercase; color: #666; }
        .table td { padding: 16px; border-bottom: 1px solid #f0f0f0; font-size: 14px; }
        .totals { display: flex; justify-content: flex-end; margin-bottom: 40px; }
        .totals-box { width: 280px; }
        .totals-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
        .totals-row.total { border-top: 2px solid #6c63ff; padding-top: 12px; font-weight: 700; font-size: 16px; color: #6c63ff; }
        .badge { display: inline-block; padding: 4px 12px; border-radius: 99px; font-size: 12px; font-weight: 600; background: #e8f5e9; color: #2e7d32; }
        .footer { text-align: center; font-size: 12px; color: #aaa; margin-top: 48px; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="brand">RecCenter<span>OS</span></div>
        <div class="invoice-meta">
          <h2>INVOICE</h2>
          <p>${invoiceNumber}</p>
          <p>Issued: ${new Date().toLocaleDateString("en-NP")}</p>
          <p><span class="badge">PAID</span></p>
        </div>
      </div>
      <hr class="divider" />
      <div class="parties">
        <div class="party">
          <h4>From</h4>
          <p>RecCenterOS Pvt. Ltd.</p>
          <span>Kathmandu, Nepal</span><br/>
          <span>billing@reccenter.app</span>
        </div>
        <div class="party">
          <h4>Billed To</h4>
          <p>${center?.name || "N/A"}</p>
          <span>${center?.contact?.email || ""}</span>
        </div>
      </div>
      <table class="table">
        <thead>
          <tr><th>Description</th><th>Billing Period</th><th>Plan</th><th>Amount</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>RecCenterOS Platform Subscription</td>
            <td>${new Date(periodStart).toLocaleDateString("en-NP")} - ${new Date(periodEnd).toLocaleDateString("en-NP")}</td>
            <td style="text-transform:capitalize">${plan}</td>
            <td>NPR ${amount.toLocaleString()}</td>
          </tr>
        </tbody>
      </table>
      <div class="totals">
        <div class="totals-box">
          <div class="totals-row"><span>Subtotal</span><span>NPR ${amount.toLocaleString()}</span></div>
          <div class="totals-row"><span>Tax (0%)</span><span>NPR 0</span></div>
          <div class="totals-row total"><span>Total</span><span>NPR ${amount.toLocaleString()}</span></div>
        </div>
      </div>
      <div class="footer">Thank you for using RecCenterOS. Contact: billing@reccenter.app</div>
    </body>
    </html>
  `;

  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle0" });
  const pdfBuffer = await page.pdf({ format: "A4", printBackground: true });
  await browser.close();

  const result = await uploadBufferToCloudinary(pdfBuffer, {
    folder: "reccenter/subscription-invoices",
    resource_type: "raw",
    public_id: invoiceNumber,
    format: "pdf",
  });

  return result.secure_url;
}
