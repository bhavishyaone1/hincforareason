import { NextResponse } from "next/server";
import { z } from "zod";
import { SEED_COUPONS } from "@/lib/seed";
import { validateCouponEligibility } from "@/lib/pricing";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const CouponSchema = z.object({
  code: z.string().trim().min(2).max(32),
  subtotalPaise: z.number().int().nonnegative().max(100_000_000),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`coupon:${ip}`, 20, 60_000 * 5);
  if (!limit.allowed) {
    return NextResponse.json(
      { valid: false, error: "Too many attempts. Try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = CouponSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ valid: false, error: "Invalid coupon request" }, { status: 400 });
  }

  const code = parsed.data.code.toUpperCase();
  const match = SEED_COUPONS.find((c) => c.code.toUpperCase() === code);
  const eligibility = validateCouponEligibility(match, parsed.data.subtotalPaise, true);

  if (!match || !eligibility.valid) {
    return NextResponse.json(
      { valid: false, error: eligibility.reason || "Invalid coupon code" },
      { status: !match ? 404 : 400 }
    );
  }

  // Return strictly public fields (never expose internal usedCount / usageLimit)
  return NextResponse.json({
    valid: true,
    coupon: {
      code: match.code,
      type: match.type,
      value: match.value,
      minOrderPaise: match.minOrderPaise,
    },
  });
}
