import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "HINC — For A Reason | Streetwear & Footwear",
  description:
    "Raw, loud, heavyweight streetwear clothing and sculpted footwear from @hincforareason. Limited drops engineered in Ink & Electric Violet.",
  openGraph: {
    title: "HINC — For A Reason",
    description: "Limited streetwear drops, heavyweight fleece, and sculpted footwear.",
    type: "website",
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
