import assert from "node:assert/strict";
import { test } from "node:test";
import { Matrix4, Vector3, type InstancedMesh } from "three";
import { frameWidth, pitchSwing } from "../../components/industry/stage";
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

for (const kind of ["turbofan", "scanner", "store"] as const) {
  test(`${kind} clears the frame through a full turn, tilt and autoplay`, () => {
    const view = model(kind);
    const vertex = new Vector3(), matrix = new Matrix4(), instance = new Matrix4();
    const poses = [-.72, -.45, 0, .08, .36, .67].map(tilt => ({
      tilt, x: 0, y: 0, angle: Math.abs(view.pitch + tilt) + pitchSwing,
    }));
    // Both limits of the sliding bed and two distinct fan positions.
    for (const t of [0, Math.PI / .8]) {
      view.move(t);
      view.object.updateMatrixWorld(true);
      view.object.traverse(node => {
        const mesh = node as InstancedMesh;
        if (!mesh.isMesh) return;
        const positions = mesh.geometry.getAttribute("position");
        for (let i = 0; i < (mesh.isInstancedMesh ? mesh.count : 1); i++) {
          matrix.copy(mesh.matrixWorld);
          if (mesh.isInstancedMesh) {
            mesh.getMatrixAt(i, instance);
            matrix.multiply(instance);
          }
          for (let j = 0; j < positions.count; j++) {
            vertex.fromBufferAttribute(positions, j).applyMatrix4(matrix);
            // Sweeping yaw traces a circle. Project its furthest point
            // onto the vertical axis at the worst pitch in the interval.
            const r = Math.hypot(vertex.x, vertex.z), y = Math.abs(vertex.y);
            const peak = Math.atan2(r, y);
            for (const pose of poses) {
              const p = Math.min(peak, pose.angle);
              pose.x = Math.max(pose.x, r);
              pose.y = Math.max(pose.y, y * Math.cos(p) + r * Math.sin(p));
            }
          }
        }
      });
    }
    for (const {tilt, x, y} of poses) {
      for (const aspect of [1, 10 / 7, 16 / 9]) {
        const width = frameWidth(kind, view, aspect, tilt);
        assert.ok(x <= .461 * width, `width at ${tilt}, ${aspect}`);
        assert.ok(y <= .461 * width / aspect, `height at ${tilt}, ${aspect}`);
      }
    }
  });
}
