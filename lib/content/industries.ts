import type { IconName } from "@/components/Icon";

import { markets } from "./markets";

export interface Stall {
  text: string;
  icon: IconName;
}

/** A named sector. Rendered as a card inside its group page and in the marquee. */
export interface Industry {
  name: string;
  /** One line. What we would actually be working on there. */
  detail: string;
}

export interface IndustryGroup {
  slug: string;
  name: string;
  /** One line. Nav hint and listing-card subtitle. Names their job, not ours. */
  hint: string;
  /**
   * What we do for this sector, in one plain sentence that stands on its own:
   * who it is for, what gets built, and what that gives them. It opens the
   * page, ahead of the lead, because the lead starts with the sector's problem
   * and a reader (or an assistant quoting the page) should not have to read on
   * to learn what is on offer.
   */
  answer: string;
  /** Page lead. Two sentences. */
  lead: string;
  /**
   * The `<title>`, before the site suffix. `name` is the H1 and the menu
   * label; a sector name alone ("Public Safety") says nothing about AI to
   * someone scanning a results page.
   */
  metaTitle: string;
  /**
   * The search description, 120 to 160 characters. The lead runs to twice
   * that and was being truncated or replaced.
   */
  metaDescription: string;
  /** Where the work gets stuck here. Lines a reader recognises themselves in. */
  stalls: Stall[];
  /** What we install, keyed to `LAYERS[].index` so the four layers stay the spine. */
  installs: { layer: string; detail: string }[];
  /**
   * Case study slugs that count as proof here, in display order. May be empty —
   * the band is hidden rather than padded. See the module header.
   */
  proof: string[];
  /** Sector-specific free-assessment hook. */
  assessmentHook: string;
  industries: Industry[];
  /** Buyers here procure through government, so the page links to gov.regainflow.com. */
  gov?: boolean;
}

/** The six primary markets, followed by two specialty routes still linked
 * from the hub and used by the publishing pipeline and historical studies. */
export const INDUSTRY_GROUPS: IndustryGroup[] = [
  {
    ...markets.manufacturing,
    metaTitle: "AI for aerospace and industrial manufacturing",
    metaDescription:
      "Find part history, connect inspection findings to work orders and route exceptions for review in aerospace, gas turbine and industrial manufacturing.",
    answer:
      "RegainFlow builds software that connects inspection reports, drawings and repair histories to the part on the shop floor.",
    lead:
      "A turbine blade comes back with a finding. Before engineering can respond, someone has to find the serial number, check the drawing revision and pull the last repair. We bring those records into the case your team already opened.",
    industries: [
      { name: "Aerospace & engine overhaul", detail: "Trace an engine through induction, inspection, repair and test." },
      { name: "Industrial gas turbines", detail: "Match service bulletins and inspection records to a unit and outage." },
      { name: "Component suppliers", detail: "Connect customer complaints to lot history and dimensional checks." },
    ],
    stalls: [
      { icon: "fileSearch", text: "A customer describes a defect in an email. The serial number is buried in an attached scan." },
      { icon: "compare", text: "The inspection table has the measurement. The drawing that gives it meaning sits in another system." },
      { icon: "clock", text: "A similar finding went through engineering last quarter under a different part name." },
      { icon: "handoff", text: "The next shift can see that a case is open but cannot tell which review is holding it up." },
    ],
    installs: [
      { layer: "L1", detail: "Extract part identifiers and measurements, then test each field against records your quality team has checked." },
      { layer: "L2", detail: "Link cases to drawings, inspection tables and repair history by serial number, lot and revision." },
      { layer: "L3", detail: "Put the evidence beside the open case and route missing or conflicting records to an engineer. Your team makes the disposition." },
      { layer: "L4", detail: "Keep the original document and its revision with each result. Track extraction errors and time spent waiting for review." },
    ],
    proof: ["aerospace-rag-evaluation"],
    assessmentHook:
      "Pick one recurring finding. We’ll map how it moves from a customer report to an engineering decision, including where the case waits.",
  },
  {
    ...markets.healthcare,
    metaTitle: "Healthcare automation for denials and referrals",
    metaDescription:
      "Link denials to authorization records and referral documents, flag missing paperwork and help billing teams follow a claim through resubmission.",
    answer:
      "We bring the denial, authorization and referral into one review so billing staff can see what’s missing and who can fix it.",
    lead:
      "A payer says an authorization is missing. The referral team has it in a different portal. We connect the two records and route uncertain matches to staff before anyone resubmits the claim.",
    industries: [
      { name: "Specialty practices", detail: "Track referrals and missing paperwork." },
      { name: "Outpatient networks", detail: "Coordinate intake across locations." },
      { name: "Revenue cycle teams", detail: "Reconcile requests with payer correspondence." },
    ],
    stalls: [
      { icon: "fileSearch", text: "A biller spends half an hour reconstructing a denial from portal messages and notes." },
      { icon: "compare", text: "A scheduler has to open several portals to find one authorization status." },
      { icon: "clock", text: "A missing order comes to light when the patient calls to book." },
      { icon: "handoff", text: "A payer requests more information, but nobody owns the follow-up." },
    ],
    installs: [
      { layer: "L1", detail: "Identify document types and flag missing items against the intake checklist your staff uses." },
      { layer: "L2", detail: "Link referral records to supporting documents using approved identifiers. Leave uncertain matches for staff." },
      { layer: "L3", detail: "Show the source page, missing items and next owner in a staff queue. Clinicians retain all clinical decisions." },
      { layer: "L4", detail: "Work inside your approved environment with role-based access and logs for record access and corrections." },
    ],
    proof: [],
    assessmentHook:
      "Bring a sample denial or a blank referral form. Leave patient information out of the conversation.",
  },
  {
    ...markets.franchises,
    metaTitle: "Custom quotes and operations for franchise networks",
    metaDescription:
      "Help franchisees quote custom jobs, apply current pricing and route exceptions to an owner while keeping each store’s rules and records separate.",
    answer:
      "We connect the order, pricing rules and store exceptions so staff can quote a custom job while the customer is still there.",
    lead:
      "A buyer changes the shirt count and asks for a second print location. Staff copy the details from an email and rebuild the estimate. We keep the changes together and flag the price breaks that need a second look.",
    industries: [
      { name: "Franchisors", detail: "Publish operating standards and handle exceptions." },
      { name: "Multi-unit operators", detail: "Track recurring issues across locations." },
      { name: "Field support", detail: "Route requests with location and equipment details attached." },
    ],
    stalls: [
      { icon: "fileSearch", text: "A change to a custom order means retyping every line of an estimate." },
      { icon: "compare", text: "A franchisee has to repeat the store number and issue every time a ticket changes hands." },
      { icon: "clock", text: "Support answers the same question for a dozen locations without seeing the pattern." },
      { icon: "handoff", text: "A temporary regional exception stays in circulation after it expires." },
    ],
    installs: [
      { layer: "L1", detail: "Read a custom order and identify the price list, quantity breaks and local exceptions." },
      { layer: "L2", detail: "Connect the location directory, operating manuals and support history without mixing franchisees’ private records." },
      { layer: "L3", detail: "Hand unresolved questions to field support with the location, source material and prior replies attached." },
      { layer: "L4", detail: "Track repeat requests and unanswered questions so the operations team knows which procedure to revise." },
    ],
    proof: [],
    assessmentHook:
      "Bring a sample custom quote. We’ll trace what happens when the customer changes the quantity.",
  },
  {
    ...markets.distribution,
    metaTitle: "Distribution software for supplier rebates and orders",
    metaDescription:
      "Match supplier programs to invoices and credit memos, reconcile pack sizes and flag order exceptions while your distribution team can still correct them.",
    answer:
      "We match supplier terms to order lines, shipments and invoices so your team can document each claim and check the credit that arrives.",
    lead:
      "A distributor buys in cases, sells in units and gets a rebate on eligible shipments. One item appears under three codes. We reconcile the units and preserve the invoice line that supports each claim.",
    industries: [
      { name: "Industrial distributors", detail: "Match buyer codes to internal SKUs and units." },
      { name: "Wholesale operations", detail: "Check contract pricing and availability." },
      { name: "Warehouse teams", detail: "Reconcile pick tickets, shipment records and returns." },
    ],
    stalls: [
      { icon: "fileSearch", text: "A buyer rebuilds a rebate claim from invoices every quarter." },
      { icon: "compare", text: "A buyer’s part number matches two active SKUs." },
      { icon: "clock", text: "An order promises stock that another location has already allocated." },
      { icon: "handoff", text: "A short shipment turns into a search through delivery receipts and emails." },
    ],
    installs: [
      { layer: "L1", detail: "Read supplier terms and suggest eligible invoice lines with the source document attached." },
      { layer: "L2", detail: "Tie customer aliases and pack sizes to ERP items, warehouse availability and account terms." },
      { layer: "L3", detail: "Send uncertain units, pricing differences and substitutions to the order desk before posting." },
      { layer: "L4", detail: "Record approvals and compare drafts with the orders staff actually released to catch repeat errors." },
    ],
    proof: [],
    assessmentHook:
      "Choose one supplier claim. We’ll trace a line from the original order through to the credit memo.",
  },
  {
    ...markets.agencies,
    gov: true,
    answer: "RegainFlow builds search and case management tools for local, state and federal agencies, from public safety departments to permitting offices.",
    metaTitle: "AI for public agencies and public safety",
    metaDescription: "Help public employees find the current policy, assemble a permit file or respond to a records request while keeping the source available for review.",
    lead: "When a deputy asks which order applies, the answer needs to include the order itself. When a permit stalls, staff need to know what is missing and who can supply it.",
    stalls: [
      {
        icon: "calendarClock",
        text: "A grant has a spend deadline and the scope was written before anyone looked at the data.",
      },
      {
        icon: "duplicates",
        text: "Payroll, finance, and HR each hold a version of the same employee, and reconciliation is a person.",
      },
      {
        icon: "spreadsheet",
        text: "Every department normalizes vendor spreadsheets its own way, so nothing rolls up.",
      },
      {
        icon: "trail",
        text: "A system passed procurement and cannot produce the audit trail the auditor asks for.",
      },
    ],
    installs: [
      {
        layer: "L1",
        detail:
          "Assistants that answer policy and procedure questions from your documents, with the citation attached.",
      },
      {
        layer: "L2",
        detail:
          "Ingestion and reconciliation across the systems of record, with the rules written down instead of remembered.",
      },
      {
        layer: "L3",
        detail:
          "The work landing in the tools staff already use, so adoption is not a training program.",
      },
      {
        layer: "L4",
        detail:
          "Cost, access, and audit logging built in from the first deploy, not added after the first finding.",
      },
    ],
    proof: ["policy-assistant-field-demonstration", "government-energy-rag-platform"],
    assessmentHook:
      "Bring us the program you were handed. We will tell you what is fundable, what is not, and what the first ninety days should produce.",
    industries: [
      { name: "Public Safety", detail: "Search approved general orders and cite the source." },
      {
        name: "County & Local Government",
        detail: "Payroll, finance, HR, and the systems between them.",
      },
      {
        name: "State & Federal Agencies",
        detail:
          "Program data, case management, and multi-department reporting.",
      },
      {
        name: "Permitting & Records",
        detail: "Intake, normalization, retention, and public access.",
      },
      {
        name: "Risk Management",
        detail: "Vendor risk, claims history, and compliance evidence.",
      },
    ],
  },
  {
    ...markets.energy,
    answer: "RegainFlow connects equipment logs, technical manuals and work orders for power plants, natural gas operators and utility crews.",
    metaTitle: "AI for power generation, natural gas and utilities",
    metaDescription: "Search outage reports and maintenance history by asset, match work orders to equipment and help energy and utility teams plan their next service call.",
    lead: "Planning an outage starts with a question about one unit. We bring its last inspection, service notes and open work orders together so planners can see what still needs attention.",
    stalls: [
      {
        icon: "activity",
        text: "Thousands of sensor streams arrive every minute and an operator reads a fraction of them.",
      },
      {
        icon: "archive",
        text: "A pump fails and its maintenance history is in a spreadsheet nobody has opened since the last person retired.",
      },
      {
        icon: "database",
        text: "The historian holds ten years of data and no one has ever asked it a question.",
      },
      {
        icon: "clipboardList",
        text: "A consent decree needs a quarterly report and the numbers are assembled by hand every time.",
      },
    ],
    installs: [
      {
        layer: "L1",
        detail:
          "Models that learn what normal looks like on your equipment, then flag the departures worth a call-out.",
      },
      {
        layer: "L2",
        detail:
          "Telemetry, work orders, and asset history in one place, so a fault and its maintenance record arrive together.",
      },
      {
        layer: "L3",
        detail:
          "Alerts that reach the operator on shift, in the tool they already watch.",
      },
      {
        layer: "L4",
        detail:
          "Monitoring that runs on your infrastructure and holds up once the load is real.",
      },
    ],
    proof: ["government-energy-rag-platform"],
    assessmentHook:
      "Point us at one asset class and its telemetry. We will tell you what a model could catch, what it would miss, and what the data has to look like first.",
    industries: [
      { name: "Power Generation", detail: "Unit histories, turbine inspections and outage planning." },
      { name: "Natural Gas", detail: "Compressor service records and field work orders." },
      {
        name: "Utilities & Grid",
        detail: "Sensor telemetry, outage patterns, and asset condition.",
      },
      {
        name: "Water & Wastewater",
        detail:
          "Treatment monitoring, compliance reporting, and lift station health.",
      },
      {
        name: "Public Works & Transportation",
        detail: "Fleet, signals, permits, and maintenance history.",
      },
    ],
  },
  {
    slug: "public-safety",
    gov: true,
    name: "Public Safety",
    hint: "Law enforcement, fire & EMS, corrections, dispatch",
    answer:
      "RegainFlow builds AI systems for law enforcement, fire and EMS, corrections and dispatch agencies that let staff search and question their own case files, CAD logs and reports in plain language.",
    metaTitle: "AI for public safety agencies",
    metaDescription:
      "AI systems for law enforcement, fire and EMS, corrections and dispatch that make records searchable, with every answer traced to its source document.",
    lead: "Public safety agencies generate more record than anyone has time to read: CAD logs, incident reports, body camera transcripts, inspection histories. We build the systems that make that record searchable and answerable, and we build them so every answer traces back to the document it came from.",
    stalls: [
      {
        icon: "clock",
        text: "A records request lands with a ten-day clock and the search runs on a field nobody standardized.",
      },
      {
        icon: "unreconciled",
        text: "Every shift writes reports into one system and reads intelligence out of another, and the two never reconcile.",
      },
      {
        icon: "fileSearch",
        text: "A vendor demo answered questions beautifully and could not say which document it read.",
      },
      {
        icon: "compare",
        text: "CAD and RMS both hold the address history, and they disagree.",
      },
    ],
    installs: [
      {
        layer: "L1",
        detail:
          "Retrieval that cites the report, the page, and the date, so an answer survives review.",
      },
      {
        layer: "L2",
        detail:
          "One index across CAD, RMS, and the document archive, with access that follows the clearance a person already holds.",
      },
      {
        layer: "L3",
        detail:
          "Search inside the system the shift already has open, not a second tab nobody logs into.",
      },
      {
        layer: "L4",
        detail:
          "Deployment inside your boundary, with logging that shows who asked what and when.",
      },
    ],
    proof: ["policy-assistant-field-demonstration"],
    assessmentHook:
      "Bring us one records backlog or one report workflow. We will tell you what could be automated, what should not be, and what it would take.",
    industries: [
      {
        name: "Law Enforcement",
        detail: "Records, case files, intelligence, and public records requests.",
      },
      {
        name: "Fire & EMS",
        detail: "Incident reporting, inspection history, and response analytics.",
      },
      {
        name: "Corrections",
        detail:
          "Classification records, grievance tracking, and facility reporting.",
      },
      {
        name: "Dispatch & 911",
        detail: "CAD data, call volume patterns, and after-action review.",
      },
    ],
  },
  {
    slug: "defense-aerospace",
    gov: true,
    name: "Defense & Aerospace",
    hint: "Aerospace, defense, federal contractors",
    // No longer claims the site's case studies as this career's work. The
    // pre-RegainFlow record is a credibility line in the founder bios now, not
    // a portfolio — see the header in `lib/content/case-studies.ts`.
    answer:
      "RegainFlow builds retrieval and platform systems for defense, aerospace and federal contractors: searchable technical documentation and secure internal platforms that stand up to audit.",
    metaTitle: "AI for defense and aerospace",
    metaDescription:
      "Retrieval and platform engineering for defense, aerospace and federal contractors: searchable technical documentation and secure platforms built for audit.",
    lead: "Technical documentation nobody can search, secure platforms every team rebuilds, and engineering workflows held together by someone moving a file each morning. We engineer retrieval and platform systems inside organizations that audit everything. It is the environment the two of us spent our careers in before RegainFlow.",
    stalls: [
      {
        icon: "search",
        text: "A million technical documents and a search that only matches the words someone typed.",
      },
      {
        icon: "rebuild",
        text: "Every team rebuilds the same pipeline, the same security controls, and the same deployment path.",
      },
      {
        icon: "handoff",
        text: "The engineering workflow depends on someone moving a file between two tools every morning.",
      },
      {
        icon: "unmeasured",
        text: "A retrieval system is in production and nobody can say whether its answers got better or worse this quarter.",
      },
    ],
    installs: [
      {
        layer: "L1",
        detail:
          "Hybrid retrieval and grounded generation, with evaluations that tell you when quality moves.",
      },
      {
        layer: "L2",
        detail:
          "Structure-aware extraction over technical documents, with document- and field-level access holding.",
      },
      {
        layer: "L3",
        detail:
          "Applications and APIs that fit the engineering process instead of replacing it.",
      },
      {
        layer: "L4",
        detail:
          "Kubernetes, infrastructure as code, and one standardized deployment path, so teams stop rebuilding it.",
      },
    ],
    proof: ["aerospace-rag-evaluation"],
    assessmentHook:
      "Bring us a stalled pilot or a program someone handed you. We will give you our read on what is worth funding and what we would leave alone.",
    industries: [
      {
        name: "Aerospace Manufacturing",
        detail:
          "Technical documentation, manufacturing knowledge, and engineering workflow.",
      },
      {
        name: "Defense & Federal Contractors",
        detail: "Secure platforms, program data, and competitive intelligence.",
      },
    ],
  },
];

/**
 * Every sector name in group order, for the hero marquee.
 *
 * Flattened here rather than in the component so the marquee cannot fall out of
 * step with the pages, and so the order stays the positioning rather than
 * whatever a `.map()` happened to produce.
 */
export const INDUSTRY_NAMES: string[] = INDUSTRY_GROUPS.flatMap((group) =>
  group.industries.map((industry) => industry.name),
);

/** Which group a sector name belongs to, for linking the marquee. */
export const GROUP_BY_INDUSTRY: Record<string, IndustryGroup> =
  Object.fromEntries(
    INDUSTRY_GROUPS.flatMap((group) =>
      group.industries.map((industry) => [industry.name, group] as const),
    ),
  );

export function groupBySlug(slug: string): IndustryGroup | undefined {
  return INDUSTRY_GROUPS.find((group) => group.slug === slug);
}
