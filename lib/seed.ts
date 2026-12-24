import type {
  Article,
  Collection,
  Coupon,
  Product,
  Review,
  SiteContent,
  StaffAccount,
} from "./types";
import {
  DEFAULT_WHATSAPP_GREETING,
  DEFAULT_WHATSAPP_SHIPPING_NOTE,
} from "./whatsapp";

const APPAREL_SIZE_CHART = [
  { size: "S", chest: '44"', length: '27"', shoulder: '21"' },
  { size: "M", chest: '46"', length: '28"', shoulder: '22"' },
  { size: "L", chest: '48"', length: '29"', shoulder: '23"' },
  { size: "XL", chest: '50"', length: '30"', shoulder: '24"' },
];

const CARGO_SIZE_CHART = [
  { size: "28", waist: '28"', inseam: '30"', length: '41"' },
  { size: "30", waist: '30"', inseam: '30.5"', length: '41.5"' },
  { size: "32", waist: '32"', inseam: '31"', length: '42"' },
  { size: "34", waist: '34"', inseam: '31.5"', length: '42.5"' },
];

const SHOE_SIZE_CHART = [
  { size: "UK 7", uk: "7", cm: "25.5" },
  { size: "UK 8", uk: "8", cm: "26.5" },
  { size: "UK 9", uk: "9", cm: "27.5" },
  { size: "UK 10", uk: "10", cm: "28.5" },
  { size: "UK 11", uk: "11", cm: "29.5" },
];

export const SEED_COLLECTIONS: Collection[] = [
  {
    id: "col-drop-01",
    slug: "drop-01",
    title: "DROP 01 — INK & VIOLET",
    subtitle: "FIRST CHAPTER",
    description:
      "Heavyweight 480 GSM fleece, raw pigment-washed jersey, articulated cargos, and sculpted footwear. Hand-numbered small batch.",
    bannerUrl: "/images/editorial-lookbook-1.jpg",
    dropNumber: "DROP 01",
    launchAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    isFeatured: true,
    status: "live",
  },
  {
    id: "col-drop-02",
    slug: "drop-02-night-shift",
    title: "DROP 02 — NIGHT SHIFT",
    subtitle: "UPCOMING RELEASE",
    description:
      "Reflective technical outerwear, washed heavyweight denim, and the second colourway of the V-01 Runner. Notify list open.",
    bannerUrl: "/images/editorial-lookbook-2.jpg",
    dropNumber: "DROP 02",
    launchAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 6 + 1000 * 60 * 60 * 9).toISOString(),
    isFeatured: true,
    status: "upcoming",
  },
  {
    id: "col-essentials",
    slug: "core-essentials",
    title: "CORE ESSENTIALS",
    subtitle: "PERMANENT ROTATION",
    description:
      "Year-round silhouettes built around our signature boxy block and pigment-dyed cotton jersey.",
    bannerUrl: "/images/editorial-studio.jpg",
    dropNumber: "CORE",
    launchAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
    isFeatured: false,
    status: "live",
  },
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: "prod-heavy-hoodie",
    slug: "heavy-hoodie",
    name: "Heavy Hoodie",
    category: "Hoodies",
    collectionId: "col-drop-01",
    collectionLabel: "DROP 01 · HOODIES",
    description:
      "Cut from 480 GSM brushed loopback cotton with a dropped shoulder and structured double-layer hood. Finished with our electric-violet embroidered mark on the chest and a raw hand-painted brush stroke across the back shoulders.",
    fabricCare: "100% combed cotton, 480 GSM · Enzyme washed · Cold wash inside out · Do not iron over print",
    pricePaise: 449900,
    salePricePaise: null,
    badge: "NEW",
    isFeatured: true,
    status: "published",
    images: [
      { id: "img-hh-1", url: "/images/product-heavy-hoodie.jpg", alt: "HINC Heavy Hoodie front view" },
      { id: "img-hh-2", url: "/images/product-heavy-hoodie-back.jpg", alt: "HINC Heavy Hoodie back brush stroke" },
      { id: "img-hh-3", url: "/images/editorial-lookbook-1.jpg", alt: "HINC Heavy Hoodie on model" },
    ],
    variants: [
      { id: "var-hh-s", size: "S", colour: "Obsidian", colourHex: "#0A0A0B", sku: "HINC-HH-BLK-S", stock: 12 },
      { id: "var-hh-m", size: "M", colour: "Obsidian", colourHex: "#0A0A0B", sku: "HINC-HH-BLK-M", stock: 5 },
      { id: "var-hh-l", size: "L", colour: "Obsidian", colourHex: "#0A0A0B", sku: "HINC-HH-BLK-L", stock: 3 },
      { id: "var-hh-xl", size: "XL", colour: "Obsidian", colourHex: "#0A0A0B", sku: "HINC-HH-BLK-XL", stock: 8 },
      { id: "var-hh-m-v", size: "M", colour: "Electric Violet", colourHex: "#7B1FFF", sku: "HINC-HH-VIO-M", stock: 4 },
      { id: "var-hh-l-v", size: "L", colour: "Electric Violet", colourHex: "#7B1FFF", sku: "HINC-HH-VIO-L", stock: 0 },
    ],
    sizeChart: APPAREL_SIZE_CHART,
    seoTitle: "Heavy Hoodie — Drop 01 | HINC",
    seoDescription: "480 GSM boxy oversized streetwear hoodie with electric violet brush-stroke artwork.",
    createdAt: "2026-12-10T10:00:00Z",
  },
  {
    id: "prod-oversized-tee",
    slug: "oversized-tee",
    name: "Oversized Tee",
    category: "Tees",
    collectionId: "col-drop-01",
    collectionLabel: "DROP 01 · TEES",
    description:
      "Boxy drop-shoulder tee in 280 GSM pigment-washed charcoal jersey. Features a thick, cracked-ink electric-violet stroke across the chest and reinforced 1.2\" ribbed collar that never loses structure.",
    fabricCare: "100% heavy cotton jersey, 280 GSM · Pre-shrunk · Gentle cold wash · Hang dry in shade",
    pricePaise: 219900,
    salePricePaise: 189900,
    badge: "NEW",
    isFeatured: true,
    status: "published",
    images: [
      { id: "img-ot-1", url: "/images/product-oversized-tee.jpg", alt: "HINC Oversized Tee front" },
      { id: "img-ot-2", url: "/images/editorial-studio.jpg", alt: "HINC studio print process" },
    ],
    variants: [
      { id: "var-ot-s", size: "S", colour: "Washed Charcoal", colourHex: "#2A2A2E", sku: "HINC-OT-CHR-S", stock: 18 },
      { id: "var-ot-m", size: "M", colour: "Washed Charcoal", colourHex: "#2A2A2E", sku: "HINC-OT-CHR-M", stock: 14 },
      { id: "var-ot-l", size: "L", colour: "Washed Charcoal", colourHex: "#2A2A2E", sku: "HINC-OT-CHR-L", stock: 2 },
      { id: "var-ot-xl", size: "XL", colour: "Washed Charcoal", colourHex: "#2A2A2E", sku: "HINC-OT-CHR-XL", stock: 7 },
      { id: "var-ot-m-p", size: "M", colour: "Paper White", colourHex: "#F6F4F8", sku: "HINC-OT-WHT-M", stock: 9 },
      { id: "var-ot-l-p", size: "L", colour: "Paper White", colourHex: "#F6F4F8", sku: "HINC-OT-WHT-L", stock: 6 },
    ],
    sizeChart: APPAREL_SIZE_CHART,
    seoTitle: "Oversized Tee — Drop 01 | HINC",
    seoDescription: "280 GSM pigment-washed drop-shoulder graphic tee from HINC Drop 01.",
    createdAt: "2026-12-11T10:00:00Z",
  },
  {
    id: "prod-cargo-pants",
    slug: "cargo-pants",
    name: "Cargo Pants",
    category: "Cargos",
    collectionId: "col-drop-01",
    collectionLabel: "DROP 01 · BOTTOMS",
    description:
      "Wide-leg technical parachute cargo engineered with gusseted knees, matte silver zipper pockets, and cinchable shock-cord hems so they stack effortlessly over chunky sneakers.",
    fabricCare: "Cotton-nylon ripstop · Water-repellent finish · Cold machine wash · Line dry",
    pricePaise: 389900,
    salePricePaise: null,
    badge: "LIMITED",
    isFeatured: true,
    status: "published",
    images: [
      { id: "img-cp-1", url: "/images/product-cargo-pants.jpg", alt: "HINC Cargo Pants matte black" },
      { id: "img-cp-2", url: "/images/editorial-lookbook-1.jpg", alt: "HINC Cargo Pants styled full body" },
    ],
    variants: [
      { id: "var-cp-28", size: "28", colour: "Obsidian", colourHex: "#0A0A0B", sku: "HINC-CP-BLK-28", stock: 6 },
      { id: "var-cp-30", size: "30", colour: "Obsidian", colourHex: "#0A0A0B", sku: "HINC-CP-BLK-30", stock: 11 },
      { id: "var-cp-32", size: "32", colour: "Obsidian", colourHex: "#0A0A0B", sku: "HINC-CP-BLK-32", stock: 3 },
      { id: "var-cp-34", size: "34", colour: "Obsidian", colourHex: "#0A0A0B", sku: "HINC-CP-BLK-34", stock: 5 },
    ],
    sizeChart: CARGO_SIZE_CHART,
    seoTitle: "Cargo Pants — Drop 01 | HINC",
    seoDescription: "Wide-leg technical matte black cargo pants with silver zipper hardware.",
    createdAt: "2026-12-12T10:00:00Z",
  },
  {
    id: "prod-runner-sneaker",
    slug: "runner-sneaker",
    name: "Runner Sneaker",
    category: "Sneakers",
    collectionId: "col-drop-01",
    collectionLabel: "DROP 01 · FOOTWEAR",
    description:
      "The V-01 Runner pairs layered full-grain matte leather and ballistic mesh over a custom dual-density sculpted sole. Hit with an electric-violet TPU stabilizer wing that catches light after dark.",
    fabricCare: "Leather & mesh upper · Molded EVA/rubber outsole · Spot clean with soft brush",
    pricePaise: 799900,
    salePricePaise: null,
    badge: "LOW STOCK",
    isFeatured: true,
    status: "published",
    images: [
      { id: "img-rs-1", url: "/images/product-runner-sneaker.jpg", alt: "HINC V-01 Runner Sneaker profile" },
      { id: "img-rs-2", url: "/images/editorial-lookbook-2.jpg", alt: "HINC Runner Sneaker street editorial" },
    ],
    variants: [
      { id: "var-rs-7", size: "UK 7", colour: "Ink / Violet", colourHex: "#7B1FFF", sku: "HINC-RS-IV-7", stock: 2 },
      { id: "var-rs-8", size: "UK 8", colour: "Ink / Violet", colourHex: "#7B1FFF", sku: "HINC-RS-IV-8", stock: 4 },
      { id: "var-rs-9", size: "UK 9", colour: "Ink / Violet", colourHex: "#7B1FFF", sku: "HINC-RS-IV-9", stock: 1 },
      { id: "var-rs-10", size: "UK 10", colour: "Ink / Violet", colourHex: "#7B1FFF", sku: "HINC-RS-IV-10", stock: 0 },
      { id: "var-rs-11", size: "UK 11", colour: "Ink / Violet", colourHex: "#7B1FFF", sku: "HINC-RS-IV-11", stock: 3 },
    ],
    sizeChart: SHOE_SIZE_CHART,
    seoTitle: "V-01 Runner Sneaker — Drop 01 | HINC",
    seoDescription: "Sculpted matte black and electric violet streetwear runner sneaker.",
    createdAt: "2026-12-13T10:00:00Z",
  },
  {
    id: "prod-bomber-jacket",
    slug: "obsidian-bomber-jacket",
    name: "Obsidian Bomber",
    category: "Outerwear",
    collectionId: "col-drop-01",
    collectionLabel: "DROP 01 · OUTERWEAR",
    description:
      "Cropped boxy flight bomber in heavy satin-nylon shell with concealed storm placket and our signature electric-violet quilted lining. Designed to layer directly over the Heavy Hoodie.",
    fabricCare: "100% heavyweight nylon shell · Quilted violet lining · Dry clean recommended",
    pricePaise: 649900,
    salePricePaise: 579900,
    badge: "LIMITED",
    isFeatured: true,
    status: "published",
    images: [
      { id: "img-bj-1", url: "/images/product-bomber-jacket.jpg", alt: "HINC Obsidian Bomber Jacket" },
      { id: "img-bj-2", url: "/images/editorial-studio.jpg", alt: "HINC fabric atelier" },
    ],
    variants: [
      { id: "var-bj-s", size: "S", colour: "Obsidian", colourHex: "#0A0A0B", sku: "HINC-BJ-BLK-S", stock: 5 },
      { id: "var-bj-m", size: "M", colour: "Obsidian", colourHex: "#0A0A0B", sku: "HINC-BJ-BLK-M", stock: 7 },
      { id: "var-bj-l", size: "L", colour: "Obsidian", colourHex: "#0A0A0B", sku: "HINC-BJ-BLK-L", stock: 4 },
      { id: "var-bj-xl", size: "XL", colour: "Obsidian", colourHex: "#0A0A0B", sku: "HINC-BJ-BLK-XL", stock: 2 },
    ],
    sizeChart: APPAREL_SIZE_CHART,
    seoTitle: "Obsidian Bomber Jacket — Drop 01 | HINC",
    seoDescription: "Cropped heavyweight nylon bomber jacket with violet quilted lining.",
    createdAt: "2026-12-14T10:00:00Z",
  },
  {
    id: "prod-high-top",
    slug: "studio-high-top",
    name: "Studio High-Top",
    category: "Sneakers",
    collectionId: "col-essentials",
    collectionLabel: "CORE · FOOTWEAR",
    description:
      "Architectural high-top silhouette crafted from distressed black suede over an off-white cupsole. Every pair features an individually hand-splashed electric-violet heel counter.",
    fabricCare: "Distressed suede upper · Vulcanized rubber sole · Use suede protector spray",
    pricePaise: 849900,
    salePricePaise: null,
    badge: "NEW",
    isFeatured: true,
    status: "published",
    images: [
      { id: "img-ht-1", url: "/images/product-high-top.jpg", alt: "HINC Studio High-Top Sneaker" },
      { id: "img-ht-2", url: "/images/editorial-lookbook-2.jpg", alt: "HINC footwear lookbook" },
    ],
    variants: [
      { id: "var-ht-7", size: "UK 7", colour: "Ink / Chalk", colourHex: "#F6F4F8", sku: "HINC-HT-IC-7", stock: 4 },
      { id: "var-ht-8", size: "UK 8", colour: "Ink / Chalk", colourHex: "#F6F4F8", sku: "HINC-HT-IC-8", stock: 6 },
      { id: "var-ht-9", size: "UK 9", colour: "Ink / Chalk", colourHex: "#F6F4F8", sku: "HINC-HT-IC-9", stock: 3 },
      { id: "var-ht-10", size: "UK 10", colour: "Ink / Chalk", colourHex: "#F6F4F8", sku: "HINC-HT-IC-10", stock: 5 },
    ],
    sizeChart: SHOE_SIZE_CHART,
    seoTitle: "Studio High-Top Sneaker | HINC",
    seoDescription: "Hand-splashed black suede architectural high-top sneaker.",
    createdAt: "2026-12-15T10:00:00Z",
  },
];

export const SEED_REVIEWS: Review[] = [
  {
    id: "rev-1",
    productId: "prod-heavy-hoodie",
    productName: "Heavy Hoodie",
    customerName: "Aarav Mehta",
    rating: 5,
    title: "Unreal GSM weight for the price",
    body: "Stands up on its own when you lay it flat. The violet stroke on the back looks hand-painted in person and the hood actually keeps its boxy shape.",
    photoUrls: ["/images/editorial-lookbook-1.jpg"],
    verifiedPurchase: true,
    status: "approved",
    adminReply: "Appreciate you Aarav — glad Drop 01 landed right.",
    createdAt: "2026-12-18T14:20:00Z",
  },
];

export const SEED_COUPONS: Coupon[] = [
  {
    id: "cpn-1",
    code: "HINC10",
    type: "percent",
    value: 10,
    minOrderPaise: 150000,
    usageLimit: 500,
    usedCount: 1,
    active: true,
    expiresAt: "2027-03-31T23:59:59Z",
  },
];

export const SEED_ARTICLES: Article[] = [
  {
    id: "art-1",
    slug: "how-the-brush-stroke-became-hinc",
    title: "How One Brush Stroke Became HINC",
    excerpt:
      "Inside the late-night studio session where we traded vector perfection for raw acrylic, heavy cotton, and electric violet pigment.",
    body: `Every streetwear label starts with a logo on a screen. We tried that for two weeks and hated every version of it. Nothing felt physical.\n\nOne midnight in the studio, we grabbed a flat hog-bristle brush, dipped it in matte black ink, and struck two raw diagonals across heavy cotton paper. One slash of electric violet across the center turned it into an H that looked like it was still wet.\n\nThat single physical artifact became the blueprint for Drop 01: keep everything quiet around one unmistakable mark. No clutter. No filler graphics. Just heavyweight 480 GSM fleece, technical ripstop, and sculpted footwear built to be worn hard and passed on.`,
    coverUrl: "/images/editorial-studio.jpg",
    tag: "BEHIND THE SCENES",
    author: "Bhavishya Sharma",
    readTime: "4 min read",
    published: true,
    publishedAt: "2026-12-08T12:00:00Z",
  },
];

export const SEED_STAFF: StaffAccount[] = [
  {
    id: "staff-1",
    fullName: "Bhavishya Sharma",
    email: "owner@hinc.in",
    role: "owner",
    active: true,
  },
];

export const SEED_SITE_CONTENT: SiteContent = {
  announcementBar: "NEW DROP • LIMITED STOCK • HINC FOR A REASON • ORDER ON WHATSAPP •",
  heroEyebrow: "DROP 01 — OUT NOW",
  heroWordmark: "HINC",
  heroTagline: "FOR A REASON",
  heroCta: "SHOP THE DROP",
  marqueeText: "NEW DROP • LIMITED STOCK • HINC FOR A REASON • ORDER ON WHATSAPP •",
  freeShippingThresholdPaise: 299900,
  flatShippingPaise: 14900,
  gstPercent: 12,
  instagramHandle: "@hincforareason",
  instagramUrl: "https://www.instagram.com/hincforareason/",
  supportEmail: "hello@hinc.in",
  shopName: "HINC — Sector 7, Faridabad",
  shopAddress: "Sector 7, Faridabad, Haryana, India",
  shopCity: "Faridabad, Haryana · Pan-India Shipping",
  shopHours: "Confirm store timings on WhatsApp",
  googleMapsUrl: "https://maps.app.goo.gl/SKRALbt2soM4oG1p7",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=Sector+7+Faridabad+Haryana&t=&z=15&ie=UTF8&iwloc=&output=embed",
  whatsappGreeting: DEFAULT_WHATSAPP_GREETING,
  whatsappShippingNote: DEFAULT_WHATSAPP_SHIPPING_NOTE,
};
