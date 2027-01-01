import { createCloud, looks, MACHINES, registerGrid, type Cloud, type Frame, type Machine, type SceneName } from "./cloud";
import { LOTS } from "./lots";
import { recordLabel } from "./labels";

export interface Placement { shift: [number, number]; zoom: number; stretch?: number; lot?: [number, number] }
export interface Grid { columns: number; lines: number; aspect: number }
export interface StageOptions {
  /** Where the story is. Called once a frame, so it may read layout. */
  scene: (now: number) => { from: SceneName; to: SceneName; mix: number; verdict: number; drift: number };
  place: (name: SceneName, grid: Grid) => Placement;
  /** Where the tracker looks when nobody is pointing, in normalized units. */
  watch?: [number, number][];
  label: HTMLElement | null;
  rain?: number;
  /** How much of the falling text shows on the left, where the copy sits. */
  quiet?: number;
  first: SceneName[];
  later?: SceneName[];
  onReady?: () => void;
  onFail?: () => void;
}

/** Runs one cloud: frame loop, pointer, drag to turn and the record tracker. */
export function runStage(canvas: HTMLCanvasElement, options: StageOptions) {
  const family = getComputedStyle(canvas).getPropertyValue("--pixel").trim() || "monospace";
  const narrow = canvas.clientWidth < 760;
  const cloud: Cloud | null = createCloud(canvas, narrow ? 5000 : 10000, family);
  if (!cloud) { options.onFail?.(); return () => {}; }
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: 0, y: 0, force: 0, target: 0, moved: false, inside: false, still: 0 };
  const aim = { x: 0, y: 0, spot: 0, until: 0, on: false };
  let yaw = 0, sway = 0, tilt = 0, push = 0, time = 0, last = 0, frame = 0, visible = false, ready = false, ended = false;
  let picked = -1, pickAmount = 0, wantPick = -1, width = 0, height = 0, quality = 1, slow = 0, signature = "", chapter = "";
  let drag: { x: number; y: number; id: number } | null = null, current: Frame | null = null;

  const measure = () => {
    width = canvas.clientWidth; height = canvas.clientHeight;
    if (!width || !height) return;
    // Whole device pixels per typeface pixel, or the glyphs turn to mush.
    const ratio = Math.min(devicePixelRatio, 3) * quality;
    cloud.resize(width, height, ratio, Math.max(1, width < 760 ? Math.floor(ratio * .7) : Math.round(ratio)));
    signature = "";
  };
  const wake = () => { if (visible && ready && !frame && !ended) frame = requestAnimationFrame(tick); };

  function settled(f: Frame) { return f.mix < .02 ? f.from : f.mix > .98 ? f.to : null; }

  function read(f: Frame, held = -1) {
    const name = settled(f), free = !pointer.inside || pointer.still > 2.6;
    if (!name || drag) { wantPick = -1; return; }
    const over = pointer.inside && !aim.on ? cloud!.pick(name, pointer.x, pointer.y, f, f.mix > .98, held) : null;
    const hit = over ?? (free && aim.on ? cloud!.pick(name, aim.x, aim.y, f, f.mix > .98, held) : null);
    wantPick = hit?.index ?? -1;
    if (!hit || !options.label) return;
    const text = hit.lot >= 0 ? { title: `Lot ${LOTS[hit.lot].id}`, body: LOTS[hit.lot].note } : recordLabel(name, hit.index);
    options.label.children[0].textContent = text.title;
    options.label.children[1].textContent = text.body;
    const grid = cloud!.grid();
    const x = (hit.x * .5 + .5) * width * grid.overX, y = (.5 - hit.y * .5) * height * grid.overY;
    options.label.dataset.side = x > width - 330 ? "left" : "right";
    options.label.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }

  /** With nobody pointing, lock on to one record after another. */
  function track(now: number, name: SceneName | null, calm: boolean) {
    const idle = !calm && options.watch && name && looks[name].spin && !drag && (!pointer.inside || pointer.still > 2.6);
    if (!idle) { if (aim.on) { aim.on = false; pointer.moved = true; } aim.until = now + 1600; return; }
    if (now < aim.until) return;
    if (aim.on) { aim.on = false; aim.until = now + 700; pointer.moved = true; return; }
    const spots = options.watch!;
    [aim.x, aim.y] = spots[aim.spot++ % spots.length];
    aim.on = true; aim.until = now + 3600; pointer.moved = true;
  }

  function tick(now: number) {
    frame = 0;
    const step = Math.min(50, now - last || 16) / 1000;
    if (last && now - last > 45) slow++; else slow = Math.max(0, slow - 1);
    // A slow machine keeps the same characters at one device pixel each.
    if (slow > 30 && quality === 1 && devicePixelRatio > 1.5) { quality = 1 / Math.min(devicePixelRatio, 3); measure(); }
    last = now;
    const story = options.scene(now), calm = still.matches;
    if (calm) story.mix = story.mix < .5 ? 0 : 1;
    else { time += step; sway = Math.sin(time * .2) * .3; }
    if (!drag) { yaw += push; push *= .94; }
    pointer.still += step;
    pointer.target = pointer.inside && !calm ? 1 : 0;
    pointer.force += (pointer.target - pointer.force) * .09;
    const grid = cloud!.grid(), A = options.place(story.from, grid), B = options.place(story.to, grid), lots = A.lot ? A : B;
    current = {
      ...story, time, yaw: yaw + sway, tilt, shiftA: A.shift, shiftB: B.shift, zoomA: A.zoom, zoomB: B.zoom, stretch: lots.stretch, lot: lots.lot, calm, rain: options.rain ?? 1, quiet: options.quiet,
      pointer: [pointer.x, pointer.y, pointer.force], picked, pickAmount,
    };
    track(now, settled(current), calm);
    if (pointer.moved || story.from + story.to !== chapter) { read(current); pointer.moved = false; chapter = story.from + story.to; }
    else if (picked >= 0) read(current, picked);
    if (wantPick !== picked) { pickAmount -= calm ? 1 : step * 9; if (pickAmount <= 0) { picked = wantPick; pickAmount = 0; } }
    else if (picked >= 0) pickAmount = Math.min(1, pickAmount + (calm ? 1 : step * 6));
    if (options.label) options.label.dataset.open = String(picked >= 0 && picked === wantPick && pickAmount > .3);
    const eased = pickAmount * pickAmount * (3 - 2 * pickAmount);
    // With motion off, redraw only when something the visitor did changed the view.
    const now_ = calm ? [story.from, story.to, story.mix, story.verdict, story.drift, yaw, tilt, picked, pickAmount].join() : "";
    if (!calm || now_ !== signature) { cloud!.draw({ ...current, picked, pickAmount: eased }); signature = now_; }
    wake();
  }

  const spot = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const grid = cloud.grid(), across = (event.clientX - box.left) / box.width, down = (event.clientY - box.top) / box.height;
    pointer.x = across / grid.overX * 2 - 1;
    pointer.y = 1 - down / grid.overY * 2;
    pointer.inside = across > 0 && across < 1 && down > 0 && down < 1;
    pointer.still = 0;
    pointer.moved = true;
  };
  const host = canvas.parentElement!;
  const move = (event: PointerEvent) => {
    spot(event);
    if (drag && drag.id === event.pointerId) {
      push = (event.clientX - drag.x) * .0045;
      yaw += push;
      if (event.pointerType === "mouse") tilt = Math.max(-.5, Math.min(.6, tilt + (event.clientY - drag.y) * .003));
      drag.x = event.clientX; drag.y = event.clientY;
    }
    wake();
  };
  const down = (event: PointerEvent) => {
    if ((event.target as Element).closest("a, button, input")) return;
    spot(event);
    const name = current && settled(current);
    if (name && looks[name].spin) drag = { x: event.clientX, y: event.clientY, id: event.pointerId };
    host.dataset.dragging = String(!!drag);
    wake();
  };
  const up = (event: PointerEvent) => {
    drag = null; host.dataset.dragging = "false";
    if (event.pointerType !== "mouse" && event.type === "pointercancel") pointer.inside = false;
    pointer.moved = true;
  };
  const leave = () => { pointer.inside = false; pointer.moved = true; };
  // The story text sits above the canvas, so listen on the whole section.
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointerleave", leave);
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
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
      await document.fonts.load(`11px ${family}`).catch(() => {});
      measure();
      for (const name of options.first) await cloud.prepare(name);
      if (ended) return;
      ready = true; options.onReady?.(); wake();
      for (const name of options.later ?? []) { await cloud.prepare(name); if (ended) return; }
    } catch { if (!ended) options.onFail?.(); }
  })();

  return Object.assign(() => {
    ended = true; cancelAnimationFrame(frame); size.disconnect(); sight.disconnect();
    still.removeEventListener("change", motion);
    host.removeEventListener("pointermove", move); host.removeEventListener("pointerdown", down); host.removeEventListener("pointerleave", leave);
    removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
    canvas.removeEventListener("webglcontextlost", lost);
    cloud.dispose();
  }, { has: (name: SceneName) => cloud.has(name), prepare: (name: SceneName) => cloud.prepare(name) });
}

/**
 * Fits the lot register under its heading with every lot on whole characters:
 * `k` across and `r` down for each, counting the gap between them.
 */
export function placeRegister({ columns, lines, aspect }: Grid, wide: number, tall: number, shift: [number, number]): Placement {
  const lots = registerGrid(aspect), look = looks.register;
  const k = Math.max(3, Math.floor(Math.min(wide * columns / lots.columns, tall * lines / lots.rows * 12 / 7 / 1.05)));
  const r = Math.max(2, Math.min(Math.round(k * 7 * 1.1 / 12), Math.floor(tall * lines / lots.rows)));
  const world = lots.cell, unit = 1 / Math.tan(look.fov / 2) / look.dist;
  const zoom = k * 7 / (lines * 12) * 2 / (world * unit), stretch = r * 12 / (k * 7 * 1.18);
  const snap = (at: number, size: number, many: number, each: number) => {
    const first = (at * .5 + .5) * size - (many - 1) / 2 * each - (each - 1) / 2;
    return at + (Math.round(first) - first) * 2 / size;
  };
  return {
    zoom, stretch, shift: [snap(shift[0], columns, lots.columns, k), snap(shift[1], lines, lots.rows, r)],
    lot: [(k - 1) / k * world * .98, (r - 1) / r * world * 1.18 * stretch * .98],
  };
}
export { MACHINES, type Machine, type SceneName };
