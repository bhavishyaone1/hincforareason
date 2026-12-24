import { ImageResponse } from "next/og";
import { SEED_PRODUCTS } from "@/lib/seed";
import { formatExactINR, getEffectivePricePaise } from "@/lib/utils";

export const runtime = "nodejs";
export const alt = "HINC Product Preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = SEED_PRODUCTS.find((p) => p.slug === slug);
  const title = product ? product.name.toUpperCase() : "HINC DROP 01";
  const category = product ? product.collectionLabel : "FOR A REASON";
  const price = product ? formatExactINR(getEffectivePricePaise(product)) : "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0A0A0B",
          backgroundImage:
            "radial-gradient(circle at 85% 25%, rgba(123, 31, 255, 0.45), transparent 50%)",
          color: "#F6F4F8",
          padding: "64px",
          fontFamily: "sans-serif",
          border: "8px solid #7B1FFF",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: 44,
              fontWeight: 900,
              letterSpacing: "-0.02em",
            }}
          >
            HINC
          </span>
          <span
            style={{
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "0.24em",
              color: "#B65CFF",
            }}
          >
            {category}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              fontSize: 88,
              fontWeight: 900,
              lineHeight: 0.94,
              letterSpacing: "-0.03em",
            }}
          >
            {title}
          </div>
          {price && (
            <div style={{ fontSize: 42, fontWeight: 700, color: "#B65CFF" }}>
              {price}
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid rgba(255,255,255,0.16)",
            paddingTop: 24,
          }}
        >
          <span style={{ fontSize: 22, color: "#8A8A93", letterSpacing: "0.14em" }}>
            @HINCFORAREASON · ORDER ON WHATSAPP
          </span>
          <span
            style={{
              backgroundColor: "#25D366",
              color: "#0A0A0B",
              padding: "10px 24px",
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: "0.12em",
            }}
          >
            BUY NOW →
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
