"use client";

import { useEffect, useRef, useState } from "react";
import Viewer from "@/components/industry/Viewer";
import { STAGES } from "@/lib/content/stages";

const assemblies=["rotor","records","decision","transfer"] as const;
const action=["Find the source","Check the reading","Catch the conflict","Repeat the test"];

// Native anchors still work on direct visits, with the keyboard or without JS.
// Only the drawing follows scroll. Never capture the wheel or move the reader.
export default function RegainFlowSystem() {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const steps = [...root.current!.querySelectorAll<HTMLElement>("article")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * .48;
      setIndex(Math.max(0, steps.filter(s => s.getBoundingClientRect().top <= line).length - 1));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return (
    <section id="approach" className="rf-journey flow-wrap" ref={root} aria-label="Our delivery process">
      <div className="rf-rail">
        <nav aria-label="Service stages">
          {STAGES.map((s, i) => (
            <a key={s.id} href={`#${s.id}`} aria-current={i === index ? "step" : undefined}>
              {s.name}
            </a>
          ))}
        </nav>
        <div className="rf-rail-plate">
          <Viewer key={index} kind={assemblies[index]} label={action[index]} />
        </div>
        <p className="rf-rail-label">RF-621 <span>{action[index]}</span></p>
      </div>
      <div>
        {STAGES.map((s,i) => (
          <article id={s.id} key={s.id}>
            <p className="rf-sequence"><span>{s.index}</span> {s.name}</p>
            <h2>{s.promise}</h2>
            <div className="rf-inline-plate"><Viewer kind={assemblies[i]} label={action[i]}/></div>
            <p className="flow-copy">{s.copy}</p>
            <h3>{s.listLabel}</h3>
            <ul>{s.items.map(t => <li key={t}>{t}</li>)}</ul>
          </article>
        ))}
      </div>
    </section>
  );
}
