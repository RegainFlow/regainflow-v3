import type { RfEvent } from "@/lib/analytics/events";
import { SECTORS } from "@/lib/content/sectors";

export const SITE_NAME = "RegainFlow";

export const SITE_URL = "https://www.regainflow.com";

export const CONTACT_EMAIL = "contact@regainflow.com";

/** Primary destination for every conversion on the site. */
export const FREE_ASSESSMENT_HREF =
  "https://cal.com/regainflow/free-assessment";

/**
 * The capability statement, hosted on Supabase storage. The document a federal,
 * defense, or law-enforcement buyer asks for by name, so it gets a real route
 * out of the nav rather than living only in an email attachment.
 *
 * The edition date is in the filename, which makes replacing it a one-line change here
 * and leaves the superseded edition reachable for anyone holding the old link.
 */
export const CAPABILITY_STATEMENT_HREF =
  "https://qsnaxtjoyqycpbmmghff.supabase.co/storage/v1/object/public/site/RegainFlow_Capability_Statement_Federal_09_26.pdf";

/**
 * The government-buyer subdomain. `proxy.ts` maps its root onto `app/gov`, so a
 * contracting officer reads the capability statement and past performance as
 * pages before deciding whether to download either.
 */
export const GOV_SITE_URL = "https://gov.regainflow.com";

/** The subdomain's meta description, shared by its layout and its JSON-LD. */
export const GOV_DESCRIPTION =
  "RegainFlow's capability statement and past performance for federal, state, local, and public-safety buyers. UEI XD3FZFEHMCD7, CAGE 20BV9.";

/**
 * The capability statement PDF, served from this origin.
 *
 * Same-origin on purpose: a browser ignores `download` on a cross-origin link
 * and just opens the file, so the Download button would not download. It is
 * still the Supabase file above — `next.config.ts` rewrites `/files/*` onto the
 * `site` bucket rather than keeping a second copy.
 */
export const GOV_CAPABILITY_PDF = "/files/RegainFlow_Capability_Statement_Federal_09_26.pdf";

/**
 * Page one of the capability statement as a PNG, written by `pnpm gov:preview`.
 * This is the preview the gov page shows beside past performance — an image,
 * not an embedded PDF, because a phone renders an embedded PDF as one page or
 * as nothing. Dimensions are the rendered file's, for layout only. Named after
 * its PDF, so a new edition is a new URL and no cache serves the old one.
 */
export const GOV_PREVIEWS = {
  capabilityStatement: {
    src: "/files/previews/RegainFlow_Capability_Statement_Federal_09_26.png",
    width: 1800,
    height: 2329,
  },
};

/** The canonical contact route. Every contact CTA on the site points here. */
export const CONTACT_PATH = "/contact";

/** What the free assessment is and how to book it. Every "Free assessment" button opens this, below the estimate. */
export const ASSESSMENT_PATH = "/assessment#assessment";

/**
 * The `mailto:`, kept as a pre-structured draft so an email arrives with the
 * three things we need in order to reply usefully.
 *
 * **No longer a call to action.** It was the primary contact route until
 * `/contact` shipped, and it lost that job for two reasons: it opens a client
 * this audience frequently does not have configured, and it leaves no record
 * anywhere we can query. It now appears only where the address is being stated
 * as a fact and happens to be clickable — `/contact`, `/company#contact`, and
 * `/llm-info`. Do not route a button here.
 */
export const CONTACT_HREF = `mailto:${CONTACT_EMAIL}?subject=One%20case%20from%20our%20records&body=What%20someone%20had%20to%20find%3A%0AWhere%20they%20looked%3A%0AWho%20was%20waiting%3A`;

/**
 * The two CTAs, each named for where it goes.
 *
 * They replaced a single `PRIMARY_CTA = "Contact Us"` that was wired to
 * `FREE_ASSESSMENT_HREF` on every surface — so every button reading "Contact Us" opened
 * cal.com, and the form at `CONTACT_PATH` was reachable only from the nav
 * dropdown and the footer. Two labels pointing at two destinations is the whole
 * fix; the ambiguous constant is deliberately deleted rather than aliased, so a
 * new call site cannot reach for it.
 *
 * Booking stays the primary conversion. `CONTACT_CTA` is the secondary route,
 * for the visitor who is not ready to put something in a calendar.
 */
export const FREE_ASSESSMENT_CTA = "Free Assessment";
export const CONTACT_CTA = "Contact Us";

export interface Profile {
  label: string;
  href: string;
}

/**
 * Verified profiles for this organization, in `sameAs` order.
 *
 * This is the entity anchor: it is how an answer engine confirms that the site,
 * the LinkedIn page, and the name in its index are all one organization rather
 * than three. Cheap to add and disproportionately load-bearing, which is why it
 * gets a named constant instead of an inline array.
 *
 * Labelled rather than a bare URL list, because these are rendered in the footer
 * as well as emitted as `sameAs` — and the one thing worse than an unverified
 * profile URL is two copies of a verified one that can drift apart. `lib/seo.ts`
 * maps to the hrefs; nothing else may hold this list.
 *
 * Every entry has to be a profile we control and that resolves. A guessed URL
 * that 404s is worse than an absent one, because it asserts an identity we
 * cannot back.
 */
export const PROFILES: Profile[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/regain-flow" },
  { label: "GitHub", href: "https://github.com/RegainFlow" },
];

export const LOCATION = "Orlando, Florida";

/** Year and month the company was founded, as schema.org `foundingDate`. */
export const FOUNDED = "2025-01";

/** Rendered as written, so keep it usable mid-sentence. */
export const POSITIONING = "Historical intelligence for manufacturers";

export const TAGLINE = "You’ve spent decades building your expertise. We make it accessible to every engineer who needs it.";

export const AUDIENCE =
  "We work with manufacturers of complex equipment: medical devices, aircraft engines, gas turbines, defense systems, semiconductor tools, heavy equipment and industrial machinery.";

export interface NavLink {
  label: string;
  href: string;
  /** One line, shown in the dropdown. Says what the section is for. */
  hint: string;
  /** A still shown above the label in the desktop menu. */
  picture?: string;
  /** Set only where the items genuinely are a sequence. */
  index?: string;
  /** Renders below a rule, as a secondary route out of the panel. */
  secondary?: boolean;
  /**
   * Leaves the site. Renders as a plain anchor in a new tab rather than a
   * `next/link`, on every surface `NAV` feeds — see `components/NavItemLink`.
   */
  external?: boolean;
  /**
   * `data-rf-event` for an item worth counting on its own. Most navigation is
   * not; an item that is gets a name here rather than an inline string.
   */
  event?: RfEvent;
  /** Highlight a priority route on desktop, mobile and in the footer. */
  featured?: "assessment" | "government";
}

export interface NavGroup {
  label: string;
  href: string;
  items: NavLink[];
}

/** Shared across the header, phone menu and footer. */
export const NAV: NavGroup[] = [
  {
    label: "Industries",
    href: "/industries",
    items: SECTORS.map(({ slug, name, makes, machine }) => ({ label: name, href: `/industries/${slug}`, hint: makes, picture: `/records/${machine}-menu.webp` })),
  },
  {
    label: "How we work",
    href: "/services",
    items: [
      { label: "Walk through a case", href: "/services#discover", hint: "Follow the last one from complaint to answer" },
      { label: "Build the history", href: "/services#build", hint: "Recover the records and connect them" },
      { label: "Run both methods", href: "/services#implement", hint: "Compare against cases with known answers" },
      { label: "Hand it over", href: "/services#scale", hint: "Your team repeats the review without us" },
      { label: "Cost calculator", href: "/assessment", hint: "Estimate what the searching costs today" },
    ],
  },
  {
    label: "Insights",
    href: "/insights",
    items: [
      { label: "Case studies", href: "/insights/case-studies", hint: "What we built and how we checked it" },
      { label: "Field guides", href: "/work", hint: "Checks to try on your own records" },
      { label: "Reports", href: "/insights/reports", hint: "Research, with an audio version" },
      { label: "Blog", href: "/insights/blog", hint: "Shorter notes from the work" },
      { label: "Comparisons", href: "/compare", hint: "RegainFlow, Cyient and Quest Global" },
    ],
  },
  {
    label: "Company",
    href: "/company",
    items: [
      { label: "Founders", href: "/company#founders", hint: "Who you would be working with" },
      { label: "Commitments", href: "/company#manifesto", hint: "What you can hold us to" },
      { label: "Partners", href: "/company#partners", hint: "Who we bring in, and why" },
      { label: "Contact", href: CONTACT_PATH, hint: "Tell us about a case" },
    ],
  },
];

/**
 * The static top-level routes.
 *
 * Nothing reads this. `app/sitemap.ts` holds the list that actually ships,
 * because it carries per-route priorities and the dynamic report URLs too.
 * Kept in step rather than deleted so a stale copy cannot mislead anyone who
 * finds it first — if it ever gains a consumer, that consumer should be
 * `app/sitemap.ts` rather than a second source.
 */
export const ROUTES = [
  "/",
  "/services",
  "/industries",
  "/work",
  "/assessment",
  "/compare",
  "/insights",
  "/insights/reports",
  "/insights/blog",
  "/company",
  CONTACT_PATH,
] as const;
