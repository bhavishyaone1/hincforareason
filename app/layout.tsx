import type { Metadata, Viewport } from "next";
import { Anton, Inter } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { ToastHost } from "@/components/ui/ToastHost";

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://hincforareason.vercel.app";

export const viewport: Viewport = {
  themeColor: "#0A0A0B",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "HINC — For A Reason | Streetwear & Footwear",
    template: "%s | HINC",
  },
  description:
    "Raw, loud, heavyweight streetwear clothing and sculpted footwear from @hincforareason in Sector 7, Faridabad. Limited drops engineered in Ink & Electric Violet.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "HINC — For A Reason",
    description:
      "Limited streetwear drops, heavyweight fleece, and sculpted footwear. Customization available · Sector 7, Faridabad.",
    url: SITE_URL,
    siteName: "HINC — For A Reason",
    type: "website",
    images: [{ url: "/images/editorial-lookbook-1.jpg", width: 1200, height: 630, alt: "HINC — For A Reason" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "HINC — For A Reason",
    description: "Limited streetwear drops, heavyweight fleece, and sculpted footwear.",
    images: ["/images/editorial-lookbook-1.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${anton.variable} ${inter.variable}`}>
      <body className="bg-[#0A0A0B] text-[#F6F4F8] antialiased selection:bg-[#7B1FFF] selection:text-white">
        <StoreProvider>
          <div className="grain-overlay" aria-hidden="true" />
          <CustomCursor />
          {children}
          <ToastHost />
        </StoreProvider>
      </body>
    </html>
  );
}
