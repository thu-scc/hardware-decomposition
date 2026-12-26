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
addCableEnd(frontFrameId,'进风传感器 · JIPMB1',inletKey);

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
   next.cursor={...next.cursor,[e.id]:cableRemovalIndex(e.id,next.flags)};
   // The same 16-pin latch is reachable from the H100 and the Y lead.
   if(e.catchKey.startsWith('gpu-'))next.cursor[e.catchKey.split('/')[0]]=0;
  }else if(next.cursor[id]===e.pull.index)next.cursor={...next.cursor,[id]:e.release.index};
 }
 if(same||lesson)return;
 // Only these releases require continued pressure. The drive handle
 // springs open and a partly withdrawn PSU has already cleared its catch.
 const stem=id==='cover-1'?'lid':id;
 const clips=id.startsWith('intake-')?['left','right']:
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
 const unplug=wire&&s.step===null&&op.remove&&!op.move&&op.index!=null;
 // A normally executed COM step must also skip an already loose VGA lead.
 const shortLead=id==='riser-1'&&op.remove&&op.key===id+'/com'&&flags[id+'/vga'];
 if(!op.cableDirect&&!unplug&&!shortLead){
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
  // A bracket swap explicitly leaves the board end in place. The next
  // whole-lead action in that case is to reconnect the backplane plug.
  const rearOnly=op.bpEndOnly&&flags[bpEnds.get(id).flag]&&!flags[id+'/lift'];
  cursor[id]=op.remove&&!rearOnly?cableRemovalIndex(id,flags):cableReturnIndex(ends,flags);
  if(yLeads.includes(id)&&!op.remove&&op.key.endsWith('/plug')&&!flags[op.key])
   cursor[harness[+id.slice(5)-1].device]=0;
 }else{
  // LAN and optical sockets may be serviced in either order. Start the
  // owner's next normal service step at the first untouched connector.
  let i=0;
  while(i<p.split){
   const a=p.ops[i],e=cableBySurface.get(a.key);
   if(!e||!flags[e.flag]&&!(e.release===a&&flags[e.catchKey]))break;
   i++;
  }
  cursor[id]=!op.remove&&id==='riser-1'&&flags[id+'/vga']&&!flags[id+'/com']?18:i;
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
 if(s.removed.has(id))return;
 const e=cableByCode.get(s.cableEnd);
 if(e&&e.id===id){
  let a;
  if(e.lock&&s.cableEnd===e.catchKey)a=f[e.catchKey]?e.lock:e.release;
  else if(f[e.flag])a=e.insert;
  else if(e.release&&!f[e.catchKey])a=e.release;
  else if(e.lock&&i===e.lock.index)a=e.lock;
  else a=e.pull;
  return {...a,cableDirect:true};
 }
 if(id==='riser-1'&&i===18&&!f[id+'/com'])return {...p.ops[i],nextIndex:20};
 if(!id.startsWith('wire-'))return;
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
 if((id==='daughter-1'||aiomLeads.includes(id))&&s.removed.has(id)&&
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
  if(!f['riser-1/plug1']||!f['riser-1/plug2'])return '请先拔下 LAN 1、LAN 2 两根网线。';
  if(i>6&&i<18)return '请先装回并压紧后置 I/O 转接板。';
 }else if(id==='riser-1'&&(f[id+'/com']||f[id+'/vga']))return '请先接回 COM 和 VGA 两根短线。';
 else if(!plugOnly(s,e.link))return '请先在部件面板装回并固定接口。';
 if(e.link?.type==='lc'&&(f[id+'/optic'+e.link.n]||f[id+'/bail'+e.link.n]))return '请先装回相应的 SFP28 光模块并合上拉环。';
}
function cablePick(code){
 if(re.busy||re.railLab||re.solo||re.exploded||re.step!==null)return false;
 const e=cableByCode.get(code),id=e?.id??re.selected;
 if(!id||!cableByPart.has(id)||code&&!e)return false;
 if(re.rack&&e?.link){Ah.patch(e.link.id+'/near');return true}
 we.notify('');
 rn({selected:id,cableEnd:code||null,fastKey:null,patch:null,table:false,solo:false},true);
 if(re.blocked)we.notify(re.blocked);
 return true;
}
function cableHit(s,key,hit){
 if(s.step!==null||s.railLab||s.busy||s.solo||s.exploded||s.patch||!key)return false;
 const e=cableBySurface.get(key);
 if(!e||s.removed.has(e.id))return false;
 // Leave a matching live hotspot to the normal hit test. In particular, a
 // GPU's plug can be advanced from the GPU or from its numbered Y lead.
 const a=currentOp(s);
 if(a?.key===key||a&&cableBySurface.get(a.key)===e)return false;
 if(key.startsWith('wire-')&&hit?.startsWith('wire-')&&hit!==e.id)return false;
 return cablePick(e.lock&&key===e.catchKey?key:e.flag);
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
 if(wire){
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

