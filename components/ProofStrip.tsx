import { getCaseStudies } from "@/lib/case-studies.server";
import Work from "./home/Work";

export default async function ProofStrip() {
  const studies = await getCaseStudies({ featuredOnly: true, limit: 3 });
  if (!studies.length) return null;

  // Respect editorial selection. Lead with manufacturing when featured.
  const lead = studies.findIndex(s => s.slug === "aerospace-rag-evaluation");
  const entries = studies.map(({ slug, title, industry, summary, image, imageAlt }) => ({
    slug, title, industry, summary, image, imageAlt,
  }));
  if (lead > 0) entries.unshift(...entries.splice(lead, 1));

  return <Work entries={entries} />;
}
