"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, MessageCircle } from "lucide-react";
import { useStore } from "@/lib/store";
import { ProductCard } from "@/components/product/ProductCard";
import { buildGeneralChatRedirectUrl } from "@/lib/whatsapp";

export default function AccountPage() {
  const { products, wishlist } = useStore();
  const [tab, setTab] = useState<"wishlist" | "support">("wishlist");
  const wishedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#B65CFF]">
            Saved &amp; Support
          </p>
          <h1 className="font-display mt-2 text-5xl text-white sm:text-7xl">
            ACCOUNT
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("wishlist")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition-colors ${
              tab === "wishlist"
                ? "bg-[#7B1FFF] text-white"
                : "border border-white/15 text-[#8A8A93] hover:text-white"
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            Wishlist ({wishedProducts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("support")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition-colors ${
              tab === "support"
                ? "bg-[#25D366] text-[#0A0A0B]"
                : "border border-white/15 text-[#8A8A93] hover:text-white"
            }`}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Track Order
          </button>
        </div>
      </div>

      {tab === "wishlist" ? (
        <div className="mt-10">
          {wishedProducts.length === 0 ? (
            <div className="border border-white/10 bg-[#121216] py-16 text-center">
              <p className="font-display text-3xl text-white/40">NO SAVED ITEMS</p>
              <Link
                href="/shop"
                className="mt-5 inline-block bg-[#7B1FFF] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-white"
              >
                Browse Shop
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              {wishedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-10 max-w-xl border border-white/10 bg-[#121216] p-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B65CFF]">
            WhatsApp Order Updates
          </p>
          <h2 className="font-display mt-2 text-3xl text-white">
            TRACK OR MODIFY AN ORDER
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#8A8A93]">
            For your privacy, customer orders are never exposed publicly in the browser. Message us directly on WhatsApp with your Order ID (e.g. <span className="font-mono text-white">HINC-1042</span>) for live status and tracking updates.
          </p>
          <a
            href={buildGeneralChatRedirectUrl("my order status")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex h-12 items-center gap-2 bg-[#25D366] px-6 text-xs font-extrabold uppercase tracking-[0.16em] text-[#0A0A0B] hover:bg-[#2ee872]"
          >
            <MessageCircle className="h-4 w-4" />
            Chat on WhatsApp
          </a>
        </div>
      )}
    </div>
  );
}
