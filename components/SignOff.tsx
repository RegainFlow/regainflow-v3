"use client";

import { useEffect, useRef, useState } from "react";

import Icon from "@/components/Icon";

/** Four scribbles, one for each person who signs. They say nothing, so they stay out of the accessibility tree. */
const INK = [
  "M6 44C14 18 24 6 29 12c6 8-14 34-10 38 5 4 16-30 24-28 7 2-8 22-1 24 7 1 10-20 18-20 6 0-2 17 5 18 8 1 11-17 18-16 6 1 0 14 7 14 9 0 12-10 24-12 22-3 40 6 84-6",
  "M10 16c18-8 40-6 38 6-2 11-26 14-30 14 14-1 26 10 40 10 12 0 12-18 22-18 8 0-4 18 6 18 11 0 13-26 24-34 6-4 8 4 2 14-6 11-12 18-6 21 9 3 20-16 32-15 10 1 2 13 14 13 14 0 22-6 54-9",
  "M8 50C20 30 30 8 38 9c7 1-4 24-12 40 9-18 20-26 26-23 6 4-7 19 1 21 9 2 14-22 23-21 7 1-3 17 5 19 10 2 16-34 27-36 8-1-4 22-9 35 8-15 18-20 24-16 5 4-3 13 5 14 12 1 30-10 80-4",
  "M12 30c4-16 26-24 32-15 6 10-16 33-28 32-10-2 4-20 22-22 16-2 10 20 20 20 9 0 12-18 20-17 7 1-3 16 6 16 10 0 14-32 24-33 7 0-3 20-8 32 12-20 24-21 26-13 2 7 4 12 14 11 16-2 28-9 60-10",
];

/**
 * The gate at the end of an operation. When the section arrives, the person
 * signs and the next operation is released. It plays once, on its own time,
 * and the finished state is what the server sends.
 */
export default function SignOff({ step, by, releases }: { step: number; by: string; releases: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [state, set] = useState<"done" | "waiting" | "signing">("done");

  useEffect(() => {
    const node = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || node.getBoundingClientRect().bottom < 0) return;
    const sight = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { set("signing"); sight.disconnect(); } else set("waiting");
    }, { rootMargin: "0px 0px -8% 0px" });
    sight.observe(node);
    return () => sight.disconnect();
  }, []);

  return (
    <div className="sign-off" ref={root} data-state={state}>
      <p className="sign-line">
        <svg viewBox="0 0 200 60" fill="none" aria-hidden="true"><path d={INK[step % INK.length]} pathLength={1} /></svg>
        <span className="cell">Signed by</span>{by}
      </p>
      <p className="sign-release"><Icon name="check" />{releases}</p>
    </div>
  );
}
