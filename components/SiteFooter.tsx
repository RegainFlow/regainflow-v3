import Link from "next/link";

import { comparisons } from "@/lib/content/comparisons";
import AskAi from "@/components/AskAi";
import Wordmark from "@/components/brand/Wordmark";
import NavItemLink from "@/components/NavItemLink";
import NewsletterSignup from "@/components/NewsletterSignup";
import { RF_EVENTS } from "@/lib/analytics/events";
import { CONTACT_PATH, LOCATION, NAV, PROFILES, TAGLINE } from "@/lib/site";

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-rf-void rf-signature">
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
                already had them; this is the version a person can click - and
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
                    <NavItemLink item={item} className={item.featured ? "rf-nav-link rf-footer-priority" : "rf-nav-link"}>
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
          <AskAi />
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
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

      <div className="rf-signoff" aria-hidden="true">
        <svg viewBox="0 0 1120 188" fillRule="evenodd" focusable="false">
          <defs>
            <linearGradient id="rf-pool" x1="0" x2=".85" y1="0" y2="1">
              <stop stopColor="#b3e0ff" />
              <stop offset=".32" stopColor="#5898ff" />
              <stop offset=".64" stopColor="#305cff" />
              <stop offset="1" stopColor="#1432be" />
            </linearGradient>
          </defs>
          {/* Keep the two blue capitals on the same baseline as the custom
              lowercase outlines. The leg and bar cuts follow the RF mark. */}
          <g transform="translate(6 2)">
            <path fill="url(#rf-pool)" d="
              M0 0H67A50 50 0 0 1 83 97.4L125 150H85L32 84V150H0Z
              M32 30V70H66A20 20 0 1 0 66 30Z" />
            <path transform="translate(131 0)" d="
              M113 103H29C31 121 41 131 58 131C72 131 80 126 84 116L112 120
              C106 140 86 153 57 153C22 153 0 130 0 95S23 37 57 37
              C95 37 115 63 113 103Z M29 84H84C82 68 73 59 57 59C42 59 32 68 29 84Z" />
            <path transform="translate(250 0)" d="
              M115 40V136C115 169 93 185 57 185C28 185 8 174 4 153L33 151
              C36 159 44 163 58 163C78 163 86 154 86 136V127
              C79 138 67 144 50 144C20 144 0 123 0 91C0 59 20 37 50 37
              C67 37 79 44 86 55V40Z M29 91C29 109 40 121 57 121
              C75 121 86 109 86 91C86 73 75 60 57 60C40 60 29 73 29 91Z" />
            <path transform="translate(375 0)" d="
              M4 71C8 48 27 37 55 37C88 37 104 51 104 79V150H77V136
              C69 147 56 153 39 153C15 153 0 141 0 120C0 100 14 90 42 85L76 79
              V76C76 64 69 58 54 58C41 58 33 63 31 75Z
              M76 98L48 104C34 107 29 111 29 119C29 127 35 132 47 132
              C64 132 76 122 76 107Z" />
            <path transform="translate(492 0)" d="M0 0H29V24H0Z M0 40H29V150H0Z" />
            <path transform="translate(536 0)" d="
              M0 40H28V57C35 44 48 37 66 37C93 37 108 53 108 82V150H79V88
              C79 70 72 61 56 61C40 61 29 72 29 91V150H0Z" />
            <path fill="url(#rf-pool)" transform="translate(661 0)" d="
              M0 0H115L99 30H32V60H105L89 90H32V150H0Z" />
            <path transform="translate(780 0)" d="M0 0H29V150H0Z" />
            <path transform="translate(819 0)" d="
              M0 95C0 60 23 37 58 37S116 60 116 95S93 153 58 153S0 130 0 95Z
              M29 95C29 117 40 130 58 130S87 117 87 95S76 60 58 60S29 73 29 95Z" />
            <path transform="translate(932 0)" d="
              M0 40H30L51 116L74 40H100L123 116L144 40H174L139 150H109L87 78L65 150H35Z" />
          </g>
        </svg>
      </div>
    </footer>
  );
}
