import type { Metadata } from "next";
import Link from "next/link";

import { PostList } from "@/components/BlogArchive";
import ClosingCTA from "@/components/ClosingCTA";
import DitherReveal from "@/components/DitherReveal";
import NewsletterSignup from "@/components/NewsletterSignup";
import ProjectReel from "@/components/home/ProjectReel";
import InspectionLesson from "@/components/InspectionLesson";
import Pills from "@/components/Pills";
import ReportCard, { ReportFeatured } from "@/components/ReportCard";
import { getPosts } from "@/lib/blog.server";
import CaseStudyCard from "@/components/CaseStudyCard";
import PublicationFallback from "@/components/PublicationFallback";
import { getCaseStudies } from "@/lib/case-studies.server";
import { getReports } from "@/lib/reports.server";
import {
  breadcrumbJsonLd,
  collectionJsonLd,
  pageMetadata,
  serializeJsonLd,
} from "@/lib/seo";
import { RF_EVENTS } from "@/lib/analytics/events";

const DESCRIPTION =
  "Free engineering walkthroughs, field guides and research from the people building software for manufacturing and other operations.";

export const metadata: Metadata = pageMetadata({
  title: "Insights from our engineers",
  description: DESCRIPTION,
  path: "/insights",
  feed: true,
});

/** Every band reads a table. Cached, and rebuilt at most once a minute: see
 *  `docs/content-cache.md`. */
export const revalidate = 60;

/** Posts shown in the blog band: two rows of the two-column list. */
const HUB_POSTS = 4;

export default async function InsightsPage() {
  const [reportData, studyData, posts] = await Promise.all([
    getReports({throwOnError:true}).catch(error => { console.error("[reports] read failed",error); return null; }),
    getCaseStudies({throwOnError:true}).catch(error => { console.error("[studies] read failed",error); return null; }),
    getPosts({ limit: HUB_POSTS }),
  ]);
  const reports=reportData??[];
  const studies=studyData??[];
  const [latestReport, ...otherReports] = reports;

  const sections = [
    { label: "Watch the film", href: "#film" },
    { label: "Hands-on lesson", href: "#lab" },
    {label: "Field guides", href: "/work"},
    { label: "Case studies", href: "#studies" },
    { label: "Reports", href: "#reports" },
    posts.length > 0 && { label: "Blog", href: "#blog" },
  ].filter((section) => section !== false);

  return (
    <div className="rf-soft">
      <header className="flow-wrap rf-spread">
        <div><p className="flow-kicker">Insights</p><h1>Notes from the engineers<span>.</span></h1></div>
        <div>
          <p className="flow-deck">Take a test we use, see where a system broke down or read the research behind a decision. Start with something you can try at work today.</p>
          <div className="mt-6"><Pills label="Insights sections" items={sections} /></div>
        </div>
      </header>
      <div className="flow-wrap rf-screening" id="film">
        <ProjectReel featured />
      </div>
      <section className="flow-wrap rf-research" id="studies">
        <div className="rf-index-head"><h2 className="flow-title">Case studies<span>.</span></h2>
          <Link href="/insights/case-studies" className="flow-link">All case studies</Link>
        </div>
        {studies.length ? <ul className="rf-publications">
          {studies.map(study=><li key={study.slug}><CaseStudyCard study={study} surface="featured"/></li>)}
        </ul> : <PublicationFallback kind="studies" unavailable={studyData===null}/>}
      </section>
      <InspectionLesson />
      <div className="flow-wrap rf-playbook">
        <h2 className="flow-title">From the field<span>.</span></h2>
        {[
          ["Booking exercise","Who gets the booking? Try the five-artist simulation","/insights/studio-prototype"],
          ["Payroll","Why matching totals can hide two errors","/work#payroll"],
          ["Manufacturing","How to find a part by its symptoms","/work#engineering-search"],
          ["Retail","What changes when the customer doubles a custom order?","/work#estimates"],
          ["Distribution","When a rebate is actually money in the bank","/work#rebates"],
          ["Engineering partners","Which questions to ask before you sign","/compare"],
        ].map(([tag,title,url])=><Link key={url} href={url}><span>{tag}</span>{title}</Link>)}
      </div>

      {latestReport ? (
        <section
          id="reports"
          className="rf-section rf-section-open bg-rf-navy scroll-mt-24"
          aria-labelledby="reports-title"
        >
          <div className="rf-shell rf-band">
            <div className="rf-grid gap-y-4">
              <h2 id="reports-title" className="rf-h2 col-span-full lg:col-span-5">
                Reports
              </h2>
              <p className="rf-body col-span-full max-w-[52ch] lg:col-span-6 lg:col-start-7 lg:pt-2">
                Longer research we publish in full. Free to read, and each one
                comes with an audio version.
              </p>
            </div>

            <div className="mt-10">
              <ReportFeatured report={latestReport} surface="insights" />
            </div>

            {otherReports.length > 0 ? (
              <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {otherReports.slice(0, 3).map((report, i) => (
                  <li key={report.slug} className="h-full">
                    <DitherReveal className="h-full" delay={(i % 3) * 90}>
                      <ReportCard report={report} surface="insights" />
                    </DitherReveal>
                  </li>
                ))}
              </ul>
            ) : null}

            <p className="mt-10">
              <Link
                href="/insights/reports"
                className="rf-nav-link"
                data-rf-event={RF_EVENTS.secondaryClicked}
                data-rf-location="insights_hub"
                data-rf-target="reports"
              >
                All reports &rarr;
              </Link>
            </p>
          </div>
        </section>
      ) : <section className="flow-wrap rf-research" id="reports">
        <div className="rf-index-head"><h2 className="flow-title">Reports<span>.</span></h2>
          <Link className="flow-link" href="/insights/reports">All reports</Link>
        </div>
        <PublicationFallback kind="reports" unavailable={reportData===null}/>
      </section>}

      {posts.length > 0 ? (
        <section
          id="blog"
          className="rf-section rf-section-open scroll-mt-24"
          aria-labelledby="blog-title"
        >
          <div className="rf-shell rf-band">
            <div className="rf-grid gap-y-4">
              <h2 id="blog-title" className="rf-h2 col-span-full lg:col-span-5">
                Blog
              </h2>
              <p className="rf-body col-span-full max-w-[52ch] lg:col-span-6 lg:col-start-7 lg:pt-2">
                Shorter posts by the founders on what we keep seeing when AI
                meets a real operating environment.
              </p>
            </div>

            <div className="mt-10">
              <PostList
                posts={posts}
                page={1}
                total={posts.length}
                surface="insights"
                paginate={false}
              />
            </div>

            <p className="mt-10">
              <Link
                href="/insights/blog"
                className="rf-nav-link"
                data-rf-event={RF_EVENTS.secondaryClicked}
                data-rf-location="insights_hub"
                data-rf-target="blog"
              >
                All posts &rarr;
              </Link>
            </p>
          </div>
        </section>
      ) : null}

      <section className="rf-section rf-section-open" aria-label="Newsletter">
        <div className="rf-shell rf-blog-newsletter-wrap">
          <div className="rf-blog-newsletter">
            <NewsletterSignup source="insights_hub" layout="split" />
          </div>
        </div>
      </section>

      <ClosingCTA />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbJsonLd("Insights", "/insights")),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            collectionJsonLd({
              path: "/insights",
              name: "Insights",
              description: DESCRIPTION,
              items: [
                ...studies.map(study=>({
                  type:"CreativeWork" as const, path:"/insights/"+study.slug, name:study.title,
                })),
                ...reports.slice(0, 4).map((report) => ({
                  type: "Report" as const,
                  path: `/insights/reports/${report.slug}`,
                  name: report.title,
                })),
                ...posts.map((post) => ({
                  type: "BlogPosting" as const,
                  path: `/insights/blog/${post.slug}`,
                  name: post.title,
                })),
              ],
            }),
          ),
        }}
      />
    </div>
  );
}
