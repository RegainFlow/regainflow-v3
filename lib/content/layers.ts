export interface Layer {
  index: string;
  name: string;
  enables: string;
  mechanisms: string[];
}

/**
 * The four layers we engineer. Enabling lines are RegainFlow-authored framing,
 * pending commercial review.
 */
export const LAYERS: Layer[] = [
  {
    index: "L1",
    name: "AI & Intelligence",
    enables:
      "Read the inspection table, identify the right row and flag uncertain matches.",
    mechanisms: [
      "Agents",
      "RAG",
      "Applied ML",
      "Model integration",
      "Evaluation",
    ],
  },
  {
    index: "L2",
    name: "Data & Knowledge",
    enables:
      "Connect documents to part numbers, revisions and source systems.",
    mechanisms: ["Pipelines", "Retrieval", "Quality", "Access", "Governance"],
  },
  {
    index: "L3",
    name: "Product & Workflow",
    enables: "Put evidence in the reviewer’s queue and capture the decision.",
    mechanisms: ["Applications", "Interfaces", "Integrations", "Automation"],
  },
  {
    index: "L4",
    name: "Platform & Operations",
    enables:
      "Track errors, access and operating cost. Run the same checks after releases.",
    mechanisms: [
      "Cloud",
      "Deployment",
      "Inference",
      "Observability",
      "MLOps / LLMOps",
      "Security",
      "Cost",
    ],
  },
];
