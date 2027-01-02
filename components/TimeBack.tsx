"use client";

import { useEffect, useRef } from "react";

const ROW = 6, DEEP = 5, LAYER = ROW * DEEP, MOST = 180;
const STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 50000, 250000, 1000000];
const DAY = 8;

/** How many working days one block stands for, so a large team still fits. */
export function blocksFor(hours: number) {
  const days = hours / DAY, unit = STEPS.find(step => days / step <= MOST) ?? STEPS.at(-1)!;
  return { unit, count: Math.min(MOST, Math.round(days / unit)) };
}

/** Days spent searching on the left. The share you remove flies to the right. */
export default function TimeBack({ hours, share }: { hours: number; share: number }) {
  const canvas = useRef<HTMLCanvasElement>(null), want = useRef({ count: 0, back: 0 }), wake = useRef(() => {});
  useEffect(() => {
    const { count } = blocksFor(hours);
    want.current = { count, back: Math.round(count * Math.min(100, Math.max(0, share)) / 100) };
    wake.current();
  }, [hours, share]);

  useEffect(() => {
    const art = canvas.current!, c = art.getContext("2d");
    if (!c) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    /** 0 is in the searching pile, 1 is back with the team. */
    const at = new Float32Array(MOST), wait = new Float32Array(MOST), heading = new Uint8Array(MOST);
    let frame = 0, last = 0, seen = false, visible = false, w = 0, h = 0, time = 0;

    const tick = (now: number) => {
      frame = 0;
      const gap = Math.min(.05, (now - last) / 1000 || .016); last = now; time += gap;
      const { count, back } = want.current, go = seen ? back : 0;
      for (let i = 0; i < MOST; i++) {
        const to = i >= count - go && i < count ? 1 : 0;
        if (heading[i] !== to) { heading[i] = to; wait[i] = calm.matches ? 0 : to ? (count - 1 - i) * .022 : (i - (count - go)) * .012; }
        if (calm.matches) at[i] = to;
        else if (wait[i] > 0) wait[i] -= gap;
        else at[i] = Math.min(1, Math.max(0, at[i] + (to ? gap : -gap) / .95));
      }
      draw(count);
      if (visible && !calm.matches) frame = requestAnimationFrame(tick);
    };

    const draw = (count: number) => {
      const ratio = Math.min(devicePixelRatio, 2);
      c.setTransform(ratio, 0, 0, ratio, 0, 0); c.clearRect(0, 0, w, h);
      const layers = Math.max(3, Math.ceil(count / LAYER));
      // Half width, half height and height of one block, seen from above at an angle.
      const a = Math.min(w / 2 / (ROW + DEEP + 2.6), (h - 26) / ((ROW + DEEP) * .5 + layers * .92 + .6)), b = a * .5, tall = a * .92;
      const home = (side: number, n: number) => {
        const x = n % ROW, z = Math.floor(n / ROW) % DEEP, y = Math.floor(n / LAYER);
        return { x: w * (side ? .75 : .25) + (x - z - (ROW - DEEP) / 2) * a, y: h - 12 - (ROW + DEEP) * b + (x + z + 1) * b - y * tall, sort: y * 100 + x + z };
      };
      for (const side of [0, 1]) plate(w * (side ? .75 : .25) - (ROW - DEEP) / 2 * a, h - 12 - (ROW + DEEP) * b, a, b, side);
      const list = [];
      for (let i = 0; i < count; i++) {
        const t = at[i], e = t * t * (3 - 2 * t), p = home(0, i), q = home(1, count - 1 - i);
        list.push({ x: p.x + (q.x - p.x) * e, y: p.y + (q.y - p.y) * e - Math.sin(Math.PI * e) * h * .2, e, sort: t > 0 && t < 1 ? 1e5 + i : (t ? q.sort : p.sort), i });
      }
      list.sort((p, q) => p.sort - q.sort);
      for (const k of list) cube(k.x, k.y, a * .92, b * .92, tall * .9, k.e, k.e === 1 ? .5 + .5 * Math.sin(time * 1.4 - k.sort * .035) : k.e > 0 ? 1 : 0);
    };
    const plate = (x: number, y: number, a: number, b: number, side: number) => {
      const spot = (u: number, v: number) => [x + (u - v) * a, y + (u + v) * b + b] as const;
      c.strokeStyle = side ? "#2f6bff88" : "#3b4c7088"; c.lineWidth = 1; c.beginPath();
      for (let u = -.5; u <= ROW + .5; u += (ROW + 1) / 7) { c.moveTo(...spot(u, -.5)); c.lineTo(...spot(u, DEEP + .5)); }
      for (let v = -.5; v <= DEEP + .5; v += (DEEP + 1) / 6) { c.moveTo(...spot(-.5, v)); c.lineTo(...spot(ROW + .5, v)); }
      c.stroke();
    };
    const mix = (p: number[], q: number[], t: number, alpha = 1) => `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(" ")} / ${alpha})`;
    const cube = (x: number, y: number, a: number, b: number, tall: number, e: number, shine: number) => {
      const face = (points: number[][], fill: string) => { c.beginPath(); points.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.closePath(); c.fillStyle = fill; c.fill(); c.stroke(); };
      c.lineWidth = 1; c.lineJoin = "round"; c.strokeStyle = mix([72, 95, 145], [190, 212, 255], e, .9);
      const top = y - tall;
      face([[x - a, top], [x, top + b], [x, top + b + tall], [x - a, top + tall]], mix([13, 24, 52], [35, 86, 224], e, .94));
      face([[x + a, top], [x, top + b], [x, top + b + tall], [x + a, top + tall]], mix([10, 18, 40], [24, 62, 176], e, .94));
      face([[x, top - b], [x + a, top], [x, top + b], [x - a, top]], mix([20, 35, 72], [72 + shine * 70, 128 + shine * 50, 255], e, .96));
    };

    wake.current = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
    const size = new ResizeObserver(() => {
      w = art.clientWidth; h = art.clientHeight; const ratio = Math.min(devicePixelRatio, 2);
      art.width = w * ratio; art.height = h * ratio; wake.current();
    });
    size.observe(art);
    let start: ReturnType<typeof setTimeout> | undefined;
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !seen) start = setTimeout(() => { seen = true; wake.current(); }, calm.matches ? 0 : 700);
      wake.current();
    }, { threshold: .25 });
    sight.observe(art);
    return () => { cancelAnimationFrame(frame); clearTimeout(start); size.disconnect(); sight.disconnect(); };
  }, []);

  return <canvas ref={canvas} className="time-back" aria-hidden="true" />;
}
