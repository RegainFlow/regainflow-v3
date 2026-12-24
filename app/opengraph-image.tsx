import { ImageResponse } from "next/og";

import { ogCard, ogFonts } from "@/lib/og";
import { POSITIONING, SITE_NAME } from "@/lib/site";

export const alt = "RegainFlow, software and AI engineering";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";


export default async function Image() {
  return new ImageResponse(
    ogCard({
      eyebrow: POSITIONING,
      title: SITE_NAME,
      lead: "We own the fix.",
    }),
    { ...size, fonts: await ogFonts() },
  );
}
