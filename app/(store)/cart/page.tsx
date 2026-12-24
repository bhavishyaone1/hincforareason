"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatExactINR } from "@/lib/utils";

export default function CartPage() {
  const { cart, cartSubtotalPaise, updateCartQty, removeFromCart, setBuyNowItem } = useStore();

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
      <h1 className="font-display text-5xl text-white sm:text-7xl">YOUR BAG</h1>

      {cart.length === 0 ? (
        <div className="mt-10 border border-white/10 bg-[#121216] py-20 text-center">
          <p className="font-display text-3xl text-white/40">NOTHING IN YOUR BAG</p>
          <Link
            href="/shop"
            className="mt-6 inline-block bg-[#7B1FFF] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#B65CFF]"
          >
            Explore Drop 01
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {cart.map((item) => (
              <div
                key={item.key}
                className="flex gap-5 border border-white/10 bg-[#121216] p-4 sm:p-5"
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-28 w-24 shrink-0 object-cover"
                />
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link
                        href={`/product/${item.slug}`}
                        className="text-base font-bold text-white hover:text-[#B65CFF]"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs uppercase tracking-[0.12em] text-[#8A8A93]">
                        {item.colour} · Size {item.size}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      className="text-[#8A8A93] hover:text-red-400"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center border border-white/15">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity - 1)}
                        className="flex h-8 w-8 items-center justify-center hover:bg-white/10"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-10 text-center text-xs font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity + 1)}
                        className="flex h-8 w-8 items-center justify-center hover:bg-white/10"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="text-base font-bold">
                      {formatExactINR(item.unitPricePaise * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="h-fit border border-white/10 bg-[#121216] p-6 lg:col-span-4">
            <h2 className="font-display text-2xl text-white">SUMMARY</h2>
            <div className="mt-5 space-y-3 border-b border-white/10 pb-5 text-sm">
              <div className="flex justify-between text-[#8A8A93]">
                <span>Subtotal</span>
                <span className="text-white">{formatExactINR(cartSubtotalPaise)}</span>
              </div>
              <div className="flex justify-between text-[#8A8A93]">
                <span>Shipping</span>
                <span className="text-xs text-[#B65CFF]">Confirmed on WhatsApp</span>
              </div>
            </div>
            <div className="mt-5 flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>{formatExactINR(cartSubtotalPaise)}</span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setBuyNowItem(null)}
              className="mt-6 flex h-13 w-full items-center justify-center bg-[#7B1FFF] text-xs font-bold uppercase tracking-[0.2em] text-white hover:bg-[#B65CFF]"
            >
              Place Order
            </Link>
            <p className="mt-3 text-center text-[11px] text-[#8A8A93]">
              No online payment on site — we confirm &amp; collect payment on WhatsApp.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
