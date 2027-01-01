"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { placeRegister, runStage, type SceneName } from "./stage";

/**
 * The walkthrough in screens of scrolling. Each step rests before the next one
 * begins, so a flick of the wheel lands on something readable.
 */
const STEPS = [
  { leave: [.45, .95] },                        // the engine
  { enter: [1.15, 1.6], leave: [2.45, 2.9] },   // the archive
  { enter: [3.3, 3.75], leave: [4.6, 5] },      // 300 lots
  { enter: [5.15, 5.6] },                       // what we found
];
const OPEN = [.5, 1.7], SORT = [2.5, 3.8], READ = [4.6, 5.7];
const SCREENS = 6.4;
/** Fastest the story moves, in screens a second, however hard the page is flung. */
const PACE = 1.5;

/** Where each step sits still. Reduced motion cuts straight from one to the next. */
const RESTS = [0, 2, 4.2, 5.8], restAt = (goal: number) => RESTS[goal < 1 ? 0 : goal < 3.1 ? 1 : goal < 5 ? 2 : 3];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const part = (v: number, [from, to]: number[]) => { const t = clamp((v - from) / (to - from)); return t * t * (3 - 2 * t); };

export default function RecordStory({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), label = useRef<HTMLDivElement>(null), gauge = useRef<HTMLDivElement>(null);
  const [state, settle] = useState<"still" | "live" | "failed">("still");

  useEffect(() => {
    const host = root.current!, passages = [...host.querySelectorAll<HTMLElement>("[data-scene]")];
    let born = 0, last = 0, at = -1, speed = 0;
    const stop = runStage(canvas.current!, {
      label: label.current,
      first: ["scatter", "turbofan"], later: ["drawers", "register"],
      quiet: .3,
      watch: [[.52, .2], [.3, .3], [.72, .02], [.42, -.02], [.62, .3]],
      onReady: () => settle("live"),
      onFail: () => settle("failed"),
      scene(now) {
        born ||= now;
        const step = Math.min(.05, (now - last) / 1000 || .016); last = now;
        const goal = Math.max(0, -host.getBoundingClientRect().top / innerHeight);
        // A damped spring follows the scrollbar: no steps from a wheel, no snap at the end.
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) { at = restAt(goal); speed = 0; }
        else if (at < 0) at = goal;
        else for (let i = 0; i < 4; i++) {
          speed += ((goal - at) * 42 - speed * 13) * step / 4;
          speed = Math.max(-PACE, Math.min(PACE, speed));
          at += speed * step / 4;
        }
        passages.forEach((passage, i) => {
          const { enter, leave } = STEPS[i], shown = (enter ? part(at, enter) : 1) * (leave ? 1 - part(at, leave) : 1);
          passage.style.setProperty("--show", shown.toFixed(3));
          passage.toggleAttribute("data-away", shown < .02);
        });
        gauge.current?.style.setProperty("--at", clamp(at / (SCREENS - 1)).toFixed(4));
        const drift = Math.max(0, at - .4) * 2.6, verdict = part(at, READ);
        if (at <= OPEN[0]) {
          const age = clamp((now - born) / 2600);
          return age < 1 ? { from: "scatter", to: "turbofan", mix: age, verdict, drift } : { from: "turbofan", to: "turbofan", mix: 0, verdict, drift };
        }
        const sorting = at > SORT[0], to: SceneName = sorting ? "register" : "drawers";
        if (!stop.has?.(to)) return { from: "turbofan", to: "turbofan", mix: 0, verdict, drift };
        return sorting ? { from: "drawers", to, mix: clamp((at - SORT[0]) / (SORT[1] - SORT[0])), verdict, drift }
          : { from: "turbofan", to, mix: clamp((at - OPEN[0]) / (OPEN[1] - OPEN[0])), verdict, drift };
      },
      place(name, grid) {
        const { aspect } = grid, wide = aspect > 1.05;
        if (name === "register") return wide ? placeRegister(grid, .92, .6, [0, -.3]) : placeRegister(grid, .92, .58, [0, -.36]);
        if (name === "drawers") return { shift: [0, wide ? -.62 : -.5], zoom: wide ? 1.05 : .8 };
        return wide ? { shift: [.46, .12], zoom: Math.min(1.3, aspect * .76) } : { shift: [.04, .36], zoom: Math.max(.5, aspect * .98) };
      },
    }) as ReturnType<typeof runStage> & { has?: (name: SceneName) => boolean };
    return stop;
  }, []);

  return (
    <div className="story" ref={root} data-state={state} style={{ "--screens": SCREENS } as React.CSSProperties}>
      <div className="story-stage">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="sheet-label" ref={label} data-open="false" aria-hidden="true"><strong /><span /></div>
        <div className="story-passages">{children}</div>
        <div className="story-gauge" ref={gauge} aria-hidden="true" />
      </div>
    </div>
  );
}
