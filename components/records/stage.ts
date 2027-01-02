import { createHolo, looks, MACHINES, PAGES, PARTS, registerGrid, DIST, FOCAL, type Frame, type Holo, type Machine } from "./holo";
import { RECORDS } from "./labels";
import { LOTS } from "./lots";

export interface Scene {
  kind: Machine; form: number; explode: number; feed: number; gather: number; verdict: number;
  /** Centre of the machine in -1…1 screen units, its scale, and how far it is turned from its usual pose. */
  shift: [number, number]; zoom: number; yaw?: number; pitch?: number;
  /** 1 keeps the pages out of the lower left, where a headline stands. */
  quiet?: number;
  /** Wind running through the engine, 0 to 1. */
  flood?: number;
}
export interface StageOptions {
  /** Where the story is. Called once a frame, so it may read layout. */
  scene: (now: number, view: { aspect: number; calm: boolean; height: number; has: (kind: Machine) => boolean }) => Scene;
  /** The part of the screen the lot register may use: left, bottom, right, top in -1…1 units. */
  register?: (aspect: number, height: number) => [number, number, number, number];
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
  const pointer = { x: 0, y: 0, inside: false, idle: 9 };
  /** Seconds a record stream takes, and the pause before the tour moves to the next part. */
  const STREAM = 3, REST = .9;
  const lit = new Array<number>(PARTS).fill(0), sent = new Array<number>(PARTS).fill(0);
  /** What is under the pointer, what was clicked, and where the unattended tour is. */
  let seen = -1, since = 0, over = -1, pinned = -1, tour = -1, wait = 0, asked = 0, tapping = false, focus = 0;
  /** What the label is on. It fades out before it moves to another part. */
  let named = -1, anchor = -1, shut = 0, side = "right", rise = "up", lot = -1, pinnedLot = -1;
  let turn = 0, tilt = 0, push = 0, time = 0, pace = 1, last = 0, started = 0, frame = 0, shown = "";
  let visible = false, ready = false, ended = false, quality = 1, slow = 0, width = 0, height = 0, signature = "", machine: Machine | null = null;
  let press: { x: number; y: number; id: number; drag: boolean } | null = null, cell: [number, number, number, number] = [.2, .2, 0, 0], notes: { node: HTMLElement; sample: number; part: number }[] = [];
  const TILT = .3, host = canvas.parentElement!;

  const measure = () => {
    width = canvas.clientWidth; height = canvas.clientHeight;
    if (!width || !height) return;
    // Sharp on any screen, within a pixel budget so a very large window stays fluid.
    holo.resize(width, height, Math.min(devicePixelRatio, 2, Math.sqrt(4.6e6 / (width * height))) * quality, quality === 1);
    const aspect = holo.aspect(), [x0, y0, x1, y1] = options.register?.(aspect, height) ?? [-.9, -.8, .9, .4], grid = registerGrid(aspect);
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

  const nearest = (f: Frame, part: number) => {
    const aspect = holo.aspect();
    return holo.find(f, p => p.z * .05 - Math.hypot((p.x - pointer.x) * aspect, p.y - pointer.y), part)?.sample ?? -1;
  };

  /** Reads the pointer. A part has to hold still under it for a moment, so passing over bolts doesn't flicker. */
  function point(f: Frame, now: number, whole: boolean) {
    const found = holo.answer();
    if (found !== undefined && whole) {
      if (tapping) { tapping = false; pinned = found === pinned ? -1 : found; anchor = -1; named = -1; }
      else if (found !== seen) { seen = found; since = now; }
    }
    if (f.gather > .98) {
      over = -1; pinned = -1; tapping = false; lot = pinnedLot;
      if (pointer.inside) lot = nearestLot();
      return;
    }
    lot = pinnedLot = -1;
    if (!whole) { seen = over = pinned = -1; tapping = false; return; }
    if (press?.drag) return;
    if (!pointer.inside) { seen = over = -1; }
    else if (seen !== over && now - since > (seen < 0 ? 260 : 70)) over = seen;
    if ((pointer.inside || tapping) && now - asked > (pointer.idle < .2 ? 45 : 160) && holo.ask(f, pointer.x, pointer.y)) asked = now;
  }
  const nearestLot = () => {
    const reach = cell[0] * FOCAL / DIST * .75; let near = reach, found = -1;
    for (let i = 0; i < PAGES; i++) { const p = lotAt(i), d = Math.hypot((p.x - pointer.x) * holo.aspect(), p.y - pointer.y); if (d < near) { near = d; found = i; } }
    return found;
  };

  function tick(now: number) {
    frame = 0;
    const gap = Math.min(50, now - last || 16) / 1000, calm = still.matches, soon = (rate: number) => calm ? 1 : 1 - Math.exp(-gap * rate);
    started ||= now;
    if (last && now - last > 40 && now - started > 2500) slow++; else slow = Math.max(0, slow - 1);
    // A slow machine gets fewer pixels before it gets fewer frames.
    if (slow > 30 && quality > .5) { quality = quality === 1 ? .75 : .5; slow = 0; measure(); }
    last = now; pointer.idle += gap;
    const chosen = over >= 0 ? over : pinned;
    // The machine all but stops while someone is reading a part, so the part stays where it was pointed at.
    pace += ((chosen >= 0 ? .06 : 1) - pace) * soon(6);
    if (!calm) time += gap * pace;
    if (!press?.drag) { turn += push * gap * 60; push *= Math.exp(-gap * 5); }
    const s = options.scene(now, { aspect: holo.aspect(), calm, height, has: kind => holo.has(kind) }), look = looks[s.kind], parts = holo.parts(s.kind);
    if (s.kind !== machine) {
      machine = s.kind; seen = over = pinned = tour = named = -1; wait = .5; lit.fill(0); sent.fill(0); notes = [];
      const apart: Frame = { ...blank, ...s, yaw: look.yaw, pitch: look.pitch, explode: 1 };
      for (const node of options.notes ?? []) {
        const low = node.dataset.side === "below", found = holo.find(apart, p => (low ? -p.y : p.y) + p.z * .05, parts.indexOf(node.dataset.part!));
        if (found) notes.push({ node, sample: found.sample, part: found.part });
      }
    }
    const f: Frame = {
      ...blank, ...s, time, calm, cell, tilt: TILT, lit, sent,
      yaw: (s.yaw ?? look.yaw) + turn + (calm ? 0 : Math.sin(time * .22) * .16), pitch: (s.pitch ?? look.pitch) + tilt,
      pages: width < 760 ? 180 : PAGES,
    };
    if (!pointer.inside || calm) breeze[0] = breeze[1] = 9;
    else if (breeze[0] > 2) [breeze[0], breeze[1]] = [pointer.x, pointer.y];
    else { breeze[0] += (pointer.x - breeze[0]) * soon(9); breeze[1] += (pointer.y - breeze[1]) * soon(9); }
    f.point = breeze;
    const whole = f.form >= 1 && f.gather < .02;
    point(f, now, whole);

    // Left alone, the machine takes its records one part at a time. Pointing at a part sends for its records instead.
    const target = over >= 0 ? over : pinned, labelled = notes.length > 0 && f.explode > .5;
    if (calm) sent.forEach((_, q) => { sent[q] = q === 2 ? .5 : 0; });
    else {
      if (target >= 0) { tour = -1; wait = 1.2; if (!sent[target]) sent[target] = .001; }
      else if (whole && !press?.drag && (!pointer.inside || pointer.idle > 1.5)) {
        if (tour < 0 || !sent[tour]) {
          wait -= gap;
          if (wait <= 0) {
            const from = labelled ? notes.map(note => note.part) : parts.map((_, q) => q), at = from.indexOf(tour < 0 ? step : tour);
            tour = step = from[(at + 1) % from.length]; sent[tour] = .001; wait = REST;
          }
        }
      }
      for (let q = 0; q < parts.length; q++) if (sent[q]) { sent[q] += gap * 2 / STREAM / (tour === q ? 1.5 : 1); if (sent[q] >= 2) sent[q] = 0; }
    }
    const rise01 = (v: number, a: number, b: number) => ease(Math.max(0, Math.min(1, (v - a) / (b - a))));
    for (let q = 0; q < parts.length; q++) {
      const arriving = calm ? 0 : rise01(sent[q], .4, .9) * (1 - rise01(sent[q], 1.5, 2)) * .8;
      lit[q] += ((whole ? Math.max(q === target ? 1 : 0, arriving) : 0) - lit[q]) * soon(11);
    }
    focus += ((target >= 0 ? 1 : 0) - focus) * soon(8);
    Object.assign(f, { focus, lot, lotAmount: lot >= 0 ? 1 : 0 });
    host.dataset.over = String(over >= 0 || lot >= 0);

    if (options.label) {
      const want = !whole ? -1 : target >= 0 ? target : !calm && !labelled && tour >= 0 && sent[tour] > .5 && sent[tour] < 1.9 ? tour : -1;
      if (lot >= 0) {
        write(`lot${lot}`, "Lot", LOTS[lot].id, LOTS[lot].note); named = -1;
        const at = place(options.label, lotAt(lot)); settle(at); shut = now;
      } else if (want >= 0) {
        // Fade out, move, fade in. It never slides across the machine.
        if (want !== named && (calm || now - shut > 120)) {
          const [x0, y0, x1, y1] = options.clear(holo.aspect());
          anchor = target >= 0 ? nearest(f, want) : holo.find(f, p => p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1 ? p.z - 50 : p.z + p.y * 1.4, want)?.sample ?? -1;
          named = want;
          const name = parts[want], [title, body] = RECORDS[s.kind][name] ?? ["No record found", "Listed as unverified."]; write(s.kind + name, name, title, body);
          const p = anchor >= 0 && holo.project(f, anchor); if (p) settle(place(options.label, p));
        }
      }
      const open = lot >= 0 || (want >= 0 && want === named);
      if (lot < 0 && named >= 0 && anchor >= 0) { const p = holo.project(f, anchor); if (p) slide(place(options.label, p).x); }
      if (open) shut = now; else if (now - shut > 400) named = -1;
      options.label.dataset.open = String(open);
    }
    const apart = ease(Math.max(0, Math.min(1, (s.explode - .72) / .26))) * (1 - Math.min(1, s.gather * 9)) * (1 - focus * .85);
    for (const { node, sample } of notes) { node.style.opacity = apart.toFixed(3); if (apart > 0) { const p = holo.project(f, sample); if (p) place(node, p); } }

    // With motion off, redraw only when something the visitor did changed the view.
    const now_ = calm ? JSON.stringify([s, f.yaw, f.pitch, lit, lot]) : "";
    if (!calm || now_ !== signature) { holo.draw(f); signature = now_; }
    wake();
  }
  /** The pointer as the wind feels it: it trails the real one and lets go when the pointer leaves. */
  const breeze: [number, number] = [9, 9];
  let step = -1;
  /** Which way the label opens. Decided when it opens, so it doesn't flip while being read. */
  function settle({ x, y }: { x: number; y: number }) {
    side = x > (width < 900 ? width * .56 : width - 360) ? "left" : "right"; rise = y < 215 ? "down" : "up";
    options.label!.dataset.side = side; options.label!.dataset.rise = rise; slide(x);
  }
  /** Keeps the whole label on screen on a narrow one. */
  function slide(x: number) {
    const small = width < 900, box = small ? 236 : 338, edge = 12;
    const out = side === "left" ? Math.max(0, box + edge - x) : -Math.max(0, x + box + edge - width);
    options.label!.style.setProperty("--slip", `${out.toFixed(0)}px`);
  }
  const blank: Frame = { kind: options.first, time: 0, yaw: 0, pitch: 0, shift: [0, 0], zoom: 1, form: 1, explode: 0, feed: 1, gather: 0, verdict: 0, cell, tilt: TILT, lit, sent, focus: 0, lot: -1, lotAmount: 0, pages: PAGES, quiet: 0, calm: false, flood: 0, point: [9, 9] };

  const spot = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect(), across = (event.clientX - box.left) / box.width, down = (event.clientY - box.top) / box.height;
    pointer.x = across * 2 - 1; pointer.y = 1 - down * 2; pointer.idle = 0;
    return across > 0 && across < 1 && down > 0 && down < 1;
  };
  const move = (event: PointerEvent) => {
    if (press && press.id !== event.pointerId) return;
    const within = spot(event);
    // Fingers tap; only a mouse or pen can hover.
    pointer.inside = within && event.pointerType !== "touch" && !(event.target as Element).closest?.("a, button, input");
    if (press) {
      const dx = event.clientX - press.x, dy = event.clientY - press.y;
      if (!press.drag && Math.hypot(dx, dy) > 6) { press.drag = true; host.dataset.dragging = "true"; try { host.setPointerCapture(press.id); } catch { /* the pointer has gone */ } }
      if (press.drag) {
        push = dx * .0042; turn += push;
        if (event.pointerType === "mouse") tilt = Math.max(-.35, Math.min(.6, tilt + dy * .003));
        press.x = event.clientX; press.y = event.clientY;
      }
    }
    wake();
  };
  const down = (event: PointerEvent) => {
    if (press || event.button || (event.target as Element).closest("a, button, input")) return;
    spot(event); push = 0; press = { x: event.clientX, y: event.clientY, id: event.pointerId, drag: false }; wake();
  };
  const up = (event: PointerEvent) => {
    if (!press || press.id !== event.pointerId) return;
    const click = !press.drag && event.type === "pointerup" && spot(event);
    if (pointer.idle > .08) push = 0;
    press = null; host.dataset.dragging = "false";
    // A click or tap keeps a part's record open until the next one.
    if (click) { const hit = nearestLot(); pinnedLot = hit === pinnedLot ? -1 : hit; tapping = true; asked = 0; if (event.pointerType !== "touch" && over >= 0) { pinned = pinned === over ? -1 : over; tapping = false; } }
    wake();
  };
  const leave = () => { pointer.inside = false; wake(); };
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
