"use client";

import { useMemo, useState } from "react";
import { Download, MessageCircle, Search } from "lucide-react";
import { useStore } from "@/lib/store";
import { buildCustomerDirectWhatsAppUrl } from "@/lib/whatsapp";
import { downloadCsv } from "@/lib/security";
import { formatExactINR, formatShortDate } from "@/lib/utils";

export default function AdminCustomersPage() {
  const { orders } = useStore();
  const [query, setQuery] = useState("");

  // Derived strictly from live Supabase orders (never localStorage!)
  const customers = useMemo(() => {
    const map = new Map<
      string,
      {
        phone: string;
        fullName: string;
        address: string;
        pincode: string;
        ordersCount: number;
        totalSpentPaise: number;
        lastOrderAt: string;
      }
    >();

    for (const o of orders) {
      const existing = map.get(o.customerPhone);
      const countSpend = o.status !== "cancelled" ? o.totalPaise : 0;
      if (!existing) {
        map.set(o.customerPhone, {
          phone: o.customerPhone,
          fullName: o.customerName,
          address: o.customerAddress,
          pincode: o.customerPincode,
          ordersCount: 1,
          totalSpentPaise: countSpend,
          lastOrderAt: o.createdAt,
        });
      } else {
        existing.ordersCount += 1;
        existing.totalSpentPaise += countSpend;
        if (new Date(o.createdAt) > new Date(existing.lastOrderAt)) {
          existing.lastOrderAt = o.createdAt;
        }
      }
    }

    return Array.from(map.values()).sort(
      (a, b) => b.totalSpentPaise - a.totalSpentPaise
    );
  }, [orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.pincode.toLowerCase().includes(q)
    );
  }, [customers, query]);

  const handleExport = () => {
    downloadCsv(
      `hinc-customers-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Name", "Phone", "Address", "Pincode", "Orders", "Total Spend (INR)", "Last Order"],
      filtered.map((c) => [
        c.fullName,
        c.phone,
        c.address,
        c.pincode,
        c.ordersCount,
        (c.totalSpentPaise / 100).toFixed(2),
        formatShortDate(c.lastOrderAt),
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl text-white sm:text-5xl">CUSTOMERS</h1>
          <p className="text-xs text-[#8A8A93]">Built live from your Supabase orders</p>
        </div>
        <button
          type="button"
          disabled={filtered.length === 0}
          onClick={handleExport}
          className="inline-flex min-h-[42px] items-center gap-2 border border-white/20 px-4 text-xs font-bold uppercase tracking-[0.14em] text-white hover:border-[#7B1FFF] disabled:opacity-40"
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </div>

      <div className="relative w-full sm:max-w-xs">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8A93]" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, phone, pincode..."
          className="h-11 w-full border border-white/15 bg-[#0A0A0B] pl-9 pr-3 text-base text-white placeholder:text-[#8A8A93] sm:h-10 sm:text-xs"
        />
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <p className="border border-white/10 bg-[#0A0A0B] py-10 text-center text-xs text-[#8A8A93]">
            Customers appear automatically after orders are placed.
          </p>
        ) : (
          filtered.map((c) => (
            <div key={c.phone} className="border border-black/10 bg-[#F6F4F8] p-4 text-[#0A0A0B]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold">{c.fullName}</p>
                  <p className="font-mono text-xs text-[#8A8A93]">{c.phone}</p>
                </div>
                <span className="text-sm font-bold text-[#7B1FFF]">
                  {formatExactINR(c.totalSpentPaise)}
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-black/10 pt-2 text-[11px] text-[#8A8A93]">
                <span>PIN {c.pincode} · {c.ordersCount} order{c.ordersCount > 1 ? "s" : ""}</span>
                <a
                  href={buildCustomerDirectWhatsAppUrl(c.phone, `Hi ${c.fullName.split(" ")[0]}, thanks for shopping with HINC!`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold uppercase text-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Chat
                </a>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto border border-black/10 bg-[#F6F4F8] text-[#0A0A0B] md:block">
        {filtered.length === 0 ? (
          <p className="py-12 text-center text-sm text-[#8A8A93]">
            Customers appear automatically after orders are placed in Supabase.
          </p>
        ) : (
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-black/10 bg-[#EBE7F0] text-[11px] font-bold uppercase tracking-[0.12em]">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Pincode</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Total Spend</th>
                <th className="px-4 py-3">Last Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {filtered.map((c) => (
                <tr key={c.phone}>
                  <td className="px-4 py-3 font-bold">{c.fullName}</td>
                  <td className="px-4 py-3 font-mono text-xs">{c.phone}</td>
                  <td className="px-4 py-3 font-mono text-xs">{c.pincode}</td>
                  <td className="px-4 py-3 font-bold">{c.ordersCount}</td>
                  <td className="px-4 py-3 font-bold text-[#7B1FFF]">
                    {formatExactINR(c.totalSpentPaise)}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#8A8A93]">
                    {formatShortDate(c.lastOrderAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
