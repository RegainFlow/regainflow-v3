"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ObjectKind } from "./models";
import type { animateStage } from "./stage";

/** A poster occupies the stage until the first rendered frame. Hidden mobile
 * and desktop duplicates never allocate a WebGL context. */
export default function Viewer({kind,label,priority=false}:{
  kind:ObjectKind; label:string; priority?:boolean;
}) {
  const ref=useRef<HTMLCanvasElement>(null);
  const model=useRef<ReturnType<typeof animateStage>|null>(null);
  const drag=useRef<{x:number;y:number;id:number}|null>(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const canvas=ref.current;
    if(!canvas||!window.WebGL2RenderingContext)return;
    let ended=false, loading=false, inside=false;
    const release=()=>{
      model.current?.dispose();
      model.current=null;
      if(!ended)setReady(false);
    };
    const start=async()=>{
      if(loading||model.current)return;
      loading=true;
      try{
        const {animateStage}=await import("./stage");
        if(ended||!inside||!canvas.clientWidth)return;
        model.current=animateStage(canvas,kind);
        setReady(true);
      }catch{release();}
      finally{loading=false;}
    };
    const bounds=new IntersectionObserver(([entry])=>{
      inside=entry.isIntersecting;
      if(inside)void start();
      else release();
    },{rootMargin:"220px"});
    // The two service layouts trade places at the mobile breakpoint.
    const size = new ResizeObserver(() => {
      if (inside && canvas.clientWidth) void start();
      else if (!canvas.clientWidth && model.current) release();
    });
    size.observe(canvas);
    bounds.observe(canvas);
    canvas.addEventListener("webglcontextlost",release);
    return ()=>{
      ended=true;
      bounds.disconnect();
      size.disconnect();
      canvas.removeEventListener("webglcontextlost",release);
      release();
    };
  },[kind]);
  return (
    <figure className="rf-view" data-ready={ready}>
      <div className="rf-stage">
        <Image src={`/flow/${kind}.webp`} alt={ready?"":label} width={1200} height={840} unoptimized preload={priority} draggable={false}/>
        <canvas ref={ref} role="img" aria-label={`${label}. Drag or use arrow keys to rotate. Home resets the view.`}
          aria-hidden={!ready} tabIndex={ready?0:-1}
          onKeyDown={event=>{
            const directions:Record<string,[number,number]>={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.16],ArrowDown:[0,.16]};
            if(event.key==="Home"){event.preventDefault();model.current?.reset();}
            else if(Object.hasOwn(directions,event.key)){
              event.preventDefault();
              model.current?.turn(...directions[event.key]);
            }
          }}
          onDoubleClick={()=>model.current?.reset()}
          onPointerDown={e=>{
            if(!e.isPrimary||e.button!==0)return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current={x:e.clientX,y:e.clientY,id:e.pointerId};
          }}
          onLostPointerCapture={()=>{drag.current=null;}}
          onPointerMove={e=>{
            const p=drag.current;
            if(!p||p.id!==e.pointerId)return;
            model.current?.turn((e.clientX-p.x)*.009,(e.clientY-p.y)*.007);
            p.x=e.clientX; p.y=e.clientY;
          }}/>
      </div>
      <figcaption className="sr-only">{label}</figcaption>
    </figure>
  );
}
