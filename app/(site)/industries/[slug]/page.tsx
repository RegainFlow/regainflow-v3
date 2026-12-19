import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import AssessmentCallout from "@/components/AssessmentCallout";
import CaseStudyCard from "@/components/CaseStudyCard";
import DitherReveal from "@/components/DitherReveal";
import GovCallout from "@/components/GovCallout";
import Icon from "@/components/Icon";
import Viewer from "@/components/industry/Viewer";
import { equipment } from "@/lib/content/equipment";
import { getCaseStudies } from "@/lib/case-studies.server";
import { studiesForIndustry } from "@/lib/content/case-studies";
import { INDUSTRY_GROUPS, groupBySlug } from "@/lib/content/industries";
import { LAYERS } from "@/lib/content/layers";
import {
  breadcrumbJsonLd,
  industryJsonLd,
  pageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

type Params = { slug: string };

/**
 * The groups still come from the repository, so the slugs are known at
 * build time, so all four are prerendered. The proof band's *content* does
 * not, which is why the route revalidates below.
 */
export function generateStaticParams(): Params[] {
  return INDUSTRY_GROUPS.map((group) => ({ slug: group.slug }));
}

/** The proof band reads the case studies table. See `docs/content-cache.md`. */
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const group = groupBySlug(slug);

  if (!group) return {};

  return pageMetadata({
    title: group.metaTitle,
    description: group.metaDescription,
    path: `/industries/${group.slug}`,
  });
}

/**
 * One industry group in full.
 *
 * The four layers are rendered here rather than through `LayerSystem`. That
 * component pairs the list with a sticky isometric stack and owns hover state,
 * so it is a client component — and what this page needs from the layers is the
 * *industry-specific* line, not the generic `enables` one. Reading `LAYERS` for
 * the index, name, and mechanisms keeps the spine shared without dragging a
 * pinned diagram and a hydration boundary onto a page that otherwise needs
 * neither.
 */
export default async function IndustryPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const group = groupBySlug(slug);

  if (!group) notFound();

  // `group.proof` decides which studies *lead* this page and in what order —
  // that stays in the repository, because it is an editorial call. Everything
  // else on the page is every published study whose `industries` names this
  // group, which is what lets a study publish onto this page without a commit.
  const scene = equipment[group.slug];
  const studies = studiesForIndustry(group, await getCaseStudies());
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
            <Link className="flow-link" href={`/work#${scene.example}`}>Explore the work</Link>
          </div>
        </div>
        <Viewer key={scene.kind} kind={scene.kind} label={scene.label}/>
      </header>
      <section className="flow-wrap rf-split rf-baseline">
        <p>{group.lead}</p>
        <div><h2>What we’d measure</h2><p className="flow-copy">{scene.measure}</p></div>
      </section>
      <div className="flow-wrap rf-focus">
        {group.industries.map(industry => <p key={industry.name}><strong>{industry.name}</strong>{industry.detail}</p>)}
      </div>

      {group.slug === "franchises" && <div className="rf-crosslinks flow-wrap">
        <Link href="/insights/case-studies/awebound" className="flow-link">The awebound store launch</Link>
        <Link href="/insights/studio-prototype" className="flow-link">Five-artist booking prototype</Link>
      </div>}
      <section className="rf-section bg-rf-navy">
        <div className="rf-shell py-14 md:py-18 lg:py-22">
          <div className="rf-grid gap-y-6">
            <div className="col-span-full lg:col-span-5">
              <p className="rf-eyebrow">Common problems</p>
              <h2 className="rf-h2 mt-5 max-w-[20ch]">
                Where work slows down.
              </h2>
            </div>

            <p className="rf-body col-span-full max-w-[52ch] lg:col-span-6 lg:col-start-7 lg:pt-3">
              Which of these held up the last case your team handled?
            </p>
          </div>

          {/* `ul`, not `ol`. These are four symptoms a reader recognises
              themselves in, and which one has nothing to do with order — the
              `01`–`04` they used to carry implied a sequence that is not
              there. The icon names the specific failure instead. */}
          <ul className="mt-12 border-b border-rf-hairline md:mt-16">
            {group.stalls.map((stall) => (
              <li
                key={stall.text}
                className="rf-grid gap-y-3 border-t border-rf-hairline py-7 md:py-8"
              >
                <p className="col-span-full lg:col-span-2 lg:pt-1">
                  <Icon name={stall.icon} />
                </p>
                <h3 className="rf-h3 col-span-full max-w-[54ch] lg:col-span-9 lg:col-start-4">
                  {stall.text}
                </h3>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rf-section">
        <div className="rf-shell py-14 md:py-18 lg:py-22">
          <div className="rf-grid gap-y-6">
            <div className="col-span-full lg:col-span-5">
              <p className="rf-eyebrow">Engineering</p>
              <h2 className="rf-h2 mt-5 max-w-[20ch]">
                What we build.
              </h2>
            </div>

            <p className="rf-body col-span-full max-w-[52ch] lg:col-span-6 lg:col-start-7 lg:pt-3">
              
              <Link href="/services" className="rf-text-link">
                See every capability
              </Link>
              .
            </p>
          </div>

          <ol className="mt-12 border-b border-rf-hairline md:mt-16">
            {layers.map((layer) => (
              <li
                key={layer.index}
                className="rf-grid gap-y-3 border-t border-rf-hairline py-7 md:py-8"
              >
                <p className="col-span-full lg:col-span-2 lg:pt-1">
                  <span className="rf-index">{layer.index}</span>
                </p>

                <div className="col-span-full lg:col-span-9 lg:col-start-4">
                  <h3 className="rf-h3 max-w-[46ch]">{layer.name}</h3>

                  <p className="rf-body mt-3 flex gap-4">
                    <span className="rf-route-tick" aria-hidden="true" />
                    <span className="max-w-[62ch]">{layer.detail}</span>
                  </p>

                  <p className="rf-mech mt-4">
                    {layer.mechanisms.map((mechanism) => (
                      <span key={mechanism}>{mechanism}</span>
                    ))}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {studies.length > 0 ? (
        <section className="rf-section bg-rf-navy">
          <div className="rf-shell py-14 md:py-18 lg:py-22">
            <div className="rf-grid gap-y-6">
              <div className="col-span-full lg:col-span-5">
                <p className="rf-eyebrow">Proof</p>
                <h2 className="rf-h2 mt-5 max-w-[20ch]">
                  Related projects.
                </h2>
              </div>

              {/* The one disclosure this band still needs: a study listed here
                  may have run in a neighbouring sector, and a reader who works
                  that out for themselves has already stopped believing the rest
                  of the page. Nothing about figures — there are none — and
                  nothing about anonymization, which is our rule to keep rather
                  than a caveat to hand the reader. */}
              <p className="rf-body col-span-full max-w-[52ch] lg:col-span-6 lg:col-start-7 lg:pt-3">
                Each study names the setting, what we built and how the team evaluated it.
              </p>
            </div>

            <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {studies.map((study, i) => (
                <li key={study.slug} className="h-full">
                  <DitherReveal className="h-full" delay={(i % 3) * 90}>
                    <CaseStudyCard study={study} surface="industry" />
                  </DitherReveal>
                </li>
              ))}
            </ul>

            <p className="mt-10">
              <Link href="/insights/case-studies" className="rf-nav-link">
                All case studies &rarr;
              </Link>
            </p>
          </div>
        </section>
      ) : null}

      {group.gov ? <GovCallout location={`industry_${group.slug}`} /> : null}

      <AssessmentCallout hook={group.assessmentHook} />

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
