"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, CheckCircle2, Plus, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { ORDER_STATUS_META, type ProductImage } from "@/lib/types";
import { ProductMediaUploader } from "@/components/admin/ProductMediaUploader";
import { formatShortDate, getTotalStock } from "@/lib/utils";

const DEFAULT_QUICK_IMAGES: ProductImage[] = [
  { id: "preset-default", url: "/images/product-heavy-hoodie.jpg", alt: "HINC studio preview" },
];

export default function AdminDashboardPage() {
  const {
    products,
    orders,
    reviews,
    auditLogs,
    adminSession,
    supabaseReady,
    siteContent,
    addProduct,
    restockVariant,
    collections,
    showToast,
  } = useStore();

  const [name, setName] = useState("");
  const [priceRupees, setPriceRupees] = useState("");
  const [saleRupees, setSaleRupees] = useState("");
  const [category, setCategory] = useState<
    "Hoodies" | "Tees" | "Cargos" | "Outerwear" | "Sneakers" | "Accessories"
  >("Hoodies");
  const [sizesInput, setSizesInput] = useState("S:10, M:15, L:12, XL:8");
  const [images, setImages] = useState<ProductImage[]>(DEFAULT_QUICK_IMAGES);

  const metrics = useMemo(() => {
    const now = new Date();
    const newOrders = orders.filter((o) => o.status === "new").length;
    const toPack = orders.filter((o) => o.status === "payment_received").length;
    const totalThisMonth = orders.filter((o) => {
      const dt = new Date(o.createdAt);
      return (
        !Number.isNaN(dt.getTime()) &&
        dt.getMonth() === now.getMonth() &&
        dt.getFullYear() === now.getFullYear()
      );
    }).length;
    const lowStock = products.filter((p) => getTotalStock(p) <= 12).length;
    return { newOrders, toPack, totalThisMonth, lowStock };
  }, [orders, products]);

  const revenueSeries = useMemo(() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const totals = new Map<string, number>();
    for (const d of days) totals.set(d, 0);
    orders
      .filter((o) => o.status !== "cancelled" && o.status !== "new")
      .forEach((o) => {
        const dt = new Date(o.createdAt);
        if (!Number.isNaN(dt.getTime())) {
          const label = days[dt.getDay()];
          totals.set(label, (totals.get(label) ?? 0) + Math.round(o.totalPaise / 100));
        }
      });
    return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({
      day,
      rev: totals.get(day) ?? 0,
    }));
  }, [orders]);
  const categoryStock = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p) => {
      map.set(p.category, (map.get(p.category) ?? 0) + getTotalStock(p));
    });
    return Array.from(map.entries()).map(([cat, units]) => ({ cat, units }));
  }, [products]);

  const lowStockVariants = useMemo(() => {
    const rows: Array<{
      productId: string;
      productName: string;
      variantId: string;
      size: string;
      colour: string;
      stock: number;
    }> = [];
    for (const p of products) {
      for (const v of p.variants) {
        if (v.stock <= 3) {
          rows.push({
            productId: p.id,
            productName: p.name,
            variantId: v.id,
            size: v.size,
            colour: v.colour,
            stock: v.stock,
          });
        }
      }
    }
    return rows.slice(0, 6);
  }, [products]);

  const handleQuickCreate = (status: "published" | "draft") => {
    if (!name.trim() || !priceRupees) {
      showToast("Enter product name and price.");
      return;
    }
    const parsedPrice = Math.round(Number(priceRupees) * 100);
    const parsedSale = saleRupees ? Math.round(Number(saleRupees) * 100) : null;
    if (parsedPrice <= 0) {
      showToast("Price must be greater than ₹0.");
      return;
    }

    const variants = sizesInput
      .split(",")
      .map((token) => token.trim())
      .filter(Boolean)
      .map((token, idx) => {
        const [sz, qty] = token.split(":").map((s) => s.trim());
        return {
          id: `var-${Date.now()}-${idx}`,
          size: sz || "M",
          colour: "Obsidian",
          colourHex: "#0A0A0B",
          sku: `HINC-${name.slice(0, 2).toUpperCase()}-${sz || idx}-${Date.now().toString().slice(-3)}`,
          stock: Math.max(0, Number(qty) || 0),
        };
      });

    addProduct({
      name: name.trim(),
      category,
      collectionId: collections[0]?.id ?? "col-drop-01",
      collectionLabel: `DROP 01 · ${category.toUpperCase()}`,
      description:
        "Fresh addition to HINC Drop 01. Built in heavyweight finish with signature Ink & Violet detailing.",
      fabricCare: "100% heavy cotton · Cold wash inside out",
      pricePaise: parsedPrice,
      salePricePaise: parsedSale,
      badge: "NEW",
      isFeatured: true,
      status,
      images:
        images.length > 0
          ? images
          : [{ id: `img-${Date.now()}`, url: "/images/product-heavy-hoodie.jpg", alt: name.trim() }],
      variants:
        variants.length > 0
          ? variants
          : [{ id: `v-${Date.now()}`, size: "M", colour: "Obsidian", colourHex: "#0A0A0B", sku: `HINC-${Date.now()}`, stock: 10 }],
      sizeChart: [
        { size: "S", chest: '44"', length: '27"' },
        { size: "M", chest: '46"', length: '28"' },
        { size: "L", chest: '48"', length: '29"' },
        { size: "XL", chest: '50"', length: '30"' },
      ],
    });

    setName("");
    setPriceRupees("");
    setSaleRupees("");
    setImages(DEFAULT_QUICK_IMAGES);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#B65CFF]">
            Signed in as {adminSession?.role?.toUpperCase()}
          </p>
          <h1 className="font-display text-4xl text-[#F6F4F8] sm:text-5xl">
            DASHBOARD
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="border border-white/20 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white hover:border-[#7B1FFF]"
          >
            Manage Catalog
          </Link>
          <Link
            href="/shop"
            className="bg-[#7B1FFF] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white hover:bg-[#B65CFF]"
          >
            Live Store →
          </Link>
        </div>
      </div>

      {/* 4 Paper KPI Cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          { label: "New orders", value: String(metrics.newOrders), href: "/admin/orders" },
          { label: "Orders to pack", value: String(metrics.toPack), href: "/admin/orders" },
          { label: "Total orders this month", value: String(metrics.totalThisMonth), href: "/admin/orders" },
          { label: "Low-stock items", value: String(metrics.lowStock), href: "/admin/products" },
        ].map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="border border-black/10 bg-[#F6F4F8] p-5 text-[#0A0A0B] transition-transform hover:-translate-y-0.5"
          >
            <p className="text-xs font-medium text-[#8A8A93]">{card.label}</p>
            <p className="font-display mt-3 text-4xl text-[#0A0A0B] sm:text-5xl">
              {card.value}
            </p>
          </Link>
        ))}
      </div>

      {/* Recent Orders + Quick Add Product */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-7">
          <div className="border border-black/10 bg-[#F6F4F8] p-6 text-[#0A0A0B]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-[#0A0A0B]">RECENT ORDERS</h2>
              <Link
                href="/admin/orders"
                className="text-xs font-bold uppercase tracking-[0.12em] text-[#7B1FFF] hover:underline"
              >
                Manage All
              </Link>
            </div>

            <div className="mt-4 divide-y divide-black/10">
              {orders.length === 0 ? (
                <p className="py-6 text-xs text-[#8A8A93]">
                  No orders yet. Once customers submit orders on WhatsApp checkout (with Supabase connected), they appear here live.
                </p>
              ) : (
                orders.slice(0, 5).map((ord) => (
                  <div
                    key={ord.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-[#0A0A0B]">
                        {ord.orderNumber}
                      </span>{" "}
                      · <span className="text-[#0A0A0B]/80">{ord.customerName}</span>
                    </div>
                    <span className="text-xs text-[#8A8A93]">
                      {ord.items[0]?.productName}
                      {ord.items.length > 1 ? ` +${ord.items.length - 1}` : ""}
                    </span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase ${ORDER_STATUS_META[ord.status].badgeClass}`}>
                      {ORDER_STATUS_META[ord.status].label}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 grid gap-6 border-t border-black/10 pt-5 md:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8A8A93]">
                  7-Day Revenue (₹)
                </p>
                <div className="mt-3 h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueSeries}>
                      <defs>
                        <linearGradient id="hincViolet" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#7B1FFF" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#7B1FFF" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#8A8A93" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: "#8A8A93" }} axisLine={false} tickLine={false} width={42} />
                      <Tooltip
                        formatter={(val) => [`₹${Number(val ?? 0).toLocaleString("en-IN")}`, "Revenue"]}
                        contentStyle={{ background: "#0A0A0B", border: "none", color: "#F6F4F8", fontSize: 11 }}
                      />
                      <Area type="monotone" dataKey="rev" stroke="#7B1FFF" strokeWidth={2.5} fill="url(#hincViolet)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8A8A93]">
                  Stock by Category
                </p>
                <div className="mt-3 h-44 w-full overflow-hidden">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryStock} margin={{ bottom: 6 }}>
                      <XAxis dataKey="cat" interval={0} tick={{ fontSize: 9, fill: "#8A8A93" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: "#8A8A93" }} axisLine={false} tickLine={false} width={28} />
                      <Tooltip
                        formatter={(val) => [`${val} units`, "Stock"]}
                        contentStyle={{ background: "#0A0A0B", border: "none", color: "#F6F4F8", fontSize: 11 }}
                      />
                      <Bar dataKey="units" fill="#0A0A0B" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {/* Low-Stock Action Queue */}
          <div className="border border-black/10 bg-[#F6F4F8] p-6 text-[#0A0A0B]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#7B1FFF]" />
              <h2 className="font-display text-2xl">LOW-STOCK RESTOCK QUEUE</h2>
            </div>
            {lowStockVariants.length === 0 ? (
              <p className="mt-3 text-xs text-[#8A8A93]">All variants are comfortably stocked.</p>
            ) : (
              <div className="mt-3 divide-y divide-black/10">
                {lowStockVariants.map((row) => (
                  <div
                    key={row.variantId}
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-bold">{row.productName}</span> · {row.colour} · Size{" "}
                      <span className="font-bold">{row.size}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-bold ${
                          row.stock === 0 ? "text-red-600" : "text-amber-700"
                        }`}
                      >
                        {row.stock === 0 ? "SOLD OUT" : `${row.stock} left`}
                      </span>
                      <button
                        type="button"
                        onClick={() => restockVariant(row.productId, row.variantId, 10)}
                        className="inline-flex items-center gap-1 bg-[#7B1FFF] px-2.5 py-1 text-[10px] font-bold uppercase text-white hover:bg-[#3A0CA3]"
                      >
                        <Plus className="h-3 w-3" /> 10
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Add Product + Audit Log */}
        <div className="space-y-6 xl:col-span-5">
          <div className="border border-black/10 bg-[#F6F4F8] p-6 text-[#0A0A0B]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl text-[#0A0A0B]">QUICK ADD</h2>
                <p className="mt-0.5 text-xs text-[#8A8A93]">
                  Add a drop piece fast — or open Full Studio for preview &amp; colours.
                </p>
              </div>
              <Link
                href="/admin/products"
                className="shrink-0 text-[10px] font-bold uppercase tracking-[0.12em] text-[#7B1FFF] hover:underline"
              >
                Full Studio →
              </Link>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="text-xs font-medium text-[#0A0A0B]/80">Product name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Heavy Hoodie V2"
                  className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base focus:border-[#7B1FFF] focus:outline-none sm:h-10 sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#0A0A0B]/80">Price (₹)</label>
                  <input
                    type="number"
                    min={1}
                    value={priceRupees}
                    onChange={(e) => setPriceRupees(e.target.value)}
                    placeholder="4499"
                    className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base focus:border-[#7B1FFF] focus:outline-none sm:h-10 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#0A0A0B]/80">Sale price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={saleRupees}
                    onChange={(e) => setSaleRupees(e.target.value)}
                    placeholder="Optional"
                    className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base focus:border-[#7B1FFF] focus:outline-none sm:h-10 sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#0A0A0B]/80">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as typeof category)}
                  className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base focus:border-[#7B1FFF] focus:outline-none sm:h-10 sm:text-sm"
                >
                  {["Hoodies", "Tees", "Cargos", "Outerwear", "Sneakers", "Accessories"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-medium text-[#0A0A0B]/80">Sizes &amp; stock</label>
                  <div className="flex gap-1">
                    {[
                      { label: "S–XL", val: "S:10, M:15, L:12, XL:8" },
                      { label: "28–34", val: "28:8, 30:10, 32:10, 34:6" },
                      { label: "UK 7–10", val: "UK 7:6, UK 8:8, UK 9:8, UK 10:5" },
                    ].map((pk) => (
                      <button
                        key={pk.label}
                        type="button"
                        onClick={() => setSizesInput(pk.val)}
                        className="border border-black/15 bg-white px-2 py-0.5 text-[9px] font-bold uppercase hover:border-[#7B1FFF] hover:text-[#7B1FFF]"
                      >
                        {pk.label}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  value={sizesInput}
                  onChange={(e) => setSizesInput(e.target.value)}
                  placeholder="S:10, M:15, L:12, XL:8"
                  className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base focus:border-[#7B1FFF] focus:outline-none sm:h-10 sm:text-sm"
                />
              </div>

              <ProductMediaUploader
                compact
                images={images}
                productName={name.trim() || "New Product"}
                onChange={setImages}
                onError={showToast}
              />

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleQuickCreate("published")}
                  className="h-11 bg-[#7B1FFF] text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#3A0CA3]"
                >
                  Publish
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickCreate("draft")}
                  className="h-11 border border-[#0A0A0B] bg-white text-xs font-bold uppercase tracking-[0.16em] text-[#0A0A0B] transition-colors hover:bg-[#0A0A0B] hover:text-white"
                >
                  Save Draft
                </button>
              </div>
            </div>
          </div>

          {adminSession?.role === "owner" && (
            <div className="border border-black/10 bg-[#F6F4F8] p-6 text-[#0A0A0B]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#7B1FFF]" />
                <h2 className="font-display text-2xl">SYSTEM STATUS</h2>
              </div>
              <div className="mt-3 space-y-2 text-xs">
                {[
                  { label: "Protected Admin Auth", ok: true, note: adminSession.mode === "supabase" ? "Supabase RLS" : "Signed HttpOnly" },
                  { label: "Phone Number Shielded", ok: true, note: "Routed via /api/whatsapp" },
                  { label: "Store Location Set", ok: Boolean(siteContent.googleMapsUrl), note: "Sector 7, Faridabad" },
                  { label: "Supabase Orders DB", ok: supabaseReady, note: supabaseReady ? "Connected" : "Add env keys to go live" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between border-b border-black/10 pb-2">
                    <span className="flex items-center gap-2 font-semibold">
                      <CheckCircle2 className={`h-3.5 w-3.5 ${item.ok ? "text-emerald-600" : "text-amber-600"}`} />
                      {item.label}
                    </span>
                    <span className={`text-[10px] font-bold uppercase ${item.ok ? "text-emerald-700" : "text-amber-700"}`}>
                      {item.note}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {adminSession?.role === "owner" && (
            <div className="border border-black/10 bg-[#F6F4F8] p-6 text-[#0A0A0B]">
              <h2 className="font-display text-2xl">RECENT ACTIVITY</h2>
              <div className="mt-3 max-h-56 space-y-2.5 overflow-y-auto text-xs">
                {auditLogs.slice(0, 6).map((log) => (
                  <div key={log.id} className="border-b border-black/10 pb-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#7B1FFF]">{log.action}</span>
                      <span className="text-[10px] text-[#8A8A93]">
                        {formatShortDate(log.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[#0A0A0B]/80">{log.target}</p>
                    <p className="text-[10px] text-[#8A8A93]">{log.actorEmail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
