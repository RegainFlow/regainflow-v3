"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { registerZoom, runStage, type SceneName } from "./stage";

/**
 * The homepage walkthrough. The canvas stays put while four passages scroll
 * past it, and the distance between passages drives the sheets.
 */
export default function RecordStory({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), label = useRef<HTMLDivElement>(null);
  const [failed, fail] = useState(false);

  useEffect(() => {
    const host = root.current!, passages = [...host.querySelectorAll<HTMLElement>("[data-scene]")];
    const names = passages.map(p => p.dataset.scene as SceneName);
    let born = 0;
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const stop = runStage(canvas.current!, {
      label: label.current,
      first: ["scatter", "turbofan"], later: ["drawers", "register"],
      onFail: () => fail(true),
      scene(now) {
        born ||= now;
        const tall = innerHeight, tops = passages.map(p => p.getBoundingClientRect().top);
        // 0 while a passage is more than a screen away, 1 once it is arriving.
        const enter = tops.map((top, i) => i ? clamp((tall * 1.5 - top) / (tall * .85)) : 1);
        passages.forEach((p, i) => {
          // Hold each later passage where it will rest and fade it in there.
          if (i) {
            const ahead = Math.max(0, tops[i] - 64 - Math.min(48, Math.max(20, tall * .034)));
            p.style.setProperty("--ahead", `${-ahead}px`);
            p.style.setProperty("--show", String(clamp(1.3 - ahead / (tall * .42))));
          }
          if (i + 1 < enter.length) p.style.setProperty("--leave", String(clamp(enter[i + 1] * 2.2)));
        });
        const drift = Math.max(0, (tall * 1.5 - tops[1]) / tall) * 5;
        const verdict = enter[3];
        if (enter[1] <= 0) {
          const age = clamp((now - born) / 2100);
          return age < 1 ? { from: "scatter", to: "turbofan", mix: 1 - Math.pow(1 - age, 2.4), verdict, drift }
            : { from: "turbofan", to: "turbofan", mix: 0, verdict, drift };
        }
        const i = enter[2] > 0 ? 2 : 1;
        return stop.has?.(names[i]) ? { from: names[i - 1], to: names[i], mix: enter[i], verdict, drift }
          : { from: "turbofan", to: "turbofan", mix: 0, verdict, drift };
      },
      place(name, aspect) {
        const wide = aspect > 1.05;
        if (name === "register") {
          return wide ? { shift: [0, -.27], zoom: registerZoom(aspect, .92, .63) } : { shift: [0, -.34], zoom: registerZoom(aspect, .88, .56) };
        }
        if (name === "drawers") return { shift: [0, wide ? -.62 : -.5], zoom: wide ? 1.05 : .8 };
        return wide ? { shift: [.5, .14], zoom: Math.min(1.34, aspect * .78) } : { shift: [.04, .36], zoom: Math.max(.5, aspect * .98) };
      },
    }) as ReturnType<typeof runStage> & { has?: (name: SceneName) => boolean };
    return stop;
  }, []);

  return (
    <div className="story" ref={root} data-failed={failed || undefined}>
      <div className="story-stage" aria-hidden="true">
        <canvas ref={canvas} />
        <div className="sheet-label" ref={label} data-open="false"><strong /><span /></div>
      </div>
      <div className="story-passages">{children}</div>
    </div>
  );
}
