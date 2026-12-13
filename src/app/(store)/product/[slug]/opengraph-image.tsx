import { ImageResponse } from "next/og";
import { getProductBySlug } from "@/features/catalog/queries";
import { ogColors, OgPrice, ogFonts, ogPhoto, ogSize, Wordmark } from "@/features/og/card";

export const alt = "A product at JaraCharge";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  const [fonts, photo] = await Promise.all([ogFonts(), ogPhoto(product?.imageUrl, 900)]);
  const name = product?.name ?? "JaraCharge";
  const nameSize = name.length > 48 ? 44 : name.length > 30 ? 52 : 62;

  return new ImageResponse(
    <div
      style={{ width: "100%", height: "100%", display: "flex", background: "white", padding: 56, gap: 56 }}
    >
      <div
        style={{
          width: 518,
          height: 518,
          borderRadius: 28,
          background: ogColors.stage,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {photo && <img src={photo} alt="" style={{ maxWidth: 430, maxHeight: 430, objectFit: "contain" }} />}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flex: 1,
          paddingTop: 8,
        }}
      >
        <Wordmark color={ogColors.navy} />
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {product?.categoryName && (
            <div style={{ display: "flex", fontFamily: "Inter", fontSize: 24, color: ogColors.slate }}>
              {product.categoryName}
            </div>
          )}
          <div
            style={{
              display: "flex",
              fontFamily: "Display",
              letterSpacing: "-0.03em",
              fontSize: nameSize,
              lineHeight: 1.08,
              color: ogColors.navy,
            }}
          >
            {name}
          </div>
          {product && (
            <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
              <OgPrice amount={product.price} size={54} color={ogColors.navy} />
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <OgPrice amount={product.compareAtPrice} size={30} color={ogColors.slate} strike />
              )}
            </div>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 44, height: 6, borderRadius: 3, background: ogColors.blue }} />
          <div style={{ display: "flex", fontFamily: "Inter", fontSize: 24, color: ogColors.slate }}>
            Checked before it ships.
          </div>
        </div>
      </div>
    </div>,
    { ...size, fonts },
  );
}
