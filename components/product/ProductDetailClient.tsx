"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Heart,
  MapPin,
  MessageCircle,
  Rotate3d,
  Ruler,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "@/lib/store";
import { ProductCard } from "@/components/product/ProductCard";
import { buildGeneralChatRedirectUrl } from "@/lib/whatsapp";
import { formatExactINR, formatShortDate, getEffectivePricePaise } from "@/lib/utils";

export function ProductDetailClient({ slug }: { slug: string }) {
  const router = useRouter();
  const {
    products,
    reviews,
    addToCart,
    setBuyNowItem,
    wishlist,
    toggleWishlist,
    joinWaitlist,
    submitReview,
    showToast,
  } = useStore();

  const matchedProduct = useMemo(
    () => products.find((p) => p.slug === slug) ?? null,
    [products, slug]
  );
  const product = matchedProduct ?? products[0];

  const uniqueColours = useMemo(() => {
    const map = new Map<string, string>();
    product.variants.forEach((v) => map.set(v.colour, v.colourHex));
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [product]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColour, setSelectedColour] = useState(uniqueColours[0]?.name ?? "Obsidian");
  const availableSizes = useMemo(() => {
    const forColour = product.variants.filter((v) => v.colour === selectedColour);
    return forColour.length > 0 ? forColour : product.variants;
  }, [product, selectedColour]);

  const [selectedSize, setSelectedSize] = useState(
    availableSizes.find((v) => v.stock > 0)?.size ?? availableSizes[0]?.size ?? "M"
  );
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [spinMode, setSpinMode] = useState(false);
  const [spinAngle, setSpinAngle] = useState(0);
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [revName, setRevName] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revBody, setRevBody] = useState("");
  const [showStickyBar, setShowStickyBar] = useState(false);
  const ctaBlockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ctaBlockRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [product.id]);

  const isFootwear = product.category === "Sneakers";
  const fitLabels = isFootwear
    ? ["Snug", "True Size", "Roomy"]
    : ["Slim", "Regular", "Relaxed", "Boxy"];
  const fitSummary = isFootwear ? "True to Size" : "Boxy Oversized";
  const activeFitIndex = isFootwear ? 1 : 3;

  useEffect(() => {
    setActiveImageIdx(0);
    setSpinMode(false);
    setSpinAngle(0);
    const firstColour = uniqueColours[0]?.name ?? "Obsidian";
    setSelectedColour(firstColour);
    const colourVariants = product.variants.filter((v) => v.colour === firstColour);
    const firstAvailable = (colourVariants.length > 0 ? colourVariants : product.variants).find(
      (v) => v.stock > 0
    );
    setSelectedSize(firstAvailable?.size ?? product.variants[0]?.size ?? "M");
  }, [product.id]);

  const activeVariant =
    availableSizes.find((v) => v.size === selectedSize) ?? availableSizes[0];
  const currentStock = activeVariant?.stock ?? 0;
  const effectivePrice = getEffectivePricePaise(product);
  const onSale = effectivePrice < product.pricePaise;
  const isWished = wishlist.includes(product.id);

  const productReviews = useMemo(
    () => reviews.filter((r) => r.productId === product.id && r.status === "approved"),
    [reviews, product.id]
  );

  const completeTheLook = useMemo(
    () => products.filter((p) => p.status === "published" && p.id !== product.id).slice(0, 4),
    [products, product.id]
  );

  const handleBuyNow = () => {
    if (currentStock <= 0) return;
    setBuyNowItem({
      key: `${product.id}::${selectedSize}::${selectedColour}`,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: product.images[0]?.url ?? "/images/product-heavy-hoodie.jpg",
      size: selectedSize,
      colour: selectedColour,
      unitPricePaise: effectivePrice,
      quantity: 1,
      maxStock: currentStock,
    });
    router.push("/checkout?buyNow=1");
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${product.name} — HINC`,
          text: `${product.name} (${formatExactINR(effectivePrice)}) from HINC`,
          url,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast("Product link copied — ready to paste on Instagram or WhatsApp");
    } catch {
      showToast("Copy this page link from your browser bar to share");
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revBody.trim()) return;
    submitReview({
      productId: product.id,
      productName: product.name,
      customerName: revName.trim(),
      rating: revRating,
      title: revTitle.trim() || "Solid piece",
      body: revBody.trim(),
      photoUrls: [],
      verifiedPurchase: false,
    });
    setRevName("");
    setRevTitle("");
    setRevBody("");
  };

  const handleWaitlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail.includes("@")) return;
    joinWaitlist(product.id, selectedSize, waitlistEmail.trim());
    setWaitlistEmail("");
  };

  const activeImg = product.images[activeImageIdx] ?? product.images[0];

  if (!matchedProduct) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#B65CFF]">
          404 · Piece Not Found
        </p>
        <h1 className="font-display mt-3 text-5xl text-white">
          PRODUCT UNAVAILABLE
        </h1>
        <p className="mt-3 text-sm text-[#8A8A93]">
          This drop item may have sold out or moved. Explore what&apos;s live now.
        </p>
        <Link
          href="/shop"
          className="mt-7 inline-block bg-[#7B1FFF] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#B65CFF]"
        >
          Browse Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 sm:py-12">
      <nav className="mb-6 flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#8A8A93]">
        <Link href="/" className="hover:text-white">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-white">Shop</Link>
        <span>/</span>
        <span className="text-[#F6F4F8]">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Thumbnail Strip + Large Gallery */}
        <div className="flex flex-col-reverse gap-4 sm:flex-row lg:col-span-7">
          <div className="flex flex-row gap-3 sm:w-20 sm:flex-col">
            {product.images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => {
                  setActiveImageIdx(idx);
                  setSpinMode(false);
                }}
                className={`aspect-square w-16 shrink-0 overflow-hidden border transition-colors sm:w-full ${
                  activeImageIdx === idx
                    ? "border-[#7B1FFF] ring-1 ring-[#7B1FFF]"
                    : "border-white/15 opacity-70 hover:opacity-100"
                }`}
              >
                <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSpinMode((v) => !v)}
              className={`flex aspect-square w-16 shrink-0 flex-col items-center justify-center gap-1 border text-[9px] font-bold uppercase tracking-[0.1em] sm:w-full ${
                spinMode
                  ? "border-[#7B1FFF] bg-[#7B1FFF]/25 text-white"
                  : "border-white/15 bg-[#121216] text-[#8A8A93] hover:text-white"
              }`}
              title="Toggle 360° interactive preview"
            >
              <Rotate3d className="h-4 w-4" />
              360°
            </button>
          </div>

          <div className="relative aspect-[4/5] flex-1 overflow-hidden border border-white/10 bg-[#121216]">
            <div
              className="h-full w-full transition-transform duration-300 ease-out"
              style={{
                transform: spinMode
                  ? `perspective(900px) rotateY(${spinAngle}deg) scale(1.03)`
                  : undefined,
              }}
            >
              <img
                src={activeImg?.url}
                alt={activeImg?.alt || product.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/80 via-transparent to-transparent p-4">
              <span className="text-[11px] uppercase tracking-[0.12em] text-white/75">
                Product gallery · zoom · 360° view
              </span>
              {product.badge && (
                <span className="bg-[#7B1FFF] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white">
                  {product.badge}
                </span>
              )}
            </div>

            {spinMode && (
              <div className="absolute inset-x-6 bottom-12 border border-white/15 bg-[#0A0A0B]/90 px-4 py-2.5 backdrop-blur-md">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#B65CFF]">
                  <span>Interactive 360° Tilt</span>
                  <span>{spinAngle}°</span>
                </div>
                <input
                  type="range"
                  min={-35}
                  max={35}
                  value={spinAngle}
                  onChange={(e) => setSpinAngle(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#7B1FFF]"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right: Product Info & Actions */}
        <div className="flex flex-col lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#B65CFF]">
              {product.collectionLabel}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share product link"
                title="Share product link"
                className="flex h-9 items-center gap-1.5 border border-white/15 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F6F4F8] hover:border-[#7B1FFF] hover:text-[#B65CFF]"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Share</span>
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Wishlist"
                className="flex h-9 w-9 items-center justify-center border border-white/15 text-[#8A8A93] hover:border-[#7B1FFF] hover:text-white"
              >
                <Heart
                  className={`h-3.5 w-3.5 ${isWished ? "fill-[#B65CFF] text-[#B65CFF]" : ""}`}
                />
              </button>
            </div>
          </div>

          <h1 className="font-display mt-2 text-5xl text-[#F6F4F8] sm:text-6xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-bold text-white">
                {formatExactINR(effectivePrice)}
              </span>
              {onSale && (
                <span className="text-base text-[#8A8A93] line-through">
                  {formatExactINR(product.pricePaise)}
                </span>
              )}
            </div>
            <a
              href="#reviews"
              className="flex items-center gap-1.5 text-xs text-[#8A8A93] hover:text-white"
            >
              <span className="flex text-[#B65CFF]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current" />
                ))}
              </span>
              <span>{productReviews.length} reviews</span>
            </a>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#F6F4F8]/80">
            {product.description}
          </p>
          <p className="mt-2 text-xs text-[#8A8A93]">{product.fabricCare}</p>

          {/* Colour Picker */}
          <div className="mt-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F6F4F8]">
              Colour · <span className="text-[#8A8A93]">{selectedColour}</span>
            </p>
            <div className="mt-3 flex items-center gap-3">
              {uniqueColours.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => {
                    setSelectedColour(c.name);
                    const nextSizes = product.variants.filter((v) => v.colour === c.name);
                    if (nextSizes[0]) setSelectedSize(nextSizes[0].size);
                  }}
                  title={c.name}
                  className={`h-8 w-8 rounded-full border-2 transition-transform ${
                    selectedColour === c.name
                      ? "scale-110 border-[#B65CFF] ring-2 ring-[#7B1FFF]/40"
                      : "border-white/25 hover:scale-105"
                  }`}
                  style={{ backgroundColor: c.hex }}
                  aria-label={`Select colour ${c.name}`}
                />
              ))}
            </div>
          </div>

          {/* Size Picker + Guide */}
          <div className="mt-7">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F6F4F8]">
                Size
              </p>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#B65CFF] hover:text-white"
              >
                <Ruler className="h-3.5 w-3.5" />
                Size Guide
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2.5">
              {availableSizes.map((v) => {
                const selected = v.size === selectedSize;
                const soldOut = v.stock <= 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedSize(v.size)}
                    className={`relative min-w-[54px] border px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] transition-colors ${
                      selected
                        ? "border-[#7B1FFF] bg-[#7B1FFF] text-white"
                        : soldOut
                        ? "border-white/10 bg-[#121216] text-[#8A8A93] line-through"
                        : "border-white/20 text-[#F6F4F8] hover:border-white"
                    }`}
                  >
                    {v.size}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-xs font-medium">
              {currentStock === 0 ? (
                <span className="text-red-400">
                  Out of stock in {selectedSize} — join the restock waitlist below.
                </span>
              ) : currentStock <= 5 ? (
                <span className="text-[#B65CFF]">
                  Low stock: only {currentStock} left in {selectedSize}.
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <Check className="h-3.5 w-3.5" /> In stock &amp; ready to ship
                </span>
              )}
            </p>

            {/* Fit Confidence Scale */}
            <div className="mt-4 border border-white/10 bg-[#121216] p-3.5">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.16em]">
                <span className="text-[#8A8A93]">Fit Profile</span>
                <span className="text-[#B65CFF]">{fitSummary}</span>
              </div>
              <div className="mt-2.5 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${fitLabels.length}, minmax(0, 1fr))` }}>
                {fitLabels.map((lbl, idx) => (
                  <div key={lbl} className="space-y-1.5">
                    <div
                      className={`h-1.5 w-full ${
                        idx === activeFitIndex ? "bg-[#7B1FFF]" : "bg-white/10"
                      }`}
                    />
                    <p
                      className={`truncate text-center text-[9px] uppercase tracking-[0.06em] ${
                        idx === activeFitIndex ? "font-bold text-white" : "text-[#8A8A93]"
                      }`}
                    >
                      {lbl}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Primary CTAs: Buy Now (WhatsApp Checkout) + Add to Cart */}
          <div ref={ctaBlockRef} className="mt-7 space-y-3">
            {currentStock > 0 ? (
              <>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex h-14 w-full items-center justify-center gap-2 bg-[#25D366] text-xs font-extrabold uppercase tracking-[0.2em] text-[#0A0A0B] shadow-[0_0_28px_rgba(37,211,102,0.28)] transition-colors hover:bg-[#2ee872]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Buy Now — {formatExactINR(effectivePrice)}
                </button>
                <button
                  type="button"
                  onClick={() => addToCart(product, selectedSize, selectedColour, 1)}
                  className="flex h-13 w-full items-center justify-center bg-[#7B1FFF] text-xs font-extrabold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#B65CFF]"
                >
                  Add to Cart
                </button>
              </>
            ) : (
              <form onSubmit={handleWaitlist} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={waitlistEmail}
                  onChange={(e) => setWaitlistEmail(e.target.value)}
                  placeholder="Email for restock alert"
                  className="h-13 flex-1 border border-white/20 bg-[#121216] px-4 text-sm text-white placeholder:text-[#8A8A93] focus:border-[#7B1FFF] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-13 bg-[#F6F4F8] px-6 text-xs font-bold uppercase tracking-[0.16em] text-[#0A0A0B] hover:bg-[#7B1FFF] hover:text-white"
                >
                  Notify Me
                </button>
              </form>
            )}

            <a
              href={buildGeneralChatRedirectUrl(
                `${product.name} (Size ${selectedSize})`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 w-full items-center justify-center gap-2 border border-white/15 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F6F4F8]/85 transition-colors hover:border-[#25D366] hover:text-[#25D366]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Ask a sizing question on WhatsApp
            </a>

            <div className="mt-2 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-center">
              <div className="border border-white/10 bg-[#121216] px-2 py-2.5">
                <MapPin className="mx-auto h-3.5 w-3.5 text-[#B65CFF]" />
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white">
                  Sector 7 Store
                </p>
                <p className="text-[9px] text-[#8A8A93]">Faridabad</p>
              </div>
              <div className="border border-white/10 bg-[#121216] px-2 py-2.5">
                <Sparkles className="mx-auto h-3.5 w-3.5 text-[#B65CFF]" />
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white">
                  Custom Fit
                </p>
                <p className="text-[9px] text-[#8A8A93]">Available</p>
              </div>
              <div className="border border-white/10 bg-[#121216] px-2 py-2.5">
                <ShieldCheck className="mx-auto h-3.5 w-3.5 text-[#B65CFF]" />
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white">
                  7-Day Swap
                </p>
                <p className="text-[9px] text-[#8A8A93]">Easy Exchange</p>
              </div>
            </div>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#8A8A93]">
              <Truck className="h-3.5 w-3.5 text-[#B65CFF]" />
              Dispatches in 24–48 hrs · UPI, bank transfer or COD in WhatsApp
            </p>
          </div>

          {/* Reviews */}
          <div id="reviews" className="mt-10 border-t border-white/10 pt-8">
            <h2 className="font-display text-3xl text-[#F6F4F8]">REVIEWS</h2>
            {productReviews.length === 0 ? (
              <p className="mt-3 text-sm text-[#8A8A93]">
                No approved reviews yet. Be the first to rate this piece.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {productReviews.map((rev) => (
                  <div key={rev.id} className="border border-white/10 bg-[#121216] p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-[#B65CFF]">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="h-3 w-3 fill-current" />
                        ))}
                      </div>
                      <span className="text-[11px] text-[#8A8A93]">
                        {formatShortDate(rev.createdAt)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-white">{rev.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#8A8A93]">{rev.body}</p>
                    {rev.photoUrls.length > 0 && (
                      <div className="mt-3 flex gap-2">
                        {rev.photoUrls.map((u, idx) => (
                          <img
                            key={idx}
                            src={u}
                            alt="Buyer photo"
                            className="h-16 w-16 border border-white/10 object-cover"
                          />
                        ))}
                      </div>
                    )}
                    <p className="mt-2 text-[11px] font-semibold text-[#F6F4F8]/80">
                      — {rev.customerName}{" "}
                      {rev.verifiedPurchase && (
                        <span className="text-[#B65CFF]">· Verified Buyer</span>
                      )}
                    </p>
                    {rev.adminReply && (
                      <div className="mt-2.5 border-l-2 border-[#7B1FFF] bg-[#0A0A0B] px-3 py-2 text-[11px] text-[#8A8A93]">
                        <span className="font-bold text-[#B65CFF]">HINC: </span>
                        {rev.adminReply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={handleReviewSubmit}
              className="mt-6 space-y-3 border border-white/10 bg-[#121216] p-4"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B65CFF]">
                Leave a Review
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  placeholder="Your name"
                  className="h-10 border border-white/15 bg-[#0A0A0B] px-3 text-xs text-white placeholder:text-[#8A8A93]"
                />
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="h-10 border border-white/15 bg-[#0A0A0B] px-3 text-xs text-white"
                >
                  <option value={5}>5 Stars — Fire</option>
                  <option value={4}>4 Stars — Solid</option>
                  <option value={3}>3 Stars — Decent</option>
                  <option value={2}>2 Stars — Below Par</option>
                  <option value={1}>1 Star — Issue</option>
                </select>
              </div>
              <input
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Headline (optional)"
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-xs text-white placeholder:text-[#8A8A93]"
              />
              <textarea
                required
                rows={3}
                value={revBody}
                onChange={(e) => setRevBody(e.target.value)}
                placeholder="Share fit, fabric weight, and sizing feedback..."
                className="w-full border border-white/15 bg-[#0A0A0B] p-3 text-xs text-white placeholder:text-[#8A8A93]"
              />
              <button
                type="submit"
                className="h-10 bg-[#F6F4F8] px-5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0A0A0B] hover:bg-[#7B1FFF] hover:text-white"
              >
                Submit Review
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Complete The Look */}
      <section className="mt-20 border-t border-white/10 pt-14">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl text-white sm:text-5xl">
            COMPLETE THE LOOK
          </h2>
          <Link
            href="/shop"
            className="shrink-0 whitespace-nowrap text-xs font-bold uppercase tracking-[0.16em] text-[#B65CFF] hover:text-white"
          >
            View All →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {completeTheLook.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSizeGuideOpen(false)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg border border-white/15 bg-[#0A0A0B] p-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="font-display text-2xl text-white">SIZE GUIDE</h3>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  className="text-[#8A8A93] hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/15 uppercase tracking-[0.12em] text-[#B65CFF]">
                      {Object.keys(product.sizeChart[0] ?? { size: "Size" }).map((key) => (
                        <th key={key} className="px-3 py-2.5">
                          {key}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {product.sizeChart.map((row, idx) => (
                      <tr key={idx} className="border-b border-white/10 text-[#F6F4F8]">
                        {Object.values(row).map((val, i) => (
                          <td key={i} className="px-3 py-2.5">
                            {val}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-xs text-[#8A8A93]">
                Our apparel runs boxy and slightly oversized. Take your usual size for the intended HINC drape or size down once for a closer fit.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Sticky Mobile Bottom Buy Bar (shows after scrolling past main CTAs) */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            className="no-print fixed inset-x-0 bottom-0 z-50 border-t border-white/15 bg-[#0A0A0B]/95 px-4 py-3 backdrop-blur-md md:hidden"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-white">{product.name}</p>
                <p className="text-[11px] text-[#B65CFF]">
                  {formatExactINR(effectivePrice)} · Size {selectedSize}
                </p>
              </div>
              {currentStock > 0 ? (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="inline-flex h-11 shrink-0 items-center gap-1.5 bg-[#25D366] px-5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0A0A0B]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Buy Now
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => ctaBlockRef.current?.scrollIntoView({ behavior: "smooth" })}
                  className="h-11 shrink-0 bg-[#F6F4F8] px-4 text-[11px] font-bold uppercase tracking-[0.14em] text-[#0A0A0B]"
                >
                  Notify Me
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
