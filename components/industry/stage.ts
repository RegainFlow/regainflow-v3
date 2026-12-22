import * as T from "three";
import { model, type ObjectKind } from "./models";

function studioPixels() {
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
  return pixels;
}

// Reuse the immutable CPU data. Each WebGL context owns its GPU texture.
const studio = studioPixels();

function disposeModel(root: T.Group) {
  root.removeFromParent();
  const meshes = new Set<T.BufferGeometry>(), materials = new Set<T.Material>();
  root.traverse(obj => {
    if (obj instanceof T.Mesh) {
      meshes.add(obj.geometry);
      if (obj instanceof T.InstancedMesh) obj.dispose();
      materials.add(obj.material);
    }
  });
  meshes.forEach(geometry => geometry.dispose());
  materials.forEach(material => material.dispose());
}

// Half extents around the turntable pivot, including the moving parts.
// "height" covers every yaw across the idle pitch sweep. Any extra tilt
// moves a vertex by at most radius * angle (radians). Keep the camera
// steady throughout autoplay and only widen the view on deeper drags.
const framing = {
  turbofan: { reach: 2.60, height: 1.84, radius: 2.60 },
  scanner:  { reach: 2.86, height: 2.11, radius: 2.90 },
  store:    { reach: 2.55, height: 1.91, radius: 2.80 },
};

export const pitchSwing = .045;

export function frameWidth(kind: ObjectKind, view: {width: number; pitch: number}, aspect: number, tilt: number) {
  if (kind !== "turbofan" && kind !== "scanner" && kind !== "store") {
    return Math.max(view.width, (kind === "radio" ? 5 : 4.4) * aspect);
  }

  const { reach, height, radius } = framing[kind];
  const extra = Math.max(0, Math.abs(view.pitch + tilt) - view.pitch);
  const vertical = Math.min(radius, height + radius * extra);
  // Leave 4% clear on each side even in a wide or narrow viewport.
  return 2 * Math.max(reach, vertical * aspect) / .92;
}

export function createStage(canvas: HTMLCanvasElement, kind: ObjectKind) {
  let view = model(kind);
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  const camera = new T.OrthographicCamera(-3,3,2,-2,.1,80);
  camera.position.z = 12;
  let aspect = 1, lastWidth = 0;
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
  const key=fixture(-4,6,5,0xf8fbff,2.36);
  fixture(4,.5,4,0x99c4ff,.85);
  fixture(3,5,-5,0xb6d8ff,3.7);
  fixture(-2,-4,-2,0x1653ff,2.7);

  renderer.shadowMap.type=T.PCFShadowMap;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:4,far:13});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias=-.0005;
  key.shadow.normalBias=.009;

  function setShadows(enabled: boolean) {
    if (enabled === key.castShadow) return;
    renderer.shadowMap.enabled = key.castShadow = enabled;
    view.object.traverse(object => {
      if (object instanceof T.Mesh) object.castShadow = object.receiveShadow = enabled;
    });
  }

  const map=new T.DataTexture(studio,512,256,T.RGBAFormat,T.HalfFloatType);
  map.mapping=T.EquirectangularReflectionMapping;
  map.needsUpdate=true;
  scene.environment=map;
  scene.environmentIntensity=.93;
  return {
    select(next: ObjectKind) {
      if (kind === next) return;
      const replacement = model(next);
      disposeModel(view.object);
      view = replacement;
      kind = next;
      turntable.add(view.object);
    },
    resize(w:number,h:number,ratio:number) {
      const engine = kind === "turbofan";
      setShadows(engine && w >= 620);
      aspect = w / Math.max(h, 1);
      lastWidth = 0;
      const x=Math.round(w*ratio), y=Math.round(h*ratio);
      if (canvas.width!==x || canvas.height!==y) renderer.setSize(x,y,false);
    },
    draw(t:number, yaw:number, pitch:number) {
      const width = frameWidth(kind, view, aspect, pitch);
      if (width !== lastWidth) {
        camera.left = -width / 2;
        camera.right = width / 2;
        camera.top = width / (2 * aspect);
        camera.bottom = -camera.top;
        camera.updateProjectionMatrix();
        lastWidth = width;
      }
      turntable.rotation.set(view.pitch+pitch+pitchSwing*Math.sin(t*.56),view.yaw+yaw+.27*Math.sin(t*.47),0,"XYZ");
      view.move(t);
      renderer.render(scene,camera);
    },
    dispose() {
      disposeModel(view.object);
      key.shadow.dispose();
      map.dispose();
      renderer.dispose();
    },
  };
}

// Animation, input and resize share a single frame queue. On slower devices
// reduce supersampling first, leaving the geometry and lighting untouched.
export function animateStage(canvas: HTMLCanvasElement, kind: ObjectKind) {
  const stage = createStage(canvas,kind);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let time = 0, yaw = 0, pitch = 0, frame = 0, last = 0;
  let visible = false, dirty = true, sizeChanged = true;
  let quality = 1, slow = 0, fast = 0;
  let afterDraw: (() => void) | undefined;

  function schedule() {
    if (visible && !frame && (dirty || !reduce.matches)) {
      frame = requestAnimationFrame(tick);
    }
  }

  function adapt(interval: number) {
    slow = interval > 48 ? slow + 1 : 0;
    fast = interval < 38 ? fast + 1 : 0;
    if (slow < 8 && fast < 120) return;
    const next = slow >= 8 ? Math.max(.55,quality-.15) : Math.min(1,quality+.1);
    if (quality !== next) {
      quality = next;
      sizeChanged = true;
    }
    slow = fast = 0;
  }

  function tick(now: number) {
    frame = 0;
    const interval = now - last;
    if (!dirty && last && interval < 1000/36) {
      schedule();
      return;
    }
    if (!dirty && last && devicePixelRatio > 1) adapt(interval);
    if (sizeChanged) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const native = Math.min(2,devicePixelRatio);
      stage.resize(w,h,Math.min(1650/w,Math.max(1,native*quality)));
      sizeChanged = false;
    }
    if (!reduce.matches && last) time += Math.min(interval,70)/1000;
    last = now;
    stage.draw(time,yaw,pitch);
    dirty = false;
    afterDraw?.();
    afterDraw = undefined;
    schedule();
  }

  function invalidate() {
    dirty = true;
    schedule();
  }
  function reset() {
    time = yaw = pitch = last = 0;
    invalidate();
  }
  function motionChanged() {
    last = 0;
    invalidate();
  }
  reduce.addEventListener("change",motionChanged);
  return {
    show(next: ObjectKind, onReady: () => void) {
      afterDraw = onReady;
      if (next !== kind) {
        stage.select(next);
        kind = next;
        quality = 1;
        fast = slow = 0;
        reset();
      }
      visible = true;
      sizeChanged = true;
      invalidate();
    },
    hide() {
      visible = false;
      afterDraw = undefined;
      cancelAnimationFrame(frame);
      last = frame = 0;
    },
    turn(dx:number,dy:number) {
      yaw += dx;
      pitch = Math.min(.67,Math.max(-.72,pitch+dy));
      invalidate();
    },
    reset,
    dispose() {
      cancelAnimationFrame(frame);
      reduce.removeEventListener("change",motionChanged);
      stage.dispose();
    },
  };
}
