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
 sl(root,flank,black,0,0,0);
 const tip=bands.at(-1)[0];
 // A compact right-angle head reaches the keeper below the fan shelf.
 // Only the spindle turns. The gearbox and grip stay below the opening.
 if(offset){
  yt(root,steel,0,6.35,0,2.08,1.6,'y',24);
  yt(root,ring,0,7.28,0,2.22,.28,'y',24);
  Fo(root);
  const casework=Xe(root);casework.name='offset housing';
  lathe(casework,resin,[[0,7.42],[3.44,7.42],[3.86,7.84],[3.86,13.66],[3.32,14.2],[0,14.2]]);
  yt(casework,steel,0,14.32,0,2.72,.36,'y',24);
  C(casework,resin,0,10.82,15.27,6.34,5.88,28.7,1.24);
  C(casework,rubber,0,10.82,32.4,7.8,7.3,21,1.8);
  for(let k=0;k<6;k++)C(casework,resin,0,10.82,25+k*2.9,8,7.52,.81,.35);
  Fo(casework);
  return root;
 }
 const foot=bit==='compact';
 const shank=foot?67:bit==='T20 deep'?103:bit==='long'?90:small?34:40;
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
 handle.scale.set(scale,foot?.78:torx?1.09:small?.86:1,scale);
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
 const mark=torx?'T20':small?'TX':'PH';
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
  if(key.includes('load'))return make(1,0,0,.59,'PH',-.68);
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

// The clock still runs from seated to loose, in either playback direction.
// Hold the screw still during approach and leave time for a magnetic pickup.
function driverStroke(j,t){
 const s=j.driving;
 if(!s)return t;
 const u=s.rail?1-t:t;
 const v=fi.clamp((u-.155)/((s.captive?.82:s.card?.91:.655)-.155),0,1);
 return s.rail?1-v:v;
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
  yaw=dir.x*(j.key.startsWith('riser-')?70:49);tilt=27;
 }else if(Math.abs(dir.z)>.9){
  yaw=dir.z>0?41:141;tilt=23;
 }else{
  yaw=19;tilt=49;
  if(/^(gpu|nic|raid|blank)-/.test(j.key)){yaw=158;tilt=47}
  if(j.key.startsWith('sink-')){
   yaw=Math.abs(origin.z)>40?(origin.z>0?0:180):Math.sign(origin.x)*90;tilt=65;span=77;
  }else if(/^(main|daughter|bpframe)-/.test(j.key)){
   yaw=j.key.startsWith('bpframe-')?179:0;tilt=69;span=68;
  }else if(j.key.startsWith('drive-')){yaw=6;tilt=58}
 }
 center.addScaledVector(dir,span*.245);
 const bounds=[new ln().setFromCenterAndSize(center,new I(span*.81,span*.78,span*.75))];
 return {shot:true,bounds,yaw:on(yaw),tilt:on(tilt)};
}
// Reserve time on the *first* screw in the direction actually played.
// The raw clock remains continuous, so a speed change or a partial reversal
// never skips a stroke. The repeat bank keeps its original wide view.
function driverTiming(step,install){
 if(step.role==='rest'||step.peers.length!==1||step.stage==='ocp')return;
 const turns=step.spans.filter(s=>s.key?.startsWith('bolt')||s.key==='lock/b').sort((a,b)=>a.at-b.at);
 if(!turns.length)return;
 const {at,until,key}=install?turns.at(-1):turns[0];
 const id=step.peers[0].id.replace('cover-1','lid').replace('support-1','daughter-1');
 const j=joints.get(id+'/'+key);
 if(!j?.driver)return;
 const unit=(step.finish-step.begin)/(step.to-step.from);
 const begin=step.begin+(at-step.from)*unit,span=(until-at)*unit;
 const extra=Math.max(0,660-span);
 step.screw={j,at,until,begin,end:begin+span+extra,unit};
 step.end+=extra;step.finish+=extra;
}
function driverClock(step,time){
 const {at,until,begin,end,unit}=step.screw;
 if(time<begin)return at+(time-begin)/unit;
 if(time>end)return until+(time-end)/unit;
 return fs(at,until,(time-begin)/(end-begin));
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
   j.duration=Math.max(j.duration??0,spec.card?1.04:.88);
  }
 }
 bind();
 function reset(){
  for(const {q,to,rotation} of moving){q.position.copy(to);q.quaternion.copy(rotation)}
  moving.length=0;
  for(const pool of tools.values()){
   for(let k=0;k<pool.used;k++)pool.list[k].visible=false;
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
 function take(bit){
  if(!tools.has(bit))tools.set(bit,{list:[],used:0});
  const pool=tools.get(bit),k=pool.used++;
  if(!pool.list[k]){
   const tool=k?pool.list[0].clone():driverMesh(bit);
   tool.name='Driver / '+bit;
   tool.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});
   pool.list.push(tool);stage.add(tool);
  }
  const tool=pool.list[k];tool.visible=true;return tool;
 }
 // The tray duplicate takes over at identical world position AND orientation.
 // Carry the screw axially clear, lift, traverse above the chassis, and lower
 // vertically into its own pocket. Use these same poses backwards for pickup.
 function transfer(s,bin,u){
  const {node,axis}=s,{q,to,rotation}=bin,parent=q.parent;
  const p=parent.worldToLocal(node.getWorldPosition(new I()));
  const outward=axis.clone().transformDirection(node.matrixWorld);
  const foot=s.bit==='compact';
  const clear=Ze(u,.655,.719),rise=Ze(u,foot?.704:.684,.75),across=Ze(u,.75,.87),down=Ze(u,.87,.95);
  // The fixed front apron overhangs all four feet. Slide the freed
  // screw towards the empty fan bay before lifting the tool above it.
  if(foot)p.z-=52*Ze(u,.655,.704);
  p.addScaledVector(outward,(foot?10:27)*clear);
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
  q.quaternion.slerp(rotation,Ze(u,.711,.749));
  q.visible=true;moving.push(bin);return q;
 }
 function draw(){
  reset();
  for(const j of active){
   if(!(j.t>0&&j.t<1))continue;
   const s=j.driver,{node,axis,bit,depth,basis,rail,card,captive}=s;
   const u=rail?1-j.t:j.t,bin=bins.get(j.key);
   let screw=node;
   if(!card&&!captive){
    // In a rack cutaway the sorting tray is offstage. Continue straight
    // out of the shot instead of letting the fastener vanish at the bore.
    if(u>=.655&&bin&&bin.q.parent.visible)screw=transfer(s,bin,u);
    else{
     if(bin)bin.q.visible=false;
     node.visible=true;
     if(u>.655){
      if(bit==='compact')node.position.z-=52*Ze(u,.655,.704);
      node.position.addScaledVector(axis.clone().applyQuaternion(node.quaternion),99*Ze(u,bit==='compact'?.704:.655,1));
     }
    }
   }
   const tool=take(bit);
   tool.userData.fastener=j.key;
   screw.getWorldQuaternion(tool.quaternion).multiply(basis);
   const reach=bit==='offset'?7:bit==='compact'?23:bit.startsWith('T20')?73:49;
   const gap=reach*(1-Ze(u,0,.155)+Ze(u,captive?.82:card?.91:.95,1));
   tool.position.copy(screw.localToWorld(axis.clone().multiplyScalar(depth+gap)));
   if(bit==='offset'){
    const gear=tool.getObjectByName('offset housing');
    gear.quaternion.copy(tool.quaternion).invert().multiply(basis);
    gear.rotateY((axis.z<0?Math.PI:0)-axis.z*.24);
   }
  }
 }
 return {bind,start,begin,reset,clear,draw,stage,shot:()=>active.length===1?driverShot(active[0]):null};
}
