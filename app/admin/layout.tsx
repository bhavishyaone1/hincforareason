"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  LayoutDashboard,
  Layers,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Sliders,
  Tag,
  Users,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, getTotalStock } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, ownerOnly: false },
  { href: "/admin/products", label: "Products", icon: Package, ownerOnly: false },
  { href: "/admin/collections", label: "Collections & Drops", icon: Layers, ownerOnly: false },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart, ownerOnly: false },
  { href: "/admin/customers", label: "Customers", icon: Users, ownerOnly: false },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare, ownerOnly: false },
  { href: "/admin/coupons", label: "Coupons", icon: Tag, ownerOnly: false },
  { href: "/admin/journal", label: "Journal", icon: BookOpen, ownerOnly: false },
  { href: "/admin/content", label: "Site content", icon: Sliders, ownerOnly: true },
  { href: "/admin/settings", label: "Settings", icon: Settings, ownerOnly: true },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    adminSession,
    adminAuthChecked,
    refreshAdminSession,
    refreshOrders,
    logoutAdmin,
    newOrdersCount,
    products,
    reviews,
  } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) return;
    let active = true;
    refreshAdminSession().then((session) => {
      if (!active) return;
      if (!session) {
        router.replace("/admin/login");
      } else {
        void refreshOrders();
      }
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoginPage, pathname]);

  const counts = useMemo(
    () => ({
      newOrders: newOrdersCount,
      pendingReviews: reviews.filter((r) => r.status === "pending").length,
      lowStock: products.filter((p) => getTotalStock(p) <= 10).length,
    }),
    [newOrdersCount, reviews, products]
  );

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!adminAuthChecked || !adminSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0B] text-xs uppercase tracking-[0.22em] text-[#8A8A93]">
        Verifying signed admin session...
      </div>
    );
  }

  const badgeFor = (href: string) => {
    if (href === "/admin/orders" && counts.newOrders > 0) return counts.newOrders;
    if (href === "/admin/reviews" && counts.pendingReviews > 0) return counts.pendingReviews;
    if (href === "/admin/products" && counts.lowStock > 0) return counts.lowStock;
    return 0;
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0A0A0B] px-5 py-7">
      <div>
        <div className="mb-8 flex items-center justify-between">
          <Link href="/admin" className="font-display text-2xl text-[#F6F4F8]">
            HINC ADMIN
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="text-[#8A8A93] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {ADMIN_NAV.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            const badge = badgeFor(item.href);
            const locked = item.ownerOnly && adminSession.role !== "owner";

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-sm px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#7B1FFF]/15 text-[#B65CFF]"
                    : "text-[#F6F4F8]/80 hover:bg-white/5 hover:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {locked ? (
                  <Lock className="h-3 w-3 text-[#8A8A93]" />
                ) : badge > 0 ? (
                  <span className="rounded-sm bg-[#7B1FFF] px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/10 pt-5">
        <div className="px-2">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            {adminSession.mode === "supabase" ? "Supabase RLS" : "Signed HttpOnly"}
          </div>
          <p className="mt-1.5 text-xs font-bold text-white">{adminSession.name}</p>
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#B65CFF]">
            {adminSession.role} · {adminSession.email}
          </p>
        </div>
        <Link
          href="/"
          className="flex items-center gap-2 px-2 text-xs text-[#8A8A93] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> View Storefront
        </Link>
        <button
          type="button"
          onClick={async () => {
            await logoutAdmin();
            router.push("/admin/login");
          }}
          className="flex w-full items-center gap-2 px-2 text-xs text-[#8A8A93] hover:text-red-400"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#16161C] text-[#F6F4F8]">
      <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 border-r border-white/10 lg:block">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 border-r border-white/10">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/70"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="no-print flex h-14 items-center justify-between border-b border-white/10 bg-[#0A0A0B] px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="text-white"
            aria-label="Open admin menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-xl">HINC ADMIN</span>
          <Link href="/" className="text-[11px] uppercase text-[#B65CFF]">
            Store
          </Link>
        </div>

        <main className="flex-1 p-4 pb-24 sm:p-8 sm:pb-24 lg:p-10 lg:pb-10">{children}</main>
      </div>

      {/* Sticky Mobile Bottom Quick-Nav Bar */}
      <nav
        aria-label="Admin quick navigation"
        className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-white/15 bg-[#0A0A0B]/95 backdrop-blur-md lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {[
          { href: "/admin", label: "Home", icon: LayoutDashboard, count: 0 },
          { href: "/admin/products", label: "Products", icon: Package, count: counts.lowStock },
          { href: "/admin/orders", label: "Orders", icon: ShoppingCart, count: counts.newOrders },
          { href: "/admin/reviews", label: "Reviews", icon: MessageSquare, count: counts.pendingReviews },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = tab.href === "/admin" ? pathname === "/admin" : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "relative flex min-h-[58px] flex-col items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-[0.06em]",
                active ? "text-[#B65CFF]" : "text-[#8A8A93]"
              )}
            >
              <Icon className="h-4.5 w-4.5" />
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span className="absolute right-2.5 top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#7B1FFF] px-1 text-[9px] font-bold text-white">
                  {tab.count}
                </span>
              )}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="flex min-h-[58px] flex-col items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-[0.06em] text-[#8A8A93]"
        >
          <Menu className="h-4.5 w-4.5" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
