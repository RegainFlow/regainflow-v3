import Link from "next/link";

import CaseCall from "@/components/CaseCall";
import PageHeader from "@/components/PageHeader";
import { pageMetadata } from "@/lib/seo";
import { comparisons } from "@/lib/content/comparisons";

export const metadata = pageMetadata({
  title:"Compare engineering partners", path:"/compare",
  description:"Compare RegainFlow with Cyient and Quest Global for aerospace maintenance and software projects. Get specific questions to ask each engineering team.",
});

export default function Compare() {
  return (
    <>
      <PageHeader title="Who should do this work?" lead="Give every team the same difficult case. Ask where their responsibility starts, what they’ll deliver and how you’ll know it worked." />
      <section className="wrap parts" aria-label="Comparisons">
        <dl className="parts-list">
          {comparisons.map(c => <div key={c.slug}><dt>{c.title}</dt><dd>{c.intro}<br /><Link className="link" href={`/compare/${c.slug}`}>Compare RegainFlow with {c.name}</Link></dd></div>)}
          <div><dt>Keep it in-house?</dt><dd>If your team owns the systems and has time to make the change, start there. Bring us in when the search crosses departments and nobody has the time to follow it through.<br /><Link className="link" href="/assessment">Work out what the searching costs</Link></dd></div>
        </dl>
      </section>
      <CaseCall location="compare" />
    </>
  );
}
