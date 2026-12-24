"use client";

import { useStore } from "@/lib/store";

export function Marquee({ text }: { text?: string }) {
  const { siteContent } = useStore();
  const label = text || siteContent.marqueeText;
  const items = Array.from({ length: 8 }, () => label);

  return (
    <div className="relative w-full overflow-hidden border-y border-white/10 bg-[#7B1FFF] py-2.5 text-white">
      <div className="marquee-track">
        {items.map((item, idx) => (
          <span
            key={idx}
            className="whitespace-nowrap px-4 text-[11px] font-bold uppercase tracking-[0.22em]"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
