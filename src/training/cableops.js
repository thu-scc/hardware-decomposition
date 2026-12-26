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
 if(s.step!==null||!looseCordVisible(s)||s.busy)return;
 const ray=pick.hitRay();
 if(ray.direction.z<=.12)return;
 const hit=pick.surfaceKey();
 for(const c of rearOutlets){
  if(!s.flags[c.flag]||outletBlock(s,c.end.link))continue;
  const {type}=c.end.link;
  const key=c.end.insert.key;
  if(hit===key)return c;
  const mark=targets.get(key),center=mark.g.localToWorld(mark.point.clone());
  const t=(center.z-ray.origin.z)/ray.direction.z;
  if(t<0||t>pick.hitDistance()+.6)continue;
  const dx=Math.abs(ray.origin.x+ray.direction.x*t-center.x);
  const dy=Math.abs(ray.origin.y+ray.direction.y*t-center.y);
  if(type==='ib'?dx<6.1&&dy<11.71:type==='lan'?dx<5.72&&dy<6.12:dx<5.73&&dy<2.79)return c;
 }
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
  '<section class="selection cable-controls"><h3>接口所在部件</h3><div class="patch-ends">'+
  '<button data-cable-end=""><small>查看部件</small><b>'+host+'</b></button></div></section></div>'+bh(s);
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
// Finger pressure ends when leaving a part or its working view. A screw
// retainer, optic bail or already withdrawn plug keeps its physical state.
function releaseGrip(prev,next){
 const id=prev.selected;
 if(!id)return;
 const lesson=next.step!==null;
 if(lesson&&(prev.step!==next.step||prev.lesson!==next.lesson||prev.phase!==next.phase))return;
 const same=prev.step===next.step&&next.selected===id&&prev.rack===next.rack&&!next.solo&&!next.exploded&&!next.patch;
 if(same&&prev.cableEnd===next.cableEnd)return;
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
  }else if(rearHost(id))next.cursor={...next.cursor,[id]:rearProgress(next,id,next.flags)};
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
function cableProgress(s,op,cursor,flags,removed){
 const id=op.part,wire=id?.startsWith('wire-');
 if(id===inletId){
  if(!flags[inletKey])cursor[id]=0;
  return;
 }
 // Once clamped to a parked carrier the extension is in exactly the
 // same state as when the carrier first came out. Its board plug is
 // the carrier's separate reconnect step, unavailable on the mat.
 if(fanLoomIds.includes(id)&&!op.remove&&op.key===id+'/lock/b'&&removed.has(fanFrameId)&&flags[id+'/lift']){
  cursor[id]=1;return;
 }
 if(s.step===null&&rearHost(id)&&op.index!=null&&!op.cableDirect){
  if(rearStroke(op))cursor[id]=nextRearStep(procedures.get(id),flags,cursor[id]);
  return;
 }
 const unplug=wire&&s.step===null&&op.remove&&!op.move&&op.index!=null;
 if(!op.cableDirect&&!unplug){
  // Returning to the standard procedure after servicing the opposite end
  // can finish the physical installation before its last numbered step.
  if(s.step!==null||op.remove||op.move||!wire||op.index==null)return;
  const ends=cableByPart.get(id),p=procedures.get(id);
  if(!ends.some(e=>flags[e.flag]||flags[e.catchKey])&&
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
  if(s.cursor[id]>p.split&&op.cableDirect&&s.cableEnd&&
     ends.some(e=>e.catchKey===op.key&&!e.lock&&flags[e.catchKey])){
   cursor[id]=s.cursor[id];return;
  }
  // A bracket swap explicitly leaves the board end in place. The next
  // whole-lead action in that case is to reconnect the backplane plug.
  const rearOnly=op.bpEndOnly&&flags[bpEnds.get(id).flag]&&!flags[id+'/lift'];
  cursor[id]=op.remove&&!rearOnly?cableRemovalIndex(id,flags):cableReturnIndex(ends,flags);
  if(yLeads.includes(id)&&!op.remove&&op.key.endsWith('/plug')&&!flags[op.key])
   cursor[harness[+id.slice(5)-1].device]=0;
 }else{
  // A direct terminal action cannot turn a partly completed refit
  // back into a removal. A short jumper may be the sole loose plug.
  const vga=op.key==='riser-1/com'&&!op.remove&&flags[id+'/vga'];
  cursor[id]=vga?18:rearProgress(s,id,flags);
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
 const stow=parkJob(s.cableEnd);
 if(stow?.id===id&&!s.removed.has(id))return (f[stow.flag]?stow.back:stow.out)[0];
 if(id===inletId&&s.cableEnd===inletRouteKey&&f[inletKey])return p.ops[f[inletRouteKey]?2:1];
 if(s.removed.has(id))return;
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
 // If SlimSAS still crosses JF1, JP1 is the only accessible loose
 // head. Picking its jacket should allow that one connection back.
 if(!s.cableEnd&&!withRaid&&id===panelLead.id&&f[id+'/pull']&&!f[id+'/lift']&&!onMat(s,'wire-41'))
  return {...ends.find(e=>e.flag===id+'/pull').insert,cableDirect:true};
 // The fan bank can stay in place for an S8 swap. With its backplane
 // ends still attached, the useful action on the sleeve is the card end.
 if(!s.cableEnd&&withRaid&&raidLeads.includes(id)&&f[id+'/lift']&&!f[id+'/park']&&
    !s.removed.has(raidId)&&!s.cursor[raidId]&&!s.removed.has(fanFrameId)&&
    ends.every(e=>e.flag===id+'/lift'||!f[e.flag]&&!f[e.catchKey]))
  return {...ends.find(e=>e.flag===id+'/lift').insert,cableDirect:true};
 // After one end was serviced out of order, skip returns for already seated
 // heads. Preserve the normal procedural checks and every training step.
 if(p.ops[i]?.move===1&&!ends.every(port=>f[port.flag])){
  return {...cableBatchOp(s,p.ops[i],false),cableDirect:true};
 }
 if(i>p.split&&p.ops[i]?.flags){
  const op=p.ops[i],port=ends.find(e=>e.insert===op||e.lock===op);
  if(port&&Object.keys(op.flags).every(k=>!f[k])){
   const next=cableReturnIndex(ends,f);
   return {...p.ops[next],cableDirect:true};
  }
 }
}
function cableBlock(s,id){
 if(id==='daughter-1'&&s.removed.has(id)&&
    (s.flags['riser-1/com']||s.flags['riser-1/vga']))
  return '请先接回后置 I/O 转接板的 COM 和 VGA 短线，避免上方组件挡住插头。';
 const a=currentOp(s);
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
 const e=cableByCode.get(code),id=e?.id??re.selected;
 if(!id||!cableByPart.has(id)||code&&!e)return false;
 if(re.rack&&e?.link){Ah.patch(e.link.id+'/near');return true}
 we.notify('');
 rn({selected:id,cableEnd:code||null,leadFocus:fromScene&&e?.lead?.id||null,fastKey:null,patch:null,table:false,solo:false},true);
 if(re.blocked)we.notify(re.blocked);
 return true;
}
function cableHit(s,key,hit){
 if(s.step!==null||s.railLab||s.busy||s.solo||s.exploded||s.patch||!key)return false;
 if(key.startsWith('lead/')){
  const lead=lineSurface(key);
  if(!lead||s.rack)return false;
  if(s.removed.has(lead.host)){we.notify('请先装回'+Dn(lead.host)+'，再接回'+lead.name+'。');return true}
  // The jacket is selectable but never acts as the release tab.
  return activeCord(s)===lead||cablePick(lead.flag,true);
 }
 const e=cableBySurface.get(key);
 if(!e)return false;
 if(s.removed.has(e.id)){
  if(!e.lead||!e.link)return false;
  we.notify('请先装回'+Dn(e.id)+'，再接回'+e.lead.name+'。');return true;
 }
 // Leave a matching live hotspot to the normal hit test. In particular, a
 // GPU's plug can be advanced from the GPU or from its numbered Y lead.
 const a=currentOp(s);
 // The loose shell is the handle for both laying out and gathering
 // this lead. Picking it again must not switch to the motherboard jack.
 if(a?.key===inletRouteKey&&key===inletKey&&!s.blocked)return false;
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
 if(!removed)for(const e of ends){
  if(s.rack&&e.link)continue;
  const on=cableBySurface.get(active?.key)===e;
  const screw=e.lock&&active?.key===e.catchKey&&s.cableEnd===e.catchKey;
  const state=f[e.flag]?'已拔 · 接回':e.lock&&f[e.catchKey]&&s.cursor[id]===e.lock.index?'已接 · 固定压片':e.release&&f[e.catchKey]?'已解锁 · 拔下':pullStrap(id,e.catchKey?.split('/')[1])?'已接 · 拉带解锁':raidLeads.includes(id)?'已接 · 压片解锁':'已接 · 拔下';
  choice(e.flag,e.name,state,on&&!screw);
  if(e.lock)choice(e.catchKey,'线座压片螺钉',f[e.flag]?'先装回盲插座':f[e.catchKey]?'已松 · 拧紧':'已紧 · 松开',!!screw,!!f[e.flag]);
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
 }else if(s.cableEnd&&ends.length&&!removed)choice('','部件拆装','返回部件步骤',false);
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

