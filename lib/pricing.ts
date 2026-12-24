import type { Coupon } from "./types";

export interface OrderPricingInput {
  subtotalPaise: number;
  coupon: Coupon | null;
  isFirstOrder?: boolean;
  freeShippingThresholdPaise: number;
  flatShippingPaise: number;
  gstPercent: number; // GST-inclusive retail rate (e.g. 12%)
}

export interface OrderPricingResult {
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  taxableValuePaise: number;
  taxPaise: number; // Inclusive GST extracted accurately in integer paise
  cgstPaise: number;
  sgstPaise: number;
  totalPaise: number;
  couponValid: boolean;
  couponReason?: string;
}

export function validateCouponEligibility(
  coupon: Coupon | undefined | null,
  subtotalPaise: number,
  isFirstOrder = true
): { valid: boolean; reason?: string } {
  if (!coupon || !coupon.active) {
    return { valid: false, reason: "Invalid or inactive coupon code." };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { valid: false, reason: "This coupon has expired." };
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, reason: "This coupon has reached its usage limit." };
  }
  if (coupon.type === "first_order" && !isFirstOrder) {
    return { valid: false, reason: "Valid on your first order only." };
  }
  if (subtotalPaise < coupon.minOrderPaise) {
    const minRupees = Math.round(coupon.minOrderPaise / 100).toLocaleString("en-IN");
    return { valid: false, reason: `Minimum order ₹${minRupees} required.` };
  }
  return { valid: true };
}

/**
 * Single authoritative money calculator (integer paise — zero float drift).
 * Retail prices in India are GST-inclusive: tax = round(amount * r / (100 + r)).
 */
export function calculateOrderTotals(input: OrderPricingInput): OrderPricingResult {
  const subtotalPaise = Math.max(0, Math.round(input.subtotalPaise));
  let discountPaise = 0;
  let freeShipping = false;
  let couponValid = false;
  let couponReason: string | undefined;

  if (input.coupon) {
    const check = validateCouponEligibility(
      input.coupon,
      subtotalPaise,
      input.isFirstOrder ?? true
    );
    couponValid = check.valid;
    couponReason = check.reason;

    if (check.valid) {
      if (input.coupon.type === "percent" || input.coupon.type === "first_order") {
        const pct = Math.min(Math.max(0, input.coupon.value), 90);
        discountPaise = Math.round((subtotalPaise * pct) / 100);
      } else if (input.coupon.type === "flat") {
        discountPaise = Math.min(Math.max(0, Math.round(input.coupon.value)), subtotalPaise);
      } else if (input.coupon.type === "free_shipping") {
        freeShipping = true;
      }
    }
  }

  const netMerchandisePaise = Math.max(0, subtotalPaise - discountPaise);
  const shippingPaise =
    netMerchandisePaise === 0 ||
    freeShipping ||
    netMerchandisePaise >= input.freeShippingThresholdPaise
      ? 0
      : Math.max(0, Math.round(input.flatShippingPaise));

  const totalPaise = netMerchandisePaise + shippingPaise;

  // Extract inclusive GST accurately on merchandise value
  const rate = Math.max(0, Math.min(28, Number(input.gstPercent) || 0));
  const taxPaise =
    rate > 0 ? Math.round((netMerchandisePaise * rate) / (100 + rate)) : 0;
  const taxableValuePaise = Math.max(0, netMerchandisePaise - taxPaise);
  const cgstPaise = Math.floor(taxPaise / 2);
  const sgstPaise = taxPaise - cgstPaise; // Ensures cgst + sgst === taxPaise exactly

  return {
    subtotalPaise,
    discountPaise,
    shippingPaise,
    taxableValuePaise,
    taxPaise,
    cgstPaise,
    sgstPaise,
    totalPaise,
    couponValid,
    couponReason,
  };
}
