import { FREE_ASSESSMENT_HREF } from "@/lib/site";
import { RF_EVENTS } from "@/lib/analytics/events";
import TimeReview from "@/components/TimeReview";
import FreeAssessment from "@/components/FreeAssessment";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title:"Free workflow assessment and time calculator",
  description:"Estimate the cost of a manual process, keep a one-page brief and book a free review with our engineers. Get a written recommendation with no obligation.",
  path:"/assessment",
});

export default function AssessmentPage() {
  return <div className="rf-assessment-page">
    <header className="flow-wrap rf-spread">
      <div>
        <p className="flow-kicker">Free assessment</p>
        <h1>What’s the delay costing you<span>?</span></h1>
      </div>
      <div>
        <p className="flow-deck">Try your numbers. Keep the brief. No email required. Then get a written recommendation from the engineers who would do the work, at no cost.</p>
        <div className="flow-actions">
            <a className="flow-pill flow-primary" href={FREE_ASSESSMENT_HREF} data-rf-event={RF_EVENTS.bookingClicked}
              data-rf-location="assessment">Book the free assessment</a>
            <a className="flow-link" href="#assessment">What you get</a>
          </div>
      </div>
    </header>
    <TimeReview />
    <FreeAssessment />
  </div>;
}
