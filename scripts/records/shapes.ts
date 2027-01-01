import * as T from "three";

/** Silhouettes used only by the bake. They never ship to the browser. */
type Vec = [number, number, number];
const skin = new T.MeshBasicMaterial();

function kit(root: T.Group) {
  const add = (geometry: T.BufferGeometry, at: Vec, turn: Vec = [0, 0, 0], parent: T.Object3D = root) => {
    const mesh = new T.Mesh(geometry, skin);
    mesh.position.set(...at);
    mesh.rotation.set(...turn);
    parent.add(mesh);
    return mesh;
  };
  return {
    add,
    box: (at: Vec, size: Vec, turn?: Vec, parent?: T.Object3D) => add(new T.BoxGeometry(...size), at, turn, parent),
    tube: (at: Vec, r: number, h: number, turn?: Vec, end = r, parent?: T.Object3D) =>
      add(new T.CylinderGeometry(end, r, h, 36), at, turn, parent),
    beam: (a: Vec, b: Vec, w: number, d: number, taper = 1) => {
      const from = new T.Vector3(...a), to = new T.Vector3(...b);
      const shape = new T.CylinderGeometry(w * taper, w, from.distanceTo(to), 4, 1);
      shape.rotateY(Math.PI / 4);
      shape.scale(1, 1, d / w);
      const mesh = add(shape, from.clone().lerp(to, .5).toArray() as Vec);
      mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), to.sub(from).normalize());
      return mesh;
    },
  };
}

function helicopter() {
  const root = new T.Group(), { add, box, tube, beam } = kit(root);
  const body = add(new T.SphereGeometry(1, 48, 32), [-.55, -.1, 0]);
  body.scale.set(1.35, .62, .56);
  const cowl = add(new T.SphereGeometry(1, 36, 24), [-.35, .5, 0]);
  cowl.scale.set(.85, .27, .34);
  tube([1.45, .12, 0], .27, 2.5, [0, 0, -Math.PI / 2 + .06], .1);
  beam([2.55, .15, 0], [2.95, .98, 0], .2, .05, .65);
  box([2.45, .16, 0], [.34, .05, 1.1]);
  tube([-.35, .87, 0], .085, .42);
  tube([-.35, 1.06, 0], .2, .12);
  for (let i = 0; i < 4; i++) {
    const arm = new T.Group();
    arm.position.set(-.35, 1.1, 0);
    arm.rotation.y = .38 + i * Math.PI / 2;
    root.add(arm);
    box([1.42, 0, 0], [2.6, .03, .2], [.07, 0, -.018], arm);
  }
  for (let i = 0; i < 4; i++) box([2.84, .86, .13], [.05, .98, .035], [0, 0, i * Math.PI / 4]);
  for (const s of [-1, 1]) {
    tube([-.5, -.98, s * .58], .045, 2.5, [0, 0, Math.PI / 2]);
    beam([-1.78, -.97, s * .58], [-2, -.78, s * .58], .045, .045);
    for (const x of [-1.05, .1]) beam([x, -.5, s * .3], [x, -.98, s * .58], .045, .045);
    box([-.3, -.24, s * .78], [.5, .06, .5]);
    tube([-.3, -.34, s * .95], .13, .95, [0, 0, Math.PI / 2]);
  }
  return root;
}

function excavator() {
  const root = new T.Group(), { box, tube, beam } = kit(root);
  for (const s of [-1, 1]) {
    box([.35, -1.28, s * .72], [2.3, .56, .42]);
    for (const x of [-.8, 1.5]) tube([x, -1.28, s * .72], .28, .42, [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 19; i++) for (const y of [-.985, -1.575]) box([-.75 + i * .122, y, s * .72], [.07, .05, .47]);
    for (let i = 0; i < 5; i++) tube([-.35 + i * .35, -1.4, s * .95], .11, .06, [Math.PI / 2, 0, 0]);
  }
  tube([.35, -.92, 0], .58, .2);
  box([.75, -.5, 0], [1.9, .62, 1.5]);
  box([1.5, -.42, 0], [.55, .85, 1.5]);
  box([-.05, .17, .45], [.82, .95, .62]);
  box([-.05, .69, .45], [.92, .08, .7]);
  box([.95, -.1, -.3], [.95, .25, .7]);
  tube([1.1, .2, -.4], .06, .5);
  beam([-.15, -.35, -.22], [-1.15, 1.3, -.22], .2, .17);
  beam([-1.1, 1.28, -.22], [-2.05, .95, -.22], .19, .16, .8);
  beam([-1.85, 1.22, -.22], [-2.5, -.45, -.22], .17, .13, .7);
  tube([-.85, .35, -.02], .065, 1.15, [0, 0, .62]);
  tube([-.85, .35, -.42], .065, 1.15, [0, 0, .62]);
  const bucket = new T.Mesh(new T.CylinderGeometry(.42, .42, .85, 28, 3, true, 0, Math.PI * 1.15), skin);
  bucket.rotation.set(Math.PI / 2, 2.3, 0);
  bucket.position.set(-2.4, -.78, -.22);
  root.add(bucket);
  for (const s of [-1, 1]) {
    const side = new T.Mesh(new T.CircleGeometry(.42, 24, 2.3 - Math.PI / 2, Math.PI * 1.15), skin);
    side.position.set(-2.4, -.78, -.22 + s * .425);
    root.add(side);
  }
  for (let i = 0; i < 5; i++) box([-2.47, -1.2, -.56 + i * .17], [.2, .06, .08], [0, 0, -.37]);
  return root;
}

function robot() {
  const root = new T.Group(), { box, tube, beam } = kit(root);
  tube([0, -1.55, 0], .85, .16);
  tube([0, -1.28, 0], .58, .42, [0, 0, 0], .5);
  tube([0, -.92, 0], .5, .36);
  box([0, -.62, 0], [.66, .5, .8]);
  tube([.05, -.45, 0], .42, .98, [Math.PI / 2, 0, 0]);
  beam([.05, -.45, .24], [-.75, 1.05, .24], .25, .15, .8);
  beam([.05, -.45, -.24], [-.75, 1.05, -.24], .25, .15, .8);
  tube([-.75, 1.05, 0], .33, .84, [Math.PI / 2, 0, 0]);
  box([-.42, 1.22, 0], [.6, .44, .42], [0, 0, -.1]);
  tube([.55, 1.14, 0], .21, 1.6, [0, 0, -Math.PI / 2 - .1], .15);
  tube([1.38, 1.05, 0], .2, .44, [Math.PI / 2, 0, 0]);
  tube([1.44, .74, 0], .13, .42);
  tube([1.44, .5, 0], .19, .09);
  box([1.44, .4, 0], [.5, .12, .26]);
  for (const s of [-1, 1]) box([1.44 + s * .2, .17, 0], [.09, .4, .2]);
  box([1.44, -.1, 0], [.5, .36, .5]);
  box([1.44, -.9, 0], [1.1, 1.18, .95]);
  box([1.44, -.3, 0], [1.3, .08, 1.1]);
  tube([.34, -.05, .45], .05, 1.3, [0, 0, .5]);
  return root;
}

export const shapes = { helicopter, excavator, robot };
