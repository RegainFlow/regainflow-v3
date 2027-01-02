export type StageId = "discover" | "build" | "implement" | "scale";

export interface Stage {
  id: StageId;
  /** Operation number, counted in tens the way a shop traveler does. */
  index: string;
  name: string;
  /** The question this step has to settle. */
  promise: string;
  /** One line, for lists. */
  summary: string;
  copy: string;
  /** What we need from the client's people. */
  yours: string;
  listLabel: string;
  items: string[];
  /** What has to be true before the next step starts, and who says so. */
  transformation: string;
  signoff: string;
}

// IDs double as permanent deep links. Keep them for links already sent out.
export const STAGES: Stage[] = [
  {
    id: "discover", index: "10", name: "Walk through a case",
    promise: "Where did the last one get stuck?",
    summary: "Follow a closed case with the engineer who worked it.",
    copy: "Pick a case your team has already closed. We sit with the person who worked it and follow every search, phone call and dead end, from the question that came in to the answer that went out. Then we write down how long each part took.",
    yours: "The engineer who worked the case, for about half a day.",
    listLabel: "What you get",
    items: ["A map of every record the case needed and where it was", "How long the searching takes today", "The mistakes that would be unacceptable in an answer"],
    transformation: "We agree on the question worth answering.",
    signoff: "Your engineering or quality lead",
  },
  {
    id: "build", index: "20", name: "Build the history",
    promise: "Can we put the records back together?",
    summary: "Recover the old records and connect them by part, serial number and revision.",
    copy: "We pull the records from the systems they ended up in, including scans and paper. Each one gets tied to the lot, serial number and drawing revision it belongs to. Where the records disagree or a page is missing, we mark it and leave it visible.",
    yours: "Read access to the records, and someone who can explain the odd ones.",
    listLabel: "What you get",
    items: ["One connected history for the parts in scope", "A link from every entry to its original page", "A list of gaps and conflicts, by lot or serial number"],
    transformation: "Your people check a sample of the links against the originals.",
    signoff: "The records’ owner",
  },
  {
    id: "implement", index: "30", name: "Run both methods",
    promise: "Does it hold up against your own answers?",
    summary: "Compare the new way with the current one on cases whose answers you know.",
    copy: "Your team picks closed cases and keeps the answers to itself. One reviewer works each case the usual way and another works it with the connected history. We count the minutes, the findings each one missed and the wrong matches, then show you both sets.",
    yours: "Closed cases with known answers, and two reviewers.",
    listLabel: "What you get",
    items: ["Both methods, measured on the same cases", "Every error, ours included, with its cause", "The working tool inside the system your reviewers already use"],
    transformation: "Your reviewers decide whether it goes into daily use.",
    signoff: "The engineers who’d have to rely on it",
  },
  {
    id: "scale", index: "40", name: "Hand it over",
    promise: "Can your team repeat it without us?",
    summary: "Train an owner inside your team to run it, test it and change it.",
    copy: "Someone on your team runs the next case while we watch. They rerun the test after a software change, and they know what to do when a result looks wrong. If you want us to stay on for upkeep, we agree on what that covers.",
    yours: "A named owner.",
    listLabel: "What you get",
    items: ["The code, the test cases and the operating instructions", "A trained owner who has run a case alone", "A support agreement, if you want one"],
    transformation: "Your owner completes a case from start to finish.",
    signoff: "Your named owner",
  },
];

export const ENGAGEMENT_PATH = [
  {
    step: "01", name: "Free assessment",
    detail: "A 30-minute call about one case, and a follow-up if the answer depends on it.",
    output: "A written recommendation you can use without us",
  },
  {
    step: "02", name: "A fixed project",
    detail: "We agree on the parts, records and question in scope, the price and the acceptance test before work starts. If the cause is still unclear, we can quote a shorter review first.",
    output: "A working history, tested on your own cases",
  },
  {
    step: "03", name: "Handover or support",
    detail: "Your team runs it. If your systems or rules change often, we can agree on what we maintain and how often we retest.",
    output: "A named owner for the next change",
  },
];
