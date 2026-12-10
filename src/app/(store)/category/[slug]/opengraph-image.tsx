import { ImageResponse } from "next/og";
import { getCategory } from "@/features/catalog/queries";
import { NightCard, ogFonts, ogPhoto, ogSize, Wordmark } from "@/features/og/card";

export const alt = "A JaraCharge category";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategory(slug);
  const [fonts, photo] = await Promise.all([ogFonts(), ogPhoto(category?.imageUrl, 880)]);
  const name = category?.name ?? "Shop";
  return new ImageResponse(
    <NightCard photo={photo}>
      <Wordmark color="white" size={34} />
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div
          style={{
            display: "flex",
            fontFamily: "Manrope",
            fontSize: name.length > 18 ? 64 : 80,
            lineHeight: 1.02,
            color: "white",
            textTransform: "uppercase",
          }}
        >
          {name}
        </div>
        {category?.blurb && (
          <div
            style={{
              display: "flex",
              fontFamily: "Inter",
              fontSize: 30,
              color: "rgba(255,255,255,0.72)",
              maxWidth: 560,
            }}
          >
            {category.blurb}
          </div>
        )}
      </div>
      <div style={{ display: "flex", fontFamily: "Inter", fontSize: 24, color: "rgba(255,255,255,0.6)" }}>
        Checked before it ships. Delivery across Nigeria.
      </div>
    </NightCard>,
    { ...size, fonts },
  );
}
