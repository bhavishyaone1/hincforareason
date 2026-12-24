"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type {
  Article,
  AuditLogEntry,
  CartItem,
  Collection,
  Coupon,
  Order,
  OrderStatus,
  Product,
  Review,
  ReviewStatus,
  SiteContent,
  StaffAccount,
} from "./types";
import {
  SEED_ARTICLES,
  SEED_COLLECTIONS,
  SEED_COUPONS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_SITE_CONTENT,
  SEED_STAFF,
} from "./seed";
import {
  deleteOrderInSupabase,
  fetchOrdersFromSupabase,
  fetchWhatsAppSettingsFromSupabase,
  saveWhatsAppSettingsToSupabase,
  updateOrderMetaInSupabase,
  updateOrderStatusInSupabase,
} from "./orders-db";
import { isSupabaseConfigured } from "./supabase/config";
import { cleanText, isSafeAssetUrl } from "./security";
import { getEffectivePricePaise, slugify } from "./utils";

/**
 * NOTE: Orders are NEVER persisted to localStorage.
 * They live strictly in Supabase Postgres (public insert-only, admin read/update/delete).
 */
const CATALOG_STORAGE_KEY = "hinc_catalog_state_v5";

interface PersistedCatalogState {
  products: Product[];
  collections: Collection[];
  reviews: Review[];
  coupons: Coupon[];
  articles: Article[];
  staff: StaffAccount[];
  auditLogs: AuditLogEntry[];
  siteContent: SiteContent;
  cart: CartItem[];
  wishlist: string[];
  waitlist: Array<{ productId: string; size: string; email: string; createdAt: string }>;
  newsletter: string[];
}

const DEFAULT_CATALOG_STATE: PersistedCatalogState = {
  products: SEED_PRODUCTS,
  collections: SEED_COLLECTIONS,
  reviews: SEED_REVIEWS,
  coupons: SEED_COUPONS,
  articles: SEED_ARTICLES,
  staff: SEED_STAFF,
  auditLogs: [
    {
      id: "aud-init",
      actorEmail: "system@hinc.in",
      actorRole: "owner",
      action: "SYSTEM_READY",
      target: "WhatsApp checkout active · Orders stored in Supabase only",
      createdAt: new Date().toISOString(),
    },
  ],
  siteContent: SEED_SITE_CONTENT,
  cart: [],
  wishlist: [],
  waitlist: [],
  newsletter: [],
};

interface AdminSession {
  email: string;
  name: string;
  role: "owner" | "staff";
  mode?: "supabase" | "local_signed";
}

interface StoreContextValue extends PersistedCatalogState {
  hydrated: boolean;
  supabaseReady: boolean;
  // Orders (memory only — fetched live from Supabase for admins!)
  orders: Order[];
  ordersLoading: boolean;
  ordersError: string | null;
  refreshOrders: () => Promise<void>;
  newOrdersCount: number;
  // Buy Now single-item checkout (memory only)
  buyNowItem: CartItem | null;
  setBuyNowItem: (item: CartItem | null) => void;
  // Admin Auth
  adminSession: AdminSession | null;
  adminAuthChecked: boolean;
  refreshAdminSession: () => Promise<AdminSession | null>;
  setAdminSession: (session: AdminSession | null) => void;
  // UI state
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  // Cart
  addToCart: (product: Product, size: string, colour: string, qty?: number) => void;
  updateCartQty: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotalPaise: number;
  // Wishlist / Waitlist / Newsletter
  toggleWishlist: (productId: string) => void;
  joinWaitlist: (productId: string, size: string, email: string) => void;
  subscribeNewsletter: (email: string) => void;
  // Admin Products
  addProduct: (input: Omit<Product, "id" | "slug" | "createdAt"> & { slug?: string }) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  duplicateProduct: (id: string) => void;
  restockVariant: (productId: string, variantId: string, delta: number) => void;
  deleteProduct: (id: string) => void;
  // Admin Collections
  addCollection: (col: Omit<Collection, "id">) => void;
  updateCollection: (id: string, patch: Partial<Collection>) => void;
  // Admin Orders (Supabase-backed)
  changeOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  saveOrderMeta: (
    orderId: string,
    patch: { internalNotes?: string; trackingNumber?: string; courier?: string }
  ) => Promise<void>;
  removeOrder: (orderId: string) => Promise<void>;
  // Reviews
  submitReview: (rev: Omit<Review, "id" | "status" | "createdAt">) => void;
  moderateReview: (id: string, status: ReviewStatus, adminReply?: string) => void;
  // Coupons
  addCoupon: (coupon: Omit<Coupon, "id" | "usedCount">) => void;
  toggleCoupon: (id: string) => void;
  deleteCoupon: (id: string) => void;
  // Journal
  addArticle: (article: Omit<Article, "id" | "slug" | "publishedAt">) => void;
  updateArticle: (id: string, patch: Partial<Article>) => void;
  deleteArticle: (id: string) => void;
  // Site content & WhatsApp settings
  updateSiteContent: (patch: Partial<SiteContent>) => Promise<void>;
  addStaff: (member: Omit<StaffAccount, "id">) => void;
  toggleStaff: (id: string) => void;
  logoutAdmin: () => Promise<void>;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedCatalogState>(DEFAULT_CATALOG_STATE);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [buyNowItem, setBuyNowItem] = useState<CartItem | null>(null);

  const [hydrated, setHydrated] = useState(false);
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);
  const [adminAuthChecked, setAdminAuthChecked] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const supabaseReady = isSupabaseConfigured();

  // Hydrate catalog/cart/wishlist ONLY (never orders!)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CATALOG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedCatalogState>;
        if (parsed && typeof parsed === "object") {
          setState((prev) => ({
            products: Array.isArray(parsed.products) ? parsed.products : prev.products,
            collections: Array.isArray(parsed.collections) ? parsed.collections : prev.collections,
            reviews: Array.isArray(parsed.reviews) ? parsed.reviews : prev.reviews,
            coupons: Array.isArray(parsed.coupons) ? parsed.coupons : prev.coupons,
            articles: Array.isArray(parsed.articles) ? parsed.articles : prev.articles,
            staff: Array.isArray(parsed.staff) ? parsed.staff : prev.staff,
            auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : prev.auditLogs,
            siteContent: {
              ...SEED_SITE_CONTENT,
              ...(parsed.siteContent && typeof parsed.siteContent === "object"
                ? parsed.siteContent
                : {}),
              googleMapsUrl:
                parsed.siteContent?.googleMapsUrl &&
                !parsed.siteContent.googleMapsUrl.includes("XjX4mLMLXtFKwJ2E8")
                  ? parsed.siteContent.googleMapsUrl
                  : SEED_SITE_CONTENT.googleMapsUrl,
            },
            cart: Array.isArray(parsed.cart) ? parsed.cart : prev.cart,
            wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : prev.wishlist,
            waitlist: Array.isArray(parsed.waitlist) ? parsed.waitlist : prev.waitlist,
            newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : prev.newsletter,
          }));
        }
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Load live WhatsApp settings from Supabase `site_settings` once per session (minimizes DB reads)
  useEffect(() => {
    if (!supabaseReady) return;
    const WA_CACHE_KEY = "hinc_wa_settings_v1";
    try {
      const cached = sessionStorage.getItem(WA_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as {
          ts: number;
          whatsappGreeting: string;
          whatsappShippingNote: string;
        };
        if (parsed && Date.now() - parsed.ts < 10 * 60 * 1000) {
          setState((prev) => ({
            ...prev,
            siteContent: {
              ...prev.siteContent,
              whatsappGreeting: parsed.whatsappGreeting,
              whatsappShippingNote: parsed.whatsappShippingNote,
            },
          }));
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    let active = true;
    fetchWhatsAppSettingsFromSupabase()
      .then((wa) => {
        if (!active) return;
        try {
          sessionStorage.setItem(
            WA_CACHE_KEY,
            JSON.stringify({ ts: Date.now(), ...wa })
          );
        } catch {
          // Ignore storage errors
        }
        setState((prev) => ({
          ...prev,
          siteContent: {
            ...prev.siteContent,
            whatsappGreeting: wa.whatsappGreeting,
            whatsappShippingNote: wa.whatsappShippingNote,
          },
        }));
      })
      .catch(() => {
        // Keep env/default fallback silently
      });
    return () => {
      active = false;
    };
  }, [supabaseReady]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3000);
  }, []);

  const refreshAdminSession = useCallback(async (): Promise<AdminSession | null> => {
    try {
      const res = await fetch("/api/admin/session", { cache: "no-store" });
      if (!res.ok) {
        setAdminSession(null);
        setAdminAuthChecked(true);
        return null;
      }
      const data = (await res.json()) as {
        authenticated?: boolean;
        mode?: "supabase" | "local_signed";
        session?: AdminSession;
      };
      if (data.authenticated && data.session) {
        const s: AdminSession = { ...data.session, mode: data.mode };
        setAdminSession(s);
        setAdminAuthChecked(true);
        return s;
      }
      setAdminSession(null);
      setAdminAuthChecked(true);
      return null;
    } catch {
      setAdminSession(null);
      setAdminAuthChecked(true);
      return null;
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    if (!supabaseReady) {
      setOrders([]);
      setOrdersError(
        "Connect Supabase (NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY) to receive and manage orders across phone & laptop."
      );
      return;
    }
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      const list = await fetchOrdersFromSupabase();
      setOrders(list);
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : "Failed to load orders from Supabase.");
    } finally {
      setOrdersLoading(false);
    }
  }, [supabaseReady]);

  const logAudit = (prev: PersistedCatalogState, action: string, target: string): AuditLogEntry[] => {
    const entry: AuditLogEntry = {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      actorEmail: adminSession?.email ?? "unknown@hinc.in",
      actorRole: adminSession?.role ?? "staff",
      action,
      target: cleanText(target, 160),
      createdAt: new Date().toISOString(),
    };
    return [entry, ...prev.auditLogs].slice(0, 60);
  };

  const addToCart = (product: Product, size: string, colour: string, qty = 1) => {
    const variant =
      product.variants.find((v) => v.size === size && v.colour === colour) ??
      product.variants.find((v) => v.size === size) ??
      product.variants[0];
    const maxStock = variant ? variant.stock : 0;
    if (maxStock <= 0) {
      showToast("This size is sold out — join the waitlist.");
      return;
    }

    const key = `${product.id}::${size}::${colour}`;
    const unitPricePaise = getEffectivePricePaise(product);
    const candidateImg = product.images[0]?.url ?? "/images/product-heavy-hoodie.jpg";
    const imageUrl = isSafeAssetUrl(candidateImg) ? candidateImg : "/images/product-heavy-hoodie.jpg";

    setState((prev) => {
      const existing = prev.cart.find((c) => c.key === key);
      if (existing) {
        return {
          ...prev,
          cart: prev.cart.map((c) =>
            c.key === key ? { ...c, quantity: Math.min(c.quantity + qty, maxStock) } : c
          ),
        };
      }
      return {
        ...prev,
        cart: [
          ...prev.cart,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            imageUrl,
            size,
            colour,
            unitPricePaise,
            quantity: Math.min(qty, maxStock),
            maxStock,
          },
        ],
      };
    });
    setIsCartOpen(true);
    showToast(`Added ${product.name} (${size}) to cart`);
  };

  const updateCartQty = (key: string, qty: number) => {
    setState((prev) => ({
      ...prev,
      cart:
        qty <= 0
          ? prev.cart.filter((c) => c.key !== key)
          : prev.cart.map((c) => (c.key === key ? { ...c, quantity: Math.min(qty, c.maxStock) } : c)),
    }));
  };

  const removeFromCart = (key: string) => {
    setState((prev) => ({ ...prev, cart: prev.cart.filter((c) => c.key !== key) }));
  };

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const toggleWishlist = (productId: string) => {
    setState((prev) => {
      const exists = prev.wishlist.includes(productId);
      showToast(exists ? "Removed from wishlist" : "Saved to wishlist");
      return {
        ...prev,
        wishlist: exists ? prev.wishlist.filter((id) => id !== productId) : [...prev.wishlist, productId],
      };
    });
  };

  const joinWaitlist = (productId: string, size: string, email: string) => {
    const cleanEmail = cleanText(email, 254);
    setState((prev) => ({
      ...prev,
      waitlist: [
        { productId, size: cleanText(size, 20), email: cleanEmail, createdAt: new Date().toISOString() },
        ...prev.waitlist,
      ],
    }));
    showToast(`Waitlist joined for size ${size}`);
  };

  const subscribeNewsletter = (email: string) => {
    const cleanEmail = cleanText(email, 254);
    setState((prev) => ({
      ...prev,
      newsletter: prev.newsletter.includes(cleanEmail) ? prev.newsletter : [cleanEmail, ...prev.newsletter],
    }));
    showToast("You're on the drop list.");
  };

  const addProduct = (input: Omit<Product, "id" | "slug" | "createdAt"> & { slug?: string }) => {
    const safeImages = input.images
      .filter((img) => isSafeAssetUrl(img.url))
      .map((img) => ({ ...img, alt: cleanText(img.alt, 120) }));

    const safePrice = Number.isFinite(input.pricePaise) ? Math.max(0, Math.round(input.pricePaise)) : 0;
    const safeSale =
      input.salePricePaise !== null &&
      Number.isFinite(input.salePricePaise) &&
      input.salePricePaise > 0 &&
      input.salePricePaise < safePrice
        ? Math.round(input.salePricePaise)
        : null;

    const id = `prod-${Date.now()}`;
    const product: Product = {
      ...input,
      name: cleanText(input.name, 100),
      description: cleanText(input.description, 1200),
      fabricCare: cleanText(input.fabricCare, 300),
      pricePaise: safePrice,
      salePricePaise: safeSale,
      images:
        safeImages.length > 0
          ? safeImages
          : [{ id: `img-${Date.now()}`, url: "/images/product-heavy-hoodie.jpg", alt: cleanText(input.name, 100) }],
      id,
      slug: input.slug?.trim() || `${slugify(input.name)}-${Math.floor(Math.random() * 90 + 10)}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      products: [product, ...prev.products],
      auditLogs: logAudit(prev, `PRODUCT_${product.status.toUpperCase()}`, product.name),
    }));
    showToast(
      product.status === "published"
        ? `Published "${product.name}" to store`
        : `Saved "${product.name}" as draft`
    );
    return product;
  };

  const updateProduct = (id: string, patch: Partial<Product>) => {
    setState((prev) => {
      const target = prev.products.find((p) => p.id === id);
      const safePatch = { ...patch };
      if (safePatch.images) {
        safePatch.images = safePatch.images.filter((i) => isSafeAssetUrl(i.url));
      }
      if (safePatch.pricePaise !== undefined) {
        safePatch.pricePaise = Number.isFinite(safePatch.pricePaise)
          ? Math.max(0, Math.round(safePatch.pricePaise))
          : target?.pricePaise ?? 0;
      }
      if (safePatch.salePricePaise !== undefined && safePatch.salePricePaise !== null) {
        const effBase = safePatch.pricePaise ?? target?.pricePaise ?? 0;
        safePatch.salePricePaise =
          Number.isFinite(safePatch.salePricePaise) &&
          safePatch.salePricePaise > 0 &&
          safePatch.salePricePaise < effBase
            ? Math.round(safePatch.salePricePaise)
            : null;
      }
      return {
        ...prev,
        products: prev.products.map((p) => (p.id === id ? { ...p, ...safePatch } : p)),
        auditLogs: logAudit(prev, "PRODUCT_UPDATED", target?.name ?? id),
      };
    });
    showToast("Product updated");
  };

  const duplicateProduct = (id: string) => {
    setState((prev) => {
      const orig = prev.products.find((p) => p.id === id);
      if (!orig) return prev;
      const copy: Product = {
        ...orig,
        id: `prod-${Date.now()}`,
        slug: `${orig.slug}-copy-${Math.floor(Math.random() * 90 + 10)}`,
        name: `${orig.name} (Copy)`,
        status: "draft",
        variants: orig.variants.map((v, i) => ({
          ...v,
          id: `v-${Date.now()}-${i}`,
          sku: `${v.sku}-C${Math.floor(Math.random() * 90 + 10)}`,
        })),
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        products: [copy, ...prev.products],
        auditLogs: logAudit(prev, "PRODUCT_DUPLICATED", copy.name),
      };
    });
    showToast("Duplicated as draft");
  };

  const restockVariant = (productId: string, variantId: string, delta: number) => {
    setState((prev) => {
      const prod = prev.products.find((p) => p.id === productId);
      const variant = prod?.variants.find((v) => v.id === variantId);
      return {
        ...prev,
        products: prev.products.map((p) =>
          p.id !== productId
            ? p
            : {
                ...p,
                variants: p.variants.map((v) =>
                  v.id === variantId ? { ...v, stock: Math.max(0, v.stock + delta) } : v
                ),
              }
        ),
        auditLogs: logAudit(
          prev,
          "STOCK_ADJUSTED",
          `${prod?.name ?? productId} (${variant?.size ?? ""}) ${delta >= 0 ? "+" : ""}${delta}`
        ),
      };
    });
    showToast("Stock updated");
  };

  const deleteProduct = (id: string) => {
    setState((prev) => {
      const target = prev.products.find((p) => p.id === id);
      return {
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
        auditLogs: logAudit(prev, "PRODUCT_DELETED", target?.name ?? id),
      };
    });
    showToast("Product deleted");
  };

  const addCollection = (col: Omit<Collection, "id">) => {
    setState((prev) => ({
      ...prev,
      collections: [
        {
          ...col,
          title: cleanText(col.title, 100),
          bannerUrl: isSafeAssetUrl(col.bannerUrl) ? col.bannerUrl : "/images/editorial-lookbook-2.jpg",
          id: `col-${Date.now()}`,
        },
        ...prev.collections,
      ],
      auditLogs: logAudit(prev, "COLLECTION_CREATED", col.title),
    }));
    showToast("Drop / collection created");
  };

  const updateCollection = (id: string, patch: Partial<Collection>) => {
    setState((prev) => ({
      ...prev,
      collections: prev.collections.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      auditLogs: logAudit(prev, "COLLECTION_UPDATED", patch.title ?? id),
    }));
    showToast("Drop updated");
  };

  /**
   * Updates order status in Supabase via atomic RPC `admin_set_order_status`.
   * Also mirrors stock deduction/restoration into local catalog state immediately
   * so stock counters on the storefront & admin dashboard stay in sync!
   */
  const changeOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    const prevOrder = orders.find((o) => o.id === orderId);
    const updated = await updateOrderStatusInSupabase(orderId, newStatus);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));

    if (prevOrder && !prevOrder.stockDeducted && updated.stockDeducted) {
      // Stock was just deducted on Payment received
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => {
          const matched = updated.items.filter((i) => i.productId === p.id || i.productName === p.name);
          if (matched.length === 0) return p;
          return {
            ...p,
            variants: p.variants.map((v) => {
              const qty = matched
                .filter((m) => m.size === v.size && (!m.colour || m.colour === v.colour))
                .reduce((s, m) => s + m.quantity, 0);
              return qty > 0 ? { ...v, stock: Math.max(0, v.stock - qty) } : v;
            }),
          };
        }),
        auditLogs: logAudit(prev, "PAYMENT_RECEIVED", `${updated.orderNumber} (stock deducted)`),
      }));
      showToast(`Payment received — stock deducted for ${updated.orderNumber}`);
    } else if (prevOrder && prevOrder.stockDeducted && !updated.stockDeducted) {
      // Stock was just restored on Cancel
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => {
          const matched = updated.items.filter((i) => i.productId === p.id || i.productName === p.name);
          if (matched.length === 0) return p;
          return {
            ...p,
            variants: p.variants.map((v) => {
              const qty = matched
                .filter((m) => m.size === v.size && (!m.colour || m.colour === v.colour))
                .reduce((s, m) => s + m.quantity, 0);
              return qty > 0 ? { ...v, stock: v.stock + qty } : v;
            }),
          };
        }),
        auditLogs: logAudit(prev, "ORDER_CANCELLED", `${updated.orderNumber} (stock restored)`),
      }));
      showToast(`Order cancelled — stock restored for ${updated.orderNumber}`);
    } else {
      setState((prev) => ({
        ...prev,
        auditLogs: logAudit(prev, "ORDER_STATUS", `${updated.orderNumber} → ${newStatus}`),
      }));
      showToast(`Order ${updated.orderNumber} updated`);
    }
  };

  const saveOrderMeta = async (
    orderId: string,
    patch: { internalNotes?: string; trackingNumber?: string; courier?: string }
  ) => {
    const updated = await updateOrderMetaInSupabase(orderId, patch);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    showToast("Order details saved");
  };

  const removeOrder = async (orderId: string) => {
    await deleteOrderInSupabase(orderId);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    showToast("Order deleted");
  };

  const submitReview = (rev: Omit<Review, "id" | "status" | "createdAt">) => {
    const newRev: Review = {
      ...rev,
      customerName: cleanText(rev.customerName, 80),
      title: cleanText(rev.title, 120),
      body: cleanText(rev.body, 1200),
      verifiedPurchase: false,
      id: `rev-${Date.now()}`,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, reviews: [newRev, ...prev.reviews] }));
    showToast("Review submitted — pending approval.");
  };

  const moderateReview = (id: string, status: ReviewStatus, adminReply?: string) => {
    setState((prev) => {
      const rev = prev.reviews.find((r) => r.id === id);
      return {
        ...prev,
        reviews: prev.reviews.map((r) =>
          r.id === id
            ? {
                ...r,
                status,
                ...(adminReply !== undefined ? { adminReply: cleanText(adminReply, 400) } : {}),
              }
            : r
        ),
        auditLogs: logAudit(prev, `REVIEW_${status.toUpperCase()}`, rev?.productName ?? id),
      };
    });
    showToast(`Review ${status}`);
  };

  const addCoupon = (coupon: Omit<Coupon, "id" | "usedCount">) => {
    const cleanCode = cleanText(coupon.code, 32).toUpperCase();
    setState((prev) => ({
      ...prev,
      coupons: [{ ...coupon, code: cleanCode, id: `cpn-${Date.now()}`, usedCount: 0 }, ...prev.coupons],
      auditLogs: logAudit(prev, "COUPON_CREATED", cleanCode),
    }));
    showToast(`Coupon ${cleanCode} created`);
  };

  const toggleCoupon = (id: string) => {
    setState((prev) => {
      const c = prev.coupons.find((x) => x.id === id);
      return {
        ...prev,
        coupons: prev.coupons.map((x) => (x.id === id ? { ...x, active: !x.active } : x)),
        auditLogs: logAudit(prev, "COUPON_TOGGLED", c?.code ?? id),
      };
    });
  };

  const deleteCoupon = (id: string) => {
    setState((prev) => {
      const c = prev.coupons.find((x) => x.id === id);
      return {
        ...prev,
        coupons: prev.coupons.filter((x) => x.id !== id),
        auditLogs: logAudit(prev, "COUPON_DELETED", c?.code ?? id),
      };
    });
    showToast("Coupon removed");
  };

  const addArticle = (article: Omit<Article, "id" | "slug" | "publishedAt">) => {
    const title = cleanText(article.title, 140);
    setState((prev) => ({
      ...prev,
      articles: [
        {
          ...article,
          title,
          excerpt: cleanText(article.excerpt, 300),
          body: cleanText(article.body, 8000),
          coverUrl: isSafeAssetUrl(article.coverUrl) ? article.coverUrl : "/images/editorial-studio.jpg",
          id: `art-${Date.now()}`,
          slug: `${slugify(title)}-${Math.floor(Math.random() * 90 + 10)}`,
          publishedAt: new Date().toISOString(),
        },
        ...prev.articles,
      ],
      auditLogs: logAudit(prev, article.published ? "ARTICLE_PUBLISHED" : "ARTICLE_DRAFT", title),
    }));
    showToast(article.published ? "Article published" : "Article saved as draft");
  };

  const updateArticle = (id: string, patch: Partial<Article>) => {
    setState((prev) => ({
      ...prev,
      articles: prev.articles.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      auditLogs: logAudit(prev, "ARTICLE_UPDATED", patch.title ?? id),
    }));
    showToast("Article updated");
  };

  const deleteArticle = (id: string) => {
    setState((prev) => ({
      ...prev,
      articles: prev.articles.filter((a) => a.id !== id),
      auditLogs: logAudit(prev, "ARTICLE_DELETED", id),
    }));
    showToast("Article deleted");
  };

  const updateSiteContent = async (patch: Partial<SiteContent>) => {
    const nextContent = { ...state.siteContent, ...patch };
    setState((prev) => ({
      ...prev,
      siteContent: nextContent,
      auditLogs: logAudit(prev, "SETTINGS_UPDATED", Object.keys(patch).join(", ")),
    }));

    if (
      supabaseReady &&
      (patch.whatsappGreeting !== undefined || patch.whatsappShippingNote !== undefined)
    ) {
      await saveWhatsAppSettingsToSupabase({
        whatsappGreeting: nextContent.whatsappGreeting,
        whatsappShippingNote: nextContent.whatsappShippingNote,
      });
      try {
        sessionStorage.setItem(
          "hinc_wa_settings_v1",
          JSON.stringify({
            ts: Date.now(),
            whatsappGreeting: nextContent.whatsappGreeting,
            whatsappShippingNote: nextContent.whatsappShippingNote,
          })
        );
      } catch {
        // Ignore storage errors
      }
    }
    showToast("Settings saved");
  };

  const addStaff = (member: Omit<StaffAccount, "id">) => {
    const cleanEmail = cleanText(member.email, 254).toLowerCase();
    setState((prev) => ({
      ...prev,
      staff: [
        ...prev.staff,
        { ...member, fullName: cleanText(member.fullName, 100), email: cleanEmail, id: `staff-${Date.now()}` },
      ],
      auditLogs: logAudit(prev, "STAFF_INVITED", cleanEmail),
    }));
    showToast("Staff account added");
  };

  const toggleStaff = (id: string) => {
    setState((prev) => {
      const m = prev.staff.find((s) => s.id === id);
      return {
        ...prev,
        staff: prev.staff.map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
        auditLogs: logAudit(prev, "STAFF_TOGGLED", m?.email ?? id),
      };
    });
  };

  const logoutAdmin = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      // ignore network errors
    }
    setAdminSession(null);
    setOrders([]);
  };

  const resetDemoData = () => {
    setState(DEFAULT_CATALOG_STATE);
    localStorage.removeItem(CATALOG_STORAGE_KEY);
    showToast("Catalog data reset to defaults");
  };

  const cartCount = useMemo(() => state.cart.reduce((sum, i) => sum + i.quantity, 0), [state.cart]);

  const cartSubtotalPaise = useMemo(
    () =>
      state.cart.reduce((sum, i) => {
        const liveProd = state.products.find((p) => p.id === i.productId);
        const unit = liveProd ? getEffectivePricePaise(liveProd) : i.unitPricePaise;
        return sum + unit * i.quantity;
      }, 0),
    [state.cart, state.products]
  );

  const newOrdersCount = useMemo(
    () => orders.filter((o) => o.status === "new").length,
    [orders]
  );

  const value: StoreContextValue = {
    ...state,
    hydrated,
    supabaseReady,
    orders,
    ordersLoading,
    ordersError,
    refreshOrders,
    newOrdersCount,
    buyNowItem,
    setBuyNowItem,
    adminSession,
    adminAuthChecked,
    refreshAdminSession,
    setAdminSession,
    isCartOpen,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    toast,
    showToast,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotalPaise,
    toggleWishlist,
    joinWaitlist,
    subscribeNewsletter,
    addProduct,
    updateProduct,
    duplicateProduct,
    restockVariant,
    deleteProduct,
    addCollection,
    updateCollection,
    changeOrderStatus,
    saveOrderMeta,
    removeOrder,
    submitReview,
    moderateReview,
    addCoupon,
    toggleCoupon,
    deleteCoupon,
    addArticle,
    updateArticle,
    deleteArticle,
    updateSiteContent,
    addStaff,
    toggleStaff,
    logoutAdmin,
    resetDemoData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
