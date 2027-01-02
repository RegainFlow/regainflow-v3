import type { Metadata } from "next";
import Link from "next/link";

import CaseCall from "@/components/CaseCall";
import SignOff from "@/components/SignOff";
import { ENGAGEMENT_PATH, STAGES } from "@/lib/content/stages";
import { breadcrumbJsonLd, pageMetadata, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "How a RegainFlow project runs",
  description: "Follow one project from a closed case to a working history: recover the records, connect them, test both methods on known answers and hand it over.",
  path: "/services",
});

const LAST = STAGES.length - 1;

export default function ServicesPage() {
  return (
    <>
      <header className="wrap page-head">
        <h1 className="site-h1">Your project, on a shop traveler</h1>
        <p>On a shop floor, a traveler follows the part. It lists each operation, and nobody starts the next one until the last is signed off. We run projects the same way, and the signatures are yours.</p>
      </header>

      <div className="traveler-bed">
        <div className="traveler">
          <dl className="traveler-top">
            <div><dt>Part</dt><dd>One recurring question</dd></div>
            <div><dt>Made by</dt><dd>The two founders</dd></div>
            <div><dt>Accepted by</dt><dd>Your engineers</dd></div>
          </dl>
          {STAGES.map((stage, i) => (
            <section key={stage.id} id={stage.id}>
              <p className="op"><span>Operation</span><b>{stage.index}</b></p>
              <div className="op-work">
                <h2>{stage.name}</h2>
                <p>{stage.copy}</p>
                <dl>
                  <dt>What we need from you</dt><dd>{stage.yours}</dd>
                  <dt>{stage.listLabel}</dt><dd><ul>{stage.items.map(item => <li key={item}>{item}</li>)}</ul></dd>
                </dl>
              </div>
              <div className="op-sign">
                <p className="cell">{i === LAST ? "Before we leave" : "Before the next operation"}</p>
                <p>{stage.transformation}</p>
                <SignOff step={i} by={stage.signoff} releases={i === LAST ? "Released to your team" : `Operation ${STAGES[i + 1].index} can start`} />
              </div>
            </section>
          ))}
        </div>
      </div>

      <section id="engagement" className="wrap parts">
        <h2 className="site-h2">What you buy</h2>
        <dl className="parts-list parts-three">
          {ENGAGEMENT_PATH.map(step => <div key={step.step}><dt>{step.name}</dt><dd>{step.detail}</dd><dd><span className="cell">You end up with</span>{step.output}</dd></div>)}
        </dl>
        <p className="parts-foot"><Link className="link" href="/assessment">Work out what the searching costs you</Link></p>
      </section>

      <section className="wrap sector-work">
        <div><h2 className="site-h2">Where it runs</h2><p>Inside infrastructure you control, with the permissions your people already have. The evidence shows up in the tools they already open, so nobody has to remember another login.</p></div>
        <div><h2 className="site-h2">Who decides</h2><p>Your engineers. We show the source page, its effective date and anything that conflicts with it. Disposition, approval and release stay with the people who hold that authority today.</p></div>
      </section>

      <CaseCall location="services" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd("How we work", "/services")) }} />
    </>
  );
}
