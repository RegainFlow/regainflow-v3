import {
  AdditiveBlending, BufferGeometry, Color, Float32BufferAttribute, PerspectiveCamera,
  Points, Scene, ShaderMaterial, WebGLRenderer,
} from "three";

export type Sculpture = { turn: (angle: number) => void; dispose: () => void };
const tau = Math.PI * 2;

// Elliptical glass filaments: after three half twists each strand meets the
// strand opposite it. The CPU renderer uses the same geometry as WebGL.
function strands(rows: number, columns: number) {
  const xyz = new Float32Array(rows * columns * 3);
  const seeds = new Float32Array(rows * columns * 2);
  for (let i = 0; i < rows * columns; i++) {
    const a = tau * (Math.floor(i / rows) + (i % 7) / 7) / columns;
    const b = tau * (i % rows) / rows;
    const twist = 1.5 * a + 0.65;
    const r = 0.113 * Math.cos(b) * Math.cos(twist) - 0.042 * Math.sin(b) * Math.sin(twist);
    const x = (0.396 + r) * Math.cos(a);
    const y = (0.25 + r) * Math.sin(a) + 0.078 * Math.sin(3 * a - 0.6);
    const z = 0.113 * Math.cos(2 * a + 0.4) + 0.113 * Math.cos(b) * Math.sin(twist) + 0.042 * Math.sin(b) * Math.cos(twist);
    xyz.set([x * 0.752 - y * 0.659, x * 0.659 + y * 0.752, z], i * 3);
    seeds.set([a, b], i * 2);
  }
  return { xyz, seeds };
}

function gpu(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, compact: boolean) {
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true });
  const camera = new PerspectiveCamera(32, 1, 0.01, 10);
  camera.position.z = 2;
  const scene = new Scene();
  const { xyz, seeds } = compact ? strands(64, 480) : strands(96, 720);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(xyz, 3));
  geometry.setAttribute("phase", new Float32BufferAttribute(seeds, 2));
  const uniforms = { time: { value: 0 }, size: { value: 1 }, blue: { value: new Color(0.06, 0.23, 1) } };
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms,
    vertexShader: `
      attribute vec2 phase;
      uniform float time, size;
      varying float light;
      void main() {
        float sweep = sin(3.0 * phase.x + 0.34 * phase.y - 1.15 * time);
        vec3 p = position * (1.0 + 0.035 * sweep);
        p.z += 0.035 * sin(2.0 * phase.x + 0.9 * time);
        light = pow(0.5 + 0.5 * sweep, 6.0);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = size * (1.45 + 0.95 * light);
      }`,
    fragmentShader: `
      uniform vec3 blue;
      varying float light;
      void main() {
        float edge = 1.0 - smoothstep(0.15, 0.5, length(gl_PointCoord - 0.5));
        gl_FragColor = vec4(mix(blue, vec3(0.7,0.87,1.0),light), edge * (0.54 + light * 0.45));
      }`,
  });
  const object = new Points(geometry, material);
  scene.add(object);
  return {
    resize(side: number) {
      uniforms.size.value = Math.max(0.88, side / 800);
      renderer.setSize(side, side, false);
    },
    draw(time: number, angle: number) {
      uniforms.time.value = time;
      object.rotation.set(Math.cos(time * 0.53) * 0.24, angle, 0.12 * Math.sin(time * 0.4));
      renderer.render(scene, camera);
    },
    dispose() { geometry.dispose(); material.dispose(); renderer.dispose(); },
  };
}

function cpu(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No canvas context");
  const { xyz, seeds } = strands(36, 270);
  return {
    resize(side: number) { canvas.width = canvas.height = side; },
    draw(time: number, angle: number) {
      const s = canvas.width;
      const ca = Math.cos(angle), sa = Math.sin(angle);
      ctx.clearRect(0, 0, s, s);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < xyz.length / 3; i++) {
        const x = xyz[i * 3], y = xyz[i * 3 + 1], z = xyz[i * 3 + 2];
        const sweep = Math.sin(3 * seeds[i * 2] + 0.34 * seeds[i * 2 + 1] - 1.15 * time);
        const scale = s * (0.86 + 0.03 * sweep) / (1 + 0.35 * (x * sa - z * ca));
        const size = Math.max(1, s / 480);
        ctx.fillStyle = sweep > 0.88 ? "#afd3ffcd" : "#346effbf";
        ctx.fillRect(s / 2 + scale * (x * ca + z * sa), s / 2 - scale * y, size, size);
      }
    },
    dispose() { ctx.clearRect(0, 0, canvas.width, canvas.height); },
  };
}

export function createSculpture(host: HTMLElement): Sculpture {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, powerPreference: "low-power" });
  const view = gl ? gpu(canvas, gl, host.clientWidth < 480) : cpu(canvas);
  host.append(canvas);
  let time = 0, turn = 0, frame = 0, previous = 0, active = false;
  let drag: { id: number; x: number } | undefined;
  const draw = () => view.draw(time, turn + 0.39 * Math.sin(time * 0.46));
  function tick(now: number) {
    if (now - previous >= (gl ? 24 : 40)) {
      if (previous) time += Math.min(60, now - previous) / 1000;
      previous = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (active && !document.hidden && host.dataset.paused !== "true") frame = requestAnimationFrame(tick);
  }
  function resize() {
    view.resize(Math.min(1700, Math.round(host.clientWidth * Math.min(devicePixelRatio, 2))));
    draw();
  }
  const visible = new IntersectionObserver(([entry]) => { active = entry.isIntersecting; sync(); });
  const motion = new MutationObserver(sync);
  const bounds = new ResizeObserver(resize);
  visible.observe(host);
  motion.observe(host, { attributes: true, attributeFilter: ["data-paused"] });
  bounds.observe(host);
  document.addEventListener("visibilitychange", sync);
  canvas.onpointerdown = e => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX };
  };
  canvas.onpointermove = e => {
    if (drag?.id !== e.pointerId) return;
    turn += 5 * (e.clientX - drag.x) / host.clientWidth;
    drag.x = e.clientX;
    draw();
  };
  canvas.onlostpointercapture = () => { drag = undefined; };
  resize();
  return {
    turn(delta) { turn += delta; draw(); },
    dispose() {
      cancelAnimationFrame(frame);
      visible.disconnect();
      motion.disconnect();
      bounds.disconnect();
      document.removeEventListener("visibilitychange", sync);
      view.dispose();
      canvas.remove();
    },
  };
}
