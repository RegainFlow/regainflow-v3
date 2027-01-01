import type { Metadata } from "next";
import Link from "next/link";

import CaseStudyCard from "@/components/CaseStudyCard";
import CaseCall from "@/components/CaseCall";
import PageHeader from "@/components/PageHeader";
import PublicationFallback from "@/components/PublicationFallback";
import NewsletterSignup from "@/components/NewsletterSignup";
import RelatedReading from "@/components/RelatedReading";
import { getCaseStudies } from "@/lib/case-studies.server";
import { isManufacturing, type CaseStudy } from "@/lib/content/case-studies";
import { getReports } from "@/lib/reports.server";
import {
  breadcrumbJsonLd,
  collectionJsonLd,
  pageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

const DESCRIPTION =
  "RegainFlow case studies, starting with inspection records at an aerospace manufacturer, and earlier record search and data projects in other fields.";

export const metadata: Metadata = pageMetadata({
  title: "Case studies",
  description: DESCRIPTION,
  path: "/insights/case-studies",
});

const StudyList = ({ studies }: { studies: CaseStudy[] }) => (
  <ul className="rf-publications">
    {studies.map(study => <li key={study.slug}><CaseStudyCard study={study} surface="case_studies_index" /></li>)}
  </ul>
);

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
  const manufacturing = studies.filter(isManufacturing), elsewhere = studies.filter(study => !isManufacturing(study));

  return (
    <div>
      <PageHeader title="Case studies" lead="What we were asked, what stood in the way, and the test that told us whether it worked." />
      <section className="wrap" aria-label="Published case studies">
        {studies.length ? <>
          <StudyList studies={manufacturing} />
          {elsewhere.length > 0 && <>
            <h2 className="site-h2 library-break">Earlier work in other fields</h2>
            <p className="library-note">We focus on manufacturers now. These projects are where we learned to search records people have to rely on.</p>
            <StudyList studies={elsewhere} />
          </>}
        </> : <PublicationFallback kind="studies" unavailable={data===null}/>}
      </section>
      <p className="wrap actions library-links">
        <Link href="/work" className="link">Try a field guide</Link>
        <Link href="/compare" className="link">Compare engineering partners</Link>
      </p>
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

      <CaseCall />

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
