import { CalendarCheck, Mouse } from "lucide-react";

import { FREE_ASSESSMENT_HREF, POSITIONING } from "@/lib/site";
import { RF_EVENTS } from "@/lib/analytics/events";
import FlowStage from "@/components/home/FlowStage";
import ProjectReel from "@/components/home/ProjectReel";

export default function Hero() {
  return (
    <section className="flow-hero" aria-labelledby="flow-title">
      <div className="flow-wrap flow-intro">
        <div>
          <p className="flow-kicker">{POSITIONING}</p>
          <h1 id="flow-title">AI for critical<br />operations<span>.</span></h1>
          <p className="flow-deck">
            We build AI that finds the record behind a decision and brings it
            into the tools your team uses, from engine repair to order fulfillment.
          </p>
          <div className="flow-actions">
            <a className="flow-pill flow-primary" href={FREE_ASSESSMENT_HREF}
              data-rf-event={RF_EVENTS.bookingClicked} data-rf-location="hero">
              <CalendarCheck size={19} aria-hidden />Book a free assessment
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
