/**
 * Draws machines as holograms: inked edges over a dark glass body, marks of light
 * for old records that stream into the part they describe.
 *
 * Raw WebGL 2, no library. The scene is drawn into a multisampled buffer
 * (floor, body, visible lines, hidden lines, page trails, pages), then copied to
 * the screen with a soft bloom read from the buffer's own mip levels.
 * Machines come from `scripts/records/bake.mts`, which also names their parts.
 */
import { LOTS, STATUS } from "./lots";

export type Machine = "turbofan" | "scanner" | "rotor" | "optics" | "helicopter" | "excavator" | "robot";
export const MACHINES: Machine[] = ["turbofan", "scanner", "rotor", "optics", "helicopter", "excavator", "robot"];
type Vec3 = [number, number, number];

export const looks: Record<Machine, { yaw: number; pitch: number; axis: Vec3; turn: number }> = {
  turbofan: { yaw: .6, pitch: .2, axis: [1, 0, 0], turn: .32 },
  scanner: { yaw: -.62, pitch: .24, axis: [0, 1, 0], turn: 0 },
  rotor: { yaw: -.62, pitch: .16, axis: [0, 0, 1], turn: .12 },
  optics: { yaw: -.6, pitch: .4, axis: [0, 1, 0], turn: 0 },
  helicopter: { yaw: .62, pitch: .2, axis: [0, 1, 0], turn: .7 },
  excavator: { yaw: .5, pitch: .2, axis: [0, 1, 0], turn: 0 },
  robot: { yaw: -.4, pitch: .16, axis: [0, 1, 0], turn: 0 },
};
export const PAGES = LOTS.length, DIST = 15, FOV = .385, FOCAL = 1 / Math.tan(FOV / 2), FLOOR = -2.75;
/** Where the turbofan's fan sits along its axis. */
const MOUTH = -2.3;

/* ---------- machine files ---------- */
interface Model {
  parts: string[]; hub: Vec3; drift: Vec3;
  /** position, direction out, normal and spin, part: 32 bytes a vertex. */
  body: ArrayBuffer; index: Uint32Array<ArrayBuffer>;
  /** two ends, direction out, then weight, spin and part: 40 bytes a line. */
  lines: ArrayBuffer;
  /** A sample of vertices kept for pointing: position, direction out, part. */
  samples: Float32Array;
}
const files = new Map<Machine, Promise<Model>>();
export function load(kind: Machine) {
  let file = files.get(kind);
  if (!file) {
    file = fetch(`/records/${kind}.bin`).then(async response => {
      if (!response.ok) throw new Error(`records/${kind}: ${response.status}`);
      return unpack(await response.arrayBuffer());
    });
    file.catch(() => files.delete(kind));
    files.set(kind, file);
  }
  return file;
}

/** Lays every copy of every piece out flat, so a machine is two draw calls. */
export function unpack(file: ArrayBuffer): Model {
  const size = new DataView(file).getUint32(0, true);
  const { parts, hub, drift, pieces } = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, size))) as { parts: string[]; hub: Vec3; drift: Vec3; pieces: number[][] };
  const sum = (f: (p: number[]) => number) => pieces.reduce((total, piece) => total + f(piece), 0);
  const points = sum(([n, v]) => n * v), strokes = sum(([n, , , l]) => n * l);
  const body = new ArrayBuffer(points * 32), bodyF = new Float32Array(body), bodyB = new Int8Array(body);
  const lines = new ArrayBuffer(strokes * 40), lineF = new Float32Array(lines), lineB = new Uint8Array(lines);
  const index = new Uint32Array(sum(([n, , i]) => n * i)), samples: number[] = [], every = Math.max(1, Math.round(points / 9000));
  let at = 4 + size, v0 = 0, i0 = 0, l0 = 0;
  for (const [copies, count, indices, strokeCount, spins, part] of pieces) {
    const m = new Float32Array(file, at, copies * 15), pos = new Int16Array(file, at += copies * 60, count * 3);
    const ends = new Int16Array(file, at += count * 6, strokeCount * 6), tri = new Uint16Array(file, at += strokeCount * 12, indices);
    const normal = new Int8Array(file, at += indices * 2, count * 3), weight = new Uint8Array(file, at += count * 3, strokeCount);
    at += strokeCount; at += (4 - at % 4) % 4;
    for (let c = 0; c < copies; c++) {
      const o = c * 15;
      const put = (out: Float32Array, to: number, from: Int16Array, k: number) => {
        const x = from[k] / 32767, y = from[k + 1] / 32767, z = from[k + 2] / 32767;
        for (let d = 0; d < 3; d++) out[to + d] = m[o + d] * x + m[o + 3 + d] * y + m[o + 6 + d] * z + m[o + 9 + d];
      };
      // Normals lose the scale the position matrix carries.
      const scale = [0, 3, 6].map(k => m[o + k] ** 2 + m[o + k + 1] ** 2 + m[o + k + 2] ** 2 || 1);
      for (let i = 0; i < count; i++) {
        const f = (v0 + i) * 8, [nx, ny, nz] = [normal[i * 3] / scale[0], normal[i * 3 + 1] / scale[1], normal[i * 3 + 2] / scale[2]];
        put(bodyF, f, pos, i * 3);
        bodyF[f + 3] = m[o + 12]; bodyF[f + 4] = m[o + 13]; bodyF[f + 5] = m[o + 14];
        const n = [0, 1, 2].map(d => m[o + d] * nx + m[o + 3 + d] * ny + m[o + 6 + d] * nz), long = Math.hypot(...n) || 1;
        for (let d = 0; d < 3; d++) bodyB[f * 4 + 24 + d] = n[d] / long * 127;
        bodyB[f * 4 + 27] = spins; bodyB[f * 4 + 28] = part;
        if ((v0 + i) % every === 0) samples.push(bodyF[f], bodyF[f + 1], bodyF[f + 2], m[o + 12], m[o + 13], m[o + 14], part, spins);
      }
      for (let i = 0; i < indices; i++) index[i0 + i] = v0 + tri[i];
      for (let i = 0; i < strokeCount; i++) {
        const f = (l0 + i) * 10;
        put(lineF, f, ends, i * 6); put(lineF, f + 3, ends, i * 6 + 3);
        lineF[f + 6] = m[o + 12]; lineF[f + 7] = m[o + 13]; lineF[f + 8] = m[o + 14];
        lineB[f * 4 + 36] = weight[i]; lineB[f * 4 + 37] = spins; lineB[f * 4 + 38] = part;
      }
      v0 += count; i0 += indices; l0 += strokeCount;
    }
  }
  return { parts, hub, drift, body, index, lines, samples: new Float32Array(samples) };
}

/* ---------- shaders ---------- */
const head = /* glsl */`#version 300 es
precision highp float;
uniform mat3 turn; uniform vec4 lens;   // aspect, focal length, offset x, offset y
uniform vec3 hub, drift, axis; uniform float angle, explode, time, parts;
uniform float lit[16], sent[16];          // light on each part, progress of the records on their way to it
vec4 project(vec3 v){
  float d = ${DIST.toFixed(1)}-v.z;
  return vec4(v.x*lens.y/lens.x+lens.z*d, v.y*lens.y+lens.w*d, (41.*d-80.)/39., d);
}
vec3 about(vec3 p, float spin){
  if(spin<.5) return p;
  float c = cos(angle), s = sin(angle);
  return p*c + cross(axis,p)*s + axis*dot(axis,p)*(1.-c);
}
/** Parts leave one after another. Kept in step with unfold() below. */
float unfold(float part){
  float t = clamp(min(explode,1.)*1.4-.4*part/max(1.,parts-1.),0.,1.);
  return t*t*(3.-2.*t)+max(0.,explode-1.);
}
vec3 placed(vec3 p, vec3 away, float spin, float part){
  float e = unfold(part);
  return spin<.5 ? p+away*e : about(p-hub,spin)+hub + (about(away-drift,spin)+drift)*e;
}`;

const bodyVertex = /* glsl */`${head}
layout(location=0) in vec3 pos; layout(location=1) in vec3 away; layout(location=2) in vec4 normal; layout(location=3) in float part;
out vec3 n, v; out float high, lamp;
void main(){
  v = turn*placed(pos,away,normal.w*127.,part); n = turn*about(normal.xyz,normal.w*127.); high = pos.y;
  lamp = lit[int(part+.5)];
  gl_Position = project(v);
}`;
const bodyFragment = /* glsl */`#version 300 es
precision highp float;
in vec3 n, v; in float high, lamp; uniform float front, fade; uniform vec3 flow; out vec4 color;
void main(){
  if(high>front) discard;
  vec3 eye = normalize(vec3(0.,0.,${DIST.toFixed(1)})-v), m = normalize(n);
  float face = abs(dot(m,eye)), rim = pow(1.-face,2.6);
  float key = max(0.,dot(face>0.&&dot(m,eye)<0.?-m:m, normalize(vec3(-.5,.75,.45))));
  float l = .03+.085*key*key+.36*rim + lamp*(.1+.24*key) + .9*exp(-(front-high)*9.)*step(front,3.1);
  color = vec4(vec3(.02,.035,.07)*.6+flow*l, 1.)*fade*.9;
}`;

/** Which part is under the pointer: the body again, in flat part numbers. */
const pickVertex = /* glsl */`${head}
layout(location=0) in vec3 pos; layout(location=1) in vec3 away; layout(location=2) in vec4 normal; layout(location=3) in float part;
flat out float id;
void main(){ gl_Position = project(turn*placed(pos,away,normal.w*127.,part)); id = part+1.; }`;
const pickFragment = /* glsl */`#version 300 es
precision highp float; flat in float id; out vec4 color; void main(){ color = vec4(id/255.,0.,0.,1.); }`;

const lineVertex = /* glsl */`${head}
layout(location=0) in vec3 a; layout(location=1) in vec3 b; layout(location=2) in vec3 away; layout(location=3) in vec4 kind;
uniform vec2 size; uniform float width, scan, focus;
out float side, level, high, warm;
void main(){
  float part = floor(kind.z*255.+.5);
  vec3 va = turn*placed(a,away,kind.y*255.,part), vb = turn*placed(b,away,kind.y*255.,part);
  vec4 pa = project(va), pb = project(vb);
  bool end = gl_VertexID>1; float s = gl_VertexID%2==0 ? -1. : 1.;
  vec2 dir = (pb.xy/pb.w-pa.xy/pa.w)*size; dir = length(dir)<1e-4 ? vec2(1.,0.) : normalize(dir);
  float mine = lit[int(part)];
  float w = width*(1.+mine*.5)*mix(.8,1.1,kind.x);
  vec4 p = end?pb:pa; vec3 v = end?vb:va;
  p.xy += (vec2(-dir.y,dir.x)*s + dir*(end?.35:-.35))*(w+1.)/size*p.w*2.;
  gl_Position = p; side = s*(w+1.); high = end?b.y:a.y;
  float near = smoothstep(-3.2,2.8,v.z);
  float pass = exp(-pow((high-scan)*3.2,2.));
  level = kind.x*kind.x*mix(.28,.86,near)*(1.-.5*focus*(1.-mine)) + pass*.28*kind.x + mine*.3*mix(.5,1.,kind.x);
  warm = clamp(mine*.85 + pass*.6 + near*.22*kind.x, 0., 1.);
}`;
const lineFragment = /* glsl */`#version 300 es
precision highp float;
in float side, level, high, warm; uniform float front, fade, width, hidden; uniform vec3 flow, soft, ice; out vec4 color;
void main(){
  if(high>front) discard;
  float edge = front<3.1 ? exp(-(front-high)*5.) : 0.;
  float a = smoothstep(width+1.,max(0.,width-.6),abs(side));
  float l = (level+edge)*a*fade*hidden;
  color = vec4(mix(mix(flow,soft,min(1.,level*1.1)),ice,clamp(warm+edge,0.,1.))*l, 0.);
}`;

/**
 * The archive is a dial of light around the machine: every mark is one record,
 * and each part owns the marks beside it. When a part is asked about, its marks
 * lift off as sparks and sweep around into it. `sent` says how far along they are.
 */
const flight = /* glsl */`
layout(location=1) in vec4 home; layout(location=2) in vec3 target; layout(location=3) in vec3 away; layout(location=4) in vec2 lot; layout(location=5) in float status; layout(location=6) in vec3 tag;
uniform float feed, gather, columns; uniform vec4 cell; uniform float tilt, read;
float course(){ return (sent[int(tag.x+.5)]-home.w*.55)/.5; }
float aloft(){ float u = clamp(course(),0.,1.); return u*u*(3.-2.*u); }
vec3 along(float u){
  // Lifted a third of the way around the machine, so a stream sweeps in instead of jumping.
  vec2 w = mat2(.45,.89,-.89,.45)*home.xz;
  vec3 t = placed(target,away,tag.y,tag.x), a = vec3(w.x*1.02,home.y+1.5+.5*home.w,w.y*1.02), b = t+normalize(t*vec3(.35,1.,1.)+vec3(0.,-.4,.02))*1.5;
  float i = 1.-u; return home.xyz*i*i*i + a*3.*i*i*u + b*3.*i*u*u + t*u*u*u;
}`;
const pageVertex = /* glsl */`${head}
layout(location=0) in vec2 corner;${flight}
uniform float count, quiet;
// Keeps records off the headline: the lower left, or the whole foot of a tall screen.
float hush(vec2 on){ return quiet>1. ? (quiet-1.)*(1.-smoothstep(-.32,.02,on.y))*.95 : lens.x>1.05 ? quiet*(1.-smoothstep(-.12,.12,on.x))*(1.-smoothstep(0.,.3,on.y))*.93 : 0.; }
out vec2 uv; out float glow, block, sweep, spark; flat out float mark;
void main(){
  float back = smoothstep(1.5,1.95,sent[int(tag.x+.5)]), u = back>0. ? 0. : aloft()*feed;
  // The lots are laid down in a wave, left to right.
  float m = clamp(gather*1.6-(lot.x/columns+.5)*.5-home.w*.1,0.,1.); m = m*m*m*(m*(m*6.-15.)+10.);
  vec2 q = corner-.5;
  float ring = length(home.xz), swell = .5+.5*sin(tag.z*5.+ring*2.)*sin(tag.z*3.-ring);
  float asked = lit[int(tag.x+.5)], gone = aloft()>0.&&back<1. ? back : 1.;
  float tall = (.1+.34*swell*swell+.1*home.w)*(1.+.5*asked)*feed*gone;
  spark = smoothstep(0.,.1,u);
  vec3 mark3 = turn*vec3(0.,(q.y+.5)*tall,0.)+vec3(q.x*.034,0.,0.);
  vec3 p = turn*along(u) + mix(mark3, vec3(q*mix(.1,.17,home.w),0.), spark);
  // In the register every page stands for one lot.
  vec2 g = lot*cell.xy; float st = sin(tilt), ct = cos(tilt);
  float across = (lot.x*cell.x+cell.z)/(cell.x*16.)*.5+.5;
  sweep = clamp((read*1.25-across)*9.,0.,1.);
  float up = status>.5&&status<2.5 ? sweep*.34 : 0.;
  vec2 f = g+q*cell.xy*vec2(.8,.78);
  vec3 r = vec3(f.x+cell.z, f.y*ct+cell.w+up*st, -f.y*st+up*ct);
  float air = sin(3.14159*m);
  p = mix(p,r,m)+air*vec3(0.,.5+.3*home.w,1.3+.5*home.w);
  gl_Position = project(p);
  if(float(gl_InstanceID)>=count && gather<.001) gl_Position = vec4(2.,2.,2.,1.);
  uv = corner; block = m; mark = status;
  vec2 on = gl_Position.xy/gl_Position.w;
  float still = mix(.3,.95,smoothstep(-5.,4.,p.z))*(1.+.9*asked);
  float seen = u<=0. ? still : mix(still,1.,smoothstep(0.,.12,u))*(1.-smoothstep(.95,1.,u));
  seen = seen*(1.-hush(on));
  glow = mix(seen*feed, 1., m);
}`;
const pageFragment = /* glsl */`#version 300 es
precision highp float;
in vec2 uv; in float glow, block, sweep, spark; flat in float mark; uniform vec3 flow, soft, ice; uniform float pick, amount; flat in float id; out vec4 color;
void main(){
  vec2 w = fwidth(uv), d = min(uv,1.-uv)/max(w,1e-5);
  float edge = 1.-smoothstep(.7,1.7,min(d.x,d.y));
  float beam = (1.-pow(abs(uv.x*2.-1.),2.))*mix(.18,1.,uv.y*uv.y), r = length(uv*2.-1.);
  float ember = exp(-r*r*5.)*smoothstep(1.,.6,r)*.8+exp(-r*r*40.)*.8;
  vec3 page = mix(mix(flow,ice,.25+.45*glow)*beam, mix(soft,ice,.6)*ember, spark);
  vec3 tile = flow*(edge*.75+.1);
  if(mark<.5) tile = mix(tile, flow*(edge*.42+.03), sweep);
  else if(mark<1.5) tile = mix(tile, ice*(.9+edge*.1), sweep);
  else if(mark<2.5) tile = mix(tile, ice*max(edge,step(uv.x+.0,uv.y)*.72), sweep);
  else tile = mix(tile, soft*edge*step(.42,fract((d.x<d.y?uv.y:uv.x)*4.5))*1.1, sweep);
  tile += ice*(.5*sweep*(1.-sweep)*4.)*.6;
  if(abs(id-pick)<.5) tile += soft*amount*(.25+edge);
  color = vec4(mix(page*glow,tile,block),0.);
}`;
const trailVertex = /* glsl */`${head}${flight}
uniform vec2 size; uniform float count, quiet;
// Keeps records off the headline: the lower left, or the whole foot of a tall screen.
float hush(vec2 on){ return quiet>1. ? (quiet-1.)*(1.-smoothstep(-.32,.02,on.y))*.95 : lens.x>1.05 ? quiet*(1.-smoothstep(-.12,.12,on.x))*(1.-smoothstep(0.,.3,on.y))*.93 : 0.; }
out float level, side;
void main(){
  float go = course(), u = aloft()*feed, s = float(gl_VertexID/2)/20.*u, e = gl_VertexID%2==0?-1.:1.;
  vec4 a = project(turn*along(s)), b = project(turn*along(s+.01));
  vec2 dir = normalize((b.xy/b.w-a.xy/a.w)*size+1e-5);
  a.xy += vec2(-dir.y,dir.x)*e*1.5/size*a.w*2.; gl_Position = a; side = e*1.5;
  level = pow(smoothstep(u-.5,u,s),1.6)*.95*(1.-gather)*smoothstep(.01,.08,u)*(1.-smoothstep(.9,1.25,go));
  level *= 1.-hush(a.xy/a.w);
  if(u<.005||go>1.25||gather>.9||float(gl_InstanceID)>=count) gl_Position = vec4(2.,2.,2.,1.);
}`;
const trailFragment = /* glsl */`#version 300 es
precision highp float; in float level, side; uniform vec3 soft; out vec4 color;
void main(){ color = vec4(soft*level*smoothstep(1.5,.3,abs(side)),0.); }`;

/**
 * Wind. Air comes in from the upper left, gathers in front of the fan and either
 * goes through the engine or closes around it, the way smoke shows a stream in a
 * wind tunnel. Every thread keeps its own place in the stream, so none of them
 * cross. `wind(s)` is a place along a thread: -1 far upstream, 0 at the fan.
 */
const stream = /* glsl */`
layout(location=1) in vec4 seed; uniform float flood, mouth, quiet; uniform vec2 size, point;
float hush(vec2 on){ return quiet>1. ? (quiet-1.)*(1.-smoothstep(-.32,.02,on.y))*.9 : lens.x>1.05 ? quiet*(1.-smoothstep(-.12,.2,on.x))*(1.-smoothstep(-.1,.34,on.y))*.8 : 0.; }
/** How far out from the axis this thread runs. Under 1 it goes through the fan. */
float lane(){ return pow(seed.y,.66)*2.7; }
vec3 wind(float s){
  float q = seed.x*6.28318, n = lane(), t = clamp(s+1.,0.,1.), i = 1.-t;
  vec2 e = vec2(cos(q),sin(q));
  // Around the nacelle, then closing up again behind it.
  float body = 1.75*smoothstep(-.34,.06,s)*(1.-.55*smoothstep(.3,1.,s)), r = n<1. ? n*mix(1.3,.55,smoothstep(0.,.5,s)) : sqrt(body*body+(n*n-1.)*1.1);
  vec3 ring = vec3(0.,e.y,e.x)*r, at = turn*vec3(mouth+max(s,0.)*9.,ring.yz);
  float tall = step(lens.x,1.05), d = ${DIST.toFixed(1)}+4.;
  // Where the thread enters the picture: spread down the left edge, or the top on a tall screen.
  vec2 from = mix(vec2(-1.28,.5+e.y*n*.27), vec2(-1.5+.3*e.x,.72+e.y*n*.16), tall);
  vec3 start = vec3((from.x-lens.z)*lens.x*d/lens.y,(from.y-lens.w)*d/lens.y,-4.+e.x*n*1.1);
  vec3 before = turn*vec3(mouth-3.,ring.yz*1.15), early = mix(start,before,.42)+vec3(0.,.9,0.);
  vec3 p = s<0. ? start*i*i*i+early*3.*i*i*t+before*3.*i*t*t+at*t*t*t : at;
  // Slow swells shared by neighbouring threads.
  float loose = smoothstep(-.1,-.5,s)+.5*smoothstep(.25,1.,s);
  return p+loose*vec3(0.,.3*sin(s*7.-time*.55+q*.9)+.16*sin(s*13.-time*.8+n*2.),.3*cos(s*6.-time*.45+q));
}
/** The pointer parts the stream. */
vec4 part_(vec4 a){
  vec2 to = (a.xy/a.w-point)*vec2(lens.x,1.); float d = length(to)+1e-4;
  a.xy += to/d*.16*exp(-d*d*13.)*a.w/vec2(lens.x,1.);
  return a;
}
float glow(float s, vec2 on){
  float inside = lane()<1. ? 1.5*(1.-smoothstep(-.03,.06,s))+.75*smoothstep(.62,.72,s) : 1.;
  return flood*inside*(1.+.7*step(lens.x,1.05))*smoothstep(-1.,-.8,s)*(1.-smoothstep(.55,1.15,s))*(1.-hush(on));
}`;
const threadVertex = /* glsl */`${head}${stream}
out float level, side;
void main(){
  float k = float(gl_VertexID/2)/40., e = gl_VertexID%2==0?-1.:1., run = seed.z*.35+.35;
  float front = fract(seed.w+time*(.022+.012*seed.z))*(2.2+run)-1., s = front-run*(1.-k);
  vec4 a = part_(project(wind(s))), b = part_(project(wind(s+.006)));
  vec2 dir = normalize((b.xy/b.w-a.xy/a.w)*size+1e-5);
  a.xy += vec2(-dir.y,dir.x)*e*1.5/size*a.w*2.; gl_Position = a; side = e*1.5;
  level = glow(s,a.xy/a.w)*k*k*(1.-smoothstep(.97,1.,k))*mix(.05,.24,fract(seed.z*7.3));
}`;
const moteVertex = /* glsl */`${head}
layout(location=0) in vec2 corner;${stream}
out vec2 uv; out float level;
void main(){
  float s = fract(seed.w*3.7+seed.z+time*(.022+.014*fract(seed.z*5.1)))*2.2-1., kind = fract(seed.z*17.), big = kind>.6 ? 2.6 : 1.9;
  vec4 a = part_(project(wind(s))); vec2 on = a.xy/a.w;
  a.xy += (corner-.5)*big*max(1.,size.y/900.)*2./size*a.w; gl_Position = a; uv = corner*2.-1.;
  level = glow(s,on)*.34*(.55+.45*sin(time*1.3+seed.x*90.));
}`;
const moteFragment = /* glsl */`#version 300 es
precision highp float; in vec2 uv; in float level; uniform vec3 soft, ice; out vec4 color;
void main(){ color = vec4(mix(soft,ice,.5)*level*smoothstep(1.,.1,length(uv)),0.); }`;

const floorVertex = /* glsl */`${head}
layout(location=0) in vec2 corner; out vec2 at;
void main(){ at = (corner-.5)*17.; gl_Position = project(turn*vec3(at.x,${FLOOR.toFixed(2)},at.y)); }`;
const floorFragment = /* glsl */`#version 300 es
precision highp float; in vec2 at; uniform float fade, time; uniform vec3 flow, soft; out vec4 color;
float line(float v, float w){ float d = abs(fract(v-.5)-.5)/max(w,1e-4); return 1.-smoothstep(.3,1.4,d); }
void main(){
  float r = length(at), a = atan(at.y,at.x);
  float grid = max(line(at.x*2.,fwidth(at.x*2.)),line(at.y*2.,fwidth(at.y*2.)))*.16;
  float wr = fwidth(r), ring = 0.;
  for(int i=0;i<3;i++) ring = max(ring,1.-smoothstep(.5,1.8,abs(r-(1.7+float(i)*1.45))/wr));
  float tick = line(a*57.2958/5.,fwidth(at.x)/max(r,.1)*11.46)*step(4.6,r)*step(r,4.78);
  float pulse = fract(time*.09)*7.5, wave = exp(-pow((r-pulse)*2.4,2.))*(1.-pulse/7.5);
  float l = (grid*(1.+wave*3.)+ring*.34+tick*.5+wave*.05)*exp(-r*r*.045);
  color = vec4(mix(flow,soft,ring*.5+wave*.4)*l*fade+flow*.05*exp(-r*r*.16)*fade,0.);
}`;

const screenVertex = /* glsl */`#version 300 es
out vec2 uv; void main(){ uv = vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.); gl_Position = vec4(uv*2.-1.,0.,1.); }`;
const screenFragment = /* glsl */`#version 300 es
precision highp float; in vec2 uv; uniform sampler2D scene; uniform vec2 size, centre; uniform float aspect, haze; uniform vec3 ground, flow; out vec4 color;
vec3 soft(float lod){ vec2 o = exp2(lod)*.5/size; return .25*(textureLod(scene,uv+o,lod)+textureLod(scene,uv-o,lod)+textureLod(scene,uv+vec2(o.x,-o.y),lod)+textureLod(scene,uv+vec2(-o.x,o.y),lod)).rgb; }
void main(){
  vec3 c = texture(scene,uv).rgb;
  vec3 bloom = soft(2.)*.3+soft(3.5)*.36+soft(5.)*.5;
  vec2 d = (uv*2.-1.-centre)*vec2(aspect,1.);
  vec3 back = ground+flow*.085*haze*exp(-dot(d,d)*1.1);
  float grain = fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
  color = vec4(back+c+bloom*.62+grain/190.,1.);
}`;

const hex = (value: string): Vec3 => [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16) / 255) as Vec3;
const COLOURS = { ground: hex("#050912"), flow: hex("#2f6bff"), soft: hex("#7fa6ff"), ice: hex("#eaf1ff") };

export const rotation = (yaw: number, pitch: number) => {
  const [c, s, C, S] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  return [c, S * s, -C * s, 0, C, S, s, -S * c, C * c];
};

/** Most parts a machine may have, set by the arrays in the shaders. */
export const PARTS = 16;
const unfold = (explode: number, part: number, parts: number) => {
  const t = Math.min(1, Math.max(0, Math.min(explode, 1) * 1.4 - .4 * part / Math.max(1, parts - 1)));
  return t * t * (3 - 2 * t) + Math.max(0, explode - 1);
};

export function registerGrid(aspect: number) {
  const columns = aspect > 1.3 ? 30 : aspect > .95 ? 20 : 15;
  return { columns, rows: LOTS.length / columns };
}

export interface Frame {
  kind: Machine; time: number; yaw: number; pitch: number;
  shift: [number, number]; zoom: number;
  /** 0 is not there, 1 is fully drawn; it builds from the floor up. */
  form: number; explode: number;
  /** Pages flying to parts, pages gathered into the lot register, lots read. */
  feed: number; gather: number; verdict: number;
  cell: [number, number, number, number]; tilt: number;
  /** Light on each part, records on their way to each part (0 at rest to 2 back in its place on the dial), and how far the rest is dimmed. */
  lit: readonly number[]; sent: readonly number[]; focus: number; lot: number; lotAmount: number; pages: number; quiet: number; calm: boolean;
  /** How much wind runs through the picture, 0 to 1, and where the pointer parts it. */
  flood: number; point: readonly [number, number];
}

export function createHolo(canvas: HTMLCanvasElement) {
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
    const u = (name: string) => { if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name)); return places.get(name)!; };
    return {
      use(values: Record<string, number | readonly number[]>) {
        gl.useProgram(program);
        const all: Record<string, number | readonly number[]> = { ...COLOURS, ...values };
        for (const [name, value] of Object.entries(all)) {
          const at = u(name);
          if (!at) continue;
          if (typeof value === "number") gl.uniform1f(at, value);
          else if (value.length === PARTS) gl.uniform1fv(at, value as number[]);
          else if (value.length === 9) gl.uniformMatrix3fv(at, false, value as number[]);
          else gl[`uniform${value.length as 2 | 3 | 4}fv`](at, value as number[]);
        }
      },
    };
  };
  const withId = (v: string) => v.replace("flat out float mark;", "flat out float mark, id;").replace("void main(){\n  float back", "void main(){\n  id = float(gl_InstanceID);\n  float back");
  const body = build(bodyVertex, bodyFragment), line = build(lineVertex, lineFragment), page = build(withId(pageVertex), pageFragment);
  const thread = build(threadVertex, trailFragment), mote = build(moteVertex, moteFragment), trail = build(trailVertex, trailFragment), floor = build(floorVertex, floorFragment), screen = build(screenVertex, screenFragment), picker = build(pickVertex, pickFragment);
  if (!body || !line || !page || !thread || !mote || !trail || !floor || !screen || !picker) return null;

  const upload = (data: ArrayBuffer | ArrayBufferView<ArrayBuffer>, target: number = gl.ARRAY_BUFFER) => { const made = gl.createBuffer(); gl.bindBuffer(target, made); gl.bufferData(target, data, gl.STATIC_DRAW); return made; };
  const attribute = (at: number, size: number, type: number, normal: boolean, stride: number, offset: number, each = 0) => {
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, type, normal, stride, offset); gl.vertexAttribDivisor(at, each);
  };
  const corners = upload(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])), blank = gl.createVertexArray(), ground = gl.createVertexArray();
  gl.bindVertexArray(ground); gl.bindBuffer(gl.ARRAY_BUFFER, corners); attribute(0, 2, gl.FLOAT, false, 0, 0);

  let seed = 9;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  /** One seed a thread or mote: angle and distance from the axis, character, and when it sets off. */
  const THREADS = 190, MOTES = 420, air = gl.createVertexArray();
  gl.bindVertexArray(air); gl.bindBuffer(gl.ARRAY_BUFFER, corners); attribute(0, 2, gl.FLOAT, false, 0, 0);
  const seeds = upload(new Float32Array(Array.from({ length: MOTES }, (_, i) => [(i * .754878) % 1, (i * .56984) % 1, random(), (i * .618034 + random() * .01) % 1]).flat())); attribute(1, 4, gl.FLOAT, false, 16, 0, 1);
  const lots = gl.createBuffer(); let columns = 0;
  const layLots = (aspect: number) => {
    const grid = registerGrid(aspect);
    if (grid.columns === columns) return;
    columns = grid.columns;
    gl.bindBuffer(gl.ARRAY_BUFFER, lots);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(LOTS.flatMap((lot, i) => [i % columns - (columns - 1) / 2, (grid.rows - 1) / 2 - Math.floor(i / columns), STATUS[lot.status]])), gl.STATIC_DRAW);
  };
  layLots(1.6);

  const scenes = new Map<Machine, { model: Model; body: WebGLVertexArrayObject; lines: WebGLVertexArrayObject; pages: WebGLVertexArrayObject; buffers: WebGLBuffer[]; triangles: number; strokes: number }>();
  const add = (kind: Machine, model: Model) => {
    const [bodyArray, lineArray, pageArray] = [0, 0, 0].map(() => gl.createVertexArray());
    gl.bindVertexArray(bodyArray);
    const points = upload(model.body); attribute(0, 3, gl.FLOAT, false, 32, 0); attribute(1, 3, gl.FLOAT, false, 32, 12); attribute(2, 4, gl.BYTE, true, 32, 24); attribute(3, 1, gl.BYTE, false, 32, 28);
    const faces = upload(model.index, gl.ELEMENT_ARRAY_BUFFER);
    gl.bindVertexArray(lineArray);
    const strokes = upload(model.lines); attribute(0, 3, gl.FLOAT, false, 40, 0, 1); attribute(1, 3, gl.FLOAT, false, 40, 12, 1); attribute(2, 3, gl.FLOAT, false, 40, 24, 1); attribute(3, 4, gl.UNSIGNED_BYTE, true, 40, 36, 1);
    const spots = model.parts.map(() => [] as number[]); for (let i = 0; i < model.samples.length; i += 8) spots[model.samples[i + 6]].push(i);
    // Three rings of marks. Each part has two stretches of the dial, on opposite sides.
    const count = model.parts.length, data = new Float32Array(PAGES * 13), rings = [[80, 3.35], [100, 3.85], [120, 4.35]];
    for (let i = 0, ring = 0, start = 0; i < PAGES; i++) {
      if (i - start >= rings[ring][0]) start += rings[ring++][0];
      const turnAt = (i - start) / rings[ring][0], a = turnAt * Math.PI * 2, r = rings[ring][1], part = Math.floor(turnAt * count * 2) % count;
      const on = spots[part], o = on[Math.floor(random() * on.length)] ?? 0;
      data.set([Math.cos(a) * r, FLOOR, Math.sin(a) * r, random(), ...model.samples.subarray(o, o + 6), part, model.samples[o + 7], a], i * 13);
    }
    gl.bindVertexArray(pageArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, corners); attribute(0, 2, gl.FLOAT, false, 0, 0);
    const pages = upload(data); attribute(1, 4, gl.FLOAT, false, 52, 0, 1); attribute(2, 3, gl.FLOAT, false, 52, 16, 1); attribute(3, 3, gl.FLOAT, false, 52, 28, 1); attribute(6, 3, gl.FLOAT, false, 52, 40, 1);
    gl.bindBuffer(gl.ARRAY_BUFFER, lots); attribute(4, 2, gl.FLOAT, false, 12, 0, 1); attribute(5, 1, gl.FLOAT, false, 12, 8, 1);
    gl.bindVertexArray(null);
    scenes.set(kind, { model, body: bodyArray, lines: lineArray, pages: pageArray, buffers: [points, faces, strokes, pages], triangles: model.index.length, strokes: model.lines.byteLength / 40 });
  };

  const picture = gl.createTexture(), target = gl.createFramebuffer(), multi = gl.createFramebuffer(), paint = gl.createRenderbuffer(), depth = gl.createRenderbuffer();
  let aspect = 1, ratio = 1;
  const spinAt = (f: Frame) => f.calm ? .3 : f.time * looks[f.kind].turn;
  const cameraOf = (f: Frame) => ({ r: rotation(f.yaw, f.pitch), focal: FOCAL * f.zoom });

  const viewOf = (f: Frame) => {
    const { r, focal } = cameraOf(f), { hub, drift, parts } = scenes.get(f.kind)!.model;
    return { turn: r, lens: [aspect, focal, ...f.shift], hub, drift, parts: parts.length, axis: looks[f.kind].axis, angle: spinAt(f), explode: f.explode, time: f.time, lit: f.lit, sent: f.sent };
  };
  /** A small window around the pointer, drawn in part numbers and read back a frame or two later so nothing waits on it. */
  const WINDOW = 33, window_ = gl.createFramebuffer(), ids = gl.createTexture(), idDepth = gl.createRenderbuffer(), bytes = gl.createBuffer(), found = new Uint8Array(WINDOW * WINDOW * 4);
  let fence: WebGLSync | null = null;
  gl.bindTexture(gl.TEXTURE_2D, ids); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, WINDOW, WINDOW);
  gl.bindRenderbuffer(gl.RENDERBUFFER, idDepth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, WINDOW, WINDOW);
  gl.bindFramebuffer(gl.FRAMEBUFFER, window_); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ids, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, idDepth);
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, bytes); gl.bufferData(gl.PIXEL_PACK_BUFFER, found.length, gl.STREAM_READ); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);

  return {
    /** Asks which part is at a place on screen, in -1…1 units. False while the last question is open. */
    ask(f: Frame, x: number, y: number) {
      const scene = scenes.get(f.kind);
      if (fence || !scene) return false;
      const half = WINDOW >> 1, [w, h] = [canvas.width, canvas.height];
      gl.bindFramebuffer(gl.FRAMEBUFFER, window_); gl.viewport(half - Math.round((x * .5 + .5) * w), half - Math.round((y * .5 + .5) * h), w, h);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      picker.use(viewOf(f)); gl.bindVertexArray(scene.body); gl.drawElements(gl.TRIANGLES, scene.triangles, gl.UNSIGNED_INT, 0);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, bytes); gl.bufferData(gl.PIXEL_PACK_BUFFER, found.length, gl.STREAM_READ); gl.readPixels(0, 0, WINDOW, WINDOW, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
      return true;
    },
    /** The answer: a part, -1 for nothing there, undefined while it isn't back yet. */
    answer() {
      if (!fence || gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return undefined;
      gl.deleteSync(fence); fence = null;
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, bytes); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, found); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      let part = -1, near = Infinity;
      for (let i = 0; i < WINDOW * WINDOW; i++) if (found[i * 4]) { const d = (i % WINDOW - (WINDOW >> 1)) ** 2 + (Math.floor(i / WINDOW) - (WINDOW >> 1)) ** 2; if (d < near) { near = d; part = found[i * 4] - 1; } }
      return part;
    },
    has: (kind: Machine) => scenes.has(kind),
    async prepare(kind: Machine) { if (scenes.has(kind)) return; const model = await load(kind); if (!gl.isContextLost() && !scenes.has(kind)) add(kind, model); },
    parts: (kind: Machine) => scenes.get(kind)?.model.parts ?? [],
    aspect: () => aspect,
    resize(width: number, height: number, density: number, smooth: boolean) {
      ratio = density; canvas.width = Math.max(1, Math.round(width * density)); canvas.height = Math.max(1, Math.round(height * density));
      aspect = canvas.width / canvas.height; layLots(aspect);
      const [w, h] = [canvas.width, canvas.height], samples = Math.min(smooth ? 4 : 2, gl.getParameter(gl.MAX_SAMPLES));
      gl.bindTexture(gl.TEXTURE_2D, picture); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, picture, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, multi);
      gl.bindRenderbuffer(gl.RENDERBUFFER, paint); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, paint);
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    },
    draw(f: Frame) {
      const scene = scenes.get(f.kind);
      if (!scene) return false;
      const [w, h] = [canvas.width, canvas.height];
      const common = { ...viewOf(f), size: [w, h], fade: Math.min(1, f.form * 2), front: f.form >= 1 ? 9 : -3.2 + f.form * 6.4, focus: f.focus, feed: f.feed, gather: f.gather, columns, cell: f.cell, tilt: f.tilt, read: f.verdict, count: f.pages, pick: f.lot, amount: f.lotAmount, quiet: f.quiet };
      const width = Math.max(.55, ratio * .5);
      // Lines crowd together on a small machine, and would add up to white.
      const thin = Math.min(1, Math.max(.3, (h * f.zoom / (1000 * width)) ** .9)) * Math.min(1, ratio) ** .7;
      gl.bindFramebuffer(gl.FRAMEBUFFER, multi); gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false);
      floor.use({ ...common, fade: (1 - f.gather) * f.feed }); gl.bindVertexArray(ground); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (f.form > .002) {
        gl.depthMask(true); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
        body.use(common); gl.bindVertexArray(scene.body); gl.drawElements(gl.TRIANGLES, scene.triangles, gl.UNSIGNED_INT, 0);
        gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE);
        gl.bindVertexArray(scene.lines);
        const scan = f.calm ? -9 : (f.time % 9) / 9 * 9 - 4.5;
        for (const [test, hidden] of [[gl.LEQUAL, thin], [gl.GREATER, thin * .1]]) { gl.depthFunc(test); line.use({ ...common, width, scan, hidden }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, scene.strokes); }
        gl.depthFunc(gl.LEQUAL);
      }
      gl.bindVertexArray(scene.pages);
      if (f.feed > .01 && f.gather < .9 && !f.calm) { trail.use(common); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 42, PAGES); }
      page.use(common); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, PAGES);
      if (f.flood > .01) {
        const few = f.pages < PAGES ? .5 : 1, wind = { ...common, flood: f.flood, mouth: MOUTH, point: f.point };
        gl.bindVertexArray(air);
        thread.use(wind); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 82, THREADS * few);
        mote.use(wind); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, MOTES * few);
      }

      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, multi); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, target);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, picture); gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      screen.use({ size: [w, h], centre: f.shift, aspect, haze: (1 - f.gather * .6) * f.feed }); gl.bindVertexArray(blank); gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    },
    /** Screen position of a sampled vertex, in -1…1 units, and how near it is. */
    project(f: Frame, sample: number) {
      const model = scenes.get(f.kind)?.model;
      if (!model) return null;
      const s = model.samples, e = unfold(f.explode, s[sample + 6], model.parts.length);
      const { r, focal } = cameraOf(f), p = [0, 1, 2].map(k => s[sample + k] + s[sample + 3 + k] * e);
      const [x, y, z] = [0, 1, 2].map(k => r[k] * p[0] + r[3 + k] * p[1] + r[6 + k] * p[2]), d = DIST - z;
      return { x: x * focal / aspect / d + f.shift[0], y: y * focal / d + f.shift[1], z };
    },
    /** The best vertex by a score, over one part or the whole machine. */
    find(f: Frame, score: (at: { x: number; y: number; z: number }) => number, part = -1) {
      const s = scenes.get(f.kind)?.model.samples;
      let best = -1, top = -Infinity;
      if (s) for (let i = 0; i < s.length; i += 8) {
        if (part >= 0 && s[i + 6] !== part) continue;
        const value = score(this.project(f, i)!);
        if (value > top) { top = value; best = i; }
      }
      return best < 0 || top === -Infinity ? null : { sample: best, part: s![best + 6] };
    },
    dispose() {
      // Free the GPU copies now. Losing the context would also break a canvas that React remounts in development.
      for (const s of scenes.values()) { s.buffers.forEach(b => gl.deleteBuffer(b)); [s.body, s.lines, s.pages].forEach(a => gl.deleteVertexArray(a)); }
      scenes.clear(); gl.deleteBuffer(lots); gl.deleteBuffer(seeds); gl.deleteVertexArray(air); gl.deleteBuffer(corners); gl.deleteTexture(picture);
      gl.deleteFramebuffer(target); gl.deleteFramebuffer(multi); gl.deleteRenderbuffer(paint); gl.deleteRenderbuffer(depth);
      gl.deleteFramebuffer(window_); gl.deleteTexture(ids); gl.deleteRenderbuffer(idDepth); gl.deleteBuffer(bytes); if (fence) gl.deleteSync(fence); fence = null;
    },
  };
}
export type Holo = NonNullable<ReturnType<typeof createHolo>>;
