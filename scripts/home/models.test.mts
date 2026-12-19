import assert from "node:assert/strict";
import { test } from "node:test";
import type { InstancedMesh } from "three";
import { model, type ObjectKind } from "../../components/industry/models";

// Count mesh submissions before device-specific culling and extra passes.
// Keep a little headroom for new details, but catch a return to one draw
// per screw, pipe, or printed line.
const limits = {
  turbofan: 110, scanner: 25, store: 18, conveyor: 30, radio: 32, wind: 40,
  optics: 24, archive: 65, routing: 30, platform: 16, rotor: 12,
  records: 24, decision: 35, transfer: 25,
} satisfies Record<ObjectKind, number>;

for (const kind of Object.keys(limits) as ObjectKind[]) {
  test(`${kind} keeps its moving parts attached and stays within its draw budget`, () => {
    const view = model(kind);
    view.move(0);
    view.object.updateMatrixWorld(true);
    const pivots = view.moving ?? [];
    const initial = pivots.map(p => p.matrixWorld.clone());
    view.move(1.25);
    view.object.updateMatrixWorld(true);
    for (const [i, pivot] of pivots.entries()) {
      assert.ok(view.object.getObjectById(pivot.id), "detached animation pivot");
      assert.ok(!initial[i].equals(pivot.matrixWorld), "frozen animation pivot");
    }
    let draws = 0;
    view.object.traverse(node => {
      const mesh = node as InstancedMesh;
      if (!mesh.isMesh) return;
      draws++;
      if (mesh.isInstancedMesh) assert.ok(mesh.count > 0);
    });
    assert.ok(draws > 0 && draws <= limits[kind], `${draws} draws for ${kind}`);
  });
}
