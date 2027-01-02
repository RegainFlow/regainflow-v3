/**
 * Turns each machine into a hologram file: `node --import tsx scripts/records/bake.mts [kind …]`.
 * Output is public/records/<kind>.bin:
 *   uint32 length, JSON header padded to four bytes, then for every piece
 *   float32 × 15 per copy (a 3 × 4 matrix by columns, then the way it leaves in the exploded view),
 *   int16 × 3 per vertex, int16 × 6 per line, uint16 per index, int8 × 3 per normal, uint8 per line weight,
 *   padded to four bytes. Shared shapes are stored once, however many copies there are.
 */
import { writeFileSync } from "node:fs";
import * as T from "three";
import { model, type ObjectKind } from "./machines";
import { shapes } from "./shapes";

const SHARP = Math.cos(26 * Math.PI / 180);
/** Shapes come from another copy of three, so they are told apart by name. */
type Shape = T.BufferGeometry & { parameters: Record<string, number> & { openEnded: boolean } };
type Line = [T.Vector3, T.Vector3, number];

/** Fewer facets where the eye can't tell. */
function lighter(geometry: T.BufferGeometry) {
  const g = geometry as Shape;
  if (g.type === "TorusGeometry") {
    const { radius, tube } = g.parameters;
    return tube > .1 ? new T.TorusGeometry(radius, tube, 12, 56) : new T.TorusGeometry(radius, tube, tube > .03 ? 4 : 3, 36);
  }
  if (g.type === "CylinderGeometry") {
    const p = g.parameters, most = Math.max(p.radiusTop, p.radiusBottom);
    if (p.radialSegments > 40) return new T.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, 40, 1, p.openEnded, p.thetaStart, p.thetaLength);
    if (most < .05) return geometry;
  }
  if (g.type === "LatheGeometry") {
    const points = g.parameters.points as unknown as T.Vector2[], every = points.length > 20 ? 4 : 1;
    return new T.LatheGeometry(points.filter((_, i) => i % every === 0).map(p => new T.Vector2(p.x, p.y)), 48);
  }
  if (g.type === "TubeGeometry") {
    const path = g.parameters.path as unknown as T.Curve<T.Vector3>;
    return new T.TubeGeometry(path, 26, g.parameters.radius, 5);
  }
  return geometry;
}

function triangles(geometry: T.BufferGeometry) {
  const pos = geometry.getAttribute("position"), index = geometry.index, keys = new Map<string, number>();
  const points: T.Vector3[] = [], map: number[] = [], faces: number[][] = [];
  for (let i = 0; i < pos.count; i++) {
    const p = new T.Vector3().fromBufferAttribute(pos, i), key = p.toArray().map(v => Math.round(v * 2e4)).join();
    if (!keys.has(key)) { keys.set(key, points.length); points.push(p); }
    map.push(keys.get(key)!);
  }
  for (let t = 0; t < (index?.count ?? pos.count); t += 3) {
    const f = [0, 1, 2].map(k => map[index ? index.getX(t + k) : t + k]);
    if (f[0] !== f[1] && f[1] !== f[2] && f[0] !== f[2]) faces.push(f);
  }
  return { points, faces };
}

/** Joins loose segments into runs, then drops the points a straight line can do without. */
function simplify(segments: [T.Vector3, T.Vector3][], weight: number, slack: number, grow: T.Vector3) {
  const key = (p: T.Vector3) => p.toArray().map(v => Math.round(v * 5e3)).join();
  const at = new Map<string, { to: T.Vector3; id: number }[]>(), used = new Set<number>(), out: Line[] = [];
  segments.forEach(([a, b], id) => { for (const [p, q] of [[a, b], [b, a]]) { const k = key(p); at.set(k, [...(at.get(k) ?? []), { to: q, id }]); } });
  const walk = (start: T.Vector3) => {
    const run = [start]; let here = start;
    for (;;) {
      const all = at.get(key(here))!, next = all.find(n => !used.has(n.id));
      if (!next || (run.length > 1 && all.length !== 2)) break;
      used.add(next.id); here = next.to; run.push(here);
    }
    if (run.length < 2) return;
    const real = run.map(p => p.clone().multiply(grow));
    const keep = (i: number, j: number) => {
      let worst = 0, k = -1;
      const closed = real[i].distanceTo(real[j]) < 1e-5, seg = new T.Line3(real[i], real[j]), near = new T.Vector3();
      for (let m = i + 1; m < j; m++) {
        const d = closed ? real[m].distanceTo(real[i]) : seg.closestPointToPoint(real[m], true, near).distanceTo(real[m]);
        if (d > worst) { worst = d; k = m; }
      }
      if (k >= 0 && worst > slack) { keep(i, k); keep(k, j); } else out.push([run[i], run[j], weight]);
    };
    keep(0, run.length - 1);
  };
  const ends = segments.flat().filter(p => at.get(key(p))!.length !== 2);
  for (const p of [...ends, ...segments.map(s => s[0])]) for (let n = at.get(key(p))!.length; n > 0; n--) if (at.get(key(p))!.some(x => !used.has(x.id))) walk(p);
  return out;
}

/** The lines a draftsman would ink: rims, corners and a few contours on anything round. */
function ink(geometry: T.BufferGeometry, grow: T.Vector3, slack: number) {
  const lines: Line[] = [];
  const circle = (r: number, z: number, weight: number) => {
    const n = Math.round(Math.min(44, 12 + r * grow.x * 22)), spot = (t: number) => new T.Vector3(r * Math.cos(t * 2 * Math.PI), r * Math.sin(t * 2 * Math.PI), z);
    for (let i = 0; i < n; i++) lines.push([spot(i / n), spot((i + 1) / n), weight]);
  };
  const g = geometry as Shape;
  if (g.type === "TorusGeometry") {
    const { radius, tube } = g.parameters;
    if (tube < .03) { circle(radius, 0, 210); return lines; }
    circle(radius + tube, 0, 230); circle(radius - tube, 0, 230); circle(radius, tube, tube > .1 ? 210 : 110); circle(radius, -tube, 110);
    return lines;
  }
  const { points, faces } = triangles(geometry), edges = new Map<string, { a: number; b: number; n: T.Vector3[] }>();
  for (const f of faces) {
    const n = new T.Triangle(points[f[0]], points[f[1]], points[f[2]]).getNormal(new T.Vector3());
    for (let k = 0; k < 3; k++) {
      const a = Math.min(f[k], f[(k + 1) % 3]), b = Math.max(f[k], f[(k + 1) % 3]), key = `${a}-${b}`;
      if (!edges.has(key)) edges.set(key, { a, b, n: [] });
      edges.get(key)!.n.push(n);
    }
  }
  const sharp = [...edges.values()].filter(e => e.n.length === 1 || e.n[0].dot(e.n[1]) < SHARP).map(e => [points[e.a], points[e.b]] as [T.Vector3, T.Vector3]);
  lines.push(...simplify(sharp, 230, slack, grow));

  const slice = (normal: T.Vector3, offset: number, weight: number) => {
    const cut: [T.Vector3, T.Vector3][] = [];
    for (const f of faces) {
      const d = f.map(i => points[i].dot(normal) - offset - 1.3e-5), hits: T.Vector3[] = [];
      for (let k = 0; k < 3; k++) { const j = (k + 1) % 3; if (d[k] * d[j] < 0) hits.push(points[f[k]].clone().lerp(points[f[j]], d[k] / (d[k] - d[j]))); }
      if (hits.length === 2 && hits[0].distanceTo(hits[1]) > 1e-5) cut.push([hits[0], hits[1]]);
    }
    lines.push(...simplify(cut, weight, slack, grow));
  };
  geometry.computeBoundingBox();
  const size = geometry.boundingBox!.getSize(new T.Vector3()), mid = geometry.boundingBox!.getCenter(new T.Vector3()), real = size.clone().multiply(grow);
  const round = g.type === "LatheGeometry" || g.type === "SphereGeometry";
  if ((round || g.type === "CylinderGeometry") && Math.min(real.x, real.z) > .32 && real.y > .1 && !(g.type === "CylinderGeometry" && g.parameters.radialSegments < 12)) {
    for (let i = 0; i < 6; i++) slice(new T.Vector3(Math.cos(i * Math.PI / 6 + .1), 0, Math.sin(i * Math.PI / 6 + .1)), 0, 105);
    const rows = Math.round(real.y / (round ? .17 : .34));
    for (let i = 1; i < rows; i++) slice(new T.Vector3(0, 1, 0), mid.y + size.y * (i / rows - .5), 105);
  } else if (!sharp.length) {
    for (const axis of ["x", "y", "z"] as const) for (const s of [-.38, .38]) slice(new T.Vector3(+(axis === "x"), +(axis === "y"), +(axis === "z")), mid[axis] + size[axis] * s, 170);
  }
  return lines;
}

/** How far parts travel along each axis when the machine comes apart. */
const SPREAD: Record<string, T.Vector3Tuple> = {
  turbofan: [1.05, .5, .5], rotor: [.3, .3, 3], scanner: [.5, .75, .8], optics: [.45, 1.25, .45],
  helicopter: [.5, .9, .75], excavator: [.65, .7, .85], robot: [.6, .75, .8],
};

const wanted = process.argv.slice(2);
for (const kind of Object.keys(SPREAD)) {
  if (wanted.length && !wanted.includes(kind)) continue;
  let root: T.Object3D;
  if (kind in shapes) root = shapes[kind as keyof typeof shapes]();
  else { const view = model(kind as ObjectKind); view.move(.6); root = new T.Group().add(view.object); }
  root.updateMatrixWorld(true);
  // Fit every machine to the same sphere, so one camera serves them all.
  const box = new T.Box3().setFromObject(root, true), mid = box.getCenter(new T.Vector3()), p = new T.Vector3();
  const copies: { node: T.Mesh; matrix: T.Matrix4; spins: boolean; part: string }[] = [];
  let reach = 0;
  root.traverse(node => {
    const mesh = node as T.InstancedMesh;
    if (!mesh.isMesh) return;
    let spins: boolean | undefined, part: string | undefined;
    for (let up: T.Object3D | null = mesh; up; up = up.parent) { spins ??= up.userData.spins; part ??= up.userData.part; }
    const pos = mesh.geometry.getAttribute("position");
    for (let i = 0; i < (mesh.isInstancedMesh ? mesh.count : 1); i++) {
      const matrix = mesh.matrixWorld.clone();
      if (mesh.isInstancedMesh) { const own = new T.Matrix4(); mesh.getMatrixAt(i, own); matrix.multiply(own); }
      copies.push({ node: mesh, matrix, spins: !!spins, part: part ?? "Housing" });
      for (let k = 0; k < pos.count; k += 3) reach = Math.max(reach, p.fromBufferAttribute(pos, k).applyMatrix4(matrix).distanceTo(mid));
    }
  });
  const fit = new T.Matrix4().makeScale(2.9 / reach, 2.9 / reach, 2.9 / reach).multiply(new T.Matrix4().makeTranslation(-mid.x, -mid.y, -mid.z));

  const names = [...new Set(copies.map(copy => copy.part))];
  // One piece for each shape within a part.
  const pieces = new Map<string, typeof copies>();
  for (const copy of copies) { const key = `${copy.node.geometry.uuid}:${copy.part}:${copy.spins}`; pieces.set(key, [...(pieces.get(key) ?? []), copy]); }
  const turning = copies.filter(copy => copy.spins), hub = new T.Vector3();
  for (const { node, matrix } of turning) { node.geometry.computeBoundingBox(); hub.add(node.geometry.boundingBox!.getCenter(p).applyMatrix4(fit.clone().multiply(matrix)).divideScalar(turning.length)); }
  const round = (v: number) => Math.round(v * 1e4) / 1e4;
  const header: number[][] = [], chunks: Buffer[] = [];
  let tris = 0, lines = 0;
  for (const group of pieces.values()) {
    const geometry = lighter(group[0].node.geometry), pos = geometry.getAttribute("position"), normal = geometry.getAttribute("normal");
    geometry.computeBoundingBox();
    const unit = Math.max(...geometry.boundingBox!.min.toArray().map(Math.abs), ...geometry.boundingBox!.max.toArray().map(Math.abs));
    const first = fit.clone().multiply(group[0].matrix), grow = new T.Vector3().setFromMatrixScale(first);
    const index = geometry.index ? [...geometry.index.array] : Array.from({ length: pos.count }, (_, i) => i);
    const drawn = ink(geometry, grow, .0035), centre = geometry.boundingBox!.getCenter(new T.Vector3());
    header.push([group.length, pos.count, index.length, drawn.length, +group[0].spins, names.indexOf(group[0].part)]);
    const floats = new Float32Array(group.length * 15);
    group.forEach(({ matrix }, n) => {
      const m = fit.clone().multiply(matrix), from = centre.clone().applyMatrix4(m), e = m.elements;
      const away = from.toArray().map((v, k) => v * SPREAD[kind][k]);
      for (let c = 0; c < 4; c++) for (let k = 0; k < 3; k++) floats[n * 15 + c * 3 + k] = e[c * 4 + k] * (c < 3 ? unit : 1);
      floats.set(away, n * 15 + 12);
    });
    const q = (v: number) => Math.round(v / unit * 32767);
    const body = [
      Buffer.from(floats.buffer),
      Buffer.from(Int16Array.from({ length: pos.count * 3 }, (_, i) => q(pos.getComponent(Math.floor(i / 3), i % 3))).buffer),
      Buffer.from(Int16Array.from(drawn.flatMap(([a, b]) => [...a.toArray(), ...b.toArray()].map(q))).buffer),
      Buffer.from(Uint16Array.from(index).buffer),
      Buffer.from(Int8Array.from({ length: pos.count * 3 }, (_, i) => Math.round(normal.getComponent(Math.floor(i / 3), i % 3) * 127)).buffer),
      Buffer.from(Uint8Array.from(drawn.map(l => l[2]))),
    ];
    const size = body.reduce((sum, b) => sum + b.length, 0);
    chunks.push(...body, Buffer.alloc((4 - size % 4) % 4));
    tris += index.length / 3 * group.length; lines += drawn.length * group.length;
  }
  let json = JSON.stringify({ parts: names, hub: hub.toArray().map(round), drift: hub.toArray().map((v, k) => round(v * SPREAD[kind][k])), pieces: header });
  json += " ".repeat((4 - json.length % 4) % 4);
  const length = Buffer.alloc(4); length.writeUInt32LE(json.length);
  const out = Buffer.concat([length, Buffer.from(json), ...chunks]);
  writeFileSync(`public/records/${kind}.bin`, out);
  console.log(kind, { parts: names.join(', '), pieces: header.length, tris, lines, kb: Math.round(out.length / 1024) });
}
