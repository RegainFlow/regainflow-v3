"use client";

import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { LAYERS, type Layer } from "@/lib/content/layers";
import Viewer from "./industry/Viewer";

const objects = ["optics","archive","routing","platform"] as const;
const captions = ["Read the source","Connect the records","Route the decision","Keep it running"];

// The visible visual and the explanatory text always refer to the same layer.
// Each sector supplies the first sentence. The engineering vocabulary is shared.
export default function LayerSystem({layers=LAYERS}:{
  layers?: (Layer & {detail?:string})[];
}) {
  const [active,pick]=useState(0);
  const prefix=useId();
  return (
    <div className="rf-system">
      <div className="rf-system-stage">
        <Viewer key={active} kind={objects[active]} label={captions[active]}/>
        <p><span>{layers[active].index}</span> {captions[active]}</p>
      </div>
      <div>
        {layers.map((layer,i)=>{
          const current=i===active;
          return (
            <section key={layer.index} data-selected={current} className="rf-level">
              <h3>
                <button type="button" aria-expanded={current} aria-disabled={current}
                  aria-controls={prefix+i} onClick={()=>pick(i)}>
                  <span>{layer.index}</span>{layer.name}
                  {current?<Minus size={22} aria-hidden/>:<Plus size={22} aria-hidden/>}
                </button>
              </h3>
              <div id={prefix+i} hidden={!current}>
                <p>{layer.detail??layer.enables}</p>
                <ul>{layer.mechanisms.map(name=><li key={name}>{name}</li>)}</ul>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
