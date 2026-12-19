import * as T from "three";

// Each ribbon has a closed, lenticular cross section. Its two sets of
// coordinates describe the same sheet of glass in the loop and in the RF.
type Rail = (t:number, side:number) => [number,number];
const rails: Rail[] = [
  (t,s) => [9.25+s*9.25,87.2*(1-t)],
  (t,s) => [38.4*t,9.1+s*9.1],
  (t,s) => {
    const a=Math.PI*(t-.5), r=20.7-s*9.3;
    return [38.4+r*Math.cos(a),29.4+r*Math.sin(a)];
  },
  (t,s) => [38.4-20*t,50.1-s*9.3],
  (t,s) => [25+44.8*t+s*11.6,44+56*t],
  (t,s) => [74.45+s*9.25,100-t*(35+(s+1)*4.7)],
  (t,s) => [64.4+4.65*(1+s)+32.2*t,56.1-8.9*s],
  (t,s) => [60+t*(55.3+4.5*s),23.05-8.65*s],
];
const lengths=[87,38,65,20,72,40,33,55];
const total=lengths.reduce((a,b)=>a+b,0);

function ribbonGeometry() {
  const home:number[]=[], mark:number[]=[], uv:number[]=[], triangles:number[]=[];
  let distance=0;
  const around=48;
  rails.forEach((rail,i)=>{
    const steps=Math.ceil(lengths[i]*1.5);
    for(let j=0;j<=steps;j++) {
      const t=j/steps, u=(distance+lengths[i]*t)/total;
      const a=Math.PI*2*u, twist=1.5*a+.45;
      for(let k=0;k<=around;k++) {
        const b=2*Math.PI*k/around;
        const side=Math.cos(b), face=Math.sin(b);
        const [x,y]=rail(t,side);
        mark.push((x-59.9)/147,(50-y)/147,face*.029+i*.0008);
        const r=.104*side*Math.cos(twist)-.042*face*Math.sin(twist);
        const q=(.423+r)*Math.cos(a), h=(.262+r)*Math.sin(a)+.058*Math.sin(3*a-.62);
        home.push(.73*q-.68*h,.68*q+.73*h,.095*Math.cos(a*2)+.11*side*Math.sin(twist)+.042*face*Math.cos(twist));
        uv.push(u,k/around);
        if(j&&k){
          const p=home.length/3-1,prev=p-around-1;
          triangles.push(prev-1,prev,p,p, p-1,prev-1);
        }
      }
    }
    distance+=lengths[i];
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(home,3));
  geo.setAttribute("letter",new T.Float32BufferAttribute(mark,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.setIndex(triangles);
  return geo;
}

export function glassRenderer(canvas:HTMLCanvasElement) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-.5,.5,.5,-.5,.01,10);
  camera.position.z=2;
  const uniforms={phase:{value:0},light:{value:0}};
  const material=new T.ShaderMaterial({
    uniforms, side:T.DoubleSide,
    vertexShader:`
      attribute vec3 letter;
      uniform float phase;
      varying vec3 vPoint;
      varying vec2 vUv;
      void main(){
        float f=smoothstep(0.,1.,phase);
        vec3 p=mix(position,letter,f);
        float arc=sin(f*3.14159);
        p.z+=arc*.17*sin(uv.x*12.566);
        float a=arc*(uv.x-.5)*1.25;
        p.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xy;
        vPoint=p;
        vUv=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 vPoint;
      varying vec2 vUv;
      uniform float light;
      float band(float x,float width){return exp(-x*x/width);}
      void main(){
        vec3 n=normalize(cross(dFdx(vPoint),dFdy(vPoint)));
        float edge=1.-abs(n.z);
        float along=vUv.x*6.28318;
        float crossRail=cos(vUv.y*6.28318);
        float ribs=cos(38.*crossRail+1.1*sin(4.*along));
        float shine=crossRail+.31*sin(along*3.+light)+.15*n.x;
        float caustic=band(shine-.57,.026)+.65*band(shine+.47,.032);
        float glint=band(shine-.52,.002)+.82*band(shine+.51,.0009);
        float groove=pow(.5+.5*ribs,8.);
        vec3 rgb=vec3(.025,.105,.51)+vec3(.065,.19,.43)*(.5+.5*sin(2.*along+light));
        rgb+=vec3(.16,.38,.61)*groove+vec3(.36,.62,.81)*caustic;
        rgb+=vec3(.83,.9,1.)*(glint+pow(edge,.55)*.92+groove*caustic);
        gl_FragColor=vec4(rgb,1.);
      }`,
  });
  const geo=ribbonGeometry();
  scene.add(new T.Mesh(geo,material));
  return {
    draw(phase:number,light:number) {
      const side=Math.min(1450,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)));
      if(side && canvas.width!==side)renderer.setSize(side,side,false);
      uniforms.phase.value=phase;
      uniforms.light.value=light;
      renderer.render(scene,camera);
    },
    dispose(){geo.dispose();material.dispose();renderer.dispose();},
  };
}

export function bindGlass(host:HTMLButtonElement,canvas:HTMLCanvasElement,original:HTMLElement) {
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let view:ReturnType<typeof glassRenderer>|undefined;
  let frame=0, enter=0, exit=0, value=0, goal=0, previous=0, visible=false;
  let hover=false, focus=false;
  function paint(){
    const amount=Math.min(1,value*3.4);
    if(value>0&&!view&&!reduced.matches&&window.WebGL2RenderingContext) {
      try { view=glassRenderer(canvas); } catch { /* The poster is already in the page. */ }
    }
    if(view&&value>0) view.draw(value,value*2.3);
    original.style.opacity=String(1-amount);
    canvas.style.opacity=view ? String(amount) : "0";
    host.toggleAttribute("data-fallback", !view && value>0);
    host.style.setProperty("--rf-poster",view ? "0" : String(amount));
  }
  function tick(now:number){
    const dt=previous ? Math.min(now-previous,50) : 16;
    previous=now;
    value=goal>value?Math.min(goal,value+dt/1370):Math.max(goal,value-dt/1200);
    paint();
    if(value!==goal)frame=requestAnimationFrame(tick);
  }
  function to(next:number){
    cancelAnimationFrame(frame);
    goal=next;
    previous=0;
    if(reduced.matches||!visible){value=next;paint();}
    else if(goal!==value)frame=requestAnimationFrame(tick);
  }
  function reveal(){
    clearTimeout(exit);
    to(1);
  }
  function release(){ if(!hover&&!focus)to(0); }
  function auto(){
    if(!visible||document.hidden||reduced.matches||hover||focus)return;
    reveal();
    exit=window.setTimeout(release,3050);
  }
  function over(e:PointerEvent) {
    if(e.pointerType!=="mouse")return;
    hover=true;
    enter=window.setTimeout(reveal,180);
  }
  function out(){hover=false;clearTimeout(enter);release();}
  function onFocus(){if(host.matches(":focus-visible")){focus=true;reveal();}}
  function blur(){focus=false;release();}
  function tap(){
    if(hover||focus){to(goal?0:1);return;}
    if(goal){to(0);return;}
    reveal();exit=window.setTimeout(release,3450);
  }
  function sync(){
    if(reduced.matches){to(0);}
  }
  const observer=new IntersectionObserver(([e])=>{
    visible=e.isIntersecting;
    if(!visible){clearTimeout(enter);hover=false;to(0);}
  });
  observer.observe(host);
  const automatic=window.setInterval(auto,11500);
  host.addEventListener("pointerenter",over);
  host.addEventListener("pointerleave",out);
  host.addEventListener("focus",onFocus);
  host.addEventListener("blur",blur);
  host.addEventListener("click",tap);
  reduced.addEventListener("change",sync);
  return ()=>{
    observer.disconnect();
    cancelAnimationFrame(frame);
    clearInterval(automatic);clearTimeout(enter);clearTimeout(exit);
    host.removeEventListener("pointerenter",over);
    host.removeEventListener("pointerleave",out);
    host.removeEventListener("focus",onFocus);
    host.removeEventListener("blur",blur);
    host.removeEventListener("click",tap);
    reduced.removeEventListener("change",sync);
    view?.dispose();
  };
}
