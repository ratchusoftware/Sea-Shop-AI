/**
 * Notifications module — email via Nodemailer + WhatsApp via Twilio.
 *
 * All credentials are read from environment variables at call-time so the
 * module can be imported even when they are not yet set; missing config is
 * logged as a warning and the notification is skipped gracefully.
 */

import nodemailer from "nodemailer";
import twilio from "twilio";
import { logger } from "./logger";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface OrderItem {
  productName: string;
  quantity: number;
  weight: string;
  cut: string;
  unitPrice: number;
  totalPrice: number;
}

export interface NotificationPayload {
  orderId: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string; // E.164 without leading + or with it, e.g. "919876543210"
  status: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  packingCharge: number;
  gst: number;
  discount: number;
  total: number;
  deliveryDate?: string | null;
  deliverySlot?: string | null;
  paymentMethod: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const STATUS_LABELS: Record<string, string> = {
  placed: "Order Placed",
  confirmed: "Order Confirmed",
  cleaning: "Cleaning & Processing",
  packing: "Packing",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

const STATUS_EMOJIS: Record<string, string> = {
  placed: "🛒",
  confirmed: "✅",
  cleaning: "🐟",
  packing: "📦",
  out_for_delivery: "🚴",
  delivered: "🎉",
  cancelled: "❌",
  refunded: "💸",
};

function formatCurrency(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}

// ---------------------------------------------------------------------------
// Email
// ---------------------------------------------------------------------------

function buildEmailTransport() {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT ?? "587", 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function buildEmailHtml(payload: NotificationPayload): string {
  const label = STATUS_LABELS[payload.status] ?? payload.status;
  const emoji = STATUS_EMOJIS[payload.status] ?? "📋";

  const itemRows = payload.items
    .map(
      (item) => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;">${item.productName}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;text-align:center;">${item.weight} · ${item.cut}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;text-align:center;">${item.quantity}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;text-align:right;">${formatCurrency(item.totalPrice)}</td>
        </tr>`
    )
    .join("");

  const deliveryInfo =
    payload.deliveryDate
      ? `<p style="margin:4px 0;color:#555;">🗓 Delivery: ${payload.deliveryDate}${payload.deliverySlot ? ` · ${payload.deliverySlot}` : ""}</p>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08);">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#0f4c81,#1a73e8);padding:32px 40px;text-align:center;">
            <h1 style="margin:0;color:#fff;font-size:26px;letter-spacing:1px;">🐟 Sea Shop</h1>
            <p style="margin:8px 0 0;color:#c8e0ff;font-size:14px;">Fresh Fish Delivered to Your Door</p>
          </td>
        </tr>

        <!-- Status Banner -->
        <tr>
          <td style="background:#e8f4fd;padding:20px 40px;text-align:center;border-bottom:2px solid #1a73e8;">
            <span style="font-size:32px;">${emoji}</span>
            <h2 style="margin:8px 0 4px;color:#0f4c81;font-size:20px;">${label}</h2>
            <p style="margin:0;color:#555;font-size:14px;">Order #${payload.orderId}</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:32px 40px;">
            <p style="margin:0 0 20px;color:#333;font-size:15px;">Hi <strong>${payload.customerName}</strong>,</p>
            <p style="margin:0 0 24px;color:#555;font-size:14px;line-height:1.6;">
              ${payload.status === "placed"
                ? "Thank you for your order! We've received it and will confirm it shortly."
                : `Your order status has been updated to <strong>${label}</strong>.`}
            </p>

            ${deliveryInfo}

            <!-- Items Table -->
            <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e8e8e8;border-radius:8px;overflow:hidden;margin:20px 0;">
              <thead>
                <tr style="background:#f8f9fa;">
                  <th style="padding:10px 12px;text-align:left;font-size:13px;color:#666;font-weight:600;">Item</th>
                  <th style="padding:10px 12px;text-align:center;font-size:13px;color:#666;font-weight:600;">Weight · Cut</th>
                  <th style="padding:10px 12px;text-align:center;font-size:13px;color:#666;font-weight:600;">Qty</th>
                  <th style="padding:10px 12px;text-align:right;font-size:13px;color:#666;font-weight:600;">Price</th>
                </tr>
              </thead>
              <tbody>${itemRows}</tbody>
            </table>

            <!-- Totals -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;">
              <tr><td style="padding:4px 0;color:#555;font-size:14px;">Subtotal</td><td style="padding:4px 0;text-align:right;font-size:14px;color:#333;">${formatCurrency(payload.subtotal)}</td></tr>
              <tr><td style="padding:4px 0;color:#555;font-size:14px;">Delivery</td><td style="padding:4px 0;text-align:right;font-size:14px;color:#333;">${payload.deliveryCharge === 0 ? "FREE" : formatCurrency(payload.deliveryCharge)}</td></tr>
              <tr><td style="padding:4px 0;color:#555;font-size:14px;">Packing</td><td style="padding:4px 0;text-align:right;font-size:14px;color:#333;">${formatCurrency(payload.packingCharge)}</td></tr>
              <tr><td style="padding:4px 0;color:#555;font-size:14px;">GST (5%)</td><td style="padding:4px 0;text-align:right;font-size:14px;color:#333;">${formatCurrency(payload.gst)}</td></tr>
              ${payload.discount > 0 ? `<tr><td style="padding:4px 0;color:#e53935;font-size:14px;">Discount</td><td style="padding:4px 0;text-align:right;font-size:14px;color:#e53935;">-${formatCurrency(payload.discount)}</td></tr>` : ""}
              <tr>
                <td style="padding:12px 0 4px;color:#0f4c81;font-size:16px;font-weight:700;border-top:2px solid #e8e8e8;">Total</td>
                <td style="padding:12px 0 4px;text-align:right;font-size:16px;font-weight:700;color:#0f4c81;border-top:2px solid #e8e8e8;">${formatCurrency(payload.total)}</td>
              </tr>
            </table>

            <p style="margin:24px 0 0;color:#555;font-size:13px;line-height:1.6;">
              Payment method: <strong>${payload.paymentMethod.toUpperCase()}</strong>
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f8f9fa;padding:20px 40px;text-align:center;border-top:1px solid #e8e8e8;">
            <p style="margin:0;color:#999;font-size:12px;">
              Questions? Reply to this email or contact us on WhatsApp.<br>
              © 2026 Sea Shop · Fresh Fish Delivered Daily
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export async function sendOrderEmail(payload: NotificationPayload): Promise<void> {
  const transport = buildEmailTransport();
  if (!transport) {
    logger.warn("Email not configured — skipping order email (set SMTP_HOST, SMTP_USER, SMTP_PASS)");
    return;
  }

  const label = STATUS_LABELS[payload.status] ?? payload.status;
  const from = process.env.SMTP_FROM ?? process.env.SMTP_USER;

  try {
    await transport.sendMail({
      from: `"Sea Shop" <${from}>`,
      to: payload.customerEmail,
      subject: `Sea Shop — ${label} (Order #${payload.orderId})`,
      html: buildEmailHtml(payload),
    });
    logger.info({ orderId: payload.orderId, status: payload.status, to: payload.customerEmail }, "Order email sent");
  } catch (err) {
    logger.error({ err, orderId: payload.orderId }, "Failed to send order email");
  }
}

// ---------------------------------------------------------------------------
// WhatsApp (Twilio)
// ---------------------------------------------------------------------------

// Statuses that warrant a WhatsApp push (avoids message fatigue).
const WHATSAPP_NOTIFY_STATUSES = new Set(["confirmed", "out_for_delivery", "delivered", "cancelled"]);

function buildWhatsAppMessage(payload: NotificationPayload): string {
  const label = STATUS_LABELS[payload.status] ?? payload.status;
  const emoji = STATUS_EMOJIS[payload.status] ?? "📋";

  const itemLines = payload.items
    .map((i) => `  • ${i.productName} (${i.weight}, ${i.cut}) ×${i.quantity} — ${formatCurrency(i.totalPrice)}`)
    .join("\n");

  const delivery = payload.deliveryDate
    ? `\n📅 Delivery: ${payload.deliveryDate}${payload.deliverySlot ? ` · ${payload.deliverySlot}` : ""}`
    : "";

  const lines: string[] = [
    `${emoji} *Sea Shop — ${label}*`,
    `Order #${payload.orderId}`,
    "",
    `Hi ${payload.customerName}! ${
      payload.status === "confirmed"
        ? "Your order has been confirmed and we're getting started!"
        : payload.status === "out_for_delivery"
        ? "Your order is on its way. Please be available to receive it."
        : payload.status === "delivered"
        ? "Your order has been delivered. Enjoy your fresh fish! 🐟"
        : payload.status === "cancelled"
        ? "Your order has been cancelled. Please contact us if you have any questions."
        : `Your order status is now: ${label}.`
    }`,
    "",
    "*Order Summary:*",
    itemLines,
    "",
    `💰 Total: *${formatCurrency(payload.total)}*${delivery}`,
    "",
    "Thank you for choosing Sea Shop! 🌊",
  ];

  return lines.join("\n");
}

export async function sendOrderWhatsApp(payload: NotificationPayload): Promise<void> {
  if (!WHATSAPP_NOTIFY_STATUSES.has(payload.status)) return;

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM; // e.g. "whatsapp:+14155238886"

  if (!accountSid || !authToken || !from) {
    logger.warn("WhatsApp not configured — skipping (set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM)");
    return;
  }

  // Normalise phone to E.164 — strip non-digits, prepend + if missing
  let phone = payload.customerPhone.replace(/\D/g, "");
  if (!phone.startsWith("+")) phone = `+${phone}`;

  const client = twilio(accountSid, authToken);

  try {
    await client.messages.create({
      from,
      to: `whatsapp:${phone}`,
      body: buildWhatsAppMessage(payload),
    });
    logger.info({ orderId: payload.orderId, status: payload.status, to: phone }, "WhatsApp message sent");
  } catch (err) {
    logger.error({ err, orderId: payload.orderId }, "Failed to send WhatsApp message");
  }
}

// ---------------------------------------------------------------------------
// Combined helper — fire both in parallel, never throw
// ---------------------------------------------------------------------------

export async function sendOrderNotifications(payload: NotificationPayload): Promise<void> {
  await Promise.allSettled([sendOrderEmail(payload), sendOrderWhatsApp(payload)]);
}
