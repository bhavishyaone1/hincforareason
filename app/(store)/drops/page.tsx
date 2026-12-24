"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { CountdownTimer } from "@/components/home/CountdownTimer";
import { ProductCard } from "@/components/product/ProductCard";

export default function DropsPage() {
  const { collections, products, subscribeNewsletter } = useStore();
  const [notifyEmail, setNotifyEmail] = useState("");

  const handleNotify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyEmail.includes("@")) return;
    subscribeNewsletter(notifyEmail.trim());
    setNotifyEmail("");
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
      <div className="border-b border-white/10 pb-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#B65CFF]">
          Limited Releases
        </p>
        <h1 className="font-display mt-2 text-5xl text-[#F6F4F8] sm:text-7xl">
          DROPS &amp; COLLECTIONS
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#8A8A93]">
          Each HINC drop is produced in a single numbered batch. Once a size sells out, it moves to the archive.
        </p>
      </div>

      <div className="mt-12 space-y-16">
        {collections.map((col) => {
          const items = products.filter(
            (p) => p.status === "published" && p.collectionId === col.id
          );
          const isUpcoming = col.status === "upcoming";

          return (
            <section key={col.id} className="border border-white/10 bg-[#121216]">
              <div className="relative overflow-hidden border-b border-white/10">
                <img
                  src={col.bannerUrl}
                  alt={col.title}
                  className="h-72 w-full object-cover opacity-40 sm:h-96"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/60 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10">
                  <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                    <div>
                      <span className="inline-block bg-[#7B1FFF] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                        {col.dropNumber} · {col.status.toUpperCase()}
                      </span>
                      <h2 className="font-display mt-3 text-4xl text-white sm:text-6xl">
                        {col.title}
                      </h2>
                      <p className="mt-2 max-w-xl text-sm text-white/80">
                        {col.description}
                      </p>
                    </div>
                    {isUpcoming && <CountdownTimer targetIso={col.launchAt} compact />}
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-10">
                {isUpcoming ? (
                  <form
                    onSubmit={handleNotify}
                    className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <h3 className="text-base font-bold text-white">
                        Notify Me When {col.dropNumber} Unlocks
                      </h3>
                      <p className="text-xs text-[#8A8A93]">
                        Early-access link sent 15 minutes before the public drop.
                      </p>
                    </div>
                    <div className="flex w-full max-w-md gap-2">
                      <input
                        type="email"
                        required
                        value={notifyEmail}
                        onChange={(e) => setNotifyEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="h-11 flex-1 border border-white/15 bg-[#0A0A0B] px-3.5 text-sm text-white placeholder:text-[#8A8A93] focus:border-[#7B1FFF] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="h-11 bg-[#7B1FFF] px-5 text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#B65CFF]"
                      >
                        Notify
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="mb-6 flex items-center justify-between">
                      <p className="text-xs uppercase tracking-[0.14em] text-[#8A8A93]">
                        {items.length} Pieces Available
                      </p>
                      <Link
                        href="/shop"
                        className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.14em] text-[#B65CFF] hover:text-white"
                      >
                        Shop Catalog <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                      {items.map((p) => (
                        <ProductCard key={p.id} product={p} />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
