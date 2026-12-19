import TimeReview from "@/components/TimeReview";
import FreeAssessment from "@/components/FreeAssessment";
import { pageMetadata } from "@/lib/seo";
import "./assessment.css";

export const metadata = pageMetadata({
  title: "Free engineering assessment and workflow brief",
  description: "Choose a workflow, estimate the time at stake and keep a one-page test plan. Get RegainFlow’s written recommendation at no cost.",
  path: "/assessment",
});

export default function AssessmentPage() {
  return <div className="rf-assessment-page">
    <TimeReview />
    <FreeAssessment />
  </div>;
}
