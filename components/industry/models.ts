import * as T from "three";

export type ObjectKind = "turbofan" | "scanner" | "store" | "conveyor" | "radio" | "wind";
export type Mechanism = {
  object: T.Group;
  width: number;
  yaw: number;
  pitch: number;
  move: (seconds: number, spread: number) => void;
};

const pi = Math.PI;
type Vec = [number, number, number];
type Surface = T.Material;

function workshop() {
  const steel = (color: number, metalness = .65, roughness = .29) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide });
  const silver = steel(0xb2c3da), navy = steel(0x172b49), dark = steel(0x0a1324, .38);
  const white = steel(0xf2f6ff, .27), blue = steel(0x1754ec, .46), gold = steel(0xe69252);
  const light = new T.MeshBasicMaterial({ color: 0x80deff });
  const group = (parent: T.Group, x=0, y=0, z=0) => {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x,y,z);
    return g;
  };
  const cube = new T.BoxGeometry();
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
    return part(g,new T.CylinderGeometry(end,r,length,segments),mat,p);
  }
  function ring(g: T.Group, y: number, r: number, thickness: number, mat: Surface) {
    const m = part(g,new T.TorusGeometry(r,thickness,10,80),mat,[0,y,0]);
    m.rotation.x = pi/2;
    return m;
  }
  function rod(g: T.Group, a: Vec, b: Vec, r: number, mat: Surface) {
    const start = new T.Vector3(...a), end = new T.Vector3(...b);
    const m = cyl(g, start.clone().lerp(end,.5).toArray(),r,start.distanceTo(end),mat,r,8);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());
    return m;
  }
  return {silver,navy,dark,white,blue,light,gold,box,cyl,rod,group,ring,part};
}

type Kit = ReturnType<typeof workshop>;

// Swept airfoils, batched into one draw call per stage. The twist changes
// continuously from root to tip. The section is illustrative, not to scale.
function fan(g: T.Group, y: number, radius: number, n: number, mat: Surface) {
  const geo = new T.BufferGeometry(), coords: number[] = [], faces: number[] = [];
  for (let k=0; k<=14; k++) {
    const s=k/14, r=radius*(.24+.76*s), sweep=.36*s*s-.06*s;
    for (const edge of [-1,1]) {
      const theta=sweep+edge*pi/n*(1.12-.19*s);
      coords.push(r*Math.cos(theta),radius*(edge*(.119-.076*s)+.086*s*s),r*Math.sin(theta));
    }
    const a=2*k;
    if (k) faces.push(a-2,a-1,a,a,a-1,a+1);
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
  const {silver,navy,dark,blue,light,gold,cyl,rod,group,ring,part}=k;
  const object=new T.Group(), axis=group(object);
  axis.rotation.z=-pi/2;
  const intake=group(axis), core=group(axis), hot=group(axis), exhaust=group(axis);
  const rotor=group(intake);
  function shell(g:T.Group, from:number, to:number, r:number, end:number, mat:Surface, cut=false) {
    part(g,new T.CylinderGeometry(end,r,to-from,80,1,true,cut ? 1.15 : 0,cut ? 4 : 2*pi),mat,[0,(from+to)/2,0]);
  }
  cyl(axis,[0,0,0],.092,4.65,silver);
  shell(intake,-1.98,-1.39,1.35,1.38,navy);
  shell(intake,-1.39,-.86,1.38,1.12,silver,true);
  shell(intake,-.86,-.61,1.12,.90,navy,true);
  ring(intake,-1.97,1.32,.087,silver);
  ring(intake,-1.91,1.238,.018,light);
  for(let i=0;i<7;i++) ring(intake,-1.42-i*.062,1.375-i*.004,i===0?.036:.01,i===0?blue:silver);
  fan(rotor,-1.79,1.23,28,silver);
  cyl(rotor,[0,-1.91,0],.08,.59,navy,.365);
  ring(rotor,-1.96,.205,.024,blue);
  cyl(rotor,[0,-2.235,0],.021,.075,silver,.095);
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
    return fan(core,y,r,39,i%3===0?blue:silver);
  });
  ring(core,-.57,.83,.04,blue);
  ring(core,.62,.674,.034,silver);
  shell(hot,.7,1.6,.705,.76,navy,true);
  cyl(hot,[0,1,0],.43,.74,dark,.53);
  for(let i=0;i<18;i++) {
    const chamber=group(hot);
    chamber.rotation.y=i*pi/9;
    cyl(chamber,[.54,.895,0],.076,.43,i%2?gold:silver,.11,14);
    cyl(chamber,[.54,1.11,0],.108,.046,navy);
  }
  const turbine=[1.23,1.41,1.59].map((y,i)=>fan(hot,y,.68+i*.025,32,i===1?gold:silver));
  shell(exhaust,1.62,2.31,.79,.61,silver);
  ring(exhaust,1.65,.798,.04,navy);
  ring(exhaust,2.31,.6,.032,blue);
  cyl(exhaust,[0,2.19,0],.445,.81,dark,.075);
  for(let i=0;i<11;i++) {
    const tube=group(core);
    tube.rotation.y=1.1+i*.389;
    rod(tube,[.86,-.56,0],[.84,.52,.16],.023,i%3?(i%2?navy:silver):gold);
    rod(tube,[.84,.52,.16],[.65,.65,.13],.021,silver);
  }
  return {object,width:5.85,yaw:.66,pitch:.18,move(t,e){
    rotor.rotation.y=t*.65;
    stages.forEach(m=>{m.rotation.y=1.4*t;});
    turbine.forEach(m=>{m.rotation.y=1.4*t;});
    intake.position.y=-.92*e;
    core.position.y=-.16*e;
    hot.position.y=.59*e;
    exhaust.position.y=1.28*e;
    axis.scale.setScalar(1-.205*e);
  }};
}

function scanner(k:Kit): Mechanism {
  const {group,box,ring,white,navy,silver,blue,light}=k;
  const object=new T.Group(), gantry=group(object,0,.29,-.55);
  gantry.rotation.x=pi/2;
  ring(gantry,0,1.035,.446,white);
  ring(gantry,.27,1.00,.205,silver);
  ring(gantry,.36,.90,.099,navy);
  ring(gantry,.375,.785,.032,light);
  ring(gantry,-.13,1.44,.063,blue);
  box(object,[0,-.97,-.62],[2.28,.65,.97],white);
  box(object,[0,-1.32,-.62],[2.42,.09,1.1],navy);
  const sled=group(object,0,0,.8);
  box(object,[0,-.89,1.38],[.68,.83,1.7],silver);
  box(object,[0,-1.32,1.35],[.96,.11,2.12],navy);
  box(sled,[0,-.315,0],[.84,.13,3.83],white);
  box(sled,[0,-.217,0],[.74,.075,3.72],blue);
  box(sled,[0,-.13,-1.42],[.61,.1,.47],white);
  for (const d of [-1,1]) {
    box(object,[1.15*d,.25,-.145],[.35,.31,.13],navy);
    box(object,[1.15*d,.27,-.075],[.28,.14,.012],light);
  }
  return {object,width:5.7,yaw:-.67,pitch:.32,move(t,e){sled.position.z=.75+.55*Math.cos(t*.62);gantry.position.z=-.55-.36*e;}};
}

function storefront(k:Kit): Mechanism {
  const {group,box,cyl,silver,navy,dark,white,light,blue}=k;
  const object=new T.Group(), facade=group(object);
  box(object,[0,-1.05,0],[4.27,.17,2.78],silver);
  box(object,[0,.03,-.17],[3.8,2.04,1.96],navy);
  box(object,[0,1.12,-.18],[3.99,.14,2.15],white);
  box(facade,[0,.71,.89],[3.72,.58,.18],dark);
  for(let i=0;i<15;i++) {
    const stripe=group(facade,(i-7)*.247,.39,1.13);
    box(stripe,[0,0,0],[.247,.07,.76],i%2?white:blue).rotation.x=.37;
    cyl(stripe,[0,-.17,.35],.12,.085,i%2?white:blue,.12,20).rotation.x=pi/2;
  }
  for (let i=-2;i<3;i++) {
    box(facade,[i*.711,-.344,.868],[.685,1.208,.062],i===1?blue:dark);
    box(facade,[i*.711-.34,-.344,.92],[.035,1.24,.07],silver);
    box(facade,[i*.711,-.26,.902],[.53,.66,.024],navy);
    box(facade,[i*.711,.086,.925],[.51,.022,.02],light);
  }
  const sign=box(facade,[0,.77,.996],[1.42,.065,.025],light);
  for (const x of [-1.68,1.68]) box(facade,[x,-.65,1.16],[.27,.62,.34],silver);
  return {object,width:5.6,yaw:-.49,pitch:.41,move(t,e){
    sign.scale.x=1.25+.32*Math.sin(t*1.7); facade.position.z=e*.54;
  }};
}

function conveyor(k:Kit): Mechanism {
  const {group,box,cyl,silver,navy,dark,white,blue,light}=k;
  const object=new T.Group();
  for(let i=-11;i<=11;i++) cyl(object,[i*.197,-.29,0],.088,1.39,i%4?navy:silver,.088,18).rotation.x=pi/2;
  const gate=group(object);
  for(const d of [-1,1]){
    box(object,[0,-.35,d*.78],[4.84,.29,.13],silver);
    for(const x of [-1.95,0,1.95]) box(object,[x,-.88,d*.78],[.16,1,.13],navy);
    box(gate,[.34,.36,d*.893],[.25,1.69,.175],blue);
    box(gate,[.34,.39,d*.791],[.08,1.26,.05],light);
  }
  box(gate,[.34,1.185,0],[.41,.26,1.99],blue);
  box(gate,[.34,1.038,0],[.28,.071,1.5],light);
  const crates=[0,1,2].map(i=>{
    const g=group(object);
    box(g,[0,.14,0],[.94,.69,.91],i===0?blue:white);
    box(g,[0,.14,0],[.165,.704,.919],navy);
    box(g,[.25,.12,.464],[.243,.196,.012],silver);
    for(let j=0;j<8;j++)box(g,[.165+j*.024,.125,.476],[j%3?.009:.018,.139,.008],dark);
    return g;
  });
  return {object,width:6.2,yaw:-.51,pitch:.44,move(t,e){
    gate.position.y=e*.35;
    crates.forEach((g,i)=>{const x=((i*1.87+.42+t*.54)%5.61)-2.805;
      g.position.x=x;g.scale.setScalar(Math.min(1,Math.max(.001,(2.8-Math.abs(x))*2)));});
  }};
}

function radio(k:Kit): Mechanism {
  const {group,box,cyl,silver,navy,dark,light,blue}=k;
  const object=new T.Group(), front=group(object);
  box(object,[0,-.38,0],[1.63,2.55,.77],navy);
  box(front,[0,-.45,.392],[1.39,2.21,.13],dark);
  cyl(object,[-.54,1.67,0],.086,1.63,navy,.045);
  cyl(object,[-.54,1.06,0],.132,.48,silver);
  for(const x of [.12,.55])cyl(object,[x,1.04,0],.157,.28,dark,.137,16);
  box(front,[0,.23,.482],[1.14,.46,.05],blue);
  const bars=Array.from({length:12},(_,i)=>box(front,[-.45+.082*i,.23,.51],[.034,.19,.014],light));
  for(let i=0;i<5;i++) box(front,[0,-.22-i*.094,.47],[1.01,.043,.064],navy);
  for(let i=-1;i<=1;i++) for(let j=0;j<2;j++) box(front,[i*.38,-.947-j*.324,.47],[.294,.23,.103],j+i===2?blue:silver);
  box(object,[-.841,.22,0],[.13,.75,.44],blue);
  object.position.y=-.34;
  return {object,width:6.7,yaw:-.57,pitch:.22,move(t,e){
    front.position.z=e*.64;
    bars.forEach((b,i)=>{b.scale.y=.07+.2*Math.abs(Math.sin(t*2.1+i*.7));});
  }};
}

function wind(k:Kit): Mechanism {
  const {group,box,cyl,silver,navy,white,blue}=k;
  const object=new T.Group();
  const hubs=[-1,1,0].map(i=>{
    const tower=group(object,i*1.86,-1.53,i===0?.6:-.76);
    tower.scale.setScalar(i===0?1:.71);
    cyl(tower,[0,1.26,0],.108,2.52,white,.061);
    cyl(tower,[0,.08,0],.45,.16,navy);
    cyl(tower,[0,.35,0],.119,.41,blue,.106);
    box(tower,[0,2.57,0],[.27,.29,.58],silver);
    const hub=group(tower,0,2.57,.36);
    cyl(hub,[0,0,0],.16,.37,blue,.043).rotation.x=pi/2;
    for(let j=0;j<3;j++){
      const blade=group(hub);
      blade.rotation.z=j*pi*2/3;
      cyl(blade,[0,.767,0],.092,1.31,white,.014,10).scale.z=.28;
    }
    return hub;
  });
  return {object,width:6.75,yaw:-.19,pitch:.12,move(t,e){
    hubs.forEach((h,i)=>{h.rotation.z=.45+i*.53+t*(.42+i*.05);h.position.z=.36+.5*e;});
  }};
}

export function model(kind: ObjectKind) {
  return { turbofan: engine, scanner, conveyor, store: storefront, radio, wind }[kind](workshop());
}
