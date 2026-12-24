import Link from "next/link";

import Wordmark from "@/components/brand/Wordmark";
import SiteNav from "@/components/SiteNav";
import { RF_EVENTS } from "@/lib/analytics/events";
import { CONTACT_PATH } from "@/lib/site";

export default function SiteHeader() {
  return (
    <header className="flow-header sticky top-0 z-50">
      {/* Keep these heights in sync with the portalled mobile menu. */}
      <div className="flow-wrap flex h-16 items-center justify-between lg:h-20">
        <Link href="/" aria-label="RegainFlow home">
          <Wordmark />
        </Link>
        <SiteNav
          cta={
            <Link
              href={CONTACT_PATH}
              className="flow-pill flow-light"
              data-rf-event={RF_EVENTS.contactClicked}
              data-rf-location="header"
            >
              Get in touch
            </Link>
          }
        />
      </div>
    </header>
  );
}
