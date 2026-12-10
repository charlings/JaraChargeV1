import { ImageResponse } from "next/og";
import { cutouts } from "@/features/catalog/photos";
import { NightCard, ogColors, ogFonts, ogPhoto, ogSize, Wordmark } from "@/features/og/card";

export const alt = "JaraCharge: everything your workspace needs, checked before it ships";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  const [fonts, photo] = await Promise.all([ogFonts(), ogPhoto(cutouts.heroHeadphones, 880)]);
  return new ImageResponse(
    <NightCard photo={photo}>
      <Wordmark color="white" size={34} />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontFamily: "Manrope",
          fontSize: 60,
          lineHeight: 1.02,
          color: "white",
          textTransform: "uppercase",
        }}
      >
        <span>Everything your</span>
        <span>workspace needs.</span>
        <span style={{ color: ogColors.blue }}>Fully charged.</span>
      </div>
      <div style={{ display: "flex", fontFamily: "Inter", fontSize: 26, color: "rgba(255,255,255,0.72)" }}>
        Remote work gear, checked before it ships.
      </div>
    </NightCard>,
    { ...size, fonts },
  );
}
