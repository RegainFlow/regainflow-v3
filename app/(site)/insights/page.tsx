import type { Metadata } from "next";
import Link from "next/link";

import { PostList } from "@/components/BlogArchive";
import CaseCall from "@/components/CaseCall";
import NewsletterSignup from "@/components/NewsletterSignup";
import PageHeader from "@/components/PageHeader";
import InspectionLesson from "@/components/InspectionLesson";
import ReportCard, { ReportFeatured } from "@/components/ReportCard";
import { getPosts } from "@/lib/blog.server";
import CaseStudyCard from "@/components/CaseStudyCard";
import PublicationFallback from "@/components/PublicationFallback";
import { isManufacturing } from "@/lib/content/case-studies";
import { projects } from "@/lib/content/projects";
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
  "Case studies, field guides, reports and posts about finding the right record in decades of manufacturing history, and testing whether the answer holds up.";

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

  return (
    <div>
      <PageHeader title="Insights" lead="Tests we use, what broke when we ran them, and research on where this kind of work pays off." />
      <InspectionLesson />

      <section className="wrap shelf" id="studies">
        <header><h2 className="site-h2">Case studies</h2><Link href="/insights/case-studies" className="link">All case studies</Link></header>
        {studies.length ? <ul className="rf-publications">
          {(studies.some(isManufacturing) ? studies.filter(isManufacturing) : studies.slice(0, 2)).map(study => <li key={study.slug}><CaseStudyCard study={study} surface="featured" /></li>)}
        </ul> : <PublicationFallback kind="studies" unavailable={studyData === null} />}
      </section>

      <section className="wrap shelf film" id="film">
        <header><h2 className="site-h2">One shop visit, one question</h2><p>A 44-second film about a nicked blade and the inspection sheet that belongs to it. The story and its records are fictional.</p></header>
        <video controls playsInline preload="none" poster="/flow/shop-visit.webp" src="/flow/shop-visit.mp4" aria-label="How RegainFlow links a shop visit to a blade inspection record">
          <track kind="captions" srcLang="en" label="English" src="/flow/shop-visit.vtt" />
        </video>
        <p className="film-credit">Music: <a href="https://glaciaere.bandcamp.com/track/waveform" className="link">“Waveform” by glaciære</a>, shortened and slightly sped up, <a href="https://creativecommons.org/licenses/by/4.0/" className="link">CC BY 4.0</a>. Footage generated with AI.</p>
      </section>

      <section className="wrap shelf" id="guides">
        <header><h2 className="site-h2">Field guides</h2><Link href="/work" className="link">All field guides</Link></header>
        <ul className="shelf-list">
          {projects.map(guide => <li key={guide.id}><Link href={`/work#${guide.id}`}><span className="cell">{guide.category}</span><strong>{guide.title}</strong></Link></li>)}
          <li><Link href="/compare"><span className="cell">Choosing a partner</span><strong>What to ask Cyient, Quest Global and us</strong></Link></li>
        </ul>
      </section>

      <section className="wrap shelf" id="reports">
        <header><h2 className="site-h2">Reports</h2><Link href="/insights/reports" className="link" data-rf-event={RF_EVENTS.secondaryClicked} data-rf-location="insights_hub" data-rf-target="reports">All reports</Link></header>
        {latestReport ? <ReportFeatured report={latestReport} surface="insights" /> : <PublicationFallback kind="reports" unavailable={reportData === null} />}
        {otherReports.length > 0 && <ul className="report-row">
          {otherReports.slice(0, 3).map(report => <li key={report.slug}><ReportCard report={report} surface="insights" /></li>)}
        </ul>}
      </section>

      {posts.length > 0 && <section className="wrap shelf" id="blog">
        <header><h2 className="site-h2">Blog</h2><Link href="/insights/blog" className="link" data-rf-event={RF_EVENTS.secondaryClicked} data-rf-location="insights_hub" data-rf-target="blog">All posts</Link></header>
        <PostList posts={posts} page={1} total={posts.length} surface="insights" paginate={false} />
      </section>}

      <div className="wrap shelf"><NewsletterSignup source="insights_hub" layout="split" /></div>

      <CaseCall />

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
