import * as T from "three";

type Point = [number, number, number];
const path = (points: Point[], closed = false) =>
  new T.CatmullRomCurve3(points.map(([x,y,z]) => new T.Vector3(x - 200, 200 - y, z)), closed);

// One continuous optical cable. The front return crosses over the lower turn.
// All three runs share the same material, vertex order and curved cross section.
const loop = () => path([
  [65,307,55],[105,279,72],[206,249,83],[281,222,64],[314,156,32],
  [325,88,8],[302,58,0],[249,87,12],[166,141,25],[118,195,6],
  [119,257,-38],[170,297,-53],[245,256,-49],[300,185,-37],
  [254,126,-38],[160,104,-41],[110,114,-15],[96,166,5],
  [118,218,25],[177,268,8],[162,313,-9],[95,338,8],[67,331,32],
],true);

const strokes = () => [
  // Stem and bowl, a folded leg, then the sloping top stroke of the F.
  path([[66,298,3],[66,203,2],[66,102,5],[68,79,6],[87,73,6],[138,73,8],
    [177,80,10],[201,106,10],[202,144,8],[178,174,4],[142,182,0],[78,182,-3]]),
  path([[71,166,-4],[135,227,8],[181,285,15],[214,323,8],[233,328,6],
    [238,306,4],[238,253,2],[243,221,3],[263,211,6],[308,211,7]]),
  path([[201,111,-7],[248,111,-1],[296,111,6],[342,111,9]]),
];

const tau = Math.PI*2;

// The same fibers travel from the knot to the mark. Each carries its own
// normal, flight time, arcing path and highlights throughout the transition.
function loom(compact:boolean) {
  const source=loop(), marks=strokes();
  const lengths=marks.map(curve=>curve.getLength());
  const total=lengths.reduce((sum,n)=>sum+n,0);
  const count=compact?42:62;
  const steps=compact?300:484;
  const initial=source.computeFrenetFrames(steps,true);
  const from:number[]=[], to:number[]=[], normal:number[]=[], finish:number[]=[];
  const coords:number[]=[], indices:number[]=[];
  let offset=0;
  marks.forEach((mark,run)=>{
    const size=run===2?steps-offset:Math.round(steps*lengths[run]/total);
    for(let i=0;i<=size;i++) {
      const u=(offset+i)/steps, v=i/size;
      const p=source.getPointAt(u), q=mark.getPointAt(v);
      const n=initial.normals[offset+i], b=initial.binormals[offset+i];
      const tangent=mark.getTangentAt(v);
      const edge=new T.Vector3(-tangent.y,tangent.x,0).normalize();
      const face=new T.Vector3().crossVectors(tangent,edge);
      const radius=35.8+3*Math.sin(tau*3*u+.5)+1.7*Math.sin(tau*5*u);
      for(let j=0;j<count;j++) {
        for(let side=0;side<2;side++) {
          const theta=tau*(j+side)/count;
          const a=theta+tau*u*1+.5*Math.sin(tau*u*3);
          const h=n.clone().multiplyScalar(Math.cos(a)).addScaledVector(b,Math.sin(a));
          const angle=theta+.54*Math.sin(v*3.7+run);
          const g=edge.clone().multiplyScalar(Math.cos(angle)).addScaledVector(face,Math.sin(angle));
          const rest=p.clone().addScaledVector(h,radius);
          const end=q.clone().addScaledVector(g,run===2?24:25);
          // Preserve the angled cuts on the F. Recede the inner tips into
          // the adjacent run to join the stem and leg without square seams.
          if (run>0) end.x+=.5*g.y*25*Math.pow(v,5);
          from.push(rest.x,rest.y,rest.z);
          to.push(end.x,end.y,end.z);
          normal.push(h.x,h.y,h.z);finish.push(g.x,g.y,g.z);
          coords.push(u,j,side);
        }
        if(i){
          const c=from.length/3-2,d=c-count*2;
          indices.push(d,c,d+1,d+1,c,c+1);
        }
      }
    }
    offset+=size;
  });
  const geo=new T.BufferGeometry();
  for(const [key,data] of Object.entries({position:from,normal,arrive:to,direction:finish,fiber:coords}))
    geo.setAttribute(key,new T.Float32BufferAttribute(data,3));
  geo.setIndex(indices);
  return geo;
}

const vertex=`
  uniform float phase, clock;
  attribute vec3 arrive, direction, fiber;
  varying vec3 guide, coord, point;
  varying float scatter;
  void main(){
    float u=fiber.x, id=fiber.y;
    float seed=fract(sin(id*12.34)*451.91);
    float t=smoothstep(0.,1.,clamp(phase*1.80-.20*seed-.60*u,0.,1.));
    float wave=sin(t*3.14159265);
    vec3 axis=mix(normal,direction,t);
    vec3 pos=mix(position,arrive,t);
    float swirl=6.28318*(u*2.+seed)+t*2.3;
    pos+=wave*(axis*(8.+seed*31.)+vec3(sin(swirl)*8.+36.*cos(u*6.28),cos(swirl)*10.+36.*sin(u*6.28),sin(swirl+seed)*34.));
    float spin=wave*(.28*(seed-.5)+.19*sin(6.28*u));
    pos.xy=mat2(cos(spin),-sin(spin),sin(spin),cos(spin))*pos.xy;
    pos.xy*=1.-.095*wave;
    pos.z+=3.6*sin(clock*.74+6.28*u);
    guide=normalMatrix*axis;
    coord=fiber;
    point=(modelViewMatrix*vec4(pos,1.)).xyz;
    scatter=wave;
    gl_Position=projectionMatrix*vec4(point,1.);
  }`;

const fragment=`
  varying vec3 guide, coord, point;
  varying float scatter;
  uniform float clock;
  float line(float x,float width){float f=x/width; return exp(-f*f);}
  void main(){
    float id=coord.y;
    float at=coord.x*6.283185;
    float w=coord.z-.5;
    float split=smoothstep(.08,.91,scatter);
    float cut=abs(fract(coord.x*97.+id*.342+sin(id))-.5);
    // The strands separate into short faceted lengths in flight.
    if(abs(w)>.5-.14*split || cut>.5-.115*split) discard;
    vec3 n=normalize(guide);
    if(n.z<0.) n=-n;
    float facet=w*2.;

    vec3 v=normalize(n+vec3(n.y,-n.x,0.)*(.09*facet+.16*facet*facet*facet));
    float rim=1.-abs(n.z);
    float shade=.48+.38*sin(at*4.+.6+clock*.42)+.13*sin(id*.47);
    float s=v.x*.56+v.y*.78+v.z*.43;
    float d=s+.25*sin(4.*at+.45*clock)+.08*sin(at*9.-clock*.35);
    float strip=.76*line(d-.59,.055)+.9*line(d+.51,.048)+.3*line(d-.27,.035);
    float reflectBlue=line(d-.56,.24)+.85*line(d+.41,.34);
    float bank=line(v.x-.33*v.y-.47+.18*sin(at*3.+clock*.5),.16);
    float vein=line(w-.32,.105)+.46*line(w+.40,.08);
    float caustic=pow(max(0.,rim),2.);
    vec3 col=vec3(.004,.007,.062)+vec3(.002,.014,.52)*shade;
    col+=vec3(.012,.077,.43)*reflectBlue+vec3(.006,.34,.69)*bank;
    col+=vec3(.1,.18,.36)*vein+vec3(.065,.19,.63)*caustic;
    col+=vec3(.92,.96,1.)*(strip*(.65+.8*vein)+1.25*pow(caustic,1.24)+bank*vein*.85);
    col+=vec3(.72,.78,.89)*(line(d-.64,.022)+line(d+.45,.024)+.61*line(d+.57,.12)*vein);
    col*=.57+.43*smoothstep(-105.,56.,point.z+680.);
    col+=vec3(.37,.68,1.)*split*line(cut-.375,.035);
    gl_FragColor=vec4(col,1.);
  }`;

export function glassRenderer(canvas:HTMLCanvasElement) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  const camera=new T.OrthographicCamera(-200,200,200,-200,.1,1200);
  camera.position.z=680;
  const scene=new T.Scene();
  const uniforms={phase:{value:0},clock:{value:0}};
  const material=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide});
  const geo=loom(canvas.clientWidth<520);
  const cable=new T.Mesh(geo,material);
  cable.frustumCulled=false;
  scene.add(cable);
  return {
    draw(phase:number,time:number){
      const size=Math.min(1500,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)));
      if(size&&size!==canvas.width)renderer.setSize(size,size,false);
      uniforms.phase.value=phase;
      uniforms.clock.value=time;
      cable.rotation.set(.052*Math.sin(.63*time),.095*Math.sin(.5*time),.027*Math.sin(.39*time));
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
      view.draw(phase,clock);
      canvas.style.opacity="1";
      poster.style.opacity="0";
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
      phase=T.MathUtils.clamp(phase+(show?dt:-dt)/2.15,0,1);
      paint();
    }
    frame=requestAnimationFrame(animate);
  }
  function sync(){
    cancelAnimationFrame(frame);
    previous=0;
    if(!visible||document.hidden||lost)return;
    if(!view && window.WebGL2RenderingContext){
      try { view=glassRenderer(canvas); } catch { lost=true; }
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
