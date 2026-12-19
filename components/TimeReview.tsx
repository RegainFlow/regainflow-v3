"use client";

import { useState } from "react";
import { CalendarCheck, Printer } from "lucide-react";
import { estimate } from "@/lib/estimate";
import { FREE_ASSESSMENT_HREF } from "@/lib/site";
import { RF_EVENTS } from "@/lib/analytics/events";

const examples = [
  ["Inspection review", "Check the drawing revision and part number on a sample of completed repairs. Count corrections as well as search time."],
  ["Denied claims", "Time the search for a missing authorization. Record repeat submissions separately from time spent waiting on the payer."],
  ["Custom quotes", "Compare two stores quoting the same order. Check setup charges and quantity breaks before comparing margins."],
  ["Rebate matching", "Trace a claim from invoice to credit memo. Separate dollars submitted from credits actually received."],
  ["Policy lookup", "Ask two reviewers to find the current order. Check the cited section and effective date."],
  ["Outage planning", "Time the search for open work orders on one unit. Count records that still require a call."],
];
const fields = [
  ["Cases per month", 1000000],
  ["Minutes of hands-on work per case", 1440],
  ["Labor cost per hour ($)", 10000],
] as const;
const initial = ["80","25","55"];
const money = new Intl.NumberFormat("en-US",{style:"currency", currency:"USD",maximumFractionDigits:0});
const hours = new Intl.NumberFormat("en-US",{maximumFractionDigits:1});

export default function TimeReview() {
  const [values,set]=useState(initial);
  const [goal,change]=useState(30);
  const [index,pick]=useState(0);
  const [example,mark]=useState(true);
  const result=values.every(Boolean)?estimate(+values[0],+values[1],+values[2],goal):null;
  return (
    <section className="flow-wrap rf-estimate" aria-label="Workflow estimate">
      <div className="rf-controls">
        <label>Workflow
          <select value={index} onChange={e=>pick(+e.target.value)}>
            {examples.map(([name],i)=><option key={name} value={i}>{name}</option>)}
          </select>
        </label>
        {fields.map(([name,limit],i)=><label key={name}>{name}
          <input type="number" inputMode="decimal" min={0} max={limit} step="any" required
            value={values[i]} onChange={e=>{
              const next=[...values];next[i]=e.target.value;set(next);mark(false);
            }}/>
        </label>)}
        <label className="rf-goal">Time you could remove <strong>{goal}%</strong>
          <input type="range" min="0" max="100" step="5" value={goal} onChange={e=>change(+e.target.value)} />
        </label>
        <button className="flow-link" type="button" onClick={()=>{set(initial);change(30);mark(true);pick(0);}}>Reset example</button>
      </div>
      <div className="rf-paper">
        <p>{examples[index][0]} · {example?"Sample inputs":"Your inputs"}</p>
        <div aria-live="polite" aria-atomic="true">
          {result ? <>
            <p className="rf-value">{money.format(result.value)}</p>
            <p>Potential annual value of {hours.format(result.recovered)} hours freed.</p>
            <div className="rf-meter" aria-hidden><div style={{width:goal+"%"}} /></div>
            <p>{values[0]} cases per month × {values[1]} minutes × 12 months = {hours.format(result.hours)} hours per year. At ${values[2]} per hour, the current cost is {money.format(result.annual)}. Your target is {goal}% less handling time.</p>
          </> : <p role="alert">Enter a value from zero to the limit in each field. The limits are one million cases, 1,440 minutes and $10,000 per hour.</p>}
        </div>
        <h2>What to verify first</h2>
        <p>{examples[index][1]}</p>
        <small>This estimate values staff time at your hourly rate. Actual cash savings depend on staffing and project cost. Sample inputs are illustrative.</small>
        <button type="button" className="flow-pill flow-light" disabled={!result} onClick={()=>window.print()}>
          <Printer size={17} aria-hidden/> Print or save brief
        </button>
      </div>
      <div className="rf-invite">
        <p>Want an engineer to check your assumptions? Bring one case. We’ll trace the delay and give you our recommendation in writing.</p>
        <a className="flow-pill flow-primary" href={FREE_ASSESSMENT_HREF} data-rf-event={RF_EVENTS.bookingClicked}
          data-rf-location="assessment"><CalendarCheck size={18} aria-hidden/>Book the free assessment</a>
      </div>
    </section>
  );
}
