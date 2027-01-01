/**
 * Draws machines, archives and lot registers as live ASCII.
 *
 * Raw WebGL 2, no library. Three passes:
 *   1. 10,000 small plates, each standing for a record, are lit and drawn into
 *      a buffer a few pixels per character wide. Two scenes are bound at once
 *      and every plate travels between them in the vertex shader.
 *   2. One fragment per character compares the light in six parts of its cell
 *      with the ink in the same six parts of every glyph and keeps the closest,
 *      so outlines get a slash or a bracket where the edge runs that way.
 *   3. The glyphs are copied from an atlas at whole pixels.
 * Point clouds come from `scripts/records/bake.mts`.
 */
import { LOTS, STATUS } from "./lots";

export type Machine = "turbofan" | "scanner" | "rotor" | "optics" | "helicopter" | "excavator" | "robot";
export type SceneName = Machine | "scatter" | "drawers" | "register";
type RGB = [number, number, number];

const hex = (value: string): RGB => [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16) / 255) as RGB;
const VOID = hex("#050912");

interface Look {
  yaw: number; pitch: number; dist: number; fov: number;
  /** Round machines line their plates up with this axis. */
  axis: RGB;
  spin: number; roll: number; loose: number; fog: number; flat: number;
}
const machine = (yaw: number, pitch: number, axis: RGB = [0, 1, 0]): Look => ({
  axis, yaw, pitch, dist: 15, fov: .385, spin: 1, roll: .1, loose: .03, fog: 0, flat: 0,
});
export const looks: Record<SceneName, Look> = {
  turbofan: machine(.52, .2, [1, 0, 0]), scanner: machine(-.62, .24), rotor: machine(-.55, .18, [0, 0, 1]), optics: machine(-.6, .55),
  helicopter: machine(.62, .16), excavator: machine(.5, .2), robot: machine(-.4, .16),
  scatter: machine(.2, .1),
  drawers: { ...machine(0, .36), dist: 5.2, fov: .8, spin: 0, roll: 0, loose: .01, fog: 1 },
  register: { axis: [0, 1, 0], yaw: 0, pitch: 0, dist: 9.4, fov: .62, spin: 0, roll: 0, loose: 0, fog: 0, flat: 1 },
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
  // Fewer points on a phone, each a little larger, for the same coverage.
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
  const columns = aspect > 1.4 ? 30 : aspect > 1.05 ? 25 : aspect > .8 ? 20 : 15;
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
uniform float mixing, aspect, time, sheet, drift, picked, pickAmount, stretch, verdict; uniform vec2 lot;
uniform vec3 axisA, axisB;
uniform vec2 fan;
out vec3 spot; out vec2 uv; out float light, along, far, spin; flat out float code, row;
vec3 shelf(vec3 p, vec4 habit){
  if(habit.z>.5) p.z = mod(p.z + drift - 4., ${DEPTH}.) - ${DEPTH - 4}.;
  if(habit.w>.5) p.y *= stretch;
  return p;
}
void main(){
  float m = clamp(mixing*1.4 - noise.x*.4, 0., 1.);
  m = m*m*m*(m*(m*6.-15.)+10.);
  float air = sin(3.14159*m);
  vec3 a = rotA*shelf(posA.xyz,habitA), b = rotB*shelf(posB.xyz,habitB);
  vec3 na = rotA*nrmA.xyz, nb = rotB*nrmB.xyz;
  vec3 wild = noise.yzw*2.-1.;
  vec4 habit = mix(habitA,habitB,m), lens = mix(lensA,lensB,smoothstep(0.,1.,mixing));
  vec3 p = mix(a,b,m) + air*wild*vec3(1.1,.8,1.3);
  vec3 n = normalize(mix(na,nb,m) + wild*(habit.y + air*.8) + vec3(0.,0.,1e-4));
  float size = sheet*mix(posA.w,posB.w,m);
  float ao = mix(nrmA.w,nrmB.w,m);
  bool pick = float(gl_InstanceID)==picked;
  if(pick){ n = normalize(mix(n,vec3(0.,0.,1.),pickAmount*.9)); p.z += pickAmount*.5; size *= 1.+pickAmount*mix(.7,.3,habit.w); }
  // Along the axis on a case, outward on a face: blades and rings line up.
  vec3 ua = axisA-na*dot(axisA,na), ub = axisB-nb*dot(axisB,nb);
  if(length(ua)<.45) ua = a-axisA*dot(a,axisA);
  if(length(ub)<.45) ub = b-axisB*dot(b,axisB);
  vec3 up = normalize(mix(normalize(ua+1e-4),normalize(ub+1e-4),m)+vec3(0.,1e-3,0.));
  if(pick) up = mix(up,vec3(0.,1.,0.),pickAmount);
  if(abs(dot(n,up))>.97) up = vec3(.1,.2,-1.);
  vec3 x = normalize(cross(up,n)), y = cross(n,x);
  float roll = (noise.w-.5)*habit.x + air*(noise.y-.5)*2.;
  x = x*cos(roll)+y*sin(roll); y = cross(n,x);
  vec2 c = corner-.5;
  vec3 at = p + mix((x*c.x*.78 + y*c.y)*size, (x*c.x*lot.x + y*c.y*lot.y)*size/sheet/1.62, habit.w);
  float depth = lens.x-at.z;
  gl_Position = vec4(at.x*lens.y/aspect+lens.z*depth, at.y*lens.y+lens.w*depth, (depth-24.)/24.*depth, depth);
  if(depth<.25) gl_Position = vec4(2.,2.,2.,1.);
  vec3 eye = normalize(vec3(0.,0.,lens.x)-at);
  if(dot(n,eye)<0.) n = -n;
  // A hard key from the upper left, a cold rim from behind, darkness elsewhere.
  float key = max(0., dot(n, normalize(vec3(-.62,.7,.5))));
  float rim = pow(1.-max(0.,dot(n,eye)), 2.4);
  float body = (.075 + .98*pow(key,1.35) + .42*rim)*mix(.3,1.12,smoothstep(.05,.8,ao));
  light = mix(body, 1., max(habit.w, pick?pickAmount*.9:0.));
  light *= 1.-habit.z*smoothstep(5.,27.,depth);
  light *= 1.-air*.35;
  // How far along the machine this is, for the scan that travels through it.
  along = dot(mix(posA.xyz,posB.xyz,m), vec3(1.,0.,0.))*.16+.5;
  far = clamp((depth-11.)/8.,0.,1.);
  spot = at*rotA; spin = m<.01 ? fan.x : m>.99 ? fan.y : 0.;
  if(m>.5) spot = at*rotB;
  uv = vec2(corner.x,1.-corner.y); row = habit.z*step(.02,1.-air)*(1.+floor(noise.y*3.99));
  // 0 is a machine. Lots are 1 unread, 2 clear, 3 failed, 4 passed a retest, 5 unverified.
  float read = smoothstep(-.02,.02, verdict*1.1 - (at.x*lens.y/aspect/depth*.5+.5));
  code = habit.w>.92 ? 1. + step(.5,read)*(1.+min(status,3.)) : 0.;
}`;

const plates = /* glsl */`#version 300 es
precision highp float;
uniform float time;
in vec3 spot; in vec2 uv; in float light, along, far, spin; flat in float code, row;
out vec4 color;
void main(){
  float l = clamp(light,0.,1.);
  // The engine's fan: swept blades turning about the shaft.
  float r = length(spot.yz);
  if(spin>.5 && spot.x<-1.55 && r<1.34 && r>.34){
    float turn = atan(spot.z,spot.y)*16. + r*3.4 + time*2.2, blade = sin(turn);
    l = mix(.03, .2+.62*smoothstep(1.34,.5,r)*.5+.5*smoothstep(.2,1.,blade), smoothstep(-.35,.15,blade));
  }
  // In the archive each plate carries a few lines of writing.
  if(row>.5){
    float lines = step(.42, fract(uv.y*(6.+row*2.))), ends = step(uv.x, .55+.4*fract(floor(uv.y*(6.+row*2.))*.37*row));
    float edge = step(.47, max(abs(uv.x-.5),abs(uv.y-.5)));
    l = min(1., l*1.5)*(uv.y<.07 ? 1. : max(edge*.7, .05+.62*lines*ends*step(.08,uv.x)));
  }
  color = vec4(l, code/8., clamp(along,0.,1.), .5+far*.5);
}`;

const screen = /* glsl */`#version 300 es
void main(){ gl_Position = vec4(vec2(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1.),0.,1.); }`;

const shared = /* glsl */`
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }`;

/** Picks a character for every cell. */
const typist = /* glsl */`#version 300 es
precision highp float;
uniform sampler2D plates, shapes;
uniform vec2 grid;
uniform float time, scan, rain, glyphs, churn, calm, quiet;
uniform vec3 pointer; uniform vec2 cell; uniform vec4 codes;
out vec4 color;
${shared}
void main(){
  vec2 at = floor(gl_FragCoord.xy);
  float part[6]; float nearest = 1., farthest = 0.; float sum = 0., cover = 0., top = 0., along = 0.;
  for(int i=0;i<6;i++){
    vec2 o = vec2(float(i%2), float(i/2));
    vec2 uv = (at + (o*vec2(.5,1./3.)+vec2(.25,1./6.)))/grid;
    vec4 t = texture(plates, uv);
    part[i] = t.r; sum += t.r; cover += step(.3,t.a); if(t.a>.3){ nearest=min(nearest,t.a); farthest=max(farthest,t.a); } top = max(top,t.r); along += t.b;
  }
  sum /= 6.; along /= max(cover,.001); cover /= 6.;
  float code = floor(texture(plates,(at+.5)/grid).g*8.+.5);
  vec2 away = ((at+.5)/grid*2.-1.-pointer.xy)*grid*cell;
  float near = exp(-dot(away,away)/16000.)*pointer.z;
  float beat = calm>.5 ? 0. : floor(time*11.+hash(at)*7.);
  float flicker = hash(at+beat*.37);

  if(cover<.12){
    // Empty space: old records falling past, kept faint.
    float column = hash(vec2(at.x,3.)), speed = mix(2.,7.,hash(vec2(at.x,8.)));
    float fall = fract((at.y/grid.y) + (calm>.5?0.:time*speed/grid.y) + column*9.);
    float drop = step(.72,column)*pow(1.-fall,7.)*rain*mix(quiet,1.,smoothstep(.34,.6,at.x/grid.x));
    float letter = floor(hash(vec2(at.x, at.y+floor(time*1.5*step(.9,hash(at)))))*(glyphs-1.))+1.;
    float glow = drop*.3 + near*.16*step(.55,flicker);
    color = vec4(glow>.02?letter/255.:0., glow, 0., 0.);
    return;
  }
  if(code>.5){
    float mark = code<1.5?codes.x : code<2.5?codes.x : code<3.5?codes.y : code<4.5?codes.z : codes.w;
    float bright = code<1.5?.5 : code<2.5?.4 : code<3.5?1. : code<4.5?.86 : .62;
    color = vec4(mark/255., bright, code/8., 1.);
    return;
  }
  // The scan: a bright plane with a short wake behind it.
  float gap = scan-along;
  float wake = gap>0. ? exp(-gap*9.) : 0., front = exp(-gap*gap*2600.);
  // Where one part of the machine stands in front of another, draw the edge.
  float edge = smoothstep(.022,.07,farthest-nearest);
  float lift = edge*.34 + wake*.22 + front*.75 + near*.3;
  float best = 1e9, pick = 0.;
  float strong = max(top,.001);
  vec2 want[3];
  for(int i=0;i<3;i++) want[i] = vec2(part[i*2],part[i*2+1]);
  for(int i=0;i<3;i++) want[i] = pow(want[i]/strong,vec2(1.7))*pow(strong,.82);
  float grain = (hash(at+17.)-.5)*.16 + (flicker-.5)*(churn*.5+near*.5+front*.8);
  for(float g=0.;g<glyphs;g++){
    float miss = (hash(vec2(g,at.x*3.1+at.y))-.5)*.05;
    for(int i=0;i<3;i++){
      vec2 ink = texelFetch(shapes,ivec2(int(g),i),0).rg;
      vec2 d = ink-clamp(want[i]*.96+grain+lift*.35,0.,1.); miss += dot(d,d);
    }
    if(miss<best){ best = miss; pick = g; }
  }
  color = vec4(pick/255., clamp(pow(sum,.7)*.94+.1+lift,0.,1.), 0., 1.);
}`;

const print = /* glsl */`#version 300 es
precision highp float;
uniform sampler2D cells, atlas, glow;
uniform vec2 grid, cell; uniform float tall;
uniform vec3 ground, deep, flow, ice;
out vec4 color;
void main(){
  vec2 from = vec2(gl_FragCoord.x, tall-gl_FragCoord.y), where = floor(from/cell), inside = from-where*cell;
  where.y = grid.y-1.-where.y;
  vec4 c = where.y<0. ? vec4(0.) : texelFetch(cells, ivec2(where), 0);
  float glyph = floor(c.r*255.+.5);
  float ink = texelFetch(atlas, ivec2(glyph*cell.x+inside.x, inside.y), 0).r;
  float b = c.g;
  vec3 tint = b<.5 ? mix(deep,flow,b*2.) : mix(flow,ice,pow((b-.5)*2.,1.3));
  vec4 near = textureLod(glow, vec2(from.x/cell.x, grid.y-from.y/cell.y)/grid, 2.6);
  float haze = near.g*near.a;
  color = vec4(ground + flow*haze*.17 + tint*ink, 1.);
}`;

/** Dark to dense, with the strokes an outline needs. The first one is a space. */
const GLYPHS = [..." .,:;'-_~=+*^/\\|!()[]{}<>irjtfl1xvzncsuoeaJCLYTUXZ0O6935SPAVDQRNHKEGBW8M#%&@$?"];

/** The glyph atlas, and how much ink each glyph has in six parts of its cell. */
function drawGlyphs(family: string, w: number, h: number) {
  const art = document.createElement("canvas");
  art.width = w * GLYPHS.length; art.height = h;
  const c = art.getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = "#000"; c.fillRect(0, 0, art.width, h);
  c.fillStyle = "#fff"; c.textBaseline = "alphabetic"; c.font = `${Math.round(w / 7 * 11)}px ${family}`;
  GLYPHS.forEach((glyph, i) => {
    c.save(); c.beginPath(); c.rect(i * w, 0, w, h); c.clip();
    c.fillText(glyph, i * w, Math.round(h * .77)); c.restore();
  });
  const pixels = c.getImageData(0, 0, art.width, h).data, shapes = new Uint8Array(GLYPHS.length * 3 * 4), ink: number[] = [];
  GLYPHS.forEach((_, i) => {
    for (let part = 0; part < 6; part++) {
      const x0 = i * w + (part % 2) * w / 2, y0 = Math.floor(part / 2) * h / 3;
      let sum = 0, n = 0;
      for (let y = Math.floor(y0); y < y0 + h / 3; y++) for (let x = Math.floor(x0); x < x0 + w / 2; x++) { sum += pixels[(y * art.width + x) * 4]; n++; }
      ink[i * 6 + part] = sum / n / 255;
    }
  });
  const most = Math.max(...ink);
  // Row 0 is the bottom of the cell, as the plates are drawn.
  ink.forEach((v, k) => { const i = Math.floor(k / 6), part = k % 6; shapes[((2 - Math.floor(part / 2)) * GLYPHS.length + i) * 4 + part % 2] = Math.min(255, v / most * 255); });
  return { art, shapes };
}

const rotation = (yaw: number, pitch: number) => {
  const [c, s, C, S] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  return [c, S * s, -C * s, 0, C, S, s, -S * c, C * c];
};

export interface Frame {
  from: SceneName; to: SceneName; mix: number; time: number;
  /** Normalized screen offset for the pair, desktop and phone layouts differ. */
  shiftA: [number, number]; shiftB: [number, number];
  zoomA?: number; zoomB?: number;
  yaw: number; tilt: number; drift: number; verdict: number;
  pointer: [number, number, number]; picked: number; pickAmount: number;
  /** Row spacing of the register, so lots land on whole characters. */
  stretch?: number; lot?: [number, number]; rain?: number; quiet?: number; calm?: boolean;
}

export function createCloud(canvas: HTMLCanvasElement, count: number, family: string) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const build = (v: string, f: string) => {
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program), ...(gl.getAttachedShaders(program) ?? []).map(s => gl.getShaderInfoLog(s)));
      return null;
    }
    const places = new Map<string, WebGLUniformLocation | null>();
    return {
      use: () => gl.useProgram(program),
      u: (name: string) => {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
        return places.get(name)!;
      },
    };
  };
  const shape = build(vertex, plates), type = build(screen, typist), ink = build(screen, print);
  if (!shape || !type || !ink) return null;

  const noise = new Float32Array(count * 4);
  let seed = 9;
  for (let i = 0; i < noise.length; i++) { seed = (seed * 48271) % 2147483647; noise[i] = seed / 2147483647; }
  const every = Math.floor(count / LOTS.length), status = new Float32Array(count);
  LOTS.forEach((lot, i) => { status[i * every] = STATUS[lot.status]; });

  const blank = gl.createVertexArray(), vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buffer = (data: Float32Array) => {
    const made = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, made); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return made;
  };
  const instanced = (at: number, size: number, stride = 0, offset = 0) => {
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset); gl.vertexAttribDivisor(at, 1);
  };
  buffer(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  buffer(noise); instanced(5, 4);
  buffer(status); instanced(6, 1);

  const scenes = new Map<SceneName, { data: Float32Array; buffer: WebGLBuffer | null }>();
  const add = (name: SceneName, data: Float32Array) => {
    const old = scenes.get(name); if (old) gl.deleteBuffer(old.buffer);
    scenes.set(name, { data, buffer: buffer(data) });
  };
  let aspect = 1, pair = "", gridShape = "", cw = 7, ch = 12, columns = 1, lines = 1;

  const texture = (filter: number) => {
    const made = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, made);
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    return made;
  };
  const lit = texture(gl.LINEAR), typed = texture(gl.LINEAR), atlas = texture(gl.NEAREST), shapes = texture(gl.NEAREST);
  gl.bindTexture(gl.TEXTURE_2D, typed); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const litTarget = gl.createFramebuffer(), typedTarget = gl.createFramebuffer(), depth = gl.createRenderbuffer();
  const SCALE = [4, 6];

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
      const { columns: across } = registerGrid(aspect);
      if (gridShape !== String(across)) { add("register", register(count, aspect)); gridShape = String(across); pair = ""; }
    },
    /** `step` is how many device pixels one pixel of the typeface covers. */
    resize(width: number, height: number, ratio: number, step: number) {
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      cw = 7 * step; ch = 12 * step;
      columns = Math.ceil(canvas.width / cw); lines = Math.ceil(canvas.height / ch);
      // The grid can overhang the canvas by part of a cell. Everything is laid out on the grid.
      aspect = columns * cw / (lines * ch);
      const w = columns * SCALE[0], h = lines * SCALE[1];
      const { art, shapes: table } = drawGlyphs(family, cw, ch);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.bindTexture(gl.TEXTURE_2D, atlas); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, art);
      gl.bindTexture(gl.TEXTURE_2D, shapes); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, GLYPHS.length, 3, 0, gl.RGBA, gl.UNSIGNED_BYTE, table);
      gl.bindTexture(gl.TEXTURE_2D, lit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindTexture(gl.TEXTURE_2D, typed); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, columns, lines, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, litTarget);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, lit, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
      gl.bindFramebuffer(gl.FRAMEBUFFER, typedTarget);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, typed, 0);
      if (scenes.has("register")) this.fit();
    },
    /** Characters across and down, and the shape they cover. */
    grid: () => ({ columns, lines, aspect, overX: columns * cw / canvas.width, overY: lines * ch / canvas.height }),
    draw(f: Frame) {
      const a = scenes.get(f.from), b = scenes.get(f.to);
      if (!a || !b) return false;
      gl.bindVertexArray(vao);
      if (pair !== f.from + f.to) {
        for (const [at, scene] of [[1, a], [3, b]] as const) {
          gl.bindBuffer(gl.ARRAY_BUFFER, scene.buffer);
          instanced(at, 4, STRIDE * 4, 0); instanced(at + 1, 4, STRIDE * 4, 16);
        }
        pair = f.from + f.to;
      }
      const A = looks[f.from], B = looks[f.to];
      const turn = (look: Look) => rotation(look.yaw + f.yaw * look.spin, look.pitch + f.tilt * look.spin);

      gl.bindFramebuffer(gl.FRAMEBUFFER, litTarget);
      gl.viewport(0, 0, columns * SCALE[0], lines * SCALE[1]);
      gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      shape.use();
      gl.uniformMatrix3fv(shape.u("rotA"), false, turn(A));
      gl.uniformMatrix3fv(shape.u("rotB"), false, turn(B));
      const axis = (look: Look, r: number[]) => [0, 1, 2].map(i => r[i] * look.axis[0] + r[3 + i] * look.axis[1] + r[6 + i] * look.axis[2]) as RGB;
      gl.uniform3f(shape.u("axisA"), ...axis(A, turn(A)));
      gl.uniform3f(shape.u("axisB"), ...axis(B, turn(B)));
      const focal = (look: Look, zoom = 1) => zoom / Math.tan(look.fov / 2);
      gl.uniform4f(shape.u("lensA"), A.dist, focal(A, f.zoomA), ...f.shiftA);
      gl.uniform4f(shape.u("lensB"), B.dist, focal(B, f.zoomB), ...f.shiftB);
      gl.uniform4f(shape.u("habitA"), A.roll, A.loose, A.fog, A.flat);
      gl.uniform4f(shape.u("habitB"), B.roll, B.loose, B.fog, B.flat);
      gl.uniform2f(shape.u("fan"), +(f.from === "turbofan"), +(f.to === "turbofan"));
      for (const [name, value] of Object.entries({ mixing: f.mix, aspect, time: f.time, sheet: .142, drift: f.drift, picked: f.picked, pickAmount: f.pickAmount, verdict: f.verdict, stretch: f.stretch ?? 1 })) gl.uniform1f(shape.u(name), value);
      gl.uniform2f(shape.u("lot"), ...(f.lot ?? [.2, .2]));
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);

      gl.bindVertexArray(blank); gl.disable(gl.DEPTH_TEST);
      const bind = (unit: number, made: WebGLTexture | null) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, made); };
      gl.bindFramebuffer(gl.FRAMEBUFFER, typedTarget); gl.viewport(0, 0, columns, lines);
      type.use(); bind(0, lit); bind(1, shapes);
      gl.uniform1i(type.u("plates"), 0); gl.uniform1i(type.u("shapes"), 1);
      gl.uniform2f(type.u("grid"), columns, lines); gl.uniform2f(type.u("cell"), 3.5, 6);
      gl.uniform3f(type.u("pointer"), ...f.pointer);
      const moving = f.from === f.to ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, f.mix)));
      for (const [name, value] of Object.entries({ time: f.time, scan: f.calm ? -9 : (f.time % 6.5) / 6.5 * 1.9 - .3, rain: (f.rain ?? 1) * (f.to === "register" ? 1 - Math.min(1, f.mix * 1.5) : 1), glyphs: GLYPHS.length, quiet: f.quiet ?? 1, churn: moving, calm: f.calm ? 1 : 0 })) gl.uniform1f(type.u(name), value);
      gl.uniform4f(type.u("codes"), ...(["=", "#", "%", "?"].map(mark => GLYPHS.indexOf(mark)) as [number, number, number, number]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, typed); gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
      ink.use(); bind(0, typed); bind(1, atlas);
      gl.uniform1i(ink.u("cells"), 0); gl.uniform1i(ink.u("glow"), 0); gl.uniform1i(ink.u("atlas"), 1);
      gl.uniform2f(ink.u("grid"), columns, lines); gl.uniform2f(ink.u("cell"), cw, ch); gl.uniform1f(ink.u("tall"), canvas.height);
      for (const [name, value] of Object.entries({ ground: VOID, deep: hex("#14307f"), flow: hex("#3a73ff"), ice: hex("#eaf1ff") })) gl.uniform3f(ink.u(name), ...value);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.activeTexture(gl.TEXTURE0);
      return true;
    },
    /** The front-most plate under a point, in normalized screen units. */
    pick(name: SceneName, x: number, y: number, f: Frame, second: boolean, held = -1) {
      const scene = scenes.get(name), look = looks[name];
      // `held` follows a plate already in hand instead of searching again.
      if (!scene || look.fog) return null;
      const r = rotation(look.yaw + f.yaw * look.spin, look.pitch + f.tilt * look.spin);
      const focal = (second ? f.zoomB ?? 1 : f.zoomA ?? 1) / Math.tan(look.fov / 2), [sx, sy] = second ? f.shiftB : f.shiftA;
      const reach = look.flat ? .034 * (focal / 3.12) : .03, stretch = look.flat ? f.stretch ?? 1 : 1;
      let best = -1, rank = -Infinity, at = [0, 0];
      const { data } = scene;
      for (let i = held < 0 ? 0 : held; i < (held < 0 ? count : held + 1); i++) {
        const o = i * STRIDE;
        if (!data[o + 3]) continue;
        const [px, py, pz] = [data[o], data[o + 1] * stretch, data[o + 2]];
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
      for (const made of [lit, typed, atlas, shapes]) gl.deleteTexture(made);
      gl.deleteFramebuffer(litTarget); gl.deleteFramebuffer(typedTarget); gl.deleteRenderbuffer(depth);
    },
  };
}
export type Cloud = NonNullable<ReturnType<typeof createCloud>>;
