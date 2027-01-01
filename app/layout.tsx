import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";

import { organizationJsonLd, serializeJsonLd, websiteJsonLd } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

import "./globals.css";

// Keep the Latin web fonts with the site so preview builds are self-contained.
const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk-latin.woff2",
  weight: "400 600",
  display: "swap",
  variable: "--font-space-grotesk",
});

const ibmPlexMono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-latin-400.woff2", weight: "400" },
    { path: "./fonts/ibm-plex-mono-latin-500.woff2", weight: "500" },
  ],
  display: "swap",
  variable: "--font-ibm-plex-mono",
});

const TITLE = "RegainFlow | Historical intelligence for manufacturers";
// Under 160 characters: it is the home page's search snippet and the fallback
// for any page that sets none, and Google truncates past that.
const DESCRIPTION =
  "We connect decades of inspection, repair and service records so manufacturers can see what happened before and whether it applies to the part in hand.";

/**
 * `viewportFit` is deliberately left at its default rather than set to
 * `"cover"`. Cover is all-or-nothing: `env(safe-area-inset-*)` reads 0 without
 * it, and turning it on makes every edge-touching surface — the shell, the
 * marquee, the watermark, the sticky header — responsible for its own inset, or
 * hero copy runs under the notch in landscape. Nothing here needs to reach the
 * physical edge, and with `themeColor` matching Void the default letterbox is
 * invisible.
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f2f5fa",
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  // No `alternates.canonical` here. A canonical in the root layout is inherited
  // by every page that sets none, so the thank-you and newsletter pages all
  // claimed to be the home page. Each page states its own (`pageMetadata`), and
  // the home page does in `app/(site)/page.tsx`.
  // Without these Google will not use a large image or a full-length snippet,
  // which is most of what a mobile result is.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  // `black`, not `black-translucent`: translucent puts content behind the
  // status bar, which is the standalone-mode equivalent of the `viewport-fit`
  // decision above, and would slide the sticky header under the clock.
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: "black",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    siteName: SITE_NAME,
    url: SITE_URL,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${ibmPlexMono.variable}`}
      // Declares the `scroll-behavior: smooth` that `globals.css` sets, so Next
      // can suppress it during route transitions. Without this a navigation
      // animates the scroll back to the top instead of arriving there, which
      // reads as lag on every link — the smooth scroll is wanted for in-page
      // anchors only.
      data-scroll-behavior="smooth"
    >
      <body>
        <a href="#main" className="rf-skip-link">
          Skip to content
        </a>

        {/* Chrome lives one level down, per route group: `(site)` carries the
            marketing header and footer, `gov` its own lean pair for
            gov.regainflow.com. Each group renders the one `main#main`, so the
            skip link above resolves on every route. */}
        {children}

        {/* Static, RegainFlow-authored structured data. `serializeJsonLd`
            escapes `<` so no copy change can close the tag early. The site node
            is separate from the organization node so per-page graphs can
            reference either by `@id`. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(organizationJsonLd()),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(websiteJsonLd()),
          }}
        />
      </body>
    </html>
  );
}
