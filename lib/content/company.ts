/** Company positioning and team profiles. */

export const MISSION =
  "We make decades of engineering experience available to the next person who needs it.";

export const MISSION_DETAIL =
  "We once spent months building exactly what a team asked for. On Monday, someone went back to their spreadsheet. We started RegainFlow to sit with that person before writing the first line of code.";

export const VISION =
  "An engineer picks up an old part and can see what happened to it, what was decided, and whether that decision still applies. They don’t have to call anyone to find out.";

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
    bio: "Leonardo works with your operators to trace where a request stalls. He brings a full-stack and applied AI background to the job, from moving data between old and new systems to finding the right inspection record for an engine part.",
    detail: [
      "Leonardo served as a U.S. Army officer in engineering, signal and cyber warfare roles. His engineering work spans aerospace, defense and enterprise software.",
    ],
    credentials: ["Captain, U.S. Army"],
    image: "/brand/team/leo.png",
    profile: "https://www.linkedin.com/in/leonardo-j-ramirez/",
  },
  {
    slug: "will-baltus",
    name: "William J. Baltus",
    role: "Co-founder & CTO",
    bio: "William works through how the system will run once your team takes over. He designs the data paths, access controls and tests that let an engineer catch a bad result before it reaches an operator.",
    detail: [
      "William’s background spans software engineering, platform architecture and applied machine learning. His work includes search across complex document collections and infrastructure for AI systems.",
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

export const MANIFESTO = [
  { claim: "Start from a real case.", detail: "We begin with a case your team has closed and the engineer who closed it. Ask them about the part the procedure leaves out." },
  { claim: "Say when a smaller fix will do.", detail: "If an approval only needs an owner, naming one may solve the problem. We’ll tell you before we quote a build." },
  { claim: "Show what we couldn’t verify.", detail: "A missing page is listed as missing. When two records disagree you see both, and your engineer decides." },
  { claim: "Agree on the test first.", detail: "Before we build, we write down today’s time, what counts as an error and who will judge. The same test runs at the end, and you see our mistakes too." },
  { claim: "Leave the controls with your team.", detail: "You get the code, the test cases and a trained owner. How much support you keep is up to you." },
];
