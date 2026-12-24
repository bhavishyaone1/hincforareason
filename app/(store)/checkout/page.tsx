"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ExternalLink, MessageCircle } from "lucide-react";
import { useStore } from "@/lib/store";
import { createOrderInSupabase } from "@/lib/orders-db";
import {
  buildCustomerOrderMessage,
  buildPublicWhatsAppRedirectUrl,
} from "@/lib/whatsapp";
import { formatExactINR, getEffectivePricePaise } from "@/lib/utils";
import type { OrderItem } from "@/lib/types";

interface ConfirmedReceipt {
  orderNumber: string;
  waUrl: string;
  messagePreview: string;
  totalPaise: number;
  items: OrderItem[];
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const isBuyNow = searchParams.get("buyNow") === "1";

  const {
    cart,
    buyNowItem,
    setBuyNowItem,
    clearCart,
    products,
    siteContent,
    supabaseReady,
    showToast,
  } = useStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ConfirmedReceipt | null>(null);

  const sourceItems = useMemo(() => {
    if (isBuyNow && buyNowItem) return [buyNowItem];
    return cart;
  }, [isBuyNow, buyNowItem, cart]);

  const liveItems = useMemo(() => {
    return sourceItems.map((item) => {
      const prod = products.find((p) => p.id === item.productId);
      const liveUnitPricePaise = prod ? getEffectivePricePaise(prod) : item.unitPricePaise;
      const variant = prod?.variants.find(
        (v) => v.size === item.size && v.colour === item.colour
      );
      return {
        ...item,
        unitPricePaise: liveUnitPricePaise,
        maxStock: variant ? variant.stock : item.maxStock,
      };
    });
  }, [sourceItems, products]);

  const totalPaise = useMemo(
    () => liveItems.reduce((sum, i) => sum + i.unitPricePaise * i.quantity, 0),
    [liveItems]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (liveItems.length === 0) return;

    const cleanName = name.trim();
    const phoneDigits = phone.replace(/\D/g, "").slice(-10);
    const cleanAddress = address.trim();
    const cleanPincode = pincode.replace(/\D/g, "").slice(0, 6);

    if (cleanName.length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!/^[0-9]{10}$/.test(phoneDigits)) {
      setErrorMsg("Please enter a valid 10-digit phone number.");
      return;
    }
    if (cleanAddress.length < 5) {
      setErrorMsg("Please enter your full delivery address.");
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(cleanPincode)) {
      setErrorMsg("Please enter a valid 6-digit Indian pincode.");
      return;
    }

    for (const item of liveItems) {
      if (item.maxStock < item.quantity) {
        setErrorMsg(`Only ${item.maxStock} left for ${item.name} (${item.size}).`);
        return;
      }
    }

    if (!supabaseReady) {
      setErrorMsg(
        "Database is not connected yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to save orders and send them to WhatsApp."
      );
      return;
    }

    // Open blank tab synchronously INSIDE the click event so popup blockers allow WhatsApp launch
    const waTab = window.open("", "_blank");
    setSubmitting(true);

    const orderItems: OrderItem[] = liveItems.map((it) => ({
      productId: it.productId,
      productName: it.name,
      imageUrl: it.imageUrl,
      size: it.size,
      colour: it.colour,
      quantity: it.quantity,
      unitPricePaise: it.unitPricePaise,
    }));

    try {
      const saved = await createOrderInSupabase({
        customerName: cleanName,
        customerPhone: phoneDigits,
        customerAddress: cleanAddress,
        customerPincode: cleanPincode,
        customerNote: note.trim() || undefined,
        items: orderItems,
        totalPaise,
      });

      const message = buildCustomerOrderMessage({
        orderNumber: saved.orderNumber,
        items: orderItems,
        totalPaise,
        name: cleanName,
        phone: phoneDigits,
        address: cleanAddress,
        pincode: cleanPincode,
        note: note.trim() || undefined,
        greeting: siteContent.whatsappGreeting,
        shippingNote: siteContent.whatsappShippingNote,
      });

      const waUrl = buildPublicWhatsAppRedirectUrl(message);

      if (waTab && !waTab.closed) {
        waTab.location.href = waUrl;
      }

      if (isBuyNow) {
        setBuyNowItem(null);
      } else {
        clearCart();
      }

      setReceipt({
        orderNumber: saved.orderNumber,
        waUrl,
        messagePreview: message,
        totalPaise,
        items: orderItems,
      });
      showToast(`Order ${saved.orderNumber} sent to WhatsApp`);
    } catch (err) {
      if (waTab && !waTab.closed) waTab.close();
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not save your order. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 text-center sm:px-8 sm:py-20">
        <CheckCircle2 className="mx-auto h-14 w-14 text-[#25D366]" />
        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.26em] text-[#B65CFF]">
          Order Saved · {receipt.orderNumber}
        </p>
        <h1 className="font-display mt-2 text-4xl text-white sm:text-6xl">
          ORDER SENT TO WHATSAPP
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#F6F4F8]/80">
          Your order is sent to WhatsApp. We&apos;ll confirm it and share payment details there.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={receipt.waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-14 items-center justify-center gap-2 bg-[#25D366] px-8 text-xs font-extrabold uppercase tracking-[0.18em] text-[#0A0A0B] transition-colors hover:bg-[#2ee872]"
          >
            <MessageCircle className="h-4 w-4" />
            Open WhatsApp again
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <Link
            href="/shop"
            className="inline-flex h-14 items-center justify-center border border-white/20 px-7 text-xs font-bold uppercase tracking-[0.18em] text-white hover:border-white"
          >
            Continue Shopping
          </Link>
        </div>

        <div className="mt-8 border border-white/10 bg-[#121216] p-5 text-left">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 text-xs uppercase tracking-[0.14em]">
            <span className="text-[#8A8A93]">Order ID</span>
            <span className="font-mono font-bold text-[#B65CFF]">{receipt.orderNumber}</span>
          </div>
          <pre className="mt-4 whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-[#F6F4F8]/85">
            {receipt.messagePreview}
          </pre>
        </div>
      </div>
    );
  }

  if (liveItems.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-5xl text-white">YOUR BAG IS EMPTY</h1>
        <p className="mt-3 text-sm text-[#8A8A93]">
          Add an item to your bag or tap Buy Now on any product page.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block bg-[#7B1FFF] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#B65CFF]"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 sm:py-16">
      <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#B65CFF]">
        {isBuyNow ? "Express Buy Now" : "Order on WhatsApp"}
      </p>
      <h1 className="font-display mt-2 text-5xl text-white sm:text-6xl">
        PLACE ORDER
      </h1>
      <p className="mt-2 max-w-xl text-sm text-[#8A8A93]">
        No payment step, no account needed. Submit your delivery details and we&apos;ll open WhatsApp with your order ready to confirm.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Short Checkout Form */}
        <div className="lg:col-span-7">
          <section className="border border-white/10 bg-[#121216] p-5 sm:p-7">
            <h2 className="font-display text-2xl text-white">DELIVERY DETAILS</h2>

            {errorMsg && (
              <div className="mt-4 border border-red-400/50 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-300">
                {errorMsg}
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="co-name"
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]"
                >
                  Full Name *
                </label>
                <input
                  id="co-name"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1.5 h-12 w-full border border-white/15 bg-[#0A0A0B] px-3.5 text-base text-white placeholder:text-[#8A8A93] focus:border-[#7B1FFF] focus:outline-none sm:text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="co-phone"
                    className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]"
                  >
                    Phone Number (10 digits) *
                  </label>
                  <input
                    id="co-phone"
                    required
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="9876543210"
                    className="mt-1.5 h-12 w-full border border-white/15 bg-[#0A0A0B] px-3.5 text-base text-white placeholder:text-[#8A8A93] focus:border-[#7B1FFF] focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="co-pincode"
                    className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]"
                  >
                    Pincode (6 digits) *
                  </label>
                  <input
                    id="co-pincode"
                    required
                    inputMode="numeric"
                    maxLength={6}
                    pattern="[1-9][0-9]{5}"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="110016"
                    className="mt-1.5 h-12 w-full border border-white/15 bg-[#0A0A0B] px-3.5 text-base text-white placeholder:text-[#8A8A93] focus:border-[#7B1FFF] focus:outline-none sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="co-address"
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]"
                >
                  Full Address *
                </label>
                <textarea
                  id="co-address"
                  required
                  minLength={5}
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Flat, Street, Landmark, City, State"
                  className="mt-1.5 w-full border border-white/15 bg-[#0A0A0B] p-3.5 text-base text-white placeholder:text-[#8A8A93] focus:border-[#7B1FFF] focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="co-note"
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]"
                >
                  Note (optional)
                </label>
                <input
                  id="co-note"
                  maxLength={300}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Delivery timing, sizing question, gift note..."
                  className="mt-1.5 h-12 w-full border border-white/15 bg-[#0A0A0B] px-3.5 text-base text-white placeholder:text-[#8A8A93] focus:border-[#7B1FFF] focus:outline-none sm:text-sm"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right: Order Summary & Submit */}
        <aside className="h-fit border border-white/10 bg-[#121216] p-5 sm:p-7 lg:col-span-5">
          <h2 className="font-display text-2xl text-white">ORDER SUMMARY</h2>
          <ul className="mt-5 space-y-3 border-b border-white/10 pb-5">
            {liveItems.map((item) => (
              <li key={item.key} className="flex items-center gap-3">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-16 w-14 shrink-0 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{item.name}</p>
                  <p className="text-[11px] text-[#8A8A93]">
                    {item.colour} · Size {item.size} · Qty {item.quantity}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold">
                  {formatExactINR(item.unitPricePaise * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-5 space-y-2 border-b border-white/10 pb-4 text-sm">
            <div className="flex justify-between text-[#8A8A93]">
              <span>Items total</span>
              <span className="text-white">{formatExactINR(totalPaise)}</span>
            </div>
            <div className="flex justify-between text-[#8A8A93]">
              <span>Shipping</span>
              <span className="text-xs text-[#B65CFF]">
                {siteContent.whatsappShippingNote.replace(/^\(|\)$/g, "") || "To be confirmed"}
              </span>
            </div>
          </div>

          <div className="mt-4 flex justify-between text-xl font-bold">
            <span>Total</span>
            <span>{formatExactINR(totalPaise)}</span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 flex h-14 w-full items-center justify-center gap-2 bg-[#25D366] text-xs font-extrabold uppercase tracking-[0.18em] text-[#0A0A0B] shadow-[0_0_28px_rgba(37,211,102,0.28)] transition-colors hover:bg-[#2ee872] disabled:opacity-60"
          >
            <MessageCircle className="h-4 w-4" />
            {submitting ? "Saving Order..." : "Place Order on WhatsApp"}
          </button>

          <p className="mt-3 text-center text-[11px] leading-relaxed text-[#8A8A93]">
            No payment is collected on this website. We confirm stock &amp; share UPI / bank / COD details directly on WhatsApp.
          </p>
        </aside>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-8 py-20 text-xs uppercase tracking-[0.2em] text-[#8A8A93]">
          Loading checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
