"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { buildGeneralChatRedirectUrl } from "@/lib/whatsapp";

export function WhatsAppFloat() {
  const pathname = usePathname();
  // Hide on checkout & admin so it never overlaps primary action buttons
  if (pathname?.startsWith("/checkout") || pathname?.startsWith("/admin")) {
    return null;
  }

  const href = buildGeneralChatRedirectUrl();

  const isProductPage = pathname?.startsWith("/product/");

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      data-cursor="CHAT"
      className={`no-print fixed bottom-4 right-4 z-40 h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#25D366] text-xs font-extrabold uppercase tracking-[0.12em] text-[#0A0A0B] shadow-[0_8px_30px_rgba(37,211,102,0.35)] transition-transform hover:scale-105 sm:bottom-6 sm:right-6 sm:w-auto sm:gap-2 sm:px-4 ${
        isProductPage ? "hidden md:inline-flex" : "inline-flex"
      }`}
    >
      <MessageCircle className="h-5 w-5 shrink-0 fill-[#0A0A0B]/15 sm:h-4.5 sm:w-4.5" />
      <span className="hidden sm:inline">Chat on WhatsApp</span>
    </a>
  );
}
