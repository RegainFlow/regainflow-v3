"use client";

import { useState } from "react";
import Link from "next/link";

const rows = [
  ["RF-612","B17","17.6"],["RF-621","B71","17.6"],["RF-621","B17","17.8"],
];
const feedback = [
  "This is the right serial number, but the identifier ends in 612. Two digits changed places.",
  "Right part number, wrong serial number. A search for the part number alone can return this row.",
  "Correct. RF-621 with serial number B17 reads 17.8. The proposed answer borrowed a value from a different record.",
];

export default function InspectionLesson() {
  const [picked,choose]=useState<number>();
  return (
    <section className="rf-lesson" id="lab" aria-label="Inspection exercise">
      <div className="flow-wrap rf-split">
        <div>
          <p className="flow-kicker">Try it yourself</p>
          <h2>Right report.<br/>Wrong answer.</h2>
          <p className="flow-copy">A search tool says part RF-621, serial B17, measured 17.6 mm. It cites the right page. Would you accept the answer?</p>
          <p className="flow-copy">Select the row that should decide it.</p>
        </div>
        <div className="rf-sample">
          <p>Sample inspection sheet <span>Fictional data</span></p>
          <div className="rf-columns"><span>Part</span><span>Serial</span><span>Reading (mm)</span></div>
          {rows.map(([part,rev,value],i)=>(
            <button type="button" className="rf-columns" aria-pressed={i===picked} key={part+rev} onClick={()=>choose(i)}>
              <span>{part}</span><span>{rev}</span><span>{value}</span>
            </button>
          ))}
          <p aria-live="polite">{picked===undefined?"One of these rows matches both fields.":feedback[picked]}</p>
          {picked!==undefined&&<button type="button" className="flow-link" onClick={()=>choose(undefined)}>Try again</button>}
        </div>
      </div>
      <div className="flow-wrap rf-takeaway">
        <h3>Turn this into a test your team can rerun.</h3>
        <ol>
          <li><strong>Start with a checked record.</strong> Ask a reviewer to save the part number, serial number, value, unit and source row as a set.</li>
          <li><strong>Include a near miss.</strong> Keep a neighboring row with the same part number and a different serial number. A clean sample hides this failure.</li>
          <li><strong>Remove the correct row.</strong> Repeat the search. The system should flag missing evidence. A plausible substitute counts as an error.</li>
        </ol>
        <Link className="flow-link" href="/work#engine">Try another aircraft record check</Link>
      </div>
    </section>
  );
}
