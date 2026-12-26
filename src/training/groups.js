// Dependency order for the table shortcuts. The cursor and fastener states
// come from the exact same procedures as the individual training steps.
function deskGroups(){
 const groups=Nr.map(e=>({...e,ids:Eh(e).filter(id=>{
  const pr=procedures.get(id);return pr&&pr.ops.some(a=>a.move===1);
 })})).filter(e=>e.ids.length);
 const all=groups.flatMap(e=>e.ids);
 return [{kind:'all',name:'全部可拆部件',ids:all},...groups];
}
// A part already aligned with its guide is no longer on the mat.
function onMat(s,id){return s.removed.has(id)&&!s.flags[id+'/seat']}
// A socket may have been changed independently from the card procedure.
// In particular unplugging port 2 first leaves the sequential cursor at 0.
function onlyConnectors(s,id){
 const port=cableByPart.get(id)?.find(e=>e.link);
 return port&&!s.removed.has(id)&&(plugOnly(s,port.link)||id==='riser-1'&&(s.cursor[id]||0)<=6);
}
function loosePort(s,id){
 return cableByPart.get(id)?.some(e=>e.link&&(s.flags[e.flag]||s.flags[e.catchKey]));
}
function captiveReady(s,id){
 const host=harness[+id.slice(5)-1].device;
 return !s.removed.has(host)&&((s.cursor[host]||0)<=1||s.cursor[host]===procedures.get(host).ops.length-1);
}
// Factory fillers stay bolted to the empty chassis. They are
// individually serviceable and can still be restored by an all-parts refit.
const servicePart=id=>!id.startsWith('blank-');
function batchState(s,active){
 const ids=active.kind==='all'?active.ids.filter(servicePart):active.ids;
 const count=ids.filter(id=>onMat(s,id)).length;
 const aligned=ids.filter(id=>s.removed.has(id)&&!onMat(s,id)).length;
 const wiring=active.kind==='wire';
 const tails=wiring?captiveFanIds.filter(id=>captiveReady(s,id)):[];
 const out=count===ids.length&&ids.every(id=>s.cursor[id]===procedures.get(id).split)&&tails.every(id=>s.cursor[id])&&(!wiring||!!s.flags[inletKey]);
 const back=!count&&!aligned&&!active.ids.some(id=>s.cursor[id]||loosePort(s,id))&&!tails.some(id=>s.cursor[id])&&(!wiring||!s.flags[inletKey]);
 return {count,aligned,out,back,total:ids.length};
}
function batchButtons(active,status,detail=false){
 const action=(mode,icon,word,off)=>`<button id="desk-${mode}" data-desk="${mode}" data-scope="${active.kind}" ${off?'disabled':''} title="${word}${active.name}，自动处理关联部件">${Te(icon)}全部${word}</button>`;
 return `<div class="batch-actions${detail?' group-actions':''}" role="group" aria-label="${active.name}快捷拆装">${action('out','remove','拆下',status.out)}${action('back','install','装回',status.back)}</div>`;
}
let trayScrewKeys=[];
function trayCount(s){
 const loose=trayScrewKeys.filter(k=>s.flags[k]).length;
 const reused=blankPieces.filter(b=>!b.resident&&s.flags[b.plate]&&!s.flags[b.bolt]).length;
 const retained=Object.keys(s.flags).filter(k=>s.flags[k]&&/^(?:(?:cpu|sink|ocp)-\d+\/bolt\d*|wire-\d+\/lock\/b)$/.test(k)).length;
 if(!loose&&!reused&&!retained)return '';
 const note='螺丝盘只计已取下并收好的螺丝。补位挡板复用板卡原螺丝。散热器、SP5 压框、OCP 和风扇线座压片的螺丝在本例中松开后仍留在部件上。';
 return `<div class="tray-count" title="${note}"><span>螺丝盘 <b>${loose}</b> 颗</span>${reused?`<span>补位挡板 <b>${reused}</b> 颗</span>`:''}${retained?`<span>随件保留 <b>${retained}</b> 颗</span>`:''}</div>`;
}
function groupBar(s,active,detail){
 const status=batchState(s,active),{count,aligned}=status;
 const pending=count&&active.ids.some(id=>remainingPieceWork(s,id));
 const progress=aligned&&!count?'待就位 '+aligned:(pending?'已取出 ':'已拆 ')+count+' / '+status.total;
 const group=active.kind!=='all';
 const reset=group&&!detail?'<button id="desk-all" title="返回整机拆装">'+Te('back')+'整机</button>':'';
 return `<div class="batch-range">${reset}<strong>${group?active.name:'整机拆装'}</strong><span>${progress}</span>${dagButton()}</div>
  ${batchButtons(active,status,detail)}${trayCount(s)}`;
}
function batchBar(s){
 const groups=deskGroups(),active=groups.find(g=>g.kind===s.batchKind)||groups[0];
 const b=s.batchMotion;
 return `<section class="work-tools" aria-label="工作台拆装">
  ${b?`<div class="batch-range"><strong>${b.install?'装回':'拆下'} · ${active.kind==='all'?'整机':active.name}</strong><span id="batch-phase"></span>${dagButton()}</div>
  <progress id="batch-progress" aria-label="拆装进度" max="1" value="0"></progress><div id="batch-names" role="status">准备拆装</div>`:groupBar(s,active,false)}
  ${stageBar(s)}
  <output class="work-result" id="desk-result" hidden></output>
 </section>`;
}
function detailBatch(s,kind){
 if(s.rack||s.solo||s.step!==null)return '';
 const group=deskGroups().find(g=>g.kind===kind);
 return group?`<section class="detail-batch">${groupBar(s,group,true)}${kind==='wire'?'<p class="batch-note">'+(activeHarness.length-captiveFanIds.length)+' 根可取出。两根散热器引线和进风传感器引线只拔插主板端。</p>':''}</section>`:'';
}
function deskLinks(groups){
 const all=groups[0].ids;
 const links=inletAccess.map(k=>[inletId,k]);
 links.push([frontFrameId,inletId],[mainId,inletId]);
 for(const id of all){
  const [kind,n]=id.split('-');
  const needs=(...prereqs)=>prereqs.filter(k=>all.includes(k)).forEach(k=>links.push([id,k]));
  if(!['drive','psu','ocp','cover','trim','intake'].includes(kind))needs('cover-1');
  if(bayAccess.has(id))needs(...bayAccess.get(id));
  if(id===mainId)needs(...mainDependencies());
  if(kind==='gpu')needs('brace-1',...gpuBridges(+n));
  if(id===fanFrameId)needs(...fanFrameModules);
  if(fanLoomIds.includes(id))needs(fanFrameId);
  if(id==='wire-41')needs('wire-45');
  if(id==='wire-42')needs('wire-41');
  if(id==='wire-10')needs('wire-9');
  if(id==='wire-9')needs('wire-20');
  if(aiomLeads.includes(id))needs('daughter-1');
  if(bpEnds.has(id))needs(...aiomLeads,...sataLeads,...(!withRaid?['wire-45']:[]));
  if(yLeads.includes(id))needs('daughter-1');
  if(kind==='cpu')needs('sink-'+n);
  if(id===raidId)needs(...raidLeads);
  if(id==='wire-44')needs(fanFrameId);
  if(id==='wire-45')needs('wire-44');
  if(kind==='daughter')needs(raidId,'nic-1',...groups.find(g=>g.kind==='gpu').ids,...upperLeads,...lowerLeads);
  if(kind==='battery')needs('daughter-1');
  if(kind==='riser')needs('daughter-1',...aiomLeads);
  if(upperLeads.includes(id))needs(...cardsOverLead(id));
 }
 return links;
}
// The underside connectors can only be serviced while the board is supported.
// Link the service set here, leaving the physical precedence graph acyclic.
const boardBundle=['daughter-1',...lowerLeads];
function extendBatch(ids,links,install,state){
 let changed=true;
 while(changed){
  const size=ids.size;
  if(boardBundle.some(k=>ids.has(k)))for(const k of boardBundle)ids.add(k);
  for(const [a,b] of links){
   // Only the backplane socket must clear the bracket. Pulling an entire
   // lead still follows the separate path under the AIOM ribbons.
   if(!ids.has(install?b:a))continue;
   if(!install&&a===frontFrameId&&bpEnds.has(b)&&!state?.removed.has(b)){
    if(!ids.has(b))ids.add(bpEnds.get(b).flag);
   }else ids.add(install?a:b);
  }
  changed=ids.size!==size;
 }
 return ids;
}
// Split the wiring category by access path. One node can move all peer
// parts in parallel, never a board and a connector that still holds it.
function deskNode(id){
 if(!id.startsWith('wire-'))return id.split('-')[0];
 const i=Number(id.slice(5));
 if(i===37||i===38)return 'sink';
 if(i===44||i===45)return i===44?'nvme':'sas';
 return lowerLeads.includes(id)?'under':i<=18?'signal':i===19?'aiom':i<=28?'power':
   i<=36?'loom':i<=40?'bp':i===41?'sata':i===42?'panel':'standby';
}
const batchNames={nvme:'44 号 U.2 线',sas:withRaid?'45 号 SAS 上行线':'45 号 U.2 线',raid:'S8 阵列卡',raidBlank:'阵列卡补位挡板',lan:'RJ45 网线',fiber:'双工 LC 光纤',dac:'OSFP 直连线',gpuCaps:'盖回保护盖',gpuFeed:'H100 供电',gpuBlank:'GPU 补位挡板',nicBlank:'网卡补位挡板',disk:'托架内 SSD',optics:'SFP28 光模块',ioPlate:'竖板支架',trim:'前面板盖',intake:'进风网罩',bpframe:'背板支架',backplane:'硬盘背板',cage:'硬盘笼',battery:'BT1 电池',cover:'上盖',brace:'横梁',bridge:'NVLink 桥',gpu:'H100',nic:'CX-7',blank:'挡板',
 inlet:'进风传感器引线',fanPlug:'风扇主板端',fan:'风扇',fanframe:'风扇架',main:'主板',riser:'后置转接板',daughter:'移走子板',support:'扳锁并托板',
 gpuBolts:'H100 挡板螺钉',cpu:'CPU',sink:'散热器',dimm:'内存',ocp:'OCP',drive:'托架与盘',psu:'电源',
 cooling:'散热器引线',under:withRaid?'子板底面线':'底面 09 号线',signal:'PCIe 信号线',aiom:'AIOM 排线',power:'GPU 供电线',
 loom:'风扇线座',bp:'背板供电线',sata:'SATA 线',panel:'前面板排线',standby:'待机供电线'};
function serviceGraph(groups,links){
 const nodes=new Map();
 function node(name){
  if(!nodes.has(name))nodes.set(name,{name,ids:[],needs:new Set()});
  return nodes.get(name);
 }
 for(const id of groups[0].ids)node(deskNode(id)).ids.push(id);
 node('inlet').ids.push(inletId);
 // The cables can leave the rear panel before any card moves.
 for(const [link,host] of Object.entries(patchHosts)){
  node(link);
  node(host).needs.add(link);
 }
 node('cooling').needs.add('cover');
 // Empty the cartridge bays to reach the board plugs. The sockets stay
 // with the cage until it is upright on the mat.
 node('fanPlug').needs.add('fan');
 node('fanframe').needs.add('fanPlug');
 const support=node('support');
 node('under').needs.add('support');
 node('daughter').needs.add('under');
 for(const [id,pre] of links){
  const name=deskNode(id),dep=deskNode(pre);
  if(name==='daughter'&&!lowerLeads.includes(pre))support.needs.add(dep);
  else if(dep!==name)node(name).needs.add(dep);
 }
 const order=[],left=new Set(nodes.keys());
 while(left.size){
  const ready=[...left].filter(name=>![...nodes.get(name).needs].some(k=>left.has(k)));
  if(!ready.length)throw Error('拆装依赖成环 '+[...left].join('、'));
  const name=ready.sort((a,b)=>workOrder.indexOf(a)-workOrder.indexOf(b))[0];
  order.push(nodes.get(name));left.delete(name);
 }
 return order;
}
// Follow one work area at a time. A later operation can move ahead only
// when all of its physical prerequisites have been satisfied.
const workOrder=('lan fiber dac cover trim intake drive fan fanPlug fanframe loom nvme sas raid brace bridge gpu nic ocp psu '+
 'standby signal aiom sata panel bp inlet bpframe backplane cage support under daughter '+
 'power riser dimm cooling sink cpu battery main blank').split(' ');
function deskNodeStages(name,peers){
 const stages=batchPrograms[name]?.stages;
 if(!stages)return [name];
 // When replacing the backplane, filled carriers stay assembled.
 return stages.filter(([part])=>!peers||peers.some(p=>!p.stages||p.stages.has(part))).map(([part])=>part);
}
function batchSchedule(waves,install){
 const groups=deskGroups(),order=serviceGraph(groups,deskLinks(groups)),levels=[];
 for(const {name} of order){
  const peers=waves.filter(w=>deskNode(w.id)===name);
  if(!peers.length)continue;
  for(const stage of deskNodeStages(name,peers))levels.push([stage]);
 }
 // The animation clock runs backwards on refit. Apply the same physical
 // order as the lessons before mapping back to its clock coordinates.
 const result=install?bridgeBeforeBolts(levels.reverse(),row=>row[0]).reverse():levels;
 for(const w of waves)w.level=result.findIndex(([stage])=>stageOwner(stage)===deskNode(w.id)&&(!w.stages||w.stages.has(stage)));
 return result;
}
// One DAG row per mechanism. The sample completes the whole stroke before
// the remaining parts start. Installation reads the clock from right to left.
// A guided lesson already supplies its own sample and repeat passes.
function batchTimeline(waves,levels,install,example,single,prepare){
 const steps=[];
 let duration=0;
 for(const [level,[stage]] of levels.entries()){
  const name=stageOwner(stage),peers=waves.filter(w=>deskNode(w.id)===name&&(!w.stages||w.stages.has(stage)));
  const plan=batchPrograms[name],phases=plan?.stages??[[name,1,plan?.ms??1350]];
  const index=phases.findIndex(x=>x[0]===stage),[,end,span]=phases[index],start=phases[index-1]?.[1]??0;
  const spansOf=w=>w.spans.filter(s=>s.at>=start&&s.at<end);
  // All trays share the guide stroke. On the bench, teach the side pins
  // and the underside screws separately, with a sample of each mechanism.
  const banks=stage==='disk'?['u2Disk','sataDisk'].map(kind=>peers.filter(w=>pinFamily(w.id)===kind)).filter(bank=>bank.length):[peers];
  const passes=banks.flatMap(bank=>{
   if(example?.bankEnd)return [{...example,peers:bank}];
   if(cableBanks[stage]&&bank.length>1){
    const plan=cableBankPasses(stage,bank,install,(row,end)=>row.spans.some(s=>bankHead(stage,s.key)===end));
    return install?plan.reverse():plan;
   }
   if(example||bank.length===1)return [{peers:bank}];
   // Prefer a complete example over a partially serviced member. Use a
   // visible front-row fan when both rows are still present.
   const score=w=>{
    const strokes=spansOf(w);
    return (strokes.some(s=>!s.key)?100:0)+strokes.length+(w.id==='fan-4'?.5:0);
   };
   const first=bank.reduce((a,b)=>score(b)>score(a)?b:a);
   const pair=[{peers:[first],role:'sample'},{peers:bank.filter(w=>w!==first),role:'rest'}];
   return install?pair.reverse():pair;
  });
  for(const {peers:active,role,bankEnd,route} of passes){
   // Only trim time within this pass. A screw-only reversal in one lane
   // must never truncate the adjacent carrier's full extraction.
   const spans=active.flatMap(spansOf).filter(s=>!bankEnd||bankHead(stage,s.key)===bankEnd);
   const travel=plan.travel&&start<=plan.travel[0]&&plan.travel[0]<end;
   const partial=spans.length&&(bankEnd||single||stage==='disk'||travel&&spans.every(s=>s.key));
   const from=partial?Math.min(...spans.map(s=>s.at))-(stage==='gpuCaps'?.015:0):start;
   // The final part of the SSD stroke carries it from the tray to the mat.
   const to=partial&&!spans.some(s=>s.key==='ssd')?Math.max(...spans.map(s=>s.until)):end;
   const stroke=partial?Math.max(360,span*(to-from)/(end-start)):span;
   // Frame the mechanism before the first latch moves. Both the camera
   // and the stroke use playback time, including after a speed change.
   const approach=route?cablePanMs:role==='rest'?260:340;
   const ms=Math.min(2000,approach+stroke*(role==='rest'?.74:1));
   const step={level,stage,name,peers:active,role,bankEnd,route,from,to,approach,start:duration,end:duration+ms,spans,
    begin:duration+(install?0:approach),finish:duration+ms-(install?approach:0)};
   prepare(step);
   driverTiming(step,install);
   for(const peer of active)(peer.steps??=[]).push(step);
   steps.push(step);duration=step.end;
  }
 }
 return {steps,duration};
}
function batchClock(w,time){
 for(const step of w.steps){
  if(time<=step.end){
   if(time<=step.begin)return step.from;
   if(time>=step.finish)return step.to;
   if(step.turns)return driverClock(step,time);
   if(step.clock)return sampleClock(step.clock,time,1);
   return fs(step.from,step.to,(time-step.begin)/(step.finish-step.begin));
  }
 }
 return w.steps.at(-1).to;
}
function logBatchAction(q,op,log){
 for(const [key,value] of Object.entries(op.flags??{})){
  const from=q.flags[key]??0;
  if(from===value||!joints.has(key))continue;
  if(!log.has(key))log.set(key,[]);
  log.get(key).push({from,value,op});
 }
}
function applyBatchAction(q,op,log){
 if(log)logBatchAction(q,op,log);
 Object.assign(q,operate(q,op));
}
function resolveBatch(q,ids,install,groups,links,keepDisks=false,log){
 const order=serviceGraph(groups,links);
 // Split only the card's refit. The first pass removes the temporary
 // fillers and seats the pair. The second uses the same screws after NVLink.
 const refit=install&&order.reverse().flatMap(node=>node.name==='gpu'?[node,{...node,name:'gpuBolts'}]:node);
 for(const node of install?bridgeBeforeBolts(refit,node=>node.name):order){
  const prep=node.name==='support';
  for(const id of prep?['daughter-1']:node.ids){
   if(!ids.has(id)){
    const end=bpEnds.get(id);
    if(end&&ids.has(end.flag)&&!q.removed.has(id)&&!!q.flags[end.flag]===install)
     for(const op of install?end.back:end.out)applyBatchAction(q,op,log);
    continue;
   }
   if(id===inletId){
    if(!!q.flags[inletKey]===install&&!inletBlock(q))applyBatchAction(q,inletOp(install),log);
    continue;
   }
   const pr=procedures.get(id);if(!pr)continue;
   const j0=q.cursor[id]||0,board=id==='daughter-1';
   // Both procedures are symmetric. Reversing a partially loosened board
   // or bracket must not lift it or replay the plug before the inlet pass.
   if(id===frontFrameId||id===mainId){
    if(install&&!j0||!install&&!q.flags[inletKey])continue;
    if(j0&&!q.removed.has(id)&&(j0<pr.split)===install)q.cursor={...q.cursor,[id]:pr.ops.length-j0};
   }
   // A first-port release also advances the sequential cursor. Reconnect
   // only those external sockets while the card is still fully secured.
   if(install&&onlyConnectors(q,id)){
    const ends=cableByPart.get(id);
    // Return the two short jumpers before reconnecting LAN1/2.
    for(const e of [...ends].sort((a,b)=>a.insert.index-b.insert.index)){
     if(!q.flags[e.flag]&&!q.flags[e.catchKey])continue;
     const flags={[e.flag]:0};
     if(e.catchKey)flags[e.catchKey]=0;
     applyBatchAction(q,{...e.insert,flags,nextIndex:0},log);
    }
    continue;
   }
   const seatCard=install&&node.name==='gpu',stop=seatCard?pr.ops.findIndex(gpuRefitBolt):0;
   if(seatCard&&(!j0||j0>=stop))continue;
   if(seatCard&&j0<pr.split&&cardSeated(q,id)){
    q.cursor={...q.cursor};
    resumeSeatedGpu(id,q.cursor,q.flags);
    continue;
   }
   if(board){
    if(!install&&prep&&j0>=6&&j0<=7)continue;
    if(install&&!prep&&(j0<7||j0>=9))continue;
   }
   const waitForCard=install&&yLeads.includes(id)&&!cardReady(q,harness[+id.slice(5)-1].device);
   // Access to the backplane only needs the complete carriers withdrawn.
   // Preserve drives and their fasteners unless the user explicitly strips them.
   const carrier=keepDisks&&id.startsWith('drive-');
   const parked=carrier?pr.ops.findIndex(a=>a.key===id+'/bench')+1:0;
   if(carrier&&!install&&onMat(q,id)&&j0>=parked)continue;
   if(carrier&&install&&j0===parked&&pr.split>parked)q.cursor[id]=pr.ops.findLastIndex(a=>a.key===id+'/bench');
   // The board plug belongs to the separate fanPlug pass. Never reconnect
   // it during a bench refit, even if the rest of the cage is staying out.
   const onFrame=install&&fanLoomIds.includes(id)&&q.removed.has(fanFrameId);
   if(onFrame&&!q.removed.has(id)&&!q.flags[id+'/pull']&&!q.flags[id+'/lock/b'])continue;
   const target=install?(onFrame||id===frontFrameId?pr.ops.length-1:board&&!prep?9:waitForCard?10:stop):prep?6:carrier?parked:pr.split;
   if(waitForCard&&j0<=2)continue;
   if(install&&yLeads.includes(id)&&j0>0&&j0<=2){
    for(const op of pr.ops.slice(-2))applyBatchAction(q,op,log);
    continue;
   }
   for(let n=0;n<=pr.ops.length&&(q.cursor[id]||0)!==target;n++){
    const j=q.cursor[id]||0;
    applyBatchAction(q,cableBatchOp(q,fastBatchOp(q,pr.ops[j]),install),log);
   }
  }
 }
}
// A visual check advances the lesson cursor without moving hardware.
// Such a part still belongs to the group that actually takes it out.
function untouchedPart(s,id){
 if(id===frontFrameId)return frontFrameFixed(s);
 // A bracket job unplugs only the rear end. If a subsequent motherboard
 // job takes out the whole feed, it still owns that automatic removal.
 if(bpEnds.has(id)&&s.autoParts.has(bpEnds.get(id).flag)&&!s.flags[id+'/lift']&&!s.flags[id+'/clipA'])return true;
 const i=s.cursor[id],pr=procedures.get(id);
 return !i||!!pr&&i<pr.split&&pr.ops.slice(0,i).every(a=>!a.move&&!Object.keys(a.flags??{}).length);
}
function deskBatch(mode,kind=re.batchKind){
 if(re.rack||re.busy||re.step!==null)return;
 if(mode!=='out'&&mode!=='back')return;
 const install=mode==='back';
 const groups=deskGroups(),all=groups[0].ids,active=groups.find(g=>g.kind===kind);
 if(!active)return;
 const log=new Map();
 const requested=new Set(kind==='all'&&mode==='out'?active.ids.filter(servicePart):active.ids);
 if(kind==='wire'||kind==='all')requested.add(inletId);
 const ids=new Set(requested);
 const q={...re};
 const autoParts=new Set(re.autoParts);
 // A cable batch unplugs the two captive tails but leaves the coolers in
 // place. A subsequent CPU operation may still own the cooler removal.
 let tailsOut=re.tailsOut;
 if(kind==='wire')tailsOut=!install;
 if(kind==='all'||kind==='sink')tailsOut=false;
 if(Object.keys(disconnected).some(k=>re.flags[k]!==1))return we.notify('先完成四路交流断电。');
 const links=deskLinks(groups);
 extendBatch(ids,links,install);
 // Refit a requested bracket up to its last reachable step. Its captive
 // lead must wait if the motherboard is still being serviced separately.
 if(install&&kind==='bpframe'&&!re.removed.has(mainId)&&!re.cursor[mainId])ids.add(inletId);
 if(!install){
  // A later group install may restore an automatically moved brace,
  // bridge or lid, but must leave previously detached parts on the mat.
  for(const id of ids){
   if(id.endsWith('/pull')&&re.flags[id])continue;
   if(id===inletId&&re.flags[inletKey]&&!requested.has(id))continue;
   if(requested.has(id))autoParts.delete(id);
   else if(!re.removed.has(id)&&(untouchedPart(re,id)||onlyConnectors(re,id)||
     id.startsWith('gpu-')&&re.cursor[id]<=2&&cardReady(re,id)||
     re.tailsOut&&id.startsWith('sink-')&&re.cursor[id]===1||
     yLeads.includes(id)&&[2,10].includes(re.cursor[id])&&autoParts.has(harness[+id.slice(5)-1].device)))autoParts.add(id);
  }
 }else{
  // An automatic part stays out while a different unfinished group
  // still needs access. A shared card-end plug follows its GPU.
  const waiting=all.filter(id=>{
   if(ids.has(id)||autoParts.has(id))return false;
   if(re.removed.has(id))return true;
   if(untouchedPart(re,id))return false;
   if(fanOnFrame(re,id)&&fanLoomIds.includes(id)&&!re.flags[id+'/pull']&&!re.flags[id+'/lock/b'])return false;
   if(kind==='wire'&&id.startsWith('sink-')&&re.cursor[id]===1)return false;
   if(yLeads.includes(id)&&[2,10].includes(re.cursor[id])){
    const gpu=harness[+id.slice(5)-1].device;
    if(ids.has(gpu)||autoParts.has(gpu))return false;
   }
   return true;
  });
  if(re.flags[inletKey]&&!ids.has(inletId)&&!autoParts.has(inletId))waiting.push(inletId);
  // A partially unplugged backplane feed needs access through the cover,
  // but does not require that the AIOM and SATA leads stay on the mat.
  // If a feed is already on the mat, keep its whole path clear until
  // the bracket is fixed again.
  const keepOut=extendBatch(new Set(waiting.map(id=>bpEnds.has(id)&&!re.removed.has(id)?'cover-1':id)),links,false,re);
  for(const id of autoParts)if(!keepOut.has(id))ids.add(id);
  // The GPU shortcut also restores the required bridges if a user
  // removed them by hand. Do not disturb a separate, untouched card pair.
  for(const id of ids)if(id.startsWith('gpu-')&&
    (!cardSeated(q,id)||q.flags[id+'/bolt-1']||q.flags[id+'/bolt1'])){
   const i=+id.slice(4),mate='gpu-'+(i%2?i+1:i-1);
   if(!ids.has(mate)&&!cardSeated(q,mate)){ids.delete(id);continue}
   for(const bridge of gpuBridges(i))ids.add(bridge);
  }
  for(const id of ids)autoParts.delete(id);
 }
 if(kind==='wire'){
  // The two captive fan tails have no mat footprint. Operate their
  // motherboard plugs alone, without moving a heatsink or its screws.
  for(const id of captiveFanIds)if(captiveReady(q,id)&&!!q.cursor[id]===install)
   applyBatchAction(q,procedures.get(id).ops[+install],log);
 }
 resolveBatch(q,ids,install,groups,links,kind!=='all'&&kind!=='drive',log);
 if(install&&tailsOut&&!ids.has('cover-1')){
  for(const id of captiveFanIds)if(captiveReady(q,id)&&!q.cursor[id]&&ids.has(harness[+id.slice(5)-1].device))
   applyBatchAction(q,procedures.get(id).ops[0],log);
 }
 const related=[...ids].filter(k=>!requested.has(k)&&re.removed.has(k)!==q.removed.has(k));
 const table=!install||[...q.removed].some(k=>k!=='cover-1');
 // The top view used to lay out an instant preset is only a preview.
 // Honour an explicit top-view choice like any other camera gesture.
 const view=kind==='all'||re.autoOverhead&&re.view==='top'?'iso':re.view;

 const waiting=install?yLeads.filter(w=>ids.has(w)&&q.flags[harness[+w.slice(5)-1].device+'/plug']).length:0;
 const pendingInlet=install&&kind==='bpframe'&&q.flags[inletKey]&&frontFrameFixed(q)&&inletBlock(q);
 const message=pendingInlet?'支架已固定，'+pendingInlet:
  waiting?'固定 H100 后再接回 '+waiting+' 个卡端':install?'已装回并复位紧固件':'已拆下并分类放好';
 const result=message+(related.length?'，另处理 '+related.length+' 件关联部件':'');
 const next={cursor:q.cursor,flags:q.flags,removed:q.removed,autoParts,tailsOut:tailsOut&&!(install&&ids.has('cover-1')),table,view,nearWork:false,autoOverhead:false,batchKind:active.kind,
   patch:null,fastKey:null,cableEnd:null,selected:null,solo:false,exploded:false};
 if(we.stage&&we.stage.dataset.webgl!=='unavailable'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const batchMotion={before:re,install,result,table,log};
  rn({...next,batchMotion,busy:true,table:true},false,true);
 }else{
  rn(next,false,true);
  we.notify(result);
 }
}
// Exact service positions, independent of any half-finished manual action.
// Recreate the selected state using the same graph and procedural joints.
const deskStops=[
 ['完整装机',[]],['打开上盖',['cover']],['移除板卡',['gpu','nic','raid']],
 ['移出子板',['daughter']],['仅留主板',null],['完全拆开',['all']]
];
let stopsCache;
function deskSignature(s){
 const active=o=>Object.keys(o).filter(k=>o[k]&&!/^(patch|isolated)\//.test(k)).sort().map(k=>k+'='+o[k]).join(',');
 return [[...s.removed].sort().join(','),active(s.flags),active(s.cursor)].join('|');
}
function stopStates(){
 if(stopsCache)return stopsCache;
 const groups=deskGroups(),links=deskLinks(groups);
 stopsCache=deskStops.map(([name,kinds])=>{
  const q={...Na(),cursor:{},flags:{...disconnected},removed:new Set()};
  const ids=new Set(kinds?groups.filter(g=>kinds.includes(g.kind)).flatMap(g=>g.ids).filter(servicePart):groups[0].ids.filter(id=>id!==mainId&&servicePart(id)));
  extendBatch(ids,links,false);
  resolveBatch(q,ids,false,groups,links);
  return {name,cursor:q.cursor,flags:q.flags,removed:q.removed,signature:deskSignature(q)};
 });
 return stopsCache;
}
function stageBar(s){
 const key=s.batchMotion?null:deskSignature(s);
 return `<div class="desk-stops"><div>直接切换拆装状态</div><div role="group" aria-label="直接切换拆装状态">${stopStates().map(({name,signature,removed},i)=>`<button id="desk-stop-${i}" data-stop="${i}" aria-pressed="${signature===key}" title="立即切换到${name}，已拆 ${removed.size} 件">${name}</button>`).join('')}</div></div>`;
}
function jumpToStop(index){
 const s=stopStates()[index];
 if(!s||re.rack||re.step!==null||re.busy&&!re.batchMotion)return;
 pending=null;
 const table=index>=2,view=table?'top':'iso';
 const remote=Object.fromEntries(Object.entries(re.flags).filter(([k])=>k.startsWith('patch/')));
 rn({...Na(),labels:re.labels,table,view,autoOverhead:table,cursor:{...s.cursor},flags:{...s.flags,...remote},removed:new Set(s.removed)},false,true);
 rs.view(view);we.notify('');
}
