import localFont from "next/font/local";
import type { ReactNode } from "react";

import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

import "./site.css";
import "./pages.css";
import "./library.css";

/** The lettering milled into data plates and drawn on old blueprints. */
const lettering = localFont({ src: "./lettering.woff2", variable: "--lettering", display: "swap" });
const face = localFont({ src: "./national-park.woff2", variable: "--face", weight: "200 800", display: "swap" });

/**
 * The marketing site's chrome. A route group rather than the root layout so
 * `app/gov` can carry its own header and footer without a host check in here —
 * reading `headers()` in a layout would make every page on the site dynamic.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`marketing ${face.variable} ${lettering.variable}`}>
      <SiteHeader />

      {/* One `main` per layout, so the skip link resolves on every route.
          Pages compose sections only. */}
      <main id="main">{children}</main>

      <SiteFooter />
    </div>
  );
}
