import Link from "next/link";
import { projects, scenarios } from "@/lib/content/projects";
import { pageMetadata } from "@/lib/seo";
import { Assessment } from "@/components/home/Sections";

export const metadata=pageMetadata({
  title:"Engineering project notes",
  description:"Read short accounts of our engineers’ work in engine overhaul, payroll, retail, live events and energy. Try a check from each project on your own systems.",
  path:"/work",
});

export default function WorkPage() {
  return <>
    <header className="flow-wrap rf-spread">
      <div><Link className="flow-kicker" href="/insights">Insights</Link><h1>Project notes<span>.</span></h1></div>
      <p className="flow-deck">Selected work from RegainFlow and our founders’ earlier roles, including work through partners. We’ve left out customer names and included a check you can try yourself.</p>
    </header>
    <div className="flow-wrap rf-notebook">
      <nav aria-label="Project notes">
        {projects.map(p=><a key={p.id} href={`#${p.id}`}>{p.category}</a>)}
        <a href="#scenarios">Practice cases</a>
      </nav>
      <div>
        {projects.map(p=><article className="rf-project" id={p.id} key={p.id}>
          <p className="flow-kicker">{p.category}</p>
          <h2>{p.title}</h2>
          <p className="flow-copy">{p.record}</p><p className="flow-copy">{p.work}</p>
          <aside><h3>Try this check</h3><p>{p.check}</p></aside>
          {p.id === "storefront" && <Link className="flow-link" href="/insights/case-studies/awebound">Read the awebound case study</Link>}
          {p.study && <Link className="flow-link" href={`/insights/${p.study}`}>Read the published study</Link>}
        </article>)}
        <section id="scenarios" className="rf-editorial">
          <h2 className="flow-title">Practice cases<span>.</span></h2>
          <p className="flow-copy">These are fictional exercises for a working session. Use sample data.</p>
          {scenarios.map(s=><article className="rf-project" key={s.id} id={s.id}>
            <p className="flow-kicker">{s.category}</p><h2>{s.title}</h2>
            <p className="flow-copy">{s.prompt}</p>
            {s.id==="studio"&&<Link className="flow-link" href="/insights/studio-prototype">Try the booking prototype</Link>}
          </article>)}
        </section>
      </div>
    </div>
    <Assessment/>
  </>;
}
