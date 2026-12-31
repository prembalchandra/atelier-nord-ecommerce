import nodemailer from 'nodemailer';
import { getGlobalSettings } from './strapi';
import { formatPrice } from './format';
import type { Order } from '@/types/order';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

export interface SendMailResult {
  sent: boolean;
  mode: 'smtp' | 'dev';
  error?: string;
}

export async function getBrandMeta() {
  const settings = await getGlobalSettings();
  return {
    siteName: settings?.siteName || 'Atelier Nord',
    contactEmail: settings?.contactEmail || process.env.SMTP_USER || '',
    currencySymbol: settings?.currencySymbol || '$',
  };
}

function wrapEmailLayout(params: {
  siteName: string;
  eyebrow: string;
  title: string;
  bodyHtml: string;
  contactEmail?: string;
}): string {
  return `
    <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif;background:#f8f7f3;padding:32px 16px;color:#0a2240;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e7e2d5;border-top:3px solid #c59b38;border-radius:12px;overflow:hidden;">
        <div style="padding:28px 32px 20px;border-bottom:1px solid #e7e2d5;background:#faf9f6;">
          <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#a67f24;">${params.eyebrow}</p>
          <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:600;color:#0a2240;line-height:1.15;">${params.title}</h1>
        </div>
        <div style="padding:28px 32px;font-size:14px;line-height:1.65;color:#3d4b5e;">
          ${params.bodyHtml}
        </div>
        <div style="padding:18px 32px;background:#f8f7f3;border-top:1px solid #e7e2d5;font-size:12px;color:#5c6675;">
          <strong style="color:#0a2240;">${params.siteName}</strong>
          ${params.contactEmail ? ` · Support: <a href="mailto:${params.contactEmail}" style="color:#a67f24;text-decoration:none;">${params.contactEmail}</a>` : ''}
        </div>
      </div>
    </div>
  `;
}

export async function sendBrandedEmail(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<SendMailResult> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    console.log(`[MAIL DEV PREVIEW] To: ${params.to} | Subject: ${params.subject}\n${params.text}`);
    return { sent: true, mode: 'dev' };
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const from = process.env.SMTP_FROM || user;

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });
    await transporter.sendMail({
      from,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });
    return { sent: true, mode: 'smtp' };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'SMTP send error';
    return { sent: false, mode: 'smtp', error: message };
  }
}

export async function sendOtpVerificationEmail(to: string, otp: string): Promise<SendMailResult> {
  const brand = await getBrandMeta();
  const subject = `${otp} is your ${brand.siteName} password reset code`;
  const text = `Your ${brand.siteName} password reset OTP is ${otp}. It expires in 10 minutes.`;
  const html = wrapEmailLayout({
    siteName: brand.siteName,
    contactEmail: brand.contactEmail,
    eyebrow: `${brand.siteName} Security`,
    title: 'Password Reset Code',
    bodyHtml: `
      <p style="margin:0 0 20px;">Use the 6-digit verification code below to reset your password. This code expires in <strong>10 minutes</strong>.</p>
      <div style="background:#f8f7f3;border:1.5px solid #c59b38;border-radius:8px;padding:18px;text-align:center;font-size:34px;font-weight:700;letter-spacing:0.3em;color:#0a2240;font-family:monospace;">
        ${otp}
      </div>
      <p style="margin:20px 0 0;font-size:12px;color:#5c6675;">If you did not request this reset, you can safely ignore this email.</p>
    `,
  });
  return sendBrandedEmail({ to, subject, text, html });
}

export async function sendOrderEmail(
  order: Partial<Order> & { orderNumber: string; customerEmail: string },
  type: 'placed' | 'delivered',
): Promise<SendMailResult> {
  const brand = await getBrandMeta();
  const sym = brand.currencySymbol;
  const trackUrl = `${SITE_URL}/order/${encodeURIComponent(order.orderNumber)}`;
  const customerName = order.customerName || order.shippingAddress?.fullName || 'Valued Customer';
  const items = Array.isArray(order.items) ? order.items : [];

  const itemsRowsHtml = items
    .map(
      (item) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #e7e2d5;color:#0a2240;">
            <strong>${item.title}</strong>${item.variantLabel ? ` <span style="color:#5c6675;">(${item.variantLabel})</span>` : ''}<br/>
            <span style="font-size:12px;color:#5c6675;">Qty: ${item.quantity}</span>
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #e7e2d5;text-align:right;font-family:monospace;color:#0a2240;">
            ${formatPrice((item.price || 0) * (item.quantity || 1), sym)}
          </td>
        </tr>`,
    )
    .join('');

  const itemsText = items
    .map((item) => `- ${item.title} x${item.quantity}: ${formatPrice((item.price || 0) * (item.quantity || 1), sym)}`)
    .join('\n');

  const totalText = formatPrice(order.totalAmount || 0, sym);
  const address = order.shippingAddress;
  const addressBlock = address
    ? `${address.line1 || ''}, ${address.city || ''}, ${address.state || ''} ${address.postalCode || ''}, ${address.country || ''}`
    : '';

  const isDelivered = type === 'delivered';
  const subject = isDelivered
    ? `Order ${order.orderNumber} Delivered Successfully — ${brand.siteName}`
    : `Order Confirmed: ${order.orderNumber} — ${brand.siteName}`;

  const eyebrow = isDelivered ? 'Order Completed' : 'Order Confirmation';
  const title = isDelivered ? 'Delivered Successfully' : 'Thank You for Your Order';
  const intro = isDelivered
    ? `Hi ${customerName}, great news! Your order <strong>${order.orderNumber}</strong> has been <strong>delivered successfully</strong>. We hope you enjoy your new pieces.`
    : `Hi ${customerName}, your order <strong>${order.orderNumber}</strong> is confirmed and being carefully prepared at our studio.`;

  const text = `${isDelivered ? 'Order Delivered Successfully' : 'Order Confirmed'} — ${order.orderNumber}\n${itemsText}\nTotal: ${totalText}\n${addressBlock ? `Address: ${addressBlock}\n` : ''}Track live: ${trackUrl}`;

  const html = wrapEmailLayout({
    siteName: brand.siteName,
    contactEmail: brand.contactEmail,
    eyebrow,
    title,
    bodyHtml: `
      <p style="margin:0 0 18px;">${intro}</p>
      ${
        items.length > 0
          ? `<table style="width:100%;border-collapse:collapse;margin:0 0 18px;">
              ${itemsRowsHtml}
              <tr>
                <td style="padding:12px 0 0;font-weight:700;color:#0a2240;">Total</td>
                <td style="padding:12px 0 0;text-align:right;font-weight:700;font-family:monospace;color:#0a2240;">${totalText}</td>
              </tr>
            </table>`
          : ''
      }
      ${
        addressBlock
          ? `<div style="background:#f8f7f3;border:1px solid #e7e2d5;border-radius:8px;padding:14px 16px;margin:0 0 20px;">
              <p style="margin:0 0 4px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#a67f24;">Shipping Address</p>
              <p style="margin:0;color:#0a2240;">${addressBlock}</p>
            </div>`
          : ''
      }
      <a href="${trackUrl}" style="display:inline-block;padding:12px 24px;background:#0a2240;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:600;font-size:13px;">
        ${isDelivered ? 'View Order Summary' : 'Track Your Order Live'} →
      </a>
    `,
  });

  return sendBrandedEmail({
    to: order.customerEmail,
    subject,
    text,
    html,
  });
}
