/** What a new system tends to leave for someone to do by hand. */
export const ROLLOUTS = [
  {
    system: "ERP", full: "Enterprise resource planning",
    question: "Which old part numbers map to this item after the conversion?",
    work: "We check the old identifiers against your approved mapping and flag the ones that could mean two things.",
  },
  {
    system: "MES", full: "Manufacturing execution",
    question: "Which units passed on a retest but failed their first inspection on the old line?",
    work: "We link the original tests, rework and retests to your production register.",
  },
  {
    system: "QMS", full: "Quality management",
    question: "Did this defect show up in complaints that stayed in the previous system?",
    work: "We trace the older cases to their lots and inspection records, and list any file we couldn’t verify.",
  },
  {
    system: "AI assistant", full: "Search and chat over your documents",
    question: "Does the decision it found apply to this serial number and revision?",
    work: "We show the source, its effective date and any conflict, so an engineer can judge.",
  },
];
