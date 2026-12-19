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
      "RegainFlow engineers software that helps staff find evidence in records, check exceptions and route work for review. We connect it to the systems the team already uses and train them to run it.",
  },
  {
    question: "Who does RegainFlow work with?",
    answer: AUDIENCE,
  },
  {
    question: "How does an engagement start?",
    answer:
      "Start with a 30-minute conversation about one case. We then review the workflow, give you a written recommendation and include a focused follow-up if it would change the decision.",
  },
  {
    question: "What does it cost to start?",
    answer:
      "The assessment and report are free. You can use the recommendation yourself. If you want us to investigate further or implement it, we agree on scope, price and a test before that work starts.",
  },
  {
    question: "How is RegainFlow different from a typical AI consultancy?",
    answer:
      "The engineers who trace the delay with your team also build the fix and measure the result. If the issue is an unclear approval rule, we’ll say so before recommending software.",
  },
  {
    question: "Can our team take over the system afterwards?",
    answer:
      "Yes, and it is designed for that from the start. Documentation, runbooks, and portability are built in, so a handoff is a decision rather than a rescue. You can continue together, scale down, or transfer cleanly — dependency is treated as a failure mode, not a business model.",
  },
  {
    question: "Where is RegainFlow based?",
    answer:
      "Orlando, Florida, serving organizations across the United States. Work is done inside your repositories, your review process, and your delivery rhythm rather than at arm's length.",
  },
];
