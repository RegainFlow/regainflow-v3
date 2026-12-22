import Link from "next/link";
import { IndustryIndex, Assessment } from "@/components/home/Sections";
import { breadcrumbJsonLd, pageMetadata, serializeJsonLd } from "@/lib/seo";
import { GOV_SITE_URL } from "@/lib/site";
import { RF_EVENTS } from "@/lib/analytics/events";

export const metadata = pageMetadata({
  title: "AI engineering by industry",
  description: "See how RegainFlow connects inspection records for manufacturers, resolves claim gaps for billing teams and standardizes quotes across franchise locations.",
  path: "/industries",
});

export const revalidate = 60;

export default function IndustriesPage() {
  return (
    <>
      <header className="flow-wrap rf-spread">
        <div>
          <p className="flow-kicker">Industries we serve</p>
          <h1>What’s holding up the next job<span>?</span></h1>
        </div>
        <p className="flow-deck">A repair waits for engineering. A payer denies a claim. Two stores quote the same order differently. See how we trace each problem back to the records behind it.</p>
      </header>
      <IndustryIndex standalone />
      <aside className="flow-wrap rf-crosslinks">
        <Link href="/industries/defense-aerospace" className="flow-link">Defense &amp; aerospace</Link>
        <a href={GOV_SITE_URL} className="flow-link" data-rf-event={RF_EVENTS.capabilityStatementOpened} data-rf-location="industries_hub">Government contracting</a>
      </aside>
      <Assessment industry />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd("Industries", "/industries")) }} />
    </>
  );
}
