import type { IconName } from "@/components/Icon";

/**
 * Company positioning and team profiles.
 *
 * `IconName` is a type-only import, so this module still ships no runtime
 * dependency on the component layer — see `components/Icon.tsx` for why the
 * icon is a name here rather than a component.
 */

export const MISSION =
  "Give the people doing the work a direct line to the engineers who can fix it.";

export const MISSION_DETAIL =
  "We’ve spent months building exactly what someone asked for, only to see a colleague go back to a spreadsheet on Monday. We started RegainFlow so we could ask why, sit with that colleague and stay until the work actually changed.";

export const VISION =
  "A team should be able to explain what its software did, correct a mistake and change the workflow without calling the people who built it.";

export interface TeamMember {
  /**
   * The URL segment for the author page, `/insights/blog/authors/[slug]`, and
   * the value `blog_posts.author` holds. Changing one orphans every post
   * bylined to it, so it is set once and left alone.
   */
  slug: string;
  name: string;
  role: string;
  /**
   * One line. Deliberately short: `peopleJsonLd()` emits it as the `Person`
   * node's `description`, where a three-paragraph biography is noise. The long
   * form goes in `detail`.
   */
  bio: string;
  /**
   * The full account, a paragraph per element. Rendered on `/company#about`
   * and `/llm-info#people`.
   *
   * Optional, and that is load-bearing rather than laziness — it lets one
   * founder's entry be expanded without leaving the other looking unfinished,
   * and lets the second land later with no layout work.
   */
  detail?: string[];
  /**
   * Short mono chips — rank, service, where they are. Rendered with `.rf-mech`.
   * Facts, not claims: anything here has to be something the person stated.
   */
  credentials?: string[];
  /** Replace the placeholder at this path with a real photograph. */
  image: string;
  /**
   * Public profile URL, emitted as `sameAs` on the `Person` node. Left unset
   * until the real URL is known: an unverifiable profile link weakens the
   * entity claim it is supposed to strengthen.
   */
  profile?: string;
}

export const TEAM: TeamMember[] = [
  {
    slug: "leo-ramirez",
    name: "Leonardo J. Ramirez",
    role: "Co-founder & CEO",
    bio: "Staff full-stack engineer and AI/ML technical lead before he was a founder. Builds AI systems inside environments that do not hand you clean data, a clear brief, or spare time — law enforcement, aerospace, defense, and complex enterprise.",
    detail: [
      "An Army officer before he was an engineer, which is most of how he reads an unfamiliar organization quickly. He served to Captain across three specialties — Engineer, then Signal supporting Space and Missile Defense, then Cyber Warfare running defensive operations at the national level.",
      "Outside the work he tracks where technology is heading rather than where it is, writes and publishes what he learns, and mentors engineers from first job through principal. The instinct is entrepreneurial: find the problem worth solving, then find the way through that nobody has tried yet.",
    ],
    credentials: ["Captain, U.S. Army"],
    image: "/brand/team/leo.png",
    profile: "https://www.linkedin.com/in/leonardo-j-ramirez/",
  },
  {
    slug: "will-baltus",
    name: "William J. Baltus",
    role: "Co-founder & CTO",
    bio: "Engineering leadership across data, platform, and applied AI. Focused on the layer most AI work skips: making a deployed system dependable, observable, and affordable enough to keep.",
    detail: [
      "A software engineer by training and by temperament, working the part of the problem that decides whether a system survives contact with production — the data path, the platform underneath it, and the instrumentation that tells you the truth about both. Most AI work treats that as someone else's job afterwards. He treats it as the design.",
      "Continues to work at the research edge of robotics and machine learning, which keeps the architecture decisions honest: what is actually ready to deploy, what is a paper, and what will cost more to operate than it returns.",
    ],
    credentials: ["B.E. Software Engineering, Stevens Institute"],
    image: "/brand/team/will.jpg",
    profile: "https://www.linkedin.com/in/william-baltus/",
  },
];

/** A founder by their author slug, or `undefined` for anything else. */
export function authorBySlug(slug: string): TeamMember | undefined {
  return TEAM.find((member) => member.slug === slug);
}

/**
 * What clients are actually buying, beyond the deliverable.
 *
 * Three parallel principles, not three steps — there is no order here, and the
 * `01/02/03` these used to carry implied one. They take icons instead; see
 * `docs/DESIGN.md` for when each treatment applies.
 */
export const PRINCIPLES: {
  icon: IconName;
  title: string;
  detail: string;
}[] = [
  {
    icon: "workflow",
    title: "Strategy through production",
    detail:
      "The people who frame the opportunity stay accountable for what ships.",
  },
  {
    icon: "team",
    title: "Embedded collaboration without hidden handoffs",
    detail:
      "We work inside your repositories, your review process, and your delivery rhythm.",
  },
  {
    // The site already says "hand you the keys" in `STAGES`; this is that
    // sentence's mark.
    icon: "keys",
    title:
      "Flexible ownership: continue together, scale down, or transfer cleanly",
    detail:
      "Documentation, runbooks, and working sessions make a handoff a decision rather than a rescue.",
  },
];

export const MANIFESTO = [
  { claim: "Walk through the last case.", detail: "Start with the person everyone calls when work stops. Ask them to show the exception that the procedure leaves out." },
  { claim: "Say when a smaller fix will do.", detail: "If an approval needs an owner, assigning one may solve the problem. We’ll tell you before we quote a build." },
  { claim: "Agree on the test first.", detail: "Write down today’s delay, what counts as an error and who will judge the change. Run the same test after rollout." },
  { claim: "Leave the controls with your team.", detail: "We document the decisions, walk through recovery and let your team run a release. You decide how much support to keep." },
];
