import Link from "next/link";
import { notFound } from "next/navigation";

import CaseCall from "@/components/CaseCall";
import PageHeader from "@/components/PageHeader";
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
  return <>
    <PageHeader title={`RegainFlow or ${c.name}?`} lead={c.intro} />
    <section className="wrap sector-work compare-sides">
      <div><h2 className="site-h2">When to call {c.name}</h2><p>{c.offering}</p><p>{c.scope}</p></div>
      <div><h2 className="site-h2">When to call us</h2><p>{c.ourScope}</p><p><Link href="/insights#lab" className="link">Try the inspection exercise</Link></p></div>
    </section>
    <section className="wrap parts">
      <h2 className="site-h2">Give both teams the same test</h2>
      <dl className="parts-list">
        <div><dt>The test</dt><dd>{c.test}</dd></div>
        <div><dt>What to ask afterward</dt><dd><ul>{c.questions.map(q => <li key={q}>{q}</li>)}</ul></dd></div>
      </dl>
      <p className="parts-foot sources">This is RegainFlow’s view of fit, from public material reviewed December 18, 2026. We have no affiliation with {c.name}. Sources: {c.sources.map(([label, url], i) => <span key={url}>{i > 0 && ", "}<a href={url} className="rf-text-link">{label}</a></span>)}.</p>
      <p><Link className="link" href="/compare">All comparisons</Link></p>
    </section>
    <CaseCall location="compare" />
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(
      breadcrumbJsonLd(`RegainFlow vs. ${c.name}`,`/compare/${c.slug}`,{name:"Compare",path:"/compare"})
    )}}/>
  </>;
}
