"use client";

import { useEffect, useRef, useState } from "react";

import { runStage, type Machine, type SceneName } from "./stage";

/** One machine at a time. Changing `kind` moves the points to the next one. */
export default function MachineStage({ kind, later = [], center = false }: { kind: Machine; later?: Machine[]; center?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null), label = useRef<HTMLDivElement>(null);
  const wanted = useRef<Machine>(kind), first = useRef({ kind, later });
  const [failed, fail] = useState(false);
  useEffect(() => { wanted.current = kind; }, [kind]);

  useEffect(() => {
    let from: SceneName = "scatter", to: SceneName = first.current.kind, began = 0;
    const stop = runStage(canvas.current!, {
      label: label.current,
      first: ["scatter", first.current.kind], later: first.current.later,
      onFail: () => fail(true),
      scene(now) {
        began ||= now;
        const mix = Math.min(1, (now - began) / (from === "scatter" ? 1900 : 1350));
        if (mix === 1 && wanted.current !== to) {
          if (handle.has(wanted.current)) { from = to; to = wanted.current; began = now; return { from, to, mix: 0, verdict: 0, drift: 0 }; }
          void handle.prepare(wanted.current).catch(() => fail(true));
        }
        return { from, to, mix, verdict: 0, drift: 0 };
      },
      watch: [[-.2, .2], [.15, -.05], [.3, .25], [-.1, -.2], [.05, .1]], rain: .5,
      place: (_, { aspect }) => ({ shift: [0, center ? 0 : .02], zoom: Math.min(1.16, Math.max(.5, aspect * .98)) }),
    });
    const handle = stop as typeof stop & { has: (name: SceneName) => boolean; prepare: (name: SceneName) => Promise<void> };
    return stop;
  }, [center]);

  return (
    <div className="machine-stage" data-failed={failed || undefined} style={failed ? { backgroundImage: `url(/records/${kind}.webp)` } : undefined} aria-hidden="true">
      <canvas ref={canvas} />
      <div className="sheet-label" ref={label} data-open="false"><strong /><span /></div>
    </div>
  );
}
