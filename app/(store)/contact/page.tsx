"use client";

import { useState } from "react";
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Sparkles } from "lucide-react";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { StoreMapCard } from "@/components/ui/StoreMapCard";
import { useStore } from "@/lib/store";
import { buildGeneralChatRedirectUrl } from "@/lib/whatsapp";

export default function ContactPage() {
  const { siteContent, showToast } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Message noted — for fastest reply, tap Chat on WhatsApp.");
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
      <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#B65CFF]">
        Visit &amp; Connect
      </p>
      <h1 className="font-display mt-2 text-5xl text-white sm:text-7xl">
        CONTACT &amp; STORE
      </h1>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Store Details Card */}
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-4 border border-white/10 bg-[#121216] p-6 text-sm">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B65CFF]">
                Flagship Location
              </p>
              <h2 className="font-display mt-1 text-3xl text-white">
                {siteContent.shopName}
              </h2>
            </div>

            <p className="flex items-start gap-3 text-white/90">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B65CFF]" />
              <span>{siteContent.shopAddress}</span>
            </p>
            <p className="flex items-center gap-3 text-white/85">
              <Clock className="h-4 w-4 shrink-0 text-[#B65CFF]" />
              <span>{siteContent.shopHours}</span>
            </p>
            <p className="flex items-center gap-3 text-white/85">
              <Mail className="h-4 w-4 shrink-0 text-[#B65CFF]" />
              <span>{siteContent.supportEmail}</span>
            </p>
            <a
              href={siteContent.instagramUrl || "https://www.instagram.com/hincforareason/"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-white hover:text-[#B65CFF]"
            >
              <InstagramIcon className="h-4 w-4 shrink-0 text-[#B65CFF]" />
              <span>{siteContent.instagramHandle}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <div className="flex items-center gap-2 border-t border-white/10 pt-4 text-xs font-semibold text-[#B65CFF]">
              <Sparkles className="h-3.5 w-3.5" />
              Trending Menswear · Customization Available
            </div>

            <div className="grid gap-2.5 pt-2 sm:grid-cols-2">
              <a
                href={buildGeneralChatRedirectUrl("visiting the store or placing an order")}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 items-center justify-center gap-2 bg-[#25D366] px-4 text-xs font-extrabold uppercase tracking-[0.14em] text-[#0A0A0B] hover:bg-[#2ee872]"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
              {siteContent.googleMapsUrl && (
                <a
                  href={siteContent.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-11 items-center justify-center gap-1.5 border border-white/25 px-4 text-xs font-bold uppercase tracking-[0.14em] text-white hover:border-[#7B1FFF] hover:bg-[#7B1FFF]"
                >
                  Directions <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-3 border border-white/10 bg-[#121216] p-6"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B65CFF]">
              Quick Inquiry
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="h-11 border border-white/15 bg-[#0A0A0B] px-3.5 text-base text-white placeholder:text-[#8A8A93] sm:text-sm"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="h-11 border border-white/15 bg-[#0A0A0B] px-3.5 text-base text-white placeholder:text-[#8A8A93] sm:text-sm"
              />
            </div>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Custom order, bulk inquiry, or sizing question..."
              className="w-full border border-white/15 bg-[#0A0A0B] p-3.5 text-base text-white placeholder:text-[#8A8A93] sm:text-sm"
            />
            <button
              type="submit"
              className="h-11 bg-[#7B1FFF] px-7 text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#B65CFF]"
            >
              Send Note
            </button>
          </form>
        </div>

        {/* Custom Zero-Error Store Pin Card — Sector 7, Faridabad */}
        <div className="overflow-hidden border border-white/10 bg-[#121216] lg:col-span-7">
          <StoreMapCard
            shopName={siteContent.shopName}
            shopCity={siteContent.shopCity}
            shopAddress={siteContent.shopAddress}
            googleMapsUrl={siteContent.googleMapsUrl}
            className="h-full lg:min-h-[560px]"
          />
        </div>
      </div>
    </div>
  );
}
