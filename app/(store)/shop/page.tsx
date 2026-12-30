"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { ProductCard } from "@/components/product/ProductCard";
import { getEffectivePricePaise } from "@/lib/utils";

const CATEGORIES = ["All", "Hoodies", "Tees", "Cargos", "Outerwear", "Sneakers"];
const SIZES = ["All", "S", "M", "L", "XL", "28", "30", "32", "34", "UK 7", "UK 8", "UK 9", "UK 10"];

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const { products } = useStore();
  const [category, setCategory] = useState(initialCategory);
  useEffect(() => {
    setCategory(searchParams.get("category") || "All");
  }, [searchParams]);
  const [size, setSize] = useState("All");
  const [maxPrice, setMaxPrice] = useState(12000);
  const [sort, setSort] = useState<"featured" | "price-asc" | "price-desc" | "newest">("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    let list = products.filter((p) => p.status === "published");
    if (category !== "All") list = list.filter((p) => p.category === category);
    if (size !== "All") {
      list = list.filter((p) =>
        p.variants.some((v) => v.size === size && v.stock > 0)
      );
    }
    list = list.filter((p) => getEffectivePricePaise(p) / 100 <= maxPrice);

    if (sort === "price-asc") {
      list = [...list].sort((a, b) => getEffectivePricePaise(a) - getEffectivePricePaise(b));
    } else if (sort === "price-desc") {
      list = [...list].sort((a, b) => getEffectivePricePaise(b) - getEffectivePricePaise(a));
    } else if (sort === "newest") {
      list = [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return list;
  }, [products, category, size, maxPrice, sort]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#B65CFF]">
            HINC Catalog · {filtered.length} {filtered.length === 1 ? "Piece" : "Pieces"}
          </p>
          <h1 className="font-display mt-2 text-5xl text-[#F6F4F8] sm:text-7xl">
            SHOP ALL
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className="inline-flex h-10 box-border items-center gap-2 border border-white/20 px-4 text-xs font-semibold leading-none uppercase tracking-[0.14em] text-white md:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </button>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            aria-label="Sort products"
            className="h-10 box-border border border-white/15 bg-[#121216] px-4 text-xs font-medium leading-none uppercase tracking-[0.12em] text-white focus:border-[#7B1FFF] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-colors ${
              category === cat
                ? "bg-[#7B1FFF] text-white"
                : "border border-white/15 text-[#8A8A93] hover:border-white/40 hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside
          className={`${
            filtersOpen ? "block" : "hidden"
          } border border-white/10 bg-[#121216] p-5 md:block lg:col-span-3 lg:self-start`}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-white">
              Filter By
            </h2>
            <button
              type="button"
              onClick={() => {
                setCategory("All");
                setSize("All");
                setMaxPrice(12000);
              }}
              className="text-[11px] uppercase tracking-[0.12em] text-[#B65CFF] hover:text-white"
            >
              Reset
            </button>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A8A93]">
              In-Stock Size
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`min-w-[40px] border px-2.5 py-1.5 text-[11px] font-semibold uppercase transition-colors ${
                    size === s
                      ? "border-[#7B1FFF] bg-[#7B1FFF] text-white"
                      : "border-white/15 text-[#8A8A93] hover:text-white"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em]">
              <span className="text-[#8A8A93]">Max Price</span>
              <span className="text-white">₹{maxPrice.toLocaleString("en-IN")}</span>
            </div>
            <input
              type="range"
              min={1500}
              max={12000}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="mt-3 w-full accent-[#7B1FFF]"
            />
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen(false)}
            className="mt-6 flex h-10 w-full items-center justify-center gap-2 bg-[#7B1FFF] text-xs font-bold uppercase tracking-[0.14em] text-white md:hidden"
          >
            <X className="h-3.5 w-3.5" /> Apply Filters
          </button>
        </aside>

        {/* Grid */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="border border-white/10 bg-[#121216] py-20 text-center">
              <p className="font-display text-3xl text-white/40">NO PIECES MATCH</p>
              <p className="mt-2 text-xs text-[#8A8A93]">
                Try clearing a size or price filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-8 py-20 text-xs uppercase tracking-[0.2em] text-[#8A8A93]">
          Loading catalog...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
