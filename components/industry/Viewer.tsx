"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, Maximize2, Minimize2, Pause, Play } from "lucide-react";
import type { animateStage } from "./stage";
import type { ObjectKind } from "./models";

function subscribe(update: () => void) {
  const query=matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change",update);
  return ()=>query.removeEventListener("change",update);
}

export default function Viewer({kind, label}: {kind:ObjectKind; label:string}) {
  const reduced=useSyncExternalStore(subscribe,()=>matchMedia("(prefers-reduced-motion: reduce)").matches,()=>true);
  const [stop,setStop]=useState<boolean>();
  const [expanded,expand]=useState(false);
  const [ready,show]=useState(false);
  const ref=useRef<HTMLCanvasElement>(null);
  const drag=useRef<{x:number;y:number;id:number}|null>(null);
  const controls=useRef<ReturnType<typeof animateStage>|null>(null);
  const paused=stop??reduced;
  useEffect(()=>{
    const canvas=ref.current;
    if(!canvas||!window.WebGL2RenderingContext)return;
    let ended=false;
    const lost=()=>{controls.current?.dispose();controls.current=null;show(false);};
    // This is the page's lead image. Load its renderer on mount. The
    // animator pauses off screen and the poster remains if WebGL fails.
    import("./stage").then(({animateStage})=>{
      if(ended)return;
      controls.current=animateStage(canvas,kind);
      show(true);
    }).catch(()=>{if(!ended) lost();});
    canvas.addEventListener("webglcontextlost",lost);
    return ()=>{
      ended=true;
      canvas.removeEventListener("webglcontextlost",lost);
      controls.current?.dispose();
      controls.current=null;
    };
  },[kind]);
  useEffect(()=>{controls.current?.configure(paused,expanded,reduced);},[ready,paused,expanded,reduced]);
  return (
    <figure className="rf-view" data-ready={ready}>
      <div className="rf-stage">
        <Image src={`/flow/${kind}.webp`} alt={label} width={1200} height={840} unoptimized preload draggable={false}/>
        <canvas ref={ref} aria-hidden="true"
          onPointerDown={e=>{
            if(!e.isPrimary||e.button!==0)return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current={x:e.clientX,y:e.clientY,id:e.pointerId};
          }}
          onLostPointerCapture={()=>{drag.current=null;}}
          onPointerMove={e=>{
            const p=drag.current;
            if(!p||p.id!==e.pointerId)return;
            controls.current?.turn((e.clientX-p.x)*.009,(e.clientY-p.y)*.007);
            p.x=e.clientX; p.y=e.clientY;
          }}/>
      </div>
      <figcaption>{label}</figcaption>
      <div className="rf-view-actions" role="group" aria-label="Model controls" hidden={!ready}>
        <button type="button" aria-label="Rotate left" onClick={()=>controls.current?.turn(-.39,0)}><ArrowLeft size={17}/></button>
        <button type="button" aria-label="Rotate right" onClick={()=>controls.current?.turn(.39,0)}><ArrowRight size={17}/></button>
        <button type="button" aria-pressed={expanded} onClick={()=>expand(!expanded)}>
          {expanded?<Minimize2 size={15}/>:<Maximize2 size={15}/>}{expanded?"Assemble":"Explode"}
        </button>
        <button type="button" aria-label={paused?"Play model":"Pause model"} onClick={()=>setStop(!paused)}>
          {paused?<Play size={15}/>:<Pause size={15}/>}
        </button>
      </div>
    </figure>
  );
}
