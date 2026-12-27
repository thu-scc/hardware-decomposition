// Millimetres. Local +Y runs from the working point to the palm cap.
// Profile reference: Kraftform Micro 2050 and 367 series. Dimensions and
// colours are illustrative. The bit fits the modelled recess, not a torque spec.
function driverMesh(bit){
 const root=new Oe(),steel=kt(0xbec8cc,.82,.24),black=kt(0x353b42,.68,.37),
  resin=kt(0x232c33,.08,.48),rubber=kt(0x058d79,.06,.68),ring=kt(0xffae30,.21,.38);
 const torx=bit.startsWith('T20'),small=bit==='TX',offset=bit==='offset';
 const lathe=(g,material,profile,n=36)=>sl(g,new $r(profile.map(p=>new it(...p)),n),material,0,0,0);
 // Sweep the flutes from the narrow contact land into the round shank.
 // The four tapered Phillips wings and six Torx lobes have real side faces.
 const vertices=[],index=[],section=[];
 if(torx||small){
  for(let i=0;i<36;i++){
   const a=i*Math.PI/18,r=torx?1.48+.28*Math.cos(6*a):.855+.105*Math.cos(6*a);
   section.push([r*Math.cos(a),r*Math.sin(a)]);
  }
 }else for(let i=0;i<4;i++){
  const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
  for(const [x,z] of [[1.51,-.25],[1.51,.25],[.57,.29],[.29,.57]])section.push([x*c-z*s,x*s+z*c]);
 }
 const radius=small?1.24:torx?2.01:1.88;
 const bands=small||torx?[[0,.88,0],[.14,1,0],[2.9,1,0],[4.2,1,1]]:
  [[0,.49,0],[.72,.86,0],[1.7,1.15,0],[3.32,1.18,.48],[5.55,1,1]];
 const n=section.length;
 for(const [k,[y,scale,round]] of bands.entries())for(const [i,[x,z]] of section.entries()){
  const r=fs(scale,radius/Math.hypot(x,z),round);
  vertices.push(x*r,y,-z*r);
  const a=k*n+i,b=k*n+(i+1)%n;
  if(k)index.push(a-n,b-n,a,b-n,b,a);
  if(!k)index.push(n*bands.length,b,a);
 }
 vertices.push(0,0,0);
 const flank=new Ye();flank.setAttribute('position',new he(vertices,3));flank.setIndex(index);flank.computeVertexNormals();
 if(bit==='hex'){
  // The hollow socket fits over the flats of the rear D-sub jackscrew.
  const cup=new Zs(),bore=new Gs();
  cup.absarc(0,0,3.25,0,2*Math.PI,false);
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3;
   bore[i?'lineTo':'moveTo'](2.73*Math.sin(a),2.73*Math.cos(a));
  }
  bore.closePath();cup.holes.push(bore);
  sl(root,new vs(cup,{depth:5.55,bevelEnabled:false}),steel,0,0,0).rotation.x=-Math.PI/2;
  yt(root,steel,0,5.55,0,3.25,.65,'y',32);
 }else sl(root,flank,black,0,0,0);
 const tip=bands.at(-1)[0];
 // A compact right-angle head reaches the keeper below the fan shelf.
 // Only the spindle turns. The gearbox and grip stay below the opening.
 if(offset){
  yt(root,steel,0,6.35,0,2.08,1.6,'y',24);
  yt(root,ring,0,7.28,0,2.22,.28,'y',24);
  Fo(root);
  const casework=Xe(root);casework.name='offset housing';
  // The folded lip is 3.08 mm above the spindle centreline.
  lathe(casework,resin,[[0,7.42],[2.52,7.42],[2.86,7.84],[2.86,13.66],[2.5,14.2],[0,14.2]]);
  yt(casework,steel,0,14.32,0,2.24,.36,'y',24);
  C(casework,resin,0,10.82,15.27,6.34,5.88,28.7,1.24);
  C(casework,rubber,0,10.82,32.4,7.8,7.3,21,1.8);
  for(let k=0;k<6;k++)C(casework,resin,0,10.82,25+k*2.9,8,7.52,.81,.35);
  Fo(casework);
  return root;
 }
 const foot=bit==='compact';
 const shank=foot?18:bit==='T20 deep'?103:bit==='long'?90:small?34:40;
 lathe(root,black,[[radius,tip],[radius,tip+2.6],[radius-.11,tip+2.82],[radius-.11,tip+3.1],[0,tip+3.1]]);
 lathe(root,steel,[[radius-.07,tip+2.89],[radius,tip+3.12],[radius,shank],[radius+.28,shank+.5]]);
 // Ground flat and asymmetric witness mark make axial rotation readable
 // in a close view, even when the grip extends beyond the viewport.
 const flat=Xe(root,0,tip+6.58,0);
 C(flat,black,0,0,radius-.027,.64,4.55,.105,.04);
 for(const [y,h] of [[tip+9.87,.66],[tip+11.29,.34]])
  yt(root,black,0,y,0,radius+.012,h,'y',32);
 const handle=Xe(root,0,shank,0);
 const scale=foot?.59:torx?1.39:small?.51:bit==='low'?.75:1;
 handle.scale.set(scale,foot?.375:torx?1.09:small?.86:1,scale);
 lathe(handle,steel,[[0,-.5],[2.39,-.5],[2.88,0],[2.88,1.1],[0,1.1]]);
 lathe(handle,resin,[[0,.03],[4.18,.03],[4.94,.9],[4.94,2.3],[4.1,3.4],[0,3.4]],6);
 lathe(handle,resin,[[0,1.55],[4.12,1.55],[4.29,3.5],[3.84,6.9],[3.94,10.9],
  [4.87,16.4],[5.66,20.4],[5.99,24.6],[5.96,27.8],[5.64,31.1],[4.63,36.6],
  [3.94,42],[3.76,47],[3.98,58],[4.31,66],[4.39,69.82],[0,69.82]]);
 // Twin curved rows of soft inserts follow the waist of the moulding.
 const profile=[[11.4,4.08],[16.4,4.92],[20.4,5.71],[24.6,6.04],[27.8,6.01],[31.1,5.69],[36.6,4.68],[42,3.99]];
 for(let i=0;i<6;i++)for(const row of [profile.slice(0,4),profile.slice(4)]){
  const pos=[],faces=[];
  for(let j=0;j<=20;j++){
   const v=j/20,y=fs(row[0][0],row.at(-1)[0],v);
   const k=Math.max(1,row.findIndex(([h])=>h>=y)),[a,r]=row[k-1],[b,s]=row[k];
   const width=.286*Math.sqrt(1-Math.max(0,1-8*Math.min(v,1-v))**2);
   for(let h=0;h<=6;h++){
    const angle=i*Math.PI/3+width*(h/3-1),R=fs(r,s,(y-a)/(b-a))+.12*Math.sin(h*Math.PI/6);
    pos.push(R*Math.sin(angle),y,R*Math.cos(angle));
    const l=7*j+h;
    if(j&&h)faces.push(l-8,l-7,l,l-8,l,l-1);
   }
  }
  const pad=new Ye();pad.setAttribute('position',new he(pos,3));pad.setIndex(faces);pad.computeVertexNormals();
  sl(handle,pad,rubber,0,0,0);
 }
 for(const y of [17,34])yt(handle,rubber,0,y,0,y===17?5.22:5.31,1.45,'y',36);
 yt(handle,ring,0,70.52,0,4.43,1.51,'y',36);
 lathe(handle,resin,[[0,71.33],[4.48,71.33],[4.68,74.2],[5.4,77.4],[6.8,80.1],[7.25,80.83],
  [7.25,82.56],[6.62,83.19],[4.6,83.75],[0,83.75]]);
 for(const y of [79.8,80.4,81])yt(handle,black,0,y,0,6.97+(y-79.8)*.28,.24,'y',36);
 const mark=bit==='hex'?'HEX':torx?'T20':small?'TX':'PH';
 Nn(handle,mark,'#ffe4ae',0,83.79,0,7.6,3.44,'top');
 for(const sign of xe){
  const label=Xe(handle);label.rotation.y=sign===1?0:Math.PI;
  Nn(label,mark,'#f9e5b5',0,57,4.04,5.51,3);
  C(label,ring,0,64,4.24,.73,4.4,.13,.064);
 }
 Fo(root);
 return root;
}

// The datum is the bottom of the recess in the moving screw's own frame.
// A parked board or a flipped SATA carrier changes the entire local basis.
function driverSeat(j,slides){
 const {key,g}=j,[id]=key.split('/'),kind=id.split('-')[0],side=Math.sign(g.position.x);
 const make=(x,y,z,depth,bit='PH',roll=0,captive=false,node=g)=>{
  const axis=new I(x,y,z),basis=node.quaternion.clone().setFromUnitVectors(new I(0,1,0),axis);
  basis.multiply(node.quaternion.clone().setFromAxisAngle(new I(0,1,0),roll));
  return {node,axis,basis,bit,depth,captive,origin:node.position.clone(),rail:kind==='rail',card:kind==='h100'};
 };
 if(/^wire-(29|3[0-6])\/lock\/b$/.test(key)){
  const sign=Math.sign(g.position.z);
  return make(0,0,sign,.66,'offset',sign*.24,true);
 }
 if(kind==='h100'&&/^h100\/(ear|rim|load)\d+$/.test(key)){
  const {x,y,z}=g.position;
  if(key.includes('load'))return {...make(1,0,0,.59,'PH',-.68),twoPass:true};
  const ear=key.includes('ear'),phase=ear?(x*y>0?2:1):(z*y>0?1:3);
  const roll=-(.5+phase)*Math.PI/12;
  return ear?make(0,0,-1,.045,'TX',roll):make(1,0,0,.045,'TX',roll+Math.PI/2);
 }
 if(!key.includes('/bolt')||kind==='ocp')return;
 if(kind==='rail'){
  const d=key.includes('/L/')?-1:1;
  return make(d,0,0,-.57,'PH',0,false,slides.inner.nodes[d].bolts[Number(key.at(-1))-1]);
 }
 if(kind==='lid')return make(side,0,0,-.19);
 if(kind==='brace')return make(side,0,0,.76);
 if(kind==='riser')return make(-1,0,0,.79);
 if(kind==='jumper')return make(0,0,-1,.3,'hex');
 if(kind==='trim')return make(0,0,1,.75,'low');
 if(kind==='fanframe'||kind==='cage'||kind==='bpframe'&&/bolt[12]$/.test(key))return make(side,0,0,.89);
 if(kind==='backplane')return make(0,0,1,.89);
 if(kind==='bpframe')return make(0,1,0,.89,'compact');
 if(kind==='drive')return make(0,1,0,.005);
 if(kind==='sink'||kind==='cpu')return make(0,1,0,.17,kind==='sink'?'T20 deep':'T20',0,true);
 if(kind==='main')return make(0,1,0,.475,'PH',.4);
 if(kind==='daughter')return make(0,1,0,.62,'long');
 return make(0,1,0,-.064);
}

// Each visit to an X-frame screw needs its own approach and withdrawal.
function driverPassTime(s,t){
 if(s.twoPass)return t<.5?t*2:t*2-1;
 return s.rail?1-t:t;
}
// The clock still runs from seated to loose, in either playback direction.
// Hold the screw still during approach and leave time for a magnetic pickup.
function driverStroke(j,t){
 const s=j.driving;
 if(!s)return Ze(t,0,1);
 const u=driverPassTime(s,t);
 const stop=(s.captive||s.card)?.8:.655;
 const v=fi.clamp((u-.155)/(stop-.155),0,1);
 // Ease only the ends of a turn. Double smoothsteps made the middle of
 // longer threads spin several times faster than the average speed.
 const ramp=x=>{
  const edge=.10;
  return (x<edge?x*x/(2*edge):x>1-edge?1-edge-(1-x)**2/(2*edge):x-edge/2)/(1-edge);
 };
 if(j.key.startsWith('drive-')){
  // The first 62% of sataBolt winds 5.5 turns. Stop turning before the
  // separate straight pull, giving most of the contact time to the thread.
  return v<.74?.62*ramp(v/.74):.62+.38*Ze(v,.74,1);
 }
 const stroke=ramp(v);
 if(s.twoPass)return (t<.5?stroke:1+stroke)/2;
 return s.rail?1-stroke:stroke;
}
function driverShot(j){
 const {node,origin,axis,bit,rail}=j.driver;
 const center=node.parent.localToWorld(origin.clone()),dir=axis.clone();
 if(rail){
  const mark=targets.get(j.key);
  center.copy(mark.g.localToWorld(mark.point.clone()));
 }
 // The SATA joint itself carries a quarter-turn. Its parent and the other
 // screws' axes are fixed during engagement, including the loose PTG board.
 if(j.key.startsWith('drive-'))dir.set(-1,0,0);
 dir.transformDirection(node.parent.matrixWorld);
 if(bit==='offset')return null; // Keep the existing cut from below the shelf.
 let yaw,tilt,span=bit==='TX'?41:62;
 if(Math.abs(dir.x)>.9){
  const riser=j.key.startsWith('riser-');
  yaw=dir.x*(riser?70:j.key.startsWith('cage-')?78:49);
  tilt=riser?15:27;
 }else if(Math.abs(dir.z)>.9){
  yaw=dir.z>0?41:141;tilt=23;
 }else{
  yaw=19;tilt=49;
  if(/^(gpu|nic|raid|blank)-/.test(j.key)){yaw=158;tilt=47}
  if(/^(cpu|sink)-/.test(j.key)){
   // Sight between the fan wall and crossbar. Keep all six heatsink
   // screws and the SP5 frame on a common side throughout the sequence.
   yaw=0;tilt=78;span=77;
  }else if(/^(main|daughter|bpframe)-/.test(j.key)){
   const foot=j.key.startsWith('bpframe-');
   yaw=foot?179:0;tilt=foot?62:bit==='compact'?81:69;span=bit==='compact'?60:68;
  }else if(j.key.startsWith('drive-')){yaw=6;tilt=58}
 }
 center.addScaledVector(dir,span*.245);
 const bounds=[new ln().setFromCenterAndSize(center,new I(span*.81,span*.78,span*.75))];
 return {shot:true,bounds,yaw:on(yaw),tilt:on(tilt)};
}
// Schedule every physical turn. Parallel screws in a bank share one
// interval, even if some of their neighbours have already been serviced.
function driverTiming(step,install){
 const turns=[];
 for(const {at,until,driverKey} of step.spans){
  if(!driverKey||turns.some(t=>t.at===at&&t.until===until))continue;
  const j=joints.get(driverKey);
  turns.push({at,until,j});
 }
 if(!turns.length)return;
 turns.sort((a,b)=>a.at-b.at);
 const sample=step.role!=='rest'&&step.peers.length===1;
 const first=install?turns.at(-1):turns[0];
 if(sample)step.screw=first;
 const unit=(step.finish-step.begin)/(step.to-step.from);
 const time=u=>step.clock?sampleClock(step.clock,u,0):step.begin+(u-step.from)*unit;
 let extra=0;
 for(const [index,t] of turns.entries()){
  const span=time(t.until)-time(t.at);
  // SATA screws have a longer thread. Give even a repeat a readable
  // approach, rotation, and withdrawal at the fastest playback setting.
  const ms=Math.max(span,t.j.key.startsWith('drive-')?1240:sample&&t===first?820:620);
  // A side wall hides all of the opposite fasteners, including the
  // frame's lower pair. Move between the actual bore centres while idle.
  const side=t.j.driver.axis.x;
  t.close=sample&&t.j.driver.bit!=='offset'&&
   (t===first||side!==0||step.stage==='sink'&&t===turns[0]);
  const prev=turns[index-1];
  // The previous shot already has 320 ms of exit travel on the clock.
  const slide=prev?.close&&side&&side===prev.j.driver.axis.x;
  t.lead=time(t.at)+extra;
  t.begin=t.lead+(t.close&&t.at>step.from?(slide?40:320):0);
  t.end=t.begin+ms;
  t.tail=t.end+(t.close&&t.until<step.to?320:0);
  extra+=t.tail-t.lead-span;
  t.extra=extra;
 }
 step.turns=turns;step.unit=unit;
 step.end+=extra;step.finish+=extra;
}
function driverClock(step,time){
 let extra=0;
 for(const t of step.turns){
  if(time<t.lead)break;
  if(time<=t.tail)return fs(t.at,t.until,fi.clamp((time-t.begin)/(t.end-t.begin),0,1));
  extra=t.extra;
 }
 return step.clock?sampleClock(step.clock,time-extra,1):step.from+(time-extra-step.begin)/step.unit;
}

function makeDrivers(root,desk,slides){
 const stage=Xe(root),tools=new Map(),active=[],moving=[],bins=new Map();
 stage.name='Service drivers';
 for(const {key,q} of desk.fast)bins.set(key,{q,drive:key.startsWith('drive-'),to:q.position.clone(),rotation:q.quaternion.clone()});
 function bind(){
  for(const j of joints.values()){
   if(j.driver)continue;
   const spec=driverSeat(j,slides);
   if(!spec)continue;
   j.driver=spec;
   j.duration=Math.max(j.duration??0,spec.card?1.04:j.key.startsWith('drive-')?1.24:.88);
  }
 }
 bind();
 function reset(){
  for(const {q,to,rotation} of moving){q.position.copy(to);q.quaternion.copy(rotation)}
  moving.length=0;
  for(const pool of tools.values()){
   for(let k=0;k<pool.used;k++)pool.list[k].tool.visible=false;
   pool.used=0;
  }
 }
 function clear(){
  reset();
  for(const j of active)delete j.driving;
  active.length=0;
 }
 function begin(list){
  for(const j of list)if(j.driver){j.driving=j.driver;active.push(j)}
 }
 function start(state){
  if(!state.busy||state.exploded||state.transition)return;
  begin([...joints.values()].filter(j=>j.t!==j.target));
 }
 function take(bit,gain){
  if(!tools.has(bit))tools.set(bit,{list:[],used:0});
  const pool=tools.get(bit),k=pool.used++;
  if(!pool.list[k]){
   // kt() and Object3D.clone() share materials. A fading handle must
   // never change the paint on another driver or on the chassis.
   const tool=k?pool.list[0].tool.clone():driverMesh(bit),paints=new Map();
   const paint=original=>{
    if(!paints.has(original)){
     const m=original.clone();
     m.userData.driverAlpha??=m.opacity;
     m.transparent=true;
     paints.set(original,m);
    }
    return paints.get(original);
   };
   tool.name='Driver / '+bit;
   tool.traverse(m=>{
    if(!m.isMesh)return;
    m.material=Array.isArray(m.material)?m.material.map(paint):paint(m.material);
    m.receiveShadow=true;
   });
   pool.list.push({tool,paints});stage.add(tool);
  }
  const {tool,paints}=pool.list[k];
  for(const m of paints.values())m.opacity=m.userData.driverAlpha*gain;
  tool.visible=true;return tool;
 }
 // The tray duplicate takes over at identical world position AND orientation.
 // Carry the screw axially clear, lift, traverse above the chassis, and lower
 // vertically into its own pocket. Use these same poses backwards for pickup.
 function transfer(s,bin,u,pickup){
  const {node,axis}=s,{q,to,rotation}=bin,parent=q.parent;
  const p=parent.worldToLocal(node.getWorldPosition(new I()));
  const outward=axis.clone().transformDirection(node.matrixWorld);
  const foot=s.bit==='compact';
  const clear=Ze(u,.74,.8),rise=Ze(u,foot?.79:.755,.835),across=Ze(u,.835,.94),down=Ze(u,.94,1);
  // The fixed apron overhangs the feet. Slide the freed screw towards
  // the empty fan bay at the height already cleared by magnetic pickup.
  if(foot)p.z-=52*Ze(u,.74,.79);
  p.addScaledVector(outward,foot?pickup:fs(pickup,27,clear));
  const high=Math.max(271,p.y+48);
  p.y=fs(p.y,high,rise);
  q.position.copy(p).lerp(to,across);q.position.y=fs(p.y,to.y,down);
  // Five columns of carriers fold into two numbered rows per pocket.
  // Start spreading the rows before the columns cross, then finish the
  // fore-aft travel after the handles have cleared the next column.
  if(bin.drive){
   const zTravel=across+3*across*(1-across)*(.5-across);
   q.position.z=fs(p.z,to.z,zTravel);
  }
  node.getWorldQuaternion(q.quaternion);
  q.quaternion.slerp(rotation,Ze(u,.8,.835));
  q.visible=true;moving.push(bin);return q;
 }
 function draw(){
  reset();
  for(const j of active){
   if(!(j.t>0&&j.t<1))continue;
   const s=j.driver,{node,axis,bit,depth,basis,card,captive}=s;
   const u=driverPassTime(s,j.t),bin=bins.get(j.key);
   if(s.twoPass&&j.t===.5)continue;
   if(u>.655&&!card&&!captive&&node===j.g&&(!bin||!bin.q.parent.visible))j.apply();
   const foot=bit==='compact',fixed=card||captive;
   // The right feet clear both power ribbons and the data run. On the
   // left the short driver stays below the sensor loop and SATA return.
   const pickup=fixed?0:(foot?(s.origin.x>0?47.5:8):3)*Ze(u,.655,.74);
   // Only the fastener travels to the sorting mat. The bit follows the
   // last few millimetres of axial pickup, then backs out along its shank.
   const release=fixed?.8:.74,reach=bit==='offset'?3:foot?5:9;
   const gap=reach*(1-Ze(u,0,.155))+(foot?1.2*Ze(u,.73,.746):reach*Ze(u,release,1));
   const gain=Ze(u,0,.135)*(1-Ze(u,release,.985));
   const tool=take(bit,gain);
   tool.userData.fastener=j.key;
   node.getWorldQuaternion(tool.quaternion).multiply(basis);
   tool.position.copy(node.localToWorld(axis.clone().multiplyScalar(depth+pickup+gap)));
   if(!fixed){
    const tray=bin&&bin.q.parent.visible&&u>=.655;
    if(tray)transfer(s,bin,u,pickup);
    else if(bin)bin.q.visible=false;
    // Avoid the one-frame gap between the native mesh's hide threshold
    // and the identical tray duplicate. Never accumulate offsets on redraw.
    node.visible=!tray;
    if(!tray&&u>.655&&node===j.g){
     if(foot)node.position.z-=52*Ze(u,.74,.79);
     node.position.addScaledVector(axis.clone().applyQuaternion(node.quaternion),
      pickup+86*Ze(u,foot?.79:.74,1));
    }
   }
   if(bit==='offset'){
    const gear=tool.getObjectByName('offset housing');
    gear.quaternion.copy(tool.quaternion).invert().multiply(basis);
    gear.rotateY((axis.z<0?Math.PI:0)-axis.z*.24);
   }
  }
 }
 function shot(){
  if(active.length===1)return driverShot(active[0]);
  if(!active.length||!active.every(j=>j.key.startsWith('fanframe-1/bolt')))return null;
  const frames=active.map(driverShot);
  return {...frames[0],bounds:frames.flatMap(frame=>frame.bounds)};
 }
 return {bind,start,begin,reset,clear,draw,stage,repeating:()=>active.length>1,shot};
}
