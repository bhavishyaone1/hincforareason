import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ authenticated: false }, { status: 401 });

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ authenticated: false }, { status: 401 });

    const { data: adminRecord } = await supabase
      .from("admin_users")
      .select("full_name, role, active")
      .eq("id", user.id)
      .single();

    if (!adminRecord || !adminRecord.active) {
      return NextResponse.json({ authenticated: false }, { status: 403 });
    }

    return NextResponse.json({
      authenticated: true,
      mode: "supabase",
      session: {
        email: user.email,
        name: adminRecord.full_name,
        role: adminRecord.role,
      },
    });
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const payload = await verifyAdminToken(token);
  if (!payload) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    mode: "local_signed",
    session: {
      email: payload.email,
      name: payload.name,
      role: payload.role,
    },
  });
}
