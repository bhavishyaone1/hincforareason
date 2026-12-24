import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Product } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(paise: number): string {
  const safe = Number.isFinite(paise) ? paise : 0;
  const rupees = Math.round(safe / 100);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

/**
 * Displays exact paise whenever non-zero (e.g. ₹4,049.10 instead of rounding away ₹0.10),
 * keeping whole rupee amounts crisp (e.g. ₹4,499).
 */
export function formatExactINR(paise: number): string {
  const safe = Number.isFinite(paise) ? Math.round(paise) : 0;
  const hasDecimals = safe % 100 !== 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(safe / 100);
}

export function getEffectivePricePaise(product: Pick<Product, "pricePaise" | "salePricePaise">): number {
  if (product.salePricePaise !== null && product.salePricePaise > 0 && product.salePricePaise < product.pricePaise) {
    return product.salePricePaise;
  }
  return product.pricePaise;
}

export function getTotalStock(product: Product): number {
  return product.variants.reduce((sum, v) => sum + v.stock, 0);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}
