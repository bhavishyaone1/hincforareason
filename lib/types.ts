export type ProductStatus = "draft" | "published";

export type OrderStatus =
  | "new"
  | "contacted"
  | "payment_received"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; darkBadgeClass: string }
> = {
  new: {
    label: "New",
    badgeClass: "bg-[#7B1FFF] text-white",
    darkBadgeClass: "bg-[#7B1FFF] text-white",
  },
  contacted: {
    label: "Contacted",
    badgeClass: "bg-sky-100 text-sky-900 border border-sky-300",
    darkBadgeClass: "bg-sky-500/20 text-sky-300",
  },
  payment_received: {
    label: "Payment received",
    badgeClass: "bg-emerald-600 text-white",
    darkBadgeClass: "bg-emerald-500/20 text-emerald-300",
  },
  packed: {
    label: "Packed",
    badgeClass: "bg-indigo-100 text-indigo-900 border border-indigo-300",
    darkBadgeClass: "bg-indigo-500/25 text-indigo-200",
  },
  shipped: {
    label: "Shipped",
    badgeClass: "bg-purple-100 text-purple-900 border border-purple-300",
    darkBadgeClass: "bg-purple-500/25 text-purple-200",
  },
  delivered: {
    label: "Delivered",
    badgeClass: "bg-black/10 text-[#0A0A0B]",
    darkBadgeClass: "bg-white/15 text-white",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-red-100 text-red-800 border border-red-300",
    darkBadgeClass: "bg-red-500/20 text-red-300",
  },
};

export type CouponType = "percent" | "flat" | "free_shipping" | "first_order";
export type ReviewStatus = "pending" | "approved" | "hidden";
export type AdminRole = "owner" | "staff";

export interface ProductVariant {
  id: string;
  size: string;
  colour: string;
  colourHex: string;
  sku: string;
  stock: number;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
}

export interface SizeChartRow {
  size: string;
  chest?: string;
  length?: string;
  shoulder?: string;
  waist?: string;
  inseam?: string;
  uk?: string;
  cm?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: "Hoodies" | "Tees" | "Cargos" | "Outerwear" | "Sneakers" | "Accessories";
  collectionId: string;
  collectionLabel: string;
  description: string;
  fabricCare: string;
  pricePaise: number;
  salePricePaise: number | null;
  badge?: "NEW" | "LIMITED" | "LOW STOCK" | "SOLD OUT" | "";
  isFeatured: boolean;
  status: ProductStatus;
  images: ProductImage[];
  videoUrl?: string;
  variants: ProductVariant[];
  sizeChart: SizeChartRow[];
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
}

export interface Collection {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  bannerUrl: string;
  dropNumber: string;
  launchAt: string;
  isFeatured: boolean;
  status: "live" | "upcoming" | "archive";
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  customerEmail?: string;
  rating: number;
  title: string;
  body: string;
  photoUrls: string[];
  verifiedPurchase: boolean;
  status: ReviewStatus;
  adminReply?: string;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  minOrderPaise: number;
  usageLimit: number | null;
  usedCount: number;
  active: boolean;
  expiresAt?: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  coverUrl: string;
  tag: string;
  author: string;
  readTime: string;
  published: boolean;
  publishedAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  imageUrl?: string;
  size: string;
  colour: string;
  quantity: number;
  unitPricePaise: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string; // 10-digit Indian phone
  customerAddress: string;
  customerPincode: string;
  customerNote?: string;
  status: OrderStatus;
  stockDeducted: boolean;
  totalPaise: number;
  trackingNumber?: string;
  courier?: string;
  internalNotes?: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt?: string;
}

export interface StaffAccount {
  id: string;
  fullName: string;
  email: string;
  role: AdminRole;
  active: boolean;
}

export interface SiteContent {
  announcementBar: string;
  heroEyebrow: string;
  heroWordmark: string;
  heroTagline: string;
  heroCta: string;
  marqueeText: string;
  freeShippingThresholdPaise: number;
  flatShippingPaise: number;
  gstPercent: number;
  instagramHandle: string;
  instagramUrl: string;
  supportEmail: string;
  shopName: string;
  shopAddress: string;
  shopCity: string;
  shopHours: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  whatsappGreeting: string;
  whatsappShippingNote: string;
}

export interface AuditLogEntry {
  id: string;
  actorEmail: string;
  actorRole: AdminRole;
  action: string;
  target: string;
  createdAt: string;
}

export interface CartItem {
  key: string; // productId::size::colour
  productId: string;
  slug: string;
  name: string;
  imageUrl: string;
  size: string;
  colour: string;
  unitPricePaise: number;
  quantity: number;
  maxStock: number;
}
