import LogoTile from "@/components/gov/LogoTile";
import { RF_EVENTS } from "@/lib/analytics/events";
import { BUSINESS_CLASSIFICATIONS, GOV_IDENTIFIERS, LOGOS } from "@/lib/content/gov";
import { GOV_SITE_URL } from "@/lib/site";

const MARKS = [
  { logo: LOGOS.lockheedMartin, name: "Lockheed Martin" },
  { logo: LOGOS.prattWhitney, name: "Pratt & Whitney" },
  { logo: LOGOS.msts, name: "MSTS" },
  { logo: LOGOS.usArmy, name: "U.S. Army" },
];

/**
 * The defense page's way into gov.regainflow.com, the procurement file a
 * contracting officer pulls. Identifiers and marks come from
 * `lib/content/gov.ts`, the same source the gov page reads.
 */
export default function GovCallout({ location }: { location: string }) {
  const facts = [...GOV_IDENTIFIERS.map(id => `${id.label} ${id.value}`), ...BUSINESS_CLASSIFICATIONS.map(c => c.abbreviation ?? c.label)];
  return (
    <section className="wrap gov-callout">
      <div>
        <h2 className="site-h2">Buying through procurement?</h2>
        <p>The capability statement, codes and past performance are on our government site.</p>
        <p className="cell">{facts.join(", ")}</p>
        <a href={GOV_SITE_URL} className="button" data-rf-event={RF_EVENTS.capabilityStatementOpened} data-rf-location={location}>Open the government site</a>
      </div>
      <ul aria-label="Past performance">
        {MARKS.map(mark => <li key={mark.name}><LogoTile logo={mark.logo} name={mark.name} size="sm" /></li>)}
      </ul>
    </section>
  );
}
