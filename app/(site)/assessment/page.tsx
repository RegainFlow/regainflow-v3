import CaseCall from "@/components/CaseCall";
import TimeReview from "@/components/TimeReview";
import { ASSESSMENT_PHASES, ASSESSMENT_REPORT_CONTENTS } from "@/lib/content/assessment";
import { breadcrumbJsonLd, pageMetadata, serializeJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "What does searching old records cost you?",
  description: "Estimate what your engineers spend looking through old records each year, print a test to run this week, and get a free written recommendation.",
  path: "/assessment",
});

export default function AssessmentPage() {
  return (
    <div className="assessment-page">
      <TimeReview />
      <section id="assessment" className="wrap parts">
        <h2 className="site-h2">The free assessment</h2>
        <dl className="parts-list">
          {ASSESSMENT_PHASES.map(phase => <div key={phase.index}><dt>{phase.name}</dt><dd>{phase.detail}</dd></div>)}
          <div><dt>What the write-up covers</dt><dd><ul>{ASSESSMENT_REPORT_CONTENTS.map(({ label }) => <li key={label}>{label}</li>)}</ul></dd></div>
        </dl>
      </section>
      <CaseCall location="assessment" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd("Free assessment", "/assessment")) }} />
    </div>
  );
}
