import type { StageModelId } from "@/components/stage-models/StageModel";

export type StageId = Extract<StageModelId, "discover" | "build" | "implement" | "scale">;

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

// IDs double as permanent deep links. Keep #scale for existing handoff links.
export const STAGES: Stage[] = [
  {
    id: "discover", index: "01", name: "Discover",
    promise: "Where did the repair lose a day?",
    summary: "Trace the last delay with the person who resolved it.",
    copy: "A part is waiting for review. The inspector has a serial number, a scanned table and two drawing revisions. We follow the search, including the call to the one person who knows which revision applies.",
    listLabel: "What we agree on",
    items: ["Time to a verified answer today", "Which errors require a stop", "Who can accept the result"],
    transformation: "A baseline and a test your team trusts",
  },
  {
    id: "build", index: "02", name: "Build",
    promise: "Keep the reading with the part.",
    summary: "Connect the records and run the first version against known answers.",
    copy: "We link the part number, drawing revision and measurement to the same row of the source table. Then we try the cases that fooled the old search, including parts with nearly identical identifiers.",
    listLabel: "What we build",
    items: ["Connections to the existing records", "A view of the original table beside the finding", "Repeatable checks using reviewed cases"],
    transformation: "A working fix tested on past cases",
  },
  {
    id: "implement", index: "03", name: "Implement",
    promise: "What if the revisions disagree?",
    summary: "Put the fix in the tools your staff use and route exceptions to a reviewer.",
    copy: "A conflicting revision should stop the handoff. We put both records in the reviewer’s queue and keep the decision with engineering. Your operators try the new path alongside the current one before switching over.",
    listLabel: "What goes live",
    items: ["Access rules for each role", "Exception routing with a named owner", "A rollout and rollback plan"],
    transformation: "A workflow running in your environment",
  },
  {
    id: "scale", index: "04", name: "Handoff",
    promise: "Can your team repeat the test?",
    summary: "Measure the change, train the next owner and agree on support.",
    copy: "We compare similar cases before and after rollout. How long did verification take? How often did a reviewer correct the result? Your team runs the same checks after a software change and knows what to do if accuracy slips.",
    listLabel: "What stays with you",
    items: ["Before-and-after results and remaining errors", "Test cases and operating instructions", "A trained owner and an optional support plan"],
    transformation: "A result your team can check independently",
  },
];

export const ENGAGEMENT_PATH = [
  {
    step: "01", name: "Free assessment",
    detail: "Bring one example. We’ll identify the likely cause, what a change depends on and whether it merits more work.",
    output: "A written recommendation you can use yourself",
  },
  {
    step: "02", name: "Defined project",
    detail: "We agree on scope, price and an acceptance test. If the cause still needs investigation, we can quote a focused review before you commit to a build.",
    output: "A decision on the investment or a working fix",
  },
  {
    step: "03", name: "Handoff or support",
    detail: "Your staff can take over. If your records, systems or rules change often, we can agree on what we’ll maintain and how often we’ll check performance.",
    output: "A named owner for the next change",
  },
];
