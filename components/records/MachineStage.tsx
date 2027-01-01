"use client";

import { useEffect, useRef, useState } from "react";

import { runStage, type Machine } from "./stage";

const clamp = (v: number) => Math.min(1, Math.max(0, v)), ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
/** One breath: whole, apart, whole again. In seconds. */
const WHOLE = 5.5, APART = 2.4, HOLD = 2.6, CYCLE = WHOLE + APART * 2 + HOLD;

/** One machine at a time. Changing `kind` takes the old one apart and builds the next. */
export default function MachineStage({ kind, later = [] }: { kind: Machine; later?: Machine[] }) {
  const canvas = useRef<HTMLCanvasElement>(null), label = useRef<HTMLDivElement>(null);
  const wanted = useRef<Machine>(kind), first = useRef({ kind, later });
  const [failed, fail] = useState(false);
  useEffect(() => { wanted.current = kind; }, [kind]);

  useEffect(() => {
    let showing = first.current.kind, began = 0, leaving = 0;
    let stop: ReturnType<typeof runStage> | null = null;
    // Three machines can share a page. Each one starts when it is nearly in view.
    const near = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { near.disconnect(); start(); } }, { rootMargin: "700px" });
    near.observe(canvas.current!);
    const start = () => { stop = runStage(canvas.current!, {
      label: label.current, first: showing, later: first.current.later,
      clear: aspect => aspect > .9 ? [-.75, -.6, .55, .7] : [-.7, -.5, .5, .7],
      onFail: () => fail(true),
      scene(now, { aspect, calm, has }) {
        began ||= now;
        if (wanted.current !== showing) {
          if (has(wanted.current)) leaving ||= now;
          else void stop?.prepare(wanted.current).catch(() => fail(true));
        } else if (leaving) { leaving = 0; began = now - 1700; }
        const out = leaving ? clamp((now - leaving) / 420) : 0;
        if (out === 1 || (leaving && calm)) { showing = wanted.current; leaving = 0; began = now; }
        const age = (now - began) / 1000, t = Math.max(0, age - 1.7) % CYCLE;
        const breath = ease((t - WHOLE) / APART) * (1 - ease((t - WHOLE - APART - HOLD) / APART));
        const size = { shift: [0, .05] as [number, number], zoom: Math.min(1.12, Math.max(.5, aspect * .95)) };
        if (calm) return { kind: showing, form: 1, explode: 0, feed: 1, gather: 0, verdict: 0, ...size };
        const arrive = leaving ? 1 : clamp(age / 1.6);
        const explode = Math.max((1 - ease(arrive)) * .8, breath * .74) + ease(out) * .5;
        return { kind: showing, form: leaving ? 1 - out : arrive, explode, feed: 1, gather: 0, verdict: 0, ...size, zoom: size.zoom * (1 - .2 * Math.min(1, explode)) };
      },
    }); };
    return () => { near.disconnect(); stop?.(); };
  }, []);

  return (
    <div className="machine-stage" data-failed={failed || undefined} style={failed ? { backgroundImage: `url(/records/${kind}.webp)` } : undefined} aria-hidden="true">
      <canvas ref={canvas} />
      <div className="part-label" ref={label} data-open="false"><p><em /><strong /><span /></p></div>
      <small className="fiction">Fictional records</small>
    </div>
  );
}
