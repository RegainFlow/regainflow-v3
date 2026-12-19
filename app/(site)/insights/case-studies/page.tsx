import type { Metadata } from "next";
import Link from "next/link";

import CaseStudyCard from "@/components/CaseStudyCard";
import ClosingCTA from "@/components/ClosingCTA";
import PublicationFallback from "@/components/PublicationFallback";
import NewsletterSignup from "@/components/NewsletterSignup";
import RelatedReading from "@/components/RelatedReading";
import { getCaseStudies } from "@/lib/case-studies.server";
import { getReports } from "@/lib/reports.server";
import {
  breadcrumbJsonLd,
  collectionJsonLd,
  pageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

const DESCRIPTION =
  "RegainFlow case studies: AI engineering work delivered in government, energy, aerospace and professional services, from retrieval platforms to evaluation.";

export const metadata: Metadata = pageMetadata({
  title: "Case studies",
  description: DESCRIPTION,
  path: "/insights/case-studies",
});

/** Reads the table, like the reports index. See `docs/content-cache.md`. */
export const revalidate = 60;

/**
 * The case studies index, beside Reports and Blog, so each library has its own
 * page and the nav's "Case studies" no longer lands on the hub.
 *
 * Every study, in `sort_order`, as the same cards the hub and home page use.
 * No filter pills: with a handful of studies, a filter is a row of buttons
 * that each leave one card. They come in when the library needs them.
 *
 * A static segment beside `insights/[slug]`, which Next resolves first; the
 * case study pipeline refuses `case-studies` as a slug for that reason.
 */
export default async function CaseStudiesPage() {
  const [data, reports] = await Promise.all([
    getCaseStudies({throwOnError:true}).catch(error => { console.error("[studies] read failed",error); return null; }),
    getReports(),
  ]);
  const studies=data??[];

  return (
    <div className="rf-soft">
      <header className="flow-wrap rf-spread">
        <div><Link className="flow-kicker" href="/insights">Insights</Link><h1>Case studies<span>.</span></h1></div>
        <p className="flow-deck">Follow the work from the first constraint to the test that told us whether the fix held up.</p>
      </header>
      <section className="flow-wrap" aria-label="Published case studies">
        {studies.length ? <ul className="rf-publications">
          {studies.map(study=><li key={study.slug}><CaseStudyCard study={study} surface="case_studies_index"/></li>)}
        </ul> : <PublicationFallback kind="studies" unavailable={data===null}/>}
      </section>
      <aside className="flow-wrap rf-crosslinks">
        <Link href="/work" className="flow-link">Try a field guide</Link>
        <Link href="/compare" className="flow-link">Compare engineering partners</Link>
      </aside>
      <RelatedReading
        title="The research behind the work"
        items={reports.slice(0, 3).map((report) => ({ kind: "report" as const, report }))}
      />

      <section className="rf-section rf-section-open" aria-label="Newsletter">
        <div className="rf-shell rf-blog-newsletter-wrap">
          <div className="rf-blog-newsletter">
            <NewsletterSignup source="case_studies_index" layout="split" />
          </div>
        </div>
      </section>

      <ClosingCTA />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            breadcrumbJsonLd("Case studies", "/insights/case-studies", {
              name: "Insights",
              path: "/insights",
            }),
          ),
        }}
      />
      {studies.length > 0 ? (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: serializeJsonLd(
                collectionJsonLd({
                  path: "/insights/case-studies",
                  name: "RegainFlow case studies",
                  description: DESCRIPTION,
                  items: studies.map((study) => ({
                    type: "CreativeWork" as const,
                    path: `/insights/${study.slug}`,
                    name: study.title,
                  })),
                }),
              ),
            }}
          />
        </>
      ) : null}
    </div>
  );
}
