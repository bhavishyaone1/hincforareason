import type { Order, OrderItem } from "./types";

export const DEFAULT_WHATSAPP_GREETING = "Hi HINC, I'd like to place an order.";
export const DEFAULT_WHATSAPP_SHIPPING_NOTE = "(shipping to be confirmed)";

/**
 * Strips all non-digits. Ensures 10-digit Indian phone numbers get `91` prefix.
 * Always returns digits with no `+` sign for `https://wa.me/<digits>`.
 */
export function normalizeWhatsAppNumber(raw: string | undefined | null): string {
  const digits = (raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits;
}

export function formatRupeesPlain(paise: number): string {
  const safe = Number.isFinite(paise) ? Math.round(paise) : 0;
  const rupees = safe / 100;
  return Number.isInteger(rupees) ? String(rupees) : rupees.toFixed(2);
}

/**
 * Exact customer-facing WhatsApp order format:
 *
 * Hi HINC, I'd like to place an order.
 * Order ID: HINC-1042
 * 1. Heavy Hoodie, Size M, Qty 1, Rs. 3299
 * 2. Cargo Pants, Size 32, Qty 2, Rs. 5598
 * Total: Rs. 8897 (shipping to be confirmed)
 * Name: ...
 * Phone: ...
 * Address: ...
 * Note: ...
 */
export function buildCustomerOrderMessage(params: {
  orderNumber: string;
  items: OrderItem[];
  totalPaise: number;
  name: string;
  phone: string;
  address: string;
  pincode: string;
  note?: string;
  greeting?: string;
  shippingNote?: string;
}): string {
  const greeting = (params.greeting || DEFAULT_WHATSAPP_GREETING).trim();
  const shippingNote = (params.shippingNote || DEFAULT_WHATSAPP_SHIPPING_NOTE).trim();
  const itemLines = params.items.map(
    (item, idx) =>
      `${idx + 1}. ${item.productName}, Size ${item.size}, Qty ${item.quantity}, Rs. ${formatRupeesPlain(
        item.unitPricePaise * item.quantity
      )}`
  );

  const lines = [
    greeting,
    `Order ID: ${params.orderNumber}`,
    ...itemLines,
    `Total: Rs. ${formatRupeesPlain(params.totalPaise)}${shippingNote ? ` ${shippingNote}` : ""}`,
    `Name: ${params.name.trim()}`,
    `Phone: ${params.phone.trim()}`,
    `Address: ${params.address.trim()}, ${params.pincode.trim()}`,
  ];

  if (params.note && params.note.trim()) {
    lines.push(`Note: ${params.note.trim()}`);
  }

  return lines.join("\n");
}

export function buildAdminCustomerMessage(order: Order): string {
  const firstName = order.customerName.trim().split(/\s+/)[0] || "there";
  if (order.status === "payment_received") {
    return `Hi ${firstName}, we've received payment for your HINC order ${order.orderNumber} (Rs. ${formatRupeesPlain(
      order.totalPaise
    )}). We're packing it now and will share tracking soon!`;
  }
  if (order.status === "packed") {
    return `Hi ${firstName}, your HINC order ${order.orderNumber} is packed and ready for dispatch. We'll send tracking details shortly!`;
  }
  if (order.status === "shipped") {
    const track = order.trackingNumber
      ? ` Tracking${order.courier ? ` (${order.courier})` : ""}: ${order.trackingNumber}`
      : "";
    return `Hi ${firstName}, your HINC order ${order.orderNumber} has shipped!${track}`;
  }
  if (order.status === "delivered") {
    return `Hi ${firstName}, your HINC order ${order.orderNumber} has been delivered. Hope you love it — let us know how it fits!`;
  }
  if (order.status === "cancelled") {
    return `Hi ${firstName}, your HINC order ${order.orderNumber} has been cancelled. Reach out here if you have any questions.`;
  }
  return `Hi ${firstName}, thanks for your HINC order ${order.orderNumber} (Rs. ${formatRupeesPlain(
    order.totalPaise
  )}). Confirming availability now — here are the payment details (UPI / bank transfer / COD): `;
}

/**
 * PUBLIC storefront links route through server-only `/api/whatsapp`
 * so the owner's raw phone number is NEVER present in HTML, View Source, or JS bundles.
 */
export function buildPublicWhatsAppRedirectUrl(message: string): string {
  return `/api/whatsapp?text=${encodeURIComponent(message)}`;
}

export function buildGeneralChatRedirectUrl(contextText?: string): string {
  const text = contextText
    ? `Hi HINC, I have a question about ${contextText}.`
    : "Hi HINC, I have a question about your store.";
  return buildPublicWhatsAppRedirectUrl(text);
}

/**
 * ADMIN-only direct customer chat link (used exclusively inside protected /admin pages).
 */
export function buildCustomerDirectWhatsAppUrl(customerPhoneRaw: string, message: string): string {
  const digits = normalizeWhatsAppNumber(customerPhoneRaw);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
