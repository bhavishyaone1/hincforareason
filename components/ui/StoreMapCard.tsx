"use client";

import { ArrowUpRight, MapPin, Navigation } from "lucide-react";

interface StoreMapCardProps {
  shopName: string;
  shopCity: string;
  shopAddress: string;
  googleMapsUrl?: string;
  className?: string;
}

/**
 * Custom editorial dark-ink store locator card replacing the third-party
 * Google Places iframe (which throws PERMISSION_DENIED console errors and
 * renders blank in headless/restricted browsers).
 * Zero third-party network errors, instant paint, 100% on-brand.
 */
export function StoreMapCard({
  shopName,
  shopCity,
  shopAddress,
  googleMapsUrl = "https://maps.app.goo.gl/SKRALbt2soM4oG1p7",
  className = "",
}: StoreMapCardProps) {
  return (
    <a
      href={googleMapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="MAPS"
      aria-label={`Open ${shopName} location in Google Maps`}
      className={`group relative flex min-h-[320px] w-full flex-col justify-between overflow-hidden bg-[#0A0A0B] p-6 sm:p-8 lg:min-h-[420px] ${className}`}
    >
      {/* Architectural Street Grid Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(246,244,248,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(246,244,248,0.14) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
        aria-hidden="true"
      />
      {/* Diagonal avenue accent lines */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          background:
            "linear-gradient(125deg, transparent 34%, rgba(123,31,255,0.45) 34.4%, transparent 35%), linear-gradient(35deg, transparent 61%, rgba(182,92,255,0.35) 61.3%, transparent 61.8%)",
        }}
        aria-hidden="true"
      />
      {/* Radial violet spotlight around the pin */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7B1FFF]/25 blur-3xl transition-transform duration-500 group-hover:scale-125"
        aria-hidden="true"
      />

      {/* Top Tag */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 border border-white/15 bg-[#121216]/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B65CFF] backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-[#25D366]" />
          Google Maps Pin
        </span>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8A8A93] transition-colors group-hover:text-white">
          Tap to Navigate
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>

      {/* Center Pulsing HINC Pin */}
      <div className="relative z-10 my-8 flex flex-col items-center justify-center text-center">
        <div className="relative flex items-center justify-center">
          <span className="absolute h-20 w-20 animate-ping rounded-full bg-[#7B1FFF]/25" />
          <span className="absolute h-14 w-14 rounded-full border border-[#B65CFF]/40 bg-[#7B1FFF]/20" />
          <span className="relative flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#F6F4F8] bg-[#7B1FFF] text-white shadow-[0_0_28px_rgba(123,31,255,0.75)] transition-transform duration-300 group-hover:-translate-y-1">
            <MapPin className="h-5 w-5" />
          </span>
        </div>
        <div className="mt-5 border border-white/15 bg-[#0A0A0B]/90 px-5 py-2.5 backdrop-blur-md">
          <p className="font-display text-2xl leading-none text-white sm:text-3xl">
            {shopCity}
          </p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B65CFF]">
            {shopName}
          </p>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="relative z-10 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-4 sm:flex-row sm:items-center">
        <p className="max-w-sm text-xs text-[#F6F4F8]/80">{shopAddress}</p>
        <span className="inline-flex shrink-0 items-center gap-2 bg-[#F6F4F8] px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0A0A0B] transition-colors group-hover:bg-[#7B1FFF] group-hover:text-white">
          <Navigation className="h-3.5 w-3.5" />
          Open Google Maps
        </span>
      </div>
    </a>
  );
}
