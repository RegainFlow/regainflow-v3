import { Plus } from "lucide-react";
import Link from "next/link";

import { RF_EVENTS } from "@/lib/analytics/events";
import { marketList } from "@/lib/content/markets";
import { STAGES } from "@/lib/content/stages";
import ClosingCTA from "@/components/ClosingCTA";
import Example from "./Example";

export function IndustryIndex({ standalone = false }: { standalone?: boolean }) {
  return (
    <section className="flow-wrap flow-segment flow-industries" data-standalone={standalone} aria-labelledby="industry-title">
      <h2 id="industry-title" className="flow-title">{standalone ? "Explore a workflow" : "Where work stalls"}<span>.</span></h2>
      <ul>
        {marketList.map(({ slug, name, hint }) => (
          <li key={slug}>
            <Link href={`/industries/${slug}`} data-rf-event={RF_EVENTS.industryOpened}
              data-rf-industry={slug} data-rf-surface={standalone ? "industries_hub" : "home_industries"}>
              <h3>{name}</h3><span>{hint}</span>
            </Link>
            <Example market={slug} />
          </li>
        ))}
      </ul>
      {standalone ? null : <Link className="flow-link" href="/industries">Explore our industries</Link>}
    </section>
  );
}

export function Approach() {
  return (
    <section id="approach" className="flow-approach">
      <div className="flow-wrap flow-segment">
        <div>
          <p className="flow-kicker">Services</p>
          <h2 className="flow-title">One team, from<br />case to handoff<span>.</span></h2>
          <p className="flow-copy">If a change to an approval rule solves it, we’ll tell you. If it takes software, the engineers who found the problem build it and prove it works with your team.</p>
          <Link href="/services" className="flow-link">Follow an inspection case</Link>
        </div>
        <div className="flow-steps">
          {STAGES.map(stage => (
            <details name="service" key={stage.id} open={stage.id === "discover"}>
              <summary>{stage.name}<Plus size={26} strokeWidth={1.4} aria-hidden /></summary>
              <p className="flow-copy">{stage.copy}</p>
              <Link href={`/services#${stage.id}`} className="flow-link">What’s included</Link>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Assessment({ industry = false }: { industry?: boolean } = {}) {
  return <ClosingCTA id="assessment" industry={industry} />;
}
