"use client";

import { useRef, useState, type CSSProperties } from "react";

const LOW = 200, HIGH = 760;

type Answer = { verdict: string; tone: "yes" | "no" | "hold"; why: string; source: string };
function decide(serial: number, revision: string): Answer {
  if (serial >= 480 && serial < 500) return {
    verdict: "Can’t verify", tone: "hold",
    why: "The build book covering 0480 to 0499 is missing. The unit goes on the unverified list until someone finds it.",
    source: "Build book index, page 3",
  };
  if (serial < 300 || serial > 620) return {
    verdict: "Doesn’t apply", tone: "no",
    why: `The approval covers 0300 through 0620. This unit was built ${serial < 300 ? "before" : "after"} that range.`,
    source: "Repair decision 2011-347, page 1",
  };
  if (revision === "D") return {
    verdict: "Ask engineering", tone: "hold",
    why: "Revision D changed the edge radius after this repair was approved. The decision needs another look.",
    source: "Change notice 1164, page 2",
  };
  return {
    verdict: "Applies", tone: "yes",
    why: "The serial number is in range and the part was made to revision C, the one engineering reviewed.",
    source: "Repair decision 2011-347, pages 1 and 2",
  };
}

/** A riveted data plate. Roll the serial number and the old decision is checked again. */
export default function DataPlate() {
  const [serial, roll] = useState(412), [revision, revise] = useState("C");
  const drag = useRef<{ y: number; start: number; unit: number } | null>(null);
  const set = (value: number) => roll(Math.min(HIGH, Math.max(LOW, value)));
  const answer = decide(serial, revision), digits = String(serial).padStart(4, "0");

  return (
    <div className="plate-bench">
      <div className="data-plate">
        {[0, 1, 2, 3].map(i => <i key={i} className="rivet" />)}
        <p className="plate-maker">Rotor hub, stage 2</p>
        <div className="plate-serial">
          <span id="serial-name">Serial no.</span>
          <div className="drums" aria-hidden="true">
            {[...digits].map((digit, i) => {
              const unit = 10 ** (3 - i);
              return (
                <div key={i} className="drum" style={{ "--digit": digit } as CSSProperties}
                  onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); drag.current = { y: event.clientY, start: serial, unit }; }}
                  onPointerMove={event => { const d = drag.current; if (d) set(d.start + Math.round((d.y - event.clientY) / 26) * d.unit); }}
                  onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
                  <ol>{Array.from({ length: 10 }, (_, n) => <li key={n}>{n}</li>)}</ol>
                </div>
              );
            })}
          </div>
          <input type="range" min={LOW} max={HIGH} value={serial} aria-labelledby="serial-name"
            aria-valuetext={`Serial number ${digits}`} onChange={event => set(Number(event.target.value))} />
        </div>
        <fieldset className="plate-revision">
          <legend>Made to drawing revision</legend>
          {["C", "D"].map(letter => (
            <label key={letter}><input type="radio" name="revision" checked={revision === letter} onChange={() => revise(letter)} /><span>{letter}</span></label>
          ))}
        </fieldset>
      </div>
      <div className="plate-answer" data-tone={answer.tone} aria-live="polite">
        <p className="plate-asked">Can we use the 2011 repair on this hub?</p>
        <p className="plate-verdict">{answer.verdict}</p>
        <p>{answer.why}</p>
        <p className="plate-source">Source: {answer.source}</p>
        <p className="fiction">Fictional part and records</p>
      </div>
    </div>
  );
}
