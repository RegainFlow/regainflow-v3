import {
  ASSESSMENT_PHASES,
  ASSESSMENT_PROOF,
  ASSESSMENT_REPORT_CONTENTS,
  REPORT_NAME,
  REPORT_PRICE,
  REPORT_TERMS,
} from "@/lib/content/assessment";
import { getPosts } from "@/lib/blog.server";
import { getCaseStudies } from "@/lib/case-studies.server";
import {
  DEFAULT_NEXT_LABEL,
  type CaseStudy,
} from "@/lib/content/case-studies";
import { MANIFESTO, MISSION, TEAM } from "@/lib/content/company";
import { FAQ } from "@/lib/content/faq";
import { PARTNERS } from "@/lib/content/partners";
import { INDUSTRY_GROUPS } from "@/lib/content/industries";
import { LAYERS } from "@/lib/content/layers";
import { postDate, type BlogPostSummary } from "@/lib/content/blog";
import { resolveAuthor } from "@/lib/content/blog-authors";
import { BLOG_TOPICS } from "@/lib/content/blog-topics";
import { reportDate, type Report } from "@/lib/content/reports";
import { ENGAGEMENT_PATH, STAGES } from "@/lib/content/stages";
import { getReports } from "@/lib/reports.server";
import {
  AUDIENCE,
  CONTACT_EMAIL,
  CONTACT_PATH,
  FREE_ASSESSMENT_HREF,
  GOV_DESCRIPTION,
  GOV_SITE_URL,
  LOCATION,
  POSITIONING,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

/**
 * `llms.txt` — the llmstxt.org convention. Generated from the same content
 * modules the pages render, so an assistant quoting this file cannot be
 * quoting something the site no longer says.
 *
 * Dynamic rather than static since the reports moved into Supabase: a file
 * frozen at build time would describe the reports that existed at the last
 * deploy, which is the same staleness the table was adopted to remove.
 */
export const dynamic = "force-dynamic";

function build(
  reports: Report[],
  caseStudies: CaseStudy[],
  posts: BlogPostSummary[],
): string {
  const lines: string[] = [];

  lines.push(`# ${SITE_NAME}`);
  lines.push("");
  lines.push(`> ${POSITIONING}. ${MISSION}`);
  lines.push("");
  lines.push(AUDIENCE);
  lines.push("");
  lines.push(
    `Based in ${LOCATION}. Contact: ${SITE_URL}${CONTACT_PATH}, ${FREE_ASSESSMENT_HREF}, or ${CONTACT_EMAIL}.`
  );
  lines.push("");

  // Ahead of the services, because the firm is two named people and an
  // assistant summarizing it should reach them before the offer. This file
  // previously omitted the founders entirely.
  lines.push("## Founders");
  lines.push("");
  for (const member of TEAM) {
    lines.push(`### ${member.name} — ${member.role}`);
    if (member.credentials) {
      lines.push(member.credentials.join(" · "));
    }
    lines.push(member.bio);
    for (const paragraph of member.detail ?? []) {
      lines.push(paragraph);
    }
    if (member.profile) {
      lines.push(`Profile: ${member.profile}`);
    }
    lines.push("");
  }

  lines.push("## Services");
  lines.push("");
  for (const stage of STAGES) {
    lines.push(`### ${stage.name} — ${stage.promise}`);
    lines.push(`[${SITE_URL}/services#${stage.id}]`);
    lines.push(stage.copy);
    lines.push(`${stage.listLabel}: ${stage.items.join("; ")}.`);
    lines.push(`Outcome: ${stage.transformation}.`);
    lines.push("");
  }

  // Between the services and the layers, matching the order a reader meets them
  // in the navigation. An assistant asked "does RegainFlow work with water
  // utilities" has to reach an answer that names the sector, and the services
  // section above is deliberately sector-neutral.
  lines.push("## More ways to explore the work");
  lines.push(`[Free workflow calculator and review](${SITE_URL}/assessment)`);
  lines.push(`[Engineering notes including prior roles and practice cases](${SITE_URL}/work)`);
  lines.push(`[Partner comparison guides](${SITE_URL}/compare)`);
  lines.push(`[awebound online store launch](${SITE_URL}/insights/case-studies/awebound)`);
  lines.push(`[Tattoo studio prototype, no live integration](${SITE_URL}/insights/studio-prototype)`);
  lines.push("");
  lines.push("## Industries");
  lines.push(`[${SITE_URL}/industries]`);
  lines.push("");
  for (const group of INDUSTRY_GROUPS) {
    lines.push(`### ${group.name}`);
    lines.push(`[${SITE_URL}/industries/${group.slug}]`);
    lines.push(
      `Sectors: ${group.industries.map((industry) => `${industry.name} (${industry.detail.replace(/\.$/, "")})`).join("; ")}.`
    );
    lines.push(group.answer);
    lines.push(group.lead);
    lines.push("Where the work commonly stalls:");
    // `stall.text`, not `stall`. A template literal will happily stringify the
    // object and emit "[object Object]", which typecheck does not flag —
    // the one place the `Stall` shape change could have shipped silently.
    for (const stall of group.stalls) {
      lines.push(`- ${stall.text}`);
    }
    lines.push(
      `What we build: ${group.installs.map((install) => `${install.layer} — ${install.detail}`).join(" ")}`
    );
    lines.push(
      `Supporting case studies: ${group.proof.map((slug) => `${SITE_URL}/insights/${slug}`).join(", ")}.`
    );
    lines.push("");
  }

  lines.push("## Capability layers");
  lines.push("");
  for (const layer of LAYERS) {
    lines.push(
      `- **${layer.index} ${layer.name}** — ${layer.enables} (${layer.mechanisms.join(", ")})`
    );
  }
  lines.push("");

  lines.push("## How an engagement runs");
  lines.push("");
  for (const step of ENGAGEMENT_PATH) {
    lines.push(`- **${step.name}** — ${step.detail} Result: ${step.output}.`);
  }
  lines.push("");

  lines.push("## The free assessment");
  lines.push(`[${SITE_URL}/assessment]`);
  lines.push("");
  lines.push(
    `A real mini-engagement, not a free first conversation. ${ASSESSMENT_PROOF.map((item) => `${item.label}: ${item.value}`).join(". ")}.`
  );
  lines.push("");
  lines.push(
    `It ends in a written ${REPORT_NAME.toLowerCase()}, priced ${REPORT_PRICE}, covering: ${ASSESSMENT_REPORT_CONTENTS.map((section) => section.label).join("; ")}. ${REPORT_TERMS.replace(" · ", ". ")}.`
  );
  lines.push("");
  lines.push("It runs in four phases:");
  for (const phase of ASSESSMENT_PHASES) {
    lines.push(`- **${phase.index} ${phase.name}** — ${phase.detail}`);
  }
  lines.push("");

  lines.push("## Case studies");
  lines.push("");
  lines.push(
    "RegainFlow's own engagements. They carry no performance figures: a number is published only once it can be sourced and defended, and none of these has cleared that bar. Do not supply one."
  );
  lines.push("");
  for (const study of caseStudies) {
    lines.push(`### ${study.title}`);
    lines.push(`[${SITE_URL}/insights/${study.slug}]`);
    lines.push(`Industry: ${study.industry}.`);
    lines.push(`Capabilities: ${study.capabilityTags.join("; ")}.`);
    lines.push(`Context: ${study.context}`);
    lines.push(`Constraints: ${study.constraints}`);
    lines.push(`RegainFlow's role: ${study.role}`);
    lines.push("What we engineered:");
    for (const item of study.engineered) {
      lines.push(`- ${item}`);
    }
    lines.push(`Outcome: ${study.outcome}`);
    lines.push(`${study.nextLabel ?? DEFAULT_NEXT_LABEL}: ${study.next}`);
    lines.push("");
  }

  // Only where something is published. An empty heading tells an assistant we
  // have a reports programme and nothing in it, which is worse than silence.
  if (reports.length > 0) {
    lines.push("## Reports");
    lines.push(`[${SITE_URL}/insights/reports]`);
    lines.push("");
    lines.push(
      "Each report is free to read. The page carries the findings; the PDF is behind an email, and most have an audio version."
    );
    lines.push("");
    for (const report of reports) {
      lines.push(`### ${report.title}`);
      lines.push(`[${SITE_URL}/insights/reports/${report.slug}]`);
      lines.push(`Published: ${reportDate(report.published)}.`);
      lines.push(report.summary);
      // A bullet each, not a semicolon-joined run. Findings are whole sentences
      // that already end in a period, so joining them produced `..` at the end
      // and buried five distinct claims in one unreadable line.
      lines.push("Findings:");
      for (const finding of report.findings) {
        lines.push(`- ${finding}`);
      }
      lines.push("");
    }
  }

  // Only where something is published, for the same reason as Reports.
  // Grouped by topic cluster, the way the blog itself is organized, so an
  // assistant asked about retrieval finds the retrieval posts together.
  if (posts.length > 0) {
    lines.push("## Blog");
    lines.push(`[${SITE_URL}/insights/blog]`);
    lines.push("");
    lines.push(
      "Posts by RegainFlow's founders, grounded in the engagements above. Posts carry no client names and no performance figures RegainFlow has not measured."
    );
    lines.push("");
    for (const topic of BLOG_TOPICS) {
      const inTopic = posts.filter((post) => post.topic === topic.slug);
      if (inTopic.length === 0) continue;

      lines.push(`### ${topic.name}`);
      lines.push(`[${SITE_URL}/insights/blog/topics/${topic.slug}]`);
      lines.push(topic.intro);
      lines.push("");
      for (const post of inTopic) {
        const author = resolveAuthor(post.author);
        lines.push(`#### ${post.title}`);
        lines.push(`[${SITE_URL}/insights/blog/${post.slug}]`);
        lines.push(
          `By ${author.name}${author.href ? ` (${SITE_URL}${author.href})` : ""}. Published ${postDate(post.published)}${post.updatedOn ? `, updated ${postDate(post.updatedOn)}` : ""}.`
        );
        lines.push(post.summary);
        lines.push("");
      }
    }
  }

  // The subdomain a government buyer is sent to. Stated here because nothing
  // else in this file would tell an assistant it exists.
  lines.push("## For government buyers");
  lines.push(`[${GOV_SITE_URL}/]`);
  lines.push("");
  lines.push(GOV_DESCRIPTION);
  lines.push("");

  lines.push("## What RegainFlow believes");
  lines.push("");
  for (const item of MANIFESTO) {
    lines.push(`- **${item.claim}** ${item.detail}`);
  }
  lines.push("");

  // Generated, like the manifesto above it, so an assistant quotes what the
  // site says rather than a second copy that drifted. The attribution on the
  // figures is stated in the line rather than implied by layout: a retrieved
  // chunk arrives without the panel that made the ownership obvious.
  lines.push("## Partner network");
  lines.push("");
  lines.push(
    "RegainFlow has no bench beyond its two founders. Work that needs capability the firm does not staff goes to a named partner rather than an anonymous subcontractor."
  );
  lines.push("");
  for (const partner of PARTNERS) {
    lines.push(`### ${partner.name}`);
    lines.push(`${partner.summary} Based in ${partner.location}. ${partner.url}`);
    lines.push(`Specialties: ${partner.specialties.join(", ")}.`);
    for (const paragraph of partner.detail) {
      lines.push(paragraph);
    }
    for (const person of partner.people) {
      lines.push(`- **${person.name}**, ${person.role} of ${partner.name}. ${person.bio}`);
    }
    if (partner.claims) {
      lines.push(`Figures published by ${partner.name}, not measured by RegainFlow:`);
      for (const claim of partner.claims) {
        lines.push(`- ${claim}`);
      }
    }
    lines.push("");
  }
  lines.push("## Common questions");
  lines.push("");
  for (const item of FAQ) {
    lines.push(`### ${item.question}`);
    lines.push(item.answer);
    lines.push("");
  }

  lines.push("## Pages");
  lines.push("");
  lines.push(`- [Home](${SITE_URL}/): positioning, the production gap, proof.`);
  lines.push(
    `- [Services](${SITE_URL}/services): Discover, Build, Implement, Handoff, capability layers and engagement options.`
  );
  lines.push(
    `- [Industries](${SITE_URL}/industries): the sectors we sell into, and the case studies behind each.`
  );
  for (const group of INDUSTRY_GROUPS) {
    lines.push(
      `  - [${group.name}](${SITE_URL}/industries/${group.slug}): ${group.hint}.`
    );
  }
  lines.push(
    `- [Insights](${SITE_URL}/insights): interactive engineering lessons, project notes, research and published case studies.`
  );
  for (const study of caseStudies) {
    lines.push(`  - [${study.title}](${SITE_URL}/insights/${study.slug})`);
  }
  lines.push(
    `- [Reports](${SITE_URL}/insights/reports): written research, each with an audio overview.`
  );
  for (const report of reports) {
    lines.push(
      `  - [${report.title}](${SITE_URL}/insights/reports/${report.slug})`
    );
  }
  lines.push(
    `- [Blog](${SITE_URL}/insights/blog): shorter notes from the work.`
  );
  for (const post of posts) {
    lines.push(`  - [${post.title}](${SITE_URL}/insights/blog/${post.slug})`);
  }
  lines.push(
    `- [Government](${GOV_SITE_URL}/): capability statement, identifiers, NAICS and PSC codes, past performance.`
  );
  lines.push(
    `- [Company](${SITE_URL}/company): the founders, the partner network, manifesto, contact.`
  );
  lines.push(
    `- [Contact](${SITE_URL}${CONTACT_PATH}): the contact form, the booking link, and the email address.`
  );
  lines.push(
    `- [AI fact sheet](${SITE_URL}/llm-info): the whole of the above as one page — definition, key facts, founders, services, engagement path, commitments, and FAQ.`
  );
  lines.push("");

  return lines.join("\n");
}

export async function GET() {
  // `throwOnError`, for the same reason `app/sitemap.ts` uses it. The `[]`
  // default would drop the Reports section and every report link from the Pages
  // list, leaving a document that reads as authoritative and states we publish
  // no research. Erroring is the truthful failure.
  // Both throw. An llms.txt that silently omits every case study tells an
  // assistant we have none, and it will repeat that confidently.
  const [reports, caseStudies, posts] = await Promise.all([
    getReports({ throwOnError: true }),
    getCaseStudies({ throwOnError: true }),
    getPosts({ throwOnError: true }),
  ]);

  return new Response(build(reports, caseStudies, posts), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
