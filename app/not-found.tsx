import type { Metadata } from "next";

import NotFoundContent from "@/components/NotFoundContent";

import SiteLayout from "./(site)/layout";

export const metadata: Metadata = { title: "Page not found" };

/**
 * An address that matches no route at all. That case is handled at the root,
 * above the `(site)` group, so the site layout is added here by hand.
 * `app/(site)/not-found.tsx` covers `notFound()` thrown by a page, where the
 * layout is already present.
 *
 * The gov host never reaches this: `proxy.ts` sends every unknown gov path to
 * the main site first.
 */
export default function NotFound() {
  return <SiteLayout><NotFoundContent /></SiteLayout>;
}
