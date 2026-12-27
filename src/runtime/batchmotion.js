// A shared clock drives the existing parts and their hardware in parallel.
// Both directions share guide geometry. Their controls and timing come
// from the operations for the requested direction and the actual endpoints.
// Route a part to the mat beside the rack. In rack coordinates the
// front upright ends at +426 and the rear at -496. Pass beyond their
// outside faces before crossing the right edge of the cabinet (x=300).
function rackPass({on,off,kind}){
 if(off.world.x<=300||on.world.x>=300)return;
 const depth=Math.max(on.depth,off.depth),half=Math.max(on.half,off.half);
 const shift=on.world.z-on.c.z;
 const rear=kind==='psu'||kind==='ocp',behind=rear&&shift<400;
 // Work in the direction of exit. Only rear modules on a closed rack go
 // around the back. Extended modules clear the top and leave at the front.
 const sign=behind?-1:1,edge=323+half;
 const limit=(behind?(on.rearClearance??496):426)+depth+26-sign*shift;
 const endZ=off.c.z*sign;
 if(!behind&&Math.min(endZ,on.c.z-(rear?221:0))>=limit)return;

 // Integrating a short linear ramp rounds a corner with continuous
 // velocity. Limit rounding to less than the margin around the upright.
 const corner=(d,r)=>!r||Math.abs(d)>=r?Math.max(0,d):(d+r)*(d+r)/(4*r);
 return (at,u,begin)=>{
  if(u<=begin)return;
  const f=Ze(u,begin,.89),z=at.z*sign,dx=off.c.x-at.x;
  const exit=fi.clamp(edge-at.x,0,dx);
  if(z>=limit&&(endZ>=limit||z+(endZ-z)*exit/dx>=limit)){
   at.x+=dx*f;at.z=fs(at.z,off.c.z,f);return;
  }
  // First clear the near side, then cross the post, then lower onto
  // the mat. The first and middle legs have zero length if unnecessary.
  const forward=Math.max(0,limit-z),cross=endZ<limit?exit:0;
  const side=cross?limit-z-forward:0;
  const lastZ=endZ-z-forward-side;
  const middle=Math.hypot(cross,side),last=Math.hypot(dx-cross,lastZ);
  const distance=f*(forward+middle+last);
  const p=corner(distance-forward,Math.min(58,.4*forward,.4*(middle||last)));
  const q=middle?corner(distance-forward-middle,Math.min(58,.4*middle,.4*last)):p;
  const mid=middle?(p-q)/middle:0,finish=last?q/last:0;
  at.x+=cross*mid+(dx-cross)*finish;
  at.z+=sign*(distance-p+side*mid+lastZ*finish);
 };
}
function rackOpticPass(from,to,extended){
 const bounds=v=>({world:v,c:v,depth:51,half:10,rearClearance:835});
 return rackPass({on:bounds(from),off:bounds(to),kind:extended?'optic':'ocp'});
}
// Closed cabinet, rear exit. Lift only after clearing the frame. In
// the aisle between the unplugged LC/DAC heads and the power branches,
// cross below the spare DAC clip, then lift past it. The longer trip
// round PDU B and the vertical cords needs a different corner from a
// bare upright. Positions here refer to the guide pivot, not the pull ring.
function rearBenchRoute(t,seated,benchLift){
 const supply=t.kind==='psu',start=t.on.origin.clone(),end=t.off.origin.clone();
 if(!supply&&!seated.flags[t.id+'/release'])start.z-=12;
 end.y+=benchLift;
 const x=supply?73:76,z=supply?-480:-440,elbow=supply?-986:-912;
 // The server-side DAC hangs higher on its clip than in the cage.
 // Cross above the plugged cable or below its parked head.
 const parked=!!seated.flags['nic-1/plug'];
 const below=supply?(parked?113:148):(parked?111:67);
 const h=supply?308.8+12*(Number(t.id.slice(4))-1):275;
 // A loose RJ45 head occupies the low lane on the right. With the
 // DAC still connected the open passage is to the left of both ports.
 const detour=!supply&&!parked&&(seated.flags['riser-1/plug1']||seated.flags['riser-1/plug2']);
 const crossing=detour?[new I(start.x,65,z),new I(-78,65,z),new I(-78,148,z),new I(x,148,z)]:
  [new I(start.x,below,z),new I(x,below,z)];
 const points=[start,new I(start.x,start.y,z),...crossing,
   new I(x,h,z),new I(x,h,elbow),new I(418,h,elbow),new I(418,h,-300),
   new I(end.x,h,end.z),end];
 // Integrate short ramps on the adjacent line segments. Limit the turn
 // inside the rack to a few millimetres, then round off the free sweep.
 let length=0;
 const legs=points.slice(1).map((to,i)=>{
  const dir=to.clone().sub(points[i]),size=dir.length(),at=length;
  length+=size;
  return {dir:dir.normalize(),size,at,end:length};
 });
 const ramp=(x,r)=>x>=r?x:x<=-r?0:(x+r)**2/(4*r);
 legs.forEach((leg,i)=>{
  leg.r=i?Math.min(i<crossing.length+3?12:92,.35*leg.size,.35*legs[i-1].size):0;
  if(i)legs[i-1].s=leg.r;
 });
 legs.at(-1).s=0;
 return (target,u)=>{
  target.copy(start);
  const d=length*Ze(u,0,1);
  for(const leg of legs){
   if(d<leg.at-leg.r)break;
   target.addScaledVector(leg.dir,ramp(d-leg.at,leg.r)-ramp(d-leg.end,leg.s));
  }
 };
}
function makeBatchMotion(state,parts,solve,pose,desk,drivers,syncOptics){
 const {before,install,log,single,heldTray}=state.batchMotion;
 const fromBay=single&&install&&heldCarrier(before);
 const handCap=state.batchMotion.finish?.cap,capLift=handCap?desk.height(handCap):0;
 const benchLift=desk.height(before.benchChoice);
 const neutral=s=>({...s,selected:null,solo:false,patch:null,batchMotion:null,
  table:true,exploded:false,busy:false,transition:false});
 const seated=neutral(install?state:before),loose=neutral(install?before:state);
 // The carrier already cleared its rails in the preceding stroke.
 // Capture the hand position before the separate turn onto the bench.
 if(heldTray)Object.assign(seated,{selected:single,table:false,step:null});
 if(fromBay)Object.assign(loose,{selected:single,table:false});
 const changes=new Map(),controls=[],caps=[],modules=[],tmp=new I(),delta=new I();
 const owner=key=>key.startsWith('lid/')?'cover-1':key.split('/')[0];
 const lane=id=>{
  if(!changes.has(id))changes.set(id,{id,u:0});
  return changes.get(id);
 };
 // Keep the visible pose of a part held at the inspection point. Switching
 // into a batch must not first teleport it to the storage mat.
 const inHand=!fromBay&&!heldTray&&!state.batchMotion.guided&&!before.table&&!browsingMat(before)&&before.removed.has(before.selected);
 const expanded=before.exploded||inHand?parts.filter(p=>p.node.visible&&
  (before.exploded||p.id===before.selected||p.id===frontBoardId&&before.selected===frontFrameId)).map(p=>({
  id:p.id,node:p.node,start:p.node.position.clone(),turn:p.node.quaternion.clone(),
  base:p.node.quaternion.clone(),leads:p.leads,leadStart:p.leads?.position.clone()
 })):[];
 const tracks=[];
 for(const part of parts){
  const {id,kind,node}=part;
  if(kind==='blank')continue; // Folded rear plates have their own keyed paths.
  // Capture both the handoff to the mat and a partial insertion at a guide.
  if(heldTray&&single===id||onMat(seated,id)!==onMat(loose,id)||seated.removed.has(id)!==loose.removed.has(id)){
   const plan=batchPrograms[deskNode(id)];
   batchMark(lane(id),...plan.travel);
   tracks.push({part,id,kind,node,clock:lane(id),deck:kind==='drive'?joints.get(id+'/face').g:null});
  }
 }
 for(const item of expanded){
  const host=captiveFanIds.includes(item.id)?harness[+item.id.slice(5)-1].device:item.id;
  item.clock=changes.get(host);
 }
 const travelling=new Set(tracks.map(t=>t.id));
 const twoPowerRows=!state.rack&&yLeads.slice(0,4).some(id=>travelling.has(id))&&yLeads.slice(4).some(id=>travelling.has(id));
 const feedLoan=install&&travelling.has(lowerFeedId)&&!travelling.has('wire-39')&&
  log.get(upperFeedPort)?.some(s=>s.value===1);
 const changed=k=>(seated.flags[k]??0)!==(loose.flags[k]??0);
 for(const [key,j] of joints){
  const a=seated.flags[key]??0,b=loose.flags[key]??0;
  // A 39B handoff borrows just the backplane socket. Open its latch
  // before the 40 transfer and close it on the normal cable bank pass.
  if(feedLoan&&a===b&&(key===upperFeedPort||key==='wire-39/clipB')){
   const prep=batchJoint(lane('bpRelease-39'),key,j,a,key===upperFeedPort?1:b,install);
   if(key===upperFeedPort){
    const refit=batchJoint(lane('wire-39'),key,j,0,1,install);
    controls.push({j,key,a,b,release:refit,park:prep});
   }else controls.push(prep);
   continue;
  }
  // A loose RAID plug can start and finish at the same position but
  // must stay clear for the entire support interval. Drive the two
  // strokes on either side of the board motion, using the same joint.
  if(key.endsWith('/park')&&a===b&&log.get(key)?.some(step=>step.value!==a)){
   const n=owner(key).slice(5);
   // A second kind of round trip clears a parked lead just long
   // enough to seat the frame, then returns it to its prior position.
   const release=batchJoint(lane('stow-'+n),key,j,0,1,install);
   const park=batchJoint(lane((a?'unstow-':'prepark-')+n),key,j,0,1,install);
   controls.push({j,key,a,b,release,park});
   continue;
  }
  if(a===b&&(a||!batchPulse(key,log.get(key),install,changed,travelling)))continue;
  let id=patchLane(key)??nvCapInfo(key)?.id??owner(key);
  if(key.endsWith('/park'))id=(b?'stow-':'unstow-')+id.slice(5);
  if(id===fanFrameId)id=fanPrepId;
  if(fanLoomIds.includes(id)&&key===id+'/lift')id='fanPlug-'+id.slice(5);
  if(/^sink-[12]\/plug$/.test(key)&&!changes.has(id))id='cooling-'+id.slice(5);
  if(/^daughter-1\/(bolt|lock|prelift)/.test(key))id='support-1';
  controls.push(batchJoint(lane(id),key,j,a,b,install));
 }
 const waves=[...changes.values()],levels=batchSchedule(waves,install,before);
 // A rack lesson has no large bench. During a grouped GPU operation
 // the cards rest on the existing service cart beside the extended tray.
 if(state.rack&&waves.some(w=>w.id.startsWith('gpu-')&&
    (w.stages?.has('gpuCaps')||w.stages?.has('gpu'))))loose.rackCards=true;
 if(state.rack&&waves.some(w=>fanFrameContents.includes(w.id)||w.id===fanFrameId))loose.rackLooms=true;
 if(state.rack&&waves.some(w=>w.stages?.has('gpuBlank')||w.stages?.has('nicBlank')||w.stages?.has('raidBlank')||w.stages?.has('blank')))loose.rackPlates=true;
 if(state.rack&&state.batchMotion.guided&&single){
   if([frontFrameId,frontBoardId].includes(single))loose.rackFront=true;
 }
 const {example,bankPass}=state.batchMotion;
 if(state.rack&&example==='fan')loose.rackFans=true;
 if(state.rack&&(example==='drive'||single?.startsWith('drive-'))){
   loose.rackDrives=true;
   if(single)seated.rackDrives=true;
 }
 if(state.rack&&(example==='bridge'||single?.startsWith('bridge-')))loose.rackBridges=true;
 solve(seated);
 const {steps,duration}=batchTimeline(waves,levels,install,bankPass??example,single,step=>{
  if(example&&!bankPass)step.role=state.batchMotion.lessonRole;
  if(!['disk','ioPlate','gpuCaps'].includes(step.stage))step.frames=serviceFrames(step);
  cableTiming(step);
  if(state.rack&&!state.extended&&!state.railStage&&rackWorkbench(loose)&&['psu','ocp'].includes(step.stage))step.rearExit=true;
  transferTiming(step);
 });
 state.batchMotion.levels=levels;
 const hold=before.table&&!before.selected?0:90;
 let elapsed=-hold,last,current,caption;
 function report(step,played){
  const batch=state.batchMotion;
  batch.playhead=install?duration-played:played;
  const since=played-(install?duration-step.end:step.start);
  batch.entry=fi.clamp(since/step.approach,0,1);
  const bar=document.getElementById('batch-progress');
  if(bar)bar.value=played/duration;
  const {level,peers,stage}=step;
  if(step!==current){
   current=batch.step=step;
   step.section=['inlet','under','aiom','power','signal','sata','panel','standby','bp','bpRelease','riser','nvme','sas'].includes(stage)||
     step.role!=='rest'&&stage==='gpuFeed';
   const i=state.batchMotion.phase=install?levels.length-1-level:level;
   document.getElementById("flow-dialog")?.updateFlow?.(i);
   state.batchMotion.stage=stage;
   state.batchMotion.role=step.role;
   state.batchMotion.activeIds=[...new Set(peers.map(({id})=>
     ['fanPlug','stow','unstow','prepark','bpRelease'].includes(stage)?'wire-'+id.split('-')[1]:patchHosts[stage]?patchHosts[stage]+'-1':id==='support-1'?'daughter-1':id===fanPrepId?fanFrameId:id.startsWith('cooling-')?captiveFanIds[Number(id.slice(8))-1]:id))];
   if(bar&&!single)document.getElementById('batch-phase').textContent='第 '+(i+1)+' / '+levels.length+' 批';
  }
  if(!bar)return;
  const fade=step.section&&stage!=='riser'||stage==='fanPlug'||stage==='loom'&&peers[0].u<.59||
    stage==='cooling'&&step.role!=='rest'||stage==='sink'&&peers[0].u<=.112;
  const note=fade?'外壳暂时淡化 · ':stage==='riser'&&peers[0].u<=.30?'局部剖视 · ':'';
  const text=note+batchCaption(step,install);
  if(text!==caption)document.getElementById('batch-names').textContent=caption=text;
 }
 // Capture the two real solved endpoints, including raised trays, parked
 // harnesses, the current partially seated joint and the installed bracket.
 const box=new ln(),localBox=new ln();
 function capture(t){
  const {part,node,deck}=t;
  node.updateWorldMatrix(true,true);
  const center=new I();
  if(deck)deck.getWorldPosition(center);
  else{
   box.makeEmpty();
   node.traverseVisible(m=>{
    if(!m.isMesh)return;
    if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
    box.union(localBox.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld));
   });
   if(box.isEmpty())node.getWorldPosition(center);else box.getCenter(center);
  }
  const half=deck?47:Math.max(0,box.max.x-center.x),depth=deck?98:Math.max(0,box.max.z-center.z);
  return {t:part.t,half,depth,world:center.clone(),c:node.parent.worldToLocal(center.clone()),q:node.quaternion.clone(),
   offset:node.worldToLocal(center),origin:node.position.clone()};
 }
 for(const t of tracks){
  t.on=capture(t);
  if(t.kind==='sink'){
   t.cooler=harness.find(h=>h.device===t.id);
   t.tail=parts.find(p=>p.id===t.cooler.id).node;
  }
 }
 // Subsequent service strokes start at the parked assembly. Capture each
 // group before it leaves, and use that same position as the refit target.
 if(travelling.has(fanFrameId)){
  const flags={...seated.flags,...fanPlugOp(true).flags,[fanGuide]:1};
  for(const [stage,ids] of [['fan',fanFrameModules],['loom',fanLoomIds]]){
   if(!steps.some(step=>step.stage===stage))continue;
   const removed=new Set([...seated.removed,fanFrameId]);
   if(stage==='loom')for(const fan of fanFrameModules)removed.add(fan);
   solve({...seated,flags,removed});
   for(const step of steps)if(step.stage===stage)step.frames=serviceFrames(step);
   for(const t of tracks)if(ids.includes(t.id))t.on=capture(t);
  }
 }
 for(const entry of desk.covers){
  const c=controls.find(c=>c.key===entry.key);
  if(c)caps.push({node:entry.q,c,home:entry.q.position.clone()});
 }
 for(const c of controls)if(/^ocp-1\/optic[12]$/.test(c.key)&&c.b){
  modules.push({c,node:c.j.g});
 }
 // The tray and network riser arrive as a unit. Their later disassembly
 // changes the centre of the remaining assembly on the mat. Capture the
 // landing pose with the disk or bracket still attached, in both directions.
 const units=tracks.filter(t=>t.kind==='drive'&&t.clock.stages.has('disk')||
  t.kind==='riser'&&t.clock.stages.has('ioPlate'));
 if(units.length||steps.some(s=>s.stage==='disk'||s.stage==='ioPlate')){
  const flags={...loose.flags};
  for(const t of units){
   const end=batchPrograms[t.kind].travel[1];
   for(const c of controls)if(c.clock===t.clock&&c.start>=end)flags[c.key]=c.a;
  }
  solve({...loose,flags});
  for(const step of steps)if(['disk','ioPlate'].includes(step.stage))step.frames=serviceFrames(step);
  for(const t of units)t.off=capture(t);
 }
 solve(loose);
 for(const step of steps)if(step.stage==='gpuCaps')step.frames=serviceFrames(step);
 for(const t of tracks){
  t.off??=capture(t);
  if(install&&t.id===before.benchChoice)t.off.c.y+=benchLift;
  if(state.rack&&rackWorkbench(loose)){
   if(!state.extended&&!state.railStage&&(t.kind==='psu'||t.kind==='ocp'))
    t.rearRoute=rearBenchRoute(t,seated,install&&t.id===before.benchChoice?benchLift:0);
   else t.passage=rackPass(t);
  }
  t.rot=t.node.quaternion.clone();
  t.clock.path={start:t.on.world,end:t.off.world,length:t.on.world.distanceTo(t.off.world)};
 }
 for(const item of modules)item.to=item.node.getWorldPosition(new I());
 // On refit, the bails close while both optical modules are still
 // on the bench. Follow them to the cages only after that close-up.
 const optics=steps.find(s=>s.paddle);
 if(optics&&modules.length){
  const center=modules.reduce((p,m)=>p.add(m.to),new I()).multiplyScalar(1/modules.length);
  optics.frames[0].time=optics.paddle.clear;
  optics.frames.push({time:optics.paddle.park,yaw:on(178),tilt:on(64),
   bounds:[new ln().setFromCenterAndSize(center,new I(86,48,103))]});
 }
 drivers.begin(controls.map(c=>c.j));
 for(const c of controls)c.j.target=install?c.a:c.b;
 // A disk may still need separate travel after its carrier is already parked.
 const disks=[];
 for(const c of controls)if(c.key.endsWith('/ssd')&&c.b){
  const id=c.clock.id,part=parts.find(p=>p.id===id);
  disks.push({part,c,node:c.j.g,to:c.j.g.getWorldPosition(new I())});
 }
 // Restore temporary presentation transforms before a reset or the next
 // native solve. No animated pose is used as a new mechanical datum.
 function restore(){
  drivers.reset();
  for(const h of caps){h.node.position.copy(h.home);h.node.rotation.z=0}
  for(const item of expanded)item.node.quaternion.copy(item.base);
  // The expanded view is applied after transfer(). Unwind it first, then
  // restore the native joint pose, before solving the next frame.
  for(const t of tracks)t.node.quaternion.copy(t.rot);
  if(before.exploded)desk.table.position.y=0;
 }
 const smooth=(t,a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
 function transfer(t){
  const {kind,node,part,travel:u,on,off,deck}=t;
  t.rot.copy(node.quaternion);
  if(fromBay&&t.id===single){
   // Both poses are already on the same guide. A detour to the mat
   // crosses the other carriers before the insertion even starts.
   node.position.copy(on.origin).lerp(off.origin,smooth(u,.02,.98));
   node.quaternion.copy(on.q);
   return;
  }
  if(kind==='fanframe'){
   if(install&&t.id===before.benchChoice){
    const dy=benchLift*smooth(u,.84,1);
    node.position.y+=dy;
    for(const p of parts)if(fanFrameContents.includes(p.id)&&!p.t)p.node.position.y+=dy;
   }
   return;
  }
  if(fanLoomIds.includes(t.id)){
   // The flex solver owns threading and the initial lift, including the
   // path around the outside of the cage. Move sideways only once clear.
   if(u>0){
    const run=smooth(u,.57,.88),land=smooth(u,.87,1);
    node.position.lerpVectors(on.origin,off.origin,run);
    node.position.y=fs(on.origin.y+216*smooth(u,.41,.57),off.origin.y+(install&&t.id===before.benchChoice?benchLift:0),land);
   }
   return;
  }
  if(kind==='backplane'||kind==='bpframe'||kind==='battery'){
   // Their native solvers own the whole track, including the tray end.
   // Blend the small selection lift into that track before leaving the mat.
   if(install&&t.id===before.benchChoice){
    const dy=benchLift*smooth(u,.84,1);
    node.position.y+=dy;
    if(kind==='bpframe'&&!before.removed.has(frontBoardId))parts.find(p=>p.id===frontBoardId).node.position.y+=dy;
   }
   return;
  }
  if(u>=1||off.t<1){
   if(install&&t.id===before.benchChoice){
    node.position.y+=benchLift;
    if(t.tail)t.tail.position.y+=benchLift;
   }
   return;
  }
  // Keep the tray level and at its actual height on partial starts.
  const board=kind==='daughter',low=lowerLeads.includes(t.id);
  const feed=yLeads.includes(t.id),vertical=aiomLeads.includes(t.id)||t.id==='wire-43',folded=cardLeads.includes(t.id);
  if(u<=0){
   if(heldTray&&single===t.id){node.position.copy(on.origin);node.quaternion.copy(on.q)}
   return;
  }
  // Start from the released guide, not the fully seated position. The CPU
  // carrier is still vertical as it leaves the hinged SP5 rail.
  const cpu=kind==='cpu';
  const startQ=cpu?t.rot:on.q;
  const drive=kind==='drive',rear=kind==='psu'||kind==='ocp',slide=rear||drive||kind==='trim'||kind==='cage'||kind==='intake';
  // Pull bays along their rails before turning them. A card first clears
  // its socket vertically. Side travel is deliberately shared across a row.
  const bp=bpEnds.has(t.id),upper=t.id==='wire-39';
  const sata=t.id==='wire-41',panel=t.id==='wire-42';
  const clearVertical=bp||board||sata||['main','dimm','gpu','fan','cpu','sink','riser','jumper','nic','raid'].includes(kind);
  const run=smooth(u,panel?.52:low?.42:feed||vertical||folded?.38:clearVertical?.406:slide?.35:.295,low?.9:.86);
  const lift=smooth(u,kind==='jumper'?.16:bp?bpFoldEnd:panel?.21:slide?.26:sata?.09:.015,panel?.51:slide?.51:.405);
  // Let adjacent GPUs spread before rolling onto their backs. The two
  // banks cross on their way to different rows of the mat, but the rack
  // cart has a single row with the same ordering as the slots.
  const land=smooth(u,.76,1),turn=kind==='gpu'?smooth(u,.55,.87):smooth(u,panel?.54:low?.42:.4,.78);
  const index=Number(t.id.split('-')[1])-1;
  const gpuHeight=!state.rack&&index>=4?472:300;
  const height=bp?(upper?321:255):({cover:394,brace:388,bridge:330,main:252,daughter:298,drive:225,
    fanframe:349,psu:308,dimm:232,sink:332,gpu:gpuHeight,wire:259}[kind]??275)+(index%4)*12;
  const at=tmp.copy(on.c);
  if(kind==='jumper')jumperRelease(t.id,at,u);
  if(board){
   at.copy(on.offset).add(part.home);
   at.y+=aomServiceRise(joints.get(daughterKey+'prelift').pose);
  }
  else if(cpu){
   const angle=joints.get(t.id+'/rail').g.rotation.x;
   at.copy(on.offset).applyQuaternion(startQ).add(part.home);
   at.y-=46*Math.sin(angle);at.z+=46*(Math.cos(angle)-1);
  }else if(!on.t){
   // A manual release may already have moved the part to its guide stop.
   // Only add travel that was not present in the captured starting pose.
   const remaining=k=>1-(seated.flags[k]??0);
   if(kind==='main'){
    const r=remaining(t.id+'/clear');at.y+=5.2*r;at.z+=mainClearance*r;
   }else if(kind==='nic')at.y+=13*remaining(t.id+'/lift');
   else if(kind==='ocp')at.z-=12*remaining(t.id+'/release');
   else if(kind==='cover')at.z-=lidStroke*remaining('lid/slide');
   else if(drive)at.z+=7*remaining(t.id+'/slide');
  }
  if(t.rearRoute){
   t.rearRoute(node.position,u);
   node.quaternion.copy(startQ).slerp(off.q,turn);
   return;
  }
  // Follow the same escape path as a single cable before travelling to
  // the mat. In particular, the two Y returns share space with the posts.
  if(feed)moveYLead(harness[index],at,part.wireCarry);
  else if(folded)moveFoldedLead(t.id,at,part.wireCarry);
  else if(vertical)at.y+=183*part.wireCarry;
  // Lift 39 first and leave the lower return under it until both plugs
  // clear the apron. Keep the two levels separated through the turn.
  if(upper)at.y+=18*smooth(u,0,bpFoldStart);
  const initialY=at.y;
  const clear=kind==='trim'?53:kind==='cage'?158:kind==='intake'?71:rear?(kind==='psu'?-210:-183):0;
  if(t.passage){
   at.z+=(drive?174:clear)*smooth(u,.012,.27);
   t.passage(at,u,rear?.474:panel?.54:slide?.36:low?.42:clearVertical?.406:.39);
  }else if(drive&&loose.rackDrives){
   // The rack cart stands just beyond the slides. Give the two banks
   // their full depth before turning and spreading within each row.
   const z=fs(at.z,part.home.z+174,smooth(u,.012,.27));
   at.z=fs(z,off.c.z,smooth(u,.27,.49));
   at.x=fs(at.x,off.c.x,smooth(u,.49,.72));
  }else if(drive){
   // Withdraw clear of the cage, then carry the bank toward the centre of
   // the mat. Separate rows above the chassis before folding into columns.
   const z=fs(at.z,part.home.z+174,smooth(u,.012,.27));
   const rows=smooth(u,.44,.65),columns=smooth(u,.65,.85);
   at.z=fs(z,-410,smooth(u,.44,.86))+(off.c.z+410)*rows;
   at.x=fs(at.x,off.c.x-960,columns)+960*run;
  }else{
   const z=at.z;
   at.lerp(off.c,run);
   // The two GPU power banks share columns on the mat. Take 21–24
   // to the far row before the near four leads cross those columns.
   if(feed&&twoPowerRows&&index<24)at.z=fs(z,off.c.z,smooth(u,.35,.70));
   // Spread the two banks as soon as they clear the guide walls. The
   // housings need more fore-aft room while rolling onto their faces.
   if(kind==='fan')at.z=fs(on.c.z,off.c.z,smooth(u,.39,.59));
  }
  // The braid solver threads the loose S6 / S8 heads back past the PCB.
  const raised=low?initialY+lowerCarryRise(part.wireCarry):feed||vertical||folded?initialY:fs(initialY,height,lift);
  at.y=fs(raised,off.c.y,land);
  // When withdrawing a retained S6 sleeve the parked J17/J18 plugs
  // can still stand above the fan frame. Clear them before turning.
  if(low&&withRaid&&t.id!=='wire-20')at.y+=56*smooth(u,.41,.5)*(1-smooth(u,.64,.78));
  // The PSU clears the rear lip at 210 mm. The next strip of the mat
  // belongs to the brace and NVLink links, so lift before crossing it.
  // The lower crimp clears the support tab before passing the crossbar.
  if(t.id==='wire-40')at.z+=10*smooth(u,.20,.25)*(1-smooth(u,.333,.386));
  if(!t.passage)at.z+=clear*smooth(u,.012,.27)*(1-run);
  const original=delta.copy(node.position);
  // Rotations are around the piece itself, not the origin of the chassis.
  if(deck){
   const offset=deck.getWorldPosition(new I()).sub(node.getWorldPosition(new I()));
   node.position.copy(at).sub(offset);
  }else{
   node.quaternion.copy(startQ).slerp(off.q,turn);
   const pivot=on.offset.clone().lerp(off.offset,kind==='wire'?part.wireBlend:turn);
   node.position.copy(at).sub(pivot.applyQuaternion(node.quaternion));
  }
  if(t.tail){
   t.tail.position.add(delta.sub(node.position).negate());
   // Batch transfers have a different lift curve than the guided steps.
   if(part.movingTail)t.cooler.restCooler(0,t.tail.position.y);
  }
 }
 let opened;
 function tick(){
  const now=performance.now();
  // Integrate changes of speed without seeking or restarting a node.
  // A background-tab pause or one slow render must not skip a whole turn.
  if(last!==undefined)elapsed+=Math.min(now-last,50)*animationRate();
  last=now;
  const time=elapsed;
  if(!duration||time>=duration||matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
  const played=Math.max(0,time),at=install?duration-played:played;
  restore();
  for(const a of waves)a.u=batchClock(a,at);
  report(steps.find(s=>install?at<=s.end:at<s.end),played);
  for(const c of controls){
   const j=c.j,value=c.park?c.a+batchValue(c.release,smooth)-batchValue(c.park,smooth):batchValue(c,smooth);
   if(j.t!==value||j.pose!==value){j.t=value;j.apply()}
  }
  for(const row of tracks){
   const {part,clock,on,off}=row;
   const [from,to]=batchPrograms[deskNode(row.id)].travel;
   const u=row.travel=fi.clamp((clock.u-from)/(to-from),0,1);
   part.t=fs(on.t,off.t,u);
   if(row.tail)part.movingTail=off.t===1&&u>0&&u<.5;
   if(row.kind==='wire'){
    const low=lowerLeads.includes(row.id);
    if(aiomLeads.includes(row.id))part.wireCarry=aiomTravel(smooth(u,0,.38));
    else if(low||row.id==='wire-43'||yLeads.includes(row.id)||cardLeads.includes(row.id))part.wireCarry=smooth(u,0,low?.42:.38);
    part.wireBlend=bpEnds.has(row.id)?smooth(u,.41,.86):row.id==='wire-42'?smooth(u,.54,.9):smooth(u,low?.42:.38,.86);
   }
  }
  for(const {part,c} of disks)part.separating=c.j.t>0&&c.clock.u<1;
  let detail;
  const {stage,role,peers}=current,first=peers[0];
  const fanSocket=stage==='loom'&&first.u<.59;
  // The cut and the occluders switch in the same frame, in either direction.
  const low=lowerLeads.includes(first.id),second=first.u>=.27;
  state.batchMotion.underside=fanSocket||low&&(current.bankEnd?current.bankEnd==='b':!second);
  if(current.bankEnd&&current.bankEnd!=='carry'){
   detail={part:first.id,key:first.id+'/'+current.bankEnd};
  }else if(stage==='nvme'||stage==='sas'){
   detail={part:first.id,key:first.id+'/'+arrayHead(stage,first.u)};
  }else if(stage==='psu'&&state.rack&&state.extended){
   detail={part:first.id,key:first.id+'/body'};
  }else if(stage==='gpuFeed'&&role!=='rest'){
   detail={part:first.id,key:first.id+'/clip'};
  }else if(stage==='riser'&&first.u<=.30){
   detail={part:first.id,key:first.id+(first.u<.2095?'/com':'/vga')};
  }else if(stage==='inlet'){
   detail={part:inletId,key:first.u<=.29?inletKey:inletRouteKey};
  }else if(stage==='bpRelease'){
   detail={part:'wire-39',key:'wire-39/b'};
  }else if(stage==='panel'||stage==='bp'){
   const end=first.u<(stage==='panel'?.2125:.27)?'/a':'/b';
   detail={part:first.id,key:first.id+end};
  }else if(low||['aiom','power','signal','sata','standby'].includes(stage)){
   const id=first.id;
   detail={part:id,key:id+(stage==='power'?(second?'/branch':'/a'):(second?'/a':'/b'))};
  }else if(stage==='stow'||stage==='unstow'||stage==='prepark'){
   const id=state.batchMotion.activeIds[0];detail={part:id,key:id+'/park',park:true};
  }else if(stage==='support'&&first.u>=.64){
   detail={part:'daughter-1',key:daughterKey+'prelift'};
  }else if(stage==='fanPlug'||fanSocket){
   const ids=state.batchMotion.activeIds,id=ids[0];
   detail={part:id,key:id+(!fanSocket?'/a':first.u<.32?'/lock/b':'/b'),
    bank:role==='rest'?ids:null};
  }else if(stage==='cooling'&&role!=='rest'||stage==='sink'&&first.u<=.112){
   const id=first.id.replace(/^cooling-/,'sink-');
   detail={part:id,key:id+'/plug'};
  }
  pose(detail,current);
  if(install&&benchLift&&before.benchChoice?.startsWith('blank-')){
   const id=before.benchChoice,b=blankPieces.find(b=>b.id===id);
   parts.find(p=>p.id===id).node.position.y+=benchLift*smooth(joints.get(b.plate).t,.8,1);
  }
  for(const {part,c,node,to} of disks){
   if(!part.separating)continue;
   delete part.separating;
   // Clear the neighbouring rails before lowering onto the mat. Use
   // the real disk datum, never the carrier's centre, in both directions.
   const u=fi.clamp((c.clock.u-diskClear)/(1-diskClear),0,1);
   const p=node.getWorldPosition(tmp),height=p.y;
   const run=smooth(u,.02,.87);
   p.lerp(to,run);
   p.y=fs(height,to.y,smooth(u,.78,1));
   node.position.copy(node.parent.worldToLocal(p));
  }
  for(const row of tracks){
   transfer(row);
   if(row.tail)delete row.part.movingTail;
   refreshTabs(row.kind,row.id);
   if(row.kind==='wire'){delete row.part.wireBlend;delete row.part.wireCarry}
  }
  // Parts being serviced travel directly from the exploded position.
  // Other components settle together during the camera pullback.
  if(expanded.length){
   opened??=Math.min(time+hold,140);
   const merge=smooth(time+hold,opened,555);
   if(before.exploded)desk.table.position.y=-170*(1-merge);
   for(const item of expanded){
    const {node,start,turn,clock,base,leads,leadStart}=item;
    const blend=!before.exploded?smooth(time,0,Math.min(515,duration*.65)):clock&&((install?levels.length-1-clock.level:clock.level)===0)?smooth(install?1-clock.u:clock.u,.005,.68):merge;
    base.copy(node.quaternion);
    if(blend<1){
     node.position.lerp(start,1-blend);node.quaternion.slerp(turn,1-blend);
     if(leads)leads.position.lerp(leadStart,1-blend);
    }
   }
  }
  if(travelling.has(frontFrameId)){
   const frame=parts.find(p=>p.id===frontFrameId).node,sensor=parts.find(p=>p.id===inletId).node;
   sensor.position.copy(frame.position);sensor.quaternion.copy(frame.quaternion);
  }
  // Seat each bit on its moving head before the fastener transfers to the tray.
  drivers.draw();
  // Cross the mat only after the card lands. Match the backplate-up pose
  // before handing each cover off to its short card-mounted stroke.
  for(const {node,c,home} of caps){
   const cap=c.j.g;
   node.visible=!cap.visible;
   if(!node.visible)continue;
   const lift=smooth(c.clock.u,c.start-.015,c.start);
   if(handCap===c.key)node.position.y=home.y+capLift;
   if(lift===0)continue;
   const dest=node.parent.worldToLocal(cap.getWorldPosition(tmp));
   node.position.copy(home).lerp(dest,lift);
   node.rotation.z=Math.PI/2*lift;
   node.position.y+=185*4*lift*(1-lift)+(handCap===c.key?capLift*(1-lift):0);
  }
  if(optics)(optics.offset??=new I()).set(0,0,0);
  for(const item of modules){
   // Lift clear of the other paddle before crossing its pocket. Route
   // around the rear post on a closed rack, over the extended chassis
   // and out in front of the upright when the slides are fully open.
   const {c,node,to}=item;
   if(c.clock.u<c.end)continue;
   const u=smooth(c.clock.u,c.end,optics.paddle.park);
   c.j.apply();
   const p=node.getWorldPosition(tmp);
   const straight=delta.copy(p).lerp(to,u);
   if(state.rack&&rackWorkbench(loose)){
    // The module clears the lid lip before going forward. At the back
    // the PDU protrudes beyond the corner post.
    item.passage??=rackOpticPass(p.clone(),to,state.extended);
   }
   if(item.passage)item.passage(p,u,state.extended?.244:.14);
   else p.lerp(to,smooth(u,.115,.885));
   p.y=straight.y+221*smooth(u,0,.28)*(1-smooth(u,.72,1));
   // The two guides converge at the rack corner. Carry P2 above P1
   // until both have cleared the post and are over separate pockets.
   if(modules.length>1&&c.key.endsWith('2'))p.y+=25*smooth(u,0,.15)*(1-smooth(u,.89,1));
   optics.offset.addScaledVector(straight.sub(p),-1/modules.length);
   node.visible=true;node.position.copy(node.parent.worldToLocal(p));
  }
  // Apply the final carrying pose before the fibre and its contact points.
  if(modules.length||travelling.has('ocp-1'))syncOptics();
  return true;
 }
 return {tick,restore};
}
