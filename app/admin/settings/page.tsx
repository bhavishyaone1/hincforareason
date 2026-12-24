"use client";

import { useEffect, useState } from "react";
import { MapPin, MessageCircle, RotateCcw, ShieldCheck, UserPlus } from "lucide-react";
import { useStore } from "@/lib/store";
import { OwnerGate } from "@/components/admin/OwnerGate";
import { buildCustomerOrderMessage } from "@/lib/whatsapp";
import { formatShortDate } from "@/lib/utils";

export default function AdminSettingsPage() {
  const {
    siteContent,
    updateSiteContent,
    staff,
    auditLogs,
    addStaff,
    toggleStaff,
    resetDemoData,
    supabaseReady,
    showToast,
  } = useStore();

  const [waGreeting, setWaGreeting] = useState(siteContent.whatsappGreeting);
  const [waShippingNote, setWaShippingNote] = useState(siteContent.whatsappShippingNote);
  const [shopName, setShopName] = useState(siteContent.shopName);
  const [shopAddress, setShopAddress] = useState(siteContent.shopAddress);
  const [shopHours, setShopHours] = useState(siteContent.shopHours);
  const [googleMapsUrl, setGoogleMapsUrl] = useState(siteContent.googleMapsUrl);
  const [supportEmail, setSupportEmail] = useState(siteContent.supportEmail);
  const [saving, setSaving] = useState(false);

  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");

  useEffect(() => {
    setWaGreeting(siteContent.whatsappGreeting);
    setWaShippingNote(siteContent.whatsappShippingNote);
    setShopName(siteContent.shopName);
    setShopAddress(siteContent.shopAddress);
    setShopHours(siteContent.shopHours);
    setGoogleMapsUrl(siteContent.googleMapsUrl);
    setSupportEmail(siteContent.supportEmail);
  }, [siteContent]);

  const handleSaveWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSiteContent({
        whatsappGreeting: waGreeting.trim() || "Hi HINC, I'd like to place an order.",
        whatsappShippingNote: waShippingNote.trim(),
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveShop = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSiteContent({
        shopName: shopName.trim(),
        shopAddress: shopAddress.trim(),
        shopHours: shopHours.trim(),
        googleMapsUrl: googleMapsUrl.trim(),
        supportEmail: supportEmail.trim(),
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save shop details");
    } finally {
      setSaving(false);
    }
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim() || !staffEmail.trim()) return;
    addStaff({
      fullName: staffName.trim(),
      email: staffEmail.trim(),
      role: "staff",
      active: true,
    });
    setStaffName("");
    setStaffEmail("");
  };

  const previewText = buildCustomerOrderMessage({
    orderNumber: "HINC-1042",
    items: [
      {
        productId: "preview-1",
        productName: "Heavy Hoodie",
        size: "M",
        colour: "Obsidian",
        quantity: 1,
        unitPricePaise: 329900,
      },
    ],
    totalPaise: 329900,
    name: "Aarav Mehta",
    phone: "9810011223",
    address: "Sector 7, Faridabad",
    pincode: "121006",
    note: "Custom sleeve print requested",
    greeting: waGreeting,
    shippingNote: waShippingNote,
  });

  return (
    <OwnerGate section="Settings & Staff Accounts">
      <div className="space-y-8">
        <h1 className="font-display text-4xl text-white sm:text-5xl">SETTINGS</h1>

        <div className="grid gap-6 xl:grid-cols-2">
          {/* WhatsApp Privacy & Message Settings */}
          <form
            onSubmit={handleSaveWhatsApp}
            className="space-y-4 border border-black/10 bg-[#F6F4F8] p-6 text-[#0A0A0B]"
          >
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-emerald-700" />
              <h2 className="font-display text-2xl">WHATSAPP CHECKOUT</h2>
            </div>

            <div className="border border-emerald-300 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-950">
              <p className="font-bold">Phone Number Protected (Not Leaked)</p>
              <p className="mt-1">
                Your owner WhatsApp number is stored strictly server-side in{" "}
                <code className="font-mono font-bold">OWNER_WHATSAPP_NUMBER</code> (env var) or Supabase{" "}
                <code className="font-mono font-bold">private_settings</code> — never embedded in public HTML, View Source, or JavaScript bundles. Public links route safely through{" "}
                <code className="font-mono">/api/whatsapp</code>.
              </p>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase text-[#8A8A93]">
                Order Message Greeting
              </label>
              <input
                required
                value={waGreeting}
                onChange={(e) => setWaGreeting(e.target.value)}
                className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase text-[#8A8A93]">
                Shipping Note (after Total)
              </label>
              <input
                value={waShippingNote}
                onChange={(e) => setWaShippingNote(e.target.value)}
                className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="h-11 bg-[#25D366] px-6 text-xs font-extrabold uppercase tracking-[0.14em] text-[#0A0A0B] hover:bg-[#2ee872] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Message Settings"}
            </button>

            <div className="border-t border-black/10 pt-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A8A93]">
                Live Message Preview
              </p>
              <pre className="mt-2 whitespace-pre-wrap break-words border border-black/10 bg-white p-3 font-sans text-[11px] leading-relaxed text-[#0A0A0B]">
                {previewText}
              </pre>
            </div>
          </form>

          {/* Shop Location & Google Maps Details */}
          <form
            onSubmit={handleSaveShop}
            className="space-y-4 border border-black/10 bg-[#F6F4F8] p-6 text-[#0A0A0B]"
          >
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#7B1FFF]" />
              <h2 className="font-display text-2xl">SHOP LOCATION &amp; DETAILS</h2>
            </div>
            <p className="text-xs text-[#8A8A93]">
              Pre-filled from @hincforareason&apos;s public bio (Sector 7, Faridabad). Update exact shop number, timings, or Maps link anytime.
            </p>

            <div>
              <label className="text-[11px] font-bold uppercase text-[#8A8A93]">Shop Name</label>
              <input
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase text-[#8A8A93]">Address</label>
              <input
                value={shopAddress}
                onChange={(e) => setShopAddress(e.target.value)}
                className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-[11px] font-bold uppercase text-[#8A8A93]">Opening Hours</label>
                <input
                  value={shopHours}
                  onChange={(e) => setShopHours(e.target.value)}
                  className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-[#8A8A93]">Support Email</label>
                <input
                  type="email"
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase text-[#8A8A93]">Google Maps Link</label>
              <input
                type="url"
                value={googleMapsUrl}
                onChange={(e) => setGoogleMapsUrl(e.target.value)}
                className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-base sm:h-10 sm:text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="h-11 bg-[#7B1FFF] px-6 text-xs font-bold uppercase tracking-[0.14em] text-white hover:bg-[#3A0CA3] disabled:opacity-60"
            >
              Save Shop Details
            </button>
          </form>
        </div>

        {/* Staff Accounts */}
        <div className="space-y-4 border border-black/10 bg-[#F6F4F8] p-6 text-[#0A0A0B]">
          <h2 className="font-display text-2xl">STAFF ACCOUNTS</h2>
          <p className="text-xs text-[#8A8A93]">
            {supabaseReady
              ? "Manage production logins in Supabase Auth and link UUIDs inside `admin_users`."
              : "Demo role list shown locally until Supabase Auth is connected."}
          </p>
          <div className="divide-y divide-black/10 text-sm">
            {staff.map((m) => (
              <div key={m.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-bold">{m.fullName}</p>
                  <p className="text-xs text-[#8A8A93]">
                    {m.email} · {m.role.toUpperCase()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleStaff(m.id)}
                  className={`px-2.5 py-1 text-[10px] font-bold uppercase ${
                    m.active ? "bg-[#7B1FFF] text-white" : "bg-black/15"
                  }`}
                >
                  {m.active ? "Active" : "Disabled"}
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={handleAddStaff} className="grid gap-2 pt-2 sm:grid-cols-3">
            <input
              required
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              placeholder="Staff name"
              className="h-10 border border-black/15 bg-white px-3 text-base sm:h-9 sm:text-xs"
            />
            <input
              required
              type="email"
              value={staffEmail}
              onChange={(e) => setStaffEmail(e.target.value)}
              placeholder="email@hinc.in"
              className="h-10 border border-black/15 bg-white px-3 text-base sm:h-9 sm:text-xs"
            />
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center gap-1.5 bg-[#0A0A0B] text-xs font-bold uppercase text-white sm:h-9"
            >
              <UserPlus className="h-3.5 w-3.5" /> Invite
            </button>
          </form>
        </div>

        {/* Security Audit Log */}
        <div className="border border-black/10 bg-[#F6F4F8] p-6 text-[#0A0A0B]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#7B1FFF]" />
            <h2 className="font-display text-2xl">SECURITY &amp; ADMIN AUDIT LOG</h2>
          </div>
          <div className="mt-4 max-h-72 overflow-x-auto overflow-y-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead className="border-b border-black/10 bg-[#EBE7F0] uppercase tracking-[0.12em]">
                <tr>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Actor</th>
                  <th className="px-3 py-2">Role</th>
                  <th className="px-3 py-2">Action</th>
                  <th className="px-3 py-2">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-3 py-2 text-[#8A8A93]">{formatShortDate(log.createdAt)}</td>
                    <td className="px-3 py-2 font-mono">{log.actorEmail}</td>
                    <td className="px-3 py-2 uppercase">{log.actorRole}</td>
                    <td className="px-3 py-2 font-bold text-[#7B1FFF]">{log.action}</td>
                    <td className="px-3 py-2">{log.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border border-white/10 bg-[#0A0A0B] p-6">
          <h2 className="font-display text-2xl text-white">CATALOG DEFAULTS</h2>
          <p className="mt-1 text-xs text-[#8A8A93]">
            Restore seeded Drop 01 products and lookbook data (never touches Supabase orders).
          </p>
          <button
            type="button"
            onClick={resetDemoData}
            className="mt-4 inline-flex min-h-[42px] items-center gap-2 border border-red-400/50 px-5 text-xs font-bold uppercase tracking-[0.14em] text-red-400 hover:bg-red-500 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Local Catalog
          </button>
        </div>
      </div>
    </OwnerGate>
  );
}
