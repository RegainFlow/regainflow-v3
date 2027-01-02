"use client";

import Link from "next/link";
import { useState } from "react";

const rows = [["RF-612", "B17", "17.6"], ["RF-621", "B71", "17.6"], ["RF-621", "B17", "17.8"]];
const feedback = [
  "The serial number is right, but this part ends in 612. Two digits changed places.",
  "The part number is right and the serial number isn’t. A search on part number alone can return this row.",
  "That’s the one. RF-621, serial B17, reads 17.8. The tool’s answer came from a neighboring row.",
];

/** One wrong answer that cites the right page. */
export default function InspectionLesson() {
  const [picked, pick] = useState<number>();
  return (
    <section className="lesson" id="lab" aria-labelledby="lab-title">
      <div className="wrap">
        <div>
          <h2 className="site-h2" id="lab-title">Would you accept this answer?</h2>
          <p>A search tool says part RF-621, serial B17, measured 17.6 mm, and it links to the page below. The page is the right one. Pick the row that should decide it.</p>
          <p className="lesson-answer" aria-live="polite">{picked === undefined ? "One row matches both the part and the serial number." : feedback[picked]}</p>
          <p><Link className="link" href="/work">Run this check on your own records</Link></p>
        </div>
        <div className="lesson-sheet" role="group" aria-label="Sample inspection sheet">
          <p><strong>Inspection sheet</strong><span className="fiction">Fictional data</span></p>
          <p className="lesson-row" aria-hidden="true"><span>Part</span><span>Serial</span><span>Reading, mm</span></p>
          {rows.map(([part, serial, reading], i) => (
            <button type="button" className="lesson-row" key={part + serial} aria-pressed={picked === i} data-right={i === 2} onClick={() => pick(i)}>
              <span>{part}</span><span>{serial}</span><span>{reading}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
