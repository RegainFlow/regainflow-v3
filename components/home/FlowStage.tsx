"use client";

import Image from "next/image";
import { Grip, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import AsciiField from "@/components/brand/AsciiField";
import type { Sculpture } from "./sculpture";

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribe(update: () => void) {
  const mq = window.matchMedia(motionQuery);
  mq.addEventListener("change", update);
  return () => mq.removeEventListener("change", update);
}

export default function FlowStage() {
  const reduce = useSyncExternalStore(subscribe, () => matchMedia(motionQuery).matches, () => true);
  const [manual, setManual] = useState<boolean>();
  const [points, setPoints] = useState(false);
  const [failed, setFailed] = useState(false);
  const mount = useRef<HTMLDivElement>(null);
  const model = useRef<Sculpture | null>(null);
  const paused = manual ?? reduce;

  useEffect(() => {
    const node = mount.current;
    if (!node || !points) return;
    let disposed = false;
    import("./sculpture").then(({ createSculpture }) => {
      if (disposed) return;
      model.current = createSculpture(node);
      node.dataset.ready = "true";
    }).catch(() => {
      if (!disposed) {
        setFailed(true);
        setPoints(false);
      }
    });
    return () => {
      disposed = true;
      model.current?.dispose();
      model.current = null;
      delete node.dataset.ready;
    };
  }, [points]);

  return (
    <div className="flow-scene" data-paused={paused}>
      <AsciiField className="rf-ascii-field flow-wave" animate={!paused} />
      <div
        ref={mount}
        aria-hidden
        className="flow-art"
        data-paused={paused}
        onPointerMove={(event) => {
          if (paused || points || event.pointerType === "touch") return;
          const box = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty("--light", 100 * (event.clientX - box.left) / box.width + "%");
        }}
        onPointerLeave={event => event.currentTarget.style.removeProperty("--light")}
      >
        <div className="flow-glass">
          <Image src="/flow/glass.webp" alt="" width={1254} height={1254} preload unoptimized draggable={false} />
        </div>
      </div>
      <div className="flow-tools">
        {points && <small>Drag to rotate or use the arrow keys</small>}
        {failed && <small role="status">Particle view unavailable</small>}
        <div role="group" aria-label="Sculpture style">
          <button type="button" aria-pressed={!points} onClick={() => setPoints(false)}>
            <i aria-hidden />Glass
          </button>
          <button type="button" aria-pressed={points} disabled={failed}
            onClick={() => setPoints(true)}
            onKeyDown={event => {
              if (points && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
                event.preventDefault();
                model.current?.turn(event.key === "ArrowLeft" ? -0.24 : 0.24);
              }
            }}>
            <Grip aria-hidden size={17} />Particles
          </button>
        </div>
        <button type="button" aria-label={paused ? "Play motion" : "Pause motion"} onClick={() => setManual(!paused)}>
          {paused ? <Play fill="currentColor" size={15} /> : <Pause fill="currentColor" size={15} />}
        </button>
      </div>
    </div>
  );
}
