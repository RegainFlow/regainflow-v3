import { ImageResponse } from "next/og";

import { ogCard, ogEngine, ogFonts } from "@/lib/og";
import { POSITIONING } from "@/lib/site";

export const alt = "RegainFlow, historical intelligence for manufacturers";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";


export default async function Image() {
  return new ImageResponse(
    ogCard({
      eyebrow: "Inspection, repair, test and service records",
      title: POSITIONING,
      lead: "",
      picture: await ogEngine(),
    }),
    { ...size, fonts: await ogFonts() },
  );
}
