"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatINR, getEffectivePricePaise, getTotalStock } from "@/lib/utils";

export function CartDrawer() {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    cartSubtotalPaise,
    updateCartQty,
    removeFromCart,
    siteContent,
    setBuyNowItem,
    products,
    addToCart,
  } = useStore();

  const cartIds = new Set(cart.map((c) => c.productId));
  const suggestions = products
    .filter((p) => p.status === "published" && !cartIds.has(p.id) && getTotalStock(p) > 0)
    .slice(0, 2);

  const threshold = siteContent.freeShippingThresholdPaise;
  const remaining = Math.max(0, threshold - cartSubtotalPaise);
  const progress = Math.min(100, (cartSubtotalPaise / threshold) * 100);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            role="dialog"
            aria-label="Shopping cart"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed bottom-0 right-0 top-0 z-[80] flex w-full max-w-md flex-col border-l border-white/10 bg-[#0A0A0B] text-[#F6F4F8]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-[#B65CFF]" />
                <span className="font-display text-2xl tracking-tight">
                  YOUR BAG ({cart.reduce((s, i) => s + i.quantity, 0)})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="flex h-9 w-9 items-center justify-center border border-white/15 text-[#8A8A93] transition-colors hover:border-white hover:text-white"
                aria-label="Close cart"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free shipping meter */}
            <div className="border-b border-white/10 bg-[#121216] px-6 py-3">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#F6F4F8]/90">
                {remaining === 0
                  ? "Free Express Shipping Eligible (confirmed on WhatsApp)"
                  : `Add ${formatINR(remaining)} more for free shipping eligibility`}
              </p>
              <div className="mt-2 h-1 w-full bg-white/10">
                <div
                  className="h-full bg-gradient-to-r from-[#7B1FFF] to-[#B65CFF] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="font-display text-3xl text-[#F6F4F8]/35">BAG IS EMPTY</p>
                  <p className="mt-2 max-w-[240px] text-xs text-[#8A8A93]">
                    Explore Drop 01 pieces before sizes sell out.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setIsCartOpen(false)}
                    className="mt-6 bg-[#F6F4F8] px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#0A0A0B] transition-colors hover:bg-[#7B1FFF] hover:text-white"
                  >
                    Shop the Drop
                  </Link>
                </div>
              ) : (
                <ul className="space-y-5">
                  {cart.map((item) => (
                    <li
                      key={item.key}
                      className="flex gap-4 border-b border-white/10 pb-5"
                    >
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="h-24 w-20 shrink-0 overflow-hidden border border-white/10 bg-[#16161C]"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          loading="eager"
                          decoding="sync"
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              href={`/product/${item.slug}`}
                              onClick={() => setIsCartOpen(false)}
                              className="text-sm font-semibold text-[#F6F4F8] hover:text-[#B65CFF]"
                            >
                              {item.name}
                            </Link>
                            <p className="mt-0.5 text-[11px] uppercase tracking-[0.1em] text-[#8A8A93]">
                              {item.colour} · Size {item.size}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            className="text-[#8A8A93] hover:text-red-400"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center border border-white/15">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, item.quantity - 1)}
                              className="flex h-7 w-7 items-center justify-center hover:bg-white/10"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-8 text-center text-xs font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, item.quantity + 1)}
                              className="flex h-7 w-7 items-center justify-center hover:bg-white/10"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold">
                            {formatINR(item.unitPricePaise * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* Quick-add Complete Your Fit upsell */}
              {cart.length > 0 && suggestions.length > 0 && (
                <div className="mt-7 border-t border-white/10 pt-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B65CFF]">
                    Complete Your Fit
                  </p>
                  <div className="mt-3 space-y-2.5">
                    {suggestions.map((sug) => {
                      const firstVar = sug.variants.find((v) => v.stock > 0) ?? sug.variants[0];
                      const price = getEffectivePricePaise(sug);
                      return (
                        <div
                          key={sug.id}
                          className="flex items-center gap-3 border border-white/10 bg-[#121216] p-2.5"
                        >
                          <img
                            src={sug.images[0]?.url}
                            alt={sug.name}
                            loading="eager"
                            decoding="sync"
                            className="h-12 w-10 shrink-0 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <Link
                              href={`/product/${sug.slug}`}
                              onClick={() => setIsCartOpen(false)}
                              className="block truncate text-xs font-semibold text-white hover:text-[#B65CFF]"
                            >
                              {sug.name}
                            </Link>
                            <p className="text-[11px] text-[#8A8A93]">
                              {formatINR(price)} · {firstVar?.size}
                            </p>
                          </div>
                          {firstVar && (
                            <button
                              type="button"
                              onClick={() =>
                                addToCart(sug, firstVar.size, firstVar.colour, 1)
                              }
                              className="shrink-0 border border-white/20 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition-colors hover:border-[#7B1FFF] hover:bg-[#7B1FFF]"
                            >
                              + Add
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-white/10 bg-[#121216] p-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="uppercase tracking-[0.14em] text-[#8A8A93]">
                    Subtotal
                  </span>
                  <span className="text-lg font-bold">
                    {formatINR(cartSubtotalPaise)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#8A8A93]">
                  Order confirmed on WhatsApp · Shipping confirmed in chat.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Link
                    href="/cart"
                    onClick={() => setIsCartOpen(false)}
                    className="flex h-12 items-center justify-center border border-white/20 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:border-white"
                  >
                    View Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => {
                      setBuyNowItem(null);
                      setIsCartOpen(false);
                    }}
                    className="flex h-12 items-center justify-center bg-[#7B1FFF] text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#B65CFF]"
                  >
                    Place Order
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
