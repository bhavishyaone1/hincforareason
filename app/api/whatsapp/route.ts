import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { cleanText } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

/**
 * Server-side WhatsApp redirect endpoint.
 * Keeps the owner's raw phone number OUT of all public HTML, client JS bundles,
 * and View Source — read strictly from server env `OWNER_WHATSAPP_NUMBER`
 * (never NEXT_PUBLIC_*) or Supabase `private_settings`.
 */
async function resolveOwnerWhatsAppNumber(): Promise<string | null> {
  const fromEnv = (process.env.OWNER_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  if (fromEnv.length >= 10) {
    return fromEnv.length === 10 ? `91${fromEnv}` : fromEnv;
  }

  // Optional fallback: Supabase private_settings if configured
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { data } = await supabase
          .from("private_settings")
          .select("value")
          .eq("key", "whatsapp_number")
          .single();
        if (data && typeof data.value === "string") {
          const digits = data.value.replace(/\D/g, "");
          if (digits.length >= 10) {
            return digits.length === 10 ? `91${digits}` : digits;
          }
        }
      }
    } catch {
      // Ignore DB lookup errors cleanly
    }
  }

  return null;
}

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`wa-redir:${ip}`, 25, 60_000 * 5);
  if (!limit.allowed) {
    return new NextResponse("Too many requests. Please try again shortly.", {
      status: 429,
      headers: { "Retry-After": String(limit.retryAfterSec), "Cache-Control": "no-store" },
    });
  }

  const ownerDigits = await resolveOwnerWhatsAppNumber();
  if (!ownerDigits) {
    return new NextResponse(
      "WhatsApp contact is not configured on the server yet.",
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawText = searchParams.get("text") || "Hi HINC, I have a question about your store.";
  const safeText = cleanText(rawText, 1800);
  const destination = `https://wa.me/${ownerDigits}?text=${encodeURIComponent(safeText)}`;

  return NextResponse.redirect(destination, {
    status: 302,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, private",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
