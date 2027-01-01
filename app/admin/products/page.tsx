"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Download,
  Eye,
  Link2,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import type { Product, ProductImage, ProductVariant } from "@/lib/types";
import { ProductMediaUploader } from "@/components/admin/ProductMediaUploader";
import { VariantBuilder } from "@/components/admin/VariantBuilder";
import { formatINR, getTotalStock } from "@/lib/utils";

type CategoryType = Product["category"];

const CATEGORY_TEMPLATES: Record<
  CategoryType,
  {
    sizes: string[];
    defaultPrice: string;
    fabricCare: string;
    descPrompt: string;
    presetImage: string;
    sizeChart: Product["sizeChart"];
  }
> = {
  Hoodies: {
    sizes: ["S", "M", "L", "XL"],
    defaultPrice: "4499",
    fabricCare: "480 GSM brushed cotton fleece · Cold wash inside out",
    descPrompt: "Heavyweight boxy oversized hoodie with dropped shoulders and custom HINC detailing.",
    presetImage: "/images/product-heavy-hoodie.jpg",
    sizeChart: [
      { size: "S", chest: '44"', length: '27"' },
      { size: "M", chest: '46"', length: '28"' },
      { size: "L", chest: '48"', length: '29"' },
      { size: "XL", chest: '50"', length: '30"' },
    ],
  },
  Tees: {
    sizes: ["S", "M", "L", "XL"],
    defaultPrice: "1899",
    fabricCare: "280 GSM combed cotton jersey · Pigment washed · Cold wash",
    descPrompt: "Heavyweight oversized streetwear tee engineered for crisp boxy drape.",
    presetImage: "/images/product-oversized-tee.jpg",
    sizeChart: [
      { size: "S", chest: '42"', length: '27.5"' },
      { size: "M", chest: '44"', length: '28.5"' },
      { size: "L", chest: '46"', length: '29.5"' },
      { size: "XL", chest: '48"', length: '30.5"' },
    ],
  },
  Cargos: {
    sizes: ["28", "30", "32", "34"],
    defaultPrice: "3899",
    fabricCare: "Heavyweight ripstop cotton twill · Gentle cold wash",
    descPrompt: "Articulated multi-pocket utility cargo trousers with adjustable hem toggles.",
    presetImage: "/images/product-cargo-pants.jpg",
    sizeChart: [
      { size: "28", waist: '28"', length: '40"' },
      { size: "30", waist: '30"', length: '41"' },
      { size: "32", waist: '32"', length: '42"' },
      { size: "34", waist: '34"', length: '42.5"' },
    ],
  },
  Outerwear: {
    sizes: ["S", "M", "L", "XL"],
    defaultPrice: "5999",
    fabricCare: "Heavyweight twill shell · Spot clean or dry clean",
    descPrompt: "Structured streetwear outerwear finished with tonal hardware and satin lining.",
    presetImage: "/images/product-bomber-jacket.jpg",
    sizeChart: [
      { size: "S", chest: '44"', length: '25.5"' },
      { size: "M", chest: '46"', length: '26.5"' },
      { size: "L", chest: '48"', length: '27.5"' },
      { size: "XL", chest: '50"', length: '28.5"' },
    ],
  },
  Sneakers: {
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10"],
    defaultPrice: "5499",
    fabricCare: "Suede & mesh upper · Wipe clean with damp soft cloth",
    descPrompt: "Sculpted low-profile streetwear sneaker with cushioned dual-density sole.",
    presetImage: "/images/product-runner-sneaker.jpg",
    sizeChart: [
      { size: "UK 7", uk: "7", cm: "26.0" },
      { size: "UK 8", uk: "8", cm: "26.8" },
      { size: "UK 9", uk: "9", cm: "27.5" },
      { size: "UK 10", uk: "10", cm: "28.3" },
    ],
  },
  Accessories: {
    sizes: ["FREE"],
    defaultPrice: "1299",
    fabricCare: "Heavyweight cotton canvas / brushed finish · Hand wash cold",
    descPrompt: "Limited-batch streetwear accessory designed to finish every drop fit.",
    presetImage: "/images/editorial-studio.jpg",
    sizeChart: [{ size: "FREE", length: "Adjustable" }],
  },
};

function buildInitialVariants(cat: CategoryType): ProductVariant[] {
  const now = Date.now();
  return CATEGORY_TEMPLATES[cat].sizes.map((sz, i) => ({
    id: `v-${now}-${i}`,
    size: sz,
    colour: "Obsidian",
    colourHex: "#0A0A0B",
    sku: `HINC-${cat.slice(0, 2).toUpperCase()}-OB-${sz.replace(/\s+/g, "")}-${String(now).slice(-3)}`,
    stock: 10,
  }));
}

export default function AdminProductsPage() {
  const {
    products,
    collections,
    addProduct,
    updateProduct,
    duplicateProduct,
    deleteProduct,
    showToast,
  } = useStore();

  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft" | "low">("all");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  // Create Studio state
  const [name, setName] = useState("");
  const [category, setCategory] = useState<CategoryType>("Hoodies");
  const [collectionId, setCollectionId] = useState(collections[0]?.id ?? "col-drop-01");
  const [price, setPrice] = useState(CATEGORY_TEMPLATES.Hoodies.defaultPrice);
  const [salePrice, setSalePrice] = useState("");
  const [badge, setBadge] = useState<Product["badge"]>("NEW");
  const [isFeatured, setIsFeatured] = useState(true);
  const [description, setDescription] = useState("");
  const [fabricCare, setFabricCare] = useState(CATEGORY_TEMPLATES.Hoodies.fabricCare);
  const [seoTitle, setSeoTitle] = useState("");
  const [newImages, setNewImages] = useState<ProductImage[]>([
    { id: "init-1", url: CATEGORY_TEMPLATES.Hoodies.presetImage, alt: "Product preview" },
  ]);
  const [newVariants, setNewVariants] = useState<ProductVariant[]>(() =>
    buildInitialVariants("Hoodies")
  );

  const applyTemplate = (cat: CategoryType) => {
    const tpl = CATEGORY_TEMPLATES[cat];
    setCategory(cat);
    setPrice(tpl.defaultPrice);
    setFabricCare(tpl.fabricCare);
    if (!description.trim()) setDescription(tpl.descPrompt);
    setNewVariants(buildInitialVariants(cat));
    if (
      newImages.length === 0 ||
      (newImages.length === 1 && newImages[0].id === "init-1")
    ) {
      setNewImages([{ id: "init-1", url: tpl.presetImage, alt: `${cat} preview` }]);
    }
    showToast(`${cat} template applied`);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== "All" && p.category !== catFilter) return false;
      if (statusFilter === "published" && p.status !== "published") return false;
      if (statusFilter === "draft" && p.status !== "draft") return false;
      if (statusFilter === "low" && getTotalStock(p) > 10) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, query, catFilter, statusFilter]);

  const numericPrice = Number(price) || 0;
  const numericSale = Number(salePrice) || 0;
  const discountPct =
    numericSale > 0 && numericSale < numericPrice
      ? Math.round(((numericPrice - numericSale) / numericPrice) * 100)
      : 0;

  const previewStock = newVariants.reduce((sum, v) => sum + (v.stock || 0), 0);

  const resetCreateForm = () => {
    setName("");
    setDescription("");
    setSalePrice("");
    setSeoTitle("");
    setBadge("NEW");
    setIsFeatured(true);
    setCategory("Hoodies");
    setPrice(CATEGORY_TEMPLATES.Hoodies.defaultPrice);
    setFabricCare(CATEGORY_TEMPLATES.Hoodies.fabricCare);
    setNewImages([
      { id: "init-1", url: CATEGORY_TEMPLATES.Hoodies.presetImage, alt: "Product preview" },
    ]);
    setNewVariants(buildInitialVariants("Hoodies"));
  };

  const handleCreate = (status: "published" | "draft") => {
    if (!name.trim()) {
      showToast("Enter a product name first.");
      return;
    }
    if (numericPrice <= 0) {
      showToast("Enter a valid price above ₹0.");
      return;
    }
    if (newVariants.length === 0) {
      showToast("Add at least one size variant.");
      return;
    }
    const chosenCol = collections.find((c) => c.id === collectionId) ?? collections[0];
    const tpl = CATEGORY_TEMPLATES[category];

    addProduct({
      name: name.trim(),
      category,
      collectionId: chosenCol?.id ?? "col-drop-01",
      collectionLabel: chosenCol?.dropNumber
        ? `${chosenCol.dropNumber} · ${category.toUpperCase()}`
        : `DROP 01 · ${category.toUpperCase()}`,
      description: description.trim() || tpl.descPrompt,
      fabricCare: fabricCare.trim() || tpl.fabricCare,
      pricePaise: Math.round(numericPrice * 100),
      salePricePaise:
        numericSale > 0 && numericSale < numericPrice
          ? Math.round(numericSale * 100)
          : null,
      badge,
      isFeatured,
      status,
      images:
        newImages.length > 0
          ? newImages
          : [{ id: `i-${Date.now()}`, url: tpl.presetImage, alt: name.trim() }],
      variants: newVariants,
      sizeChart: tpl.sizeChart,
      seoTitle: seoTitle.trim() || `${name.trim()} | HINC`,
    });

    resetCreateForm();
    setShowForm(false);
  };

  const handleDelete = (p: Product) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    deleteProduct(p.id);
    if (editing?.id === p.id) setEditing(null);
  };

  const handleCopyProductLink = async (slug: string) => {
    const base =
      typeof window !== "undefined" && window.location.origin
        ? window.location.origin
        : "https://hincforareason.vercel.app";
    const url = `${base}/product/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      showToast("Store link copied — ready for Instagram or WhatsApp!");
      window.setTimeout(() => setCopiedSlug((c) => (c === slug ? null : c)), 2000);
    } catch {
      showToast(url);
    }
  };

  const handleExportCatalog = () => {
    const json = JSON.stringify(products, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hinc-catalog-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Catalog backup JSON downloaded");
  };

  const liveEditing = editing
    ? products.find((p) => p.id === editing.id) ?? editing
    : null;

  const summary = useMemo(
    () => ({
      total: products.length,
      published: products.filter((p) => p.status === "published").length,
      draft: products.filter((p) => p.status === "draft").length,
      low: products.filter((p) => getTotalStock(p) <= 10).length,
    }),
    [products]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl text-white sm:text-5xl">
            PRODUCT STUDIO
          </h1>
          <p className="text-xs text-[#8A8A93]">
            {filtered.length} of {products.length} items shown · Tap a template to add a product in seconds
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCatalog}
            className="inline-flex min-h-[44px] items-center gap-2 border border-white/20 bg-[#0A0A0B] px-4 text-xs font-bold uppercase tracking-[0.14em] text-white hover:border-[#7B1FFF]"
            title="Download catalog JSON backup"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export Backup</span>
          </button>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex min-h-[44px] items-center gap-2 bg-[#7B1FFF] px-5 text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#B65CFF]"
          >
            {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showForm ? "Close Studio" : "New Product"}
          </button>
        </div>
      </div>

      {/* Helpful Storage Clarity Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-[#7B1FFF]/35 bg-[#7B1FFF]/10 px-4 py-2.5 text-xs text-[#F6F4F8]/90">
        <span>
          <strong>Free-tier note:</strong> Catalog edits save in this browser (0 MB Supabase usage). Click <strong>Export Backup</strong> anytime to share your updated catalog.
        </span>
      </div>

      {/* Quick Status Filter Pills */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { key: "all", label: "All Products", count: summary.total },
          { key: "published", label: "Live / Published", count: summary.published },
          { key: "draft", label: "Drafts", count: summary.draft },
          { key: "low", label: "Low Stock (≤10)", count: summary.low },
        ].map((tile) => {
          const active = statusFilter === tile.key;
          return (
            <button
              key={tile.key}
              type="button"
              onClick={() => setStatusFilter(tile.key as typeof statusFilter)}
              className={`border p-3 text-left transition-colors ${
                active
                  ? "border-[#7B1FFF] bg-[#7B1FFF] text-white"
                  : "border-white/10 bg-[#121216] text-[#F6F4F8] hover:border-white/30"
              }`}
            >
              <p className={`text-[10px] font-bold uppercase tracking-[0.14em] ${active ? "text-white/80" : "text-[#8A8A93]"}`}>
                {tile.label}
              </p>
              <p className="font-display mt-1 text-3xl leading-none">{tile.count}</p>
            </button>
          );
        })}
      </div>

      {/* Easy Create Product Studio with Templates + Variant Builder + Live Card Preview */}
      {showForm && (
        <div className="border border-black/10 bg-[#F6F4F8] p-4 text-[#0A0A0B] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-4">
            <div>
              <h2 className="font-display text-3xl">CREATE NEW PRODUCT</h2>
              <p className="text-xs text-[#8A8A93]">
                Pick a template, upload photos, adjust stock, and preview live before publishing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="flex h-9 w-9 items-center justify-center border border-black/15 bg-white"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* 1-Tap Category Templates */}
          <div className="mt-4">
            <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#7B1FFF]">
              <Sparkles className="h-3.5 w-3.5" /> Quick-Fill Template
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(CATEGORY_TEMPLATES) as CategoryType[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => applyTemplate(cat)}
                  className={`border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors ${
                    category === cat
                      ? "border-[#7B1FFF] bg-[#7B1FFF] text-white"
                      : "border-black/15 bg-white text-[#0A0A0B] hover:border-[#7B1FFF]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-6 xl:grid-cols-12">
            {/* Left: Guided Form */}
            <div className="space-y-5 xl:col-span-8">
              {/* Basics */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]">
                    Product Name *
                  </label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Heavyweight Acid Wash Hoodie"
                    className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base focus:border-[#7B1FFF] focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]">
                    Collection / Drop
                  </label>
                  <select
                    value={collectionId}
                    onChange={(e) => setCollectionId(e.target.value)}
                    className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-sm focus:border-[#7B1FFF] focus:outline-none"
                  >
                    {collections.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.dropNumber || c.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]">
                    Highlight Badge
                  </label>
                  <select
                    value={badge ?? ""}
                    onChange={(e) => setBadge((e.target.value || undefined) as Product["badge"])}
                    className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-sm focus:border-[#7B1FFF] focus:outline-none"
                  >
                    <option value="">None</option>
                    <option value="NEW">NEW</option>
                    <option value="LIMITED">LIMITED</option>
                    <option value="LOW STOCK">LOW STOCK</option>
                    <option value="SOLD OUT">SOLD OUT</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="3999"
                    className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base focus:border-[#7B1FFF] focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]">
                    <span>Sale Price (₹ optional)</span>
                    {discountPct > 0 && (
                      <span className="text-[#7B1FFF]">{discountPct}% OFF</span>
                    )}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={salePrice}
                    onChange={(e) => setSalePrice(e.target.value)}
                    placeholder="Leave empty for no sale"
                    className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base focus:border-[#7B1FFF] focus:outline-none sm:text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe fit, GSM weight, print feel, styling..."
                    className="mt-1 w-full border border-black/15 bg-white p-3 text-base focus:border-[#7B1FFF] focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]">
                    Fabric &amp; Wash Care
                  </label>
                  <input
                    value={fabricCare}
                    onChange={(e) => setFabricCare(e.target.value)}
                    className="mt-1 h-10 w-full border border-black/15 bg-white px-3 text-xs focus:border-[#7B1FFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]">
                    SEO Title (optional)
                  </label>
                  <input
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder="Shown on Google & WhatsApp previews"
                    className="mt-1 h-10 w-full border border-black/15 bg-white px-3 text-xs focus:border-[#7B1FFF] focus:outline-none"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[#7B1FFF]"
                  />
                  Feature on Home page (New Arrivals / Drop showcase)
                </label>
              </div>

              {/* Multi-Photo Uploader */}
              <ProductMediaUploader
                images={newImages}
                productName={name.trim() || "New Product"}
                onChange={setNewImages}
                onError={showToast}
              />

              {/* Visual Zero-Typing Variant Builder */}
              <VariantBuilder
                variants={newVariants}
                productName={name.trim() || category}
                onChange={setNewVariants}
              />

              {/* Actions */}
              <div className="grid grid-cols-2 gap-3 pt-1 sm:flex">
                <button
                  type="button"
                  onClick={() => handleCreate("published")}
                  className="h-12 bg-[#7B1FFF] px-8 text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#3A0CA3]"
                >
                  Publish Live
                </button>
                <button
                  type="button"
                  onClick={() => handleCreate("draft")}
                  className="h-12 border border-[#0A0A0B] bg-white px-6 text-xs font-bold uppercase tracking-[0.16em] hover:bg-black hover:text-white"
                >
                  Save Draft
                </button>
              </div>
            </div>

            {/* Right: Live Storefront Card Preview */}
            <aside className="xl:col-span-4">
              <div className="sticky top-6 border border-white/10 bg-[#0A0A0B] p-5 text-[#F6F4F8]">
                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B65CFF]">
                  Live Store Preview
                </p>
                <div className="relative aspect-[4/5] w-full overflow-hidden border border-white/10 bg-[#121216]">
                  <img
                    src={newImages[0]?.url || CATEGORY_TEMPLATES[category].presetImage}
                    alt={name || "Preview"}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
                    {previewStock === 0 ? (
                      <span className="bg-[#0A0A0B]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]">
                        SOLD OUT
                      </span>
                    ) : badge ? (
                      <span className="bg-[#7B1FFF] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                        {badge}
                      </span>
                    ) : null}
                    {discountPct > 0 && (
                      <span className="bg-[#F6F4F8] px-2 py-1 text-[10px] font-extrabold text-[#0A0A0B]">
                        -{discountPct}%
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-semibold">
                    {name.trim() || "Your Product Name"}
                  </p>
                  <div className="flex shrink-0 items-baseline gap-1.5">
                    {discountPct > 0 && (
                      <span className="text-xs text-[#8A8A93] line-through">
                        ₹{numericPrice.toLocaleString("en-IN")}
                      </span>
                    )}
                    <span className="text-sm font-bold">
                      ₹{(discountPct > 0 ? numericSale : numericPrice).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em] text-[#8A8A93]">
                  {category} · {previewStock} units · {newImages.length} photos
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {Array.from(new Set(newVariants.map((v) => v.size))).map((sz) => (
                    <span
                      key={sz}
                      className="border border-white/20 px-2 py-0.5 text-[10px] font-bold uppercase text-white/80"
                    >
                      {sz}
                    </span>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      )}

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
          {["All", "Hoodies", "Tees", "Cargos", "Outerwear", "Sneakers", "Accessories"].map((c) => (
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

      {/* Empty Filter State */}
      {filtered.length === 0 && (
        <div className="border border-white/10 bg-[#121216] py-12 text-center">
          <p className="font-display text-2xl text-white/50">NO MATCHING PRODUCTS</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCatFilter("All");
              setStatusFilter("all");
            }}
            className="mt-4 bg-[#7B1FFF] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white"
          >
            Reset Filters
          </button>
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
                      stock === 0
                        ? "text-red-600"
                        : stock <= 10
                        ? "text-amber-700"
                        : "text-emerald-700"
                    }`}
                  >
                    {stock} units across {p.variants.length} variants
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-5 gap-1.5 border-t border-black/10 pt-3">
                <button
                  type="button"
                  onClick={() => setEditing(p)}
                  className="col-span-2 flex min-h-[40px] items-center justify-center gap-1 bg-[#7B1FFF] text-[10px] font-bold uppercase text-white"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyProductLink(p.slug)}
                  aria-label="Copy store link"
                  className="flex min-h-[40px] items-center justify-center border border-black/20 bg-white"
                >
                  {copiedSlug === p.slug ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Link2 className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => duplicateProduct(p.id)}
                  aria-label="Duplicate product"
                  className="flex min-h-[40px] items-center justify-center border border-black/20 bg-white"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p)}
                  aria-label="Delete product"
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
      {filtered.length > 0 && (
        <div className="hidden overflow-x-auto border border-black/10 bg-[#F6F4F8] text-[#0A0A0B] md:block">
          <table className="w-full min-w-[780px] text-left text-sm">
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
                        <img
                          src={p.images[0]?.url}
                          alt={p.name}
                          className="h-11 w-10 object-cover"
                        />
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
                          stock === 0
                            ? "text-red-600"
                            : stock <= 10
                            ? "text-amber-700"
                            : "text-emerald-700"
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
                          p.status === "published"
                            ? "bg-[#7B1FFF] text-white"
                            : "bg-black/10 text-[#0A0A0B]"
                        }`}
                      >
                        {p.status}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void handleCopyProductLink(p.slug)}
                          className="p-1.5 text-[#0A0A0B]/70 hover:text-[#7B1FFF]"
                          title="Copy Instagram/WhatsApp product link"
                        >
                          {copiedSlug === p.slug ? (
                            <Check className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <Link2 className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing(p)}
                          className="p-1.5 text-[#0A0A0B]/70 hover:text-[#7B1FFF]"
                          title="Edit product, photos & variants"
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
                          onClick={() => handleDelete(p)}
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
      )}

      {/* Full Edit Modal (Photos + Details + Dynamic Variant Builder) */}
      {liveEditing && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setEditing(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto border border-black/15 bg-[#F6F4F8] p-4 text-[#0A0A0B] sm:p-6"
          >
            <div className="sticky top-0 z-10 -mx-4 -mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-black/10 bg-[#F6F4F8] px-4 py-3 sm:-mx-6 sm:-mt-6 sm:px-6 sm:py-4">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7B1FFF]">
                  Editing Product · Changes auto-save
                </p>
                <h2 className="font-display truncate text-2xl">{liveEditing.name}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyProductLink(liveEditing.slug)}
                  className="inline-flex h-9 items-center gap-1.5 border border-black/20 bg-white px-3 text-[10px] font-bold uppercase tracking-[0.12em] hover:border-[#7B1FFF]"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  Copy Link
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="flex h-9 w-9 items-center justify-center border border-black/15 bg-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              <ProductMediaUploader
                images={liveEditing.images}
                productName={liveEditing.name}
                onChange={(next) => updateProduct(liveEditing.id, { images: next })}
                onError={showToast}
              />

              <div className="grid gap-3 border-t border-black/10 pt-4 sm:grid-cols-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-[#8A8A93]">Name</label>
                  <input
                    value={liveEditing.name}
                    onChange={(e) => updateProduct(liveEditing.id, { name: e.target.value })}
                    className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-[#8A8A93]">Category</label>
                  <select
                    value={liveEditing.category}
                    onChange={(e) =>
                      updateProduct(liveEditing.id, {
                        category: e.target.value as CategoryType,
                      })
                    }
                    className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
                  >
                    {(Object.keys(CATEGORY_TEMPLATES) as CategoryType[]).map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-[#8A8A93]">Collection</label>
                  <select
                    value={liveEditing.collectionId}
                    onChange={(e) => {
                      const col = collections.find((c) => c.id === e.target.value);
                      updateProduct(liveEditing.id, {
                        collectionId: e.target.value,
                        collectionLabel: col?.dropNumber
                          ? `${col.dropNumber} · ${liveEditing.category.toUpperCase()}`
                          : liveEditing.collectionLabel,
                      });
                    }}
                    className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
                  >
                    {collections.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-[#8A8A93]">Badge</label>
                  <select
                    value={liveEditing.badge ?? ""}
                    onChange={(e) =>
                      updateProduct(liveEditing.id, {
                        badge: (e.target.value || undefined) as Product["badge"],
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
                  <label className="text-[10px] font-bold uppercase text-[#8A8A93]">Price (₹)</label>
                  <input
                    type="number"
                    min={0}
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
                  <label className="text-[10px] font-bold uppercase text-[#8A8A93]">
                    Sale Price (₹, 0 = none)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={
                      liveEditing.salePricePaise
                        ? Math.round(liveEditing.salePricePaise / 100)
                        : 0
                    }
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
                  <label className="text-[10px] font-bold uppercase text-[#8A8A93]">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={liveEditing.description}
                    onChange={(e) =>
                      updateProduct(liveEditing.id, { description: e.target.value })
                    }
                    className="mt-1 w-full border border-black/15 bg-white p-3 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-[#8A8A93]">
                    Fabric &amp; Wash Care
                  </label>
                  <input
                    value={liveEditing.fabricCare}
                    onChange={(e) =>
                      updateProduct(liveEditing.id, { fabricCare: e.target.value })
                    }
                    className="mt-1 h-10 w-full border border-black/15 bg-white px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-[#8A8A93]">
                    SEO Title
                  </label>
                  <input
                    value={liveEditing.seoTitle ?? ""}
                    onChange={(e) =>
                      updateProduct(liveEditing.id, { seoTitle: e.target.value })
                    }
                    className="mt-1 h-10 w-full border border-black/15 bg-white px-3 text-xs"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={liveEditing.isFeatured}
                      onChange={(e) =>
                        updateProduct(liveEditing.id, { isFeatured: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#7B1FFF]"
                    />
                    Featured on Home page
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateProduct(liveEditing.id, {
                        status: liveEditing.status === "published" ? "draft" : "published",
                      })
                    }
                    className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
                      liveEditing.status === "published"
                        ? "bg-[#7B1FFF] text-white"
                        : "border border-black/20 bg-white text-[#0A0A0B]"
                    }`}
                  >
                    Status: {liveEditing.status}
                  </button>
                </div>
              </div>

              {/* Dynamic Variant Builder inside Edit Modal too! */}
              <VariantBuilder
                variants={liveEditing.variants}
                productName={liveEditing.name}
                onChange={(next) => updateProduct(liveEditing.id, { variants: next })}
              />

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="h-12 flex-1 bg-[#0A0A0B] text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#7B1FFF]"
                >
                  Done Editing
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(liveEditing)}
                  className="h-12 border border-red-300 bg-white px-5 text-xs font-bold uppercase tracking-[0.14em] text-red-600 hover:bg-red-600 hover:text-white"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
