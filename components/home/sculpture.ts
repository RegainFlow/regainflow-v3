import * as T from "three";

// Control points are x, y, depth, half-width and roll.
// Three swept pieces fold together at the bowl of the R. The profile is
// reconstructed around the moving spine so the folds retain their volume.
type Section = [number, number, number, number, number];
const loop: Section[][] = [
  [[62,293,-60,25,.88],[116,186,-7,38,.2],[167,130,17,34,-.69],
    [241,91,20,32,-.54],[299,58,16,34,.08],[340,68,16,40,.7],
    [331,129,35,51,.72],[295,219,60,50,.18],[195,256,71,37,-.4],
    [91,274,60,35,-.05],[55,310,45,31,.42],[53,341,19,29,1.22],[88,352,-22,25,.85]],
  [[49,294,0,23,1.12],[80,346,4,37,.78],[147,339,-23,41,-.11],
    [231,291,-64,39,-.18],[288,213,-70,31,-.33],[285,164,-57,32,-.64],[254,129,-65,29,-.34]],
  [[204,268,18,32,-.67],[109,222,10,38,.51],[83,151,1,39,.9],
    [121,103,-44,40,.39],[203,113,-59,40,-.35],[301,166,-55,33,-.39]],
];
// Each station pairs the two polished edges of the mark, plus the
// depth of its midline and the lift at each edge. This keeps the two
// diagonal cuts and counter of the original RF intact.
type Station=[number,number,number,number,number,number];
const mark: Station[][] = [
  [[31,304,83,304,6,4],[31,235,83,235,7,10],[31,145,83,145,17,-8],
    [31,93,83,115,17,-13],[31,64,84,111,15,-8],[35,60,88,110,13,1],
    [90,60,114,110,10,10],[140,60,139,110,8,3],[197,84,162,119,15,-6],
    [223,141,171,142,24,-14],[199,200,162,165,15,2],[149,223,139,174,11,9],
    [126,223,112,174,9,3],[96,223,71,174,6,0]],
  [[127,174,75,193,-14,5],[163,218,117,246,1,9],[197,260,162,302,16,-6],
    [211,278,190,337,15,-3],[214,280,195,340,11,2],[214,265,236,340,7,6],
    [214,239,262,340,6,0],[216,234,265,337,6,-3],[234,197,265,266,1,-6],
    [239,192,267,243,2,-10],[264,192,275,242,5,-5],[328,192,302,242,12,5]],
  [[187,100,184,149,-30,-6],[215,100,209,149,-18,5],
    [263,100,251,149,0,10],[314,100,295,149,7,0],[367,100,341,149,2,-9]],
];
function target(points:Station[]) {
  const edge=(left:boolean)=>new T.CatmullRomCurve3(points.map(([x1,y1,x2,y2,z,tilt])=>
    left?new T.Vector3(x1-200,200-y1,z+tilt):new T.Vector3(x2-200,200-y2,z-tilt)));
  const left=edge(true),right=edge(false);
  return (t:number)=>{
    const a=left.getPoint(t),b=right.getPoint(t);
    const index=Math.min(points.length-2,Math.floor(t*(points.length-1)));
    const preserveLine=(curve:T.CatmullRomCurve3,v:T.Vector3)=>{
      const from=curve.points[index],to=curve.points[index+1];
      if(from.x===to.x)v.x=from.x;
      if(from.y===to.y)v.y=from.y;
    };
    preserveLine(left,a);
    preserveLine(right,b);
    return [a.clone().lerp(b,.5),a.sub(b).multiplyScalar(.5)];
  };
}

function profile(points: Section[]) {
  const spine = new T.CatmullRomCurve3(points.map(([x,y,z]) => new T.Vector3(x-200,200-y,z)));
  const control = new T.CatmullRomCurve3(points.map(p=>new T.Vector3(p[3],p[4],0)),false,"catmullrom");
  return (t:number) => {
    const u = spine.getUtoTmapping(t,0);
    return [spine.getPoint(u), spine.getTangent(u), control.getPoint(u)];
  };
}

function cast(compact:boolean) {
  const data:Record<string,number[]>={position:[],endPoint:[],startAxis:[],endAxis:[],startShape:[],rail:[]};
  const triangles:number[]=[];
  const around=compact?56:88;
  loop.forEach((path,part)=>{
    const start=profile(path), finish=target(mark[part]);
    const length=(compact?144:224)*(part===0?2:1);
    for(let i=0;i<=length;i++){
      const u=i/length;
      const [a,axis,shape]=start(u), [b,lip]=finish(u);
      for(let j=0;j<=around;j++){
        data.position.push(a.x,a.y,a.z);
        data.endPoint.push(b.x,b.y,b.z);
        data.startAxis.push(axis.x,axis.y,axis.z);
        data.endAxis.push(lip.x,lip.y,lip.z);
        data.startShape.push(shape.x,shape.y,shape.z);
        data.rail.push(u,j/around,part);
        if(i&&j){
          const k=data.position.length/3-1,prev=k-around-1;
          triangles.push(prev-1,k-1,k,k,prev,prev-1);
        }
      }
    }
  });
  const geo=new T.BufferGeometry();
  for(const [key,values] of Object.entries(data))geo.setAttribute(key,new T.Float32BufferAttribute(values,3));
  geo.setIndex(triangles);
  return geo;
}

const vertex=`
  attribute vec3 endPoint, startAxis, endAxis, startShape, rail;
  uniform float phase, clock;
  varying vec3 vPosition, vNormal, vRail;
  const float TAU=6.2831853;
  void main(){
    float t=smoothstep(.105,1.,phase);
    float u=rail.x;
    float part=rail.z;
    float arch=4.*t*(1.-t);
    vec3 p=mix(position,endPoint,t);
    vec3 axis=startAxis;
    vec3 shape=startShape;
    vec3 across=normalize(vec3(-axis.y,axis.x,0.));
    vec3 face=cross(axis,across);
    float a=shape.y+.08*sin(4.*u+part+clock*.43);
    vec3 width=cos(a)*across+sin(a)*face;
    vec3 depth=-sin(a)*across+cos(a)*face;
    float angle=TAU*rail.y;
    float x=cos(angle), y=sin(angle);
    float end=smoothstep(0.,.009,min(u,1.-u));
    float thick=.42;
    vec3 lip=mix(shape.x*width,endAxis,t);
    vec3 crown=mix(depth*shape.x*thick,vec3(0.,0.,12.),t);
    p+=lip*x*(.982+.018*end)+crown*y*(.12+.88*end);
    p.z+=arch*(sin(u*TAU+part)*22.+(1.-part)*19.);
    p.xy+=arch*vec2(9.*sin(TAU*u),13.*cos(3.1*u+part));
    vPosition=(modelViewMatrix*vec4(p,1.)).xyz;
    vNormal=normalMatrix*(normalize(lip)*x*thick+normalize(crown)*y);
    vRail=rail;
    gl_Position=projectionMatrix*vec4(vPosition,1.);
  }
`;

const fragment=`
  uniform float clock;
  varying vec3 vPosition, vNormal, vRail;
  float lobe(float x,float spread){ float d=x/spread; return exp(-d*d); }
  void main(){
    float side=cos(vRail.y*6.2831853);
    float u=vRail.x, part=vRail.z;
    float along=u*(part<.5?15.2:7.1)+part*4.3;
    float travel=clock*.61;
    vec3 n=normalize(vNormal);
    if(n.z<0.) n=-n;
    float fres=pow(1.-n.z,2.1);
    float flute=(side*.5+.5)*21.;
    float cells=fract(flute)-.5;
    float aa=clamp(fwidth(flute),.015,.95);
    float fine=(1.-smoothstep(.025,.085+aa*.45,abs(cells)))*(1.-.8*aa);
    float curve=side+.22*sin(along+travel)+.16*n.y;
    float phaseShift=sin(6.28318*cells)*.032*(1.-aa);
    float flow=along+.67*side+.22*cos(along*1.7)-travel+phaseShift+.27*sin(5.*side+along*.4);
    float soft=lobe(curve-.54,.4)+.67*lobe(curve+.62,.22);
    float bands=lobe(sin(flow),.45);
    float narrow=lobe(sin(flow+.03),.12);
    float key=lobe(curve-.73,.084)+.88*lobe(curve+.8,.07);
    float edge=lobe(1.-abs(side),.066);
    float pearl=.45+.55*cos(2.*along+1.9*side-travel*.62);
    vec3 rgb=vec3(.001,.008,.061)+vec3(.003,.035,.44)*soft;
    rgb+=vec3(.007,.14,.63)*bands*(.37+soft);
    rgb+=vec3(.005,.47,.68)*lobe(sin(flow*1.94+.4*side),.16)*soft;
    rgb+=vec3(.029,.087,.23)*fine;
    rgb*=.65+.35*(.5+.5*sin(cells*6.2831853));
    rgb+=vec3(.32,.47,.93)*(edge*.83+fres+.24*key);
    float bounce=lobe(side+.9*sin(.48*along+.2*travel),.19);
    rgb+=vec3(.89,.94,1.)*(key*pearl+narrow*(.21+soft)*pearl+fine*(soft*.39+bands*.32+key*.32));
    rgb+=vec3(.19,.38,.86)*bounce*bands+vec3(.32,.45,.62)*key*bands;
    rgb+=vec3(.98,.98,1.)*lobe(1.-abs(side),.014)*(.69+.4*sin(along*1.8+travel));
    float caustic=lobe(sin(flow*1.28-.4*side+.09*sin(3.*along)),.08);
    rgb+=vec3(.035,.21,.73)*(caustic+.1*soft);
    rgb+=vec3(.42,.79,1.)*fine*(.18+.58*lobe(sin(flow*.77+side),.3));
    float prism=sin(1.8*(flow-phaseShift)+side-.5*travel);
    rgb+=vec3(.17,.46,.84)*lobe(prism,.135)*soft;
    rgb+=vec3(.95,.97,1.)*lobe(prism,.082)*lobe(sin(curve*3.+along*.36),.26);
    rgb*=.45+.62*smoothstep(-75.,45.,vPosition.z+680.);
    gl_FragColor=vec4(rgb,1.);
  }
`;

export function glassRenderer(canvas:HTMLCanvasElement) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"default"});
  const camera=new T.OrthographicCamera(-200,200,200,-200,.1,1200);
  camera.position.z=680;
  const scene=new T.Scene();
  const uniforms={phase:{value:0},clock:{value:0}};
  const material=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide});
  const geo=cast(canvas.clientWidth<480);
  const cable=new T.Mesh(geo,material);
  cable.frustumCulled=false;
  scene.add(cable);
  return {
    draw(phase:number,time:number){
      const size=Math.min(1560,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)));
      if(size&&size!==canvas.width)renderer.setSize(size,size,false);
      uniforms.phase.value=phase;
      uniforms.clock.value=time;
      const turn=Math.sin(phase*Math.PI);
      cable.rotation.set(.045*Math.sin(.47*time)*phase,(.07+.09*turn)*Math.sin(.57*time)*phase,.035*turn);
      renderer.render(scene,camera);
    },
    dispose(){geo.dispose();material.dispose();renderer.dispose();},
  };
}

export function bindGlass(host:HTMLButtonElement,canvas:HTMLCanvasElement,poster:HTMLElement) {
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let view:ReturnType<typeof glassRenderer>|undefined;
  let visible=false, focus=false, hover=false, lost=false;
  let frame=0, previous=0, clock=0, phase=0, timer=0, manualUntil=0;
  let epoch=0;

  function paint(){
    if(view && !lost){
      // Bring the polished surface up before the spines start folding.
      const blend=T.MathUtils.smoothstep(phase,0,.155);
      if(blend>0)view.draw(phase,clock);
      canvas.style.opacity=String(blend);
      poster.style.opacity=String(1-blend);
      host.removeAttribute("data-fallback");
    } else {
      canvas.style.opacity="0";
      poster.style.opacity=String(1-phase);
      host.toggleAttribute("data-fallback",phase>0);
      host.style.setProperty("--rf-poster",String(phase));
    }
  }
  function animate(now:number) {
    if(!previous || now-previous>=1000/40){
      const dt=previous?Math.min(.09,(now-previous)/1000):.016;
      previous=now;
      clock+=dt;
      const beat=(clock-epoch)%13;
      const show=hover||focus||clock<manualUntil||(beat>=4 && beat<9);
      const next=T.MathUtils.clamp(phase+(show?dt:-dt)/2.15,0,1);
      if(phase || next){
        phase=next;
        paint();
      }
    }
    frame=requestAnimationFrame(animate);
  }
  function sync(){
    cancelAnimationFrame(frame);
    previous=0;
    if(!visible||document.hidden||lost)return;
    if(!view && window.WebGL2RenderingContext){
      try { view=glassRenderer(canvas); } catch { view=undefined; }
    }
    if(reduced.matches)phase=Number(hover||focus||manualUntil>clock);
    paint();
    if(!reduced.matches&&view)frame=requestAnimationFrame(animate);
  }
  function release(){
    if(!hover&&!focus){epoch=clock;manualUntil=0;}
    if(reduced.matches||!view){phase=Number(hover||focus);paint();}
  }
  function over(event:PointerEvent){
    if(event.pointerType!=="mouse")return;
    timer=window.setTimeout(()=>{ hover=true;release(); },160);
  }
  function out(){clearTimeout(timer);hover=false;release();}
  function onFocus(){if(host.matches(":focus-visible")){focus=true;release();}}
  function blur(){focus=false;release();}
  function tap(){
    if(reduced.matches||!view){phase=phase?0:1;paint();return;}
    if(hover||focus)return;
    epoch=clock;
    manualUntil=phase>.9?0:clock+4.8;
  }
  function onLoss(event:Event){
    event.preventDefault();
    cancelAnimationFrame(frame);
    lost=true;
    phase=0;
    paint();
  }
  function onRestore(){lost=false;sync();}
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
  const size=new ResizeObserver(sync);
  size.observe(host);
  observer.observe(host);
  host.addEventListener("pointerenter",over);
  host.addEventListener("pointerleave",out);
  host.addEventListener("focus",onFocus);
  host.addEventListener("blur",blur);
  host.addEventListener("click",tap);
  canvas.addEventListener("webglcontextlost",onLoss);
  canvas.addEventListener("webglcontextrestored",onRestore);
  reduced.addEventListener("change",sync);
  document.addEventListener("visibilitychange",sync);
  return ()=>{
    observer.disconnect();
    size.disconnect();
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    host.removeEventListener("pointerenter",over);
    host.removeEventListener("pointerleave",out);
    host.removeEventListener("focus",onFocus);
    host.removeEventListener("blur",blur);
    host.removeEventListener("click",tap);
    canvas.removeEventListener("webglcontextlost",onLoss);
    canvas.removeEventListener("webglcontextrestored",onRestore);
    reduced.removeEventListener("change",sync);
    document.removeEventListener("visibilitychange",sync);
    view?.dispose();
  };
}
