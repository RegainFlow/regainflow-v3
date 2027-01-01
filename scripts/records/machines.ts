import * as T from "three";

export type ObjectKind = "turbofan" | "scanner" | "optics" | "rotor";
export type Mechanism = {
  object: T.Group;
  width: number;
  yaw: number;
  pitch: number;
  move: (seconds: number) => void;
  /** Each animated transform is a separate coordinate system for batching. */
  moving?: T.Object3D[];
};

const pi = Math.PI;
type Vec = [number, number, number];
type Surface = T.Material;

function workshop() {
  const steel = (color: number, metalness = .78, roughness = .26) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide });
  const silver = steel(0xbfcddd), navy = steel(0x172b49), dark = steel(0x0a1324, .38);
  const white = steel(0xf2f6ff, .27), blue = steel(0x124bdd, .56, .21), gold = steel(0xe69252);
  const light = new T.MeshBasicMaterial({ color: 0x80deff });
  const group = (parent: T.Group, x=0, y=0, z=0) => {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x,y,z);
    return g;
  };
  // Keep buffers local to one model so a stage can dispose them together.
  const geometries = new Map<string, T.BufferGeometry>();
  function geometry(key: string, build: () => T.BufferGeometry) {
    const cached = geometries.get(key);
    if (cached) return cached;
    const result = build();
    geometries.set(key, result);
    return result;
  }
  const cube = new T.BoxGeometry();
  // Rounded injection-moulded housings and ball-milled metal edges.
  function bevel(g:T.Group,p:Vec,size:Vec,r:number,mat:Surface) {
    const shape = geometry(`bevel:${size}:${r}`, () => roundedBox(size,r));
    return part(g,shape,mat,p);
  }
  function roundedBox(size:Vec,r:number) {
    const shape = new T.BoxGeometry(...size, 10,10,10);
    const pos=shape.getAttribute("position");
    const inner=new T.Vector3(...size).multiplyScalar(.5).addScalar(-r);
    const min=inner.clone().negate(), a=new T.Vector3(), b=new T.Vector3();
    for(let i=0;i<pos.count;i++){
      a.fromBufferAttribute(pos,i);
      b.copy(a).clamp(min,inner);
      a.sub(b).normalize().multiplyScalar(r).add(b);
      pos.setXYZ(i,a.x,a.y,a.z);
    }
    shape.computeVertexNormals();
    return shape;
  }
  function bolts(g:T.Group,y:number,radius:number,n:number,size:number,mat:Surface) {
    const m=new T.InstancedMesh(geometry(`bolt:${size}`, () => new T.CylinderGeometry(size,size,size,6)),mat,n);
    for(let i=0;i<n;i++){
      const a=2*Math.PI*i/n;
      m.setMatrixAt(i,new T.Matrix4().makeRotationY(a).setPosition(Math.cos(a)*radius,y,Math.sin(a)*radius));
    }
    g.add(m);
    return m;
  }
  function part(g: T.Group, geo: T.BufferGeometry, mat: Surface, p: Vec) {
    const m = new T.Mesh(geo,mat);
    m.position.set(...p);
    g.add(m);
    return m;
  }
  function box(g: T.Group, p: Vec, size: Vec, mat: Surface) {
    const m = part(g,cube,mat,p);
    m.scale.set(...size);
    return m;
  }
  function cyl(g: T.Group, p: Vec, r: number, length: number, mat: Surface, end=r, segments=48) {
    // Uniform cylinders (including rods) differ only by transform.
    if (r === end) {
      const unit = geometry(`tube:${segments}`, () => new T.CylinderGeometry(1,1,1,segments));
      const mesh = part(g,unit,mat,p);
      mesh.scale.set(r,length,r);
      return mesh;
    }
    const shape = geometry(`cylinder:${r}:${end}:${length}:${segments}`,
      () => new T.CylinderGeometry(end,r,length,segments));
    return part(g,shape,mat,p);
  }
  function ring(g: T.Group, y: number, r: number, thickness: number, mat: Surface) {
    const shape = geometry(`ring:${r}:${thickness}`, () => new T.TorusGeometry(r,thickness,10,80));
    const m = part(g,shape,mat,[0,y,0]);
    m.rotation.x = pi/2;
    return m;
  }
  function rod(g: T.Group, a: Vec, b: Vec, r: number, mat: Surface) {
    const start = new T.Vector3(...a), end = new T.Vector3(...b);
    const m = cyl(g, start.clone().lerp(end,.5).toArray(),r,start.distanceTo(end),mat,r,8);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());
    return m;
  }
  return {silver,navy,dark,white,blue,light,gold,box,cyl,rod,group,ring,part,bevel,bolts};
}

type Kit = ReturnType<typeof workshop>;

// Swept airfoils, batched into one draw call per stage. The twist changes
// continuously from root to tip. The section is illustrative, not to scale.
function fan(g: T.Group, y: number, radius: number, n: number, mat: Surface) {
  const geo = new T.BufferGeometry(), coords: number[] = [], faces: number[] = [];
  const large=radius>1;
  const spans=large?30:9, chords=large?12:4;
  for (let k=0; k<=spans; k++) {
    const s=k/spans, r=radius*(.236+.764*s);
    const sweep=large ? .46*s*s-.19*s : .33*s*s-.06*s;
    for(let c=0;c<=chords;c++){
      const v=c/chords, edge=v*2-1;
      const theta=sweep+edge*pi/n*(1.14-.16*s)+.026*(1-edge*edge);
      // Bow each section across its chord. A rolled leading edge catches
      // a thin rim of light even at grazing angles.
      const camber=(1-edge*edge)*(.046-.018*s)+.009*Math.exp(-v*26);
      const axial=edge*(large?.113-.046*s:.081-.047*s)+camber+.072*s*s;
      coords.push(r*Math.cos(theta),radius*axial,r*Math.sin(theta));
      const a=k*(chords+1)+c,b=a-chords-1;
      if(k&&c)faces.push(b-1,b,a-1,a-1,b,a);
    }
  }
  geo.setAttribute("position",new T.Float32BufferAttribute(coords,3));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  const blades=new T.InstancedMesh(geo,mat,n);
  for(let i=0;i<n;i++) blades.setMatrixAt(i,new T.Matrix4().makeRotationY(i*2*pi/n));
  blades.position.y=y;
  g.add(blades);
  return blades;
}

function engine(k: Kit): Mechanism {
  const {silver,navy,dark,blue,gold,cyl,rod,group,ring,part}=k;
  const object=new T.Group(), axis=group(object);
  axis.rotation.z=-pi/2;
  const intake=group(axis), core=group(axis), hot=group(axis), exhaust=group(axis);
  const rotor=group(intake);
  function shell(g:T.Group, from:number, to:number, r:number, end:number, mat:Surface, cut=false) {
    part(g,new T.CylinderGeometry(end,r,to-from,80,1,true,cut ? 1.15 : 0,cut ? 4 : 2*pi),mat,[0,(from+to)/2,0]);
  }
  const titanium=new T.MeshStandardMaterial({color:0x748397,metalness:.86,roughness:.29,side:T.DoubleSide});
  const graphite=new T.MeshStandardMaterial({color:0x192638,metalness:.63,roughness:.31,side:T.DoubleSide});
  cyl(axis,[0,.13,0],.092,4.18,silver);
  shell(intake,-1.98,-1.39,1.35,1.38,navy);
  shell(intake,-1.39,-.86,1.38,1.12,silver,true);
  shell(intake,-.86,-.61,1.12,.90,navy,true);
  // Roll the lip back into the duct, including the inner acoustic liner.
  const inlet=[[1.38,-1.62],[1.389,-1.75],[1.39,-1.89],[1.385,-1.956],
    [1.372,-2.002],[1.351,-2.029],[1.317,-2.045],[1.284,-2.042],
    [1.254,-2.026],[1.233,-1.998],[1.23,-1.95],[1.235,-1.925]];
  part(intake,new T.LatheGeometry(inlet.map(([r,y])=>new T.Vector2(r,y)),128),silver,[0,0,0]);
  shell(intake,-1.86,-1.69,1.391,1.392,navy);
  ring(intake,-1.815,1.392,.005,blue);
  ring(intake,-1.73,1.392,.007,titanium);
  shell(intake,-1.985,-1.4,1.235,1.246,graphite);
  ring(intake,-1.956,1.235,.008,titanium);
  ring(intake,-1.885,1.238,.006,blue);
  for(let i=0;i<7;i++) ring(intake,-1.42-i*.062,1.375-i*.004,i===0?.036:.01,i===0?blue:silver);
  // The outlet guide vanes stay fixed behind the rotating fan.
  cyl(intake,[0,-1.38,0],1.222,.035,dark,1.21,96);
  const guide=fan(intake,-1.495,1.204,40,graphite);
  guide.scale.z=-1;
  fan(rotor,-1.755,1.229,22,titanium);
  const spinner=new T.LatheGeometry(Array.from({length:41},(_,i)=>{
    const t=i/40*pi/2;
    return new T.Vector2(.346*Math.sin(t),-1.79-.483*Math.cos(t));
  }),80);
  part(rotor,spinner,graphite,[0,0,0]);
  cyl(rotor,[0,-1.744,0],.346,.096,graphite);
  ring(rotor,-1.809,.345,.008,silver);
  ring(rotor,-1.772,.346,.005,titanium);
  cyl(intake,[0,-1.19,0],.67,.95,dark,.56);
  for(let i=0;i<13;i++) {
    const arm=group(intake);
    arm.rotation.y=2*pi*i/13;
    rod(arm,[.54,-1.05,0],[1.34,-1.45,.21],.034,silver);
  }
  shell(core,-.68,.7,.82,.68,navy,true);
  const stages=Array.from({length:9},(_,i)=>{
    const y=-1.13+i*.195, r=.77-i*.022;
    cyl(core,[0,y,0],r*.6,.192,i%2?navy:dark);
    ring(core,y-.059,r*.64,.023,silver);
    return fan(core,y,r,39,i%3===0?navy:titanium);
  });
  ring(core,-.57,.83,.04,blue);
  ring(core,.62,.674,.034,silver);
  shell(hot,.7,1.6,.705,.76,navy,true);
  cyl(hot,[0,1,0],.43,.74,dark,.53);
  for(let i=0;i<18;i++) {
    const chamber=group(hot);
    chamber.rotation.y=i*pi/9;
    cyl(chamber,[.54,.895,0],.076,.43,i%3?graphite:gold,.11,32);
    cyl(chamber,[.54,1.11,0],.108,.046,navy);
  }
  const turbine=[1.23,1.41,1.59].map((y,i)=>fan(hot,y,.68+i*.025,32,i===1?gold:silver));
  shell(exhaust,1.62,2.31,.79,.61,titanium);
  for(let j=0;j<6;j++){
    const pipe=group(core);
    pipe.rotation.y=.28+j*.245;
    const run=new T.CatmullRomCurve3([
      new T.Vector3(1.084,-.91,0),new T.Vector3(.921,-.725,.02),
      new T.Vector3(.906,-.34,-.12),new T.Vector3(.851,.13,-.24),
      new T.Vector3(.843,.46,-.24),new T.Vector3(.862,.78,-.16),
      new T.Vector3(.842,1.31,-.14),new T.Vector3(.756,1.57,-.04)]);
    part(pipe,new T.TubeGeometry(run,44,j%2?.013:.021,8,false),j%2?graphite:silver,[0,0,0]);
    for(const y of [.91,1.1])cyl(pipe,[.862,y,-.15],.033,.043,navy,.033,8);
  }
  ring(exhaust,1.65,.798,.04,navy);
  ring(exhaust,2.31,.6,.032,blue);
  cyl(exhaust,[0,2.19,0],.445,.81,dark,.075);
  for(let i=0;i<11;i++) {
    const tube=group(core);
    tube.rotation.y=1.1+i*.389;
    rod(tube,[.86,-.56,0],[.84,.52,.16],.023,i%3?(i%2?navy:silver):gold);
    rod(tube,[.84,.52,.16],[.65,.65,.13],.021,silver);
  }
  k.bolts(intake,-1.993,1.241,64,.016,navy);
  k.bolts(rotor,-1.826,.343,22,.012,titanium);
  ring(intake,-1.62,1.365,.033,blue);
  const spiral:T.Vector3[]=[];
  for(let j=0;j<=64;j++){
    const u=j/64, a=2.25*pi*u, t=1.18*u, r=.347*Math.sin(t);
    spiral.push(new T.Vector3(r*Math.cos(a),-1.79-.484*Math.cos(t),r*Math.sin(a)));
  }
  part(rotor,new T.TubeGeometry(new T.CatmullRomCurve3(spiral),84,.014,8,false),k.white,[0,0,0]);
  // Compressor flanges and case fasteners.
  for(const [y,r] of [[-.65,.86],[-.26,.797],[.16,.75],[.57,.71],[1.57,.78]]){
    ring(core,y,r,.024,titanium);
    ring(core,y+.046,r-.004,.011,silver);
    k.bolts(core,y-.015,r,36,.032,silver);
  }
  for(let j=0;j<8;j++)ring(exhaust,1.7+j*.073,.776-j*.019,.011,j===3?gold:navy);
  for(let j=0;j<12;j++){
    const conduit=group(core);
    conduit.rotation.y=1.06+j*.36;
    cyl(conduit,[.857,-.29,0],.039,.105,j%3?graphite:silver,.039,8);
    cyl(conduit,[.85,.28,.124],.035,.071,titanium,.035,8);
    cyl(conduit,[.846,.5,.154],.038,.05,navy,.038,8);
  }
  return {object,moving:[rotor],width:5.43,yaw:.71,pitch:.21,move(t){
    rotor.rotation.y=t*.65;
    stages.forEach(m=>{m.rotation.y=1.4*t;});
    turbine.forEach(m=>{m.rotation.y=1.4*t;});
  }};
}

function scanner(k:Kit): Mechanism {
  const {group,box,ring,white,navy,silver,blue,light}=k;
  const object=new T.Group(), gantry=group(object,0,.29,-.55);
  // Balance the gantry and the fully extended table about the yaw axis.
  object.position.z = -.42;
  gantry.rotation.x=pi/2;
  ring(gantry,0,1.035,.446,white);
  ring(gantry,.27,1.00,.205,silver);
  ring(gantry,.36,.90,.099,navy);
  ring(gantry,.375,.785,.032,light);
  ring(gantry,-.13,1.44,.063,blue);
  k.bevel(object,[0,-.97,-.62],[2.28,.65,.97],.19,white);
  box(object,[0,-1.32,-.62],[2.42,.09,1.1],navy);
  const sled=group(object,0,0,.8);
  box(object,[0,-.89,1.38],[.68,.83,1.7],silver);
  box(object,[0,-1.32,1.35],[.96,.11,2.12],navy);
  box(sled,[0,-.315,0],[.84,.13,3.83],white);
  box(sled,[0,-.217,0],[.74,.075,3.72],blue);
  k.bevel(sled,[0,-.13,-1.42],[.61,.14,.47],.064,white);
  for (const d of [-1,1]) {
    box(object,[1.15*d,.25,-.145],[.35,.31,.13],navy);
    box(object,[1.15*d,.27,-.075],[.28,.14,.012],light);
  }
  ring(gantry,.443,.876,.021,light);
  ring(gantry,.27,1.335,.012,silver);
  ring(gantry,.433,1.14,.015,blue);
  k.bolts(gantry,.437,1.085,54,.012,navy);
  for(const side of [-1,1]){
    box(object,[side*.32,-.79,1.37],[.09,.6,1.64],navy);
    box(object,[side*.375,-.66,1.37],[.031,.053,1.53],blue);
    for(let i=0;i<4;i++)box(object,[side*1.15-.115+.073*i,.173,-.067],[.044,.021,.01],i===3?light:blue);
    for(let i=0;i<14;i++)box(sled,[side*.378,-.211,.15+i*.109],[.03,.05,.016],white);
  }
  return {object,moving:[sled],width:5.54,yaw:-.65,pitch:.29,move(t){sled.position.z=.77+.56*Math.cos(t*.8);}};
}

function optics(k:Kit):Mechanism {
  const {box,group,bevel,navy,blue,light,silver,dark,ring,cyl,bolts}=k;
  const object=new T.Group(),lens=group(object);
  bevel(object,[0,-1.03,0],[2.49,.22,2.49],.103,navy);
  bevel(object,[0,-.84,0],[2.16,.19,2.16],.087,blue);
  for(let i=0;i<12;i++){
    const x=(i-5.5)*.19;
    for(const s of [-1,1]) {
      box(object,[x,-1.044,s*1.32],[.075,.088,.29],silver);
      box(object,[s*1.32,-1.044,x],[.29,.088,.075],silver);
    }
  }
  cyl(lens,[0,-.54,0],1,.43,navy);
  for(let j=0;j<6;j++) ring(lens,-.71+.065*j,1.002,.02,j===3?light:silver);
  cyl(lens,[0,.08,0],.7,.74,blue,.95);
  ring(lens,.47,.94,.07,silver);
  cyl(lens,[0,.63,0],1,.32,dark);
  bolts(lens,.808,.91,38,.026,silver);
  ring(lens,.775,.996,.026,silver);
  ring(lens,.82,.797,.031,light);
  const glass=new T.MeshPhysicalMaterial({color:0x205bfc,metalness:.6,roughness:.125,clearcoat:1,iridescence:.62});
  const dome=k.part(lens,new T.SphereGeometry(.77,56,32),glass,[0,.8,0]);
  dome.scale.y=.39;
  for(let i=0;i<4;i++)ring(lens,.8+i*.08,.76-i*.098,.009,blue);
  return {object,moving:[lens],width:5.2,yaw:-.62,pitch:.54,move(t){lens.position.y=.08*Math.sin(t*1.45);lens.rotation.y=t*.22;}};
}

function rotor(k:Kit):Mechanism {
  const object=new T.Group(), wheel=k.group(object);
  wheel.rotation.x=1.57;
  const vanes=fan(wheel,0,1.68,36,k.silver);
  k.ring(wheel,0,1.72,.029,k.blue);
  k.cyl(wheel,[0,0,0],.61,.75,k.navy,.52);
  k.ring(wheel,.38,.45,.073,k.silver);
  k.bolts(wheel,.405,.42,21,.042,k.navy);
  k.cyl(wheel,[0,.48,0],.348,.243,k.blue,.302);
  k.cyl(wheel,[0,.613,0],.23,.085,k.dark);
  k.ring(wheel,.664,.206,.018,k.light);
  return {object,width:5.56,yaw:-.62,pitch:.25,move(t){vanes.rotation.y=t*.28;}};
}

// Preserve all animation pivots, existing instanced fans and bolt circles.
// Repeated rigid parts share one draw per material/geometry within a pivot.
function batchParts({ object, moving = [] }: Mechanism) {
  object.updateMatrixWorld(true);
  const pivots = new Set(moving);
  const batches = new Map<string, { pivot: T.Object3D; parts: T.Mesh[] }>();
  function visit(node: T.Object3D, pivot: T.Object3D) {
    if (pivots.has(node)) pivot = node;
    if (node instanceof T.Mesh && node !== pivot && !(node instanceof T.InstancedMesh)) {
      const key = `${pivot.id}:${node.geometry.id}:${node.material.id}`;
      const batch = batches.get(key);
      if (batch) batch.parts.push(node);
      else batches.set(key, { pivot, parts: [node] });
    }
    for (const child of node.children) visit(child, pivot);
  }
  visit(object, object);
  const inverse = new T.Matrix4(), local = new T.Matrix4();
  for (const { pivot, parts } of batches.values()) {
    if (parts.length < 2) continue;
    const { geometry, material } = parts[0];
    const batch = new T.InstancedMesh(geometry, material, parts.length);
    inverse.copy(pivot.matrixWorld).invert();
    parts.forEach((part, i) => {
      batch.setMatrixAt(i, local.multiplyMatrices(inverse, part.matrixWorld));
      part.removeFromParent();
    });
    pivot.add(batch);
  }
}

export function model(kind:ObjectKind) {
  const factories:Record<ObjectKind,(k:Kit)=>Mechanism>={ turbofan:engine, scanner, optics, rotor };
  const assembly = factories[kind](workshop());
  batchParts(assembly);
  return assembly;
}
