// CSE-418G2TS mid-chassis fan cage. MNL-2614 fig. 3-9 / WEEE §5
// document the cartridges. The side seats and drop-in guide are a training
// reconstruction of the AS-4124GS-TNR cage end view, not a factory procedure.
const fanFrameId='fanframe-1',fanFrameZ=148,fanFramePin=83.6,fanFrameStroke=22;
const fanFrameScrews=[[-1,112.6],[-1,154.5],[1,112.6],[1,154.5]];
const fanFrameKey=i=>fanFrameId+'/bolt'+(i+1);
const fanFrameBores=fanFrameScrews.slice(0,2).map(([,y])=>[fanFrameZ,y-88.7,1.85]);
const fanFrameModules=fanLoomIds.map(fanLoomFan);
const fanFrameContents=[...fanLoomIds,...fanFrameModules];
const fanOnFrame=(s,id)=>fanFrameContents.includes(id)&&s.removed.has(fanFrameId)&&!s.removed.has(id);
const fanGuide=fanFrameId+'/guide',fanPrepId='fanFramePrep-1';
function fanPlugOp(out){
 const flags=Object.fromEntries(fanLoomIds.map(id=>[id+'/lift',+out]));
 return {...act((out?'拔下':'接回')+' FAN1–8 主板端',out?
  '请同伴保持整架水平微抬。伸手到架底，按线签逐一握住 29–36 号插壳，垂直拔出。不要拉扯线身。风扇和盲插座可留在架内。':
  '请同伴保持整架水平悬空。伸手到架底，将 29–36 号插头对正 FAN1–8 主板针座，逐个垂直按到底。检查余线没有夹在架脚下，再落下整架。',
  fanLoomIds[0]+'/a',flags),fanPlugs:true};
}
function fanFrameAlignment(state){
 const entering=fanFrameModules.find(n=>state.flags[n+'/seat']);
 if(entering)return '先将系统风扇 '+entering.slice(4)+' 沿导向槽压到底，再移动整架。';
}
// A loose board plug stays with the tray. Direct the user to the
// unfinished bench step before suggesting a lift over the chassis.
function fanFrameTransferBlock(state,selected){
 const aligning=fanFrameAlignment(state);
 if(aligning)return aligning;
 const loose=w=>state.removed.has(w)||state.flags[w+'/pull']||state.flags[w+'/lock/b'];
 const line=selected&&loose(selected)?selected:fanLoomIds.find(loose);
 if(!line)return;
 const n=line.slice(5);
 if(state.removed.has(line))return '先在工作台装回 '+n+' 号风扇延长线和盲插座，锁紧压片。';
 if(state.flags[line+'/pull'])return '先在工作台将 '+n+' 号线的盲插座从下方推入导槽，再拧紧压片螺钉。';
 return '先在工作台拧紧 '+n+' 号线的盲插座压片螺钉，再托回风扇架。';
}
function fanFrameUnfixed(state){
 return !state.removed.has(fanFrameId)&&(state.flags[fanGuide]||fanFrameScrews.some((_,i)=>state.flags[fanFrameKey(i)]));
}
const steadyFanFrame='请先将风扇架放稳在工作台上，或接好主板端、沿定位销落到底并固定两侧螺钉。';
// Each rear opening exposes two headers. A cartridge being aligned
// already occupies its bay, even before the blind connector seats.
function fanHeaderAccessible(state,wire){return onMat(state,fanAccessFan(wire))}
function fanFrameBlock(state,id){
 const op=currentOp(state);
 if(op?.inspection)return null;
 const raised=state.flags[fanGuide],away=state.removed.has(fanFrameId);
 if(id===fanFrameId){
  const blocked=fanFrameTransferBlock(state);
  if(blocked)return blocked;
  if(op?.move===1&&fanLoomIds.some(n=>!state.flags[n+'/lift']))return '托稳整架，先拔下 FAN1–8 的全部主板端插头。';
  if(op?.key===fanGuide&&!op.remove){
   const hidden=fanLoomIds.find(w=>state.flags[w+'/lift']&&!fanHeaderAccessible(state,w));
   if(hidden)return '风扇 '+fanAccessFan(hidden).slice(4)+' 仍在架内，先接好 '+hidden.slice(5)+' 号线的主板端，再落到定位销上。';
  }
 }
 // A helper can reach the headers from below while the assembly is held.
 // Cartridge and socket work still needs a stable frame on the mat or in the chassis.
 if(raised&&!away&&fanLoomIds.includes(id)&&op?.key===id+'/a')return null;
 if(fanFrameContents.includes(id)&&fanFrameUnfixed(state))return steadyFanFrame;
 return null;
}
function fanFrameBoltOp(i,out){
 const [d,y]=fanFrameScrews[i],key=fanFrameKey(i);
 const site=(d<0?'左侧':'右侧')+(y>140?'上孔':'下孔');
 const note=i===0&&out?'面向机头判断左右。确认风扇停转，模块可留在架内。':'';
 return act((out?'卸下':'装回')+'风扇架'+site+'螺钉',note+(out?
   '扶稳中梁，从机箱外侧逆时针旋出这颗固定螺钉，放入对应分格。保留顶梁上的四颗螺钉。':
   '确认架脚就位、余线未被夹住。从机箱外侧对正原孔，用匹配的十字起子顺时针旋紧。'+(i===0?'轻提两端，确认支架已固定。':'')),key,{[key]:+out});
}
const fanFrameOps=define(fanFrameId,[
 ...[0,1,2,3].map(i=>fanFrameBoltOp(i,true)),
 act('微抬整架，留出插拔空间','双手托住两端，保持整架水平，沿两侧导槽竖直微抬。此时主板端仍连接，留出伸手的空间即可。遇到线束绷紧立即停下。',fanGuide,{[fanGuide]:1}),
 fanPlugOp(true),
 act('连同风扇和延长线移出整架','确认八只主板插头均已脱开。收好架底余线，保持两端等高，垂直提离机箱，在工作台上直立放稳。',fanFrameId+'/grip',{},1)
],[
 act('托回整架，保持微抬','核对各盲插座与压片。让 FRONT 朝向硬盘，黄色箭头朝向机尾。托住架底余线，对正两侧导槽，在定位销上方停住，留出接线空间。',fanFrameId+'/grip',{},-1),
 fanPlugOp(false),
 act('将开口槽落到定位销上','从左端剖面查看槽口，右侧同步。确认已接好落架后会被挡住的主板端。将空位下方尚未连接的插头理开，避开架脚。水平落架，检查定位销进入槽顶、护线圈完整、底部没有夹线。',fanGuide,{[fanGuide]:0}),
 ...[3,2,1,0].map(i=>fanFrameBoltOp(i,false))
]);
const fanUnplug=fanFrameOps.find(op=>op.fanPlugs&&op.remove);
const fanReconnect=fanFrameOps.find(op=>op.fanPlugs&&!op.remove);
function fanFrameOperation(s,op,openPorts){
 if(!op?.fanPlugs)return op;
 let pending=fanLoomIds.filter(id=>!!s.flags[id+'/lift']!==op.remove);
 if(!op.remove){
  // Borrowed assemblies retain exactly the user's accessible loose
  // headers. In free service, leave the final choice to the empty bay.
  const keep=openPorts??s.openPorts,started=pending.length<fanLoomIds.length;
  if(keep?.size)pending=pending.filter(w=>!keep.get(w+'/lift')?.fanBay||!fanHeaderAccessible(s,w));
  if(!openPorts&&s.step===null&&started&&pending.every(w=>fanHeaderAccessible(s,w)))pending=[];
 }
 if(!pending.length)return fanFrameOps[op.index+1];
 if(pending.length===fanLoomIds.length)return op;
 const label=(op.remove?'拔下':'接回')+'剩余 '+pending.length+' 个风扇主板端插头';
 return {...op,key:pending[0]+'/a',label,title:label,flags:Object.fromEntries(pending.map(id=>[id+'/lift',+op.remove]))};
}
// Reversing a partial stroke never needs a detour via the workbench.
// Header progress is independent of the number of loosened side screws.
function fanFrameResume(s,install,openPorts){
 if(s.flags[fanGuide])return fanFrameOperation(s,install?fanReconnect:fanUnplug,openPorts).index;
 const loose=fanFrameScrews.filter((_,i)=>s.flags[fanFrameKey(i)]).length;
 return install&&loose?fanFrameOps.length-loose:loose;
}
// The group command uses a real plug as its camera anchor. A tap on
// that plug in free service selects the socket, just like its neighbours.
function fanFramePort(s,op){
 return s.step===null&&op?.fanPlugs?op.key.split('/')[0]+'/lift':null;
}
function syncFanPlugs(a,cursor,flags,removed){
 if(a.fanPlugs)for(const key of Object.keys(a.flags))cursor[key.split('/')[0]]=a.flags[key];
 const single=fanLoomIds.includes(a.part)&&a.key===a.part+'/a';
 if(!single&&a.part!==fanFrameId||removed.has(fanFrameId))return;
 // Individual sockets can be serviced in either order. Opening an empty
 // bay never advances the frame beyond screws or the supported lift.
 const index=cursor[fanFrameId];
 for(const op of [fanUnplug,fanReconnect]){
  if(index!==op.index&&index!==op.index+1)continue;
  const ready=fanLoomIds.every(id=>!!flags[id+'/lift']===op.remove);
  cursor[fanFrameId]=op.index+Number(ready);
 }
}
// Punched and folded cheeks. The top windows line up with the two ivory
// latch ramps at y=157.7. Leave the tips of the fan thumb levers exposed.
function fanFrameGuide(g,x){
 const silver=kt(0xb9c0c4,.60,.34);
 const plate=[[-52.5,66.6],[-37.6,66.6],[-37.6,60.7],[-36.4,59.5],[-21.6,59.5],[-20.4,60.7],[-20.4,66.6],
  [20.4,66.6],[20.4,60.7],[21.6,59.5],[36.4,59.5],[37.6,60.7],[37.6,66.6],[52.5,66.6],
  [52.5,162.9],[51.3,164.1],[41.1,164.1],[40.2,163.2],[40.2,162.23],[17.8,162.23],[17.8,163.2],
  [16.9,164.1],[6.2,164.1],[5.45,163.4],[5.45,156.8],[-5.45,156.8],[-5.45,163.4],[-6.2,164.1],
  [-16.9,164.1],[-17.8,163.2],[-17.8,162.23],[-40.2,162.23],[-40.2,163.2],[-41.1,164.1],
  [-51.3,164.1],[-52.5,162.9]];
 const slots=xe.map(d=>[29*d,157.7,10.4,7.8]);
 for(const d of xe)for(const s of xe)slots.push([d*29+s*3.65,65.1,2.5,4.4]);
 netSheet(g,silver,x,0,148,plate,slots,[],1.74,'x');
 for(const z of [119,177])for(const d of xe){
  // Stopped hems at the outer corners, a shallow lead-in, and two
  // small spring lands on the bottom tab of each bay.
  C(g,an,x,164.66,z+d*17.52,5.34,1.2,11.95,.23);
  C(g,Ln,x,115,z+d*22.88,5.94,97.1,1.54,.21);
  for(const dir of xe){
   const lip=[[0,66.6],[2.97,66.6],[2.97,160.2],[2.31,163.36],[.87,163.36],[.87,67.56],[0,67.56]];
   netSheet(g,an,x,0,z+d*21.91,lip.map(([a,b])=>[a*dir,b]),[],[],1.04);
   C(g,Ce,x+dir*1.16,65.12,z+d*3.65,.74,3.23,1.94,.21).rotation.z=dir*.12;
  }
 }
 // This short folded web connects the deck to both guide rails.
 for(const d of xe)C(g,an,x,67.34,148+29*d,8.4,1.42,45.72);
}
function fanFrameBolt(base,index){
 const key=fanFrameKey(index),[d,y]=fanFrameScrews[index];
 const pivot=joint(base,key,d*218.5,y,fanFrameZ,(node,t)=>{
  const turn=Math.min(1,t/.72);
  node.rotation.x=d*(.42+turn*6*Math.PI);
  node.position.x+=d*(turn*1.8+11.1*Ze(t,.72,1));
  node.visible=t<.997;
 });
 joints.get(key).duration=.72;
 target(base,key,d*220.12,y,fanFrameZ);
 const body=Xe(pivot);body.rotation.z=-d*Math.PI/2;
 const crown=new Zs(),cut=new Gs(),w=.43;
 crown.absarc(0,0,2.48,0,Math.PI*2,false);
 for(let j=0;j<4;j++)for(const [u,v] of [[1.95,-w],[1.95,w],[.88,w],[.61,.61],[w,.88]]){
  const a=j*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
  cut[j===0&&u===1.95&&v<0?'moveTo':'lineTo'](u*c-v*s,u*s+v*c);
 }
 cut.closePath();crown.holes.push(cut);
 const profile=[[0,-6.1],[1.2,-6.1],[1.37,-5.87],[1.37,0],[3.11,0],[3.26,.13],[3.26,.32],
  [3.14,.44],[2.96,.44],[2.93,1.06],[2.78,1.38],[2.48,1.62],[2.48,.77],[0,.77]];
 sl(body,new $r(profile.map(q=>new it(...q)),32),an,0,0,0);
 sl(body,new vs(crown,{depth:.85,bevelEnabled:false,curveSegments:12}),Ln,0,.77,0).rotation.x=-Math.PI/2;
 yt(body,Pe,0,.78,0,2.17,.05,'y',24);
 // Shallow rolled thread. One turn advances 0.6 mm during release.
 const verts=[],indices=[];
 for(let k=0;k<=176;k++){
  const theta=k*Math.PI/10;
  for(const [r,h] of [[1.34,-.16],[1.59,0],[1.34,.16]])verts.push(r*Math.cos(theta),-5.7+k*.03+h,-r*Math.sin(theta));
  if(k<176)for(let l=0;l<2;l++){const a=k*3+l;indices.push(a,a+3,a+1,a+3,a+4,a+1)}
 }
 const helix=new Ye();helix.setAttribute('position',new he(verts,3));helix.setIndex(indices);helix.computeVertexNormals();sl(body,helix,Ce,0,0,0);
}
function buildFanFrame(body,parts){
 const group=makePart(parts,fanFrameId),shelf=cutGroups.get('fanShelf'),supports=cutGroup(body,'fanFramePins');
 group.add(shelf);
 // The folded feet, keeper screws and both leaves belong to the frame.
 // The grey pin housings are still separate cable parts, as before.
 for(const id of fanLoomIds)group.add(cutGroups.get(id+'/blind'));
 const stamp=Ks(34,8.5,12,c=>{
  c.lineWidth=.26;c.font='bold 8px Arial,sans-serif';c.textAlign='center';
  for(const [dy,col] of [[.22,'#e5e8e9'],[0,'#717980']]){c.strokeStyle=col;c.strokeText('FRONT',17,7.03+dy)}
 });
 stamp.alphaTest=.38;
 Wr(shelf,stamp,-17.7,26.2,148.78,34,8.5);
 const dividers=cutGroups.get('fanDividers');
 // Matching turned returns at the two ends of the centre rail.
 for(const d of xe){
  const end=cutGroups.get('fanWall/'+(207*d));
  const slot=[[-5.95,65.3],[-3.15,65.3],[-2.32,68.5],[-2.32,77.7],[-2.78,79],[-2.78,80],
    [-2.32,81.5],[-2.32,fanFramePin]];
  for(let j=1;j<=12;j++)slot.push([-2.32*Math.cos(j*Math.PI/12),fanFramePin+2.32*Math.sin(j*Math.PI/12)]);
  slot.push([2.32,81.5],[2.78,80],[2.78,79],[2.32,77.7],[2.32,68.5],[3.15,65.3],[5.95,65.3],
   [5.95,163.4],[4.64,165.3],[-4.64,165.3],[-5.95,163.4]);
  netSheet(end,Ln,d*215.85,0,148,slot,[],[[0,112.6,1.84],[0,133.7,2.38],[0,154.5,1.84]],1.42,'x');
  for(const a of xe){
   const fold=[[207.87,65.3],[214.7,65.3],[215.2,65.8],[215.2,163.11],[214.55,163.74],[207.87,163.74]];
   netSheet(end,an,0,0,148+a*5.48,fold.map(([x,y])=>[d*x,y]),[],[],.92);
   C(end,Ce,d*214.96,114.7,148+a*5.16,.47,97.44,.41,.12);
  }
  const hex=Array.from({length:6},(_,j)=>[3.29*Math.cos(j*Math.PI/3),3.29*Math.sin(j*Math.PI/3)]);
  for(const y of [112.6,154.5]){
   netSheet(end,Ce,d*213.88,y,148,hex,[],[[0,0,1.58]],2.52,'x');
   const rim=[[1.61,0],[2.73,0],[2.73,.11],[2.35,.22],[1.79,.22],[1.61,0]];
   sl(end,new $r(rim.map(q=>new it(...q)),24),an,216.45*d,y,148).rotation.z=-d*Math.PI/2;
  }
  // The mushroom head stays on the case. The shoulder fits the open slot.
  const peg=[[0,0],[2.15,0],[2.15,1.98],[3.48,1.98],[3.67,2.14],[3.67,3.32],[3.04,3.78],[0,3.78]];
  sl(supports,new $r(peg.map(q=>new it(...q)),28),Ce,d*216.69,fanFramePin,148).rotation.z=d*Math.PI/2;
  yt(supports,Ln,d*212.91,fanFramePin,148,1.43,.17,'x',20);
 }
 for(let i=0;i<4;i++)fanFrameBolt(supports,i);
 // The guide joint moves the entire shelf and all eight retainers together.
 joint(group,fanFrameId+'/guide',0,0,0,()=>{});
 joints.get(fanFrameId+'/guide').duration=.57;
 // The pin belongs to the chassis. Aim at the sliding rail above it.
 target(group,fanGuide,-216.56,fanFramePin+4.8,148);
 target(group,fanFrameId+'/grip',0,166.45,148);
}
function fanFramePose(w,t,prep,away){
 // Keep the assembly upright on its folded feet so the blind sockets
 // and their keepers remain accessible from below on the mat.
 const guide=fanFrameStroke*Ze(joints.get(fanFrameId+'/guide').t,0,1);
 const u=away||!prep?t:0,move=Ze(u,.32,.84),land=Ze(u,.81,1);
 w.set(73*move,fs(guide+237*Ze(u,0,.32),-6.74,land),808*move);
}
function fanFrameCamera(key,center,box){
 if(key.includes('/bolt')){
  center.y+=2.35;
  box.setFromCenterAndSize(center,new I(32,31,38));
  return {yaw:on(Math.sign(center.x)*77),tilt:on(16)};
 }
 if(key.endsWith('/guide')){
  center.y+=re.flags[key]?-10:4;
  box.setFromCenterAndSize(center,new I(31,71,51));
  return {yaw:on(-79),tilt:on(9)};
 }
 center.y+=re.removed.has(fanFrameId)?-73:7;
 box.setFromCenterAndSize(center,new I(451,339,154));
 return {yaw:on(11),tilt:on(37)};
}
function fanFrameSurface(key,hit,action,point,mark,flags,ray){
 if(key.endsWith('/a'))return fanLoomIds.includes(hit)&&action===hit+'/a';
 if(key.endsWith('/grip'))return hit===fanFrameId;
 if(key.endsWith('/guide')){
  const q=mark.g.worldToLocal(point.clone());
  return hit===fanFrameId&&Math.abs(q.x)>206&&Math.abs(q.z-148)<7&&q.y<165;
 }
 if(!flags[key])return action===key;
 const r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
 if(Math.abs(r.direction.x)<1e-6)return false;
 const t=(Math.sign(mark.point.x)*218.5-r.origin.x)/r.direction.x;
 if(t<0||t>r.origin.distanceTo(mark.g.worldToLocal(point.clone()))+.07)return false;
 const p=r.at(t,new I()).sub(mark.point);
 return Math.hypot(p.y,p.z)<=1.85;
}
