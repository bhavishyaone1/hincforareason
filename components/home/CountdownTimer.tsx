"use client";

import { useEffect, useState } from "react";

interface CountdownTimerProps {
  targetIso: string;
  compact?: boolean;
}

export function CountdownTimer({ targetIso, compact = false }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<{
    d: number;
    h: number;
    m: number;
    s: number;
    live: boolean;
  }>({ d: 0, h: 0, m: 0, s: 0, live: false });

  useEffect(() => {
    const compute = () => {
      const diff = new Date(targetIso).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({ d: 0, h: 0, m: 0, s: 0, live: true });
        return;
      }
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setTimeLeft({ d, h, m, s, live: false });
    };
    compute();
    const id = window.setInterval(compute, 1000);
    return () => window.clearInterval(id);
  }, [targetIso]);

  if (timeLeft.live) {
    return (
      <span className="inline-flex items-center gap-2 bg-[#7B1FFF] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white">
        <span className="h-2 w-2 rounded-full bg-white" />
        LIVE NOW
      </span>
    );
  }

  const cells = [
    { label: "DAYS", value: String(timeLeft.d).padStart(2, "0") },
    { label: "HRS", value: String(timeLeft.h).padStart(2, "0") },
    { label: "MIN", value: String(timeLeft.m).padStart(2, "0") },
    { label: "SEC", value: String(timeLeft.s).padStart(2, "0") },
  ];

  return (
    <div className={`flex items-center ${compact ? "gap-2" : "gap-3 sm:gap-4"}`}>
      {cells.map((c) => (
        <div
          key={c.label}
          className={`flex flex-col items-center border border-white/15 bg-[#121216] ${
            compact ? "min-w-[52px] px-2.5 py-2" : "min-w-[64px] px-3.5 py-3 sm:min-w-[82px]"
          }`}
        >
          <span
            className={`font-display text-[#F6F4F8] ${
              compact ? "text-xl" : "text-3xl sm:text-5xl"
            }`}
          >
            {c.value}
          </span>
          <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#B65CFF]">
            {c.label}
          </span>
        </div>
      ))}
    </div>
  );
}
