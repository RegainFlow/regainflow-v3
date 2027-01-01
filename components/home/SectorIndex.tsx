"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import MachineStage from "@/components/records/MachineStage";
import { RF_EVENTS } from "@/lib/analytics/events";
import { SECTORS } from "@/lib/content/sectors";

/** Every sector, beside a stage that rebuilds its sheets into the one in hand. */
export default function SectorIndex({ surface }: { surface: string }) {
  const [active, show] = useState(0), [touched, touch] = useState(false);
  useEffect(() => {
    if (touched || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const turn = setInterval(() => show(i => (i + 1) % SECTORS.length), 4600);
    return () => clearInterval(turn);
  }, [touched]);
  const pick = (i: number) => { touch(true); show(i); };

  return (
    <div className="sector-index">
      <div className="sector-stage">
        <MachineStage kind={SECTORS[active].machine} later={SECTORS.map(s => s.machine)} />
      </div>
      <ul>
        {SECTORS.map((sector, i) => (
          <li key={sector.slug} data-active={i === active}>
            <Link href={`/industries/${sector.slug}`} onPointerEnter={event => { if (event.pointerType === "mouse") pick(i); }} onFocus={() => pick(i)}
              data-rf-event={RF_EVENTS.industryOpened} data-rf-industry={sector.slug} data-rf-surface={surface}>
              <strong>{sector.name}</strong>
              <span>{sector.question}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
