import localFont from "next/font/local";
import type { ReactNode } from "react";

import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

import "./site.css";
import "./pages.css";
import "./library.css";

/** Pixel type for labels and for the characters the machines are typed in. */
const pixel = localFont({ src: "./departure-mono.woff2", variable: "--pixel", display: "swap" });
const martian = localFont({ src: "./martian-mono.woff2", variable: "--martian", weight: "100 800", display: "swap", declarations: [{ prop: "font-stretch", value: "75% 112.5%" }] });
const face = localFont({ src: "./saira.woff2", variable: "--face", weight: "100 900", display: "swap" });

/**
 * The marketing site's chrome. A route group rather than the root layout so
 * `app/gov` can carry its own header and footer without a host check in here —
 * reading `headers()` in a layout would make every page on the site dynamic.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`marketing ${face.variable} ${martian.variable} ${pixel.variable}`}>
      <SiteHeader />

      {/* One `main` per layout, so the skip link resolves on every route.
          Pages compose sections only. */}
      <main id="main">{children}</main>

      <SiteFooter />
    </div>
  );
}
