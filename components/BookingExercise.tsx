"use client";

import { useState } from "react";

export default function BookingExercise() {
  const [step,next]=useState(1);
  const [accepted,accept]=useState(false);
  const [reason,record]=useState("");
  const done = accepted || step>5;
  function retry(why:string) { record(why);next(n=>n+1); }
  return <section className="rf-lesson">
    <div className="flow-wrap rf-split">
      <div><p className="flow-kicker">Simulation</p><h2>Who gets the request?</h2>
        <p className="flow-copy">A client picks “Match me” and shares a design idea. The proposed assistant offers it to one artist at a time. Try the artist’s side of that decision.</p>
        <p className="flow-copy">This exercise uses a sample request. It can’t message an artist, schedule a session or take a deposit.</p>
      </div>
      <div className="rf-sample">
        <p>Sample request<span>Five artists</span></p>
        <div className="rf-artists" aria-hidden>{[1,2,3,4,5].map(n=>
          <span key={n} data-state={step===n?"current":step>n?"past":"next"}>{n}</span>
        )}</div>
        <p aria-live="polite">{accepted?`Artist ${step} accepts. The next step would be available times and a deposit link. No other artist gets the request.`:
          step>5?"All five artists have passed or timed out. The proposed next step is a referral.":
          `${reason}Artist ${step} receives the brief. Would you take the project?`}</p>
        <div className="flow-actions">
          {!done&&<>
            <button type="button" className="flow-pill flow-primary" onClick={()=>accept(true)}>Accept</button>
            <button type="button" className="flow-pill flow-outline" onClick={()=>retry("The previous artist declined. ")}>Pass</button>
            <button type="button" className="flow-link" onClick={()=>retry("The response window closed. ")}>No reply</button>
          </>}
          {step>1||done?<button type="button" className="flow-link" onClick={()=>{accept(false);record("");next(1);}}>Restart</button>:null}
        </div>
      </div>
    </div>
  </section>;
}
