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
  const [rendered,setRendered]=useState<ObjectKind | null>(null);
  const ready=rendered===kind;

  // Keep the same canvas and environment during model switches. Dispose
  // the whole viewer on unmount or after a sustained absence from view.
  useEffect(() => () => {
    model.current?.dispose();
    model.current=null;
  },[]);

  useEffect(()=>{
    const canvas=ref.current;
    if(!canvas || !window.WebGL2RenderingContext) return;
    let ended=false, loading=false, inside=false, lost=false;
    let idle=0, expiry=0;
    const present=()=>!ended && inside && !document.hidden && !lost &&
      canvas.clientWidth>0 && canvas.clientHeight>0;
    const release=()=>{
      clearTimeout(expiry);
      expiry=0;
      model.current?.dispose();
      model.current=null;
      if(!ended)setRendered(null);
    };
    const readyFrame=()=>{if(!ended)setRendered(kind);};
    const start=async()=>{
      idle=0;
      if(loading || model.current || !present())return;
      loading=true;
      try{
        const {animateStage}=await import("./stage");
        if(!present())return;
        model.current=animateStage(canvas,kind);
        model.current.show(kind,readyFrame);
      }catch{release();}
      finally{loading=false;}
    };
    const cancelStart=()=>{
      if(idle)window.cancelIdleCallback(idle);
      idle=0;
    };
    const sync=()=>{
      if(!present()){
        cancelStart();
        model.current?.hide();
        if(model.current && !expiry)expiry=window.setTimeout(release,5000);
        return;
      }
      clearTimeout(expiry);
      expiry=0;
      if(model.current)model.current.show(kind,readyFrame);
      else if(!loading && !idle){
        if(typeof window.requestIdleCallback==="function")
          idle=window.requestIdleCallback(start,{timeout:450});
        else void start();
      }
    };
    const bounds=new IntersectionObserver(([entry])=>{
      inside=entry.isIntersecting;
      sync();
    });
    const size=new ResizeObserver(sync);
    function onLoss(event:Event){
      event.preventDefault();
      lost=true;
      cancelStart();
      release();
    }
    function onRestore(){lost=false;sync();}
    size.observe(canvas);
    bounds.observe(canvas);
    document.addEventListener("visibilitychange",sync);
    canvas.addEventListener("webglcontextlost",onLoss);
    canvas.addEventListener("webglcontextrestored",onRestore);
    return ()=>{
      ended=true;
      cancelStart();
      clearTimeout(expiry);
      bounds.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange",sync);
      canvas.removeEventListener("webglcontextlost",onLoss);
      canvas.removeEventListener("webglcontextrestored",onRestore);
      model.current?.hide();
      drag.current=null;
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
