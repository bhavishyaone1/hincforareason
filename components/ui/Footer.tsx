"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Lock, MapPin } from "lucide-react";
import { InstagramIcon } from "./InstagramIcon";
import { useStore } from "@/lib/store";

export function Footer() {
  const { subscribeNewsletter, siteContent } = useStore();
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) return;
    subscribeNewsletter(email.trim());
    setEmail("");
  };

  return (
    <footer className="border-t border-white/10 bg-[#0A0A0B] text-[#F6F4F8]">
      <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-16 sm:px-8 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <p className="font-display text-[clamp(3.5rem,9vw,7rem)] leading-[0.86] text-[#F6F4F8]">
              HINC
            </p>
            <p className="mt-2 font-display text-2xl text-[#7B1FFF] sm:text-3xl">
              FOR A REASON
            </p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#8A8A93]">
              Trending menswear, heavyweight streetwear, and sculpted footwear. Customization available · Sector 7, Faridabad.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href="https://www.instagram.com/hincforareason/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-white/15 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#F6F4F8] transition-colors hover:border-[#7B1FFF] hover:bg-[#7B1FFF]"
              >
                <InstagramIcon className="h-3.5 w-3.5" />
                {siteContent.instagramHandle}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              {siteContent.googleMapsUrl && (
                <a
                  href={siteContent.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-white/15 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#F6F4F8]/90 transition-colors hover:border-[#B65CFF] hover:text-[#B65CFF]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#B65CFF]" />
                  Faridabad
                </a>
              )}
            </div>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-4">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B65CFF]">
                Shop
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#8A8A93]">
                <li><Link href="/shop" className="hover:text-white">All Products</Link></li>
                <li><Link href="/drops" className="hover:text-white">Drops</Link></li>
                <li><Link href="/shop?category=Hoodies" className="hover:text-white">Hoodies</Link></li>
                <li><Link href="/shop?category=Sneakers" className="hover:text-white">Sneakers</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B65CFF]">
                Brand
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#8A8A93]">
                <li><Link href="/about" className="hover:text-white">About</Link></li>
                <li><Link href="/journal" className="hover:text-white">Journal</Link></li>
                <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B65CFF]">
                Support
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#8A8A93]">
                <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
                <li><Link href="/shipping" className="hover:text-white">Shipping & Returns</Link></li>
                <li><Link href="/account" className="hover:text-white">Track Order</Link></li>
              </ul>
            </div>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B65CFF]">
              Drop Alerts
            </h3>
            <p className="mt-3 text-sm text-[#8A8A93]">
              Early password access before Drop 02 opens to the public.
            </p>
            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="h-11 w-full border border-white/15 bg-[#121216] px-3.5 text-sm text-white placeholder:text-[#8A8A93] focus:border-[#7B1FFF] focus:outline-none"
              />
              <button
                type="submit"
                className="h-11 w-full bg-[#7B1FFF] text-xs font-bold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#B65CFF]"
              >
                Join Waitlist
              </button>
            </form>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#8A8A93] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} HINC. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <p>Order directly on WhatsApp · UPI · Bank Transfer · COD</p>
            <Link
              href="/admin/login"
              rel="nofollow"
              className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#8A8A93] transition-colors hover:border-[#7B1FFF] hover:text-white"
            >
              <Lock className="h-3 w-3" />
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
