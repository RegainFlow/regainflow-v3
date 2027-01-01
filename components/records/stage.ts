import { createCloud, looks, MACHINES, registerGrid, type Cloud, type Frame, type Machine, type SceneName } from "./cloud";
import { LOTS } from "./lots";
import { recordLabel } from "./labels";

export interface Placement { shift: [number, number]; zoom: number }
export interface StageOptions {
  /** Where the story is. Called once a frame, so it may read layout. */
  scene: (now: number) => { from: SceneName; to: SceneName; mix: number; verdict: number; drift: number };
  place: (name: SceneName, aspect: number, width: number) => Placement;
  label: HTMLElement | null;
  first: SceneName[];
  later?: SceneName[];
  onReady?: () => void;
  onFail?: () => void;
}

/** Runs one cloud: frame loop, pointer, drag to turn and the sheet reader. */
export function runStage(canvas: HTMLCanvasElement, options: StageOptions) {
  const narrow = canvas.clientWidth < 760;
  const cloud: Cloud | null = createCloud(canvas, narrow ? 4800 : 10000);
  if (!cloud) { options.onFail?.(); return () => {}; }
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: 0, y: 0, force: 0, target: 0, moved: false, inside: false };
  let yaw = 0, sway = 0, tilt = 0, push = 0, time = 0, last = 0, frame = 0, visible = false, ready = false, ended = false;
  let picked = -1, pickAmount = 0, wantPick = -1, width = 0, height = 0, quality = 1, slow = 0, signature = "", chapter = "";
  let drag: { x: number; y: number; id: number } | null = null, current: Frame | null = null;

  const measure = () => {
    width = canvas.clientWidth; height = canvas.clientHeight;
    if (!width || !height) return;
    cloud.resize(width, height, Math.min(devicePixelRatio, 2) * quality);
    signature = "";
  };
  const wake = () => { if (visible && ready && !frame && !ended) frame = requestAnimationFrame(tick); };

  function settled(f: Frame) { return f.mix < .02 ? f.from : f.mix > .98 ? f.to : null; }

  function read(f: Frame, held = -1) {
    const name = settled(f);
    if (!name || !pointer.inside || drag) { wantPick = -1; return; }
    const hit = cloud!.pick(name, pointer.x, pointer.y, f, f.mix > .98, held);
    wantPick = hit?.index ?? -1;
    if (!hit || !options.label) return;
    const text = hit.lot >= 0 ? { title: `Lot ${LOTS[hit.lot].id}`, body: LOTS[hit.lot].note } : recordLabel(name, hit.index);
    options.label.children[0].textContent = text.title;
    options.label.children[1].textContent = text.body;
    const x = (hit.x * .5 + .5) * width, y = (.5 - hit.y * .5) * height;
    options.label.dataset.side = x > width - 330 ? "left" : "right";
    options.label.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }

  function tick(now: number) {
    frame = 0;
    const step = Math.min(50, now - last || 16) / 1000;
    if (last && now - last > 45) slow++; else slow = Math.max(0, slow - 1);
    if (slow > 14 && quality > .5) { quality -= .2; slow = 0; measure(); }
    last = now;
    const story = options.scene(now), calm = still.matches;
    if (calm) story.mix = story.mix < .5 ? 0 : 1;
    else { time += step; sway = Math.sin(time * .22) * .32; }
    if (!drag) { yaw += push; push *= .94; }
    pointer.target = pointer.inside && !calm ? 1 : 0;
    pointer.force += (pointer.target - pointer.force) * .09;
    const aspect = width / height, A = options.place(story.from, aspect, width), B = options.place(story.to, aspect, width);
    current = {
      ...story, time, yaw: yaw + sway, tilt, shiftA: A.shift, shiftB: B.shift, zoomA: A.zoom, zoomB: B.zoom,
      pointer: [pointer.x, pointer.y, pointer.force], picked, pickAmount,
    };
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
    pointer.x = (event.clientX - box.left) / box.width * 2 - 1;
    pointer.y = 1 - (event.clientY - box.top) / box.height * 2;
    pointer.inside = Math.abs(pointer.x) < 1 && Math.abs(pointer.y) < 1;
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

/** Fits the lot register under its heading at any screen shape. */
export function registerZoom(aspect: number, wide: number, tall: number) {
  const { columns, rows, cell } = registerGrid(aspect), look = looks.register;
  const unit = 1 / Math.tan(look.fov / 2) / look.dist;
  return Math.min(wide * 2 * aspect / (columns * cell * unit), tall * 2 / (rows * cell * 1.18 * unit));
}
export { MACHINES, type Machine, type SceneName };
