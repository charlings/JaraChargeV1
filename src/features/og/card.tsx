import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import type { ReactNode } from "react";

/* Shared parts of the link-preview images (WhatsApp, X, Facebook). 1200 × 630. */

export const ogSize = { width: 1200, height: 630 };
export const ogColors = {
  night: "#0b0c10",
  navy: "#09090b",
  blue: "#047857",
  stage: "#f1f5f9",
  slate: "#5b6779",
};

const fontFile = (name: string) => readFile(join(process.cwd(), "assets/fonts", name));

/**
 * Inter semibold ("Display") for headings, Inter medium for small text. The latin files have no ₦
 * sign, so prices set the sign in "Naira" (Inter's latin-ext file, which has it). See OgPrice.
 */
export async function ogFonts() {
  const [display, inter, interExt] = await Promise.all([
    fontFile("inter-latin-600-normal.woff"),
    fontFile("inter-latin-500-normal.woff"),
    fontFile("inter-latin-ext-500-normal.woff"),
  ]);
  return [
    { name: "Display", data: display, weight: 600 as const, style: "normal" as const },
    { name: "Inter", data: inter, weight: 500 as const, style: "normal" as const },
    { name: "Naira", data: interExt, weight: 500 as const, style: "normal" as const },
  ];
}

/** "₦15,000" with the sign in a font that has it. */
export function OgPrice({
  amount,
  size,
  color,
  strike = false,
}: {
  amount: number;
  size: number;
  color: string;
  strike?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        fontFamily: strike ? "Inter" : "Display",
        fontSize: size,
        color,
        textDecoration: strike ? "line-through" : "none",
      }}
    >
      <span style={{ fontFamily: "Naira", fontSize: size * 0.92 }}>₦</span>
      {amount.toLocaleString("en-NG")}
    </div>
  );
}

/**
 * A product or category photo as a PNG data URL (the image renderer can't read WebP).
 * Site paths (/sample/…) are read from /public; anything else is fetched. Null if it can't be had.
 */
export async function ogPhoto(src: string | null | undefined, width = 560): Promise<string | null> {
  if (!src) return null;
  try {
    let input: Buffer;
    if (src.startsWith("/")) {
      input = await readFile(join(process.cwd(), "public", src.split("?")[0]));
    } else {
      const res = await fetch(src, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) return null;
      input = Buffer.from(await res.arrayBuffer());
    }
    const png = await sharp(input)
      .resize({ width, height: width, fit: "inside", withoutEnlargement: true })
      .png()
      .toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

/** The wordmark: a bolt badge, then "Jara" in the text colour and "Charge" in brand blue. */
export function Wordmark({ color, size = 30 }: { color: string; size?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div
        style={{
          width: size * 1.2,
          height: size * 1.2,
          borderRadius: size * 0.3,
          background: ogColors.blue,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg
          width={size * 0.75}
          height={size * 0.75}
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
      </div>
      <div
        style={{ display: "flex", fontFamily: "Display", fontSize: size, color, letterSpacing: "-0.03em" }}
      >
        JaraCharge
      </div>
    </div>
  );
}

/** Dark card in the style of the home page hero: text on the left, a cut-out photo on the right. */
export function NightCard({ children, photo }: { children: ReactNode; photo: string | null }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: ogColors.night,
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: -80,
          top: 40,
          width: 640,
          height: 640,
          borderRadius: 9999,
          background: "radial-gradient(circle, rgba(57,120,246,0.35) 0%, rgba(57,120,246,0) 65%)",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 0 64px 72px",
          width: 700,
        }}
      >
        {children}
      </div>
      {photo && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 500,
            height: "100%",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" style={{ maxWidth: 440, maxHeight: 440, objectFit: "contain" }} />
        </div>
      )}
    </div>
  );
}
