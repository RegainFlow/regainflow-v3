import type { IconName } from "@/components/Icon";

/** The free assessment: a call, a working session and a written recommendation. */

/**
 * The claim, said three ways.
 *
 * `$0` now leads `AssessmentReport` as the price mark, so `FreeAssessment` no
 * longer renders this trio — the panel says the same thing with the deliverable
 * attached. Retained because `AssessmentCallout` and `app/llms.txt/route.ts`
 * still read it, and because "no obligation" and "no sales decks" are answers
 * to objections the price alone does not address.
 */
export const ASSESSMENT_PROOF = [
  { value: "$0", label: "What it costs" },
  { value: "None", label: "Obligation after" },
  { value: "Zero", label: "Sales decks involved" },
];

export interface ReportSection {
  label: string;
  icon: IconName;
}

/**
 * What the written report covers — the answer to "what am I actually getting",
 * and the reason `AssessmentReport` exists to render it as a document.
 *
 * These six carry icons where the rest of the site's lists do not, and they are
 * the strongest case for them anywhere here: six genuinely distinct categories,
 * no order between them, each one a thing rather than an argument.
 */
export const ASSESSMENT_REPORT_CONTENTS: ReportSection[] = [
  { label: "The case most worth fixing first", icon: "opportunity" },
  { label: "What’s in the way today", icon: "hardHat" },
  { label: "Which records and systems it depends on", icon: "dependencies" },
  { label: "Access, security and compliance limits", icon: "security" },
  { label: "Recommended next step", icon: "nextStep" },
  { label: "What you could do without us", icon: "path" },
];

/** The document itself, named and priced. Rendered by `AssessmentReport`. */
export const REPORT_NAME = "Opportunity report";
export const REPORT_PRICE = "$0";
export const REPORT_TERMS = "Yours to keep · No obligation";

export interface AssessmentPhase {
  /** A real sequence, so it keeps its number. See `docs/DESIGN.md`. */
  index: string;
  /** What happens, not what it means for you. The detail carries that. */
  name: string;
  detail: string;
}

export const ASSESSMENT_PHASES: AssessmentPhase[] = [
  {
    index: "01", name: "Bring one case",
    detail: "In a 30-minute call, tell us what came in, who had to look into it and how often it happens. A description is enough. Keep controlled records in your own systems.",
  },
  {
    index: "02", name: "Walk us through the work",
    detail: "We follow the search with the person who did it. Together we note where the records were, what was missing and how long each part took.",
  },
  {
    index: "03", name: "Get a written recommendation",
    detail: "A few pages: the first change we’d try, what it depends on and what we’d leave alone. Sometimes the fix is a clearer approval rule.",
  },
  {
    index: "04", name: "Check the recommendation",
    detail: "If a question could change the decision, we include a focused follow-up at no charge. You can use the report yourself, ask us to scope a project or stop here.",
  },
];

export const ASSESSMENT_CTA = "Book the free assessment";
