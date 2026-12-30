"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatINR, getEffectivePricePaise, getTotalStock } from "@/lib/utils";
import { useStore } from "@/lib/store";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className = "" }: ProductCardProps) {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const [hovered, setHovered] = useState(false);

  const effective = getEffectivePricePaise(product);
  const onSale = effective < product.pricePaise;
  const totalStock = getTotalStock(product);
  const primaryImg = product.images[0]?.url ?? "/images/product-heavy-hoodie.jpg";
  const secondaryImg = product.images[1]?.url ?? primaryImg;
  const isWished = wishlist.includes(product.id);
  // Deduplicate quick-add buttons by size (preferring in-stock variants)
  const quickSizeMap = new Map<string, typeof product.variants[number]>();
  for (const v of product.variants) {
    const existing = quickSizeMap.get(v.size);
    if (!existing || (existing.stock <= 0 && v.stock > 0)) {
      quickSizeMap.set(v.size, v);
    }
  }
  const quickSizes = Array.from(quickSizeMap.values()).slice(0, 5);

  return (
    <article
      className={`group relative flex flex-col ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative">
      <Link
        href={`/product/${product.slug}`}
        data-cursor="VIEW"
        className="card-hover-tilt relative block aspect-[4/5] w-full overflow-hidden border border-white/10 bg-[#121216]"
      >
        {/* Primary Image */}
        <img
          src={primaryImg}
          alt={product.name}
          className={`h-full w-full object-cover transition-all duration-500 ease-out ${
            hovered && secondaryImg !== primaryImg
              ? "scale-105 opacity-0"
              : "group-hover:scale-105 opacity-100"
          }`}
        />
        {/* Hover Swap Image */}
        {secondaryImg !== primaryImg && (
          <img
            src={secondaryImg}
            alt={`${product.name} alternate view`}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-out ${
              hovered ? "scale-105 opacity-100" : "scale-100 opacity-0"
            }`}
          />
        )}

        {/* Signature Violet Corner Sheen matching mockup */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-transparent to-[#7B1FFF]/18 opacity-60 transition-opacity duration-300 group-hover:opacity-90"
          aria-hidden="true"
        />

        {/* Badge bottom-left matching mockup */}
        <div
          className={`absolute bottom-3 left-3 flex items-center gap-2 transition-opacity duration-200 ${
            totalStock > 0 ? "md:group-hover:opacity-0" : ""
          }`}
        >
          {totalStock === 0 ? (
            <span className="bg-[#0A0A0B]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8A8A93]">
              SOLD OUT
            </span>
          ) : product.badge ? (
            <span className="bg-[#7B1FFF] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white">
              {product.badge}
            </span>
          ) : null}
          {totalStock > 0 && totalStock <= 10 && (
            <span className="bg-[#0A0A0B]/85 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#B65CFF]">
              {totalStock} LEFT
            </span>
          )}
        </div>
      </Link>

      {/* Desktop Hover Quick-Add Size Drawer (flush to image bottom) */}
      {totalStock > 0 && quickSizes.length > 0 && (
        <div className="pointer-events-none absolute inset-x-[1px] bottom-[1px] z-10 hidden translate-y-2 border-t border-white/15 bg-[#0A0A0B]/92 px-2.5 py-2.5 opacity-0 backdrop-blur-md transition-all duration-200 ease-out md:block md:group-hover:pointer-events-auto md:group-hover:translate-y-0 md:group-hover:opacity-100">
          <p className="mb-1.5 text-center text-[9px] font-bold uppercase tracking-[0.18em] text-[#8A8A93]">
            Quick Add Size
          </p>
          <div className="flex flex-wrap justify-center gap-1">
            {quickSizes.map((v) => {
              const out = v.stock <= 0;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={out}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    addToCart(product, v.size, v.colour, 1);
                  }}
                  className={`min-w-[34px] border px-2 py-1 text-[10px] font-bold uppercase transition-colors ${
                    out
                      ? "cursor-not-allowed border-white/10 text-[#8A8A93]/50 line-through"
                      : "border-white/20 text-white hover:border-[#7B1FFF] hover:bg-[#7B1FFF]"
                  }`}
                >
                  {v.size}
                </button>
              );
            })}
          </div>
        </div>
      )}
      </div>

      {/* Wishlist toggle */}
      <button
        type="button"
        onClick={() => toggleWishlist(product.id)}
        aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center bg-[#0A0A0B]/75 text-white backdrop-blur-sm transition-colors hover:bg-[#7B1FFF]"
      >
        <Heart className={`h-3.5 w-3.5 ${isWished ? "fill-[#B65CFF] text-[#B65CFF]" : ""}`} />
      </button>

      {/* Meta */}
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <Link
          href={`/product/${product.slug}`}
          className="truncate text-sm font-semibold text-[#F6F4F8] transition-colors group-hover:text-[#B65CFF]"
        >
          {product.name}
        </Link>
        <div className="flex shrink-0 items-baseline gap-2">
          {onSale && (
            <span className="text-xs text-[#8A8A93] line-through">
              {formatINR(product.pricePaise)}
            </span>
          )}
          <span className="text-sm font-semibold text-[#F6F4F8]">
            {formatINR(effective)}
          </span>
        </div>
      </div>
      <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em] text-[#8A8A93]">
        {product.category}
      </p>
    </article>
  );
}
