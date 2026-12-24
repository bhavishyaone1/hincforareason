"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatINR, getEffectivePricePaise } from "@/lib/utils";

export function SearchModal() {
  const { isSearchOpen, setIsSearchOpen, products } = useStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSearchOpen(false);
    };
    if (isSearchOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isSearchOpen, setIsSearchOpen]);

  const results = useMemo(() => {
    const published = products.filter((p) => p.status === "published");
    const q = query.trim().toLowerCase();
    if (!q) return published.slice(0, 4);
    return published.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [products, query]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[85] flex items-start justify-center bg-black/80 px-4 pt-20 backdrop-blur-md"
          onClick={() => setIsSearchOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl border border-white/15 bg-[#0A0A0B] p-6"
          >
            <div className="flex items-center gap-3 border-b border-white/15 pb-4">
              <Search className="h-5 w-5 text-[#B65CFF]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search hoodies, sneakers, cargos..."
                className="w-full bg-transparent text-base text-white placeholder:text-[#8A8A93] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="text-[#8A8A93] hover:text-white"
                aria-label="Close search"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {results.length === 0 ? (
                <p className="col-span-2 py-8 text-center text-sm text-[#8A8A93]">
                  No pieces found for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                results.map((p) => (
                  <Link
                    key={p.id}
                    href={`/product/${p.slug}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="flex items-center gap-3 border border-white/10 bg-[#121216] p-2.5 transition-colors hover:border-[#7B1FFF]"
                  >
                    <img
                      src={p.images[0]?.url}
                      alt={p.name}
                      className="h-16 w-16 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {p.name}
                      </p>
                      <p className="text-[11px] uppercase tracking-[0.12em] text-[#8A8A93]">
                        {p.category}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#B65CFF]">
                        {formatINR(getEffectivePricePaise(p))}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
