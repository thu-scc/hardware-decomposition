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
 return cableByPart.get(id)?.some(e=>e.lead&&(s.flags[e.flag]||s.flags[e.catchKey]));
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
 const stripped=!['all','ocp'].includes(active.kind)||sfpUnits.every(e=>s.flags[e.optic]&&s.flags[e.plug]);
 const out=stripped&&count===ids.length&&ids.every(id=>s.cursor[id]===procedures.get(id).split)&&tails.every(id=>s.cursor[id])&&(!wiring||!!s.flags[inletRouteKey]);
 const back=!count&&!aligned&&!active.ids.some(id=>s.cursor[id]||loosePort(s,id)||looseSSD(s,id))&&!tails.some(id=>s.cursor[id])&&(!wiring||!s.flags[inletKey]);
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
 const loose=active.ids.filter(id=>looseSSD(s,id)&&!s.removed.has(id)).length;
 const progress=loose&&!aligned&&!count?'待装 SSD '+loose+' 块':aligned&&!count?'待就位 '+aligned:(pending?'已取出 ':'已拆 ')+count+' / '+status.total;
 const group=active.kind!=='all';
 const reset=group&&!detail?'<button id="desk-all" title="返回整机拆装">'+Te('back')+'整机</button>':'';
 return `<div class="batch-range">${reset}<strong>${group?active.name:'整机拆装'}</strong><span>${progress}</span>${dagButton()}</div>
  ${batchButtons(active,status,detail)}${trayCount(s)}`;
}
function batchBar(s){
 const groups=deskGroups(),active=groups.find(g=>g.kind===s.batchKind)||groups[0];
 const b=s.batchMotion;
 return `<section class="work-tools" aria-label="工作台拆装">
  ${b?`<div class="batch-range"><strong>${b.install?'装回':'拆下'} · ${b.member?Dn(b.member):active.kind==='all'?'整机':active.name}</strong><span id="batch-phase"></span>${dagButton()}</div>
  <progress id="batch-progress" aria-label="拆装进度" max="1" value="0"></progress><div id="batch-names" role="status">准备拆装</div>`:groupBar(s,active,false)}
  ${stageBar(s)}
  <output class="work-result" id="desk-result" hidden></output>
 </section>`;
}
function detailBatch(s,kind){
 if(s.rack||s.solo||s.step!==null)return '';
 if(kind==='inlet')return '<section class="detail-batch"><div class="batch-range"><strong>进风测温线 · JIPMB1</strong>'+dagButton()+'</div></section>';
 const group=deskGroups().find(g=>g.kind===kind);
 if(kind==='ocp')group.name='网卡、光模块及光纤';
 return group?`<section class="detail-batch">${groupBar(s,group,true)}${kind==='wire'?'<p class="batch-note">'+(activeHarness.length-captiveFanIds.length)+' 根可取出。两根散热器引线和进风传感器引线只拔插主板端。</p>':''}</section>`:'';
}
function deskLinks(groups){
 const all=groups[0].ids;
 const links=inletAccess.map(k=>[inletRouteKey,k]);
 links.push([inletKey,'cover-1'],[lowerFeedId,upperFeedPort]);
 links.push([frontFrameId,inletRouteKey],[mainId,inletRouteKey]);
 for(const id of all){
  const [kind,n]=id.split('-');
  const needs=(...prereqs)=>prereqs.filter(k=>all.includes(k)).forEach(k=>links.push([id,k]));
  if(!['drive','psu','ocp','cover','trim','intake'].includes(kind))needs('cover-1');
  for(const required of bayAccess.get(id)??[]){
   const job=id===frontFrameId&&bpEnds.get(required);
   if(job)links.push([id,job.flag]);else needs(required);
  }
  if(id===mainId)needs(...mainDependencies());
  if(kind==='gpu')needs('brace-1',...gpuBridges(+n));
  if(fanLoomIds.includes(id))needs(fanFrameId,fanLoomFan(id));
  if(id==='wire-41')needs('wire-45',fanFrameId);
  if(id==='wire-42')needs(fanFrameId,withRaid?'wire-44':'wire-41');
  if(id==='wire-10')needs('wire-9');
  if(id==='wire-9')needs('wire-20');
  if(aiomLeads.includes(id))needs('daughter-1');
  needs(...crossingBraids(id));
  if(bpEnds.has(id))needs(...aiomLeads,...sataLeads,'wire-45');
  if(yLeads.includes(id))needs('daughter-1');
  if(kind==='cpu')needs('sink-'+n);
  if(id===raidId)for(const end of hostPorts)links.push([id,end.flag]);
  if(raidLeads.includes(id))needs(fanFrameId);
  if(id==='wire-45')needs('wire-44');
  if(kind==='daughter'){
   needs(raidId,'nic-1',...groups.find(g=>g.kind==='gpu').ids);
   for(const w of [...upperLeads,...lowerLeads])links.push([id,w+'/pull']);
   for(const job of parkJobs)links.push([id,job.flag]);
  }
  if(kind==='battery')needs('daughter-1');
  if(kind==='riser')needs('daughter-1',...aiomLeads);
  if(kind==='jumper')needs('riser-1');
  if(upperLeads.includes(id))needs(...cardsOverLead(id),...leadAccess(id).above);
 }
 return links;
}
function extendBatch(ids,links,install,state){
 return operationGraph(install).expand(ids,state);
}
// Split the wiring category by access path. One node can move all peer
// parts in parallel, never a board and a connector that still holds it.
function deskNode(id){
 if(parkJob(id))return 'stow';
 id=serviceOwner(id);
 if(!id.startsWith('wire-'))return id.split('-')[0];
 const i=Number(id.slice(5));
 if(i===37||i===38)return 'sink';
 if(i===44||i===45)return i===44?'nvme':'sas';
 return lowerLeads.includes(id)?'under':i<=18?'signal':i===19?'aiom':i<=28?'power':
   i<=36?'loom':i<=40?'bp':i===41?'sata':i===42?'panel':'standby';
}
const batchNames={prepark:'理开阵列卡端线束',unstow:'收回阵列卡端线束',stow:'理开阵列卡端线束',nvme:'44 号 U.2 线',sas:withRaid?'45 号 SAS 上行线':'45 号 U.2 线',raid:'S8 阵列卡',raidBlank:'阵列卡补位挡板',lan:'RJ45 网线',fiber:'双工 LC 光纤',dac:'OSFP 直连线',gpuCaps:'盖回保护盖',gpuFeed:'H100 供电',gpuBlank:'GPU 补位挡板',nicBlank:'网卡补位挡板',disk:'托架内 SSD',optics:'SFP28 光模块',ioPlate:'竖板支架',trim:'前面板盖',intake:'进风网罩',bpframe:'背板支架',backplane:'硬盘背板',cage:'硬盘笼',battery:'BT1 电池',cover:'上盖',brace:'横梁',bridge:'NVLink 桥',gpu:'H100',nic:'CX-7',blank:'挡板',
 inlet:'进风传感器引线',fanFramePrep:'松开并微抬风扇架',fanPlug:'风扇主板端',fan:'风扇',fanframe:'风扇架',main:'主板',riser:'后置转接板',jumper:'COM / VGA 短线',daughter:'移走子板',support:'扳锁并托板',
 gpuBolts:'H100 挡板螺钉',cpu:'CPU',sink:'散热器',dimm:'内存',ocp:'OCP',drive:'托架与盘',psu:'电源',
 cooling:'散热器引线',under:withRaid?'子板底面线':'底面 09 号线',signal:'PCIe 信号线',aiom:'AIOM 排线',power:'GPU 供电线',
 loom:'风扇线座',bp:'背板供电线',bpRelease:'临时拔下 39 号背板端',sata:'SATA 线',panel:'前面板排线',standby:'待机供电线'};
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
 node('bpRelease').needs.add('bp');
 // Support the complete assembly above the locating pins to reach the
 // board headers. Only removing a blind socket needs its cartridge out.
 node('fanFramePrep').needs.add('cover');
 node('fanPlug').needs.add('fanFramePrep');
 node('fanframe').needs.add('fanPlug');
 if(withRaid){
  node('unstow').needs.add('cover');
  node('prepark').needs.add('daughter');
  node('fanFramePrep').needs.add('unstow');
  for(const pre of ['raid','gpu','nic','signal','standby'])node('stow').needs.add(pre);
 }
 const support=node('support');
 node('under').needs.add('support');
 node('daughter').needs.add('under');
 for(const [id,pre] of links){
  const name=deskNode(id),dep=deskNode(pre);
  if(name==='daughter'&&!lowerLeads.includes(serviceOwner(pre)))support.needs.add(dep);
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
const workOrder=('lan fiber dac cover trim intake drive unstow fanFramePrep fanPlug fanframe fan loom nvme sas raid brace bridge gpu nic ocp psu '+
 'standby signal aiom sata panel bp bpRelease inlet bpframe backplane cage stow support under daughter prepark '+
 'power riser jumper dimm cooling sink cpu battery main blank').split(' ');
function deskNodeStages(name,peers){
 const stages=batchPrograms[name]?.stages;
 if(!stages)return [name];
 // When replacing the backplane, filled carriers stay assembled.
 return stages.filter(([part])=>!peers||peers.some(p=>!p.stages||p.stages.has(part))).map(([part])=>part);
}
// An assembly on the mat can accept cartridges before it travels. A
// partially released assembly in the chassis must be secured first.
// A raised frame needs its headers before lowering, while access through
// an empty bay requires a stable, bolted frame.
function inPlaceFanOrder(rows,key,raised){
 const sockets=raised?['fanPlug','fanFramePrep']:['fanFramePrep','fanPlug'];
 const order=['fanframe','loom',...sockets,'fan'];
 const fan=row=>order.includes(key(row));
 const sorted=rows.filter(fan).sort((a,b)=>order.indexOf(key(a))-order.indexOf(key(b)));
 let index=0;
 return rows.map(row=>fan(row)?sorted[index++]:row);
}
// Retightening the side screws alone does not move the frame.
function movesFanFrame(s,ids,install){
 return ids.has(fanFrameId)&&(s.removed.has(fanFrameId)===install||install&&s.flags[fanGuide]);
}
// The frame may already be on the mat. Only release parked plugs if
// a frame or an actual loom still needs to pass through the front gap.
function needsFrontGap(s,ids,install=false){
 return movesFanFrame(s,ids,install)||!install&&withRaid&&raidLeads.some(id=>ids.has(id)&&!s.removed.has(id));
}
// While the tray is away, a local fan or memory pass may need only
// one folded head. Leave both backplane plugs and all other leads alone.
function borrowParked(s,ids,install){
 if(!withRaid||needsFrontGap(s,ids,install))return [];
 let first=parkJobs.length;
 for(const id of ids){
  if(s.removed.has(id)!==install)continue;
  const job=parkedOver(s,id);
  if(job)first=Math.min(first,parkJobs.indexOf(job));
 }
 return parkJobs.slice(first).filter(job=>s.flags[job.flag]);
}
// A tray which is already unlocked must clear the front of the deck
// before its parked leads can be retrieved for a fan-frame lift.
function supportedTray(s){
 return s&&trayInHand(s)&&parkJobs.some(job=>s.flags[job.flag]);
}
function clearTrayFirst(rows,key){
 const tray=row=>['support','under','daughter'].includes(key(row));
 const next=rows.filter(row=>!tray(row)),before=next.findIndex(row=>key(row)==='unstow');
 if(before<0)return rows;
 next.splice(before,0,...rows.filter(tray));
 return next;
}
function batchSchedule(waves,install,before){
 const groups=deskGroups(),order=serviceGraph(groups,deskLinks(groups)),levels=[];
 for(const {name} of order){
  const peers=waves.filter(w=>deskNode(w.id)===name);
  if(!peers.length)continue;
  for(const stage of deskNodeStages(name,peers))levels.push([stage]);
 }
 // The animation clock runs backwards on refit. Apply the same physical
 // order as the lessons before mapping back to its clock coordinates.
 let result=!install&&supportedTray(before)?clearTrayFirst(levels,row=>row[0]):levels;
 if(install){
  result=bridgeBeforeBolts(levels.reverse(),row=>row[0]);
  if(!waves.some(w=>w.id===fanFrameId)){
   const raised=waves.some(w=>w.id===fanPrepId&&w.spans?.some(s=>s.key==='guide'));
   result=inPlaceFanOrder(result,row=>row[0],raised);
  }
  result.reverse();
 }
 // A round trip around an in-place DIMM pass must span the entire
 // vertical stroke. In the normal deck sequence DIMMs come after stow.
 if(waves.some(w=>w.id.startsWith('dimm-'))&&waves.some(w=>w.id.startsWith('unstow-'))&&
    waves.some(w=>w.id.startsWith('stow-'))&&!waves.some(w=>w.id==='daughter-1')){
  const at=result.findIndex(([stage])=>stage==='stow');
  const [stow]=result.splice(at,1);
  result.splice(result.findLastIndex(([stage])=>stage==='dimm')+1,0,stow);
 }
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
   // The outer J18 is picked up first. On refit the clock runs
   // backwards, so the inner J17 is parked before J18 crosses it.
   if(stage==='stow'||stage==='unstow'||stage==='prepark'){
    const order=stage==='stow'?1:-1;
    return [...bank].sort((a,b)=>order*(Number(a.id.split('-')[1])-Number(b.id.split('-')[1]))).map(peer=>({peers:[peer]}));
   }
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
   // A single SFP stroke still includes the free travel from the fully
   // withdrawn cage position to the assigned pocket, in both directions.
   const optic=stage==='optics'&&spans.find(s=>s.key?.startsWith('optic'));
   const paddle=optic&&{clear:optic.until,park:install?.465:.552};
   const to=partial&&!spans.some(s=>s.key==='ssd')?Math.max(paddle?.park??0,...spans.map(s=>s.until)):end;
   const stroke=partial?Math.max(360,span*(to-from)/(end-start)):span;
   // Frame the mechanism before the first latch moves. Both the camera
   // and the stroke use playback time, including after a speed change.
   const approach=route?cablePanMs:role==='rest'?430:560;
   const ms=Math.min(2000,approach+stroke*(role==='rest'?.74:1));
   const step={level,stage,name,peers:active,role,bankEnd,route,from,to,approach,start:duration,end:duration+ms,spans,
    begin:duration+(install?0:approach),finish:duration+ms-(install?approach:0)};
   if(paddle)step.paddle=paddle;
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
 // Keep the actual steps too. Carry and inspection actions may not
 // change a single joint, and one carrier step can include eight plugs.
 const flags=Object.entries(op.flags??{});
 if(!op.move&&flags.length&&flags.every(([key,value])=>(q.flags[key]||0)===value))return;
 // The single-item shortcut can start midway through another service
 // operation. Check the proposed strokes against the same interlocks as
 // a manual click before publishing any of the simulated state.
 if(log.validate&&!log.blocked&&(op.move||flags.length)){
  const cableEnd=op.park?op.key:op.cableDirect?cableBySurface.get(op.key)?.flag:null;
  log.blocked=ov({...q,selected:op.part,busy:true,playing:op,cableEnd,fastKey:null,patch:null});
 }
 (log.steps??=[]).push(op);
 for(const [key,value] of flags){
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
// A returning harness can still have a card or backplane on the mat.
// Never pulse a latch or insert a plug against an absent mating surface.
function missingSocket(q,id){
 if(upperLeads.includes(id)&&!daughterAnchored(q))return id+'/pull';
 if(lowerLeads.includes(id)&&q.removed.has('daughter-1'))return id+'/pull';
 if(withRaid&&raidLeads.includes(id)&&(q.removed.has(raidId)||q.cursor[raidId]))return id+'/lift';
 if(q.removed.has(frontFrameId))return bpEnds.get(id)?.flag;
}
function refitSupportedEnds(q,id,missing,log){
 if(q.removed.has(id))applyBatchAction(q,procedures.get(id).ops.find(op=>op.move===-1),log);
 const ends=cableByPart.get(id).filter(e=>e.flag!==missing).sort((a,b)=>a.insert.index-b.insert.index);
 for(const {flag} of ends)runPort(q,socketJobs.get(flag),true,log);
 q.cursor={...q.cursor,[id]:cableRemovalIndex(id,q.flags)};
}
// A partially prepared part can be returned to the mat while its host
// is absent. Undo only the alignment and any bench-side changes. Never
// put a GPU or a drive into an empty chassis just to remove it again.
function restoreBenchPart(q,id,pr,log){
 const lift=pr.ops.find(op=>op.move===1);
 if(!onMat(q,id))applyBatchAction(q,{...lift,flags:{...lift.flags,[id+'/seat']:0}},log);
 for(const op of pr.ops.slice(lift.index+1,pr.split)){
  if(op.accessory)continue;
  if(Object.entries(op.flags).some(([key,value])=>(q.flags[key]||0)!==value))applyBatchAction(q,op,log);
 }
 q.cursor={...q.cursor,[id]:pr.split};
}
function resolveBatch(q,ids,install,groups,links,keepDisks=false,log,requested=ids,openPorts=new Map()){
 const order=serviceGraph(groups,links);
 const loan=borrowParked(q,ids,install);
 for(const job of loan.slice().reverse())runPort(q,job,true,log);
 // Split only the card's refit. The first pass removes the temporary
 // fillers and seats the pair. The second uses the same screws after NVLink.
 const refit=install&&order.reverse().flatMap(node=>node.name==='gpu'?[node,{...node,name:'gpuBolts'}]:node);
 let rows=install?bridgeBeforeBolts(refit,node=>node.name):order;
 if(install&&!q.removed.has(fanFrameId))rows=inPlaceFanOrder(rows,node=>node.name,q.flags[fanGuide]);
 if(!install&&needsFrontGap(q,ids)&&supportedTray(q))rows=clearTrayFirst(rows,node=>node.name);
 for(const node of rows){
  if(node.name==='cooling'){
   for(const id of captiveFanIds)if(ids.has(id)&&captiveReady(q,id)&&!!q.cursor[id]===install)
    applyBatchAction(q,procedures.get(id).ops[+install],log);
   continue;
  }
  // A complete loom leaves before the tray. A retained loom only
  // moves its released card end, leaving the drive and fan bank intact.
  // The two loose card plugs can have been retrieved independently
  // while the board was on the mat. Clear them before the deck descends.
  if(node.name==='prepark'){
   if(install&&ids.has('daughter-1')&&q.removed.has('daughter-1'))
    for(const job of parkJobs)if(q.flags[job.id+'/lift'])runPort(q,job,false,log);
   continue;
  }
  if(node.name==='unstow'){
   if(!install&&needsFrontGap(q,ids))for(const job of parkJobs.slice().reverse())runPort(q,job,true,log);
   continue;
  }
  if(node.name==='stow'){
   for(const job of install?parkJobs.slice().reverse():parkJobs){
    if(!q.flags[job.id+'/lift'])continue;
    const frameBack=movesFanFrame(q,ids,true);
    const trayDone=ids.has('daughter-1')&&!openPorts.get(job.flag)?.parkedBeforeTray;
    if(install?ids.has(job.flag)||trayDone||ids.has(raidId)||frameBack:ids.has(job.flag)&&!ids.has(job.id))
     runPort(q,job,install,log);
   }
   continue;
  }
  const prep=node.name==='support';
  // Replay the same cable layers as the workbench. A socket or a
  // partial refit must see the lower lead already in its channel.
  // A manually reconnected 39B can be in the way of a returning 40.
  // Borrow only that plug, and return it after the lower bundle is routed.
  const liftFeed=install&&node.name==='bp'&&q.removed.has(lowerFeedId)&&holdsLowerFeed(q)&&
   (ids.has(lowerFeedId)||ids.has(lowerFeedId+'/carry'));
  const feedJob=liftFeed&&socketJobs.get(upperFeedPort);
  if(feedJob)runPort(q,feedJob,false,log);
  const members=node.name==='bp'&&install?node.ids.slice().reverse():node.name==='signal'?signalLayers(node.ids,install).flat():
   node.name==='under'?(install?lowerLeads.slice().reverse():lowerLeads):node.ids;
  for(const id of prep?['daughter-1']:members){
   if(id===inletId&&install&&!ids.has(id)&&ids.has(inletRouteKey)){
    const route=procedures.get(id).ops.find(op=>!op.remove&&op.key===inletRouteKey);
    if(q.flags[inletRouteKey]&&!inletBlock(q,route))applyBatchAction(q,route,log);
    continue;
   }
   const missing=install&&missingSocket(q,id);
   if(missing){
    if(ids.has(id)){
     refitSupportedEnds(q,id,missing,log);
     continue;
    }
    ids.delete(missing);
   }
   if(!ids.has(id)||install&&yLeads.includes(id)&&!q.removed.has(id)){
    requestedPorts(q,id,ids,install,log);
    if(!ids.has(id))continue;
   }
   if(id===inletId){
    for(const op of splitOps(inletId,!install)){
     if(!!q.flags[op.key]!==install)continue;
     if(inletBlock(q,op))break;
     applyBatchAction(q,op,log);
    }
    continue;
   }
   const pr=procedures.get(id);if(!pr)continue;
   if(id==='ocp-1'){
    resolveOcp(q,install,log,sfpUnits.some(e=>requested.has(e.optic)));
    continue;
   }
   const board=id==='daughter-1';
   if(board&&!install&&!prep&&ids.has(traySupportKey))continue;
   let j0=q.cursor[id]||0;
   // A rear card may still be fixed, with individual ports mid-refit.
   // Resolve only the outstanding sockets in the requested direction.
   if((j0||loosePort(q,id))&&rearSecured(q,id)){
    j0=rearProgress(q,id,q.flags,install);
    q.cursor={...q.cursor,[id]:j0};
   }
   if(!install&&j0>pr.split){
    const mount=looseMounting(q,id);
    if(mount){
     j0=mount.prior+mount.keys.length;
     q.cursor={...q.cursor,[id]:j0};
    }
   }
   // An inspection or an abandoned grip cannot require opening a
   // closed lid and replacing hardware that has never moved.
   if(install&&j0&&onlyInspected(pr,j0)){
    q.cursor={...q.cursor,[id]:0};
    continue;
   }
   if(!install&&q.removed.has(id)&&j0>pr.split){
    const cpuAccess=id.startsWith('sink-')&&ids.has('cpu-'+id.slice(5));
    if(requested.has(id)||cpuAccess||!onMat(q,id))restoreBenchPart(q,id,pr,log);
    continue;
   }
   // A half-installed card may still be waiting for its partner and
   // bridges. Lift it directly without locking its ears or replugging it.
   if(!install&&id.startsWith('gpu-')&&!q.removed.has(id)&&j0>pr.split){
    const next=pr.ops.find(a=>a.move||!q.flags[a.key]&&(a.key!==id+'/clip'||!q.flags[id+'/plug']));
    q.cursor={...q.cursor,[id]:next.index};
   }
   if(id===fanFrameId&&!q.removed.has(id)&&j0){
    const next=fanFrameResume(q,install,openPorts);
    if(next!==j0)q.cursor={...q.cursor,[id]:next};
   }
   // Both procedures are symmetric. Reversing a partially loosened board
   // or bracket must not lift it or replay the plug before the inlet pass.
   if(id===frontFrameId||id===mainId){
    if(install&&!j0||!install&&!q.flags[inletRouteKey])continue;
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
   // If the piece has never left its seat, only reverse the actual
   // fasteners, catches and outer connectors. No bench transfer or
   // protective filler is involved. Assemblies with a supported stage
   // and cards sharing bridges use their own intermediate targets.
   if(install&&j0&&j0<pr.split&&!q.removed.has(id)&&!board&&
      ![mainId,frontFrameId,fanFrameId].includes(id)&&!id.startsWith('wire-')&&!id.startsWith('gpu-')){
    const seat=pr.ops.find(op=>op.move===-1);
    for(const op of pr.ops.slice(seat.index+1))
     if(Object.entries(op.flags).some(([k,v])=>(q.flags[k]||0)!==v))applyBatchAction(q,op,log);
    q.cursor={...q.cursor,[id]:0};
    continue;
   }
   const seatCard=install&&node.name==='gpu',stop=seatCard?pr.ops.findIndex(gpuRefitBolt):0;
   if(seatCard&&(!j0||j0>=stop))continue;
   if(install&&node.name==='gpuBolts'&&gpuRefitBolt(pr.ops[j0])&&missingGpuBridge(q,+id.slice(4)))continue;
   if(seatCard&&j0<pr.split&&cardSeated(q,id)){
    q.cursor={...q.cursor};
    resumeSeatedGpu(id,q.cursor,q.flags);
    continue;
   }
   if(board){
    // Reverse only completed strokes on a seated or supported board.
    // fastBatchOp resolves the actual loose holes, even out of order.
    if(prep&&j0&&!q.removed.has(id)&&(j0<pr.split)===install)q.cursor={...q.cursor,[id]:pr.ops.length-j0};
    if(!install&&prep&&j0>=6&&j0<=7)continue;
    if(install&&!prep&&(j0<7||j0>=9))continue;
   }
   const waitForCard=install&&yLeads.includes(id)&&!cardReady(q,harness[+id.slice(5)-1].device);
   // Access to the backplane only needs the complete carriers withdrawn.
   // Preserve drives and their fasteners unless the user explicitly strips them.
   const carrier=keepDisks&&id.startsWith('drive-');
   const parked=carrier?pr.ops.findIndex(a=>a.key===id+'/bench')+1:0;
   // JSLOT1 is clear as soon as the board lifts out. Its three screws
   // stay put unless stripping the bracket is itself a requested step.
   const riserLoan=id==='riser-1'&&!requested.has(id+'/bracket');
   const liftOnly=riserLoan?pr.ops.findIndex(a=>a.move===1)+1:0;
   if(riserLoan&&!install&&onMat(q,id))continue;
   if(id==='riser-1'&&install&&onMat(q,id)&&j0<pr.split){
    const first=pr.ops.findIndex(a=>!a.remove&&a.key===id+'/seat');
    // A prior manual turn may have released a subset of the three screws.
    q.cursor={...q.cursor,[id]:first-fastHardware.parts.get(id).list.filter(a=>q.flags[a.key]).length};
   }
   if(carrier&&!install&&onMat(q,id)&&j0>=parked)continue;
   if(carrier&&install&&j0===parked&&pr.split>parked)q.cursor={...q.cursor,[id]:pr.ops.findLastIndex(a=>a.key===id+'/bench')};
   // The board plug belongs to the separate fanPlug pass. Never reconnect
   // it during a bench refit, even if the rest of the cage is staying out.
   const fanLead=install&&fanLoomIds.includes(id),onFrame=fanLead&&q.removed.has(fanFrameId);
   if(onFrame&&!q.removed.has(id)&&!q.flags[id+'/pull']&&!q.flags[id+'/lock/b'])continue;
   if(fanLead&&!q.flags[fanGuide]&&fanFrameUnfixed(q))continue;
   // Finishing the side screws must not reinsert an independent plug
   // through a vacant bay. Closing that bay or refitting the loom must.
   if(fanLead&&!onFrame&&fanHeaderAccessible(q,id)&&!ids.has(fanAccessFan(id))&&
      !requested.has(id)&&!ids.has('cover-1'))continue;
   const target=install?(onFrame?1:board&&!prep?9:waitForCard?10:stop):prep?6:carrier?parked:liftOnly||pr.split;
   // Reconnecting the two board plugs in a nonstandard order can
   // leave the cursor on an already seated branch. Never step past
   // it into the GPU plug until the card and ear screws are ready.
   if(waitForCard&&!q.removed.has(id)&&!q.flags[id+'/lift']&&!q.flags[id+'/liftB']){
    if(j0>2&&j0!==target)q.cursor={...q.cursor,[id]:target};
    continue;
   }
   if(install&&yLeads.includes(id)&&j0>0&&j0<=2){
    for(const op of pr.ops.slice(-2))applyBatchAction(q,op,log);
    continue;
   }
   for(let n=0;n<=pr.ops.length&&(q.cursor[id]||0)!==target;n++){
    const j=q.cursor[id]||0,op=fastBatchOp(q,pr.ops[j]);
    applyBatchAction(q,op.fanPlugs?fanFrameOperation(q,op,openPorts):cableBatchOp(q,op,install),log);
   }
  }
  if(feedJob)runPort(q,feedJob,true,log);
 }
 for(const job of loan)runPort(q,job,false,log);
}
// A visual check advances the lesson cursor without moving hardware.
// Such a part still belongs to the group that actually takes it out.
function onlyInspected(pr,i){
 return !!pr&&i<pr.split&&pr.ops.slice(0,i).every(a=>!a.move&&!Object.keys(a.flags??{}).length);
}
function untouchedPart(s,id){
 if(id===frontFrameId)return frontFrameFixed(s);
 // A bracket job unplugs only the rear end. If a subsequent motherboard
 // job takes out the whole feed, it still owns that automatic removal.
 if(bpEnds.has(id)&&s.autoParts.has(bpEnds.get(id).flag)&&!s.flags[id+'/lift']&&!s.flags[id+'/clipA'])return true;
 return !s.cursor[id]||onlyInspected(procedures.get(id),s.cursor[id]);
}
// A stationary part can be borrowed during the first screw run. The
// CX-7 and heat sinks first release an independently serviced plug.
function looseMounting(s,id){
 const i=s.cursor[id],h=fastHardware.parts.get(id);
 if(!i||!h||s.removed.has(id))return;
 const plug=(id==='nic-1'||id.startsWith('sink-'))&&s.flags[id+'/plug']&&cableByCode.get(id+'/plug');
 const prior=plug?plug.pull.index+1:0,first=h.runs.get(prior);
 if(!first||first.spare)return;
 const keys=first.steps.filter(a=>s.flags[a.flag]).map(a=>a.flag);
 if(!keys.length)return;
 const refit=h.runs.get(h.list[0].turn[0].index);
 const end=i>h.pr.split?refit.start+refit.steps.length:0;
 if(i===(end?end-keys.length:prior+keys.length))return {keys,end,prior};
}
// A borrowed part goes back into its original seat. Omit the screw
// strokes that were already undone, unless access is about to close.
function retainLooseMounts(q,borrowed,autoParts,log){
 const omitted=new Set();
 for(const [id,{keys,end,prior}] of borrowed){
  if(autoParts.has(id))continue;
  borrowed.delete(id);
  if(q.removed.has(id)||(q.cursor[id]||0)!==prior)continue;
  for(const key of keys){
   const trial={...q,selected:id,fastKey:key,cableEnd:null};
   const op=currentOp(trial);
   if(op?.flags[key]!==1||ov(trial))continue;
   const next={...trial,...operate(trial,op)};
   // A drive or backplane plug needs at least one fixing on the bracket
   // before it can be pushed in. Do not omit that last screw stroke.
   if(id===frontFrameId&&frontFrameLoose(next)&&log.steps?.some(pressesBackplane))continue;
   q.cursor=next.cursor;q.flags=next.flags;
   // The same screw may have held a temporary slot filler. Preserve
   // the release of that filler and omit only the final tightening.
   const strokes=log.get(key);
   if(strokes?.at(-1)?.value===0){
    omitted.add(strokes.pop().op);
    if(!strokes.length)log.delete(key);
   }
  }
  if(end&&q.cursor[id]>prior)q.cursor[id]=end-(q.cursor[id]-prior);
 }
 if(omitted.size)log.steps=log.steps.filter(op=>!omitted.has(op));
}
// Borrowing a card can change the next operation on its Y lead, and
// borrowing one socket can change the direction of the other socket.
function touchesLead(ids,id){
 return ids.has(id)||cableByPart.get(id).some(e=>ids.has(e.flag)||ids.has(e.flag.split('/')[0]));
}
function portPattern(s,id){
 return cableByPart.get(id).filter(e=>s.flags[e.flag]).map(e=>e.flag).join();
}
function borrowedLead(s,autoParts,id,prior){
 if(touchesLead(autoParts,id))return true;
 // Removing the paired H100 explicitly also releases the 16-pin end.
 // Keep the independent 8-pin job until the card can take its plug back.
 return yLeads.includes(id)&&s.removed.has(harness[+id.slice(5)-1].device)&&prior.pattern!==portPattern(s,id);
}
// A deliberate change on the mat supersedes the original parking choice.
function takeParking(s,op){
 const ports=new Map(s.openPorts);
 if(op.remove&&onMat(s,'daughter-1'))ports.set(op.key,{parkedBeforeTray:true});
 else ports.delete(op.key);
 return ports;
}
// Only plugs left loose before the first lift belong to the empty bay.
// The other plugs come off for transit and must follow the frame back.
function liftFanHeaders(s,open=new Map(s.openPorts),requested){
 if(s.flags[fanGuide]||s.removed.has(fanFrameId))return open;
 for(const id of fanLoomIds){
  if(!s.flags[id+'/lift']||!fanHeaderAccessible(s,id)||requested?.has(id)||requested?.has(fanAccessFan(id)))continue;
  open.set(id+'/lift',{fanBay:true});
 }
 return open;
}
// The frame and tray can also come home one manual stroke at a time.
function settleBorrowedPorts(s){
 if(!s.openPorts?.size)return;
 const ports=s.openPorts;
 for(const [flag,prior] of ports){
  if(prior?.module){
   if(s.flags[flag])continue;
  }else if(prior?.fanBay){
   const wire=flag.split('/')[0];
   if((s.removed.has(fanFrameId)||s.flags[fanGuide])&&s.flags[flag]&&!s.removed.has(wire)&&fanHeaderAccessible(s,wire))continue;
  }else if(prior?.parkedBeforeTray){
   if(!daughterAnchored(s)||!s.flags[flag]&&s.removed.has(fanFrameId))continue;
  }else continue;
  if(s.openPorts===ports)s.openPorts=new Map(ports);
  s.openPorts.delete(flag);
 }
}
// An automatic removal may borrow a card or an entire cable after a
// user unplugged just one end. Keep that independent job with the host.
function manualPorts(s,ids,requested,install,autoParts){
 const open=new Map();
 if(requested.has('cover-1'))return open;
 if(!install&&ids.has(fanFrameId))liftFanHeaders(s,open,requested);
 // A tray pass temporarily straightens even a deliberately parked lead.
 // An earlier job may have parked just J17, or both J17 and J18.
 for(const {id,flag} of parkJobs){
  if(requested.has(id))continue;
  const withoutFrame=s.removed.has(fanFrameId),prior=s.openPorts?.get(flag);
  // A plug already parked for tray access can stay put when the
  // daughterboard lands. This also covers an earlier frame loan.
  const parkedBeforeTray=prior?.parkedBeforeTray||!install&&ids.has('daughter-1')&&
     !s.removed.has('daughter-1')&&(s.openPorts?.has(flag)||s.flags[flag]&&!autoParts.has(flag));
  // If the fan frame was already on the mat there is no frame refit
  // to wait for before parking the returned lead. Do not preserve a
  // parking stroke that was itself borrowed for an earlier tray job.
  const returnWithLead=!install&&withoutFrame&&s.flags[flag]&&!autoParts.has(flag)&&ids.has(id);
  if(parkedBeforeTray||returnWithLead)open.set(flag,{parkedBeforeTray,returnWithLead:returnWithLead||prior?.returnWithLead});
  else if(needsFrontGap(s,ids,install)&&s.flags[flag]&&!autoParts.has(flag)||
     withoutFrame&&s.openPorts?.has(flag))open.set(flag,prior??null);
 }
 for(const [id,ends] of cableByPart){
  if(requested.has(id)||captiveFanIds.includes(id)&&requested.has(inletId))continue;
  for(const {flag} of ends){
   if(!s.flags[flag])continue;
   const host=flag.split('/')[0];
   if(requested.has(host))continue;
   const prior=s.openPorts?.get(flag);
   if(fanLoomIds.includes(id)){
    if(prior?.fanBay&&fanHeaderAccessible(s,id)&&!requested.has(fanAccessFan(id)))open.set(flag,prior);
    continue;
   }
   if(prior&&borrowedLead(s,autoParts,id,prior)){
    open.set(flag,prior);continue;
   }
   // Both 8-pin branches may have just been reconnected with the
   // card still on the mat. Remember that insertion direction without
   // borrowing the missing card or reserving its 16-pin plug.
   if(!install&&ids.has(id)&&yLeads.includes(id)&&s.cursor[id]===10&&
      !s.removed.has(id)&&s.removed.has(host)&&!s.autoParts.has(host)){
    open.set(flag,{pattern:portPattern(s,id),index:s.cursor[id],waitForCard:true});
    continue;
   }
   // A prior socket in this same pass can already have borrowed its host.
   // All plugs that were loose on entry still belong to the user.
   if(autoParts.has(flag)||s.autoParts.has(host)||s.removed.has(host)||s.removed.has(id))continue;
   if(host.startsWith('gpu-')&&!cardReady(s,host))continue;
   if(host.startsWith('sink-')&&!captiveReady(s,id)&&!looseMounting(s,host))continue;
   if(id===inletId&&s.flags[inletRouteKey])continue;
   if(!install&&!touchesLead(ids,id))continue;
   const priorPort={pattern:portPattern(s,id),index:s.cursor[id]||0,hostIndex:s.cursor[host]||0};
   if(id==='ocp-1'){
    const {optic,bail}=sfpUnits.find(unit=>unit.plug===flag);
    priorPort.module={off:!!s.flags[optic],open:!!s.flags[bail]};
   }
   open.set(flag,priorPort);
   if(!install){
    if(ids.has(host))autoParts.add(host);
    if(ids.has(id))autoParts.add(id);
   }
  }
 }
 return open;
}
function openAccess(s,id,open){
 if(s.removed.has(id))return [id];
 // A seated board or bracket with a loose screw is not a removal
 // request. Secure just the holes a returning part would cover below.
 if(id===frontFrameId||id===mainId&&mainSeated(s))return ['cover-1'];
 if(open.has(id+'/plug')&&(id.startsWith('gpu-')||id.startsWith('sink-')))return ['cover-1'];
 const loose=cableByPart.get(id)?.filter(e=>open.has(e.flag));
 if(!loose?.length)return [id];
 return loose.filter(e=>!e.link).map(e=>socketJobs.has(e.flag)?e.flag:'cover-1');
}
// Decide against the completed support and card positions. The return
// may close the last opening to a plug, in which case it must be seated.
// An omitted insertion gets no joint track in the animation.
function keepOpen(q,open,log){
 const unsupported=new Set([...bpEnds.keys(),...raidLeads,...lowerLeads,...upperLeads].map(id=>missingSocket(q,id)).filter(Boolean));
 const omitted=new Set();
 for(const flag of new Set([...open.keys(),...unsupported])){
  if(parkJob(flag)||open.get(flag)?.waitForCard||open.get(flag)?.fanBay)continue;
  const e=cableByCode.get(flag);
  if(q.flags[flag]||q.removed.has(e.id))continue;
  // Reuse the single-end cursor rules on a scratch state. No physical
  // unplug is scheduled. With no mating part the end must stay loose.
  const trial={...q,selected:e.id,cableEnd:flag,fastKey:null};
  Object.assign(trial,operate(trial,{...e.pull,cableDirect:true}));
  if(!unsupported.has(flag)&&ov(trial))continue;
  q.flags=trial.flags;q.cursor=trial.cursor;
  const module=open.get(flag)?.module;
  if(module){
   const {optic,bail,insert,open:unlatch}=sfpUnits.find(unit=>unit.plug===flag);
   // A borrowed card does not take a loose transceiver off the mat.
   if(module.off){
    q.flags[optic]=1;log.delete(optic);omitted.add(insert.key);
    if(module.open){q.flags[bail]=1;log.delete(bail);omitted.add(bail)}
   }else if(module.open)applyBatchAction(q,unlatch,log);
  }
  log.delete(flag);
  omitted.add(e.insert.key);
  if(e.catchKey)omitted.add(e.catchKey);
 }
 // Some MCIO harnesses are carried by the very shell which stays
 // unplugged. Keep that transfer but drop the omitted socket stroke.
 if(omitted.size&&log.steps)log.steps=log.steps.filter(op=>op.move||!omitted.has(op.key));
}
// Only groups and stripped presets include the bench-side components.
// A single-item request and every borrowed carrier stop at the lift.
function includeBenchParts(goals){
 if(goals.has('ocp-1'))for(const unit of sfpUnits)goals.add(unit.optic);
 if(goals.has('riser-1'))goals.add('riser-1/bracket');
}
// Resolve a request without changing the workspace. A local menu can then
// offer exactly the same validated plan that will run when it is pressed.
function planDeskBatch(state,mode,kind,member=null){
 if(state.rack||state.busy||state.step!==null)return;
 if(mode!=='out'&&mode!=='back')return;
 // Selecting a group lets go of a momentary latch. Ownership, hand
 // clearance and the work list must all see that same released state.
 const start=parkedSession(state);
 const install=mode==='back';
 const groups=deskGroups(),all=groups[0].ids,active=groups.find(g=>g.kind===kind);
 if(!active||member&&!active.ids.includes(member))return;
 const log=new Map();
 log.validate=!!member;
 const wiring=kind==='wire'&&!member;
 const requested=new Set(member?[member]:kind==='all'&&mode==='out'?active.ids.filter(servicePart):active.ids);
 if(wiring||kind==='all')requested.add(inletId);
 const ids=new Set(requested);
 if(!member)includeBenchParts(requested);
 const q={...start};
 const autoParts=new Set(start.autoParts),waitingCards=new Set();
 const borrowedMounts=new Map([...(start.borrowedMounts??[])].filter(([id])=>
  autoParts.has(id)&&!requested.has(id)&&!(install&&requested.has('cover-1'))));
 // A cable batch unplugs the two captive tails but leaves the coolers in
 // place. A subsequent CPU operation may still own the cooler removal.
 let tailsOut=start.tailsOut;
 if(wiring)tailsOut=!install;
 if(kind==='all'||kind==='sink')tailsOut=false;
 if(Object.keys(disconnected).some(k=>start.flags[k]!==1))return {reason:'先完成四路交流断电。'};
 const links=deskLinks(groups);
 // A partially inserted fan has to settle before its frame can move.
 // Each upper fan also closes the hand opening for the lower row's
 // motherboard plug. Only take the loose ends in this particular opening.
 if(install&&member===fanFrameId){
  for(const id of fanFrameModules)if(start.flags[id+'/seat'])ids.add(id);
 }
 if(install&&fanFrameModules.includes(member)&&!start.removed.has(fanFrameId)){
  if(fanFrameUnfixed(start))ids.add(fanFrameId);
  for(const id of fanLoomIds)
   if(fanAccessFan(id)===member&&start.flags[id+'/lift'])ids.add(id);
 }
 extendBatch(ids,links,install,install?start:undefined);
 // No card-end parking is needed when the tray is already on the mat.
 // A separate frame job may still be holding those plugs out of the way.
 if(!install&&start.removed.has('daughter-1'))for(const job of parkJobs)ids.delete(job.flag);
 const openPorts=manualPorts(start,ids,requested,install,autoParts);
 // Refit a requested bracket up to its last reachable step. Its captive
 // lead must wait if the motherboard is still being serviced separately.
 // A probe coiled by hand before this job stays on the carrier.
 if(install&&kind==='bpframe'&&mainSeated(start)&&(!start.flags[inletRouteKey]||autoParts.has(inletId)))ids.add(inletId);
 if(!install){
  // A later group install may restore an automatically moved brace,
  // bridge or lid, but must leave previously detached parts on the mat.
  for(const id of ids){
   if(id===traySupportKey)continue;
   if((socketJobs.has(id)||parkJob(id))&&
      (start.flags[id]||ids.has(serviceOwner(id))||start.removed.has(serviceOwner(id))))continue;
   if(id===inletId&&start.flags[inletRouteKey]&&!requested.has(id))continue;
   const loose=looseMounting(start,id);
   if(requested.has(id))autoParts.delete(id);
   else if(loose){
    if(id===fanFrameId)loose.vacant=fanFrameModules.filter(k=>onMat(start,k));
    borrowedMounts.set(id,loose);autoParts.add(id);
   }
   else if(!start.removed.has(id)&&(untouchedPart(start,id)||onlyConnectors(start,id)||socketOnly(start,id)||
     id.startsWith('gpu-')&&cardSeated(start,id)||
     id==='ocp-1'&&rearSecured(start,id)||
     start.tailsOut&&id.startsWith('sink-')&&start.cursor[id]===1||
     yLeads.includes(id)&&start.flags[harness[+id.slice(5)-1].device+'/plug']))autoParts.add(id);
  }
 }else{
  // An automatic part stays out while a different unfinished group
  // still needs access. A shared card-end plug follows its GPU.
  const waiting=all.filter(id=>{
   // Once a lower feed is being routed, keeping the entire upper
   // card bank out no longer protects either loose, reachable plug.
   if(ids.has(id)||autoParts.has(id)||ids.has(id+'/carry'))return false;
   if(start.removed.has(id))return true;
   if(untouchedPart(start,id))return false;
   if(socketOnly(start,id)&&cableByPart.get(id).every(e=>!start.flags[e.flag]||autoParts.has(e.flag)))return false;
   if(fanOnFrame(start,id)&&fanLoomIds.includes(id)&&!start.flags[id+'/pull']&&!start.flags[id+'/lock/b'])return false;
   if(wiring&&id.startsWith('sink-')&&start.cursor[id]===1)return false;
   if(yLeads.includes(id)&&[2,10].includes(start.cursor[id])){
    const gpu=harness[+id.slice(5)-1].device;
    if(ids.has(gpu)||autoParts.has(gpu)||start.removed.has(gpu))return false;
   }
   return true;
  });
  if(start.flags[inletKey]&&!ids.has(inletId)&&!autoParts.has(inletId))waiting.push(inletId);
  // A partially unplugged backplane feed needs access through the cover,
  // but does not require that the AIOM and SATA leads stay on the mat.
  // If a feed is already on the mat, keep its whole path clear until
  // the bracket is fixed again.
  const pendingAuto=new Set(autoParts);
  function includeAutomaticParts(){
   const unfinished=waiting.filter(id=>!ids.has(id));
   // An already borrowed cable need not stay on the mat to keep one
   // plug loose. Expand the physical plug, not its current mat location.
   const keepOut=extendBatch(new Set(unfinished.flatMap(id=>openAccess(start,id,openPorts))),links,false);
   // A partly fastened frame cannot support a cartridge operation in
   // the chassis. Finish any pending fan job on the stable work mat.
   // Bays already empty before the loan need no further work.
   const frame=borrowedMounts.get(fanFrameId);
   if(frame&&unfinished.some(k=>fanFrameModules.includes(k)&&!frame.vacant.includes(k)))keepOut.add(fanFrameId);
   for(const id of pendingAuto)if(!keepOut.has(id)){
    ids.add(id);
    pendingAuto.delete(id);
   }
  }
  includeAutomaticParts();
  // The GPU shortcut also restores the required bridges if a user
  // removed them by hand. Do not disturb a separate, untouched card pair.
  for(const id of ids)if(id.startsWith('gpu-')&&
    (!cardSeated(q,id)||q.flags[id+'/bolt-1']||q.flags[id+'/bolt1'])){
   const i=+id.slice(4),mate='gpu-'+(i%2?i+1:i-1);
   const missingMate=!ids.has(mate)&&!cardSeated(q,mate);
   const bridges=gpuBridges(i);
   // Return borrowed cards to their slots, but do not reclaim a bridge
   // that was deliberately left on the mat before the service job.
   if(start.autoParts.has(id)&&!requested.has(id)&&!requested.has('cover-1')&&!requested.has('brace-1')&&
      (missingMate||bridges.some(k=>!ids.has(k)&&start.removed.has(k)))){
    waitingCards.add(id);
    continue;
   }
   // A single requested card can be seated without its partner. Leave
   // the retention screws and power open until the bridges can be fitted.
   if(missingMate&&id===member){waitingCards.add(id);continue}
   if(missingMate){ids.delete(id);continue}
   for(const bridge of bridges)ids.add(bridge);
  }
  // A previously separate bridge job may now finish with the cards.
  // Recheck whether anything still needs the automatically opened lid.
  if(waiting.some(id=>ids.has(id)))includeAutomaticParts();
  // Refitting one card may close the last approach to an unplugged
  // 8-pin branch. Refit that socket alone, leaving the other job intact.
  for(const w of yLeads)if(!start.removed.has(w)){
   const loose=[w+'/lift',w+'/liftB'].filter(k=>start.flags[k]);
   if(!loose.length)continue;
   if(requested.has(w)||requested.has('cover-1'))for(const flag of loose)ids.add(flag);
   else ids.delete(w);
  }
  for(const flag of yBranchesUnder(start,ids))ids.add(flag);
  // An automatic lid must wait for a deliberately loose, accessible
  // branch. An explicit lid refit, on the other hand, closes all sockets.
  if(ids.has('cover-1')&&!requested.has('cover-1')&&yLeads.some(w=>!ids.has(w)&&
    [w+'/lift',w+'/liftB'].some(flag=>start.flags[flag]&&!ids.has(flag))))ids.delete('cover-1');
  // A board or bracket may still be seated with individual screws out.
  // Close only holes hidden by this refit. Reuse the manual reverse turn
  // to preserve out-of-order screw counts and the user's other loose holes.
  if(!requested.has('cover-1'))for(const owner of [mainId,frontFrameId]){
   const seated=owner===mainId?mainSeated(start):!start.removed.has(owner);
   if(!seated||!start.cursor[owner]||requested.has(owner))continue;
   ids.delete(owner);
   const over=owner===mainId?mainBoltOwners:frontBoltOwners;
   // A drive or backplane plug needs one anchor against insertion force.
   // A returning fan assembly will already require the four feet below.
   const anchor=owner===frontFrameId&&frontFrameLoose(start)&&
    !(ids.has(fanFrameId)&&start.removed.has(fanFrameId))&&
    (frontTrays.some(k=>ids.has(k)&&start.removed.has(k))||
     frontSockets.some(({id,flag})=>start.flags[flag]&&!openPorts.has(flag)&&(ids.has(id)||ids.has(flag))));
   for(const {key,turn} of fastHardware.parts.get(owner).list){
    if(!q.flags[key]||!over(turn[0]).some(k=>ids.has(k)&&start.removed.has(k))&&!(anchor&&frontFrameLoose(q)))continue;
    const op=currentOp({...q,selected:owner,fastKey:key,cableEnd:null});
    applyBatchAction(q,op,log);
   }
   if(q.cursor[owner])ids.delete('cover-1');
  }
  if([...openPorts.keys()].some(k=>!cableByCode.get(k)?.link))ids.delete('cover-1');
  if(waitingCards.size){ids.delete('brace-1');ids.delete('cover-1')}
  for(const id of ids)if(!waitingCards.has(id))autoParts.delete(id);
 }
 // Restoring an entire loom from the mat overlaps the tray's hand space,
 // even when there is no parked card plug left in the chassis.
 if(install&&!ids.has('daughter-1')&&trayInHand(start)&&
    storagePorts.some(({id,flag})=>start.removed.has(id)&&(ids.has(id)||ids.has(flag))))
  return {reason:'先将子板放平并锁定，或移至工作台，再从前缘布放数据线。'};
 if(!ids.has('daughter-1')&&supportedTray(start)&&(needsFrontGap(start,ids,install)||borrowParked(start,ids,install).length))
  return {reason:'先将子板放平并锁定，或移至工作台，再取回理开的阵列卡端线束。'};
 // A partly inserted fan has no independent support. On a bench refit
 // the fan pass may finish seating it before the frame travels.
 if(movesFanFrame(start,ids,install)){
  const aligning=fanFrameAlignment(start);
  if(aligning&&(!install||fanFrameModules.some(id=>start.flags[id+'/seat']&&!ids.has(id))))
   return {reason:aligning,target:fanFrameModules.find(n=>start.flags[n+'/seat'])};
 }else if(fanFrameUnfixed(start)&&!ids.has(fanFrameId)&&fanFrameModules.some(id=>ids.has(id)&&start.removed.has(id)===install))
  return {reason:steadyFanFrame,target:fanFrameId};
 // Captive tails have no mat footprint. Their header pass belongs
 // inside the open chassis, after the lid leaves and before it returns.
 if(wiring)for(const id of captiveFanIds)ids.add(id);
 // Installing a loose SSD may require a complete trip out and back for
 // its empty carrier. Give the outward stroke its own physical endpoints.
 // Access-only groups (e.g. backplane service) keep the bay's contents.
 if(install&&!member&&(kind==='all'||kind==='drive')){
  const trays=emptyTrayPlan(start,kind,requested);
  if(trays)return trays;
 }
 resolveBatch(q,ids,install,groups,links,kind!=='all'&&kind!=='drive',log,requested,openPorts);
 if(install&&tailsOut&&!ids.has('cover-1')){
  for(const id of captiveFanIds)if(captiveReady(q,id)&&!q.cursor[id]&&ids.has(harness[+id.slice(5)-1].device))
   applyBatchAction(q,procedures.get(id).ops[0],log);
 }
 if(install){
  keepOpen(q,openPorts,log);
  retainLooseMounts(q,borrowedMounts,autoParts,log);
  // Another job may still hold the cage or S8. Once the cable is
  // back in its channel, keep only the missing end with that job.
  for(const id of [...bpEnds.keys(),...raidLeads,...lowerLeads,...upperLeads]){
   const flag=missingSocket(q,id);
   if(flag&&!q.removed.has(id)&&q.flags[flag]&&!openPorts.has(flag)&&
      (start.autoParts.has(id)||start.autoParts.has(flag))){
    autoParts.add(flag);
    // A previously borrowed tray end resumes the same directed step
    // after the motherboard loan, just as a socket-only pull would.
    if(cardLeads.includes(id)&&start.autoParts.has(flag)&&!q.flags[id+'/lift'])
     q.cursor={...q.cursor,[id]:cableReturnIndex(cableByPart.get(id),q.flags)};
   }
  }
  // If the card was already away, offer the first board branch again
  // instead of an impossible insertion into an absent GPU.
  for(const w of yLeads){
   const gpu=harness[+w.slice(5)-1].device;
   if(start.autoParts.has(w)&&!requested.has(w)&&q.removed.has(gpu)&&q.cursor[w]===10)
    q.cursor={...q.cursor,[w]:2};
  }
  for(const job of parkJobs){
   if(q.flags[job.flag])continue;
   // A front job can borrow a lead parked for a tray still on the mat.
   // Only that outstanding loan needs parking again with the frame away.
   const trayLoan=autoParts.has(job.flag)&&q.removed.has('daughter-1')&&
    start.removed.has(job.id)&&!q.removed.has(job.id);
   const shouldPark=trayLoan||(q.removed.has(fanFrameId)?
    openPorts.get(job.flag)?.returnWithLead:openPorts.has(job.flag));
   if(!shouldPark)continue;
   const trial={...q,selected:job.id,cableEnd:job.flag,fastKey:null};
   if(!parkingBlock(trial,job.id))runPort(q,job,false,log);
  }
 }
 for(const [flag,prior] of openPorts){
  if(prior?.fanBay)continue;
  if(parkJob(flag)){
   if(prior?.parkedBeforeTray&&!daughterAnchored(q))continue;
   if(!q.removed.has(fanFrameId)||q.flags[flag]&&(prior?.returnWithLead||prior?.parkedBeforeTray))openPorts.delete(flag);
   continue;
  }
  const {id}=cableByCode.get(flag),host=flag.split('/')[0];
  // The same loose plug can mean either “continue disconnecting” or
  // “resume insertion”. Restore that choice only for an exact socket match.
  if(rearSecured(q,id)){
   const back=prior.index>=procedures.get(id).split;
   q.cursor={...q.cursor,[id]:rearProgress(q,id,q.flags,back)};
  }
  if((id.startsWith('wire-')||id===inletId&&!q.flags[inletRouteKey])&&!q.removed.has(id)&&portPattern(q,id)===prior.pattern){
   q.cursor={...q.cursor,[id]:prior.index};
   if(!prior.waitForCard&&host.startsWith('gpu-')&&cardReady(q,host))q.cursor[host]=prior.hostIndex;
  }
  if(!q.flags[flag]||!borrowedLead(q,autoParts,id,prior))openPorts.delete(flag);
 }
 if(log.blocked)return {reason:log.blocked,inView:true};
 if(install&&member&&onMat(q,member))return {reason:'请先完成支撑部件的安装，再装回'+Dn(member)+'。'};
 // The graph also contains intermediate requests such as wire-39/carry.
 // Count physical transfers, not the subset with a matching graph key.
 const related=[...new Set([...start.removed,...q.removed])].filter(k=>
  !requested.has(k)&&start.removed.has(k)!==q.removed.has(k));
 const table=!install||[...q.removed].some(k=>k!=='cover-1');
 // The top view used to lay out an instant preset is only a preview.
 // Honour an explicit top-view choice like any other camera gesture.
 const view=kind==='all'||start.autoOverhead&&start.view==='top'?'iso':start.view;

 const waits=[];
 if(install){
  const inlet=kind==='bpframe'&&q.flags[inletKey]&&frontFrameFixed(q)&&inletBlock(q,procedures.get(inletId).ops[q.cursor[inletId]]);
  const fans=fanLoomIds.filter(w=>ids.has(w)&&q.flags[w+'/lift']);
  const cards=yLeads.filter(w=>ids.has(w)&&q.flags[harness[+w.slice(5)-1].device+'/plug']&&!cardReady(q,harness[+w.slice(5)-1].device)).length;
  if(inlet)waits.push('支架已固定，'+inlet);
  if(fans.length)waits.push(q.removed.has(fanFrameId)?
   '托回风扇架，落座前接回 '+fans.length+' 个风扇主板端插头':
   (fanFrameUnfixed(q)?'先锁紧风扇架两侧螺钉，再接回 ':'装回风扇前，请接回 ')+fans.map(w=>w.slice(5)).join('、')+' 号线的主板端插头');
  if(waitingCards.size){
   const first=+waitingCards.values().next().value.slice(4);
   const mate='gpu-'+(first%2?first+1:first-1);
   const missing=missingGpuBridge(q,first);
   if(missing)waits.push('H100 '+[...waitingCards].map(id=>id.slice(4)).join('、')+' 已入槽。'+
    '先装回'+Dn(cardSeated(q,mate)?missing:mate)+'。每对卡装齐三片 NVLink 桥后，再锁紧挡板并接回供电');
  }else if(cards)waits.push('固定 H100 后再接回 '+cards+' 个卡端');
  // A retry while the same plugs are inaccessible has no motion to play.
  if(waits.length&&deskSignature(q)===deskSignature(start))return {reason:waits.join('。')};
 }
 const message=waits.length?waits.join('。'):install?'已装回并复位紧固件':'已拆下并分类放好';
 const result=message+(related.length?'，另处理 '+related.length+' 件关联部件':'');
 const next={cursor:q.cursor,flags:q.flags,removed:q.removed,autoParts,openPorts,borrowedMounts,tailsOut:tailsOut&&!(install&&ids.has('cover-1')),table,view,nearWork:false,autoOverhead:false,batchKind:active.kind,
   patch:null,fastKey:null,cableEnd:null,selected:null,solo:false,exploded:false};
 return {next,log,related,install,table,result,member};
}
function deskBatch(mode,kind=re.batchKind,member=null){
 const plan=planDeskBatch(re,mode,kind,member);
 if(!plan)return;
 if(plan.reason)return we.notify(plan.reason,plan.inView);
 const {next,log,install,table,result,refitDrives}=plan;
 if(we.stage&&we.stage.dataset.webgl!=='unavailable'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const batchMotion={before:re,install,result,table,log,member,refitDrives};
  rn({...next,batchMotion,busy:true,table:true},false,true);
 }else{
  rn(next,false,true);
  if(refitDrives)deskBatch('back',refitDrives);
  else we.notify(result);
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
  const targets=new Set(ids);
  includeBenchParts(targets);
  resolveBatch(q,ids,false,groups,links,false,undefined,targets);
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
 pending=null;lastPress=-Infinity;
 const table=index>=2,view=table?'top':'iso';
 const remote=Object.fromEntries(Object.entries(re.flags).filter(([k])=>k.startsWith('patch/')));
 rn({...Na(),labels:re.labels,table,view,autoOverhead:table,cursor:{...s.cursor},flags:{...s.flags,...remote},removed:new Set(s.removed)},false,true);
 rs.view(view);we.notify('');
}
