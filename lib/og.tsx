import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { SITE_NAME } from "@/lib/site";

const FLOW = "#2f6bff", INK = "#050912";

/** ImageResponse reads TTF, so these are static cuts of the site's two faces. */
export async function ogFonts() {
  const [display, lettering] = await Promise.all([
    readFile(join(process.cwd(), "app/fonts/NationalPark-Card.ttf")),
    readFile(join(process.cwd(), "app/fonts/Lettering-Card.ttf")),
  ]);
  return [
    { name: "National Park", data: display, weight: 500 as const, style: "normal" as const },
    { name: "Lettering", data: lettering, weight: 400 as const, style: "normal" as const },
  ];
}

export const ogEngine = async () =>
  `data:image/jpeg;base64,${(await readFile(join(process.cwd(), "app/fonts/card-engine.jpg"))).toString("base64")}`;

export interface OgCardProps {
  /** What kind of page this is. */
  eyebrow: string;
  title: string;
  lead: string;
  /** Second cell of the title block. */
  meta?: string;
  /** Data URI that fills the right of the card. */
  picture?: string;
}

/** Blueprint blue, with the footer's title block along the bottom. */
export function ogCard({ eyebrow, title, lead, meta, picture }: OgCardProps) {
  const size = title.length > 70 ? 54 : title.length > 46 ? 64 : title.length > 28 ? 78 : 96;
  const cell = { display: "flex", alignItems: "center", padding: "0 28px", height: "100%" } as const;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: FLOW, color: "#fff", fontFamily: "National Park", position: "relative" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori draws plain images only. */}
      {picture ? <img src={picture} alt="" width={744} height={558} style={{ position: "absolute", right: -60, top: 0 }} /> : null}
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", flex: 1, padding: "52px 60px 40px", width: picture ? 800 : 1120 }}>
        <div style={{ fontSize: size, lineHeight: .98, letterSpacing: -size * .038 }}>{title}</div>
        {lead ? <div style={{ fontSize: 28, lineHeight: 1.3, marginTop: 24, maxWidth: picture ? 560 : 900 }}>{lead.length > 170 ? `${lead.slice(0, lead.lastIndexOf(" ", 167))}…` : lead}</div> : null}
      </div>
      <div style={{ display: "flex", height: 84, background: "#fff", color: INK, fontFamily: "Lettering", fontSize: 26 }}>
        <div style={{ ...cell, fontFamily: "National Park", fontSize: 34, letterSpacing: -1.2, paddingLeft: 60 }}>{SITE_NAME}</div>
        <div style={{ ...cell, borderLeft: `2px solid ${INK}`, flex: 1 }}>{eyebrow}</div>
        {meta ? <div style={{ ...cell, borderLeft: `2px solid ${INK}` }}>{meta}</div> : null}
      </div>
    </div>
  );
}
