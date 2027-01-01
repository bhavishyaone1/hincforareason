"use client";

import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { ProductVariant } from "@/lib/types";

export const COLOUR_PRESETS: Array<{ name: string; hex: string }> = [
  { name: "Obsidian", hex: "#0A0A0B" },
  { name: "Electric Violet", hex: "#7B1FFF" },
  { name: "Paper White", hex: "#F6F4F8" },
  { name: "Charcoal", hex: "#374151" },
  { name: "Bone", hex: "#E7E5E4" },
  { name: "Indigo", hex: "#3A0CA3" },
  { name: "Olive", hex: "#4A5D23" },
  { name: "Crimson", hex: "#991B1B" },
];

export const SIZE_PACKS: Array<{ label: string; sizes: string[] }> = [
  { label: "Apparel (S–XL)", sizes: ["S", "M", "L", "XL"] },
  { label: "Bottoms (28–34)", sizes: ["28", "30", "32", "34"] },
  { label: "Footwear (UK 7–10)", sizes: ["UK 7", "UK 8", "UK 9", "UK 10"] },
  { label: "Free Size", sizes: ["FREE"] },
];

function makeSku(productName: string, size: string, colour: string, seed: number): string {
  const p = (productName || "PR").replace(/[^A-Za-z0-9]/g, "").slice(0, 3).toUpperCase() || "PR";
  const c = colour.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "OB";
  const s = size.replace(/[^A-Za-z0-9]/g, "").toUpperCase() || "SZ";
  return `HINC-${p}-${c}-${s}-${String(seed).slice(-3)}`;
}

interface VariantBuilderProps {
  variants: ProductVariant[];
  productName: string;
  onChange: (next: ProductVariant[]) => void;
}

export function VariantBuilder({
  variants,
  productName,
  onChange,
}: VariantBuilderProps) {
  const [selectedColour, setSelectedColour] = useState(COLOUR_PRESETS[0]);
  const [customSize, setCustomSize] = useState("");
  const [defaultQty, setDefaultQty] = useState(10);

  const totalStock = variants.reduce((sum, v) => sum + (v.stock || 0), 0);

  const applySizePack = (sizes: string[]) => {
    const now = Date.now();
    const existingKeys = new Set(variants.map((v) => `${v.size}::${v.colour}`));
    const added: ProductVariant[] = [];
    sizes.forEach((sz, idx) => {
      const key = `${sz}::${selectedColour.name}`;
      if (!existingKeys.has(key)) {
        added.push({
          id: `v-${now}-${idx}-${Math.floor(Math.random() * 999)}`,
          size: sz,
          colour: selectedColour.name,
          colourHex: selectedColour.hex,
          sku: makeSku(productName, sz, selectedColour.name, now + idx),
          stock: Math.max(0, defaultQty),
        });
      }
    });
    if (added.length > 0) {
      onChange([...variants, ...added]);
    }
  };

  const replaceWithPack = (sizes: string[]) => {
    const now = Date.now();
    onChange(
      sizes.map((sz, idx) => ({
        id: `v-${now}-${idx}-${Math.floor(Math.random() * 999)}`,
        size: sz,
        colour: selectedColour.name,
        colourHex: selectedColour.hex,
        sku: makeSku(productName, sz, selectedColour.name, now + idx),
        stock: Math.max(0, defaultQty),
      }))
    );
  };

  const addSingleSize = () => {
    const sz = customSize.trim().toUpperCase();
    if (!sz) return;
    const key = `${sz}::${selectedColour.name}`;
    if (variants.some((v) => `${v.size}::${v.colour}` === key)) {
      setCustomSize("");
      return;
    }
    const now = Date.now();
    onChange([
      ...variants,
      {
        id: `v-${now}-${Math.floor(Math.random() * 999)}`,
        size: sz,
        colour: selectedColour.name,
        colourHex: selectedColour.hex,
        sku: makeSku(productName, sz, selectedColour.name, now),
        stock: Math.max(0, defaultQty),
      },
    ]);
    setCustomSize("");
  };

  const updateStock = (id: string, stock: number) => {
    onChange(
      variants.map((v) => (v.id === id ? { ...v, stock: Math.max(0, Math.floor(stock)) } : v))
    );
  };

  const setAllStock = (qty: number) => {
    onChange(variants.map((v) => ({ ...v, stock: Math.max(0, qty) })));
  };

  const removeVariant = (id: string) => {
    onChange(variants.filter((v) => v.id !== id));
  };

  return (
    <div className="space-y-3.5 border border-black/10 bg-white p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#7B1FFF]">
            Sizes, Colours &amp; Stock
          </p>
          <p className="text-[11px] text-[#8A8A93]">
            Tap a colour + size pack — no typing format codes needed
          </p>
        </div>
        <span className="border border-black/10 bg-[#F6F4F8] px-2.5 py-1 text-[11px] font-bold">
          Total: {totalStock} units ({variants.length})
        </span>
      </div>

      {/* Step 1: Colour Picker */}
      <div>
        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]">
          1. Pick Colour: <span className="text-[#0A0A0B]">{selectedColour.name}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {COLOUR_PRESETS.map((c) => {
            const active = c.name === selectedColour.name;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => setSelectedColour(c)}
                title={c.name}
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-[10px] font-bold transition-colors ${
                  active
                    ? "border-[#7B1FFF] bg-[#7B1FFF]/10 text-[#7B1FFF]"
                    : "border-black/15 bg-white text-[#0A0A0B] hover:border-black"
                }`}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border border-black/25"
                  style={{ backgroundColor: c.hex }}
                />
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: One-Tap Size Packs */}
      <div>
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]">
            2. Add Size Pack (Starting stock: {defaultQty})
          </p>
          <div className="flex items-center gap-1">
            {[5, 10, 15, 25].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setDefaultQty(n)}
                className={`px-2 py-0.5 text-[10px] font-bold ${
                  defaultQty === n
                    ? "bg-[#0A0A0B] text-white"
                    : "border border-black/15 text-[#8A8A93] hover:text-black"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SIZE_PACKS.map((pack) => (
            <button
              key={pack.label}
              type="button"
              onClick={() =>
                variants.length === 0 ? replaceWithPack(pack.sizes) : applySizePack(pack.sizes)
              }
              className="border border-black/20 bg-[#F6F4F8] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#0A0A0B] transition-colors hover:border-[#7B1FFF] hover:bg-[#7B1FFF] hover:text-white"
            >
              + {pack.label}
            </button>
          ))}
        </div>
      </div>

      {/* Optional Custom Single Size */}
      <div className="flex gap-2">
        <input
          value={customSize}
          onChange={(e) => setCustomSize(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addSingleSize();
            }
          }}
          placeholder="Or add custom size (e.g. XXL, UK 11)"
          className="h-10 flex-1 border border-black/15 bg-[#F6F4F8] px-3 text-sm focus:border-[#7B1FFF] focus:outline-none sm:text-xs"
        />
        <button
          type="button"
          onClick={addSingleSize}
          className="h-10 shrink-0 bg-[#0A0A0B] px-4 text-[10px] font-bold uppercase tracking-[0.14em] text-white hover:bg-[#7B1FFF]"
        >
          + Add
        </button>
      </div>

      {/* Variant Rows */}
      {variants.length > 0 && (
        <div className="border-t border-black/10 pt-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]">
              Active Variants
            </p>
            <div className="flex items-center gap-1 text-[10px]">
              <span className="text-[#8A8A93]">Set all:</span>
              {[0, 5, 10, 20].map((qty) => (
                <button
                  key={qty}
                  type="button"
                  onClick={() => setAllStock(qty)}
                  className="border border-black/15 px-2 py-0.5 font-bold hover:border-[#7B1FFF] hover:text-[#7B1FFF]"
                >
                  {qty}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-black/10">
            {variants.map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between gap-2 py-2 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-4 w-4 shrink-0 rounded-full border border-black/25"
                    style={{ backgroundColor: v.colourHex }}
                  />
                  <div className="min-w-0">
                    <span className="font-bold">{v.size}</span>{" "}
                    <span className="text-[#8A8A93]">· {v.colour}</span>
                    <p className="truncate font-mono text-[9px] text-[#8A8A93]">{v.sku}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateStock(v.id, v.stock - 1)}
                    aria-label={`Decrease stock for ${v.size}`}
                    className="flex h-8 w-8 items-center justify-center border border-black/20 bg-white hover:bg-black hover:text-white"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <input
                    type="number"
                    min={0}
                    value={v.stock}
                    onChange={(e) => updateStock(v.id, Number(e.target.value) || 0)}
                    aria-label={`Stock for ${v.size}`}
                    className="h-8 w-12 border border-black/20 bg-white text-center text-xs font-bold focus:border-[#7B1FFF] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => updateStock(v.id, v.stock + 1)}
                    aria-label={`Increase stock for ${v.size}`}
                    className="flex h-8 w-8 items-center justify-center border border-black/20 bg-white hover:bg-[#7B1FFF] hover:text-white"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStock(v.id, v.stock + 10)}
                    className="h-8 bg-[#7B1FFF] px-2 text-[10px] font-bold text-white hover:bg-[#3A0CA3]"
                  >
                    +10
                  </button>
                  <button
                    type="button"
                    onClick={() => removeVariant(v.id)}
                    aria-label={`Remove ${v.size}`}
                    className="flex h-8 w-8 items-center justify-center border border-red-200 bg-white text-red-600 hover:bg-red-600 hover:text-white"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
