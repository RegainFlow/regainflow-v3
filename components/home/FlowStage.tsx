"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import AsciiField from "@/components/brand/AsciiField";

export default function FlowStage() {
  const host=useRef<HTMLButtonElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const original=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    let cancelled=false;
    let cleanup:(()=>void)|undefined;
    import("./sculpture").then(({bindGlass})=>{
      if(!cancelled && host.current && canvas.current && original.current)
        cleanup=bindGlass(host.current,canvas.current,original.current);
    }).catch(()=>host.current?.setAttribute("disabled",""));
    return ()=>{cancelled=true;cleanup?.();};
  },[]);
  return (
    <div className="flow-scene">
      <AsciiField className="rf-ascii-field flow-wave" animate={false} />
      <button type="button" ref={host} className="flow-art" aria-label="Transform the glass loop into the RF monogram">
        <span ref={original} className="flow-glass">
          <Image src="/flow/filaments.webp" alt="" width={1254} height={1254} preload unoptimized draggable={false}/>
        </span>
        <canvas ref={canvas} aria-hidden="true" />
      </button>
    </div>
  );
}
