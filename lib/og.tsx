import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { SITE_NAME } from "@/lib/site";

const VOID = "#050912", INK = "#eef3fd", EDGE = "1px solid #3b4c70";

/** ImageResponse reads TTF, so these are static cuts of Mona Sans (renamed, as its license asks) and B612 Mono. */
export async function ogFonts() {
  const [body, head, mono] = await Promise.all([
    readFile(join(process.cwd(), "app/fonts/Card-Text.ttf")),
    readFile(join(process.cwd(), "app/fonts/Card-Wide.ttf")),
    readFile(join(process.cwd(), "app/fonts/B612Mono-Card.ttf")),
  ]);
  return [
    { name: "Mona", data: body, weight: 500 as const, style: "normal" as const },
    { name: "Mona Wide", data: head, weight: 500 as const, style: "normal" as const },
    { name: "B612 Mono", data: mono, weight: 400 as const, style: "normal" as const },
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

/** The dark console, with a status row along the bottom. */
export function ogCard({ eyebrow, title, lead, meta, picture }: OgCardProps) {
  const size = title.length > 70 ? 46 : title.length > 46 ? 54 : title.length > 28 ? 66 : 80;
  const cell = { display: "flex", alignItems: "center", padding: "0 28px", height: "100%" } as const;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: VOID, color: INK, fontFamily: "Mona", position: "relative" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori draws plain images only. */}
      {picture ? <img src={picture} alt="" width={744} height={558} style={{ position: "absolute", right: -60, top: 0 }} /> : null}
      {picture ? <div style={{ position: "absolute", left: 515, top: 0, width: 150, height: 546, backgroundImage: `linear-gradient(90deg, ${VOID}, ${VOID}00)` }} /> : null}
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", flex: 1, padding: "52px 60px 40px", width: picture ? 800 : 1120 }}>
        <div style={{ fontFamily: "Mona Wide", fontSize: size, lineHeight: 1.06, letterSpacing: -size * .04 }}>{title}</div>
        {lead ? <div style={{ fontSize: 28, lineHeight: 1.3, marginTop: 24, maxWidth: picture ? 560 : 900 }}>{lead.length > 170 ? `${lead.slice(0, lead.lastIndexOf(" ", 167))}…` : lead}</div> : null}
      </div>
      <div style={{ display: "flex", height: 84, background: VOID, borderTop: EDGE, color: "#9dabc6", fontFamily: "B612 Mono", fontSize: 19 }}>
        <div style={{ ...cell, background: "#2f6bff", color: "#fff", fontFamily: "Mona", fontSize: 32, letterSpacing: -.8, paddingLeft: 60 }}>{SITE_NAME}</div>
        <div style={{ ...cell, borderLeft: EDGE, flex: 1 }}>{eyebrow}</div>
        {meta ? <div style={{ ...cell, borderLeft: EDGE }}>{meta}</div> : null}
      </div>
    </div>
  );
}
