import Image from "next/image";
import { studyArt } from "@/lib/content/study-art";
import { SITE_URL } from "@/lib/site";

// Verified public links for previews without a CMS connection. Do not
// substitute for a successful empty query or add these to the sitemap.
const archive = {
  studies: [
    ["policy-assistant-field-demonstration","Public safety","Checking policy answers in the field"],
    ["aerospace-rag-evaluation","Aerospace","Evaluating answers against inspection records"],
    ["government-energy-rag-platform","Government & energy","Searching records within a secure environment"],
    ["market-intelligence-platform","Research","Keeping market research within team permissions"],
    ["product-catalog-golden-record","E-commerce","Reconciling manufacturer names in a product catalog"],
    ["ai-engineering-enablement","Professional services","Turning client briefs into engineering workshops"],
  ],
  reports: [
    ["reports/surviving-the-ai-hype-cycle","Research","Surviving the AI Hype Cycle"],
    ["reports/the-no-brainer-ai-investment","Research","The No-Brainer AI Investment"],
    ["reports/the-ai-roi-problem","Research","The AI ROI Problem"],
    ["reports/closing-the-ambition-circuit","Research","Closing the Ambition Circuit"],
  ],
};

export default function PublicationFallback({ kind, unavailable }:{
  kind:keyof typeof archive; unavailable:boolean;
}) {
  const title=kind==="studies"?"case studies":"reports";
  if (!unavailable) return <p className="library-note">No {title} are published here yet.</p>;
  if (process.env.VERCEL_ENV==="production") return <p className="library-note" role="status">
    We couldn’t load the {title}. Please try again shortly.
  </p>;
  return <>
    <p className="library-note" role="status">The live index is unavailable here. These links open published {title} on regainflow.com.</p>
    <ul className="rf-publications">{archive[kind].map(([slug,tag,name])=>{
      const photo=studyArt(slug);
      return <li key={slug}><a className="rf-study" href={SITE_URL+"/insights/"+slug}>
        {photo && <Image src={photo.image} width={1024} height={506} alt={photo.imageAlt} unoptimized/>}
        <span className="cell">{tag}</span><h3>{name}</h3>
        <span className="flow-link">Open publication</span>
      </a></li>;
    })}</ul>
  </>;
}
