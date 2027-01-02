"use client";

import { useEffect, useRef, useState } from "react";

import Icon, { type IconName } from "@/components/Icon";

export interface Chapter { id: string; name: string; icon: IconName }
interface Stop { y: number; chapter: number }

/** Time for a page of scrolling, and for one step of the engine walkthrough. */
const PAGE = 950, STEP = 1500, SWIPE = 820;
/** The walkthrough's last resting point, by chapter. */
const LAST_STEP = 3;
const ease = (t: number) => .5 - .5 * Math.cos(Math.PI * t ** .82);

/**
 * One scroll gesture glides to the next resting point, and the bar along the
 * bottom shows every section and jumps to it. On a touchscreen one swipe moves the
 * walkthrough one step, and the rest of the page scrolls natively. With reduced
 * motion only the bar is active, and it jumps.
 */
export default function GuidedScroll({ chapters }: { chapters: Chapter[] }) {
  const bar = useRef<HTMLElement>(null), travel = useRef<(chapter: number) => void>(() => {});
  const [active, show] = useState(0);

  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)"), links = [...bar.current!.querySelectorAll<HTMLElement>("a")];
    let stops: Stop[] = [], starts: number[] = [], glide = 0, goal = 0, from = 0, began = 0, span = 1, ended = 0;
    let lastWheel = 0, peak = 0, sum = 0, touching = false, painted = 0, tabbed = 0;

    /** Document position, ignoring any transform an entrance is running. */
    const topOf = (node: HTMLElement) => { let y = 0; for (let at: HTMLElement | null = node; at; at = at.offsetParent as HTMLElement | null) y += at.offsetTop; return y; };
    /**
     * Every chapter's top. A chapter taller than the window gets extra stops, and
     * each one starts on a whole paragraph or row, so nothing is left cut in half.
     */
    const measure = () => {
      const head = document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0, view = innerHeight - head - bar.current!.offsetHeight;
      const end = document.documentElement.scrollHeight - innerHeight;
      // Without WebGL the walkthrough is plain text, so its steps are the passages themselves.
      const story = document.querySelector<HTMLElement>(".story"), live = story?.dataset.state === "live", passages = document.querySelectorAll<HTMLElement>(".passage");
      stops = [];
      const walk = (node: HTMLElement, chapter: number) => {
        const top = topOf(node) - head;
        let y = Math.max(0, Math.min(end, top));
        stops.push({ y: Math.round(y), chapter });
        const blocks = [...node.querySelectorAll<HTMLElement>("h1, h2, h3, p, li, dt, dd, figure, fieldset, .drums, form")].filter(block => block.offsetParent && !block.closest(".drum, .part-label"))
          .map(block => { const at = topOf(block) - head; return { top: at, bottom: at + block.offsetHeight }; });
        const last = Math.max(top, ...blocks.map(block => block.bottom)) + 24;
        while (last > y + view + 24 && y < end) {
          const cut = blocks.filter(block => block.bottom > y + view && block.top > y + view * .3);
          const step = cut.length ? Math.min(...cut.map(block => block.top)) - 24 : y + view * .8;
          y = Math.min(step, Math.max(y + view * .2, last - view));
          stops.push({ y: Math.round(Math.min(y, end)), chapter });
        }
        return Math.round(Math.min(end, Math.max(0, top)));
      };
      starts = chapters.map(({ id }, i) => {
        const mark = document.getElementById(id);
        if (!mark) return 0;
        if (!mark.classList.contains("story-stop")) return walk(mark, i);
        if (!live) return passages[i] ? walk(passages[i], i) : 0;
        const y = Math.round(story!.offsetTop - head + story!.offsetHeight / 4 * i);
        stops.push({ y, chapter: i });
        return y;
      });
      const foot = document.querySelector<HTMLElement>(".title-block");
      if (foot) walk(foot, chapters.length - 1);
      stops.push({ y: end, chapter: chapters.length - 1 });
      stops.sort((a, b) => a.y - b.y);
      stops = stops.filter((stop, i) => stop.y === end ? stops.findIndex(other => other.y === end) === i : end - stop.y > 70 && (!i || stop.y - stops[i - 1].y > 24));
      paint();
    };
    const paint = () => {
      painted = 0;
      const y = scrollY + 2, end = document.documentElement.scrollHeight - innerHeight;
      let now = 0; starts.forEach((start, i) => { if (y >= start - innerHeight * .4) now = i; });
      links.forEach((link, i) => {
        const a = starts[i], b = starts[i + 1] ?? end;
        link.style.setProperty("--fill", String(Math.min(1, Math.max(i === 0 ? .04 : 0, (y - a) / Math.max(1, b - a)))));
      });
      show(now);
    };
    const halt = () => { if (glide) { cancelAnimationFrame(glide); glide = 0; ended = performance.now(); } };
    const go = (y: number, time: number) => {
      halt();
      if (calm.matches) { scrollTo({ top: y, behavior: "instant" }); return; }
      from = scrollY; goal = y; span = time; began = performance.now();
      const run = (now: number) => {
        const t = Math.min(1, Math.max(0, now - began) / span);
        scrollTo({ top: from + (goal - from) * ease(t), behavior: "instant" });
        if (t < 1) glide = requestAnimationFrame(run); else { glide = 0; ended = now; }
      };
      glide = requestAnimationFrame(run);
    };
    const inStory = (y: number) => { const last = document.querySelectorAll(".story[data-state=live] .story-stop").length - 1; return last >= 0 && y < (starts[last] ?? 0) + 4; };
    const next = (way: number) => {
      const here = glide ? goal : scrollY, stop = way > 0 ? stops.find(s => s.y > here + 12) : stops.findLast(s => s.y < here - 12);
      if (!stop) return false;
      const story = inStory(stop.y) && inStory(here);
      go(stop.y, story ? STEP : Math.min(1250, PAGE * (.6 + .4 * Math.abs(stop.y - scrollY) / innerHeight)));
      return true;
    };
    travel.current = chapter => go(starts[chapter], Math.min(1900, 800 + Math.abs(starts[chapter] - scrollY) / innerHeight * 260));

    const busy = (target: EventTarget | null) => !(target instanceof Element) || !!document.querySelector("dialog[open]") || !!target.closest("textarea, select, [data-scrolls]");
    const wheel = (event: WheelEvent) => {
      if (calm.matches || event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || busy(event.target)) return;
      const way = Math.sign(event.deltaY), size = Math.abs(event.deltaY) * (event.deltaMode ? 30 : 1), now = performance.now(), gap = now - lastWheel;
      if (!way) return;
      if (!glide && !(way > 0 ? stops.some(s => s.y > scrollY + 12) : scrollY > 1)) return;
      event.preventDefault();
      lastWheel = now;
      // A trackpad keeps sending after the fingers lift, always smaller. Only a fresh push counts.
      if (gap > 160) { peak = 0; sum = 0; }
      const fresh = gap > 160 || size > peak * 1.5 + 6, steady = size >= peak * .8 && now - ended > 260;
      peak = Math.max(peak, size);
      if (glide ? !fresh || (now - began) / span < .6 : !(fresh || steady || sum)) return;
      sum += size;
      if (sum < 8) return;
      sum = 0; next(way);
    };
    const key = (event: KeyboardEvent) => {
      const target = event.target as Element;
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || document.querySelector("dialog[open]")) return;
      const way = event.key === "PageDown" || event.key === "ArrowDown" || (event.key === " " && !event.shiftKey) ? 1 : event.key === "PageUp" || event.key === "ArrowUp" || event.key === " " ? -1 : 0;
      if (!way) { if (glide) halt(); if (event.key === "Tab") tabbed = performance.now(); return; }
      if (target.closest("input, textarea, select, button, a, summary, [contenteditable]")) return;
      if (next(way)) event.preventDefault();
    };
    // After dragging the scrollbar, finish on the nearest stop.
    const rest = () => {
      if (glide || touching || calm.matches || performance.now() - ended < 200 || performance.now() - tabbed < 900) return;
      // By touch the page rests where it is left, except part way through the walkthrough.
      if (matchMedia("(hover: none)").matches && !(inStory(scrollY) && document.querySelector(".story[data-state=live]"))) return;
      const near = stops.reduce((a, b) => Math.abs(b.y - scrollY) < Math.abs(a.y - scrollY) ? b : a);
      if (Math.abs(near.y - scrollY) > 6 && (inStory(scrollY) || Math.abs(near.y - scrollY) < innerHeight * .35)) go(near.y, 700);
    };
    /**
     * The walkthrough on a touchscreen. The page follows the finger, and letting go
     * moves one step in that direction however short the swipe was.
     */
    const story = document.querySelector<HTMLElement>(".story");
    let finger: { x: number; y: number; at: number; time: number; from: number; held: boolean } | null = null;
    const touch = (event: TouchEvent) => {
      touching = true;
      const { clientX: x, clientY: y } = event.touches[0], start = glide ? goal : scrollY, guided = !calm.matches && story?.dataset.state === "live" && story.contains(event.target as Node) && start < starts[LAST_STEP] + 40;
      // A new swipe during a glide counts from where that glide was going.
      finger = event.touches.length === 1 && guided ? { x, y, at: scrollY, time: event.timeStamp, from: start, held: false } : null;
      if (!finger) halt();
    };
    const drag = (event: TouchEvent) => {
      if (!finger) return;
      const dx = event.touches[0].clientX - finger.x, dy = finger.y - event.touches[0].clientY;
      if (event.touches.length > 1 || (!finger.held && Math.abs(dx) > Math.abs(dy) * 1.2 && Math.abs(dx) > 6)) { finger = null; return; }
      if (!finger.held && Math.abs(dy) < 4) return;
      // Above the first step the browser keeps its own pull to refresh.
      if (!finger.held && dy < 0 && finger.from < 8) { finger = null; return; }
      if (event.cancelable) event.preventDefault();
      if (!finger.held) { finger.held = true; halt(); }
      scrollTo({ top: finger.at + dy * .55, behavior: "instant" });
    };
    const lift = (event: TouchEvent) => {
      touching = event.touches.length > 0;
      if (!finger?.held) { finger = null; return; }
      const dy = finger.y - event.changedTouches[0].clientY, { from: origin } = finger;
      finger = null;
      const stop = Math.abs(dy) < 22 ? undefined : dy > 0 ? stops.find(s => s.y > origin + 12) : stops.findLast(s => s.y < origin - 12);
      go(stop?.y ?? origin, stop ? SWIPE : 320);
    };
    const scrolled = () => { painted ||= requestAnimationFrame(paint); };
    addEventListener("wheel", wheel, { passive: false }); addEventListener("keydown", key); addEventListener("scroll", scrolled, { passive: true });
    addEventListener("scrollend", rest); addEventListener("touchstart", touch, { passive: true });
    story?.addEventListener("touchmove", drag, { passive: false }); addEventListener("touchend", lift); addEventListener("touchcancel", lift);
    const size = new ResizeObserver(measure); size.observe(document.body); addEventListener("resize", measure);
    measure();
    return () => {
      halt(); cancelAnimationFrame(painted); size.disconnect(); removeEventListener("resize", measure);
      removeEventListener("wheel", wheel); removeEventListener("keydown", key); removeEventListener("scroll", scrolled);
      removeEventListener("scrollend", rest); removeEventListener("touchstart", touch);
      story?.removeEventListener("touchmove", drag); removeEventListener("touchend", lift); removeEventListener("touchcancel", lift);
    };
  }, [chapters]);

  return (
    <nav className="chapters" aria-label="Sections of this page" ref={bar}>
      {chapters.map(({ id, name, icon }, i) => (
        <a key={id} href={`#${id}`} aria-current={i === active ? "location" : undefined}
          onClick={event => { event.preventDefault(); travel.current(i); }}><Icon name={icon} /><span>{name}</span></a>
      ))}
    </nav>
  );
}
