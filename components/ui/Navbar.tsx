"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/shop", label: "SHOP" },
  { href: "/drops", label: "DROPS" },
  { href: "/journal", label: "JOURNAL" },
  { href: "/about", label: "ABOUT" },
];

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, setIsCartOpen, setIsSearchOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });

  return (
    <header className="sticky top-0 z-50 h-[68px] w-full border-b border-white/10 bg-[#0A0A0B]/92 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-8">
        {/* Wordmark */}
        <Link
          href="/"
          className="font-display text-2xl tracking-tight text-[#F6F4F8] transition-colors hover:text-[#B65CFF] sm:text-3xl"
          aria-label="HINC Home"
        >
          HINC
        </Link>

        {/* Center Nav (Desktop) */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-xs font-medium uppercase tracking-[0.16em] transition-colors",
                  active
                    ? "text-[#B65CFF]"
                    : "text-[#F6F4F8]/85 hover:text-[#F6F4F8]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F6F4F8]/90 transition-colors hover:text-[#B65CFF]"
            aria-label="Search products"
          >
            <Search className="h-3.5 w-3.5 sm:hidden" />
            <span className="hidden sm:inline">SEARCH</span>
          </button>

          <Link
            href="/account"
            className="hidden text-xs font-medium uppercase tracking-[0.14em] text-[#F6F4F8]/80 transition-colors hover:text-[#B65CFF] sm:inline-flex"
            aria-label="Account"
          >
            <User className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F4F8] transition-colors hover:text-[#B65CFF]"
            aria-label={`Open cart, ${cartCount} items`}
          >
            <ShoppingBag className="h-3.5 w-3.5 sm:hidden" />
            <span className="hidden sm:inline">CART ({cartCount})</span>
            <span className="sm:hidden">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-[#F6F4F8] md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="border-b border-white/10 bg-[#0A0A0B] px-6 py-6 md:hidden"
          >
            <nav className="flex flex-col gap-5">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-display text-3xl text-[#F6F4F8] transition-colors hover:text-[#B65CFF]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-2 flex items-center gap-6 border-t border-white/10 pt-5 text-xs uppercase tracking-[0.16em] text-[#8A8A93]">
                <Link href="/account" onClick={() => setMobileOpen(false)}>
                  Account &amp; Track Order
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GPU-accelerated electric-violet scroll progress hairline */}
      <motion.div
        style={{ scaleX }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] origin-left bg-gradient-to-r from-[#3A0CA3] via-[#7B1FFF] to-[#B65CFF]"
      />
    </header>
  );
}
