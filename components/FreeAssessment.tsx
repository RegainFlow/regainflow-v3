"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CalendarCheck, ChevronDown } from "lucide-react";
import posthog from "posthog-js";
import { RF_EVENTS, type RfLocation } from "@/lib/analytics/events";
import { ASSESSMENT_PHASES, ASSESSMENT_REPORT_CONTENTS, ASSESSMENT_CTA } from "@/lib/content/assessment";
import { FREE_ASSESSMENT_HREF } from "@/lib/site";

const routes = [
  "M62 47H175Q191 47 191 63V157Q191 183 222 183H333",
  "M62 137H160Q181 137 191 155Q206 183 229 183H333",
  "M62 229H160Q181 229 191 211Q206 183 229 183H333",
  "M62 319H175Q191 319 191 303V209Q191 183 222 183H333",
];

function AssessmentRoute({ active }: { active: number }) {
  const id = useId();
  return (
    <svg className="rf-confluence" viewBox="0 0 580 370" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="1" y2="0">
          <stop stopColor="#071738"/><stop offset=".67" stopColor="#193880"/><stop offset="1" stopColor="#275ceb"/>
        </linearGradient>
      </defs>
      {routes.map((d,i) => (
        <g key={d} className={active===i ? "current" : ""}>
          <text x="8" y={[54,144,236,326][i]}>{ASSESSMENT_PHASES[i].index}</text>
          <path d={d} className="rf-hair" />
          <circle cx="62" cy={[47,137,229,319][i]} r="6" />
        </g>
      ))}
      <g key={active}>
        <path className="rf-route rf-sweep" pathLength="1" d={routes[active]} />
        <path className="rf-pulse" d={routes[active]} />
      </g>
      <path d="M316 175L334 183L316 191" className="rf-route"/>
      {[2,1,0].map(i => (
        <g key={i} transform={`translate(${348 + i*14} ${90 - i*13})`}>
          <path d="M0 0H150L190 40V231H0Z" fill={i ? "#0d1934" : `url(#${id})`} stroke="#77a7ff"/>
          <path d="M150 0V40H190" fill="#6a9fff" stroke="#97bfff" />
        </g>
      ))}
      <text x="371" y="148">OPPORTUNITY</text><text x="371" y="172">REPORT</text>
      {[0,1,2,3].map(i=>
        <path key={i} d={`M372 ${211+i*23}h${[130,99,145,89][i]}`} className="rf-report-entry" data-active={i===active} />)}
    </svg>
  );
}

export default function FreeAssessment({ hook, location = "assessment" }: {
  hook?: string; location?: RfLocation;
} = {}) {
  const [active, setActive] = useState(0);
  const section = useRef<HTMLElement>(null);
  const [hold, setHold] = useState(false);
  const [inside, setInside] = useState(false);
  const [manual, setManual] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInside(entry.isIntersecting));
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (hold || !inside) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    function schedule() {
      clearTimeout(timer);
      if (document.hidden || reduce.matches) return;
      timer = window.setTimeout(() => {
        setActive(current => (current + 1) % ASSESSMENT_PHASES.length);
      }, 6500);
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    reduce.addEventListener("change", schedule);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
      reduce.removeEventListener("change", schedule);
    };
  }, [hold, inside, active, manual]);
  const id = useId();
  return (
    <section id="assessment" className="rf-consult" ref={section}
      onFocus={e => { if (e.target.matches(":focus-visible")) setHold(true); }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setHold(false); }}>
      <div className="flow-wrap flow-segment">
        <div className="rf-consult-copy">
          <p className="flow-kicker">Free assessment</p>
          <h2 className="flow-title">Is it worth fixing<span>?</span></h2>
          <p className="flow-copy">{hook ?? "Start with the last time work stopped. You’ll leave with a written recommendation, even if the best next step is something your team can do alone."}</p>
          <ol>
            {ASSESSMENT_PHASES.map((step,i) => (
              <li key={step.index}>
                <button data-cycling={!hold && inside && i===active} type="button" aria-pressed={i===active} aria-controls={id}
                  onClick={() => {
                    setActive(i);
                    setManual(n => n + 1);
                    posthog.capture(RF_EVENTS.assessmentStepOpened, { step: step.index, name: step.name });
                  }}>
                  <span>{step.index}</span>{step.name}
                </button>
              </li>
            ))}
          </ol>
          <div className="rf-phase-copy" aria-live={hold ? "polite" : "off"} id={id}>
            <p key={active}>{ASSESSMENT_PHASES[active].detail}</p>
          </div>
          <a href={FREE_ASSESSMENT_HREF} className="flow-pill flow-primary"
            data-rf-event={RF_EVENTS.bookingClicked} data-rf-location={location}>
            <CalendarCheck size={19} aria-hidden/>{ASSESSMENT_CTA}
          </a>
        </div>
        <div className="rf-deliverable">
          <AssessmentRoute active={active} />
          <details>
            <summary>Inside your report <ChevronDown aria-hidden size={20}/></summary>
            <ul>{ASSESSMENT_REPORT_CONTENTS.map(item => <li key={item.label}>{item.label}</li>)}</ul>
          </details>
        </div>
      </div>
    </section>
  );
}
