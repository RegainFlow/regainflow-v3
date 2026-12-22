"use client";

import { useState } from "react";
import { CalendarCheck, Download, RefreshCw } from "lucide-react";
import Viewer from "@/components/industry/Viewer";
import Wordmark from "@/components/brand/Wordmark";
import { estimate } from "@/lib/estimate";
import { workflows } from "@/lib/content/workflow-review";
import { FREE_ASSESSMENT_HREF } from "@/lib/site";
import { RF_EVENTS } from "@/lib/analytics/events";

const money = new Intl.NumberFormat("en-US", {style:"currency", currency:"USD", maximumFractionDigits:0});
const amount = new Intl.NumberFormat("en-US", {maximumFractionDigits:2});
const limits = [1000000, 1440, 10000, 100];
const names = ["Cases per month", "Minutes per case", "Hourly labor cost ($)", "Time reduction target (%)"];

function Book() {
  return <a className="flow-pill flow-primary" href={FREE_ASSESSMENT_HREF}
    data-rf-event={RF_EVENTS.bookingClicked} data-rf-location="assessment">
    <CalendarCheck size={18} aria-hidden />Book a free review
  </a>;
}

export default function TimeReview() {
  const [index, pick] = useState(0);
  const [entries, save] = useState<Record<number,string[]>>({});
  const work = workflows[index];
  const values = entries[index] ?? work.inputs.map(String);
  const [cases, minutes, rate, goal] = values.map(Number);
  const valid = values.map((value,i) => value!=="" && Number.isFinite(+value) && +value>=0 &&
    +value<=limits[i] && (i!==0 || Number.isInteger(+value)));
  const result = valid.every(Boolean) ? estimate(cases,minutes,rate,goal) : null;
  const sample = !entries[index];
  function edit(i:number, value:string) {
    const next = [...values];
    next[i]=value;
    save(previous => ({...previous,[index]:next}));
  }
  const hours = result ? amount.format(result.recovered) : "—";
  const potential = result ? money.format(result.value) : "—";
  const notes = [
    ["Start here",work.test],["What we’d build",work.build],["How to check it",work.measure],
  ];

  return <>
    <section className="rf-audit flow-wrap" aria-label="Build a workflow brief">
      <header>
        <div>
          <p className="flow-kicker">Free engineering assessment</p>
          <h1>Where does the<br/>work stall<span>?</span></h1>
        </div>
        <div>
          <p className="flow-deck">Pick a workflow. Get a test plan you can run this week. Bring the results to a 30-minute call and our engineers will put their recommendation in writing.</p>
          <div className="flow-actions"><Book/><a className="flow-link" href="#numbers">Build my brief</a></div>
        </div>
      </header>
      <div className="rf-sector-switch" role="group" aria-label="Choose your industry">
        {workflows.map((w,i) => <button key={w.model} type="button" aria-pressed={i===index}
          onClick={()=>pick(i)}>{w.sector}</button>)}
      </div>
      <div id="numbers" className="rf-bench">
        <div className="rf-bench-scale">
          <div className="rf-bench-top">
            <span>0{index+1} / {work.label}</span>
            <button type="button" onClick={() => save(previous=>{
              const next = {...previous};
              delete next[index];
              return next;
            })}><RefreshCw size={14} aria-hidden/> Reset</button>
          </div>
          <h2>{work.question}</h2>
          <p className="rf-explanation">Use hands-on time only. Figures stay in this tab.</p>
          {names.map((name,i) => {
            const label = i===0 ? work.unit[0].toUpperCase()+work.unit.slice(1)+" per month" : name;
            const max = Math.min(limits[i], Math.max([500,120,250,100][i], Number(values[i]) || 0));
            return <div className="rf-adjust" key={name}>
              <label htmlFor={"number-"+i}>{label}</label>
              <input id={"number-"+i} type="number" required min={0} max={limits[i]}
                step={i===0?1:"any"} inputMode={i===0?"numeric":"decimal"}
                aria-invalid={!valid[i]} aria-describedby={!valid[i]?"limit-"+i:undefined}
                value={values[i]} onChange={e=>edit(i,e.target.value)} />
              <input type="range" min="0" max={max} value={valid[i]?+values[i]:0}
                aria-label={label+" slider"} onChange={e=>edit(i,e.target.value)}
                style={{backgroundSize:(valid[i]?100*Number(values[i])/max:0)+"% 3px"}}/>
              {!valid[i] && <small role="alert" id={"limit-"+i}>Enter {i===0?"a whole number":"a value"} from 0 to {amount.format(limits[i])}.</small>}
            </div>;
          })}
        </div>
        <div className="rf-bench-view">
          <p className="rf-bench-status">{sample?"Illustrative example":"Adjusted estimate"} / Annual</p>
          <Viewer kind={work.model} label={work.sector} priority />
          <div className="rf-bench-reading" aria-live="polite" aria-atomic>
            <div><strong>{potential}</strong><span>Value of time freed</span></div>
            <div><strong>{hours}</strong><span>Hours freed</span></div>
          </div>
          <p className="rf-explanation">This estimate values the hours your team could free up. Cash savings depend on staffing and project costs.</p>
        </div>
      </div>
    </section>
    <section className="rf-field-report flow-wrap" aria-labelledby="brief-title">
      <header><Wordmark/><span>Workflow brief &nbsp; / &nbsp; {work.sector}</span></header>
      <div className="rf-field-grid">
        <div>
          <h2 id="brief-title">{work.label}</h2>
          <p>{work.question}</p>
          <p className="rf-field-meta">{sample?"Sample inputs":"Adjusted inputs"} · Annual estimate</p>
          {result ? <>
            <div className="rf-field-value">{potential}</div>
            <p>{hours} hours of staff time at the proposed target.</p>
            <div className="rf-bar" aria-hidden><i style={{width:goal+"%"}}/></div>
            <dl>
              <div><dt>Current workload</dt><dd>{amount.format(cases)} {work.unit}/mo × {amount.format(minutes)} min</dd></div>
              <div><dt>Annual hours</dt><dd>{amount.format(result.hours)} h × {money.format(rate)}/h</dd></div>
              <div><dt>Current labor cost</dt><dd>{money.format(result.annual)}</dd></div>
              <div><dt>Target reduction</dt><dd>{amount.format(goal)}%</dd></div>
              <div><dt>Remaining hours</dt><dd>{amount.format(result.hours-result.recovered)} h/yr</dd></div>
            </dl>
          </> : <p role="alert">Correct the highlighted inputs to finish your brief.</p>}
          <small>Estimate based on 12 months. Validate the target with a sample before budgeting. This is a planning exercise, not a savings guarantee.</small>
        </div>
        <div>
          {notes.map(([label,detail],i)=><section key={label}>
            <h3><span>0{i+1}</span>{label}</h3><p>{detail}</p>
          </section>)}
          <section><h3>Records to compare</h3><p>{work.sources}.</p></section>
        </div>
      </div>
      <div className="rf-sample-log">
        <h3>Run a quick check</h3>
        <p>Time the same task before and after a change. Note any extra corrections. Use anonymous labels.</p>
        <table>
          <thead><tr><th>Sample</th><th>Before (min)</th><th>After (min)</th><th>Corrections or exceptions</th></tr></thead>
          <tbody>{[1,2,3].map(n=><tr key={n}><td>0{n}</td><td/><td/><td/></tr>)}</tbody>
        </table>
      </div>
      <div className="rf-field-end">
        <div><h3>Want us to check the numbers?</h3><p>Bring one example to a free review. Keep confidential records in your systems.</p></div>
        <button type="button" className="flow-pill" disabled={!result} onClick={()=>window.print()}>
          <Download size={17} aria-hidden/>Print or save PDF
        </button>
        <a className="rf-print-url" href="https://www.regainflow.com/assessment">regainflow.com/assessment</a>
      </div>
    </section>
  </>;
}
