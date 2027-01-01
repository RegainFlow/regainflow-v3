import { AUDIENCE } from "@/lib/site";

/**
 * The questions a buyer actually asks, answered in their own terms.
 *
 * Written answer-first on purpose: retrieval is chunk-level, so an answer that
 * arrives in the first sentence survives being lifted out of the page, and one
 * that builds to a conclusion does not. Every claim here restates something
 * already committed to elsewhere in `lib/content/*` — this module adds phrasing,
 * not new promises.
 *
 * Rendered visibly on `/llm-info` and emitted as `FAQPage` from the same array,
 * because structured data that disagrees with the visible page is a rich-result
 * violation rather than a shortcut.
 */

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ: FaqItem[] = [
  {
    question: "What does RegainFlow do?",
    answer:
      "RegainFlow recovers a manufacturer’s old inspection, repair, test and service records and connects them by part, serial number, lot and revision. An engineer can then see what happened before, what was decided, and whether that decision applies to the equipment in front of them.",
  },
  {
    question: "Who does RegainFlow work with?",
    answer: AUDIENCE,
  },
  {
    question: "How does an engagement start?",
    answer:
      "With a free 30-minute conversation about one case your team has closed. We follow how the answer was found, then give you a written recommendation.",
  },
  {
    question: "What does it cost to start?",
    answer:
      "The assessment and report are free. You can use the recommendation yourself. If you want us to investigate further or implement it, we agree on scope, price and a test before that work starts.",
  },
  {
    question: "How is RegainFlow different from a typical AI consultancy?",
    answer:
      "The two engineers who sit with your team also build the system and run the test. Your people pick closed cases with known answers, run the current method and ours side by side, and score both. If a clearer approval rule would fix the problem, we say so before recommending software.",
  },
  {
    question: "We are moving to a new ERP, MES or QMS. Do we still need this?",
    answer:
      "Often, yes. A rollout moves the open work first, and older cases and the links between them tend to stay behind. We work alongside the provider on that history. If your new system already covers it, we’ll tell you.",
  },
  {
    question: "Who decides whether an earlier decision applies?",
    answer:
      "The client’s engineers. RegainFlow shows the source page, its effective date and any conflict, and lists what it could not verify. Disposition and approval stay with the people who hold that authority.",
  },
  {
    question: "Can our team take over the system afterwards?",
    answer:
      "Yes. A named owner on your team runs a case alone before we leave. You get the code, the test cases and the operating instructions, and support is optional.",
  },
  {
    question: "Where is RegainFlow based?",
    answer:
      "Orlando, Florida, serving manufacturers across the United States. The system runs inside infrastructure the client controls.",
  },
];
