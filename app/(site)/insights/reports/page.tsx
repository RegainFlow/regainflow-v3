import type { Metadata } from "next";
import Link from "next/link";

import ClosingCTA from "@/components/ClosingCTA";
import DitherReveal from "@/components/DitherReveal";
import NewsletterSignup from "@/components/NewsletterSignup";
import PublicationFallback from "@/components/PublicationFallback";
import ReportCard, { ReportFeatured } from "@/components/ReportCard";
import { getReports } from "@/lib/reports.server";
import {
  breadcrumbJsonLd,
  collectionJsonLd,
  pageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

const DESCRIPTION =
  "Free research reports from RegainFlow on AI ROI, where to start, and getting AI into production in regulated organizations. Each has an audio version.";

export const metadata: Metadata = pageMetadata({
  title: "Reports",
  description: DESCRIPTION,
  path: "/insights/reports",
});

/**
 * A row flipped to `published` in the Supabase UI is on this page within a
 * minute, with no deploy. That is the whole point of the table. It used to be
 * "at the next refresh", at the price of a database read on every visit; the
 * page is now cached and rebuilt at most once a minute. See
 * `docs/content-cache.md`.
 */
export const revalidate = 60;

/**
 * The reports index, in the Insights shape: plain header, the newest report
 * featured with its findings, the rest as cards, the newsletter, no rules.
 *
 * A static segment sitting beside the dynamic `[slug]` that renders the case
 * studies. Next resolves static segments first, so the two cannot collide.
 */
export default async function ReportsPage() {
  const data = await getReports({throwOnError:true}).catch(error => {
    console.error("[reports] read failed",error);
    return null;
  });
  const reports=data??[];
  const [latest, ...rest] = reports;

  return (
    <div className="rf-soft">
      <header className="flow-wrap rf-spread">
        <div><Link className="flow-kicker" href="/insights">Insights</Link><h1>Reports<span>.</span></h1></div>
        <p className="flow-deck">Where does an AI investment pay off? Read our research, check the numbers and listen to the audio editions.</p>
      </header>

      {latest ? (
        <>
          <section className="rf-section rf-section-open" aria-label="Latest report">
            <div className="rf-shell rf-band-tight">
              {/* The first cover is this page's LCP element. */}
              <ReportFeatured report={latest} surface="reports_index" priority />
            </div>
          </section>

          {rest.length > 0 ? (
            <section
              className="rf-section rf-section-open"
              aria-labelledby="all-reports"
            >
              <div className="rf-shell rf-band-tight">
                <h2 id="all-reports" className="rf-h2">
                  All reports
                </h2>
                <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {rest.map((report, i) => (
                    <li key={report.slug} className="h-full">
                      <DitherReveal className="h-full" delay={(i % 3) * 90}>
                        <ReportCard report={report} surface="reports_index" />
                      </DitherReveal>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ) : null}

          <section className="rf-section rf-section-open" aria-label="Newsletter">
            <div className="rf-shell rf-blog-newsletter-wrap">
              <div className="rf-blog-newsletter">
                <NewsletterSignup source="reports_index" layout="split" />
              </div>
            </div>
          </section>
        </>
      ) : (
        <div className="flow-wrap"><PublicationFallback kind="reports" unavailable={data===null}/></div>
      )}

      <ClosingCTA />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            breadcrumbJsonLd("Reports", "/insights/reports", {
              name: "Insights",
              path: "/insights",
            }),
          ),
        }}
      />
      {reports.length > 0 ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(
              collectionJsonLd({
                path: "/insights/reports",
                name: "RegainFlow reports",
                description: DESCRIPTION,
                items: reports.map((report) => ({
                  type: "Report" as const,
                  path: `/insights/reports/${report.slug}`,
                  name: report.title,
                })),
              }),
            ),
          }}
        />
      ) : null}
    </div>
  );
}
