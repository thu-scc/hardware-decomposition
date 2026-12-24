// Dependency order for the table shortcuts. The cursor and fastener states
// come from the exact same procedures as the individual training steps.
function deskGroups(){
 const groups=Nr.map(e=>({...e,ids:Eh(e).filter(id=>{
  const pr=procedures.get(id);return pr&&pr.ops.some(a=>a.move===1);
 })})).filter(e=>e.ids.length);
 const all=groups.flatMap(e=>e.ids);
 return [{kind:'all',name:'全部可拆部件',ids:all},...groups];
}
// Partway down a guide, the item is no longer on the mat. In that
// position it can be fully withdrawn or seated but not picked up twice.
function onMat(s,id){return s.removed.has(id)&&!s.flags[id+'/seat']}
// A socket may have been changed independently from the card procedure.
// In particular unplugging port 2 first leaves the sequential cursor at 0.
function loosePort(s,id){
 return cableByPart.get(id)?.some(e=>e.link&&(s.flags[e.flag]||s.flags[e.catchKey]));
}
function captiveReady(s,id){
 const host=harness[+id.slice(5)-1].device;
 return !s.removed.has(host)&&((s.cursor[host]||0)<=1||s.cursor[host]===procedures.get(host).ops.length-1);
}
function batchState(s,active){
 const {ids}=active;
 const count=ids.filter(id=>onMat(s,id)).length;
 const aligned=ids.filter(id=>s.removed.has(id)&&!onMat(s,id)).length;
 const held=ids.filter(id=>onMat(s,id)&&s.hand.has(id)).length;
 const tails=active.kind==='wire'?captiveFanIds.filter(id=>captiveReady(s,id)):[];
 const out=count===ids.length&&ids.every(id=>s.cursor[id]===procedures.get(id).split)&&tails.every(id=>s.cursor[id]);
 const back=!count&&!aligned&&!ids.some(id=>s.cursor[id]||loosePort(s,id))&&!tails.some(id=>s.cursor[id]);
 return {count,aligned,held,out,back};
}
const speedChoices=[.25,.5,1,2],nodeMs=1350;
let playbackRate=1;
function setPlayRate(value){
 if(!speedChoices.includes(value))return;
 playbackRate=value;
 document.querySelectorAll('[data-rate]').forEach(btn=>btn.setAttribute('aria-pressed',String(+btn.dataset.rate===value)));
}
function speedBar(){
 return `<div class="rate-bar" role="group" aria-label="拆装动画速度">${speedChoices.map(v=>`<button data-rate="${v}" title="动画速度 ${v} 倍" aria-pressed="${v===playbackRate}">${v}×</button>`).join('')}</div>`;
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
 const note='螺丝盘只计已取下并收好的螺丝。补位挡板复用显卡和网卡原螺丝。散热器、SP5 压框、OCP 和风扇线座压片的螺丝在本例中松开后仍留在部件上。';
 return `<div class="tray-count" title="${note}"><span>螺丝盘 <b>${loose}</b> 颗</span>${reused?`<span>补位挡板 <b>${reused}</b> 颗</span>`:''}${retained?`<span>随件保留 <b>${retained}</b> 颗</span>`:''}</div>`;
}
function groupBar(s,active,detail){
 const status=batchState(s,active),{count,aligned,held}=status;
 const progress=held?'已拿起 '+held:aligned&&!count?'待就位 '+aligned:'已拆 '+count+' / '+active.ids.length;
 const group=active.kind!=='all';
 const reset=group&&!detail?'<button id="desk-all" title="返回整机拆装">'+Te('back')+'整机</button>':'';
 return `<div class="batch-range">${reset}<strong>${group?active.name:'整机拆装'}</strong><span>${progress}</span></div>
  <div class="batch-row">${batchButtons(active,status,detail)}
  ${!detail&&s.table?`<div class="mat-actions"><button id="desk-pick" data-desk="pick" data-scope="${active.kind}" ${count===held?'disabled':''}>拿起</button><button id="desk-drop" data-desk="drop" data-scope="${active.kind}" ${!held?'disabled':''}>放置</button></div>`:''}</div>${trayCount(s)}`;
}
function batchBar(s){
 const groups=deskGroups(),active=groups.find(g=>g.kind===s.batchKind)||groups[0];
 const b=s.batchMotion;
 return `<section class="work-tools" aria-label="工作台拆装">
  ${b?`<div class="batch-range"><strong>${b.install?'装回':'拆下'} · ${active.kind==='all'?'整机':active.name}</strong><span id="batch-phase"></span></div>
  <progress id="batch-progress" aria-label="拆装进度" max="1" value="0"></progress><div id="batch-names" role="status">准备拆装</div>`:groupBar(s,active,false)}
  <div class="speed-row">${dagButton()}<span>速度</span>${speedBar()}</div>
  ${stageBar(s)}
  <output class="work-result" id="desk-result" hidden></output>
 </section>`;
}
function detailBatch(s,kind){
 if(s.rack||s.solo||s.step!==null)return '';
 const group=deskGroups().find(g=>g.kind===kind);
 return group?`<section class="detail-batch">${groupBar(s,group,true)}${kind==='wire'?'<p class="batch-note">41 根可取出，另 2 根固定引线只拔插主板端。</p>':''}<div class="speed-row">${dagButton()}<span>速度</span>${speedBar()}</div></section>`:'';
}
function deskLinks(groups){
 const all=groups[0].ids;
 const links=[];
 for(const id of all){
  const [kind,n]=id.split('-');
  const needs=(...prereqs)=>prereqs.filter(k=>all.includes(k)).forEach(k=>links.push([id,k]));
  if(!['drive','psu','ocp','cover','trim'].includes(kind))needs('cover-1');
  if(bayAccess.has(id))needs(...bayAccess.get(id));
  if(id===mainId)needs(...mainDependencies());
  if(id===fanFrameId)needs(...fanLoomIds,...fanFrameModules);
  if(kind==='gpu')needs('brace-1',...bridgeSet.slice(3*pairOf(+n),3*pairOf(+n)+3));
  if(kind==='nic')needs('brace-1');
  if(fanLoomIds.includes(id))needs(fanLoomFan(id));
  if(id==='wire-42')needs('wire-41');
  if(id==='wire-10')needs('wire-9');
  if(bpFeeds.some(h=>h.id===id))needs('wire-19','wire-20','wire-41');
  if(yLeads.includes(id))needs('daughter-1',...(+n>=25?['wire-20']:[]));
  if(kind==='cpu')needs('sink-'+n);
  if(kind==='daughter')needs('nic-1',...groups.find(g=>g.kind==='gpu').ids,...upperLeads,...lowerLeads);
  if(kind==='battery')needs('daughter-1');
  if(kind==='riser')needs('daughter-1',...aiomLeads);
  if(upperLeads.includes(id)){
   const slot=Number(harness[+n-1].to.match(/S(\d+)/)?.[1]);
   if(slot)needs('gpu-'+(slot>8?slot-4:slot));
   if(id==='wire-43')needs('nic-1');
  }
 }
 return links;
}
// The underside connectors can only be serviced while the board is supported.
// Link the service set here, leaving the physical precedence graph acyclic.
const boardBundle=['daughter-1',...lowerLeads];
function extendBatch(ids,links,install){
 let changed=true;
 while(changed){
  const size=ids.size;
  if(boardBundle.some(k=>ids.has(k)))for(const k of boardBundle)ids.add(k);
  for(const [a,b] of links){
   const from=install?b:a,to=install?a:b;
   if(ids.has(from))ids.add(to);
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
 return i===9?'under':i===10?'underB':i<=18?'signal':i<=20?'aiom':i<=28?'power':
   i<=36?'loom':i<=40?'bp':i===41?'sata':i===42?'panel':'standby';
}
const batchNames={trim:'前面板盖',hood:'前舱短罩',intake:'进风网罩',bpframe:'背板支架',backplane:'硬盘背板',cage:'硬盘笼',battery:'BT1 电池',cover:'上盖',brace:'横梁',bridge:'NVLink 桥',gpu:'H100',nic:'CX-7',blank:'挡板',
 fan:'风扇',fanframe:'风扇架',main:'主板',riser:'后置转接板',daughter:'移走子板',support:'扳锁并托板',
 cpu:'CPU',sink:'散热器',dimm:'内存',ocp:'OCP',drive:'托架与盘',psu:'电源',
 cooling:'散热器引线',under:'底面 09 号线',underB:'底面 10 号线',signal:'PCIe 信号线',aiom:'AIOM 排线',power:'GPU 供电线',
 loom:'风扇线座',bp:'背板供电线',sata:'SATA 线',panel:'前面板排线',standby:'待机供电线'};
function serviceGraph(groups,links){
 const nodes=new Map();
 function node(name){
  if(!nodes.has(name))nodes.set(name,{name,ids:[],needs:new Set()});
  return nodes.get(name);
 }
 for(const id of groups[0].ids)node(deskNode(id)).ids.push(id);
 node('cooling').needs.add('cover');
 const support=node('support');
 node('under').needs.add('support');
 node('daughter').needs.add('underB');
 for(const [id,pre] of links){
  const name=deskNode(id),dep=deskNode(pre);
  if(name==='daughter'&&!lowerLeads.includes(pre))support.needs.add(dep);
  else if(dep!==name)node(name).needs.add(dep);
 }
 const order=[],left=new Set(nodes.keys());
 while(left.size){
  const ready=[...left].filter(name=>![...nodes.get(name).needs].some(k=>left.has(k)));
  if(!ready.length)throw Error('拆装依赖成环 '+[...left].join('、'));
  for(const name of ready){order.push(nodes.get(name));left.delete(name)}
 }
 return order;
}
// Only pair small groups in a whole-machine run. Reserve a row for each
// larger bank, and carry delays through idle nodes to all their dependants.
const sharedBatchLimit=6;
function batchSchedule(waves,whole=true){
 const groups=deskGroups(),order=serviceGraph(groups,deskLinks(groups));
 const sizes=new Map(),done=new Map(),levels=[],loads=[];
 for(const {id} of waves){
  const name=deskNode(id);
  sizes.set(name,(sizes.get(name)||0)+1);
 }
 for(const {name,needs} of order){
  let level=Math.max(0,...[...needs].map(k=>done.get(k)));
  const size=sizes.get(name);
  if(size){
   while(whole&&levels[level]&&(levels[level].length>=2||loads[level]+size>sharedBatchLimit))level++;
   (levels[level]??=[]).push(name);
   loads[level]=(loads[level]||0)+size;
  }
  done.set(name,level+Number(!!size));
 }
 for(const w of waves){
  const name=deskNode(w.id);
  if(!done.has(name))throw Error('未登记的拆装组 '+w.id);
  w.level=done.get(name)-1;
 }
 return levels;
}
// Keep one DAG row per operation, but move adjacent parts in smaller sets.
// The largest banks (24 drives or DIMMs) take three passes of 640 ms.
function batchTimeline(waves,levels,whole){
 const rows=levels.map(()=>[]),steps=[];
 for(const w of waves)rows[w.level].push(w);
 const number=w=>Number(w.id.split('-')[1]);
 let duration=0;
 for(const [level,row] of rows.entries()){
  const count=whole&&row.length>sharedBatchLimit?Math.max(2,Math.ceil(row.length/8)):1;
  if(count>1)row.sort((a,b)=>number(a)-number(b));
  const ms=!whole?nodeMs:count===1?1100:Math.min(800,1920/count);
  for(let i=0;i<count;i++){
   const peers=row.slice(Math.round(i*row.length/count),Math.round((i+1)*row.length/count));
   for(const [j,w] of peers.entries()){
    const rank=whole?j:lowerLeads.includes(w.id)?0:(number(w)-1)%8;
    w.start=duration+ms*rank*.009;
    w.span=ms*.934;
   }
   duration+=ms;
   steps.push({level,peers,index:i,count,end:duration});
  }
 }
 return {steps,duration};
}
function resolveBatch(q,ids,install,hand,groups,links,keepDisks=false){
 const order=serviceGraph(groups,links);
 for(const node of install?order.reverse():order){
  const prep=node.name==='support';
  for(const id of prep?['daughter-1']:node.ids){
   if(!ids.has(id))continue;
   const pr=procedures.get(id);if(!pr)continue;
   const j0=q.cursor[id]||0,board=id==='daughter-1';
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
   const target=install?(board&&!prep?9:waitForCard?10:0):prep?6:carrier?parked:pr.split;
   if(waitForCard&&j0<=2)continue;
   if(install&&yLeads.includes(id)&&j0>0&&j0<=2){
    for(const op of pr.ops.slice(-2))Object.assign(q,operate(q,op));
    continue;
   }
   for(let n=0;n<=pr.ops.length&&(q.cursor[id]||0)!==target;n++){
    const j=q.cursor[id]||0;
    Object.assign(q,operate(q,cableBatchOp(q,fastBatchOp(q,pr.ops[j]),install)));
   }
   if(install&&loosePort(q,id)){
    for(const e of cableByPart.get(id))if(e.link&&(q.flags[e.flag]||q.flags[e.catchKey])){
     Object.assign(q,operate(q,{...e.insert,flags:{[e.flag]:0,[e.catchKey]:0},nextIndex:0}));
    }
   }
   hand.delete(id);
  }
 }
}
function deskBatch(mode,kind=re.batchKind){
 if(re.rack||re.busy||re.step!==null)return;
 const install=mode==='back',move=install||mode==='out';
 if(!move&&!re.table)return;
 const groups=deskGroups(),all=groups[0].ids,active=groups.find(g=>g.kind===kind);
 if(!active)return;
 const requested=new Set(active.ids),ids=new Set(requested);
 const hand=new Set(re.table?re.hand:[]),q={...re};
 const autoParts=new Set(re.autoParts);
 // A cable batch unplugs the two captive tails but leaves the coolers in
 // place. A subsequent CPU operation may still own the cooler removal.
 let tailsOut=re.tailsOut;
 if(move&&kind==='wire')tailsOut=!install;
 if(move&&(kind==='all'||kind==='sink'))tailsOut=false;
 if(!move){
  for(const id of requested)if(onMat(q,id)){
   if(mode==='pick')hand.add(id);else hand.delete(id);
  }
 }else{
  if(Object.keys(disconnected).some(k=>re.flags[k]!==1))return we.notify('先完成四路交流断电。');
  const links=deskLinks(groups);
  extendBatch(ids,links,install);
  if(!install){
   // A later group install may restore an automatically moved brace,
   // bridge or lid, but must leave previously detached parts on the mat.
   for(const id of ids){
    if(requested.has(id))autoParts.delete(id);
    else if(!re.removed.has(id)&&(!re.cursor[id]||
      re.tailsOut&&id.startsWith('sink-')&&re.cursor[id]===1||
      yLeads.includes(id)&&[2,10].includes(re.cursor[id])&&autoParts.has(harness[+id.slice(5)-1].device)))autoParts.add(id);
   }
  }else{
   // An automatic part stays out while a different unfinished group
   // still needs access. A shared card-end plug follows its GPU.
   const waiting=all.filter(id=>{
    if(ids.has(id)||autoParts.has(id))return false;
    if(re.removed.has(id))return true;
    if(!re.cursor[id])return false;
    if(kind==='wire'&&id.startsWith('sink-')&&re.cursor[id]===1)return false;
    if(yLeads.includes(id)&&[2,10].includes(re.cursor[id])){
     const gpu=harness[+id.slice(5)-1].device;
     if(ids.has(gpu)||autoParts.has(gpu))return false;
    }
    return true;
   });
   const keepOut=extendBatch(new Set(waiting),links,false);
   for(const id of autoParts)if(!keepOut.has(id))ids.add(id);
   for(const id of ids)autoParts.delete(id);
  }
  if(kind==='wire'){
   // The two captive fan tails have no mat footprint. Operate their
   // motherboard plugs alone, without moving a heatsink or its screws.
   for(const id of captiveFanIds)if(captiveReady(q,id)&&!!q.cursor[id]===install)
    Object.assign(q,operate(q,procedures.get(id).ops[+install]));
  }
  resolveBatch(q,ids,install,hand,groups,links,kind!=='all'&&kind!=='drive');
  if(install&&tailsOut&&!ids.has('cover-1')){
   for(const id of captiveFanIds)if(captiveReady(q,id)&&!q.cursor[id]&&ids.has(harness[+id.slice(5)-1].device))
    Object.assign(q,operate(q,procedures.get(id).ops[0]));
  }
 }
 // A single action commits the final pose. No intermediate "held"
 // state, camera jump or second placement click is required.
 const related=[...ids].filter(k=>!requested.has(k)&&re.removed.has(k)!==q.removed.has(k));
 const table=!install||[...q.removed].some(k=>k!=='cover-1');
 // The top view used to lay out an instant preset is only a preview.
 // Honour an explicit top-view choice like any other camera gesture.
 const view=move&&re.autoOverhead&&re.view==='top'?'iso':re.view;

 const waiting=install?yLeads.filter(w=>ids.has(w)&&q.flags[harness[+w.slice(5)-1].device+'/plug']).length:0;
 const message=waiting?'固定 H100 后再接回 '+waiting+' 个卡端':({out:'已拆下并分类放好',pick:'已从桌面拿起',drop:'已放入对应分区',back:'已装回并复位紧固件'})[mode];
 const result=message+(related.length?'，另处理 '+related.length+' 件关联部件':'');
 const next={cursor:q.cursor,flags:q.flags,removed:q.removed,hand,autoParts,tailsOut:tailsOut&&!(install&&ids.has('cover-1')),table,view,nearWork:!move&&re.nearWork,autoOverhead:!move&&re.autoOverhead,batchKind:active.kind,
   patch:null,fastKey:null,cableEnd:null,selected:null,solo:false,exploded:false};
 if(move&&we.stage&&we.stage.dataset.webgl!=='unavailable'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const batchMotion={before:re,install,result,table};
  rn({...next,batchMotion,busy:true,table:true},false,true);
 }else{
  rn(next,false,move);
  we.notify(result);
 }
}
// Exact service positions, independent of any half-finished manual action.
// Recreate the selected state using the same graph and procedural joints.
const deskStops=[
 ['完整装机',[]],['打开上盖',['cover']],['移除板卡',['gpu','nic']],
 ['移出子板',['daughter']],['仅留主板',null],['完全拆开',['all']]
];
let stopsCache;
function deskSignature(s){
 const active=o=>Object.keys(o).filter(k=>o[k]&&!k.startsWith('patch/')).sort().map(k=>k+'='+o[k]).join(',');
 return [[...s.removed].sort().join(','),active(s.flags),active(s.cursor)].join('|');
}
function stopStates(){
 if(stopsCache)return stopsCache;
 const groups=deskGroups(),links=deskLinks(groups);
 stopsCache=deskStops.map(([name,kinds])=>{
  const q={...Na(),cursor:{},flags:{...disconnected},removed:new Set()};
  const ids=new Set(kinds?groups.filter(g=>kinds.includes(g.kind)).flatMap(g=>g.ids):groups[0].ids.filter(id=>id!==mainId));
  extendBatch(ids,links,false);
  resolveBatch(q,ids,false,q.hand,groups,links);
  return {name,cursor:q.cursor,flags:q.flags,removed:q.removed,signature:deskSignature(q)};
 });
 return stopsCache;
}
function stageBar(s){
 const key=s.batchMotion||s.hand.size?null:deskSignature(s);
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
