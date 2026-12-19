import Wordmark from "@/components/brand/Wordmark";
import Link from "next/link";

import GovThemeToggle from "@/components/gov/GovThemeToggle";
import { RF_EVENTS } from "@/lib/analytics/events";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";

/**
 * gov.regainflow.com's header and footer.
 *
 * Lean on purpose. The subdomain is one page for a contracting officer, so
 * there is no navigation to speak of: the name, a theme switch, and a direct
 * email. Contact is a `mailto:` here, unlike the main site — a government
 * reader wants a named inbox, not a marketing form.
 */
export function GovHeader() {
  return (
    <header className="rf-gov-chrome sticky top-0 z-50 border-b border-rf-hairline bg-rf-void/90 backdrop-blur-[2px]">
      <div className="rf-shell flex h-16 items-center justify-between gap-4 lg:h-20 lg:gap-10">
        <Link href="/" className="flex items-baseline gap-3" aria-label="RegainFlow government — home">
          <Wordmark/>
          <span className="rf-utility hidden sm:inline">Government</span>
        </Link>

        <nav aria-label="Government sections" className="gov-links">
          <a href="#experience">Past performance</a>
          <a href="#statement">Capability statement</a>
          <a href="#codes">Contract codes</a>
        </nav>
        <div className="flex items-center gap-4">
          <GovThemeToggle />
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="rf-cta-primary rf-cta-compact"
            data-rf-event={RF_EVENTS.contactClicked}
            data-rf-location="gov"
          >
            Contact
          </a>
        </div>
      </div>
    </header>
  );
}

/**
 * Just the sign-off. The identifiers, NAICS, and location already open the
 * page in the facts bar; repeating them here only made the page longer.
 */
export function GovFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="rf-gov-chrome bg-rf-void">
      <div className="rf-shell py-10 md:py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rf-hairline pt-6">
          <p className="rf-utility">&copy; {year} RegainFlow</p>
          <a href={SITE_URL} className="rf-nav-link">
            regainflow.com &#8599;
          </a>
        </div>
      </div>
    </footer>
  );
}
