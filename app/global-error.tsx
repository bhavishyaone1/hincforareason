"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ background: "#0A0A0B", color: "#F6F4F8", fontFamily: "system-ui, sans-serif", margin: 0 }}>
        <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px", textAlign: "center" }}>
          <p style={{ fontSize: "11px", letterSpacing: "0.24em", textTransform: "uppercase", color: "#B65CFF", fontWeight: 700 }}>
            HINC Store
          </p>
          <h1 style={{ fontSize: "36px", margin: "12px 0 8px", textTransform: "uppercase" }}>
            Reload Required
          </h1>
          <p style={{ maxWidth: "420px", fontSize: "14px", color: "#8A8A93", lineHeight: 1.6 }}>
            A newer version of the site is running. Click below to clear the stale tab and load cleanly.
          </p>
          <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{ background: "#7B1FFF", color: "#fff", border: "none", padding: "12px 24px", fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", cursor: "pointer" }}
            >
              Hard Reload
            </button>
            <button
              type="button"
              onClick={() => reset()}
              style={{ background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,0.25)", padding: "12px 24px", fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", cursor: "pointer" }}
            >
              Retry
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
