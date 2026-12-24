import Image from "next/image";
import Link from "next/link";
import { projects, scenarios } from "@/lib/content/projects";
import { pageMetadata } from "@/lib/seo";
import { Assessment } from "@/components/home/Sections";

export const metadata=pageMetadata({
  title:"Engineering field guides",
  description:"Hands-on checks for inspection records, denied claims, payroll and franchise quotes. Try them with sample data before investing in new software.",
  path:"/work",
});

export default function WorkPage() {
  return <>
    <header className="flow-wrap rf-spread">
      <div><Link className="flow-kicker" href="/insights">Insights</Link><h1>Field guides<span>.</span></h1></div>
      <p className="flow-deck">Use these quick checks to find weak spots in a workflow. Start with a record you trust, change one detail and see what the system does.</p>
    </header>
    <div className="flow-wrap rf-notebook">
      <nav aria-label="Field guides">
        {projects.map(p=><a key={p.id} href={`#${p.id}`}>{p.category}</a>)}
        <a href="#scenarios">Practice cases</a>
      </nav>
      <div>
        {projects.map(p=><article className="rf-project" id={p.id} key={p.id}>
          <Image className="rf-guide-photo" alt="" src={`/work/${p.id}.webp`} width={1024} height={488} unoptimized />
          <p className="flow-kicker">{p.category}</p>
          <h2>{p.title}</h2>
          <p className="flow-copy">{p.record}</p>
          <aside><h3>Try this check</h3><p>{p.check}</p></aside>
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
