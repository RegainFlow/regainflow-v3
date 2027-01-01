import type { Machine } from "@/components/records/cloud";

/**
 * The manufacturing sectors we write for. Every public industry page comes
 * from this list. Describe the question an engineer there has to answer and
 * the records that hold it. Do not imply client work we have not done.
 */
export interface Sector {
  slug: string;
  name: string;
  /** Nav and list line: what they make. */
  makes: string;
  machine: Machine;
  /** Says what the characters draw, for readers who can't see the canvas. */
  picture: string;
  question: string;
  lead: string;
  /** Who usually gets asked. */
  asked: string;
  records: { name: string; holds: string }[];
  /** Where the history goes missing. */
  gaps: string[];
  connect: string;
  measure: string;
  opening: string;
  metaTitle: string;
  metaDescription: string;
}

export const SECTORS: Sector[] = [
  {
    slug: "medical-devices",
    name: "Medical devices",
    makes: "Imaging, infusion, surgical and implantable devices",
    machine: "scanner",
    picture: "An imaging scanner and patient table",
    question: "Which other lots showed the same problem?",
    lead: "A complaint arrives with a device serial number, or without one. Before quality can decide how far the problem goes, someone has to pull years of build and inspection records and read them lot by lot.",
    asked: "Usually a complaint investigator or quality engineer, with a reporting deadline running.",
    records: [
      { name: "Device history records", holds: "What was built, from which lots, and who signed each step" },
      { name: "Inspection sheets", holds: "First results, including the failures that a later retest covered up" },
      { name: "Complaint files", holds: "Earlier reports of the same symptom under a different description" },
      { name: "Service and returns", holds: "What a technician found when the unit came back" },
    ],
    gaps: [
      "Complaints closed before the quality system changed often stay in the old one.",
      "A report of final results leaves out every unit that failed first and passed on a retest.",
      "The customer didn’t supply a lot number, so the link to the build is an inference and should be labeled as one.",
    ],
    connect: "We tie each complaint to its build, its inspection results and its service history by lot, serial number and revision. When a record is missing or two disagree, the lot is listed as unverified. Quality owns every disposition.",
    measure: "Reviewer minutes per case, missed findings, false lot links and lots left unresolved, for your current method and for ours.",
    opening: "Bring one recurring complaint your team has already closed. We’ll walk through how the lots were found.",
    metaTitle: "Medical device complaint and lot history",
    metaDescription: "RegainFlow connects device history records, inspection sheets and past complaints so medical device quality teams can trace a problem to the lots it affects.",
  },
  {
    slug: "aerospace-engines",
    name: "Aircraft engines and aerospace components",
    makes: "Engines, rotating parts, structures and accessories",
    machine: "turbofan",
    picture: "A turbofan engine with its case cut away",
    question: "Does the earlier repair decision cover this serial number?",
    lead: "A part is on the bench with a finding. Engineering dealt with something similar years ago. The support engineer has to find that decision, then work out whether it reaches the serial number and revision now in the shop.",
    asked: "Usually a product support or repair engineer, while the customer waits for an answer.",
    records: [
      { name: "Repair decisions", holds: "What was approved, the reasoning and the serial numbers it covers" },
      { name: "Shop visit reports", holds: "Findings, measurements and work done each time the unit came in" },
      { name: "Drawings and change notices", holds: "Which revision applied on the day the part was made" },
      { name: "Test records", holds: "Rejected runs as well as the accepted one" },
    ],
    gaps: [
      "The same finding is filed under three part names and two customer codes.",
      "A measurement is easy to find. The drawing revision that gives it meaning sits in another system.",
      "The engineer who made the call retired, and the reasoning went into an email.",
    ],
    connect: "We link earlier cases to the part, serial number and drawing revision they applied to, and open them beside the case your engineers are already working. The source page and its effective date come with every result.",
    measure: "Time to a verified answer, and how often an engineer corrects the record we matched.",
    opening: "Bring one finding that came up twice. We’ll trace what the second engineer could have known.",
    metaTitle: "Aerospace repair history and engineering decisions",
    metaDescription: "RegainFlow links repair decisions, shop visit reports and drawing revisions by serial number so aerospace engineers can check whether an earlier decision applies.",
  },
  {
    slug: "gas-turbines",
    name: "Gas turbines and power equipment",
    makes: "Industrial gas turbines, compressors and generators",
    machine: "rotor",
    picture: "A turbine rotor stage",
    question: "What did we find in this unit at the last outage?",
    lead: "An outage window is short and the planning starts months before. The unit’s history is spread across outage reports, parts records and the notes of whoever was on site.",
    asked: "Usually a fleet or outage engineer, before parts are ordered.",
    records: [
      { name: "Outage reports", holds: "Findings by stage, with photographs and hand-written additions" },
      { name: "Parts and repair history", holds: "Where each blade set has run and how many intervals it has left" },
      { name: "Service bulletins", holds: "Which units each bulletin covers and when it was carried out" },
      { name: "Balance and test data", holds: "Readings from before and after each repair" },
    ],
    gaps: [
      "Parts move between units and their hours are carried over by hand.",
      "A bulletin is marked complete without naming the serial numbers it was done on.",
      "Two sites describe the same wear in different words.",
    ],
    connect: "We assemble one history per unit and per part set, matched by serial number, and flag the intervals where no record survives.",
    measure: "Hours spent collecting a unit’s history, and the number of gaps found before the outage starts.",
    opening: "Bring the last outage where a finding surprised you. We’ll look for it in the earlier reports.",
    metaTitle: "Gas turbine outage and parts history",
    metaDescription: "RegainFlow assembles outage reports, parts records and service bulletins into one history per unit for gas turbine and power equipment manufacturers.",
  },
  {
    slug: "defense-aerospace",
    name: "Defense systems and rotorcraft",
    makes: "Airframes, vehicles, sensors and ground equipment",
    machine: "helicopter",
    picture: "A helicopter",
    question: "Which configuration is this unit actually in?",
    lead: "Programs outlast the systems that recorded them. A component moves between platforms, a depot follows a procedure that was later replaced, and the configuration on file stops matching the hardware.",
    asked: "Usually a sustainment or configuration engineer on a long-running program.",
    records: [
      { name: "Configuration records", holds: "The part number each position should have, by unit" },
      { name: "Component history cards", holds: "Hours, transfers and removals" },
      { name: "Depot repair orders", holds: "Work done and the version of the procedure it followed" },
      { name: "Technical manuals", holds: "Each revision and the dates it was in force" },
    ],
    gaps: [
      "Two sources list different part numbers for the same position.",
      "The program changed contractors and the new one received exports instead of the original files.",
      "Access rules keep related records in separate places, for good reason.",
    ],
    connect: "We reconcile the records by unit, position and effective date, and keep conflicts visible for the engineer who owns them. Access follows the permissions people already hold, inside infrastructure you control.",
    measure: "Time to confirm one unit’s configuration, and conflicts resolved against conflicts found.",
    opening: "Bring one unit whose paperwork and hardware disagree. Leave controlled data out of the first call.",
    metaTitle: "Defense equipment configuration and repair history",
    metaDescription: "RegainFlow reconciles configuration records, component histories and depot repair orders so defense manufacturers can confirm what is installed on each unit.",
  },
  {
    slug: "semiconductor-equipment",
    name: "Semiconductor and precision equipment",
    makes: "Process tools, optics, metrology and motion systems",
    machine: "optics",
    picture: "A precision lens assembly",
    question: "Did another site already solve this fault?",
    lead: "A tool goes down at a customer site. Somewhere in the service history another field engineer has seen the same alarm and fixed it. The note says what they changed, if anyone can find it.",
    asked: "Usually a field service or product engineer, with the customer’s line stopped.",
    records: [
      { name: "Field service reports", holds: "Symptoms, parts tried and the adjustment that worked" },
      { name: "Build travelers", holds: "Torque, alignment and test values as the tool left the factory" },
      { name: "Alignment and calibration records", holds: "Offsets before and after each move" },
      { name: "Change orders", holds: "Which tools shipped with the earlier design" },
    ],
    gaps: [
      "Each region keeps its service notes in its own format.",
      "The build values are on a traveler that was scanned and never indexed.",
      "A fix gets passed around by phone and never reaches the next design review.",
    ],
    connect: "We connect service reports to the tool’s build record and change level, so an engineer can search by symptom and see whether the fix fits the configuration in front of them.",
    measure: "Time from alarm to a confirmed earlier case, and how often that case held up.",
    opening: "Bring one alarm that took several visits to clear. We’ll look for it in the earlier reports.",
    metaTitle: "Semiconductor equipment service history",
    metaDescription: "RegainFlow connects field service reports to build and calibration records so semiconductor and precision equipment makers can reuse fixes that already worked.",
  },
  {
    slug: "heavy-equipment",
    name: "Heavy and off-highway equipment",
    makes: "Construction, mining, agricultural and rail equipment",
    machine: "excavator",
    picture: "A tracked excavator",
    question: "Is this warranty claim part of a pattern?",
    lead: "Claims arrive from hundreds of dealers, each describing the failure in its own way. Whether they share a cause depends on when each machine was built and what changed on the line that month.",
    asked: "Usually a warranty or reliability engineer, before the next production release.",
    records: [
      { name: "Warranty claims", holds: "Hours at failure, dealer notes and photographs" },
      { name: "Build records", holds: "Serial number ranges, options and station sign-offs" },
      { name: "Weld and torque inspections", holds: "Rework done before paint" },
      { name: "Engineering changes", holds: "The first unit built to the new design" },
    ],
    gaps: [
      "A change applies “from unit 1,450” and nobody has checked the claims on either side of it.",
      "Dealer descriptions don’t match the failure codes.",
      "Rework on the line is written on paper and filed by date.",
    ],
    connect: "We match claims to build date, station and change level, then show the claims that share a history along with the ones that can’t be placed.",
    measure: "Time to group a set of claims, and how many an engineer moves afterward.",
    opening: "Bring ten claims your team already grouped. We’ll compare notes.",
    metaTitle: "Heavy equipment warranty and build history",
    metaDescription: "RegainFlow matches warranty claims to build records, weld inspections and engineering changes so heavy equipment makers can tell a pattern from a one-off.",
  },
  {
    slug: "industrial-machinery",
    name: "Robotics and industrial machinery",
    makes: "Robots, machine tools, packaging and process machinery",
    machine: "robot",
    picture: "A six-axis industrial robot",
    question: "What was this machine set up to do, and who changed it?",
    lead: "The machine was customized at commissioning and adjusted for years afterward. When it faults, support is working from the standard manual.",
    asked: "Usually a service or applications engineer, on the phone with the plant.",
    records: [
      { name: "Commissioning sheets", holds: "Final settings and the exceptions the customer accepted" },
      { name: "Order and engineering files", holds: "What was built differently for this site" },
      { name: "Controller change logs", holds: "Limits and parameters altered after handover" },
      { name: "Spare parts orders", holds: "The same component going out for the third time" },
    ],
    gaps: [
      "The as-built drawing was never updated after installation.",
      "Parts orders sit in the business system and service notes sit somewhere else.",
      "The integrator who did the work has since closed.",
    ],
    connect: "We rebuild each machine’s history from order to latest service call and put it in the tool your support team already has open.",
    measure: "Calls resolved without a second visit, and time spent looking for the original settings.",
    opening: "Bring one machine your support team dreads. We’ll start with its order file.",
    metaTitle: "Industrial machinery service and commissioning history",
    metaDescription: "RegainFlow rebuilds the history of robots, machine tools and process machinery from commissioning to the latest service call, inside the tools support already uses.",
  },
];

export const sectorBySlug = (slug: string) => SECTORS.find(sector => sector.slug === slug);
