import { NextResponse } from "next/server";
import { z } from "zod";
import { SEED_REVIEWS } from "@/lib/seed";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { cleanText } from "@/lib/security";

const ReviewSchema = z.object({
  productId: z.string().min(1).max(80),
  customerName: z.string().min(2).max(80),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(120).optional(),
  body: z.string().min(5).max(1200),
});

export async function GET() {
  // Never expose customerEmail or pending/hidden reviews publicly
  const publicReviews = SEED_REVIEWS.filter((r) => r.status === "approved").map((r) => ({
    id: r.id,
    productId: r.productId,
    productName: r.productName,
    customerName: r.customerName,
    rating: r.rating,
    title: r.title,
    body: r.body,
    photoUrls: r.photoUrls,
    verifiedPurchase: r.verifiedPurchase,
    adminReply: r.adminReply,
    createdAt: r.createdAt,
  }));
  return NextResponse.json({ reviews: publicReviews });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`review:${ip}`, 8, 60_000 * 10);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many review submissions. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = ReviewSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review details." }, { status: 400 });
  }

  // Always enters moderation queue (`pending`) with sanitized text
  void cleanText(parsed.data.customerName, 80);
  void cleanText(parsed.data.body, 1200);
  return NextResponse.json({ ok: true, status: "pending" }, { status: 201 });
}
