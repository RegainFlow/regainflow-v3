"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CalendarCheck, ChevronDown } from "lucide-react";
import posthog from "posthog-js";
import { RF_EVENTS, type RfLocation } from "@/lib/analytics/events";
import { ASSESSMENT_PHASES, ASSESSMENT_REPORT_CONTENTS, ASSESSMENT_CTA } from "@/lib/content/assessment";
import { FREE_ASSESSMENT_HREF } from "@/lib/site";

const STEP_MS = 3500;

function AssessmentRoute({ active, cycling }: { active: number; cycling: boolean }) {
  const id = useId();
  // The viewBox spans the full list height. The four rows share equal
  // tracks, so each line begins exactly halfway down its own button.
  const paths = ASSESSMENT_PHASES.map((_, i) => {
    const y = (i + 0.5) * 100 / ASSESSMENT_PHASES.length;
    return `M0 ${y} H15 C46 ${y} 48 50 76 50 H99`;
  });
  return (
    <div className="rf-confluence" aria-hidden="true">
      <svg className="rf-branches" viewBox="0 0 100 100" preserveAspectRatio="none">
        {paths.map(d => <path key={d} d={d} className="rf-hair" />)}
        <g key={active}>
          <path className="rf-route" d={paths[active]} pathLength="1" />
          {cycling && <path className="rf-current" d={paths[active]} pathLength="1" />}
        </g>
      </svg>
      <svg className="rf-paper" viewBox="0 0 230 265">
        <defs>
          <linearGradient id={id} x1="0" x2="1" y1="1" y2="0">
            <stop stopColor="#071738"/><stop offset=".67" stopColor="#193880"/><stop offset="1" stopColor="#275ceb"/>
          </linearGradient>
        </defs>
        {[2,1,0].map(i => (
          <g key={i} transform={`translate(${5 + i*14} ${30 - i*13})`}>
            <path d="M0 0H150L190 40V231H0Z" fill={i ? "#0d1934" : `url(#${id})`} stroke="#77a7ff"/>
            <path d="M150 0V40H190" fill="#6a9fff" stroke="#97bfff" />
          </g>
        ))}
        <text x="28" y="88">OPPORTUNITY</text><text x="28" y="112">REPORT</text>
        {ASSESSMENT_PHASES.map((step,i) =>
          <path key={step.index} d={`M29 ${151+i*23}h${[130,99,145,89][i]}`}
            className="rf-report-entry" data-active={i===active} />)}
      </svg>
    </div>
  );
}

export default function FreeAssessment({ hook, location = "assessment" }: {
  hook?: string; location?: RfLocation;
} = {}) {
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [reading, setReading] = useState(false);
  const [selection, setSelection] = useState(0);
  const diagram = useRef<HTMLDivElement>(null);
  const cycling = inView && !reading;
  const id = useId();

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => setInView(visible && !document.hidden && !reduce.matches);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { rootMargin: "-74px 0px 0px" });
    observer.observe(diagram.current!);
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!cycling) return;
    const timer = window.setTimeout(() => {
      setActive(current => (current + 1) % ASSESSMENT_PHASES.length);
    }, STEP_MS);
    return () => window.clearTimeout(timer);
  }, [cycling, active, selection]);

  return (
    <section id="assessment" className="rf-consult">
      <div className="flow-wrap flow-segment">
        <div className="rf-consult-heading">
          <div>
            <p className="flow-kicker">Free assessment</p>
            <h2 className="flow-title">Is it worth fixing<span>?</span></h2>
          </div>
          <p className="flow-copy">{hook ?? "Start with the last time work stopped. You'll leave with a written recommendation, even if the best next step is something your team can do alone."}</p>
        </div>
        <div ref={diagram} className="rf-consult-flow">
          <ol onFocus={e => setReading(e.target.matches(":focus-visible"))}
            onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setReading(false); }}>
            {ASSESSMENT_PHASES.map((step,i) => (
              <li key={step.index}>
                <button type="button" aria-pressed={i===active} aria-controls={id}
                  onClick={() => {
                    setActive(i);
                    setSelection(n => n + 1);
                    posthog.capture(RF_EVENTS.assessmentStepOpened, { step: step.index, name: step.name });
                  }}>
                  <span>{step.index}</span>{step.name}
                  {cycling && i===active && (
                    <span aria-hidden="true" key={selection} className="rf-step-progress"
                      style={{ animationDuration: `${STEP_MS}ms` }} />
                  )}
                </button>
              </li>
            ))}
          </ol>
          <AssessmentRoute active={active} cycling={cycling} />
        </div>
        <div className="rf-consult-outcome">
          <div>
            <div className="rf-phase-copy" aria-live={reading ? "polite" : "off"} id={id}>
              {ASSESSMENT_PHASES.map((step, i) =>
                <p key={step.index} aria-hidden={i!==active}>{step.detail}</p>)}
            </div>
            <a href={FREE_ASSESSMENT_HREF} className="flow-pill flow-primary"
              data-rf-event={RF_EVENTS.bookingClicked} data-rf-location={location}>
              <CalendarCheck size={19} aria-hidden/>{ASSESSMENT_CTA}
            </a>
          </div>
          <div className="rf-deliverable">
            <details>
              <summary>Inside your report <ChevronDown aria-hidden size={20}/></summary>
              <ul>{ASSESSMENT_REPORT_CONTENTS.map(item => <li key={item.label}>{item.label}</li>)}</ul>
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}
