import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import Image from "next/image";
import LayerSystem from "@/components/LayerSystem";
import AssessmentCallout from "@/components/AssessmentCallout";
import GovCallout from "@/components/GovCallout";
import Viewer from "@/components/industry/Viewer";
import { equipment } from "@/lib/content/equipment";
import { publicGroups, groupBySlug } from "@/lib/content/industries";
import { LAYERS } from "@/lib/content/layers";
import {
  breadcrumbJsonLd,
  industryJsonLd,
  pageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

type Params = { slug: string };

/** Pre-render primary and specialty URLs from shared industry data. */
export function generateStaticParams(): Params[] {
  return publicGroups.map((group) => ({ slug: group.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const group = publicGroups.find(group => group.slug === slug);

  if (!group) return {};

  return pageMetadata({
    title: group.metaTitle,
    description: group.metaDescription,
    path: `/industries/${group.slug}`,
  });
}

export default async function IndustryPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const group = groupBySlug(slug);

  if (!group) notFound();
  if (!publicGroups.some(item => item.slug === slug)) redirect("/industries");

  const scene = equipment[group.slug];
  const photos: Record<string,string> = {
    manufacturing:"inspection", healthcare:"clinic", franchises:"printing", distribution:"marketplace",
    "federal-state-local":"orders", "public-safety":"orders", "defense-aerospace":"engineering-search",
    "infrastructure-utilities":"energy",
  };
  const layers = LAYERS.map((layer) => ({
    ...layer,
    // Falls back to the generic line rather than rendering an empty row, so a
    // group added without all four `installs` still lays out.
    detail:
      group.installs.find((install) => install.layer === layer.index)?.detail ??
      layer.enables,
  }));

  return (
    <>
      <header className="flow-wrap rf-entry">
        <div>
          <Link href="/industries" className="flow-kicker">{group.name}</Link>
          <h1>{scene.question}</h1>
          <p className="flow-copy">{group.answer}</p>
          <div className="flow-actions">
            <Link className="flow-pill flow-primary" href="/assessment">Get a free assessment</Link>
            <Link className="flow-link" href={`/work#${scene.example}`}>Field guide</Link>
          </div>
        </div>
        <Viewer key={scene.kind} kind={scene.kind} label={scene.label} priority/>
      </header>
      <section className="flow-wrap rf-split rf-baseline">
        <p>{group.lead}</p>
        <div><h2>What we’d measure</h2><p className="flow-copy">{scene.measure}</p></div>
      </section>
      <div className="flow-wrap rf-focus">
        {group.industries.map(industry => <p key={industry.name}><strong>{industry.name}</strong>{industry.detail}</p>)}
      </div>

      {group.slug === "franchises" && <div className="rf-crosslinks flow-wrap">
        <Link href="/insights/studio-prototype" className="flow-link">Five-artist booking prototype</Link>
      </div>}

      <section className="rf-friction flow-wrap">
        <header>
          <h2 className="flow-title">Where time <br />gets lost<span>.</span></h2>
          <p className="flow-copy">Follow the last request from the moment it arrived. Which step forced someone to stop and look for help?</p>
        </header>
        <div className="rf-friction-media">
          <Image src={`/work/${photos[group.slug]}.webp`} alt="" width={1024} height={488} unoptimized />
          <span>{group.name}</span>
        </div>
        <ul>{group.stalls.map(stall=><li key={stall.text}>{stall.text}</li>)}</ul>
      </section>
      <section className="rf-systems">
        <div className="flow-wrap flow-segment">
          <h2 className="flow-title">What we build<span>.</span></h2>
          <LayerSystem layers={layers} />
          <Link className="flow-link" href="/services">Follow the delivery process</Link>
        </div>
      </section>
      {group.gov ? <GovCallout location={`industry_${group.slug}`} /> : null}

      <AssessmentCallout hook={group.assessmentHook} measure={scene.measure} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            breadcrumbJsonLd(group.name, `/industries/${group.slug}`, {
              name: "Industries",
              path: "/industries",
            }),
          ),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(industryJsonLd(group)),
        }}
      />
    </>
  );
}
