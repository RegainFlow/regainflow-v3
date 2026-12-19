import Link from "next/link";
import CaseStudyCard from "@/components/CaseStudyCard";
import PageHeader from "@/components/PageHeader";
import { IndustryIndex, Assessment } from "@/components/home/Sections";
import { getCaseStudies } from "@/lib/case-studies.server";
import { breadcrumbJsonLd, pageMetadata, serializeJsonLd } from "@/lib/seo";
import { GOV_SITE_URL } from "@/lib/site";
import { RF_EVENTS } from "@/lib/analytics/events";

export const metadata = pageMetadata({
  title: "AI engineering by industry",
  description: "Explore AI for manufacturing, healthcare, franchises, distribution, public agencies and energy, from engine inspections to order fulfillment.",
  path: "/industries",
});

export const revalidate = 60;

export default async function IndustriesPage() {
  const studies = await getCaseStudies();
  return (
    <>
      <PageHeader
        eyebrow="Industries"
        title="What’s holding up the next job?"
        lead="An engine is waiting for a repair decision. A claim comes back denied. A store has to redo a quote. Pick a workflow to explore the records and the decision behind it."
      />
      <IndustryIndex standalone />
      <div className="rf-shell flex flex-wrap gap-6 pb-12">
        <Link href="/industries/defense-aerospace" className="rf-text-link">Defense &amp; aerospace</Link>
        <Link href="/industries/public-safety" className="rf-text-link">Public safety</Link>
        <a href={GOV_SITE_URL} className="rf-text-link" data-rf-event={RF_EVENTS.capabilityStatementOpened} data-rf-location="industries_hub">Government contracting</a>
      </div>
      {studies.length > 0 && (
        <section id="engagements" className="rf-shell rf-band">
          <h2 className="rf-h2">Selected work</h2>
          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {studies.map(study => <li key={study.slug}><CaseStudyCard study={study} surface="industries_hub" /></li>)}
          </ul>
        </section>
      )}
      <Assessment industry />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd("Industries", "/industries")) }} />
    </>
  );
}
