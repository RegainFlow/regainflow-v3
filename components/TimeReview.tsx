"use client";

import { useState, type CSSProperties } from "react";

import TimeBack, { blocksFor } from "@/components/TimeBack";
import Wordmark from "@/components/brand/Wordmark";
import { RF_EVENTS } from "@/lib/analytics/events";
import { workflows } from "@/lib/content/workflow-review";
import { estimate } from "@/lib/estimate";
import { FREE_ASSESSMENT_HREF } from "@/lib/site";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const amount = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const LIMITS = [1000000, 1440, 10000, 100];
const NAMES = ["Cases a month", "Minutes of searching per case", "Cost of an engineering hour, in dollars", "Share of the searching to remove, in percent"];
/** One full-time year, for turning hours into people. */
const WORK_YEAR = 2080;

export default function TimeReview() {
  const [index, pick] = useState(0);
  const [entries, save] = useState<Record<number, string[]>>({});
  const work = workflows[index], values = entries[index] ?? work.inputs.map(String);
  const [cases, minutes, rate, goal] = values.map(Number);
  const wrong = values.map((value, i) => value === "" || !(+value >= 0) || +value > LIMITS[i] || (i === 0 && !Number.isInteger(+value)));
  const result = wrong.some(Boolean) ? null : estimate(cases, minutes, rate, goal);
  const sample = !entries[index];

  const blank = (i: number) => (
    <input type="number" inputMode="decimal" required min={0} max={LIMITS[i]} step={i === 0 ? 1 : "any"} aria-label={NAMES[i]} aria-invalid={wrong[i]}
      aria-describedby={wrong[i] ? "blank-error" : undefined} value={values[i]} style={{ "--long": Math.max(1, values[i].length) } as CSSProperties}
      onChange={event => change(i, event.target.value)} />
  );
  const change = (i: number, next: string) => save({ ...entries, [index]: values.map((value, at) => at === i ? next : value) });
  const block = result ? blocksFor(result.hours).unit : 1;
  const bad = wrong.indexOf(true);

  return (
    <>
      <section className="tally" aria-label="Estimate the cost of searching">
        <div className="tally-form">
          <h1>What does the searching cost you?</h1>
          <label className="tally-sector"><span>We make</span>
            <select value={index} style={{ "--long": work.sector.name.length } as CSSProperties} onChange={event => pick(+event.target.value)}>
              {workflows.map(({ sector }, i) => <option key={sector.slug} value={i}>{sector.name.toLowerCase()}</option>)}
            </select>
          </label>
          <p className="tally-line">We get {blank(0)} {work.unit} a month. Each one takes {blank(1)} minutes of looking through records. An hour of that person’s time costs <span>${blank(2)}.</span> We’d like to remove <span>{blank(3)}%</span> of the looking.</p>
          <p className="tally-note" id="blank-error" role={bad < 0 ? undefined : "alert"}>
            {bad < 0 ? "Change any underlined number. What you type stays in this tab." : `${NAMES[bad]}: enter ${bad ? "a number" : "a whole number"} from 0 to ${amount.format(LIMITS[bad])}.`}
          </p>
        </div>
        <div className="tally-result" aria-live="polite" aria-atomic>
          <p>{sample ? "With these example numbers, searching costs" : "At your numbers, searching costs"}</p>
          <p className="tally-sum">{result ? money.format(result.annual) : "—"}</p>
          <p>a year. That’s {result ? amount.format(result.hours) : "—"} hours, or {result ? (result.hours / WORK_YEAR).toFixed(1) : "—"} people doing nothing else.</p>
          <TimeBack hours={result?.hours ?? 0} share={result ? goal : 0} />
          <dl className="tally-piles">
            <div><dt>Still searching</dt><dd>{result ? amount.format(result.hours - result.recovered) : "—"} hours</dd></div>
            <div><dt>Back with your engineers</dt><dd>{result ? amount.format(result.recovered) : "—"} hours</dd><dd>worth {result ? money.format(result.value) : "—"} a year</dd></div>
          </dl>
          <label className="tally-slide">
            <span>Slide to remove more of the searching</span>
            <input type="range" min={0} max={100} value={result ? goal : 0} disabled={!result} style={{ "--at": `${result ? goal : 0}%` } as CSSProperties} aria-valuetext={`${goal}% of the searching removed`} onChange={event => change(3, event.target.value)} />
          </label>
          <small>Each block is {block === 1 ? "one working day" : `${amount.format(block)} working days`}. This is time, before what the project costs. Cash savings depend on staffing.</small>
        </div>
      </section>

      <section className="wrap brief" aria-labelledby="brief-title">
        <div className="brief-sheet">
          <header><Wordmark /><p>{work.sector.name}</p></header>
          <div className="brief-body">
            <div>
              <h2 id="brief-title">A test you can run this week</h2>
              <p className="brief-question">{work.sector.question}</p>
              <p>{work.test}</p>
              <h3>Records to have at hand</h3>
              <ul>{work.sector.records.map(record => <li key={record.name}>{record.name}</li>)}</ul>
              <h3>What to write down</h3>
              <p>{work.sector.measure}</p>
            </div>
            <div>
              <dl>
                <div><dt>Cases a month</dt><dd>{result ? amount.format(cases) : "—"}</dd></div>
                <div><dt>Minutes of searching per case</dt><dd>{result ? minutes : "—"}</dd></div>
                <div><dt>Hours a year</dt><dd>{result ? amount.format(result.hours) : "—"}</dd></div>
                <div><dt>Labor a year</dt><dd>{result ? money.format(result.annual) : "—"}</dd></div>
                <div><dt>Target reduction</dt><dd>{result ? `${goal}%` : "—"}</dd></div>
                <div><dt>Labor freed a year</dt><dd>{result ? money.format(result.value) : "—"}</dd></div>
              </dl>
              <small>{sample ? "Example inputs. " : ""}Cases × minutes × 12 months. Hours shown as people use a {amount.format(WORK_YEAR)}-hour year. An estimate for planning; check it with the test before you budget.</small>
              <table>
                <thead><tr><th>Case</th><th>Minutes</th><th>Missed or wrong</th></tr></thead>
                <tbody>{[1, 2, 3, 4, 5].map(n => <tr key={n}><td>{n}</td><td /><td /></tr>)}</tbody>
              </table>
            </div>
          </div>
          <footer>
            <p>Bring the result to a free call and we’ll tell you what we make of it.</p>
            <div className="actions">
              <a className="button" href={FREE_ASSESSMENT_HREF} data-rf-event={RF_EVENTS.bookingClicked} data-rf-location="assessment">Book a call</a>
              <button type="button" className="link" disabled={!result} onClick={() => window.print()}>Print or save as PDF</button>
            </div>
            <p className="brief-url">regainflow.com/assessment</p>
          </footer>
        </div>
      </section>
    </>
  );
}
