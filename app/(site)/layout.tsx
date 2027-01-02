import localFont from "next/font/local";
import type { ReactNode } from "react";

import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

import "./site.css";
import "./pages.css";
import "./library.css";

/** Mona Sans, with its width axis: wide for headings, normal for reading. */
const face = localFont({ src: "./mona-sans.woff2", variable: "--face", weight: "200 900", display: "swap", declarations: [{ prop: "font-stretch", value: "75% 125%" }] });
/** B612 Mono, drawn for aircraft cockpit displays. Labels and serial numbers only. */
const mono = localFont({ src: "./b612-mono.woff2", variable: "--mono", weight: "400", display: "swap" });

/**
 * The marketing site's chrome. A route group rather than the root layout so
 * `app/gov` can carry its own header and footer without a host check in here —
 * reading `headers()` in a layout would make every page on the site dynamic.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`marketing ${face.variable} ${mono.variable}`}>
      <SiteHeader />

      {/* One `main` per layout, so the skip link resolves on every route.
          Pages compose sections only. */}
      <main id="main">{children}</main>

      <SiteFooter />
    </div>
  );
}
