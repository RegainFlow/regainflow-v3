import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import CaseCall from "@/components/CaseCall";
import GovCallout from "@/components/GovCallout";
import MachineStage from "@/components/records/MachineStage";
import { RF_EVENTS } from "@/lib/analytics/events";
import { SECTORS, sectorBySlug } from "@/lib/content/sectors";
import { breadcrumbJsonLd, pageMetadata, sectorJsonLd, serializeJsonLd } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => SECTORS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const sector = sectorBySlug((await params).slug);
  return sector ? pageMetadata({ title: sector.metaTitle, description: sector.metaDescription, path: `/industries/${sector.slug}` }) : {};
}

export default async function IndustryPage({ params }: Props) {
  const sector = sectorBySlug((await params).slug);
  if (!sector) notFound();
  const at = SECTORS.indexOf(sector), next = SECTORS[(at + 1) % SECTORS.length];

  return (
    <>
      <header className="sector-hero">
        <MachineStage kind={sector.machine} />
        <div>
          <p className="sector-name"><Link href="/industries">Industries</Link> / {sector.name}</p>
          <h1 className="site-h1">{sector.question}</h1>
          <p className="sr-only">{sector.picture}, drawn as a hologram that comes apart.</p>
        </div>
      </header>

      <section className="wrap sector-lead">
        <p>{sector.lead}</p>
        <p>{sector.asked}</p>
      </section>

      <section className="wrap parts">
        <h2 className="site-h2">What the answer is made of</h2>
        <dl className="parts-list">
          {sector.records.map(record => <div key={record.name}><dt>{record.name}</dt><dd>{record.holds}</dd></div>)}
        </dl>
      </section>

      <section className="gaps">
        <div className="wrap">
          <h2 className="site-h2">Where the history goes missing</h2>
          <ul>{sector.gaps.map(gap => <li key={gap}>{gap}</li>)}</ul>
        </div>
      </section>

      <section className="wrap sector-work">
        <div><h2 className="site-h2">What we build</h2><p>{sector.connect}</p><p><Link className="link" href="/services">See how a project runs</Link></p></div>
        <div><h2 className="site-h2">How you’d judge it</h2><p>{sector.measure}</p><p>We write the test down with your team before we build, and your people score it.</p></div>
      </section>

      {sector.slug === "defense-aerospace" && <GovCallout location={`industry_${sector.slug}`} />}

      <CaseCall heading={sector.opening} body="Thirty minutes with a founder, free. Describe the case without naming the customer or sending files. Afterward you get a written read on whether it’s worth fixing." location={`industry_${sector.slug}`} />

      <Link className="next-sector" href={`/industries/${next.slug}`} data-rf-event={RF_EVENTS.industryOpened} data-rf-industry={next.slug} data-rf-surface="industry_next">
        <span>Next industry</span><strong>{next.name}</strong>
      </Link>

      {[breadcrumbJsonLd(sector.name, `/industries/${sector.slug}`, { name: "Industries", path: "/industries" }), sectorJsonLd(sector)].map((node, i) =>
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(node) }} />)}
    </>
  );
}
