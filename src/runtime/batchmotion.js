// A shared clock drives the existing parts and their hardware in parallel.
// Times are offsets within the teardown. Installation runs the same paths
// in reverse, using the actual positions at the start and end of this batch.
function makeBatchMotion(state,parts,solve,pose,desk){
 const {before,install}=state.batchMotion;
 const neutral=s=>({...s,selected:null,solo:false,patch:null,batchMotion:null,
  table:true,exploded:false,busy:false,transition:false,hand:s.table?s.hand:new Set()});
 const seated=neutral(install?state:before),loose=neutral(install?before:state);
 const changes=new Map(),controls=[],spares=[],caps=[],modules=[],tmp=new I(),delta=new I();
 const owner=key=>key.startsWith('lid/')?'cover-1':key.split('/')[0];
 const lane=id=>{
  if(!changes.has(id))changes.set(id,{id,u:0});
  return changes.get(id);
 };
 // A batch can start while the inspection drawing is expanded. Keep
 // those exact visible transforms before either endpoint is solved.
 const expanded=before.exploded?parts.filter(p=>p.node.visible).map(p=>({
  id:p.id,node:p.node,start:p.node.position.clone(),turn:p.node.quaternion.clone(),
  base:p.node.quaternion.clone(),leads:p.leads,leadStart:p.leads?.position.clone()
 })):[];
 const tracks=[];
 for(const part of parts){
  const {id,kind,node}=part;
  if(kind==='blank')continue; // Folded rear plates have their own keyed paths.
  // A cell held above BT1 is neither in the tray nor seated in its socket.
  if(onMat(seated,id)!==onMat(loose,id)||kind==='battery'&&seated.removed.has(id)!==loose.removed.has(id)){
   tracks.push({part,id,kind,node,clock:lane(id),deck:kind==='drive'?joints.get(id+'/face').g:null});
  }
 }
 for(const item of expanded){
  const host=captiveFanIds.includes(item.id)?harness[+item.id.slice(5)-1].device:item.id;
  item.clock=changes.get(host);
 }
 for(const [key,j] of joints){
  const a=seated.flags[key]??0,b=loose.flags[key]??0;
  // The card's screw is reused on the replacement blank. Both endpoints
  // are locked, but the screw still has to clear the bracket in between.
  const plate=blankControls.get(key);
  const swap=plate&&!plate.resident&&key===plate.bolt&&!a&&!b&&
   !!seated.flags[plate.plate]!==!!loose.flags[plate.plate];
  let id=owner(key);
  // A loaded MCIO latch starts and finishes relaxed. Give the strap
  // its own stroke before withdrawing the shell, even in a parallel batch.
  const mcio=isMcioLead(id),strap=mcio&&/\/clip[AB]$/.test(key);
  const near=mcio&&/\/(clipA|lift)$/.test(key);
  const pin=id+(near?'/lift':'/pull');
  const batteryRelease=key===batteryKey+'clip'&&!install&&!a&&changes.has(batteryId)&&!seated.flags[batteryKey+'tilt'];
  const pulse=id===intakeId&&changes.has(id)&&!a&&!b||batteryRelease||strap&&!install&&!seated.flags[pin]&&loose.flags[pin];
  if(a===b&&!swap&&!pulse)continue;
  if(!changes.has(id)&&id.startsWith('gpu-')&&/\/(plug|clip)$/.test(key)){
    const y='wire-'+(+id.slice(4)+20);if(changes.has(y))id=y;
  }
  if(/^sink-[12]\/plug$/.test(key)&&!changes.has(id))id='cooling-'+id.slice(5);
  if(/^daughter-1\/(bolt|lock|prelift)/.test(key))id='support-1';
  const drive=id.startsWith('drive-');
  const [start,end]=/\/blank[AB]?$/.test(key)?(id.startsWith('blank-')?[.14,.96]:[.38,.86]):
    /\/cap[12]$/.test(key)?[.78,.97]:drive&&/\/(bench|face)$/.test(key)?[.44,.73]:
    drive&&/\/(bolt|clip|latch)/.test(key)?[.5,.64]:
    drive&&key.endsWith('/ssd')?[.66,.87]:
    /\/rail$/.test(key)?[.08,.23]:/\/(lift|pull|prelift|slide|plug)/.test(key)?[.04,.18]:[0,.13];
  const steps=id===intakeId?[0,.22]:batteryRelease?[0,.17]:id===batteryId?(a?[.4,.52]:[.1,.73]):key==='lid/slide'?[.145,.26]:plate&&!plate.resident&&plate.bolt===key&&a&&!b?[.87,1]:
   key==='daughter-1/lock'?[.21,.51]:key==='daughter-1/prelift'?[.53,1]:
   id==='support-1'?[0,.2]:mcio&&strap?(near?[.215,.32]:[0,.105]):
   mcio&&key===pin?(near?[.325,.43]:[.11,.215]):[start,end];
  controls.push({j,key,a,b,swap,pulse,clock:lane(id),start:steps[0],end:steps[1]});
 }
 const whole=state.batchKind==='all',waves=[...changes.values()],levels=batchSchedule(waves,whole);
 const {steps,duration}=batchTimeline(waves,levels,whole);
 state.batchMotion.levels=levels;
 const hold=before.table&&!before.selected?0:90;
 let elapsed=-hold,last,current;
 function report(step,progress){
  const bar=document.getElementById('batch-progress');
  if(!bar)return;
  bar.value=progress;
  if(step===current)return;
  current=step;
  const {level,peers,index,count}=step;
  const i=state.batchMotion.phase=install?levels.length-1-level:level;
  document.getElementById("flow-dialog")?.updateFlow?.(i);
  state.batchMotion.activeIds=[...new Set(peers.map(({id})=>
    id==='support-1'?'daughter-1':id.startsWith('cooling-')?captiveFanIds[Number(id.slice(8))-1]:id))];
  document.getElementById('batch-phase').textContent='第 '+(i+1)+' / '+levels.length+' 批';
  const pass=count>1?'（'+(install?count-index:index+1)+'/'+count+'）':'';
  document.getElementById('batch-names').textContent=levels[level].map(n=>stageName(n,install)).join('、')+pass;
 }
 // Capture the two real solved endpoints, including tilted trays, parked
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
  return {t:part.t,c:node.parent.worldToLocal(center.clone()),q:node.quaternion.clone(),
   offset:node.worldToLocal(center),origin:node.position.clone()};
 }
 solve(seated);
 for(const t of tracks){
  t.on=capture(t);
  if(t.kind==='drive'&&loose.flags[t.id+'/ssd'])t.disk=joints.get(t.id+'/ssd')?.g;
  if(t.kind==='sink')t.tail=parts.find(p=>p.id==='wire-'+(36+Number(t.id.slice(5)))).node;
 }
 for(const entry of desk.fast){
  const c=controls.find(c=>c.key===entry.key);
  if(!c)continue;
  spares.push({node:entry.q,c,to:entry.q.position.clone()});
 }
 for(const entry of desk.covers){
  const c=controls.find(c=>c.key===entry.key);
  if(c)caps.push({node:entry.q,c,home:entry.q.position.clone()});
 }
 for(const c of controls)if(/^ocp-1\/optic[12]$/.test(c.key)&&c.b){
  modules.push({c,node:c.j.g,from:c.j.g.getWorldPosition(new I())});
 }
 solve(loose);
 for(const t of tracks){
  t.off=capture(t);
  t.rot=t.node.quaternion.clone();
  if(t.disk)t.diskTo=t.disk.getWorldPosition(new I());
 }
 for(const item of modules)item.to=item.node.getWorldPosition(new I());
 // Restore temporary presentation transforms before a reset or the next
 // native solve. No animated pose is used as a new mechanical datum.
 function restore(){
  for(const h of spares)h.node.position.copy(h.to);
  for(const h of caps)h.node.position.copy(h.home);
  for(const item of expanded)item.node.quaternion.copy(item.base);
  // The expanded view is applied after transfer(). Unwind it first, then
  // restore the native joint pose, before solving the next frame.
  for(const t of tracks)t.node.quaternion.copy(t.rot);
  if(expanded.length)desk.table.position.y=0;
 }
 const smooth=(t,a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
 function transfer(t){
  const {kind,node,part,travel:u,on,off,deck}=t;
  t.rot.copy(node.quaternion);
  if(kind==='backplane'||kind==='bpframe')return; // A rigid carrier until the PCB is free.
  if(kind==='battery'){
   // Start from the actual hand height when returning a carried cell.
   // hold() already supplies this offset at the exact tray endpoint.
   if(part.t>.9&&part.t<1)node.position.y+=(off.origin.y-cellTray[1])*Ze(part.t,.9,1);
   return;
  }
  if(u>=1)return;
  // While the other groups work, the native pose holds the tray at its
  // actual service angle, including partial free-mode starts and returns.
  const board=kind==='daughter',low=lowerLeads.includes(t.id);
  if(u<=0){
   if(!board){node.position.copy(on.origin);node.quaternion.copy(on.q)}
   return;
  }
  const tray=board?aomServicePose(joints.get(daughterKey+'prelift').pose):null;
  const drive=kind==='drive',rear=kind==='psu'||kind==='ocp',slide=rear||drive||kind==='trim'||kind==='cage'||kind==='intake';
  // Pull bays along their rails before turning them. A card first clears
  // its socket vertically. Side travel is deliberately shared across a row.
  const run=smooth(u,low?.42:slide?.35:.295,low?.9:.86),lift=smooth(u,slide||kind==='cover'?.26:.13,slide||kind==='cover'?.51:.405);
  const land=smooth(u,.76,1),turn=smooth(u,low?.42:.4,.78);
  const index=Number(t.id.split('-')[1])-1;
  const height=({cover:394,brace:388,bridge:330,main:252,daughter:298,drive:225,
    fanframe:349,psu:308,dimm:232,sink:332,gpu:300,wire:259}[kind]??275)+(index%4)*12;
  const at=tray?tmp.copy(on.offset).applyQuaternion(tray.q).add(tray.offset):tmp.copy(on.c);
  const initialY=at.y;
  at.lerp(off.c,run);
  // The two free S6 heads clear different obstacles. Their local travel
  // is handled by the braid solver before any sideways desk movement.
  at.y=fs(low?initialY+183*part.wireCarry:fs(initialY,height,lift),off.c.y,land);
  const clear=kind==='trim'?53:kind==='cage'?158:kind==='intake'?71:drive?167:rear?(kind==='psu'?-258:-183):kind==='cover'?-21:kind==='main'?26:0;
  at.z+=clear*smooth(u,kind==='cover'?.145:.055,kind==='cover'?.26:.29)*(1-run);
  const original=delta.copy(node.position);
  // Rotations are around the piece itself, not the origin of the chassis.
  if(deck){
   const offset=deck.getWorldPosition(new I()).sub(node.getWorldPosition(new I()));
   node.position.copy(at).sub(offset);
  }else{
   node.quaternion.copy(tray?.q??on.q).slerp(off.q,turn);
   const pivot=on.offset.clone().lerp(off.offset,kind==='wire'?part.wireBlend:turn);
   node.position.copy(at).sub(pivot.applyQuaternion(node.quaternion));
  }
  if(t.tail)t.tail.position.add(delta.sub(node.position).negate());
  // The SSD travels in its carrier until the carrier is clear, then
  // goes from its released position to its separate numbered footprint.
  if(t.disk&&u>.64){
   const j=joints.get(t.id+'/ssd');
   j.apply();
   const p=t.disk.getWorldPosition(new I()).lerp(t.diskTo,smooth(u,.68,.98));
   t.disk.position.copy(t.disk.parent.worldToLocal(p));
  }
 }
 let opened;
 function tick(){
  const now=performance.now();
  // Integrate changes of speed without seeking or restarting a node.
  if(last!==undefined)elapsed+=(now-last)*playbackRate;
  last=now;
  const time=elapsed;
  if(!duration||time>=duration||matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
  const played=Math.max(0,time),at=install?duration-played:played;
  report(steps.find(s=>install?at<=s.end:at<s.end),played/duration);
  restore();
  for(const a of waves)a.u=Math.max(0,Math.min(1,(at-a.start)/a.span));
  for(const {j,key,a,b,clock,start,end,swap,pulse} of controls){
   const value=pulse&&key===batteryKey+'clip'?smooth(clock.u,0,end)*(1-smooth(clock.u,.37,.47)):
    pulse?fs(a,1,smooth(clock.u,start,end))*(1-smooth(clock.u,end+.052,end+.11)):
    swap?smooth(clock.u,0,.106)*(1-smooth(clock.u,.894,1)):fs(a,b,smooth(clock.u,start,end));
   if(j.t!==value||j.pose!==value){j.t=value;j.apply()}
  }
  for(const row of tracks){
   const {part,clock,on,off}=row;
   const u=row.travel=isMcioLead(row.id)?Math.max(0,(clock.u-.435)/.565):clock.u;
   part.t=fs(on.t,off.t,['backplane','bpframe','battery'].includes(row.kind)?smooth(u,.17,.99):smooth(u,row.kind==='cover'?.26:.14,.56));
   if(row.kind==='wire'){
    const low=lowerLeads.includes(row.id);
    if(low)part.wireCarry=smooth(u,0,.42);
    part.wireBlend=smooth(u,low?.42:.38,.86);
   }
  }
  pose();
  for(const row of tracks){
   transfer(row);
   if(row.kind==='wire'){delete row.part.wireBlend;delete row.part.wireCarry}
  }
  // Parts being serviced travel directly from the exploded position.
  // Other components settle together during the camera pullback.
  if(expanded.length){
   opened??=Math.min(time+hold,140);
   const merge=smooth(time+hold,opened,555);
   desk.table.position.y=-170*(1-merge);
   for(const item of expanded){
    const {node,start,turn,clock,base,leads,leadStart}=item;
    const blend=clock&&((install?levels.length-1-clock.level:clock.level)===0)?smooth(install?1-clock.u:clock.u,.005,.68):merge;
    base.copy(node.quaternion);
    if(blend<1){
     node.position.lerp(start,1-blend);node.quaternion.slerp(turn,1-blend);
     if(leads)leads.position.lerp(leadStart,1-blend);
    }
   }
  }
  // The stationary tray copy takes over exactly when the moving screw
  // leaves its bore. A carrier may itself already be above the workbench.
  for(const {node,c,to} of spares){
   const screw=c.j.g;
   node.visible=!screw.visible;
   if(!node.visible)continue;
   const end=c.end,open=c.swap?smooth(c.clock.u,.106,.38)*(1-smooth(c.clock.u,.62,.894)):
    c.b?smooth(c.clock.u,end,Math.min(1,end+.53)):1-smooth(c.clock.u,.32,c.start);
   if(open>=1)continue;
   const src=node.parent.worldToLocal(screw.getWorldPosition(tmp));
   node.position.copy(src).lerp(to,open);
   node.position.y+=Math.max(65,343-src.y)*4*open*(1-open);
  }
  // Caps start in the numbered organizer. Travel above the bridge before
  // entering the last 22 mm of the GPU-mounted joint, with one copy visible.
  for(const {node,c,home} of caps){
   const cap=c.j.g;
   node.visible=!cap.visible;
   if(!node.visible)continue;
   const lift=smooth(c.clock.u,.28,c.start);
   if(lift===0)continue;
   const dest=node.parent.worldToLocal(cap.getWorldPosition(tmp));
   node.position.copy(home).lerp(dest,lift);
   node.position.y+=185*4*lift*(1-lift);
  }
  for(const {c,node,from,to} of modules){
   const u=smooth(c.clock.u,.015,.94),p=tmp.copy(from).lerp(to,smooth(u,.26,.92));
   p.z-=105*smooth(u,0,.25)*(1-smooth(u,.26,.92));p.y+=218*Math.sin(Math.PI*u);
   node.visible=true;node.position.copy(node.parent.worldToLocal(p));
  }
  return true;
 }
 return {tick,restore};
}
