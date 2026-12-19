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
  scene.add(turntable, new T.HemisphereLight(0xd9e8ff,0x21326a,.54));
  function fixture(x:number,y:number,z:number,color:number,intensity:number) {
    const source = new T.DirectionalLight(color,intensity);
    source.position.set(x,y,z);
    scene.add(source);
    return source;
  }
  const engine=kind==="turbofan";
  const key=fixture(-4,6,5,0xf8fbff,2.36);
  fixture(4,.5,4,0x99c4ff,.85);
  fixture(3,5,-5,0xb6d8ff,3.7);
  fixture(-2,-4,-2,0x1653ff,2.7);

  // Keep the moving shadow pass on the desktop cutaway. A single key
  // light gives the vanes depth while leaving the other views lightweight.
  if(engine&&canvas.clientWidth>=620){
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFShadowMap;
    key.castShadow=true;
    key.shadow.mapSize.set(1024,1024);
    Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:4,far:13});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.bias=-.0005;
    key.shadow.normalBias=.009;
    view.object.traverse(object=>{
      if(object instanceof T.Mesh)object.castShadow=object.receiveShadow=true;
    });
  }

  // Linear half-float studio map. Narrow emitters above diffuse white
  // and large black flags give polished steel long, distinct reflections.
  const w=512,h=256, pixels=new Uint16Array(w*h*4);
  const half=T.DataUtils.toHalfFloat;
  const lamp=(x:number,y:number,width:number,height:number,r:number,g:number,b:number)=>{
    const color=[half(r),half(g),half(b),half(1)];
    for(let row=y;row<y+height;row++){
      for(let col=x;col<x+width;col++)pixels.set(color,(row*w+col)*4);
    }
  };
  lamp(0,0,w,h,.009,.018,.048);
  lamp(0,170,w,86,.111,.139,.208);
  lamp(0,203,512,31,.67,.78,1.08);
  lamp(17,119,83,73,1.25,1.48,1.86);
  lamp(86,86,12,92,5.5,6.1,7.4);
  lamp(157,85,29,115,.047,.14,.83);
  lamp(225,153,206,37,1.24,1.48,1.88);
  lamp(242,84,5,109,8,8.1,8.2);
  lamp(315,101,25,108,2.62,2.8,3.15);
  lamp(367,74,7,112,.51,1.81,6.8);
  lamp(412,96,67,42,.26,.4,.77);
  lamp(460,58,15,134,3.8,4.7,6.1);
  lamp(0,62,512,6,.056,.23,1.81);
  const map=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.HalfFloatType);
  map.mapping=T.EquirectangularReflectionMapping;
  map.needsUpdate=true;
  scene.environment=map;
  scene.environmentIntensity=.93;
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
      key.shadow.dispose();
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
