import { CalendarCheck } from "lucide-react";

import { POSITIONING } from "@/lib/site";
import { RF_EVENTS } from "@/lib/analytics/events";
import IndustryMarquee from "@/components/IndustryMarquee";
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
            We build software that helps teams clear stalled engine repairs, resolve denied claims and quote jobs consistently across stores.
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
      <IndustryMarquee />
    </section>
  );
}
