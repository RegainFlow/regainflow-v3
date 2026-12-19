"use client";

import { Pause, Play, RotateCcw, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Wordmark from "@/components/brand/Wordmark";

const scenes = [
  ["glass.webp", "RegainFlow", "What happens when the person who knows is out?"],
  ["rotor.svg", "Manufacturing", "Which part did the inspector measure?"],
  ["rotor.svg", "Aerospace", "Keep the measurement with its part number. Test the answer against the inspection report."],
  ["orders.svg", "Public safety", "Six deputies. 98 questions. Each answer cites an order."],
  ["network.svg", "Energy", "Search agency records inside the agency network."],
  ["glass.webp", "RegainFlow", "Bring us the case that took too long."],
];
const seconds = scenes.length * 4;

export default function ProjectReel() {
  const ref = useRef<HTMLDialogElement>(null);
  const [playing, play] = useState(false);
  const [time, seek] = useState(0);
  const chapter = Math.min(scenes.length - 1, Math.floor(time / 4));
  const [image, category, title] = scenes[chapter];
  const ended = time >= seconds;

  useEffect(() => {
    if (!playing || ended) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      seek(t => Math.min(seconds, t + dt));
    }, 80);
    const hide = () => { if (document.hidden) play(false); };
    document.addEventListener("visibilitychange", hide);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [playing, ended]);

  return (
    <>
      <button className="flow-play" type="button" aria-haspopup="dialog" onClick={() => {
        seek(0); play(true); ref.current?.showModal();
      }}>
        <span><Play size={15} fill="currentColor" aria-hidden /></span>Play reel
      </button>
      <dialog className="flow-dialog flow-film" aria-label="RegainFlow project reel" ref={ref}
        onClose={() => play(false)}>
        <Image className="flow-film-image" src={`/flow/${image}`} unoptimized alt="" fill
          style={{ transform: `scale(${1 + (time / 4 - chapter) * 0.13})` }} />
        <Wordmark />
        <button type="button" className="flow-close" aria-label="Close reel" onClick={() => ref.current?.close()}>
          <X size={20} />
        </button>
        <div className="flow-captions" key={chapter}>
          <p>{category}</p><h2>{title}</h2>
        </div>
        <div className="flow-transport">
          <button type="button" aria-label={ended ? "Replay" : playing ? "Pause" : "Play"}
            onClick={() => {
              if (ended) { seek(0); play(true); }
              else play(!playing);
            }}>
            {ended ? <RotateCcw /> : playing ? <Pause /> : <Play />}
          </button>
          <input type="range" aria-label="Reel position" min={0} max={seconds} step="0.1" value={time}
            onChange={e => seek(Number(e.target.value))} />
          <span>0:{String(Math.floor(time)).padStart(2, "0")} / 0:{seconds}</span>
        </div>
      </dialog>
    </>
  );
}
