import * as T from "three";

/** Machines drawn only for the bake. They never ship to the browser. */
type Vec = [number, number, number];
const skin = new T.MeshBasicMaterial(), pi = Math.PI;

function kit(root: T.Group) {
  const named = (part: string, parent: T.Object3D = root) => { const g = new T.Group(); g.userData.part = part; parent.add(g); return g; };
  const add = (to: T.Object3D, geometry: T.BufferGeometry, at: Vec, turn: Vec = [0, 0, 0]) => {
    const mesh = new T.Mesh(geometry, skin);
    mesh.position.set(...at); mesh.rotation.set(...turn); to.add(mesh);
    return mesh;
  };
  const cube = new T.BoxGeometry(), tubes = new Map<string, T.BufferGeometry>();
  return {
    named, add,
    box: (to: T.Object3D, at: Vec, size: Vec, turn?: Vec) => { const m = add(to, cube, at, turn); m.scale.set(...size); return m; },
    tube: (to: T.Object3D, at: Vec, r: number, h: number, turn?: Vec, end = r) => {
      const sides = r > .12 ? 36 : 14, key = `${(end / r).toFixed(3)}:${sides}`;
      if (!tubes.has(key)) tubes.set(key, new T.CylinderGeometry(end / r, 1, 1, sides));
      const m = add(to, tubes.get(key)!, at, turn); m.scale.set(r, h, r); return m;
    },
    beam: (to: T.Object3D, a: Vec, b: Vec, w: number, d: number, taper = 1) => {
      const from = new T.Vector3(...a), end = new T.Vector3(...b), shape = new T.CylinderGeometry(w * taper, w, from.distanceTo(end), 4, 1);
      shape.rotateY(pi / 4); shape.scale(1, 1, d / w);
      const mesh = add(to, shape, from.clone().lerp(end, .5).toArray() as Vec);
      mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(from).normalize());
      return mesh;
    },
    /** A cylinder and its rod, as on any hydraulic ram. */
    ram: (to: T.Object3D, a: Vec, b: Vec, r: number) => {
      const from = new T.Vector3(...a), end = new T.Vector3(...b), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), end.clone().sub(from).normalize());
      for (const [s, e, w] of [[0, .58, r], [.55, 1, r * .5], [.54, .6, r * 1.18]]) {
        const m = add(to, new T.CylinderGeometry(w, w, from.distanceTo(end) * (e - s), 16), from.clone().lerp(end, (s + e) / 2).toArray() as Vec);
        m.quaternion.copy(q);
      }
      for (const p of [a, b]) add(to, new T.CylinderGeometry(r * 1.1, r * 1.1, r * 2.6, 16), p, [pi / 2, 0, 0]);
    },
    hose: (to: T.Object3D, points: Vec[], r: number) =>
      add(to, new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))), 28, r, 6), [0, 0, 0]),
    /** Bolts in a circle about y. */
    bolts: (to: T.Object3D, at: Vec, radius: number, n: number, size: number, turn: Vec = [0, 0, 0]) => {
      const ring = new T.Group(); ring.position.set(...at); ring.rotation.set(...turn); to.add(ring);
      const head = new T.CylinderGeometry(size, size, size, 6);
      for (let i = 0; i < n; i++) add(ring, head, [Math.cos(i * 2 * pi / n) * radius, 0, Math.sin(i * 2 * pi / n) * radius]);
    },
  };
}

function helicopter() {
  const root = new T.Group(), { named, add, box, tube, beam, bolts } = kit(root);
  root.userData.part = "Airframe";
  const body = add(root, new T.SphereGeometry(1, 40, 24), [-.55, -.1, 0]); body.scale.set(1.35, .62, .56);
  for (const s of [-1, 1]) {
    for (const [x, w] of [[-1.15, .5], [-.5, .6]]) box(root, [x, .02, s * .5], [w, .42, .05], [s * -.12, 0, 0]);
    box(root, [.12, -.02, s * .48], [.42, .4, .05], [s * -.12, 0, 0]);
  }
  const engines = named("Engines");
  for (const s of [-1, 1]) {
    tube(engines, [.05, .5, s * .27], .17, .95, [0, 0, pi / 2]); tube(engines, [-.5, .5, s * .27], .19, .16, [0, 0, pi / 2], .15);
    tube(engines, [.66, .52, s * .3], .11, .3, [0, 0, -pi / 2 + .2], .14); bolts(engines, [-.3, .5, s * .27], .18, 12, .018, [0, 0, pi / 2]);
  }
  const gearbox = named("Main gearbox");
  tube(gearbox, [-.35, .5, 0], .27, .22, undefined, .22); tube(gearbox, [-.35, .69, 0], .2, .18, undefined, .11); bolts(gearbox, [-.35, .62, 0], .245, 14, .022);
  for (let i = 0; i < 4; i++) { const a = i * pi / 2 + .6; beam(gearbox, [-.35 + Math.cos(a) * .36, .4, Math.sin(a) * .34], [-.35 + Math.cos(a) * .14, .76, Math.sin(a) * .14], .022, .022); }
  const tail = named("Tail boom");
  tube(tail, [1.45, .12, 0], .27, 2.5, [0, 0, -pi / 2 + .06], .1); beam(tail, [2.55, .15, 0], [2.95, .98, 0], .2, .05, .65); box(tail, [2.45, .16, 0], [.34, .05, 1.1]);
  for (let i = 0; i < 5; i++) tube(tail, [.55 + i * .42, .17 - i * .026, 0], .262 - i * .029, .03, [0, 0, -pi / 2 + .06]);
  tube(named("Tail drive shaft"), [1.5, .39, 0], .03, 2.5, [0, 0, -pi / 2 - .01]);
  const hub = named("Rotor hub"); hub.userData.spins = true;
  tube(hub, [-.35, .87, 0], .085, .42); tube(hub, [-.35, 1.06, 0], .2, .12); tube(hub, [-.35, .84, 0], .24, .05); tube(hub, [-.35, .79, 0], .22, .03); bolts(hub, [-.35, 1.13, 0], .15, 8, .024);
  for (let i = 0; i < 4; i++) {
    const arm = new T.Group(); arm.position.set(-.35, 1.1, 0); arm.rotation.y = .38 + i * pi / 2; hub.add(arm);
    box(arm, [.27, 0, 0], [.34, .09, .12]); tube(arm, [.42, 0, 0], .06, .14, [0, 0, pi / 2]); beam(arm, [.2, -.24, .11], [.3, -.01, .11], .014, .014);
    const blade = named("Main rotor blades", arm); box(blade, [1.58, 0, 0], [2.28, .03, .2], [.07, 0, -.018]); box(blade, [2.68, -.02, .01], [.1, .034, .22], [.07, 0, -.018]); box(blade, [.56, .015, 0], [.24, .05, .14]);
  }
  const rear = named("Tail rotor");
  tube(rear, [2.84, .86, .1], .07, .12, [pi / 2, 0, 0]);
  for (let i = 0; i < 4; i++) { const a = i * pi / 2; box(rear, [2.84 + Math.cos(a) * .29, .86 + Math.sin(a) * .29, .15], [.46, .07, .022], [0, 0, a]); }
  const gear = named("Landing gear");
  for (const s of [-1, 1]) {
    tube(gear, [-.5, -.98, s * .58], .045, 2.5, [0, 0, pi / 2]); beam(gear, [-1.78, -.97, s * .58], [-2, -.78, s * .58], .045, .045);
    for (const x of [-1.05, .1]) beam(gear, [x, -.5, s * .3], [x, -.98, s * .58], .045, .045);
  }
  const sensor = named("Sensor turret"); add(sensor, new T.SphereGeometry(.16, 20, 14), [-1.62, -.56, 0]); tube(sensor, [-1.6, -.42, 0], .12, .1); tube(sensor, [-1.77, -.58, 0], .06, .05, [0, 0, pi / 2]);
  return root;
}

function excavator() {
  const root = new T.Group(), { named, add, box, tube, beam, ram, hose, bolts } = kit(root);
  const tracks = named("Track links"), frame = named("Rollers and final drive");
  for (const s of [-1, 1]) {
    box(frame, [.35, -1.28, s * .72], [1.9, .22, .3]);
    for (const x of [-.8, 1.5]) { tube(frame, [x, -1.28, s * .72], .25, .3, [pi / 2, 0, 0]); tube(frame, [x, -1.28, s * .9], .12, .1, [pi / 2, 0, 0]); bolts(frame, [x, -1.28, s * .9], .18, 10, .02, [pi / 2, 0, 0]); }
    for (let i = 0; i < 6; i++) tube(frame, [-.42 + i * .31, -1.46, s * .72], .09, .34, [pi / 2, 0, 0]);
    for (let i = 0; i < 2; i++) tube(frame, [0 + i * .7, -1.1, s * .72], .065, .3, [pi / 2, 0, 0]);
    const n = 19, step = 2.3 / n;
    for (let i = 0; i < n; i++) for (const y of [-.99, -1.57]) { box(tracks, [-.74 + i * step, y, s * .72], [.1, .035, .46]); box(tracks, [-.74 + i * step, y + (y < -1.2 ? -.03 : .03), s * .72], [.022, .04, .46]); }
    for (const [x, d] of [[1.5, 1], [-.8, -1]]) for (let i = 1; i < 7; i++) { const a = -pi / 2 + i * pi / 7; box(tracks, [x + d * Math.cos(a) * .29, -1.28 + Math.sin(a) * .29, s * .72], [.035, .1, .46], [0, 0, d * a]); }
  }
  const swing = named("Swing bearing"); tube(swing, [.35, -.92, 0], .58, .12); tube(swing, [.35, -.83, 0], .5, .08); bolts(swing, [.35, -.86, 0], .54, 26, .025);
  const house = named("Engine and pumps");
  box(house, [.95, -.16, -.3], [.62, .34, .4]); for (let i = 0; i < 4; i++) tube(house, [.74 + i * .14, .05, -.3], .05, .12); tube(house, [.5, -.2, -.3], .13, .22, [0, 0, pi / 2]); tube(house, [.52, -.2, -.02], .1, .2, [0, 0, pi / 2]);
  for (let i = 0; i < 9; i++) box(house, [1.3, -.12, -.62 + i * .08], [.05, .42, .03]); tube(house, [1.05, .24, .02], .06, .5); tube(house, [1.05, .5, .02], .075, .04);
  const deck = named("Upper frame"); box(deck, [.62, -.7, 0], [1.9, .14, 1.5]); box(deck, [.95, -.5, .5], [.9, .28, .4]); box(deck, [.9, .16, -.66], [1.0, .5, .03]);
  const weight = named("Counterweight"); add(weight, new T.CylinderGeometry(.95, .95, .72, 30, 1, false, .62, 1.9), [.72, -.28, 0]); 
  const cab = named("Cab"); const [cx, cy, cz] = [-.05, .05, .46];
  for (const x of [-.4, .4]) for (const z of [-.3, .3]) beam(cab, [cx + x, cy - .62, cz + z], [cx + x * .84, cy + .58, cz + z], .035, .035);
  box(cab, [cx, cy + .62, cz], [.82, .06, .68]); box(cab, [cx, cy - .58, cz], [.84, .1, .66]); box(cab, [cx, cy - .12, cz], [.84, .05, .66]); box(cab, [cx + .12, cy - .35, cz], [.26, .3, .3]); box(cab, [cx + .25, cy - .06, cz], [.08, .4, .3]);
  const boom = named("Boom"); beam(boom, [-.15, -.35, -.22], [-.72, .78, -.22], .2, .17); beam(boom, [-.7, .72, -.22], [-1.2, 1.34, -.22], .21, .16, .85); for (const p of [[-.15, -.35, -.22], [-1.16, 1.3, -.22]] as Vec[]) { tube(boom, p, .1, .42, [pi / 2, 0, 0]); tube(boom, p, .05, .5, [pi / 2, 0, 0]); }
  beam(boom, [-1.16, 1.3, -.22], [-2.02, .98, -.22], .19, .15, .8);
  const stick = named("Stick"); beam(stick, [-1.85, 1.22, -.22], [-2.5, -.45, -.22], .17, .13, .7); tube(stick, [-2.0, .95, -.22], .075, .36, [pi / 2, 0, 0]); tube(stick, [-2.48, -.44, -.22], .06, .34, [pi / 2, 0, 0]);
  const rams = named("Hydraulic cylinders");
  for (const z of [-.02, -.42]) ram(rams, [-.5, -.42, z], [-1.02, .98, z], .066);
  ram(rams, [-.95, 1.56, -.22], [-1.86, 1.36, -.22], .062); ram(rams, [-1.66, 1.0, -.22], [-2.22, -.22, -.22], .052);
  const hoses = named("Hydraulic hoses"); for (const z of [-.13, -.19, -.25, -.31]) hose(hoses, [[.25, -.4, z], [-.1, .1, z], [-.55, .98, z], [-.98, 1.58, z], [-1.5, 1.46, z], [-1.95, 1.3, z], [-2.05, .7, z]], .016);
  const bucket = named("Bucket"), shell = new T.Mesh(new T.CylinderGeometry(.42, .42, .85, 28, 3, true, 0, pi * 1.15), skin);
  shell.rotation.set(pi / 2, 2.3, 0); shell.position.set(-2.4, -.78, -.22); bucket.add(shell);
  for (const s of [-1, 1]) add(bucket, new T.CircleGeometry(.42, 24, 2.3 - pi / 2, pi * 1.15), [-2.4, -.78, -.22 + s * .425]);
  for (let i = 0; i < 5; i++) { box(bucket, [-2.47, -1.2, -.56 + i * .17], [.2, .06, .08], [0, 0, -.37]); box(bucket, [-2.33, -1.17, -.56 + i * .17], [.12, .09, .1], [0, 0, -.37]); }
  return root;
}

function robot() {
  const root = new T.Group(), { named, box, tube, beam, hose, bolts } = kit(root);
  const base = named("Base"); tube(base, [0, -1.55, 0], .85, .16); tube(base, [0, -1.28, 0], .58, .42, undefined, .5); bolts(base, [0, -1.45, 0], .74, 12, .045); box(base, [-.6, -1.3, 0], [.26, .26, .34]);
  const one = named("Axis 1 reducer"); tube(one, [0, -.98, 0], .5, .18); tube(one, [0, -.86, 0], .42, .1); bolts(one, [0, -.87, 0], .46, 20, .025);
  const waist = named("Turning column"); box(waist, [0, -.62, 0], [.66, .46, .5]); for (const s of [-1, 1]) tube(waist, [.05, -.45, s * .33], .4, .1, [pi / 2, 0, 0]);
  const two = named("Axis 2 motor and reducer");
  for (const s of [-1, 1]) { tube(two, [.05, -.45, s * .46], .33, .14, [pi / 2, 0, 0]); bolts(two, [.05, -.45, s * .54], .27, 14, .025, [pi / 2, 0, 0]); tube(two, [.05, -.45, s * .66], .17, .26, [pi / 2, 0, 0]); tube(two, [.05, -.45, s * .81], .14, .04, [pi / 2, 0, 0]); }
  const lower = named("Lower arm"); for (const s of [-1, 1]) beam(lower, [.05, -.45, s * .24], [-.75, 1.05, s * .24], .25, .12, .8); for (const t of [.3, .5, .7]) tube(lower, [.05 - .8 * t, -.45 + 1.5 * t, 0], .06, .5, [pi / 2, 0, 0]);
  tube(named("Balancer"), [.34, .0, 0], .085, 1.1, [0, 0, .5]); 
  const three = named("Axis 3 motor and reducer"); tube(three, [-.75, 1.05, 0], .33, .74, [pi / 2, 0, 0]); for (const s of [-1, 1]) { tube(three, [-.75, 1.05, s * .42], .24, .1, [pi / 2, 0, 0]); bolts(three, [-.75, 1.05, s * .48], .19, 12, .022, [pi / 2, 0, 0]); } tube(three, [-1.12, 1.16, 0], .15, .5, [0, 0, -pi / 2 - .1]);
  const upper = named("Upper arm"); box(upper, [-.42, 1.22, 0], [.6, .44, .42], [0, 0, -.1]); tube(upper, [.55, 1.14, 0], .21, 1.6, [0, 0, -pi / 2 - .1], .15); for (const t of [0, .5, 1]) tube(upper, [-.1 + t * 1.3, 1.205 - t * .13, 0], .235 - t * .06, .05, [0, 0, -pi / 2 - .1]);
  const wrist = named("Wrist gears"); tube(wrist, [1.38, 1.05, 0], .2, .44, [pi / 2, 0, 0]); tube(wrist, [1.44, .74, 0], .13, .42); tube(wrist, [1.44, .5, 0], .19, .09); bolts(wrist, [1.44, .555, 0], .15, 8, .022); for (const s of [-1, 1]) tube(wrist, [1.38, 1.05, s * .25], .13, .06, [pi / 2, 0, 0]);
  const grip = named("Gripper"); box(grip, [1.44, .4, 0], [.5, .12, .26]); for (const s of [-1, 1]) { box(grip, [1.44 + s * .2, .17, 0], [.09, .4, .2]); box(grip, [1.44 + s * .2, .3, .14], [.14, .07, .06]); tube(grip, [1.44 + s * .1, .47, .1], .03, .2, [0, 0, pi / 2]); }
  const cables = named("Cable harness"); for (const z of [-.07, 0, .07]) hose(cables, [[-.5, -1.25, z], [-.62, -.5, z], [-.66, .2, z], [-1.16, .9, z], [-1.06, 1.5, z], [-.4, 1.56, z], [.3, 1.42, z], [1.0, 1.28, z], [1.3, 1.26, z]], .026);
  const cell = named("Workpiece"); box(cell, [1.44, -.1, 0], [.5, .36, .5]); tube(cell, [1.44, -.1, .26], .13, .05, [pi / 2, 0, 0]); 
  const stand = named("Fixture"); box(stand, [1.44, -.34, 0], [1.3, .08, 1.1]); for (const x of [-.52, .52]) for (const z of [-.42, .42]) box(stand, [1.44 + x, -.96, z], [.09, 1.16, .09]); box(stand, [1.44, -1.3, 0], [1.1, .05, .9]); for (const s of [-1, 1]) { box(stand, [1.44 + s * .38, -.22, 0], [.16, .16, .22]); tube(stand, [1.44 + s * .38, -.1, 0], .04, .12); }
  return root;
}

export const shapes = { helicopter, excavator, robot };
