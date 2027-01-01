/**
 * Turns each machine into a cloud of record sheets: `node --import tsx scripts/records/bake.mts`.
 * Output is public/records/<kind>.bin, ten bytes a sheet: int16 position × 3
 * (units of 1/8192), int8 normal × 3, uint8 exposure. The browser loads only these files.
 */
import { writeFileSync } from "node:fs";
import * as T from "three";
import { model, type ObjectKind } from "./machines";
import { shapes } from "./shapes";

const SHEETS = 10_000, SAMPLES = 160_000, VIEWS = 72, RES = 150;
let seed = 71;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

function sample(root: T.Object3D) {
  root.updateMatrixWorld(true);
  const tris: number[] = [], areas: number[] = [];
  const m = new T.Matrix4(), i4 = new T.Matrix4();
  const [a, b, c, n] = [0, 0, 0, 0].map(() => new T.Vector3());
  let total = 0;
  root.traverse(node => {
    const mesh = node as T.InstancedMesh;
    if (!mesh.isMesh) return;
    const pos = mesh.geometry.getAttribute("position"), index = mesh.geometry.index;
    for (let i = 0; i < (mesh.isInstancedMesh ? mesh.count : 1); i++) {
      m.copy(mesh.matrixWorld);
      if (mesh.isInstancedMesh) { mesh.getMatrixAt(i, i4); m.multiply(i4); }
      for (let t = 0; t < (index?.count ?? pos.count); t += 3) {
        const at = (k: number) => index ? index.getX(t + k) : t + k;
        a.fromBufferAttribute(pos, at(0)).applyMatrix4(m);
        b.fromBufferAttribute(pos, at(1)).applyMatrix4(m);
        c.fromBufferAttribute(pos, at(2)).applyMatrix4(m);
        const area = n.crossVectors(b.clone().sub(a), c.clone().sub(a)).length() / 2;
        if (area < 1e-7) continue;
        n.normalize();
        tris.push(...a.toArray(), ...b.toArray(), ...c.toArray(), ...n.toArray());
        areas.push(total += area);
      }
    }
  });
  const points = new Float32Array(SAMPLES * 6);
  for (let i = 0; i < SAMPLES; i++) {
    const want = random() * total;
    let lo = 0, hi = areas.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (areas[mid] < want) lo = mid + 1; else hi = mid; }
    let u = random(), v = random();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const o = lo * 12;
    for (let k = 0; k < 3; k++) {
      points[i * 6 + k] = tris[o + k] * (1 - u - v) + tris[o + 3 + k] * u + tris[o + 6 + k] * v;
      points[i * 6 + 3 + k] = tris[o + 9 + k];
    }
  }
  return points;
}

/** Depth maps from every side. How many see a point is its exposure, and the
 * side they see it from settles which way the sheet faces. */
function expose(points: Float32Array) {
  const seen = new Float32Array(SAMPLES), facing = new Float32Array(SAMPLES * 3);
  for (let v = 0; v < VIEWS; v++) {
    const y = 1 - 2 * (v + .5) / VIEWS, r = Math.sqrt(1 - y * y), phi = v * 2.399963;
    const d = new T.Vector3(r * Math.cos(phi), y, r * Math.sin(phi));
    const s = new T.Vector3(0, 1, 0).cross(d).normalize(), t = d.clone().cross(s);
    const depth = new Float32Array(RES * RES).fill(-99), cell = new Int32Array(SAMPLES), z = new Float32Array(SAMPLES);
    for (let i = 0; i < SAMPLES; i++) {
      const [px, py, pz] = points.subarray(i * 6, i * 6 + 3);
      const gx = Math.floor(((px * s.x + py * s.y + pz * s.z) / 6.8 + .5) * RES);
      const gy = Math.floor(((px * t.x + py * t.y + pz * t.z) / 6.8 + .5) * RES);
      cell[i] = gy * RES + gx;
      z[i] = px * d.x + py * d.y + pz * d.z;
      if (z[i] > depth[cell[i]]) depth[cell[i]] = z[i];
    }
    for (let i = 0; i < SAMPLES; i++) if (z[i] > depth[cell[i]] - .055) {
      seen[i]++;
      facing[i * 3] += d.x; facing[i * 3 + 1] += d.y; facing[i * 3 + 2] += d.z;
    }
  }
  return { seen, facing };
}

const kinds: ObjectKind[] = ["turbofan", "scanner", "rotor", "optics"];
const wanted = process.argv.slice(2);
for (const kind of [...kinds, ...Object.keys(shapes)]) {
  if (wanted.length && !wanted.includes(kind)) continue;
  let root: T.Object3D;
  if (kind in shapes) root = shapes[kind as keyof typeof shapes]();
  else { const view = model(kind as ObjectKind); view.move(.6); root = new T.Group().add(view.object); }
  // Fit every machine to the same sphere, so one camera serves them all.
  const box = new T.Box3().setFromObject(root, true), mid = box.getCenter(new T.Vector3());
  const points = sample(root);
  let reach = 0;
  for (let i = 0; i < SAMPLES; i++) {
    for (let k = 0; k < 3; k++) points[i * 6 + k] -= mid.getComponent(k);
    reach = Math.max(reach, Math.hypot(points[i * 6], points[i * 6 + 1], points[i * 6 + 2]));
  }
  for (let i = 0; i < SAMPLES; i++) for (let k = 0; k < 3; k++) points[i * 6 + k] *= 2.9 / reach;
  const { seen, facing } = expose(points);
  // Visible points first in line, weighted by how exposed they are.
  const picks = Array.from({ length: SAMPLES }, (_, i) => ({ i, w: seen[i] < 3 ? 9 : Math.pow(random(), 1) / Math.sqrt(seen[i]) }))
    .sort((p, q) => p.w - q.w).slice(0, SHEETS).map(p => p.i)
    // A loose sweep along the long axis keeps flights coherent between machines.
    .map(i => ({ i, key: points[i * 6] + .5 * points[i * 6 + 1] + (random() - .5) * .9 }))
    .sort((p, q) => p.key - q.key).map(p => p.i);
  const peak = Math.max(...picks.map(i => seen[i]));
  const out = Buffer.alloc(SHEETS * 10);
  picks.forEach((i, n) => {
    const face = [0, 1, 2].reduce((sum, k) => sum + points[i * 6 + 3 + k] * facing[i * 3 + k], 0) < 0 ? -1 : 1;
    for (let k = 0; k < 3; k++) {
      out.writeInt16LE(Math.round(points[i * 6 + k] * 8192), n * 10 + k * 2);
      out.writeInt8(Math.round(points[i * 6 + 3 + k] * face * 127), n * 10 + 6 + k);
    }
    out.writeUInt8(Math.round(255 * seen[i] / peak), n * 10 + 9);
  });
  writeFileSync(`public/records/${kind}.bin`, out);
  console.log(kind, "peak", peak);
}
