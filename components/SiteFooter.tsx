import Link from "next/link";

import AskAi from "@/components/AskAi";
import Wordmark from "@/components/brand/Wordmark";
import Icon from "@/components/Icon";
import NavItemLink from "@/components/NavItemLink";
import NewsletterSignup from "@/components/NewsletterSignup";
import { RF_EVENTS } from "@/lib/analytics/events";
import { ASSESSMENT_PATH, CONTACT_EMAIL, CONTACT_HREF, GOV_SITE_URL, LOCATION, NAV, PROFILES, TAGLINE } from "@/lib/site";

/** Laid out like the title block in the corner of an engineering drawing. */
export default function SiteFooter() {
  return (
    <footer className="title-block">
      <div className="title-block-frame">
        <div className="title-block-name">
          <Link href="/" aria-label="RegainFlow home"><Wordmark /></Link>
          <p>{TAGLINE}</p>
        </div>
        {/* `source="footer"` keeps these apart from the in-content signups. */}
        <div className="title-block-letter"><NewsletterSignup source="footer" layout="compact" /></div>
        <div className="title-block-facts">
          <div><p className="cell">Location</p><p>{LOCATION}</p></div>
          <div>
            <p className="cell">Write to</p>
            <a href={CONTACT_HREF} data-rf-event={RF_EVENTS.contactClicked} data-rf-location="footer">{CONTACT_EMAIL}</a>
          </div>
          <AskAi />
        </div>
        <Link className="title-block-offer" href={ASSESSMENT_PATH} data-rf-event={RF_EVENTS.secondaryClicked} data-rf-location="footer" data-rf-target="assessment">
          <strong>Free assessment</strong>
          <span>One real case, a 30-minute call and a written recommendation you keep.</span>
          <b>$0<Icon name="nextStep" /></b>
        </Link>
        {NAV.map(group => (
          <nav key={group.href} aria-label={group.label}>
            <p className="cell"><Link href={group.href}>{group.label}</Link></p>
            <ul>{group.items.map(item => <li key={item.href}><NavItemLink item={item}>{item.label}</NavItemLink></li>)}</ul>
          </nav>
        ))}
        <a className="title-block-gov" href={GOV_SITE_URL} target="_blank" rel="noopener noreferrer" data-rf-event={RF_EVENTS.capabilityStatementOpened}>
          <Icon name="security" />
          <strong>Government buyers</strong>
          <span>Our capability statement and past performance have their own site.</span>
          <b>{new URL(GOV_SITE_URL).host}<Icon name="external" /></b>
        </a>
        <div className="title-block-end">
          <span>&copy; {new Date().getFullYear()} RegainFlow</span>
          <div>
            {/* The same URLs `organizationJsonLd()` emits as `sameAs`. */}
            {PROFILES.map(profile => (
              <a key={profile.href} href={profile.href} target="_blank" rel="noopener noreferrer"
                data-rf-event={RF_EVENTS.socialProfileOpened} data-rf-network={profile.label.toLowerCase()}>{profile.label}</a>
            ))}
            <Link href="/llm-info">AI fact sheet</Link>
            <Link href="/privacy">Privacy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
