"use client";

import { cn } from "@/lib/utils";

interface HincLogoProps {
  variant?: "dark" | "paper";
  className?: string;
  size?: number;
}

/**
 * Renders the authentic hand-painted HINC brush-stroke logo mark.
 * - On `paper` (#F6F4F8) surfaces: uses `mix-blend-multiply` so the pure white
 *   background melts away and the crisp black & violet strokes sit right on Paper.
 * - On `dark` (#0A0A0B) surfaces: frames it in a raw gallery sticker/plaque or
 *   clean inverted treatment so both black/white strokes and violet stay vibrant.
 */
export function HincLogo({ variant = "paper", className, size = 120 }: HincLogoProps) {
  if (variant === "paper") {
    return (
      <img
        src="/images/hinc-logo-white.jpg"
        alt="HINC brush-stroke H logo"
        width={size}
        height={size}
        className={cn("select-none object-contain mix-blend-multiply", className)}
      />
    );
  }

  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-[#F6F4F8] p-4 shadow-[0_0_60px_rgba(123,31,255,0.28)]",
        className
      )}
      style={{ width: size, height: size }}
    >
      <img
        src="/images/hinc-logo-white.jpg"
        alt="HINC brush-stroke H logo"
        className="h-full w-full select-none object-contain mix-blend-multiply"
      />
    </div>
  );
}
