"use client";

import { supportHref } from "@/lib/support";

/** Last resort when even the page shell fails. Plain inline styles: global CSS isn't loaded here. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  const button = {
    display: "inline-block",
    padding: "14px 22px",
    borderRadius: 8,
    fontWeight: 700,
    fontSize: 14,
    textDecoration: "none",
    margin: 6,
    cursor: "pointer",
  } as const;
  return (
    <html lang="en-NG">
      <body
        style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#f5f7fa", color: "#0f1b2b" }}
      >
        <title>JaraCharge</title>
        <main style={{ maxWidth: 520, margin: "0 auto", padding: "96px 20px", textAlign: "center" }}>
          <p style={{ fontWeight: 800, fontSize: 20, color: "#14243a" }}>JaraCharge</p>
          <h1 style={{ fontSize: 26, margin: "28px 0 10px" }}>The store didn&apos;t load</h1>
          <p style={{ color: "#5f6e80", lineHeight: 1.6 }}>
            It&apos;s on our side. Try again in a moment, or send us your order on WhatsApp.
          </p>
          <div style={{ marginTop: 24 }}>
            <button
              type="button"
              onClick={() => retry()}
              style={{ ...button, border: 0, background: "#14243a", color: "#fff" }}
            >
              Try again
            </button>
            <a href={supportHref()} style={{ ...button, background: "#25D366", color: "#06280f" }}>
              WhatsApp us
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
