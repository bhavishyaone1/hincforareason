"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import type { CouponType } from "@/lib/types";
import { formatINR } from "@/lib/utils";

export default function AdminCouponsPage() {
  const { coupons, addCoupon, toggleCoupon, deleteCoupon, adminSession } = useStore();
  const isOwner = adminSession?.role === "owner";
  const [code, setCode] = useState("");
  const [type, setType] = useState<CouponType>("percent");
  const [value, setValue] = useState("15");
  const [minOrder, setMinOrder] = useState("2000");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    addCoupon({
      code: code.trim().toUpperCase(),
      type,
      value: type === "flat" ? Math.round(Number(value) * 100) : Number(value) || 0,
      minOrderPaise: Math.round(Number(minOrder) * 100),
      usageLimit: 500,
      active: true,
    });
    setCode("");
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl text-white sm:text-5xl">COUPONS</h1>

      {isOwner ? (
        <form
          onSubmit={handleAdd}
          className="grid gap-3 border border-black/10 bg-[#F6F4F8] p-6 text-[#0A0A0B] md:grid-cols-5"
        >
        <input
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="CODE (e.g. DROP15)"
          className="h-10 border border-black/15 bg-white px-3 text-sm uppercase"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as CouponType)}
          className="h-10 border border-black/15 bg-white px-3 text-sm"
        >
          <option value="percent">Percent off (%)</option>
          <option value="flat">Flat off (₹)</option>
          <option value="free_shipping">Free shipping</option>
          <option value="first_order">First order (%)</option>
        </select>
        <input
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Value"
          className="h-10 border border-black/15 bg-white px-3 text-sm"
        />
        <input
          type="number"
          value={minOrder}
          onChange={(e) => setMinOrder(e.target.value)}
          placeholder="Min order (₹)"
          className="h-10 border border-black/15 bg-white px-3 text-sm"
        />
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-2 bg-[#7B1FFF] px-4 text-xs font-bold uppercase text-white"
        >
          <Plus className="h-4 w-4" /> Create
        </button>
      </form>
      ) : (
        <p className="border border-white/10 bg-[#0A0A0B] px-4 py-3 text-xs text-[#8A8A93]">
          Read-only view: only Owner accounts can create, pause, or delete coupon codes.
        </p>
      )}

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {coupons.map((c) => (
          <div key={c.id} className="border border-black/10 bg-[#F6F4F8] p-4 text-[#0A0A0B]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-base font-bold text-[#7B1FFF]">{c.code}</span>
              <button
                type="button"
                disabled={!isOwner}
                onClick={() => toggleCoupon(c.id)}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase disabled:opacity-60 ${
                  c.active ? "bg-[#7B1FFF] text-white" : "bg-black/10"
                }`}
              >
                {c.active ? "Active" : "Paused"}
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-[#8A8A93]">
              <span className="font-semibold text-[#0A0A0B]">
                {c.type === "percent" || c.type === "first_order"
                  ? `${c.value}% OFF`
                  : c.type === "flat"
                  ? `${formatINR(c.value)} OFF`
                  : "FREE SHIPPING"}
              </span>
              <span>Min {formatINR(c.minOrderPaise)} · {c.usedCount} used</span>
            </div>
            {isOwner && (
              <button
                type="button"
                onClick={() => deleteCoupon(c.id)}
                className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 border border-red-200 bg-white text-[11px] font-bold uppercase text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="hidden overflow-x-auto border border-black/10 bg-[#F6F4F8] text-[#0A0A0B] md:block">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-black/10 bg-[#EBE7F0] text-[11px] font-bold uppercase tracking-[0.12em]">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Used</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-mono font-bold text-[#7B1FFF]">
                  {c.code}
                </td>
                <td className="px-4 py-3 text-xs font-semibold">
                  {c.type === "percent" || c.type === "first_order"
                    ? `${c.value}% OFF`
                    : c.type === "flat"
                    ? `${formatINR(c.value)} OFF`
                    : "FREE SHIPPING"}
                </td>
                <td className="px-4 py-3 text-xs">
                  {formatINR(c.minOrderPaise)}
                </td>
                <td className="px-4 py-3 text-xs">{c.usedCount}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    disabled={!isOwner}
                    onClick={() => toggleCoupon(c.id)}
                    className={`px-2.5 py-1 text-[10px] font-bold uppercase disabled:opacity-60 ${
                      c.active ? "bg-[#7B1FFF] text-white" : "bg-black/10"
                    }`}
                  >
                    {c.active ? "Active" : "Paused"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => deleteCoupon(c.id)}
                      className="p-1.5 text-[#0A0A0B]/60 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
