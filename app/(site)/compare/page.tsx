import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { comparisons } from "@/lib/content/comparisons";

export const metadata = pageMetadata({
  title:"Compare engineering partners", path:"/compare",
  description:"Compare RegainFlow with Cyient and Quest Global for aerospace maintenance and software projects. Get specific questions to ask each engineering team.",
});

export default function Compare() {
  return <div className="flow-wrap">
    <header className="rf-spread">
      <div><Link className="flow-kicker" href="/insights">Buyer’s guide</Link><h1>Who should own the work<span>?</span></h1></div>
      <p className="flow-deck">Give every team the same difficult case. Ask them to show where their responsibility begins, what they’ll deliver and how you’ll know it worked.</p>
    </header>
    {comparisons.map(c=><article key={c.slug} className="rf-brief rf-split">
      <div><p className="flow-kicker">RegainFlow vs. {c.name}</p><h2>{c.title}</h2></div>
      <div><p className="flow-copy">{c.intro}</p><Link className="flow-link" href={`/compare/${c.slug}`}>Compare with {c.name}</Link></div>
    </article>)}
    <article className="rf-brief rf-split">
      <h2>Keep it in-house?</h2>
      <div><p className="flow-copy">If your team owns the systems and has time to make the change, start there. Bring us in when a delay crosses departments and nobody has the time or authority to follow it through.</p>
        <Link href="/assessment" className="flow-link">Estimate the cost of waiting</Link></div>
    </article>
  </div>;
}
