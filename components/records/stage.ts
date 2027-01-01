import { createHolo, looks, MACHINES, PAGES, registerGrid, DIST, FOCAL, type Frame, type Holo, type Machine } from "./holo";
import { RECORDS } from "./labels";
import { LOTS } from "./lots";

export interface Scene {
  kind: Machine; form: number; explode: number; feed: number; gather: number; verdict: number;
  /** Centre of the machine in -1…1 screen units, its scale, and how far it is turned from its usual pose. */
  shift: [number, number]; zoom: number; yaw?: number; pitch?: number;
  /** 1 keeps the pages out of the lower left, where a headline stands. */
  quiet?: number;
}
export interface StageOptions {
  /** Where the story is. Called once a frame, so it may read layout. */
  scene: (now: number, view: { aspect: number; calm: boolean; has: (kind: Machine) => boolean }) => Scene;
  /** The part of the screen the lot register may use: left, bottom, right, top in -1…1 units. */
  register?: (aspect: number) => [number, number, number, number];
  label: HTMLElement | null;
  /** Labels that stay on named parts while the machine is apart. `data-part` names the part. */
  notes?: HTMLElement[];
  /** Where the tracker may point, so it stays off the copy: left, bottom, right, top. */
  clear: (aspect: number) => [number, number, number, number];
  first: Machine; later?: Machine[];
  onReady?: () => void;
  onFail?: () => void;
}
const ease = (v: number) => v * v * (3 - 2 * v);

/** Runs one hologram: frame loop, pointer, drag to turn and the part tracker. */
export function runStage(canvas: HTMLCanvasElement, options: StageOptions) {
  const made = createHolo(canvas);
  if (!made) { options.onFail?.(); return Object.assign(() => {}, { has: () => false, prepare: async () => {} }); }
  const holo: Holo = made, still = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: 0, y: 0, inside: false, moved: false, idle: 9 };
  /** The part under the pointer, or the one the tracker is showing. */
  let held: { sample: number; part: number } | null = null, hot = -1, amount = 0, lot = -1, lotAmount = 0;
  let turn = 0, tilt = 0, push = 0, time = 0, last = 0, frame = 0, next = 0, step = 0, shown = "";
  let visible = false, ready = false, ended = false, quality = 1, slow = 0, width = 0, height = 0, signature = "", machine: Machine | null = null;
  let drag: { x: number; y: number; id: number } | null = null, cell: [number, number, number, number] = [.2, .2, 0, 0], notes: { node: HTMLElement; sample: number }[] = [];
  const TILT = .3;

  const measure = () => {
    width = canvas.clientWidth; height = canvas.clientHeight;
    if (!width || !height) return;
    holo.resize(width, height, Math.min(devicePixelRatio, 2) * quality, quality === 1);
    const aspect = holo.aspect(), [x0, y0, x1, y1] = options.register?.(aspect) ?? [-.9, -.8, .9, .4], grid = registerGrid(aspect);
    // Screen units to world units where the register stands.
    const unit = DIST / FOCAL, w = (x1 - x0) * aspect * unit, h = (y1 - y0) * unit / Math.cos(TILT);
    const wide = Math.min(w / grid.columns / 1.04, h / grid.rows * 2), tall = Math.min(h / grid.rows, wide * 1.25);
    cell = [wide, tall, (x0 + x1) / 2 * aspect * unit, (y0 + y1) / 2 * unit];
    signature = "";
  };
  const wake = () => { if (visible && ready && !frame && !ended) frame = requestAnimationFrame(tick); };
  const place = (node: HTMLElement, at: { x: number; y: number }) => {
    const x = (at.x * .5 + .5) * width, y = (.5 - at.y * .5) * height;
    node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    return { x, y };
  };
  const lotAt = (i: number) => {
    const { columns, rows } = registerGrid(holo.aspect()), gx = (i % columns - (columns - 1) / 2) * cell[0], gy = ((rows - 1) / 2 - Math.floor(i / columns)) * cell[1];
    const d = DIST + gy * Math.sin(TILT);
    return { x: (gx + cell[2]) * FOCAL / holo.aspect() / d, y: (gy * Math.cos(TILT) + cell[3]) * FOCAL / d };
  };

  function write(key: string, kind: string, title: string, body: string) {
    if (shown === key || !options.label) return;
    shown = key;
    [kind, title, body].forEach((text, i) => { options.label!.firstElementChild!.children[i].textContent = text; });
  }

  /** What the pointer is on, or the next part the tracker should show. */
  function choose(f: Frame, now: number, calm: boolean) {
    const whole = f.form >= 1 && f.gather < .02, using = pointer.inside && pointer.idle < 4;
    if (f.gather > .98) {
      held = null;
      if (!pointer.moved) return;
      const reach = cell[0] * FOCAL / DIST * .62; lot = -1;
      if (pointer.inside) { let near = reach; for (let i = 0; i < PAGES; i++) { const p = lotAt(i), d = Math.hypot((p.x - pointer.x) * holo.aspect(), p.y - pointer.y); if (d < near) { near = d; lot = i; } } }
      return;
    }
    lot = -1;
    if (!whole || drag) { held = null; next = now + 500; return; }
    if (using) {
      if (!pointer.moved) return;
      const aspect = holo.aspect();
      held = holo.find(f, p => { const d = Math.hypot((p.x - pointer.x) * aspect, p.y - pointer.y); return d > .045 ? -Infinity : p.z - d * 20; });
      next = now + 2600;
      return;
    }
    // With the labels of the exploded view up, the tracker rests.
    if (calm || (notes.length && f.explode > .5)) { held = null; return; }
    if (now < next) return;
    if (held) { held = null; next = now + 650; return; }
    const [x0, y0, x1, y1] = options.clear(holo.aspect()), parts = holo.parts(f.kind);
    for (let tries = 0; tries < parts.length && !held; tries++) {
      const part = step++ % parts.length;
      held = holo.find(f, p => p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1 ? -Infinity : p.z + p.y * 1.4, part);
    }
    next = now + 3800;
  }

  function tick(now: number) {
    frame = 0;
    const gap = Math.min(50, now - last || 16) / 1000, calm = still.matches;
    if (last && now - last > 40) slow++; else slow = Math.max(0, slow - 1);
    // A slow machine gets fewer pixels before it gets fewer frames.
    if (slow > 24 && quality > .5) { quality = quality === 1 ? .7 : .5; slow = 0; measure(); }
    last = now; pointer.idle += gap;
    if (!calm) time += gap;
    if (!drag) { turn += push; push *= .93; }
    const s = options.scene(now, { aspect: holo.aspect(), calm, has: kind => holo.has(kind) }), look = looks[s.kind];
    if (s.kind !== machine) {
      machine = s.kind; held = null; hot = -1; step = 0; notes = [];
      const parts = holo.parts(s.kind), [turned, leaning] = [look.yaw, look.pitch];
      const apart: Frame = { ...blank, ...s, yaw: turned, pitch: leaning, explode: 1 };
      for (const node of options.notes ?? []) {
        const low = node.dataset.side === "below", found = holo.find(apart, p => (low ? -p.y : p.y) + p.z * .05, parts.indexOf(node.dataset.part!));
        if (found) notes.push({ node, sample: found.sample });
      }
    }
    const f: Frame = {
      ...blank, ...s, time, calm, cell, tilt: TILT,
      yaw: (s.yaw ?? look.yaw) + turn + (calm ? 0 : Math.sin(time * .22) * .16), pitch: (s.pitch ?? look.pitch) + tilt,
      pages: width < 760 ? 130 : 220,
    };
    choose(f, now, calm); pointer.moved = false;
    const want = held?.part ?? -1;
    if (want !== hot) { amount -= calm ? 1 : gap * 7; if (amount <= 0) { hot = want; amount = 0; } } else if (hot >= 0) amount = Math.min(1, amount + (calm ? 1 : gap * 4.5));
    lotAmount = lot >= 0 ? 1 : 0;
    Object.assign(f, { hot, hotAmount: ease(Math.max(0, amount)), lot, lotAmount });

    if (options.label) {
      const at = lot >= 0 ? lotAt(lot) : held && hot === held.part ? holo.project(f, held.sample) : null;
      if (at) {
        if (lot >= 0) write(`lot${lot}`, "Lot", LOTS[lot].id, LOTS[lot].note);
        else { const name = holo.parts(s.kind)[hot], [title, body] = RECORDS[s.kind][name] ?? ["No record found", "Listed as unverified."]; write(s.kind + name, name, title, body); }
        const { x, y } = place(options.label, at);
        options.label.dataset.side = x > width - 350 ? "left" : "right";
        options.label.dataset.rise = y < 210 ? "down" : "up";
      }
      options.label.dataset.open = String(!!at && (lot >= 0 || amount > .35));
    }
    const apart = ease(Math.max(0, Math.min(1, (s.explode - .72) / .26))) * (1 - Math.min(1, s.gather * 9));
    for (const { node, sample } of notes) { node.style.opacity = apart.toFixed(3); if (apart > 0) { const p = holo.project(f, sample); if (p) place(node, p); } }

    // With motion off, redraw only when something the visitor did changed the view.
    const now_ = calm ? JSON.stringify([s, f.yaw, f.pitch, hot, amount, lot]) : "";
    if (!calm || now_ !== signature) { holo.draw(f); signature = now_; }
    wake();
  }
  const blank: Frame = { kind: options.first, time: 0, yaw: 0, pitch: 0, shift: [0, 0], zoom: 1, form: 1, explode: 0, feed: 1, gather: 0, verdict: 0, cell, tilt: TILT, hot: -1, hotAmount: 0, lot: -1, lotAmount: 0, pages: PAGES, quiet: 0, calm: false };

  const spot = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect(), across = (event.clientX - box.left) / box.width, down = (event.clientY - box.top) / box.height;
    pointer.x = across * 2 - 1; pointer.y = 1 - down * 2;
    pointer.inside = across > 0 && across < 1 && down > 0 && down < 1; pointer.idle = 0; pointer.moved = true;
  };
  const host = canvas.parentElement!;
  const move = (event: PointerEvent) => {
    spot(event);
    if (drag && drag.id === event.pointerId) {
      push = (event.clientX - drag.x) * .004; turn += push;
      if (event.pointerType === "mouse") tilt = Math.max(-.35, Math.min(.6, tilt + (event.clientY - drag.y) * .003));
      drag.x = event.clientX; drag.y = event.clientY;
    }
    wake();
  };
  const down = (event: PointerEvent) => {
    if ((event.target as Element).closest("a, button, input")) return;
    spot(event); drag = { x: event.clientX, y: event.clientY, id: event.pointerId }; host.dataset.dragging = "true"; wake();
  };
  const up = (event: PointerEvent) => {
    drag = null; host.dataset.dragging = "false"; pointer.moved = true;
    if (event.type === "pointercancel") pointer.inside = false;
    wake();
  };
  const leave = () => { pointer.inside = false; pointer.moved = true; wake(); };
  // The story text sits above the canvas, so listen on the whole section.
  host.addEventListener("pointermove", move); host.addEventListener("pointerdown", down); host.addEventListener("pointerleave", leave);
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  const lost = (event: Event) => { event.preventDefault(); ready = false; options.onFail?.(); };
  canvas.addEventListener("webglcontextlost", lost);
  const size = new ResizeObserver(() => { measure(); wake(); });
  size.observe(canvas);
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting; last = 0;
    if (!visible) { cancelAnimationFrame(frame); frame = 0; }
    wake();
  }, { rootMargin: "80px" });
  sight.observe(canvas);
  const motion = () => { signature = ""; wake(); };
  still.addEventListener("change", motion);

  measure();
  (async () => {
    try {
      await holo.prepare(options.first);
      if (ended) return;
      ready = true; options.onReady?.(); wake();
      for (const name of options.later ?? []) { await holo.prepare(name); if (ended) return; }
    } catch { if (!ended) options.onFail?.(); }
  })();

  return Object.assign(() => {
    ended = true; cancelAnimationFrame(frame); size.disconnect(); sight.disconnect();
    still.removeEventListener("change", motion);
    host.removeEventListener("pointermove", move); host.removeEventListener("pointerdown", down); host.removeEventListener("pointerleave", leave);
    removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
    canvas.removeEventListener("webglcontextlost", lost);
    holo.dispose();
  }, { has: (name: Machine) => holo.has(name), prepare: (name: Machine) => holo.prepare(name) });
}
export { MACHINES, type Machine };
