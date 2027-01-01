/**
 * Draws machines, file drawers and lot registers out of record sheets.
 *
 * Raw WebGL 2 on purpose: one program and one instanced draw, so the homepage
 * carries no 3D library. Two scenes are bound at a time and every sheet flies
 * between them in the vertex shader. Point clouds come from
 * `scripts/records/bake.mts`.
 */
import { LOTS, STATUS } from "./lots";

export type Machine = "turbofan" | "scanner" | "rotor" | "optics" | "helicopter" | "excavator" | "robot";
export type SceneName = Machine | "scatter" | "drawers" | "register";
type RGB = [number, number, number];

const hex = (value: string): RGB => [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16) / 255) as RGB;
const PAPER = hex("#F2F5FA"), FLOW = hex("#2F6BFF"), VOID = hex("#050912"), DEEP = hex("#0A2590");

interface Look {
  bg: RGB; paper: RGB; shade: RGB; ink: RGB;
  yaw: number; pitch: number; dist: number; fov: number;
  /** Round machines line their sheets up with this axis. */
  axis: RGB;
  spin: number; roll: number; loose: number; fog: number; flat: number;
}
const machine = (yaw: number, pitch: number, axis: RGB = [0, 1, 0]): Look => ({
  axis,
  bg: FLOW, paper: PAPER, shade: DEEP, ink: FLOW,
  yaw, pitch, dist: 15, fov: .385, spin: 1, roll: .22, loose: .085, fog: 0, flat: 0,
});
export const looks: Record<SceneName, Look> = {
  turbofan: machine(.52, .2, [1, 0, 0]), scanner: machine(-.62, .24), rotor: machine(-.55, .18, [0, 0, 1]), optics: machine(-.6, .55),
  helicopter: machine(.62, .16), excavator: machine(.5, .2), robot: machine(-.4, .16),
  scatter: machine(.2, .1),
  drawers: { ...machine(0, .36), dist: 5.2, fov: .8, spin: 0, roll: .05, loose: .035, fog: 1 },
  register: { axis: [0, 1, 0], bg: PAPER, paper: FLOW, shade: FLOW, ink: PAPER, yaw: 0, pitch: 0, dist: 9.4, fov: .62, spin: 0, roll: 0, loose: 0, fog: 0, flat: 1 },
};

export const MACHINES: Machine[] = ["turbofan", "scanner", "rotor", "optics", "helicopter", "excavator", "robot"];
const isMachine = (name: SceneName): name is Machine => MACHINES.includes(name as Machine);

/** position xyz, scale, normal xyz, exposure */
const STRIDE = 8;
const files = new Map<Machine, Promise<ArrayBuffer>>();
function load(kind: Machine) {
  let file = files.get(kind);
  if (!file) {
    file = fetch(`/records/${kind}.bin`).then(response => {
      if (!response.ok) throw new Error(`records/${kind}: ${response.status}`);
      return response.arrayBuffer();
    });
    file.catch(() => files.delete(kind));
    files.set(kind, file);
  }
  return file;
}

function unpack(buffer: ArrayBuffer, count: number) {
  const view = new DataView(buffer), have = buffer.byteLength / 10;
  const out = new Float32Array(count * STRIDE);
  // Fewer sheets on a phone, each a little larger, for the same coverage.
  const scale = Math.sqrt(10000 / count);
  for (let i = 0; i < count; i++) {
    const from = Math.floor(i * have / count) * 10, o = i * STRIDE;
    for (let k = 0; k < 3; k++) {
      out[o + k] = view.getInt16(from + k * 2, true) / 8192;
      out[o + 4 + k] = view.getInt8(from + 6 + k) / 127;
    }
    out[o + 3] = scale;
    out[o + 7] = view.getUint8(from + 9) / 255;
  }
  return out;
}

function scatter(count: number, noise: Float32Array) {
  const out = new Float32Array(count * STRIDE);
  for (let i = 0; i < count; i++) {
    const [a, b, c, d] = noise.subarray(i * 4, i * 4 + 4);
    out.set([(a - .5) * 15, (b - .5) * 11 - 1, (c - .5) * 12, d > .25 ? 1 : 0, a - .5, b - .5, c - .5, .8], i * STRIDE);
  }
  return out;
}

const DRAWERS = 7, DEPTH = 40;
function drawers(count: number, noise: Float32Array) {
  const out = new Float32Array(count * STRIDE), rows = Math.ceil(count / DRAWERS);
  for (let i = 0; i < count; i++) {
    const o = i * STRIDE, column = i % DRAWERS, row = Math.floor(i / DRAWERS);
    out.set([
      (column - (DRAWERS - 1) / 2) * 1.24 + (noise[i * 4] - .5) * .05,
      -1.35 + (noise[i * 4 + 1] - .5) * .1 + (noise[i * 4 + 2] > .965 ? .3 : 0),
      4 - row / rows * DEPTH, 7.5, 0, .34, .94, .82,
    ], o);
  }
  return out;
}

export function registerGrid(aspect: number) {
  const columns = aspect > 1.05 ? 25 : aspect > .8 ? 20 : 15;
  return { columns, rows: LOTS.length / columns, cell: aspect > 1.05 ? .262 : .255 };
}
function register(count: number, aspect: number) {
  const out = new Float32Array(count * STRIDE);
  const { columns, rows, cell } = registerGrid(aspect), every = Math.floor(count / LOTS.length);
  for (let i = 0; i < count; i++) {
    const lot = i % every === 0 ? i / every : LOTS.length;
    if (lot < LOTS.length) {
      out.set([(lot % columns - (columns - 1) / 2) * cell, ((rows - 1) / 2 - Math.floor(lot / columns)) * cell * 1.18, 0, 1.62, 0, 0, 1, 1], i * STRIDE);
    } else {
      const a = i * 2.399, r = 4 + (i % 97) / 30;
      out.set([Math.cos(a) * r, Math.sin(a) * r - 2, 5 - (i % 13) * .2, 0, 0, 0, 1, 1], i * STRIDE);
    }
  }
  return out;
}

const vertex = /* glsl */`#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
layout(location=1) in vec4 posA; layout(location=2) in vec4 nrmA;
layout(location=3) in vec4 posB; layout(location=4) in vec4 nrmB;
layout(location=5) in vec4 noise; layout(location=6) in float status;
uniform mat3 rotA, rotB;
uniform vec4 lensA, lensB;      // distance, focal length, offset x, offset y
uniform vec4 habitA, habitB;    // roll, looseness, fog, flat
uniform float mixing, aspect, time, sheet, drift, picked, pickAmount;
uniform vec3 pointer, axisA, axisB;
out vec2 uv; out float light, fade, blend, kind, page; flat out int front;
vec3 shelf(vec3 p, vec4 habit){ if(habit.z>.5) p.z = mod(p.z + drift - 4., ${DEPTH}.) - ${DEPTH - 4}.; return p; }
void main(){
  float m = clamp(mixing*1.55 - noise.x*.55, 0., 1.);
  m = m*m*(3.-2.*m);
  float air = sin(3.14159*m);
  vec3 a = rotA*shelf(posA.xyz,habitA), b = rotB*shelf(posB.xyz,habitB);
  vec3 na = rotA*nrmA.xyz, nb = rotB*nrmB.xyz;
  vec3 wild = noise.yzw*2.-1.;
  vec4 habit = mix(habitA,habitB,m), lens = mix(lensA,lensB,smoothstep(0.,1.,mixing));
  float still = step(.999, 1.-air);
  vec3 p = mix(a,b,m) + air*(wild*vec3(1.5,1.1,1.7) + vec3(sin(time*.7+noise.y*9.),cos(time*.6+noise.z*9.),.9)*.35);
  vec3 n = normalize(mix(na,nb,m) + wild*(habit.y + air*1.5) + vec3(0.,0.,1e-4));
  float size = sheet*mix(posA.w,posB.w,m);
  float ao = mix(nrmA.w,nrmB.w,m);
  // Air from the pointer lifts the sheets it passes.
  vec2 screen = p.xy*lens.y/(lens.x-p.z); screen.x /= aspect; screen += lens.zw;
  vec2 gap = (screen-pointer.xy)*vec2(aspect,1.);
  float gust = exp(-dot(gap,gap)*26.)*pointer.z*(1.-habit.w)*(1.-air);
  p += n*gust*.3*(.5+noise.y) + vec3(0.,.1,.12)*gust*noise.z;
  n = normalize(n + wild*gust*.9);
  bool pick = float(gl_InstanceID)==picked;
  if(pick){
    n = normalize(mix(n,vec3(0.,0.,1.),pickAmount*.96));
    p += vec3(0.,0.,1.)*pickAmount*mix(1.3,.35,habit.w);
    size *= 1.+pickAmount*mix(3.4/max(1.,size/sheet*.4),.55,habit.w);
  }
  // Along the axis on a case, outward on a face: blades and rings line up.
  vec3 ua = axisA-na*dot(axisA,na), ub = axisB-nb*dot(axisB,nb);
  if(length(ua)<.45) ua = a-axisA*dot(a,axisA);
  if(length(ub)<.45) ub = b-axisB*dot(b,axisB);
  vec3 up = normalize(mix(normalize(ua+1e-4),normalize(ub+1e-4),m)+vec3(0.,1e-3,0.));
  if(pick) up = mix(up,vec3(0.,1.,0.),pickAmount);
  if(abs(dot(n,up))>.97) up = vec3(.1,.2,-1.);
  vec3 x = normalize(cross(up,n)), y = cross(n,x);
  float roll = (noise.w-.5)*habit.x*(pick?1.-pickAmount:1.) + air*(noise.y-.5)*5.;
  x = x*cos(roll)+y*sin(roll); y = cross(n,x);
  vec2 c = corner-.5;
  float bend = (.16+.5*noise.z*habit.y+air*.9+gust*1.2)*(1.-habit.w)*(pick?1.-pickAmount:1.);
  vec3 at = p + (x*c.x*.78 + y*c.y)*size + n*(c.x*c.x+c.y*c.x*.6)*bend*size;
  vec3 surface = normalize(n - x*bend*c.x*1.6);
  float depth = lens.x-at.z;
  gl_Position = vec4(at.x*lens.y/aspect+lens.z*depth, at.y*lens.y+lens.w*depth, (depth-24.)/24.*depth, depth);
  if(depth<.25) gl_Position = vec4(2.,2.,2.,1.);
  vec3 eye = normalize(vec3(0.,0.,lens.x)-at);
  front = dot(n,eye)>0. ? 1 : 0;
  float face = front==1 ? 1. : -1.;
  float sun = dot(surface*face, normalize(vec3(-.5,.75,.62)))*.5+.5;
  light = mix(pow(sun,1.35)*mix(.28,1.08,smoothstep(.02,.62,ao)), 1., max(habit.w, pick?pickAmount:0.));
  fade = habit.z*smoothstep(7.,31.,depth);
  uv = vec2(corner.x,1.-corner.y); page = floor(noise.y*3.999); blend = m; kind = status;
}`;

const fragment = /* glsl */`#version 300 es
precision highp float;
in vec2 uv; in float light, fade, blend, kind, page; flat in int front;
uniform sampler2D pages;
uniform vec3 paperA, paperB, shadeA, shadeB, inkA, inkB, background, dark;
uniform float verdict; uniform vec2 flatness;
out vec4 color;
void main(){
  float register = mix(flatness.x,flatness.y,blend);
  vec3 paper = mix(paperA,paperB,blend), shade = mix(shadeA,shadeB,blend), ink = mix(inkA,inkB,blend);
  float mark = texture(pages, vec2((uv.x*.94+.03+page)*.25, uv.y)).r;
  if(front==0) mark *= .12;
  mark *= 1.-register*.86;
  vec3 base = mix(shade,paper,clamp(light,0.,1.));
  float judged = register*verdict;
  if(kind>2.5){                                 // could not verify: an empty frame
    float edge = max(abs(uv.x-.5)*1.02, abs(uv.y-.5));
    if(judged>.5 && edge<.41) discard;
  } else if(kind>.5) {                          // finding documented
    base = mix(base,dark,judged);
    if(kind>1.5){                               // then passed on a retest
      float d = length((uv-.5)*vec2(.78,1.));
      base = mix(base,background,judged*(1.-smoothstep(.17,.2,d)));
    }
  } else base = mix(base, mix(base,background,.62), judged);
  base = mix(base, ink, mark*mix(.95,.55,1.-clamp(light,0.,1.)));
  color = vec4(mix(base,background,fade),1.);
}`;

/** Four kinds of page: a drawing, an inspection table, a form and a log. */
function drawPages() {
  const w = 256, h = 328, art = document.createElement("canvas");
  art.width = w * 4; art.height = h;
  const c = art.getContext("2d")!;
  c.fillStyle = "#000"; c.fillRect(0, 0, w * 4, h);
  c.strokeStyle = c.fillStyle = "#fff";
  const page = (n: number, draw: () => void) => { c.save(); c.translate(n * w, 0); c.beginPath(); c.rect(0, 0, w, h); c.clip(); draw(); c.restore(); };
  const line = (x: number, y: number, length: number, thick = 5) => c.fillRect(x, y, length, thick);
  page(0, () => {
    c.lineWidth = 4; c.strokeRect(14, 14, w - 28, h - 28); c.strokeRect(128, 262, 114, 52); line(128, 286, 114, 3);
    for (const r of [78, 58, 22]) { c.beginPath(); c.arc(118, 132, r, 0, 7); c.stroke(); }
    for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(118 + 68 * Math.cos(i * .785), 132 + 68 * Math.sin(i * .785), 5, 0, 7); c.fill(); }
    c.lineWidth = 2; c.setLineDash([16, 6, 4, 6]); c.beginPath(); c.moveTo(24, 132); c.lineTo(224, 132); c.moveTo(118, 34); c.lineTo(118, 232); c.stroke();
  });
  page(1, () => {
    line(20, 22, 120, 10); line(20, 42, 70);
    c.lineWidth = 3; for (let y = 66; y < 310; y += 24) line(20, y, 216, 3);
    for (const x of [20, 84, 150, 233]) c.fillRect(x, 66, 3, 243);
    for (let r = 0; r < 10; r++) for (const [x, n] of [[28, 42], [94, 40], [160, 56]]) if ((r * 7 + x) % 5) line(x, 75 + r * 24, n - (r * 13 + x) % 22);
  });
  page(2, () => {
    line(20, 22, 160, 12); c.lineWidth = 3;
    for (let r = 0; r < 5; r++) { c.strokeRect(20, 52 + r * 32, 102, 24); c.strokeRect(132, 52 + r * 32, 102, 24); line(27, 63 + r * 32, 40 + r * 9 % 40); line(139, 63 + r * 32, 70 - r * 11 % 40); }
    for (let r = 0; r < 4; r++) line(20, 228 + r * 14, 200 - r * 37 % 90);
    c.lineWidth = 5; c.save(); c.translate(180, 284); c.rotate(-.2); c.strokeRect(-46, -18, 92, 36); line(-34, -4, 68, 8); c.restore();
  });
  page(3, () => {
    line(20, 22, 90, 10);
    for (let r = 0; r < 17; r++) { line(20, 50 + r * 15, 32); line(64, 50 + r * 15, 168 - r * 41 % 96); }
  });
  return art;
}

const rotation = (yaw: number, pitch: number) => {
  const [c, s, C, S] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  return [c, S * s, -C * s, 0, C, S, s, -S * c, C * c];
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export interface Frame {
  from: SceneName; to: SceneName; mix: number; time: number;
  /** Normalized screen offset for the pair, desktop and phone layouts differ. */
  shiftA: [number, number]; shiftB: [number, number];
  zoomA?: number; zoomB?: number;
  yaw: number; tilt: number; drift: number; verdict: number;
  pointer: [number, number, number]; picked: number; pickAmount: number;
}

export function createCloud(canvas: HTMLCanvasElement, count: number) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program), ...(gl.getAttachedShaders(program) ?? []).map(s => gl.getShaderInfoLog(s)));
    return null;
  }
  gl.useProgram(program);
  const places = new Map<string, WebGLUniformLocation | null>();
  const u = (name: string) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
    return places.get(name)!;
  };

  const noise = new Float32Array(count * 4);
  let seed = 9;
  for (let i = 0; i < noise.length; i++) { seed = (seed * 48271) % 2147483647; noise[i] = seed / 2147483647; }
  const every = Math.floor(count / LOTS.length), status = new Float32Array(count);
  LOTS.forEach((lot, i) => { status[i * every] = STATUS[lot.status]; });

  gl.bindVertexArray(gl.createVertexArray());
  const buffer = (data: Float32Array | Uint16Array, target: number = gl.ARRAY_BUFFER) => {
    const made = gl.createBuffer(); gl.bindBuffer(target, made); gl.bufferData(target, data, gl.STATIC_DRAW); return made;
  };
  const instanced = (at: number, size: number, stride = 0, offset = 0) => {
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset); gl.vertexAttribDivisor(at, 1);
  };
  const corners: number[] = [], faces: number[] = [], nx = 4, ny = 2;
  for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) {
    corners.push(x / nx, y / ny);
    if (x && y) { const k = y * (nx + 1) + x; faces.push(k - nx - 2, k - nx - 1, k - 1, k - 1, k - nx - 1, k); }
  }
  buffer(new Float32Array(corners)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  buffer(new Uint16Array(faces), gl.ELEMENT_ARRAY_BUFFER);
  buffer(noise); instanced(5, 4);
  buffer(status); instanced(6, 1);

  const scenes = new Map<SceneName, { data: Float32Array; buffer: WebGLBuffer | null }>();
  const add = (name: SceneName, data: Float32Array) => {
    const old = scenes.get(name); if (old) gl.deleteBuffer(old.buffer);
    scenes.set(name, { data, buffer: buffer(data) });
  };
  let aspect = 1, pair = "", gridShape = "";

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, drawPages());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharp) gl.texParameteri(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  gl.enable(gl.DEPTH_TEST);

  return {
    count,
    lost: () => gl.isContextLost(),
    has: (name: SceneName) => scenes.has(name),
    async prepare(name: SceneName) {
      if (scenes.has(name)) return;
      if (isMachine(name)) { const data = unpack(await load(name), count); if (!gl.isContextLost()) add(name, data); }
      else if (name === "drawers") add(name, drawers(count, noise));
      else if (name === "scatter") add(name, scatter(count, noise));
      else { gridShape = ""; this.fit(); }
    },
    fit() {
      const { columns } = registerGrid(aspect);
      if (gridShape !== String(columns)) { add("register", register(count, aspect)); gridShape = String(columns); pair = ""; }
    },
    resize(width: number, height: number, ratio: number) {
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      aspect = width / height;
      if (scenes.has("register")) this.fit();
    },
    draw(f: Frame) {
      const a = scenes.get(f.from), b = scenes.get(f.to);
      if (!a || !b) return false;
      if (pair !== f.from + f.to) {
        for (const [at, scene] of [[1, a], [3, b]] as const) {
          gl.bindBuffer(gl.ARRAY_BUFFER, scene.buffer);
          instanced(at, 4, STRIDE * 4, 0); instanced(at + 1, 4, STRIDE * 4, 16);
        }
        pair = f.from + f.to;
      }
      const A = looks[f.from], B = looks[f.to];
      const turn = (look: Look) => rotation(look.yaw + f.yaw * look.spin, look.pitch + f.tilt * look.spin);
      const bg = A.bg.map((v, i) => lerp(v, B.bg[i], Math.min(1, Math.max(0, f.mix * 1.7 - .45))));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(bg[0], bg[1], bg[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(u("rotA"), false, turn(A));
      gl.uniformMatrix3fv(u("rotB"), false, turn(B));
      const axis = (look: Look, r: number[]) => [0, 1, 2].map(i => r[i] * look.axis[0] + r[3 + i] * look.axis[1] + r[6 + i] * look.axis[2]) as RGB;
      gl.uniform3f(u("axisA"), ...axis(A, turn(A)));
      gl.uniform3f(u("axisB"), ...axis(B, turn(B)));
      const focal = (look: Look, zoom = 1) => zoom / Math.tan(look.fov / 2);
      gl.uniform4f(u("lensA"), A.dist, focal(A, f.zoomA), ...f.shiftA);
      gl.uniform4f(u("lensB"), B.dist, focal(B, f.zoomB), ...f.shiftB);
      gl.uniform4f(u("habitA"), A.roll, A.loose, A.fog, A.flat);
      gl.uniform4f(u("habitB"), B.roll, B.loose, B.fog, B.flat);
      gl.uniform2f(u("flatness"), A.flat, B.flat);
      for (const [name, value] of Object.entries({ mixing: f.mix, aspect, time: f.time, sheet: .145, drift: f.drift, picked: f.picked, pickAmount: f.pickAmount, verdict: f.verdict })) gl.uniform1f(u(name), value);
      gl.uniform3f(u("pointer"), ...f.pointer);
      for (const [name, value] of Object.entries({ paperA: A.paper, paperB: B.paper, shadeA: A.shade, shadeB: B.shade, inkA: A.ink, inkB: B.ink, dark: VOID })) gl.uniform3f(u(name), ...value);
      gl.uniform3f(u("background"), bg[0], bg[1], bg[2]);
      gl.drawElementsInstanced(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0, count);
      return true;
    },
    /** The front-most sheet under a point, in normalized screen units. */
    pick(name: SceneName, x: number, y: number, f: Frame, second: boolean, held = -1) {
      const scene = scenes.get(name), look = looks[name];
      // `held` follows a sheet already in hand instead of searching again.
      if (!scene || look.fog) return null;
      const r = rotation(look.yaw + f.yaw * look.spin, look.pitch + f.tilt * look.spin);
      const focal = (second ? f.zoomB ?? 1 : f.zoomA ?? 1) / Math.tan(look.fov / 2), [sx, sy] = second ? f.shiftB : f.shiftA;
      const reach = look.flat ? .034 * (focal / 3.12) : .022;
      let best = -1, rank = -Infinity, at = [0, 0];
      const { data } = scene;
      for (let i = held < 0 ? 0 : held; i < (held < 0 ? count : held + 1); i++) {
        const o = i * STRIDE;
        if (!data[o + 3]) continue;
        const [px, py, pz] = [data[o], data[o + 1], data[o + 2]];
        const z = r[2] * px + r[5] * py + r[8] * pz, depth = look.dist - z;
        const cx = (r[0] * px + r[3] * py + r[6] * pz) * focal / aspect / depth + sx;
        const cy = (r[1] * px + r[4] * py + r[7] * pz) * focal / depth + sy;
        const dx = (cx - x) * aspect, dy = cy - y, d = Math.hypot(dx, dy);
        if (d > reach && held < 0) continue;
        const score = z - d * 6;
        if (score > rank) { rank = score; best = i; at = [cx, cy]; }
      }
      return best < 0 ? null : { index: best, x: at[0], y: at[1], lot: look.flat ? best / every : -1 };
    },
    dispose() {
      // Free the GPU copies now. Losing the context would also break a canvas
      // that React remounts in development.
      scenes.forEach(scene => gl.deleteBuffer(scene.buffer)); scenes.clear();
    },
  };
}
export type Cloud = NonNullable<ReturnType<typeof createCloud>>;
