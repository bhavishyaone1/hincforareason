import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_TTL_SEC,
  signAdminToken,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const LoginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(6).max(200),
});

function safeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`admin-login:${ip}`, 8, 60_000 * 15);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Locked for 15 minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = LoginSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Valid email and password are required." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const password = parsed.data.password;

  // Path 1: Live Supabase Auth + admin_users RBAC check
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: "Auth unavailable" }, { status: 503 });
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error || !data.user) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }
    const { data: adminRecord } = await supabase
      .from("admin_users")
      .select("full_name, role, active")
      .eq("id", data.user.id)
      .single();

    if (!adminRecord || !adminRecord.active) {
      await supabase.auth.signOut();
      return NextResponse.json({ error: "Not authorized for admin access." }, { status: 403 });
    }

    return NextResponse.json({
      ok: true,
      mode: "supabase",
      session: {
        email,
        name: adminRecord.full_name,
        role: adminRecord.role,
      },
    });
  }

  // Path 2: Env-backed signed HttpOnly session cookie (no hardcoded passwords in code!)
  const ownerEmail = (process.env.HINC_OWNER_EMAIL || "").trim().toLowerCase();
  const ownerPass = process.env.HINC_OWNER_PASSWORD || "";
  const staffEmail = (process.env.HINC_STAFF_EMAIL || "").trim().toLowerCase();
  const staffPass = process.env.HINC_STAFF_PASSWORD || "";

  let matched: { email: string; name: string; role: "owner" | "staff" } | null = null;

  if (ownerEmail && ownerPass && safeEqualString(email, ownerEmail) && safeEqualString(password, ownerPass)) {
    matched = { email: ownerEmail, name: "Bhavishya Sharma", role: "owner" };
  } else if (staffEmail && staffPass && safeEqualString(email, staffEmail) && safeEqualString(password, staffPass)) {
    matched = { email: staffEmail, name: "Operations Desk", role: "staff" };
  }

  if (!matched) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const token = await signAdminToken(matched);
  if (!token) {
    return NextResponse.json(
      { error: "ADMIN_SESSION_SECRET is missing or too short on the server." },
      { status: 503 }
    );
  }

  const response = NextResponse.json({
    ok: true,
    mode: "local_signed",
    session: matched,
  });

  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && request.url.startsWith("https://"),
    path: "/",
    maxAge: ADMIN_SESSION_TTL_SEC,
  });

  return response;
}
