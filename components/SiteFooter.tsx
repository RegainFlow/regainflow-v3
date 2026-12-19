import Link from "next/link";

import { comparisons } from "@/lib/content/comparisons";
import Wordmark from "@/components/brand/Wordmark";
import NavItemLink from "@/components/NavItemLink";
import NewsletterSignup from "@/components/NewsletterSignup";
import { RF_EVENTS } from "@/lib/analytics/events";
import { CONTACT_PATH, LOCATION, NAV, PROFILES, TAGLINE } from "@/lib/site";

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-rf-void">
      <div className="rf-shell pt-16 md:pt-20">
        <div className="rf-grid gap-y-12 border-t border-rf-hairline pt-12">
          <div className="col-span-full lg:col-span-4">
            <Link href="/" className="flex items-center">
              <Wordmark />
            </Link>
            <p className="rf-body mt-4 max-w-[34ch]">{TAGLINE}</p>
            <p className="rf-utility mt-8">Location</p>
            <p className="rf-body mt-3">{LOCATION}</p>

            {/* The same URLs `organizationJsonLd()` emits as `sameAs`. A crawler
                already had them; this is the version a person can click — and
                rendering both from `PROFILES` is what stops the two from
                drifting. Text rather than marks: the footer's register is text,
                and `components/brand/ai-glyphs` is a closed set. */}
            <p className="rf-utility mt-8">Follow</p>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5">
              {PROFILES.map((profile) => (
                <li key={profile.href}>
                  <a
                    href={profile.href}
                    className="rf-nav-link"
                    data-rf-event={RF_EVENTS.socialProfileOpened}
                    data-rf-network={profile.label.toLowerCase()}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {profile.label}
                  </a>
                </li>
              ))}
            </ul>

            {/* On every page, so the home, services and industry pages can
                capture a reader too. `source="footer"` keeps these apart from
                the in-content signups in `newsletter_subscribers`. */}
            <div className="mt-10">
              <NewsletterSignup source="footer" layout="compact" />
            </div>
          </div>

          {NAV.map((group) => (
            <nav
              key={group.href}
              aria-label={group.label}
              className="col-span-full sm:col-span-4 lg:col-span-2 lg:col-start-auto"
            >
              <p className="rf-utility">
                <Link href={group.href} className="rf-nav-link">
                  {group.label}
                </Link>
              </p>
              <ul className="mt-3 flex flex-col gap-1.5">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <NavItemLink item={item} className="rf-nav-link">
                      {item.label}
                    </NavItemLink>
                  </li>
                ))}
              </ul>
              {group.href === "/company" && (
                <div className="mt-8">
                  <Link href="/compare" className="rf-utility rf-nav-link">Compare</Link>
                  <ul className="mt-3 flex flex-col gap-1.5">
                    {comparisons.map(({ name, slug }) => (
                      <li key={slug}>
                        <Link className="rf-nav-link" href={`/compare/${slug}`}>RegainFlow vs. {name}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </nav>
          ))}
        </div>

        <div className="mt-14 border-t border-rf-hairline pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="rf-utility">&copy; {year} RegainFlow</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {/* Linked here rather than in the nav: it is written for machines,
                  and a visitor who wants it is already looking for the fine
                  print. It still needs a crawlable link to be found. */}
              <Link href="/llm-info" className="rf-nav-link">
                AI fact sheet
              </Link>
              <Link href="/privacy" className="rf-nav-link">
                Privacy
              </Link>
              <Link
                href={CONTACT_PATH}
                className="rf-nav-link"
                data-rf-event={RF_EVENTS.contactClicked}
                data-rf-location="footer"
              >
                Contact us &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* textLength pins the wordmark to exactly the container width at any
          viewport, and the short viewBox crops it on the baseline. */}
      <div className="rf-watermark" aria-hidden="true">
        {/* Measured in-browser: all-caps REGAINFLOW is 1096 units at font-size
            182, so 166 puts its natural width at ~1000 and textLength then
            adjusts by almost nothing rather than distorting the tracking.
            y = 126 sits the caps (~116 tall) on the bottom edge. */}
        <svg viewBox="0 0 1000 126" focusable="false">
          <text
            x="0"
            y="126"
            fontSize="166"
            textLength="1000"
            lengthAdjust="spacing"
          >
            REGAINFLOW
          </text>
        </svg>
      </div>
    </footer>
  );
}
