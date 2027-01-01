"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { runStage } from "./stage";

/**
 * The walkthrough. Each step takes one screen of scrolling and rests on a whole
 * number: 0 the engine, 1 the engine apart, 2 the lots, 3 the lots that matched.
 * `GuidedScroll` moves the page between those rests.
 */
const LAST = 3;
/** Fastest the story moves, in steps a second, however hard the page is flung. */
const PACE = 1.6;
/** Records shown on the exploded engine, one of each kind the copy lists. */
const NOTES = [
  { part: "Fan blades", side: "below", title: "Repair decision", body: "Blend allowed on S/N 0300 to 0620" },
  { part: "Compressor blades", side: "above", title: "Inspection sheet", body: "Scoring at 4 o’clock, within limits" },
  { part: "Combustor", side: "below", title: "Service note", body: "Seal replaced twice, no cause found" },
  { part: "Exhaust cone", side: "above", title: "Test log", body: "Run 88 failed, rerun passed" },
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const part = (v: number, from: number, to: number) => { const t = clamp((v - from) / (to - from)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export default function RecordStory({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), label = useRef<HTMLDivElement>(null), notes = useRef<HTMLDivElement>(null);
  const [state, settle] = useState<"still" | "live" | "failed">("still");

  useEffect(() => {
    const host = root.current!, passages = [...host.querySelectorAll<HTMLElement>("[data-scene]")];
    let born = 0, last = 0, at = -1, speed = 0;
    return runStage(canvas.current!, {
      label: label.current, notes: [...notes.current!.children] as HTMLElement[], first: "turbofan",
      clear: aspect => aspect > 1.05 ? [-.02, -.35, .62, .75] : [-.6, .1, .3, .7],
      register: aspect => aspect > 1.05 ? [-.88, -.84, .88, .3] : [-.9, -.86, .9, .2],
      onReady: () => settle("live"),
      onFail: () => settle("failed"),
      scene(now, { aspect, calm }) {
        born ||= now;
        const step = Math.min(.05, (now - last) / 1000 || .016); last = now;
        const goal = Math.min(LAST, Math.max(0, -host.getBoundingClientRect().top / (host.offsetHeight / (LAST + 1))));
        if (calm) { at = Math.round(goal); speed = 0; }
        else if (at < 0) at = goal;
        // A damped spring follows the scrollbar: no steps from a wheel, no snap at the end.
        else for (let i = 0; i < 4; i++) {
          speed = Math.max(-PACE, Math.min(PACE, speed + ((goal - at) * 90 - speed * 19) * step / 4));
          at += speed * step / 4;
        }
        passages.forEach((passage, i) => {
          const show = part(at, i - .5, i - .2) * (i === LAST ? 1 : 1 - part(at, i + .16, i + .44));
          passage.style.setProperty("--show", (i ? show : 1 - part(at, .16, .44)).toFixed(3));
          passage.toggleAttribute("data-away", show < .02 && !(i === 0 && at < .4));
        });
        const wide = aspect > 1.05, apart = part(at, .12, .92), gather = clamp((at - 1.12) / .8), lay = part(at, 1.1, 1.9), age = calm ? 1 : clamp((now - born) / 2600);
        const hero = { shift: wide ? [.42, .12] : [.04, .36], zoom: wide ? Math.min(1.22, aspect * .72) : Math.max(.5, aspect * .95), yaw: .6, pitch: .2 };
        const open = { shift: wide ? [.03, -.13] : [0, -.22], zoom: wide ? Math.min(.7, aspect * .44) : aspect * .5, yaw: .36, pitch: .2 };
        return {
          kind: "turbofan", form: Math.min(age, 1 - clamp((at - 1.15) / .5)), explode: (1 - part(age, 0, 1)) * .9 + apart + part(at, 1.05, 1.7) * .5,
          feed: part(age, .4, 1), gather, verdict: part(at, 2.12, 2.88),
          quiet: wide ? 1 - apart : 0,
          // The lots are laid out for a camera at rest, so it settles there as they gather.
          shift: [mix(mix(hero.shift[0], open.shift[0], apart), 0, lay), mix(mix(hero.shift[1], open.shift[1], apart), 0, lay)],
          zoom: mix(mix(hero.zoom, open.zoom, apart), 1, lay), yaw: mix(hero.yaw, open.yaw, apart), pitch: mix(hero.pitch, open.pitch, apart),
        };
      },
    });
  }, []);

  return (
    <div className="story" ref={root} data-state={state}>
      <div className="story-stage">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="story-passages">{children}</div>
        <div className="part-notes" ref={notes} aria-hidden="true">
          {NOTES.map(note => <div key={note.part} data-part={note.part} data-side={note.side}><p><em>{note.part}</em><strong>{note.title}</strong><span>{note.body}</span></p></div>)}
        </div>
        <div className="part-label" ref={label} data-open="false" aria-hidden="true"><p><em /><strong /><span /></p></div>
      </div>
      {["engine", "parts", "complaint", "findings"].map((id, i) => <i key={id} id={id} className="story-stop" style={{ top: `${i * 25}%` }} />)}
    </div>
  );
}
