"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { HincLogo } from "@/components/ui/HincLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const { setAdminSession } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        mode?: "supabase" | "local_signed";
        session?: { email: string; name: string; role: "owner" | "staff" };
      };

      if (!res.ok || !data.ok || !data.session) {
        setError(data.error || "Sign in failed. Check your credentials.");
        setSubmitting(false);
        return;
      }

      setAdminSession({ ...data.session, mode: data.mode });
      router.replace("/admin");
    } catch {
      setError("Network error while signing in.");
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0A0A0B] px-4">
      <div className="w-full max-w-md border border-white/10 bg-[#F6F4F8] p-8 text-[#0A0A0B] shadow-[0_0_80px_rgba(123,31,255,0.22)]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7B1FFF]">
              Private Operations
            </p>
            <h1 className="font-display mt-1 text-4xl text-[#0A0A0B]">
              HINC ADMIN
            </h1>
          </div>
          <HincLogo variant="paper" size={58} className="h-14 w-14" />
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          {error && (
            <div className="border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0A0A0B]/70"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@hinc.in"
              className="mt-1.5 h-11 w-full border border-black/15 bg-white px-3.5 text-sm text-[#0A0A0B] focus:border-[#7B1FFF] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0A0A0B]/70"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="mt-1.5 h-11 w-full border border-black/15 bg-white px-3.5 text-sm text-[#0A0A0B] focus:border-[#7B1FFF] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex h-12 w-full items-center justify-center gap-2 bg-[#7B1FFF] text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#3A0CA3] disabled:opacity-60"
          >
            <Lock className="h-3.5 w-3.5" />
            {submitting ? "Verifying..." : "Sign In Securely"}
          </button>
        </form>

        <div className="mt-5 flex items-start gap-2 border-t border-black/10 pt-4 text-[11px] leading-relaxed text-[#8A8A93]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#7B1FFF]" />
          <p>
            Protected by rate-limited, server-verified HttpOnly signed sessions (or Supabase Auth + RLS in production). No passwords are stored in client code.
          </p>
        </div>

        <Link
          href="/"
          className="mt-4 inline-block text-xs font-bold uppercase tracking-[0.14em] text-[#7B1FFF] hover:underline"
        >
          ← Back to Storefront
        </Link>
      </div>
    </div>
  );
}
