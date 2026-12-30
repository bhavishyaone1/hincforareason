"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  MessageCircle,
  Printer,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { ORDER_STATUS_META, type Order, type OrderStatus } from "@/lib/types";
import { buildAdminCustomerMessage, buildCustomerDirectWhatsAppUrl } from "@/lib/whatsapp";
import { downloadCsv } from "@/lib/security";
import { formatExactINR, formatShortDate } from "@/lib/utils";

const STATUSES: OrderStatus[] = [
  "new",
  "contacted",
  "payment_received",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminOrdersPage() {
  const {
    orders,
    ordersLoading,
    ordersError,
    refreshOrders,
    changeOrderStatus,
    saveOrderMeta,
    removeOrder,
    supabaseReady,
    showToast,
  } = useStore();

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [tracking, setTracking] = useState("");
  const [courier, setCourier] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  // AdminLayout already refreshes orders on navigation; use the Refresh button for manual reloads.

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, query]);

  const liveSelected = selectedOrderId
    ? orders.find((o) => o.id === selectedOrderId) ?? null
    : null;

  const openOrder = (ord: Order) => {
    setSelectedOrderId(ord.id);
    setTracking(ord.trackingNumber ?? "");
    setCourier(ord.courier ?? "");
    setNoteDraft(ord.internalNotes ?? "");
  };

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setBusyId(orderId);
    try {
      await changeOrderStatus(orderId, nextStatus);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Status update failed");
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveMeta = async (orderId: string) => {
    setBusyId(orderId);
    try {
      await saveOrderMeta(orderId, {
        internalNotes: noteDraft,
        trackingNumber: tracking,
        courier,
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save details");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (orderId: string) => {
    if (!window.confirm("Delete this order permanently?")) return;
    setBusyId(orderId);
    try {
      await removeOrder(orderId);
      if (selectedOrderId === orderId) setSelectedOrderId(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not delete order");
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = () => {
    downloadCsv(
      `hinc-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Order ID", "Date", "Name", "Phone", "Address", "Pincode", "Items", "Total (INR)", "Status", "Stock Deducted", "Tracking"],
      filtered.map((o) => [
        o.orderNumber,
        formatShortDate(o.createdAt),
        o.customerName,
        o.customerPhone,
        o.customerAddress,
        o.customerPincode,
        o.items.map((i) => `${i.productName} (${i.size}) x${i.quantity}`).join("; "),
        (o.totalPaise / 100).toFixed(2),
        ORDER_STATUS_META[o.status].label,
        o.stockDeducted ? "Yes" : "No",
        o.trackingNumber ?? "",
      ])
    );
  };

  const renderOrderDetail = (ord: Order, showClose = false) => {
    const waHref = buildCustomerDirectWhatsAppUrl(ord.customerPhone, buildAdminCustomerMessage(ord));
    const isBusy = busyId === ord.id;

    return (
      <div className="space-y-4">
        <div className="flex items-start justify-between border-b-2 border-[#0A0A0B] pb-3">
          <div>
            <p className="font-display text-3xl">HINC</p>
            <p className="font-mono text-xs font-bold">{ord.orderNumber}</p>
            <p className="text-[11px] text-[#8A8A93]">{formatShortDate(ord.createdAt)}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 text-[10px] font-bold uppercase ${ORDER_STATUS_META[ord.status].badgeClass}`}>
              {ORDER_STATUS_META[ord.status].label}
            </span>
            {showClose && (
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="no-print flex h-9 w-9 items-center justify-center border border-black/20 bg-white"
                aria-label="Close order details"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Customer Info */}
        <div className="text-xs leading-relaxed">
          <p className="font-bold uppercase tracking-[0.12em] text-[#8A8A93]">Customer</p>
          <p className="mt-1 text-sm font-bold">{ord.customerName}</p>
          <p className="font-mono">{ord.customerPhone}</p>
          <p className="mt-1">{ord.customerAddress}</p>
          <p className="font-mono">PIN: {ord.customerPincode}</p>
          {ord.customerNote && (
            <p className="mt-2 border-l-2 border-[#7B1FFF] bg-[#EBE7F0] px-2.5 py-1.5 text-[11px]">
              <strong>Customer note:</strong> {ord.customerNote}
            </p>
          )}
        </div>

        {/* Items */}
        <div className="border-t border-black/15 pt-3 text-xs">
          <div className="flex items-center justify-between">
            <p className="font-bold uppercase tracking-[0.12em] text-[#8A8A93]">Items</p>
            <span className={`text-[10px] font-bold uppercase ${ord.stockDeducted ? "text-emerald-700" : "text-[#8A8A93]"}`}>
              {ord.stockDeducted ? "Stock deducted" : "Stock not deducted"}
            </span>
          </div>
          <ul className="mt-2 space-y-1.5">
            {ord.items.map((item, i) => (
              <li key={i} className="flex justify-between gap-2">
                <span>
                  {item.productName} · Size <strong>{item.size}</strong>
                  {item.colour ? ` (${item.colour})` : ""} × {item.quantity}
                </span>
                <span className="shrink-0 font-semibold">
                  {formatExactINR(item.unitPricePaise * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-black/20 pt-2 text-sm font-bold">
            <span>Total</span>
            <span>{formatExactINR(ord.totalPaise)}</span>
          </div>
          <p className="mt-1 text-[10px] text-[#8A8A93]">
            Shipping confirmed manually over WhatsApp.
          </p>
        </div>

        {/* Primary Actions */}
        <div className="no-print space-y-2 border-t border-black/10 pt-3">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-full items-center justify-center gap-2 bg-[#25D366] text-xs font-extrabold uppercase tracking-[0.14em] text-[#0A0A0B] hover:bg-[#2ee872]"
          >
            <MessageCircle className="h-4 w-4" />
            Message on WhatsApp
          </a>

          {ord.status !== "payment_received" && ord.status !== "cancelled" && !ord.stockDeducted && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleStatusChange(ord.id, "payment_received")}
              className="flex h-11 w-full items-center justify-center gap-2 bg-[#7B1FFF] text-xs font-bold uppercase tracking-[0.14em] text-white hover:bg-[#3A0CA3] disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark payment received
            </button>
          )}

          <div>
            <label className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8A8A93]">
              Change status (one tap)
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={isBusy || ord.status === s}
                  onClick={() => void handleStatusChange(ord.id, s)}
                  className={`px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] transition-colors ${
                    ord.status === s
                      ? "bg-[#0A0A0B] text-white"
                      : "border border-black/20 bg-white text-[#0A0A0B] hover:border-[#7B1FFF] hover:text-[#7B1FFF]"
                  }`}
                >
                  {ORDER_STATUS_META[s].label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tracking & Internal Notes */}
        <div className="no-print space-y-2 border-t border-black/10 pt-3">
          <label className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8A8A93]">
            Internal Notes &amp; Tracking
          </label>
          <textarea
            rows={2}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="Private staff notes (never visible to customers)..."
            className="w-full border border-black/15 bg-white p-2.5 text-base sm:text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              value={courier}
              onChange={(e) => setCourier(e.target.value)}
              placeholder="Courier (e.g. Delhivery)"
              className="h-10 border border-black/15 bg-white px-2.5 text-base sm:h-9 sm:text-xs"
            />
            <input
              value={tracking}
              onChange={(e) => setTracking(e.target.value)}
              placeholder="Tracking number"
              className="h-10 border border-black/15 bg-white px-2.5 font-mono text-base sm:h-9 sm:text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleSaveMeta(ord.id)}
              className="h-10 border border-[#0A0A0B] bg-white text-[11px] font-bold uppercase tracking-[0.12em] hover:bg-[#0A0A0B] hover:text-white sm:h-9"
            >
              Save Details
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex h-10 items-center justify-center gap-1.5 border border-black/20 bg-white text-[11px] font-bold uppercase tracking-[0.12em] sm:h-9"
            >
              <Printer className="h-3.5 w-3.5" /> Print Label
            </button>
          </div>

          <button
            type="button"
            disabled={isBusy}
            onClick={() => void handleDelete(ord.id)}
            className="flex h-9 w-full items-center justify-center gap-1.5 border border-red-200 bg-white text-[10px] font-bold uppercase text-red-600 hover:bg-red-600 hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete Order
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl text-white sm:text-5xl">ORDERS</h1>
          <p className="text-xs text-[#8A8A93]">
            WhatsApp orders stored live in Supabase · {filtered.length} shown
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void refreshOrders()}
            className="inline-flex min-h-[42px] items-center gap-2 border border-white/20 px-3.5 text-xs font-bold uppercase tracking-[0.12em] text-white hover:border-[#7B1FFF]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${ordersLoading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex min-h-[42px] items-center gap-2 bg-[#7B1FFF] px-4 text-xs font-bold uppercase tracking-[0.14em] text-white hover:bg-[#B65CFF] disabled:opacity-40"
          >
            <Download className="h-4 w-4" /> CSV
          </button>
        </div>
      </div>

      {/* Supabase Setup Notice if not connected */}
      {(!supabaseReady || ordersError) && (
        <div className="no-print border border-amber-400/50 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
          {ordersError ||
            "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local (or Vercel/Netlify env vars) and run docs/schema.sql."}
        </div>
      )}

      {/* Search & Status Filters */}
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8A93]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, phone, order ID..."
            className="h-11 w-full border border-white/15 bg-[#0A0A0B] pl-9 pr-3 text-base text-white placeholder:text-[#8A8A93] sm:h-10 sm:text-xs"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`shrink-0 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] ${
              statusFilter === "all"
                ? "bg-[#7B1FFF] text-white"
                : "border border-white/15 text-[#8A8A93] hover:text-white"
            }`}
          >
            All ({orders.length})
          </button>
          {STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`shrink-0 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] ${
                statusFilter === s
                  ? "bg-[#7B1FFF] text-white"
                  : "border border-white/15 text-[#8A8A93] hover:text-white"
              }`}
            >
              {ORDER_STATUS_META[s].label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="no-print space-y-3 md:hidden">
        {ordersLoading ? (
          <p className="py-10 text-center text-xs text-[#8A8A93]">Loading orders...</p>
        ) : filtered.length === 0 ? (
          <p className="border border-white/10 bg-[#0A0A0B] py-10 text-center text-xs text-[#8A8A93]">
            No orders found.
          </p>
        ) : (
          filtered.map((ord) => (
            <div key={ord.id} className="border border-black/10 bg-[#F6F4F8] p-4 text-[#0A0A0B]">
              <button
                type="button"
                onClick={() => openOrder(ord)}
                className="w-full text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-sm font-bold">{ord.orderNumber}</p>
                    <p className="text-xs font-semibold">{ord.customerName}</p>
                    <p className="font-mono text-[11px] text-[#8A8A93]">{ord.customerPhone}</p>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-bold uppercase ${ORDER_STATUS_META[ord.status].badgeClass}`}>
                    {ORDER_STATUS_META[ord.status].label}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center justify-between border-t border-black/10 pt-2 text-xs">
                  <span className="text-[#8A8A93]">
                    {ord.items.length} item{ord.items.length > 1 ? "s" : ""} · {formatShortDate(ord.createdAt)}
                  </span>
                  <span className="text-sm font-bold">{formatExactINR(ord.totalPaise)}</span>
                </div>
              </button>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <a
                  href={buildCustomerDirectWhatsAppUrl(ord.customerPhone, buildAdminCustomerMessage(ord))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 items-center justify-center gap-1.5 bg-[#25D366] text-[10px] font-extrabold uppercase text-[#0A0A0B]"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                </a>
                {ord.status !== "payment_received" && !ord.stockDeducted && ord.status !== "cancelled" ? (
                  <button
                    type="button"
                    onClick={() => void handleStatusChange(ord.id, "payment_received")}
                    className="h-10 bg-[#7B1FFF] text-[10px] font-bold uppercase text-white"
                  >
                    Payment Received
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => openOrder(ord)}
                    className="h-10 border border-[#0A0A0B] bg-white text-[10px] font-bold uppercase"
                  >
                    View Details
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table + Side Detail */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="no-print hidden overflow-x-auto border border-black/10 bg-[#F6F4F8] text-[#0A0A0B] md:block xl:col-span-8">
          {ordersLoading ? (
            <p className="py-12 text-center text-sm text-[#8A8A93]">Loading orders from Supabase...</p>
          ) : filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-[#8A8A93]">No orders found.</p>
          ) : (
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-black/10 bg-[#EBE7F0] text-[11px] font-bold uppercase tracking-[0.12em]">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Chat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {filtered.map((ord) => (
                  <tr
                    key={ord.id}
                    onClick={() => openOrder(ord)}
                    className={`cursor-pointer transition-colors hover:bg-[#7B1FFF]/10 ${
                      liveSelected?.id === ord.id ? "bg-[#7B1FFF]/15" : ""
                    }`}
                  >
                    <td className="px-4 py-3">
                      <p className="font-mono font-bold">{ord.orderNumber}</p>
                      <p className="text-[11px] text-[#8A8A93]">{formatShortDate(ord.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{ord.customerName}</p>
                      <p className="font-mono text-[11px] text-[#8A8A93]">{ord.customerPhone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {ord.items[0]?.productName} ({ord.items[0]?.size})
                      {ord.items.length > 1 ? ` +${ord.items.length - 1}` : ""}
                    </td>
                    <td className="px-4 py-3 font-bold">{formatExactINR(ord.totalPaise)}</td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <select
                        disabled={busyId === ord.id}
                        value={ord.status}
                        onChange={(e) =>
                          void handleStatusChange(ord.id, e.target.value as OrderStatus)
                        }
                        className="border border-black/15 bg-white px-2.5 py-1 text-xs font-bold uppercase text-[#7B1FFF]"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {ORDER_STATUS_META[s].label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <a
                        href={buildCustomerDirectWhatsAppUrl(ord.customerPhone, buildAdminCustomerMessage(ord))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1 bg-[#25D366] px-2.5 text-[10px] font-extrabold uppercase text-[#0A0A0B] hover:bg-[#2ee872]"
                        title="Message customer on WhatsApp"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="hidden border border-black/10 bg-[#F6F4F8] p-6 text-[#0A0A0B] xl:col-span-4 xl:block">
          {!liveSelected ? (
            <p className="py-12 text-center text-sm text-[#8A8A93]">
              Select an order to view items, save internal notes, mark payment received, or message the buyer on WhatsApp.
            </p>
          ) : (
            renderOrderDetail(liveSelected, false)
          )}
        </div>
      </div>

      {/* Mobile / Tablet Bottom Sheet Drawer */}
      {liveSelected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm xl:hidden"
          onClick={() => setSelectedOrderId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto bg-[#F6F4F8] p-5 text-[#0A0A0B]"
          >
            {renderOrderDetail(liveSelected, true)}
          </div>
        </div>
      )}
    </div>
  );
}
