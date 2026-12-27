// Use the actual procedure steps, not duplicate joints. A code is the flag
// for a specific socket. A branch harness therefore has three distinct codes.
const cableByPart=new Map(), cableByCode=new Map(), cableBySurface=new Map();
function addCableEnd(id,name,flag,catchKey,link){
 const p=procedures.get(id),change=(key,value)=>p.ops.find(op=>op.flags?.[key]===value);
 const pull=change(flag,1),insert=change(flag,0);
 const release=catchKey&&change(catchKey,1),tighten=catchKey&&change(catchKey,0);
 const lock=tighten&&tighten!==pull?tighten:null;
 const end={id,name,flag,catchKey,pull,insert,release,lock,link};
 if(!cableByPart.has(id))cableByPart.set(id,[]);
 cableByPart.get(id).push(end);
 cableByCode.set(flag,end);
 for(const step of [pull,insert,release,lock])if(step)cableBySurface.set(step.key,end);
 cableBySurface.set(flag,end);
 if(lock)cableByCode.set(catchKey,end);
}
for(const h of activeHarness){
 const {id,from,to,device}=h;
 if(captiveFanIds.includes(id)){
  addCableEnd(id,from,device+'/plug');
  cableBySurface.set(id+'/a',cableByCode.get(device+'/plug'));
 }else if(h.type==='array'){
  addCableEnd(id,from,id+'/lift',id+'/clipA');
  addCableEnd(id,h.branch?'SAS 扩展器上行 A':to,id+'/pull',id+'/clipB');
  if(h.branch)addCableEnd(id,'SAS 扩展器上行 B',id+'/liftB',id+'/clipC');
 }else if(yLeads.includes(id)){
  const [a,b]=from.split(' / ');
  addCableEnd(id,a,id+'/lift',id+'/clipA');
  addCableEnd(id,'GPU_PWR'+b,id+'/liftB',id+'/clipB');
  addCableEnd(id,to,device+'/plug',device+'/clip');
  cableBySurface.set(id+'/b',cableByCode.get(device+'/plug'));
 }else{
  const slim=h.type==='storage',clip=slim||h.type==='standby'||bpFeeds.includes(h)||isMcioLead(id);
  addCableEnd(id,from,id+(slim?'/liftA':'/lift'),clip?id+'/clipA':null);
  addCableEnd(id,to,id+(slim?'/liftB':'/pull'),clip?id+'/clipB':fanLoomIds.includes(id)?id+'/lock/b':null);
 }
}
for(const d of rackLinks)if(d.type!=='ac'){
 addCableEnd(d.owner,d.name,d.nearKey,d.nearKey.replace('/plug','/tab'),d);
}
for(const key of ['com','vga'])addCableEnd('riser-1',key.toUpperCase()+' 短线','riser-1/'+key);
addCableEnd(inletId,'主板端 · JIPMB1',inletKey);

// Each SFP occupies one cage. Its bail travels with the module, so a
// detached bail can move while the OCP card itself is still on the mat.
const sfpUnits=[1,2].map(n=>{
 const id='ocp-1',optic=id+'/optic'+n,bail=id+'/bail'+n,plug=id+'/plug'+n;
 const step=(key,value)=>procedures.get(id).ops.find(a=>a.flags[key]===value);
 return {id,n,optic,bail,plug,open:step(bail,1),close:step(bail,0),pull:step(optic,1),insert:step(optic,0)};
});
function sfpUnit(code){return sfpUnits.find(e=>e.optic===code||e.bail===code)}
function looseFiberPort(s){
 if(s.selected==='ocp-1'&&s.step===null)
  return sfpUnits.find(e=>e.plug===s.cableEnd&&s.flags[e.optic]&&s.flags[e.plug]);
}
function sfpOperation(s,e){
 const off=s.flags[e.optic],open=s.flags[e.bail],handle=s.cableEnd===e.bail;
 const turn=handle||(off?open:!open);
 const a=turn?(open?e.close:e.open):(off?e.insert:e.pull);
 const text=off&&a===e.open?'托稳模块外壳，翻开金属拉环，避开镀金触点。':
  !off&&a===e.close?'托住笼中的光模块，合上拉环，确认锁舌扣入卡槽。':a.text;
 const button=a===e.insert&&!s.flags[e.plug]?'带光纤插入 P'+e.n+' 光模块':a.button;
 return {...a,text,button,sfpDirect:e.n,sfpLoose:!!(off&&turn),cableDirect:true};
}
function sfpBlock(s,a){
 const {id,n,plug}=sfpUnits[a.sfpDirect-1];
 if(a.remove&&!s.flags[plug])return '请先拔下 P'+n+' 双工 LC 光纤。';
 if(a.sfpLoose)return;
 if(!onMat(s,id)&&!rearSecured(s,id))return '请先将 OCP 网卡平放到桌面或锁紧手拧螺钉。';
}
// Run the same strokes as a hand operation, on a copy of this port only.
// Refuse the whole shortcut if a later stroke would be blocked.
function sfpPlan(s,e,target){
 const module=target===e.optic,install=!!s.flags[target],off=!!s.flags[e.optic];
 const next={...s,fastKey:null,patch:null,benchChoice:null},log=new Map();
 function stroke(code){
  const patch=s.rack&&code===e.plug;
  next.cableEnd=patch?null:code;
  next.patch=patch?'lc'+e.n+'/near':null;
  const op=currentOp(next);
  if(!op||ov(next))return false;
  applyBatchAction(next,op,log);
  freeRackAdvance(s,next,e.id);
  return true;
 }
 // An LC plugs into the transceiver even when it is outside the cage.
 // Close its bail before reconnecting. Never unplug an LC to remove an optic.
 if(!module&&install&&s.flags[e.bail]&&!stroke(e.bail))return;
 if(!stroke(target))return;
 // The first stroke may only have released the LC tab or turned the bail.
 if(!!next.flags[target]===install&&!stroke(target))return;
 if(!!next.flags[target]===install)return;
 const finish={stepOnly:true};
 if(module)finish.module=e;
 else if(s.rack&&install&&!off)finish.afterParking=()=>cablePick(e.plug);
 else finish.socket=off||s.rack?e.optic:e.plug;
 return {next,log,install,finish};
}
// Only a complete strip requests the two optics and the LC pairs as
// additional targets. The carrier itself needs just its screw and guides.
function resolveOcp(q,install,log,splitPorts){
 const id='ocp-1',pr=procedures.get(id),out=q.removed.has(id);
 const body=pr.ops.filter(a=>!rearStroke(a)&&a.remove!==install);
 const ports=pr.ops.filter(a=>rearStroke(a)&&a.remove!==install);
 function connectors(){
  for(const a of ports){
   const unit=sfpUnits[Number(a.key.at(-1))-1];
   if(!install&&(a.key.includes('/tab')&&q.flags[unit.plug]||a.key===unit.bail&&q.flags[unit.optic]))continue;
   if(Object.entries(a.flags).some(([k,v])=>(q.flags[k]||0)!==v))applyBatchAction(q,a,log);
  }
 }
 if(splitPorts&&!install)connectors();
 for(const a of body){
  if(!a.move&&Object.keys(a.flags).length){
   if(Object.entries(a.flags).every(([k,v])=>(q.flags[k]||0)===v))continue;
  }else if(out!==install)continue;
  applyBatchAction(q,a,log);
 }
 if(splitPorts&&install)connectors();
 q.cursor={...q.cursor,[id]:install?rearProgress(q,id,q.flags,true):pr.split};
}
function sfpChoice(s,a,flags){
 const {id,optic,bail,plug,n,insert}=sfpUnits[a.sfpDirect-1];
 if(a.sfpLoose&&s.autoParts?.has(id)){
  // A mat-side bail is independent of the group borrowing the OCP
  // card. Preserve only this module when the card returns.
  const openPorts=new Map(s.openPorts),prior=openPorts.get(plug);
  // After a manual bail stroke, resume refitting this module. A prior
  // removal cursor would otherwise direct the next tap to the other LC.
  openPorts.delete(plug);
  openPorts.set(plug,{...prior,index:insert.index,module:{off:true,open:!!flags[bail]}});
  return {cableEnd:optic,openPorts};
 }
 if(!a.remove&&!flags[optic]&&!flags[plug])return {cableEnd:null,benchChoice:onMat(s,id)?id:null};
 if(!a.remove&&!flags[optic])return s.rack?{cableEnd:null,patch:'lc'+n+'/near'}:{cableEnd:plug};
 return {cableEnd:optic};
}

// The five patch leads and two D-sub jumpers are separate pick targets.
// Their terminal operations share the actual port's joint and cursor.
const deskCords=new Map();
for(const end of cableByCode.values()){
 if(!end.link&&!/^riser-1\/(com|vga)$/.test(end.flag))continue;
 const port=end.link,code=port?.id??end.flag.split('/')[1];
 const type=port?{lan:'RJ45 网线',ib:'OSFP 直连线',lc:'双工 LC 光纤'}[port.type]:'';
 const lead={id:'lead-'+code,name:port?port.name+' · '+type:end.name,host:end.id,
  socket:port?.port??'后置 I/O 转接板 · '+code.toUpperCase(),flag:end.flag,end};
 end.lead=lead;
 deskCords.set(lead.id,lead);
}
function activeCord(s){
 const cord=deskCords.get(s.leadFocus);
 return s.step===null&&!s.solo&&!s.rack&&!s.exploded&&cord&&s.selected===cord.host&&s.cableEnd===cord.flag?cord:null;
}
// Resolve the actual, front-facing mouth of an empty socket. Rays that
// hit a latch, another cable or a nearer housing must stay with that part.
const rearOutlets=[...deskCords.values()].filter(c=>c.end.link);
function openOutlet(s,pick){
 const rack=s.rack&&!s.extended&&!s.railStage&&!s.solo&&!s.exploded&&!s.fastRails&&!s.railLab;
 if(s.step!==null||s.busy||(!rack&&!looseCordVisible(s)))return;
 const ray=pick.hitRay(),hit=pick.surfaceKey();
 // A dust cap has a real pick surface even in a top-down view of a
 // loose transceiver. The projected opening still needs a front ray.
 const direct=rearOutlets.find(c=>c.end.insert.key===hit);
 if(direct&&s.flags[direct.flag]&&!outletBlock(s,direct.end.link))return direct;
 if(ray.direction.z<=.12)return;
 for(const c of rearOutlets){
  if(!s.flags[c.flag]||outletBlock(s,c.end.link))continue;
  const {type}=c.end.link;
  const key=c.end.insert.key;
  const mark=targets.get(key),center=mark.g.localToWorld(mark.point.clone());
  const t=(center.z-ray.origin.z)/ray.direction.z;
  if(t<0||t>pick.hitDistance()+.6)continue;
  const dx=Math.abs(ray.origin.x+ray.direction.x*t-center.x);
  const dy=Math.abs(ray.origin.y+ray.direction.y*t-center.y);
  if(type==='ib'?dx<6.1&&dy<11.71:type==='lan'?dx<5.72&&dy<6.12:dx<5.73&&dy<2.79)return c;
 }
}
// A fixed socket may be on a moving support. Transform the ray into
// the support's own frame, preserving the depth of the first solid hit.
const faceRay=new ae(),localRay=new I(),faceDirection=new I();
function fixedHarnessEnd(d,p,hit,parts,near){
  if(d.step!==null||d.busy||d.exploded||d.solo||d.railLab||d.fastRails||d.patch)return;
  const ray=p.hitRay(),key=p.surfaceKey();
  let best=p.hitDistance()+.12,found;
  for(const [name,{owner,local,width,height,depth}] of harnessSockets){
    const end=cableBySurface.get(name);
    if(!end||!d.flags[end.flag]||!owner.visible||owner.userData.parked)continue;
    // The loose plug and the fixed shroud can share a surface key.
    // Only a shroud belonging to the support is a socket hit.
    if(name===key&&(!hit||owner===parts.get(hit)))return end;
    faceRay.copy(owner.matrixWorld).invert().premultiply(local);
    localRay.copy(ray.origin).applyMatrix4(faceRay);
    faceDirection.copy(ray.direction).transformDirection(faceRay);
    if(faceDirection.z>-.12)continue;
    const dist=(depth-localRay.z)/faceDirection.z;
    if(dist<near||dist>best)continue;
    localRay.addScaledVector(faceDirection,dist);
    if(Math.abs(localRay.x)>width/2||Math.abs(localRay.y)>height/2)continue;
    found=end;best=dist;
  }
  return found;
}
function lineSurface(key){
 return key.startsWith('lead/')?cableByCode.get(key.slice(5))?.lead:cableBySurface.get(key)?.lead;
}
function cordPanel(s,cord){
 const op=currentOp(s),f=s.flags,loose=f[cord.flag],held=f[cord.end.catchKey];
 const title=loose?'已拔下':held?'已解锁':'已连接';
 const host=Dn(cord.host);
 return '<div class="panel-head"><button id="back">'+Te('back')+'部件清单</button>'+
  '<span class="status '+(loose?'out':'')+'">'+title+'</span></div>'+
  '<div class="panel-scroll"><div class="detail-heading"><div><h2>'+cord.name+'</h2>'+
  '<span class="spec">'+cord.socket+'</span></div></div>'+
  '<section class="detail-batch"><div class="batch-range"><strong>线缆端点</strong>'+dagButton()+'</div></section>'+
  '<section class="live-op"><h3>'+op.label+'</h3><p>'+operationText(op,s)+'</p></section>'+
  (cord.host==='ocp-1'?choicePanel(s):
   '<section class="selection cable-controls"><h3>接口所在部件</h3><div class="patch-ends">'+
   '<button data-cable-end=""><small>查看部件</small><b>'+host+'</b></button></div></section>')+'</div>'+bh(s);
}

// A single-end operation can leave a combination outside the original linear
// procedure (e.g. only the first of two connectors unplugged). Match the next
// real step against the live sockets before handing control back to that path.
function cableReturnIndex(ends,flags){
 const todo=[];
 for(const e of ends){
  if(flags[e.flag])todo.push(e.insert.index);
  if(e.lock&&flags[e.catchKey])todo.push(e.lock.index);
 }
 return todo.length?Math.min(...todo):0;
}
// A different outlet may have been seated by hand before a sequential
// insertion. Advance the stored cursor as well as the displayed action.
function fittedPortStep(ends,op,flags){
 return op?.flags&&ends.some(e=>e.insert===op||e.lock===op)&&Object.keys(op.flags).every(k=>!flags[k]);
}
// Resume removal at an actual seated socket, in the procedure's order.
// The first socket in the panel need not be the first one unplugged.
function cableRemovalIndex(id,f){
 const ends=cableByPart.get(id),seated=ends.filter(e=>!f[e.flag]).sort((a,b)=>a.pull.index-b.pull.index);
 const held=seated.find(e=>e.release&&f[e.catchKey]);
 if(held)return held.pull.index;
 if(seated.length===ends.length)return 0;
 // Zero means fully connected. If the first step is still pending, the
 // carry step dispatches it through cableOperation before moving anything.
 const first=seated[0],{split}=procedures.get(id);
 return (first?.release??first?.pull)?.index||split-1||split;
}
// An unfinished refit may be waiting for a missing socket or an
// inaccessible layer. Only the whole-lead action may reverse. A chosen
// plug keeps its own direction and the removal still checks every step.
function allowLeadRemoval(s){
 const id=s.selected;
 if(s.cableEnd||s.busy||s.removed.has(id)||!s.removed.has('cover-1'))return false;
 if(!lowerLeads.includes(id)&&!yLeads.includes(id)&&!upperLeads.includes(id)&&!bpEnds.has(id)&&!raidLeads.includes(id)&&!sataLeads.includes(id))return false;
 const op=currentOp(s);
 return !!op&&!op.remove&&!op.move&&cableByPart.get(id).some(e=>e.insert.key===op.key&&s.flags[e.flag])&&!!ov(s);
}
// Finger pressure ends when leaving a part or its working view. A screw
// retainer, optic bail or already withdrawn plug keeps its physical state.
function releaseGrip(prev,next){
 const id=prev.selected;
 if(!id)return;
 const lesson=next.step!==null;
 if(lesson&&(prev.step!==next.step||prev.lesson!==next.lesson||prev.phase!==next.phase))return;
 const same=prev.step===next.step&&next.selected===id&&prev.rack===next.rack&&!next.solo&&!next.exploded&&!next.patch;
 // An unselected patch lead also has a momentary latch. Taking a
 // fastener with that hand releases it even if both port IDs are null.
 if(same&&prev.cableEnd===next.cableEnd&&!next.fastKey)return;
 const shared=id.startsWith('gpu-')?cableByCode.get(id+'/plug'):null;
 for(const e of shared?[shared]:cableByPart.get(id)||[]){
  if(!e.release||e.lock||!prev.flags[e.catchKey]||!next.flags[e.catchKey])continue;
  if(same&&next.cableEnd===e.flag)continue;
  // A mis-pick during training also lets go. Return to the immediately
  // preceding release step, without replaying the other end or its cable.
  if(lesson){
   if(An[next.step]?.key!==e.pull.key||An[next.step-1]?.key!==e.catchKey)continue;
   next.step--;
  }
  next.flags={...next.flags,[e.catchKey]:0};
  if(e.id.startsWith('wire-')){
   // A Y lead can still be waiting on a motherboard branch when the
   // shared card latch is released. Clear the card independently.
   const host=e.catchKey.split('/')[0];
   if(host.startsWith('gpu-')&&next.cursor[host]===1)next.cursor={...next.cursor,[host]:0};
   if((next.cursor[e.id]||0)<=procedures.get(e.id).split)
    next.cursor={...next.cursor,[e.id]:cableRemovalIndex(e.id,next.flags)};
  }else if(rearHost(id)&&!next.removed.has(id))next.cursor={...next.cursor,[id]:rearProgress(next,id,next.flags)};
 }
 if(same||lesson)return;
 // Only these releases require continued pressure. The drive handle
 // springs open and a partly withdrawn PSU has already cleared its catch.
 const stem=id==='cover-1'?'lid':id;
 const clips=id===batteryId?['clip']:id.startsWith('intake-')?['left','right']:
  /^(lid|fan-\d+|psu-\d+|drive-\d+)$/.test(stem)?['release','release2']:[];
 const held=clips.map(name=>stem+'/'+name).filter(k=>prev.flags[k]&&next.flags[k]);
 if(!held.length)return;
 next.flags={...next.flags};
 for(const key of held)next.flags[key]=0;
 if(id.startsWith('drive-')||id.startsWith('psu-')&&next.flags[id+'/engage'])return;
 const press=procedures.get(id).ops.find(op=>op.flags[held[0]]===1);
 next.cursor={...next.cursor,[id]:press.index};
}
// Independent rack and practice sessions also retain a copy of the bench.
// Do not restore a held spring when returning to that saved session.
function parkedSession(s){
 const next={...s,selected:null};
 releaseGrip(s,next);
 return {...next,selected:s.selected};
}
// The tray's underside sockets are reachable while it is supported.
// Upper PCIe and STBY PWR sockets need the tray seated and locked.
function retainedDaughterLead(id,flags,removed){
 if(!flags[id+'/pull']||flags[id+'/lift'])return false;
 return upperLeads.includes(id)?!daughterAnchored({flags,removed}):lowerLeads.includes(id)&&removed.has('daughter-1');
}
function cableProgress(s,op,cursor,flags,removed){
 const id=op.part,wire=id?.startsWith('wire-');
 if(id===inletId){
  if(!flags[inletKey])cursor[id]=0;
  return;
 }
 if(s.step===null&&!op.remove&&!op.move&&op.key===id+'/a'&&retainedDaughterLead(id,flags,removed)){
  cursor[id]=cableRemovalIndex(id,flags);return;
 }
 // Once clamped to a parked carrier the extension is in exactly the
 // same state as when the carrier first came out. Its board plug is
 // the carrier's separate reconnect step, unavailable on the mat.
 if(fanLoomIds.includes(id)&&!op.remove&&op.key===id+'/lock/b'&&removed.has(fanFrameId)&&flags[id+'/lift']){
  cursor[id]=1;return;
 }
 if(s.step===null&&rearHost(id)&&op.index!=null&&!op.cableDirect){
  cursor[id]=nextRearStep(procedures.get(id),flags,cursor[id]);
  return;
 }
 const unplug=wire&&s.step===null&&op.remove&&!op.move&&op.index!=null;
 if(!op.cableDirect&&!unplug){
  // Returning to the standard procedure after servicing the opposite end
  // can finish the physical installation before its last numbered step.
  if(s.step!==null||op.remove||op.move||!wire||op.index==null)return;
  const ends=cableByPart.get(id),p=procedures.get(id);
  if(cursor[id]>p.split&&fittedPortStep(ends,p.ops[cursor[id]],flags))
   cursor[id]=cableReturnIndex(ends,flags);
  else if(!ends.some(e=>flags[e.flag]||flags[e.catchKey])&&
     p.ops.slice(op.index+1).some(a=>Object.keys(a.flags).length))cursor[id]=0;
  return;
 }
 const ends=cableByPart.get(id),p=procedures.get(id);
 // A finger-operated latch returns when the user changes plugs. The
 // screwed fan retainer stays open until explicitly tightened.
 for(const e of ends)if(e.release&&!e.lock&&op.key!==e.release.key&&flags[e.catchKey])flags[e.catchKey]=0;
 if(wire){
  if(removed.has(id)){cursor[id]=p.split;return}
  // Trying a latch on a seated end is reversible. Keep the outstanding
  // refit step until that plug actually leaves its socket.
  if(s.cursor[id]>p.split&&op.cableDirect&&
     ends.some(e=>e.catchKey===op.key&&!e.lock&&flags[e.catchKey])){
   cursor[id]=s.cursor[id];return;
  }
  // A bracket or tray swap borrows one socket. Keep the next sleeve
  // action aimed at that socket when the motherboard end stayed put.
  const rearOnly=(op.bpEndOnly&&flags[bpEnds.get(id).flag]||
   op.portOnly&&cardLeads.includes(id)&&flags[id+'/pull'])&&!flags[id+'/lift'];
  cursor[id]=op.remove&&!rearOnly?cableRemovalIndex(id,flags):cableReturnIndex(ends,flags);
  if(yLeads.includes(id)&&!op.remove&&op.key.endsWith('/plug')&&!flags[op.key])
   cursor[harness[+id.slice(5)-1].device]=0;
 }else{
  // A direct terminal action cannot turn a partly completed refit
  // back into a removal. A short jumper may be the sole loose plug.
  const jumper=id==='riser-1'&&!op.remove&&/\/(com|vga)$/.test(op.key)&&ends.find(e=>!e.link&&flags[e.flag]);
  // Folding a loose bail cannot advance a card fastener or guide.
  if(id==='ocp-1'&&(!rearSecured(s,id)||s.removed.has(id)))cursor[id]=s.cursor[id];
  else cursor[id]=jumper?jumper.insert.index:rearProgress(s,id,flags,s.cursor[id]>=p.split||!!op.sfpDirect&&!op.remove);
 }
}
// Batch resolution may start with a non-standard subset already unplugged.
// Complete all physical joints before moving the loom. On return, connect only
// loose heads in the procedure's installation order and refit the retainer.
function cableBatchOp(s,op,install){
 const id=op?.part;
 if(!id?.startsWith('wire-')||s.removed.has(id))return op;
 const ends=cableByPart.get(id),p=procedures.get(id),f=s.flags;
 if(!install){
  const missing=ends.filter(e=>!f[e.flag]).sort((a,b)=>a.pull.index-b.pull.index)[0];
  if(!missing)return p.ops[p.split-1];
  return missing.release&&!f[missing.catchKey]?missing.release:missing.pull;
 }
 const next=cableReturnIndex(ends,f),pressed=ends.find(e=>e.release&&!e.lock&&f[e.catchKey]);
 if(pressed)return {...pressed.release,remove:false,flags:{[pressed.catchKey]:0},nextIndex:next};
 if(!next)return p.ops.at(-1);
 const reconnect=p.ops[next],remaining=cableReturnIndex(ends,{...f,...reconnect.flags});
 return remaining?{...reconnect,nextIndex:remaining}:reconnect;
}
function cableOperation(s){
 const id=s.selected,ends=cableByPart.get(id);
 if(!ends||s.step!==null||s.solo||s.patch)return;
 const p=procedures.get(id),f=s.flags,i=s.cursor[id]||0;
 const module=id==='ocp-1'&&sfpUnit(s.cableEnd);
 if(module)return sfpOperation(s,module);
 const stow=parkJob(s.cableEnd);
 if(stow?.id===id&&!s.removed.has(id))return (f[stow.flag]?stow.back:stow.out)[0];
 if(id===inletId&&s.cableEnd===inletRouteKey&&f[inletKey])return p.ops[f[inletRouteKey]?2:1];
 if(s.removed.has(id)&&id!=='ocp-1')return;
 const e=cableByCode.get(s.cableEnd);
 if(e&&e.id===id){
  if(id===inletId&&f[inletRouteKey])return p.ops[p.split];
  let a;
  if(e.lock&&s.cableEnd===e.catchKey)a=f[e.catchKey]?e.lock:e.release;
  else if(f[e.flag])a=e.insert;
  else if(e.release&&!f[e.catchKey])a=e.release;
  else if(e.lock&&i===e.lock.index)a=e.lock;
  else a=e.pull;
  return {...a,cableDirect:true};
 }
 if(!id.startsWith('wire-'))return;
 // A bracket exchange borrows only the backplane plugs. While the
 // bracket cannot take insertion force, the sleeve can release the
 // board end. A manual refit keeps its outstanding insertion instead.
 if(!s.cableEnd&&i>p.split&&bpEnds.has(id)&&s.autoParts?.has(id+'/pull')&&
    f[id+'/pull']&&!f[id+'/lift']&&(s.removed.has(frontFrameId)||frontFrameLoose(s)))
  return {...cableBatchOp(s,p.ops[0],false),cableDirect:true};
 // With the fan tray still seated only the SATA motherboard latch
 // is accessible. Leave any explicit rear plug selection alone.
 if(!s.cableEnd&&!i&&id==='wire-41'&&!onMat(s,fanFrameId))
  return {...ends[0].release,cableDirect:true};
 // After the tray is brought back and supported, the retained braid
 // needs only its tray end. Selecting a particular plug still wins.
 if(!s.planningRemoval&&!s.cableEnd&&lowerLeads.includes(id)&&s.cursor['daughter-1']===9&&
    f[id+'/pull']&&!f[id+'/lift']&&!f[id+'/clipA'])
  return {...ends.find(e=>e.flag===id+'/pull').insert,cableDirect:true};
 // A loose bracket cannot take insertion force. The motherboard
 // or a secured S8 card can still receive its own plug.
 if(!s.cableEnd&&i>p.split&&f[id+'/lift']&&f[id+'/pull']){
  const host=raidLeads.includes(id)&&(!withRaid||!s.removed.has(raidId)&&!s.cursor[raidId]);
  if(bpEnds.has(id)&&(s.removed.has(frontFrameId)||frontFrameLoose(s)||reserveFeedPath(s,id))||host&&frontFrameLoose(s))
   return {...ends.find(e=>e.flag===id+'/lift').insert,cableDirect:true};
 }
 // A cleared fan bay exposes JP1 even while SlimSAS covers JF1.
 if(!s.cableEnd&&!i&&!withRaid&&id===panelLead.id&&onMat(s,fanFrameId)&&!onMat(s,'wire-41'))
  return {...ends[1].pull,cableDirect:true};
 // If SlimSAS still crosses JF1, JP1 is the only accessible loose
 // head. Picking its jacket should allow that one connection back.
 if(!s.planningRemoval&&!s.cableEnd&&!withRaid&&id===panelLead.id&&f[id+'/pull']&&!f[id+'/lift']&&!onMat(s,'wire-41'))
  return {...ends.find(e=>e.flag===id+'/pull').insert,cableDirect:true};
 // A nonstandard unplug can leave the cursor on the carry step
 // even though one or more other ends are still seated.
 const step=p.ops[i];
 if(step?.remove){
  const next=step.move&&!ends.every(e=>f[e.flag])?{...cableBatchOp(s,step,false),cableDirect:true}:step;
  if(i&&!s.planningRemoval&&!s.cableEnd&&ends.length>1){
   const loose=ends.filter(e=>f[e.flag]);
   if(loose.length&&loose.length<ends.length&&ov({...s,busy:true,playing:next})){
    // Keep the normal removal when reachable. With one blocked head,
    // offer a return only if each loose head can go back independently.
    // Pin the stroke so ov cannot reselect the sleeve.
    const clear=e=>!ov({...s,busy:true,playing:{...e.insert,cableDirect:true},cableEnd:e.flag});
    if(loose.every(clear))return {...p.ops[cableReturnIndex(loose,f)],cableDirect:true};
   }
  }
  if(next!==step)return next;
 }
 if(i>p.split&&fittedPortStep(ends,p.ops[i],f))
  return {...p.ops[cableReturnIndex(ends,f)],cableDirect:true};
}
function cableBlock(s,id){
 if(id==='daughter-1'&&s.removed.has(id)&&
    (s.flags['riser-1/com']||s.flags['riser-1/vga']))
  return '请先接回后置 I/O 转接板的 COM 和 VGA 短线，避免上方组件挡住插头。';
 const a=currentOp(s);
 if(a?.sfpDirect)return sfpBlock(s,a);
 if(!a?.cableDirect)return;
 const f=s.flags,i=s.cursor[id]||0,e=cableByCode.get(s.cableEnd);
 if(!e)return;
 if(e.lock&&s.cableEnd===e.catchKey&&f[e.flag])return '先把盲插座推回导槽，托稳座体后再固定压片。';
 if(id.startsWith('wire-')||e.flag===inletKey)return;
 if(e.link&&s.rack)return '请在机柜线缆中选择服务器端或对端。';
 if(id==='riser-1'&&!e.link){
  if(i>6&&i<18)return '请先装回并压紧后置 I/O 转接板。';
 }else if(e.link)return outletBlock(s,e.link);
}
function cablePick(code,fromScene=false){
 if(re.busy||re.railLab||re.solo||re.exploded||re.step!==null)return false;
 const parked=parkJob(code);
 if(parked){
  rn({selected:parked.id,cableEnd:code,fastKey:null,patch:null,table:false},true);
  if(re.blocked)we.notify(re.blocked);
  return true;
 }
 if(code===inletRouteKey&&re.flags[inletKey]){
  rn({selected:inletId,cableEnd:code,fastKey:null,patch:null,table:false},true);
  if(re.blocked)we.notify(re.blocked);
  return true;
 }
 const module=sfpUnit(code),e=cableByCode.get(code),id=module?.id??e?.id??re.selected;
 if(!id||!cableByPart.has(id)||code&&!e&&!module)return false;
 if(!code&&id==='ocp-1'){
  we.notify('');
  rn({selected:id,cableEnd:null,leadFocus:null,patch:null,fastKey:null,benchChoice:onMat(re,id)?id:null,benchMember:null},true);
  return true;
 }
 if(re.rack&&e?.link){Ah.patch(e.link.id+'/near');return true}
 // A loose lead cannot be reinserted into a missing module. Keep the
 // working port and its close-up when a neighbouring plug is blocked.
 const wait=fromScene&&e?.link&&re.flags[e.flag]&&outletBlock(re,e.link);
 const target=sfpUnits.find(port=>port.plug===code);
 const current=sfpUnit(re.cableEnd)??sfpUnits.find(port=>port.plug===re.cableEnd);
 // With no other active port to protect, show the loose LC's menu.
 // It can close the matching bail and connect the fibre off the card.
 if(wait&&(!target||current&&!re.blocked)){we.notify(wait,true);return true}
 we.notify('');
 rn({selected:id,cableEnd:code||null,leadFocus:fromScene&&e?.lead?.id||null,fastKey:null,patch:null,table:false,solo:false},true);
 // A blocked connector keeps the reason beside its available actions.
 // Do not cover the cable with a second copy of the same message.
 if(re.blocked&&workMenu.hidden)we.notify(re.blocked);
 return true;
}
function cableHit(s,key,hit){
 if(s.step!==null||s.railLab||s.busy||s.solo||s.exploded||s.patch||!key)return false;
 // With the board out, its loose plug, jacket and D-sub are a single part.
 if(jumperIds.includes(hit)&&s.removed.has('riser-1'))return false;
 if(key.startsWith('lead/')){
  const lead=lineSurface(key);
  if(!lead||s.rack)return false;
  if(s.removed.has(lead.host)&&lead.host!=='ocp-1'){we.notify('请先装回'+Dn(lead.host)+'，再接回'+lead.name+'。',true);return true}
  // The jacket is selectable but never acts as the release tab.
  return activeCord(s)===lead||cablePick(lead.flag,true);
 }
 const e=cableBySurface.get(key);
 if(!e)return false;
 if(s.removed.has(e.id)&&e.id!=='ocp-1'){
  // A free VGA or COM plug belongs to the same independent lead as
  // its jacket. Neither can seat the missing I/O board by itself.
  if(!e.lead)return false;
  we.notify('请先装回'+Dn(e.id)+'，再接回'+e.lead.name+'。',true);return true;
 }
 // Leave a matching live hotspot to the normal hit test. In particular, a
 // GPU's plug can be advanced from the GPU or from its numbered Y lead.
 const a=currentOp(s);
 // A parked external plug is a selectable object, just like its jacket.
 // The reciprocal stroke belongs to its empty socket or the named button.
 if(e.link&&!s.rack&&s.flags[e.flag]&&key===e.flag)
  return activeCord(s)===e.lead||cablePick(e.flag,true);
 // The loose shell is the handle for both laying out and gathering
 // this lead. Picking it again must not switch to the motherboard jack.
 if(a?.key===inletRouteKey&&key===inletKey&&!s.blocked)return false;
 if(s.blocked&&e.flag===upperFeedPort&&s.selected===e.id&&reserveFeedPath(s,e.id))
  return cablePick(e.flag,true);
 // A loose blind socket and its keeper screw share an endpoint. If
 // tightening was refused, a tap on the housing must select insertion.
 if(s.blocked&&e.lock&&s.cableEnd===e.catchKey&&key!==e.catchKey&&s.flags[e.flag])
  return cablePick(e.flag,true);
 if(a?.key===key||a&&cableBySurface.get(a.key)===e||fanSeatSurface(s.selected,a?.key,hit,key)||a?.park&&a.part===e.id)return false;
 if(withRaid&&raidLeads.includes(e.id)&&e.flag===e.id+'/lift'&&s.flags[e.flag]&&s.removed.has(raidId))
  return cablePick(e.id+'/park');
 if(key.startsWith('wire-')&&hit?.startsWith('wire-')&&hit!==e.id)return false;
 return cablePick(e.lock&&key===e.catchKey?key:e.flag,true);
}
function cablePanel(s,id){
 if(s.solo||s.railLab||s.exploded||s.step!==null||s.patch)return '';
 const ends=cableByPart.get(id)||[],wire=id.startsWith('wire-'),f=s.flags;
 const items=[],removed=s.removed.has(id),active=currentOp(s);
 const choice=(key,title,state,pressed,off=false)=>{
  const dom='end-'+key.replaceAll('/','-');
  items.push(`<button type="button" id="${dom}" data-cable-end="${key}" aria-pressed="${pressed}" ${off?'disabled':''}><small>${state}</small><b style="overflow-wrap:anywhere;white-space:normal">${title}</b></button>`);
 };
 if(!removed||id==='ocp-1')for(const e of ends){
  if(s.rack&&e.link)continue;
  const on=cableBySurface.get(active?.key)===e;
  const screw=e.lock&&active?.key===e.catchKey&&s.cableEnd===e.catchKey;
  const state=f[e.flag]?'已拔 · 接回':e.lock&&f[e.catchKey]&&s.cursor[id]===e.lock.index?'已接 · 固定压片':e.release&&f[e.catchKey]?'已解锁 · 拔下':pullStrap(id,e.catchKey?.split('/')[1])?'已接 · 拉带解锁':raidLeads.includes(id)?'已接 · 压片解锁':'已接 · 拔下';
  const module=e.link?.type==='lc'&&sfpUnits[e.link.n-1];
  const wait=module&&(f[module.bail]?'先合上拉环':f[module.optic]&&f[module.plug]?'接到桌上模块':'');
  choice(e.flag,e.name,wait||state,on&&!screw);
  if(e.lock)choice(e.catchKey,'线座压片螺钉',f[e.flag]?'先装回盲插座':f[e.catchKey]?'已松 · 拧紧':'已紧 · 松开',!!screw,!!f[e.flag]);
 }
 if(id==='ocp-1'){
  // Keep P1 and P2 in the same columns as their LC ends.
  for(const {n,optic,bail,plug} of sfpUnits){
   const detached=f[bail]?'已取出 · 合上拉环':!f[plug]?'带光纤插入笼中':'已取出 · 推入笼中';
   const mounted=!f[plug]?'先拔下本端光纤':f[bail]?'已解锁 · 抽出':'在位 · 翻开拉环';
   choice(optic,'P'+n+' · SFP28 模块',f[optic]?detached:mounted,s.cableEnd===optic);
  }
  if(sfpUnits.some(e=>f[e.plug]))for(const {n,bail,plug} of sfpUnits){
   const state=!f[plug]?'先拔下本端光纤':f[bail]?'已打开 · 合上':'已合上 · 打开';
   choice(bail,'P'+n+' · 拉环',state,s.cableEnd===bail,!f[plug]);
  }
 }
 if(id===inletId){
  if(f[inletKey])choice(inletRouteKey,f[inletRouteKey]?'沿侧壁布线':'沿侧壁收线',f[inletRouteKey]?'已收回支架':'已脱开主板',active?.key===inletRouteKey);
  items.push('<button type="button" disabled><small>探头端 · 固定引线</small><b>FPB-TMP-004</b></button>');
 }else if(wire){
  const job=parkJob(id+'/park');
  if(job&&!removed&&f[id+'/lift']&&s.removed.has(raidId))
   choice(job.flag,(f[job.flag]?'取回 ':'向前理开 ')+job.port,f[job.flag]?'已理开':'避开子板',active?.park);
  if(captiveFanIds.includes(id))items.push(`<button type="button" disabled><small>固定引线</small><b>${harness[+id.slice(5)-1].to}</b></button>`);
  else if(removed||ends.every(e=>f[e.flag])&&s.cursor[id]===procedures.get(id).split-1){
   choice('',removed?'取回整根线':'取出整根线',removed?'已在桌面':'所有端点已拔',!!active?.move);
  }else if(s.cableEnd)choice('','按顺序操作','返回整线步骤',false);
 }else if(s.cableEnd&&ends.length&&(!removed||id==='ocp-1'))choice('','部件拆装','返回部件步骤',false);
 if(s.rack)for(const d of rackLinks.filter(x=>x.owner===id)){
  for(const [side,name,key] of [['near',d.port,d.nearKey],['far',d.far,d.farKey]]){
   items.push(`<button type="button" data-plug="${d.id}/${side}"><small>${d.name} · ${f[key]?'已拔':'已接'}</small><b>${name}</b></button>`);
  }
 }
 if(!items.length)return '';
 return `<section class="selection cable-controls"><h3>${wire?'选择线缆端点':'选择接头'} · 通过下方按钮操作</h3><div class="patch-ends" style="margin-top:7px">${items.join('')}</div></section>`;
}
function cableBind(element){
 for(const b of element.querySelectorAll('[data-cable-end]'))b.onclick=()=>cablePick(b.dataset.cableEnd);
}

