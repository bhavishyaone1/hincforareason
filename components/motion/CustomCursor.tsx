"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Zero-lag editorial cursor badge:
 * - Never hides the hardware OS pointer (0ms movement latency via CSS SVG cursor).
 * - Updates DOM refs directly inside mousemove with ZERO React re-renders per frame.
 * - Snaps a razor-sharp electric-violet HINC micro-tag beside the cursor ONLY when
 *   hovering storefront cards/CTAs marked with `data-cursor`.
 * - Automatically disabled on touch devices, reduced-motion, and /admin routes.
 */
export function CustomCursor() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;
  const tagRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tag = tagRef.current;
    const text = textRef.current;

    if (!fine || reduced || isAdmin || !tag || !text) {
      document.body.classList.remove("hinc-cursor");
      if (tag) tag.style.opacity = "0";
      return;
    }

    document.body.classList.add("hinc-cursor");
    let currentLabel = "";

    const onMove = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest("[data-cursor]") as HTMLElement | null;
      const nextLabel = target?.getAttribute("data-cursor") || "";

      if (nextLabel) {
        tag.style.transform = `translate3d(${e.clientX + 16}px, ${e.clientY + 16}px, 0)`;
        if (currentLabel !== nextLabel) {
          currentLabel = nextLabel;
          text.textContent = `${nextLabel} ↗`;
        }
        tag.style.opacity = "1";
      } else if (currentLabel !== "") {
        currentLabel = "";
        tag.style.opacity = "0";
      }
    };

    const onLeave = () => {
      currentLabel = "";
      tag.style.opacity = "0";
    };

    const onScroll = () => {
      if (currentLabel !== "") {
        currentLabel = "";
        tag.style.opacity = "0";
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      document.body.classList.remove("hinc-cursor");
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [isAdmin]);

  return (
    <div
      ref={tagRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[95] hidden select-none items-center border border-[#F6F4F8]/25 bg-[#7B1FFF] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white shadow-[0_6px_24px_rgba(10,10,11,0.55)] will-change-transform md:flex"
      style={{
        opacity: 0,
        transform: "translate3d(-200px, -200px, 0)",
        transition: "opacity 120ms ease-out",
      }}
    >
      <span ref={textRef}>VIEW ↗</span>
    </div>
  );
}
