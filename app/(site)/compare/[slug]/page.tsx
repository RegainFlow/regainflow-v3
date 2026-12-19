import Link from "next/link";
import { notFound } from "next/navigation";
import { comparisons } from "@/lib/content/comparisons";
import { breadcrumbJsonLd, pageMetadata, serializeJsonLd } from "@/lib/seo";

type Props = { params: Promise<{slug:string}> };
export const dynamicParams = false;
export function generateStaticParams() { return comparisons.map(({slug})=>({slug})); }
async function guide({params}:Props){
  const {slug}=await params;
  return comparisons.find(c=>c.slug===slug) ?? notFound();
}
export async function generateMetadata(props:Props){
  const c=await guide(props);
  return pageMetadata({title:`RegainFlow vs. ${c.name}`,path:`/compare/${c.slug}`,description:c.intro});
}

export default async function Comparison(props:Props) {
  const c=await guide(props);
  return <div className="flow-wrap">
    <header className="rf-spread">
      <div><Link className="flow-kicker" href="/compare">Compare partners</Link>
        <h1>RegainFlow vs. {c.name}<span>.</span></h1></div>
      <p className="flow-deck">{c.intro}</p>
    </header>
    <section className="rf-split rf-brief">
      <div><h2>When to consider {c.name}</h2><p className="flow-copy">{c.offering}</p><p className="flow-copy">{c.scope}</p></div>
      <div><h2>When to consider RegainFlow</h2><p className="flow-copy">{c.ourScope}</p>
        <Link href="/insights/aerospace-rag-evaluation" className="flow-link">Read our aerospace study</Link></div>
    </section>
    <section className="rf-split rf-brief">
      <div><h2>Run the same test.</h2><p className="flow-copy">{c.test}</p></div>
      <ol>{c.questions.map(q=><li key={q}>{q}</li>)}</ol>
    </section>
    <footer className="rf-brief rf-sources">
      <p>RegainFlow’s assessment of fit, based on public materials reviewed December 18, 2026. These are suggested evaluation exercises. We have no affiliation with {c.name}.</p>
      {c.sources.map(([label,url])=><a key={url} href={url} className="flow-link">{c.name} · {label}</a>)}
      <div className="flow-actions">
        <Link className="flow-pill flow-primary" href="/assessment">Get a free assessment</Link>
        <Link className="flow-link" href="/compare">All comparisons</Link>
      </div>
    </footer>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(
      breadcrumbJsonLd(`RegainFlow vs. ${c.name}`,`/compare/${c.slug}`,{name:"Compare",path:"/compare"})
    )}}/>
  </div>;
}
