import type { StageModelId } from "@/components/stage-models/StageModel";

export type StageId = Extract<StageModelId, "discover" | "implement" | "scale">;

export interface Stage {
  id: StageId;
  index: string;
  name: string;
  promise: string;
  /** One line. Used on the home summary, where there is no room for `copy`. */
  summary: string;
  copy: string;
  listLabel: string;
  items: string[];
  transformation: string;
}

/**
 * The three services, shared by the home summary and the full `/services`
 * panels so the two can never drift.
 */
export const STAGES: Stage[] = [
  {
    id: "discover",
    index: "01",
    name: "Discover",
    promise: "Choose the first workflow",
    summary:
      "We trace one case from intake to resolution and measure where it waits.",
    copy: "We sit with the people doing the work, follow a recent case and check what the systems recorded. You get a written recommendation, the data it depends on and a way to measure whether the change helps.",
    listLabel: "Outputs",
    items: [
      "Workflow costs and expected savings",
      "Readiness and operating-model audit",
      "Use-case prioritization",
      "Solution architecture",
      "Delivery roadmap",
    ],
    transformation: "A scoped project and a baseline",
  },
  {
    id: "implement",
    index: "02",
    name: "Implement",
    promise: "Build and test the workflow",
    summary:
      "We connect the records, build the interface and test it against cases your staff has already resolved.",
    copy: "We build in your environment, connect the tools your staff use and run past cases through the new workflow. Your reviewers check the results and decide what needs a human decision before rollout.",
    listLabel: "Capabilities",
    items: [
      "GenAI and ML engineering",
      "Data and knowledge engineering",
      "Full-stack product and workflow engineering",
      "API and enterprise integration",
      "Cloud and platform engineering",
      "Evaluation, testing, and production deployment",
    ],
    transformation: "Software running in your environment",
  },
  {
    id: "scale",
    index: "03",
    name: "Scale",
    promise: "Operate and hand off",
    summary:
      "Your team learns to monitor results, handle failures and make the next change.",
    copy: "We track accuracy, usage and cost once the system is live. Your engineers work through releases, failed imports and recovery with us. You choose when to take over.",
    listLabel: "Capabilities",
    items: [
      "Evaluation and quality systems",
      "Observability and operational visibility",
      "MLOps and LLMOps",
      "Inference performance and cost controls",
      "Security and governance",
      "Model and vendor portability",
      "Managed operation, knowledge transfer, or structured handoff",
    ],
    transformation: "Operations your team can take over",
  },
];

/**
 * The shape of the commitment, and deliberately only the shape. Scope, price,
 * and success measures belong to a specific engagement and are agreed there —
 * putting them on a marketing page would be promising something before we know
 * what we are looking at.
 */
export const ENGAGEMENT_PATH = [
  {
    step: "01",
    name: "Free assessment",
    detail:
      "A working conversation about what you are trying to move into production, what is already in flight, and where the real obstacle sits. No cost and no obligation.",
    output: "A clear read on what is worth doing",
  },
  // "First production workflow", not "Pilot". The manifesto opens with "A pilot
  // is not a result", so selling one as step two was the site contradicting
  // itself in two places a reader can hold at once. The rename is also the more
  // accurate description: this ships into the real environment.
  {
    step: "02",
    name: "First production workflow",
    detail:
      "Start with the highest-value feasible workflow, deploy it in the real environment, and measure whether it earns expansion. One team, defined sources, and a representative set of questions the system has to answer — scoped together before it starts.",
    output: "A working system in one workflow",
  },
  {
    step: "03",
    name: "Managed operations or transfer",
    detail:
      "Ongoing ownership of source synchronization, permissions, evaluation, freshness, usage, and the next workflows — for as long as it is useful. Scale it down or transfer it whenever you choose.",
    output: "A capability that keeps improving",
  },
];
