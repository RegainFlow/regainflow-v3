import { marketList, type MarketSlug } from "./markets";

// Illustrative inputs. No benchmark, production or customer data.
const reviews = {
  "manufacturing": {
    model: "turbofan", label: "Shop visit records", unit: "reviews",
    inputs: [80,25,55,30], question: "Can a planner trace an inspection to the right engine visit?",
    sources: "Work order, job card and inspection sheet",
    test: "Take ten closed work orders. Ask a planner to locate the supporting inspection for each one. Include two similar parts from different engine visits.",
    build: "Link the work order to its source rows. Flag conflicting serial numbers and revisions for the inspector.",
    measure: "Minutes to find the right sheet and incorrect matches per review.",
  },
  "healthcare": {
    model: "scanner", label: "Denial review", unit: "claims",
    inputs: [140,18,38,25], question: "How long does it take to find a missing authorization?",
    sources: "Referral, authorization history and denial notice",
    test: "Use ten de-identified examples in your own system. Time the search for the missing evidence separately from waiting for the payer.",
    build: "Group the referral and payer responses in one work queue. Show the missing document and the staff member responsible.",
    measure: "Minutes spent searching and claims returned for the same missing document.",
  },
  "franchises": {
    model: "store", label: "Quote consistency", unit: "quotes",
    inputs: [110,22,32,25], question: "Would two stores quote the same order differently?",
    sources: "Quote request, store price list and approved exceptions",
    test: "Send an identical sample order to two locations. Compare setup fees, turnaround and quantity breaks before comparing the final price.",
    build: "Apply shared pricing rules and show the store manager which overrides need approval.",
    measure: "Time to prepare a quote and revisions caused by price discrepancies.",
  },
  "distribution": {
    model: "conveyor", label: "Rebate reconciliation", unit: "claims",
    inputs: [320,12,40,20], question: "Which rebates are still waiting on a credit memo?",
    sources: "Invoice, rebate terms and credit memo",
    test: "Trace ten submitted rebates to the credits received. Include one partial credit and one claim with no response.",
    build: "Match each invoice to the credit received. Route short payments and unmatched claims to a named owner.",
    measure: "Review minutes and claims still unmatched after reconciliation.",
  },
  "federal-state-local": {
    model: "radio", label: "Policy lookup", unit: "requests",
    inputs: [90,15,45,20], question: "Can two reviewers find the same current order?",
    sources: "Approved policy library, effective dates and revision history",
    test: "Give two reviewers the same five questions. Ask each to cite the section and effective date without sharing their results.",
    build: "Search approved records by effective date and show the exact source paragraph alongside each answer.",
    measure: "Time to locate a source and answers that cite a superseded order.",
  },
  "infrastructure-utilities": {
    model: "wind", label: "Outage planning", unit: "orders",
    inputs: [95,35,68,25], question: "Which jobs are still open on this unit?",
    sources: "Asset register, work orders and shift handover notes",
    test: "Pick a completed outage. Compare the open work list at handover with the asset register and count the calls needed to resolve a mismatch.",
    build: "Connect each order to its unit. Put conflicting status updates in the planner’s review queue.",
    measure: "Minutes spent reconciling orders and open jobs missed at handover.",
  },
} as const satisfies Record<MarketSlug, unknown>;

export const workflows = marketList.map(({ slug, name }) => ({
  ...reviews[slug],
  sector: name,
}));
