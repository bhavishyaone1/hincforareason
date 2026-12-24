"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export function BrushLoader() {
  const [visible, setVisible] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    // Show once per browser session for crisp perceived speed on subsequent loads
    const alreadySeen = sessionStorage.getItem("hinc_loader_seen");
    if (alreadySeen) return;

    setVisible(true);
    sessionStorage.setItem("hinc_loader_seen", "1");

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setVisible(false),
      });

      tl.fromTo(
        barRef.current,
        { scaleX: 0, transformOrigin: "left center" },
        { scaleX: 1, duration: 0.72, ease: "power4.inOut" }
      )
        .fromTo(
          wordRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" },
          "-=0.45"
        )
        .to(barRef.current, {
          scaleX: 0,
          transformOrigin: "right center",
          duration: 0.5,
          ease: "power4.inOut",
          delay: 0.15,
        })
        .to(
          rootRef.current,
          {
            yPercent: -100,
            duration: 0.62,
            ease: "expo.inOut",
          },
          "-=0.3"
        );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0A0A0B]"
      aria-hidden="true"
    >
      <div className="relative flex flex-col items-center gap-6 px-6">
        <div
          ref={wordRef}
          className="font-display text-6xl tracking-tight text-[#F6F4F8] opacity-0 sm:text-8xl"
        >
          HINC
        </div>
        <div className="relative h-4 w-64 overflow-hidden bg-white/10 sm:w-80">
          <div
            ref={barRef}
            className="absolute inset-0 -skew-x-12 bg-gradient-to-r from-[#3A0CA3] via-[#7B1FFF] to-[#B65CFF]"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
        <span className="text-[10px] font-medium uppercase tracking-[0.35em] text-[#8A8A93]">
          FOR A REASON
        </span>
      </div>
    </div>
  );
}
