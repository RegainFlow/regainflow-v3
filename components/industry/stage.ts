import * as T from "three";
import { model, type ObjectKind } from "./models";

export function createStage(canvas: HTMLCanvasElement, kind: ObjectKind) {
  const view = model(kind);
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  const camera = new T.OrthographicCamera(-3,3,2,-2,.1,80);
  camera.position.z = 12;
  const scene = new T.Scene();
  const turntable = new T.Group();
  turntable.add(view.object);
  scene.add(turntable, new T.HemisphereLight(0xd9e8ff,0x21326a,.85));
  function fixture(x:number,y:number,z:number,color:number,intensity:number) {
    const source = new T.DirectionalLight(color,intensity);
    source.position.set(x,y,z);
    scene.add(source);
  }
  fixture(-4,7,5,0xf7fbff,2.7);
  fixture(3,0,4,0x95bcff,1.4);
  fixture(4,4,-5,0x5a94ff,5);
  fixture(-3,-4,-1,0x245fff,3.6);
  // A tiny, procedural studio reflection map. No external HDRI downloads.
  const env = document.createElement("canvas");
  env.width = 256;
  env.height = 128;
  const ctx = env.getContext("2d")!;
  ctx.fillStyle="#05091a"; ctx.fillRect(0,0,256,128);
  ctx.fillStyle="#ecf5ff"; ctx.fillRect(0,18,256,21); ctx.fillRect(56,36,25,61);
  ctx.fillStyle="#85acff"; ctx.fillRect(162,34,14,56); ctx.fillRect(0,103,256,9);
  ctx.fillStyle="#ffffff";ctx.fillRect(101,32,3,68);ctx.fillRect(25,48,5,24);
  ctx.fillStyle="#264fe2";ctx.fillRect(0,89,256,4);
  const map = new T.CanvasTexture(env);
  map.mapping=T.EquirectangularReflectionMapping;
  map.colorSpace=T.SRGBColorSpace;
  scene.environment=map;
  const engine = kind === "turbofan";
  return {
    resize(w:number,h:number,ratio:number) {
      const aspect=w / Math.max(h,1);
      const width=Math.max(view.width, (engine?3.94:kind==="radio"?5:4.4)*aspect);
      camera.left=-width/2;camera.right=width/2;
      camera.top=width/2/aspect;camera.bottom=-camera.top;
      camera.updateProjectionMatrix();
      renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
    },
    draw(t:number, yaw:number, pitch:number) {
      turntable.rotation.set(view.pitch+pitch+.045*Math.sin(t*.56),view.yaw+yaw+.27*Math.sin(t*.47),0,"XYZ");
      view.move(t);
      renderer.render(scene,camera);
    },
    dispose() {
      const meshes=new Set<T.BufferGeometry>(), mats=new Set<T.Material>();
      view.object.traverse(obj=>{
        if(obj instanceof T.Mesh){
          meshes.add(obj.geometry);
          if(obj instanceof T.InstancedMesh) obj.dispose();
          mats.add(obj.material);
        }
      });
      meshes.forEach(g=>g.dispose());
      mats.forEach(m=>m.dispose());
      map.dispose();
      renderer.dispose();
    },
  };
}

export function animateStage(canvas:HTMLCanvasElement, kind:ObjectKind) {
  const stage=createStage(canvas,kind);
  let t=0, y=0, x=0, frame=0, last=0, visible=false;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  const render=()=>stage.draw(t,y,x);
  // Run only on screen, keeping the current model time when the page is hidden.
  function tick(now:number){
    const dt=last?Math.min((now-last)/1000,.07):.04;
    if(dt>=1/36){
      last=now;
      t+=dt;
      render();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    last=0;
    if(visible&&!document.hidden&&!reduce.matches)frame=requestAnimationFrame(tick);
  }
  function resize(){
    if(!canvas.clientWidth||!canvas.clientHeight)return;
    stage.resize(canvas.clientWidth,canvas.clientHeight,Math.min(2,devicePixelRatio,1650/canvas.clientWidth));
    render();
  }
  resize();
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
  const bounds=new ResizeObserver(resize);
  observer.observe(canvas);
  bounds.observe(canvas);
  document.addEventListener("visibilitychange",sync);
  reduce.addEventListener("change",sync);
  return {
    turn(dx:number,dy:number){
      y+=dx;
      x=Math.min(.67,Math.max(-.72,x+dy));
      render();
    },
    reset(){y=0;x=0;t=0;render();sync();},
    dispose(){
      cancelAnimationFrame(frame);
      observer.disconnect();
      bounds.disconnect();
      document.removeEventListener("visibilitychange",sync);
      reduce.removeEventListener("change",sync);
      stage.dispose();
    },
  };
}
