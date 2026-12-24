"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Copy, Eye, Minus, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Product, ProductImage } from "@/lib/types";
import { ProductMediaUploader } from "@/components/admin/ProductMediaUploader";
import { formatINR, getTotalStock } from "@/lib/utils";

const INITIAL_IMAGES: ProductImage[] = [
  { id: "init-1", url: "/images/product-heavy-hoodie.jpg", alt: "Product preview" },
];

export default function AdminProductsPage() {
  const {
    products,
    collections,
    addProduct,
    updateProduct,
    duplicateProduct,
    restockVariant,
    deleteProduct,
    showToast,
  } = useStore();

  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  // Create form state
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Product["category"]>("Hoodies");
  const [price, setPrice] = useState("3999");
  const [salePrice, setSalePrice] = useState("");
  const [description, setDescription] = useState("");
  const [sizes, setSizes] = useState("S:10, M:12, L:8, XL:5");
  const [newImages, setNewImages] = useState<ProductImage[]>(INITIAL_IMAGES);
  const [seoTitle, setSeoTitle] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== "All" && p.category !== catFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, query, catFilter]);

  const handleCreate = (status: "published" | "draft") => {
    if (!name.trim()) {
      showToast("Enter a product name.");
      return;
    }
    const variants = sizes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((part, i) => {
        const [sz, qty] = part.split(":").map((x) => x.trim());
        return {
          id: `v-${Date.now()}-${i}`,
          size: sz || "M",
          colour: "Obsidian",
          colourHex: "#0A0A0B",
          sku: `HINC-${name.slice(0, 2).toUpperCase()}-${sz}-${Date.now().toString().slice(-3)}`,
          stock: Math.max(0, Number(qty) || 0),
        };
      });

    addProduct({
      name: name.trim(),
      category,
      collectionId: collections[0]?.id ?? "col-drop-01",
      collectionLabel: `DROP 01 · ${category.toUpperCase()}`,
      description:
        description.trim() ||
        "Heavyweight small-batch piece engineered in Ink & Electric Violet.",
      fabricCare: "Heavyweight cotton · Cold wash inside out",
      pricePaise: Math.round(Number(price) * 100),
      salePricePaise: salePrice ? Math.round(Number(salePrice) * 100) : null,
      badge: "NEW",
      isFeatured: true,
      status,
      images:
        newImages.length > 0
          ? newImages
          : [{ id: `i-${Date.now()}`, url: "/images/product-heavy-hoodie.jpg", alt: name }],
      variants,
      sizeChart: [
        { size: "S", chest: '44"', length: '27"' },
        { size: "M", chest: '46"', length: '28"' },
        { size: "L", chest: '48"', length: '29"' },
        { size: "XL", chest: '50"', length: '30"' },
      ],
      seoTitle: seoTitle || `${name} | HINC`,
    });

    setName("");
    setDescription("");
    setSalePrice("");
    setSeoTitle("");
    setNewImages(INITIAL_IMAGES);
    setShowForm(false);
  };

  const liveEditing = editing
    ? products.find((p) => p.id === editing.id) ?? editing
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl text-white sm:text-5xl">PRODUCTS</h1>
          <p className="text-xs text-[#8A8A93]">
            {filtered.length} of {products.length} catalog items shown
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex min-h-[44px] items-center gap-2 bg-[#7B1FFF] px-5 text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#B65CFF]"
        >
          <Plus className="h-4 w-4" /> New Product
        </button>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8A93]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, slug, category..."
            className="h-11 w-full border border-white/15 bg-[#0A0A0B] pl-9 pr-3 text-base text-white placeholder:text-[#8A8A93] sm:h-10 sm:text-xs"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {["All", "Hoodies", "Tees", "Cargos", "Outerwear", "Sneakers"].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`shrink-0 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.14em] ${
                catFilter === c
                  ? "bg-[#7B1FFF] text-white"
                  : "border border-white/15 text-[#8A8A93] hover:text-white"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Create Product Card with Multi-Photo Uploader */}
      {showForm && (
        <div className="space-y-4 border border-black/10 bg-[#F6F4F8] p-4 text-[#0A0A0B] sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">CREATE PRODUCT</h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="flex h-9 w-9 items-center justify-center border border-black/15"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Product name"
              className="h-11 border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Product["category"])}
              className="h-11 border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
            >
              {["Hoodies", "Tees", "Cargos", "Outerwear", "Sneakers", "Accessories"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              value={sizes}
              onChange={(e) => setSizes(e.target.value)}
              placeholder="S:10, M:12, L:8"
              className="h-11 border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
            />
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Price (₹)"
              className="h-11 border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
            />
            <input
              type="number"
              value={salePrice}
              onChange={(e) => setSalePrice(e.target.value)}
              placeholder="Sale price (₹ optional)"
              className="h-11 border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
            />
            <input
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder="SEO title (optional)"
              className="h-11 border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
            />
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Product description, fabric weight, fit..."
              className="border border-black/15 bg-white p-3 text-base md:col-span-3 sm:text-sm"
            />
          </div>

          <ProductMediaUploader
            images={newImages}
            productName={name.trim() || "New Product"}
            onChange={setNewImages}
            onError={showToast}
          />

          <div className="grid grid-cols-2 gap-3 pt-1 sm:flex">
            <button
              type="button"
              onClick={() => handleCreate("published")}
              className="h-11 bg-[#7B1FFF] px-6 text-xs font-bold uppercase tracking-[0.16em] text-white"
            >
              Publish
            </button>
            <button
              type="button"
              onClick={() => handleCreate("draft")}
              className="h-11 border border-[#0A0A0B] bg-white px-6 text-xs font-bold uppercase tracking-[0.16em]"
            >
              Save Draft
            </button>
          </div>
        </div>
      )}

      {/* Mobile Touch-Friendly Card List */}
      <div className="space-y-3 md:hidden">
        {filtered.map((p) => {
          const stock = getTotalStock(p);
          return (
            <div
              key={p.id}
              className="border border-black/10 bg-[#F6F4F8] p-3.5 text-[#0A0A0B]"
            >
              <div className="flex gap-3">
                <img
                  src={p.images[0]?.url}
                  alt={p.name}
                  className="h-24 w-20 shrink-0 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{p.name}</p>
                      <p className="text-[10px] uppercase tracking-[0.12em] text-[#8A8A93]">
                        {p.category} · {p.images.length} photos
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateProduct(p.id, {
                          status: p.status === "published" ? "draft" : "published",
                        })
                      }
                      className={`shrink-0 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] ${
                        p.status === "published"
                          ? "bg-[#7B1FFF] text-white"
                          : "bg-black/10 text-[#0A0A0B]"
                      }`}
                    >
                      {p.status}
                    </button>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-sm font-bold">{formatINR(p.pricePaise)}</span>
                    {p.salePricePaise && (
                      <span className="text-xs font-semibold text-[#7B1FFF]">
                        Sale {formatINR(p.salePricePaise)}
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-1 text-xs font-bold ${
                      stock === 0 ? "text-red-600" : stock <= 10 ? "text-amber-700" : "text-emerald-700"
                    }`}
                  >
                    {stock} units across {p.variants.length} variants
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2 border-t border-black/10 pt-3">
                <button
                  type="button"
                  onClick={() => setEditing(p)}
                  className="flex min-h-[40px] items-center justify-center gap-1 bg-[#7B1FFF] text-[10px] font-bold uppercase text-white"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => duplicateProduct(p.id)}
                  className="flex min-h-[40px] items-center justify-center border border-black/20 bg-white text-[10px] font-bold uppercase"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <Link
                  href={`/product/${p.slug}`}
                  className="flex min-h-[40px] items-center justify-center border border-black/20 bg-white text-[10px] font-bold uppercase"
                >
                  <Eye className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => deleteProduct(p.id)}
                  className="flex min-h-[40px] items-center justify-center border border-red-200 bg-white text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Full Table */}
      <div className="hidden overflow-x-auto border border-black/10 bg-[#F6F4F8] text-[#0A0A0B] md:block">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-black/10 bg-[#EBE7F0] text-[11px] font-bold uppercase tracking-[0.12em]">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {filtered.map((p) => {
              const stock = getTotalStock(p);
              return (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.images[0]?.url} alt={p.name} className="h-11 w-10 object-cover" />
                      <div>
                        <p className="font-bold">{p.name}</p>
                        <p className="text-[11px] text-[#8A8A93]">
                          /{p.slug} · {p.images.length} photos · {p.variants.length} variants
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs uppercase">{p.category}</td>
                  <td className="px-4 py-3 font-semibold">
                    {formatINR(p.pricePaise)}
                    {p.salePricePaise && (
                      <span className="ml-2 text-xs text-[#7B1FFF]">
                        Sale {formatINR(p.salePricePaise)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-bold ${
                        stock === 0 ? "text-red-600" : stock <= 10 ? "text-amber-700" : "text-emerald-700"
                      }`}
                    >
                      {stock} units
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() =>
                        updateProduct(p.id, {
                          status: p.status === "published" ? "draft" : "published",
                        })
                      }
                      className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
                        p.status === "published" ? "bg-[#7B1FFF] text-white" : "bg-black/10 text-[#0A0A0B]"
                      }`}
                    >
                      {p.status}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing(p)}
                        className="p-1.5 text-[#0A0A0B]/70 hover:text-[#7B1FFF]"
                        title="Edit product, photos & stock"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateProduct(p.id)}
                        className="p-1.5 text-[#0A0A0B]/70 hover:text-[#7B1FFF]"
                        title="Duplicate as draft"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <Link
                        href={`/product/${p.slug}`}
                        className="p-1.5 text-[#0A0A0B]/70 hover:text-[#7B1FFF]"
                        title="View on store"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="p-1.5 text-[#0A0A0B]/60 hover:text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Edit Product, Photos & Per-Size Stock Modal */}
      {liveEditing && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setEditing(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-black/15 bg-[#F6F4F8] p-4 text-[#0A0A0B] sm:p-6"
          >
            <div className="sticky top-0 z-10 -mx-4 -mt-4 flex items-center justify-between border-b border-black/10 bg-[#F6F4F8] px-4 py-3 sm:-mx-6 sm:-mt-6 sm:px-6 sm:py-4">
              <h2 className="font-display text-2xl">EDIT: {liveEditing.name}</h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="flex h-9 w-9 items-center justify-center border border-black/15 bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-5">
              {/* Full Multi-Photo Editor */}
              <ProductMediaUploader
                images={liveEditing.images}
                productName={liveEditing.name}
                onChange={(next) => updateProduct(liveEditing.id, { images: next })}
                onError={showToast}
              />

              <div className="grid gap-3 border-t border-black/10 pt-4 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] font-bold uppercase text-[#8A8A93]">Name</label>
                  <input
                    value={liveEditing.name}
                    onChange={(e) => updateProduct(liveEditing.id, { name: e.target.value })}
                    className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-[#8A8A93]">Badge</label>
                  <select
                    value={liveEditing.badge ?? ""}
                    onChange={(e) =>
                      updateProduct(liveEditing.id, {
                        badge: e.target.value as Product["badge"],
                      })
                    }
                    className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
                  >
                    <option value="">None</option>
                    <option value="NEW">NEW</option>
                    <option value="LIMITED">LIMITED</option>
                    <option value="LOW STOCK">LOW STOCK</option>
                    <option value="SOLD OUT">SOLD OUT</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-[#8A8A93]">Price (₹)</label>
                  <input
                    type="number"
                    value={Math.round(liveEditing.pricePaise / 100)}
                    onChange={(e) =>
                      updateProduct(liveEditing.id, {
                        pricePaise: Math.max(0, Math.round(Number(e.target.value) * 100)),
                      })
                    }
                    className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-[#8A8A93]">
                    Sale Price (₹, 0 = none)
                  </label>
                  <input
                    type="number"
                    value={liveEditing.salePricePaise ? Math.round(liveEditing.salePricePaise / 100) : 0}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      updateProduct(liveEditing.id, {
                        salePricePaise: v > 0 ? Math.round(v * 100) : null,
                      });
                    }}
                    className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[11px] font-bold uppercase text-[#8A8A93]">Description</label>
                  <textarea
                    rows={3}
                    value={liveEditing.description}
                    onChange={(e) =>
                      updateProduct(liveEditing.id, { description: e.target.value })
                    }
                    className="mt-1 w-full border border-black/15 bg-white p-3 text-base sm:text-sm"
                  />
                </div>
              </div>

              <div className="border-t border-black/10 pt-4">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#7B1FFF]">
                  Stock Per Variant
                </p>
                <div className="mt-3 divide-y divide-black/10">
                  {liveEditing.variants.map((v) => (
                    <div key={v.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                      <div className="min-w-0">
                        <span className="font-bold">{v.size}</span> · {v.colour}
                        <p className="font-mono text-[10px] text-[#8A8A93]">{v.sku}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => restockVariant(liveEditing.id, v.id, -1)}
                          className="flex h-9 w-9 items-center justify-center border border-black/20 bg-white hover:bg-black hover:text-white"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold">{v.stock}</span>
                        <button
                          type="button"
                          onClick={() => restockVariant(liveEditing.id, v.id, 1)}
                          className="flex h-9 w-9 items-center justify-center border border-black/20 bg-white hover:bg-[#7B1FFF] hover:text-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => restockVariant(liveEditing.id, v.id, 10)}
                          className="h-9 bg-[#7B1FFF] px-2.5 text-[10px] font-bold text-white"
                        >
                          +10
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-12 w-full bg-[#0A0A0B] text-xs font-bold uppercase tracking-[0.16em] text-white"
              >
                Done Editing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
