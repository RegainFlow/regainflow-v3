import { CalendarCheck, Mouse } from "lucide-react";

import { POSITIONING } from "@/lib/site";
import { RF_EVENTS } from "@/lib/analytics/events";
import FlowStage from "@/components/home/FlowStage";
import ProjectReel from "@/components/home/ProjectReel";

export default function Hero() {
  return (
    <section className="flow-hero" aria-labelledby="flow-title">
      <div className="flow-wrap flow-intro">
        <div>
          <p className="flow-kicker">{POSITIONING}</p>
          <h1 className="rf-headline" id="flow-title">We own<br />the fix<span>.</span></h1>
          <p className="flow-deck">
            From stalled engine repairs to denied claims, we find where work stops, build the fix and measure the result with your team.
          </p>
          <div className="flow-actions">
            <a className="flow-pill flow-primary" href="/assessment"
              data-rf-event={RF_EVENTS.secondaryClicked} data-rf-location="hero">
              <CalendarCheck size={19} aria-hidden />Get a free assessment
            </a>
            <ProjectReel />
          </div>
        </div>
      </div>
      <FlowStage />
      <a className="flow-scroll" href="#work" data-rf-event={RF_EVENTS.secondaryClicked}
        data-rf-location="hero_how_we_work">
        <Mouse size={21} strokeWidth={1.4} aria-hidden /> Scroll to explore
      </a>
    </section>
  );
}
