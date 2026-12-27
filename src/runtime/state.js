function Na() {
  return {
    cursor:{},flags:{...disconnected},
    fastRails:null,fastKey:null,trayTurn:null,cableEnd:null,batchMotion:null,table:false,autoOverhead:false,nearWork:false,autoParts:new Set(),openPorts:new Map(),borrowedMounts:new Map(),tailsOut:false,batchKind:"all",solo:false,busy:false,transition:false,lesson:null,phase:null,railLab:false,
    selected: null,playing:null,benchChoice:null,leadFocus:null,childMode:null,benchMember:null,benchPass:null,driveCart:false,
    removed: new Set(),
    rack: !1,
    extended: !0,
    exploded: !1,
    railStage:null,patch:null,
    labels: !0,
    view: "iso",
    step: null,
    blocked: null,
  };
}
let re = Na(),beforeCardLab=null;
// A stripped chassis or a loose lid with live cables requires a separate
// rack example. Keep the workbench's actual connections and fasteners.
let benchSession=null,rackSession=null;
// Keep the view to return to after placing a selected part. While this
// workspace is paused, an independent example can change its own view.
function pauseWorkspace(){
 return {state:parkedSession(re),origin:rs.saveWorkView?.()};
}
function resumeWorkspace({state,origin}){
 rn(state,!!state.selected,true);
 if(state.selected)rs.restoreWorkView?.(origin);
 else rs.view(state.view==='free'?'iso':state.view);
}
function Th() {
  return re.step === null ? void 0 : An[re.step];
}
function disconnectedDevice(state,id){
 if(!id?.startsWith('wire-'))return null;
 const device=harness[Number(id.split('-')[1])-1].device;
 if(!device||(yLeads.includes(id)||captiveFanIds.includes(id))&&!currentOp(state)?.inspection)return null;
 return state.removed.has(device)||state.flags[device+'/plug']?device:null;
}
function coverBlock(state){
 // A visual inspection never blocks the lid. Name the component or
 // joint that actually needs attention, including its physical hole.
 const away=[...state.removed].findLast(id=>!/^(cover|trim|intake|drive|psu|ocp)-/.test(id));
 if(away)return '合盖前请先装回'+Dn(away)+'。';
 const key=Object.keys(state.flags).find(k=>state.flags[k]&&
  !/^(ac|isolated|lid)\/|^(drive|psu|ocp|trim|intake)-|^riser-1\/(plug|tab)[12]$|^nic-1\/(plug|tab)$|^patch\//.test(k));
 if(!key)return null;
 const row=fastHardware.controls.get(key);
 if(row){
  const i=fastHardware.parts.get(row.id).list.indexOf(row);
  return '合盖前请先锁紧'+Dn(row.id)+'的 '+(i+1)+' 号螺钉（'+fastName(row.id,i)+'）。';
 }
 const end=cableByCode.get(key);
 if(end){
  const wire=end.id.startsWith('wire-')?end.id.slice(5).padStart(2,'0')+' 号线的 ':'';
  return '合盖前请先'+(end.catchKey===key?'锁紧'+wire+end.name+'压片':'接回'+wire+end.name)+'。';
 }
 const id=key.split('/')[0];
 if(es(id))return '合盖前请先复位'+Dn(id)+'。';
 const op=[...procedures.values()].flatMap(p=>p.ops).find(a=>!a.remove&&a.flags?.[key]===0);
 return op?'合盖前请先'+op.label+'。':'合盖前请先复位机内紧固件和接线。';
}
function ov(state=re) {
  if(state.fastRails)return fastRailBlock(state);
  const { selected: n, removed: t, rack: e, extended: i } = state;
  if (!n) return null;
  if(rackItem(state))return rackBlock(state);
  const s = state.step===null?undefined:An[state.step];
  if (state.step !== null && !s) return "训练已完成，退出训练后可自由拆装。";
  if (s && n !== s.part)
    return s.reminder??`本步请先选择${Dn(s.part)}。点击空白处可重新选中。`;
  if(s?.cardLab)return null;
  const { kind: r } = es(n);

  const op=currentOp(state),key=op?.key||'';
  // Rear jacks are reachable from the outside with the lid closed.
  const rearPort=r==='riser'&&/\/(tab|plug|jack)[12]$/.test(key)||
    r==='nic'&&/\/(tab|plug|port)$/.test(key);
  if (e && !i && !s?.safety && !rearPort && !["drive","psu","ocp","trim","intake"].includes(r)) return "请先沿滑轨拉出机箱，再操作上盖或内部部件。";
  if(!s?.safety&&Object.keys(disconnected).some(k=>state.flags[k]!==1)){
    if(state.rack&&state.step===null){
      const ac=rackLinks.find(d=>d.type==='ac'&&!state.flags[d.nearKey]);
      if(ac)return '请先断开四路交流电。'+ac.name+' 还需拔下'+
       (state.flags[ac.farKey]?ac.port+' 机侧插头。':ac.far+' 供电端，再拔下 '+ac.port+' 机侧插头。');
    }
    return '请先完成四路交流电断开操作。';
  }
  // Both the covers and the edge contacts are on the detached card.
  // Neither the chassis wiring nor a missing board can cover them.
  if(r==='gpu'&&(nvCapInfo(key)||key===n+'/fingers'))
   return onMat(state,n)?null:'请先将 H100 放在防静电垫上。';
  if(r==='riser'&&/\/(edge|bracket|bolt[123])$/.test(key))
   return onMat(state,n)?null:'请先将后置 I/O 转接板放在防静电垫上。';
  if(key==='riser-1/seat'&&(state.flags['riser-1/bracket']||[1,2,3].some(i=>state.flags['riser-1/bolt'+i])))
    return '请先在工作台上贴好转接板支架并锁紧三颗螺钉，再对准 JSLOT1。';
  // A transceiver plugs into its own cage, even on a detached adapter.
  // The motherboard is needed only when seating the AIOM edge connector.
  if(r==='ocp'&&op?.cableDirect&&rearStroke(op))return cableBlock(state,n)??null;
  // A spare plate and its screw attach only to the chassis rail. The
  // slot electronics matter again once the actual card is being aligned.
  if(blankControls.has(key)&&key.startsWith(n+'/blank')&&onMat(state,n))
    return t.has('cover-1')?null:'请先拆下机箱上盖。';
  const boardIssue=mainBlock(state,n);if(boardIssue)return boardIssue;
  const wireIssue=cableBlock(state,n);if(wireIssue)return wireIssue;
  if(rearPort)return null;
  if(!s?.safety){
    const frontIssue=frontBlock(state,n);if(frontIssue)return frontIssue;
  }
  if (r === "ocp" || r === "drive" || r === "psu" || r === "trim" || r === "intake") return null;
  if (r === "cover"){
   if(t.has(n))return coverBlock(state);
   return null;
  }
  if (!t.has("cover-1")) return "请先拆下机箱上盖。";
  const conflict=serviceBlock(state,n);if(conflict)return conflict;
  const off=disconnectedDevice(state,n);
  if(off)return Dn(off)+' 的插头已断开。请先将部件装好并接回原线，再复查线缆。';
  const o = Number(n.split("-")[1]);
  // The crossbar lands on the card pads. A loose 12+4 plug sits
  // ahead of the bar and remains accessible with the bar installed.
  if(r==='brace'&&t.has(n)&&yLeads.some(id=>!cardReady(state,harness[+id.slice(5)-1].device)))
   return '请先将 H100 插到底并锁紧挡板，再放回 GPU 固定横梁。';
  // The 12+4 plug withdraws towards the fans, clear of the crossbar.
  // Both panels may disconnect it. Lifting the card still needs clearance.
  const gpuPlug=r==='gpu'&&(key===n+'/clip'||key===n+'/plug');
  if(r==='gpu'&&!gpuPlug&&!t.has('brace-1'))return '请先拆下 GPU 固定横梁，留出向上取卡的空间。';
  // Backing off a just-tightened screw during refit leaves the seated
  // pair in place. Lifting the card still requires all bridges to be off.
  if(r==="gpu"&&!gpuPlug&&!t.has(n)&&op?.remove!==false&&!op?.undoTurn){
    const bridge=gpuBridges(o).find(id=>!t.has(id)||state.cursor[id]!==procedures.get(id).split);
    if(bridge)return '请先取下 '+Dn(bridge)+'，勿碰触点。离机存放时可在工作台盖回保护盖。';
  }
  if(r==='gpu'&&op&&gpuRefitBolt(op)){
    const bridge=missingGpuBridge(state,o);
    if(bridge)return '请先装回 '+Dn(bridge)+'。三片 NVLink 桥全部压到位后，再锁紧 PCIe 挡板螺钉。';
  }
  if(r==='gpu'&&key===n+'/seat'&&gpuCapKeys(o).some(k=>state.flags[k]))return '先在工作台取下这张卡的三只 NVLink 保护盖，再对正插槽。';
  if(r==="bridge"&&t.has(n)){
    if(bridgeCards(o).some(id=>!cardSeated(state,id)))return '请先将这一对 H100 都插到底，暂不锁紧 PCIe 挡板螺钉。';
    if(nvCapKeys(o).some(k=>state.flags[k]))return '该桥位仍有保护盖。请先取出对应的 H100，在工作台取下保护盖。';
  }
  return r === "cpu" && (!t.has(`sink-${o}`)||!state.flags[`sink-${o}/tim`])
    ? `请先拆下 CPU 散热器 ${o} 并清理旧导热材料。`
    : r === "sink" && (t.has(`cpu-${o}`)||state.cursor[`cpu-${o}`])
      ? `请先装回并锁紧 CPU ${o}。`
      : null;
}
function rn(n, t = !1,reset=false) {
  // At every partially extended stop the server-side heads are parked.
  // Leaving a lesson there must not reconnect the network behind the tray.
  if((n.step===undefined?re.step:n.step)===null&&(n.rack??re.rack)&&
    ((n.extended??re.extended)||(n.railStage===undefined?re.railStage:n.railStage))){
    const flags=n.flags??re.flags;
    const parked={};
    for(const {type,nearKey} of rackLinks){
      if(!flags[nearKey])parked[nearKey]=1;
      if(type!=='ac'){
        const tab=nearKey.replace('/plug','/tab');
        if(flags[tab])parked[tab]=0;
      }
    }
    if(Object.keys(parked).length)n={...n,flags:{...flags,...parked}};
  }
  const before=re;
  if(re.benchPass&&n.benchPass===undefined&&
    (n.selected!==undefined&&n.selected!==re.benchPass||n.removed&&!onMat({...re,...n},re.benchPass)))n={...n,benchPass:null};
  if(re.driveCart&&n.driveCart===undefined&&(n.rack===false||n.step!=null||
     n.flags&&!Object.keys(n.flags).some(k=>n.flags[k]&&/^drive-\d+\/(bench|ssd)$/.test(k))))n={...n,driveCart:false};
  if(re.trayTurn&&n.trayTurn===undefined&&
     (n.fastKey!==undefined&&n.fastKey!==re.trayTurn||n.selected!==undefined&&n.selected!==re.selected))
    n={...n,trayTurn:null};
  if(n.leadFocus===undefined&&(n.cableEnd!==undefined||n.selected!==undefined&&n.selected!==re.selected||n.step!=null))n={...n,leadFocus:null};
  if((n.selected!==undefined&&n.selected!==re.selected||n.step!=null)&&n.childMode===undefined)n={...n,childMode:null};
  if(n.benchMember===undefined&&(n.selected!==undefined&&n.selected!==re.selected||n.step!=null))n={...n,benchMember:null};
  if(n.benchChoice===undefined&&(n.selected!==undefined&&n.selected!==re.selected||
     n.table===false||n.rack||n.exploded||n.busy||n.fastKey||n.cableEnd||n.step!=null))n={...n,benchChoice:null};
  ((re = { ...re, ...n }),
    resumeRackPorts(before,re),
    settleBorrowedPorts(re),
    releaseGrip(before,re),
    (re.blocked = ov()),
    t && re.selected && (re.view = !browsingMat(re)&&!onMat(re,re.selected)&&re.blocked&&!re.solo&&!re.exploded&&!re.removed.has('cover-1')&&re.step===null&&!re.patch&&!re.railLab?'iso':'free'),
    rs.render(re,reset),
    we.render(re),
    t && re.selected && (re.view==='iso'?rs.view('iso'):rs.focus(re.selected)));
}
// Wait for the last rendered joint/part pose before showing the next target.
// A reset or a mode change cancels the continuation without leaving a timer behind.
let pending=null,lastPress=-Infinity,pressX=0,pressY=0;
// Disabling the step button moves focus to the document. Any subsequent
// focus or pointer choice belongs to the user, even if it ends on the page.
let workFocusFrame=0;
function stepFocusSource(event){
 const button=event?.currentTarget;
 if(!button||event.detail!==0||button!==document.activeElement)return false;
 return workMenu.contains(button)?'work':true;
}
function cancelStepFocus(){
 cancelAnimationFrame(workFocusFrame);
 if(pending)pending.restoreFocus=false;
 if(re.batchMotion?.single&&re.batchMotion.finish)re.batchMotion.finish.restoreFocus=false;
}
function restoreStepFocus(requested,complete=false){
 if(!requested)return;
 if(requested==='work'){
  // The moving part has just reached its next stop. Let the renderer
  // project the next menu before restoring keyboard focus on this side.
  workFocusFrame=requestAnimationFrame(()=>{
   if(document.activeElement!==document.body||workMenu.hidden)return;
   const selector=complete?'#work-finish button:not([hidden])':'#work-step:not([hidden])';
   workMenu.querySelector(selector)?.focus({preventScroll:true});
  });
 }else if(document.activeElement===document.body||document.activeElement.id==='hotspot')
  document.querySelector(complete?'.complete button:enabled':'#toggle:enabled')?.focus({preventScroll:true});
}
document.addEventListener('focusin',cancelStepFocus);
document.addEventListener('pointerdown',event=>{
 cancelStepFocus();
 // Selecting a different object between two commands starts a new
 // gesture, even if its menu opens on top of the last command's pixel.
 if(event.isTrusted&&Math.hypot(event.clientX-pressX,event.clientY-pressY)>=12)lastPress=-Infinity;
},true);
// A training rack is an extended example with all rear heads parked.
// Only the workstation owns the lesson's five network connections.
function lessonUsesTail(op){
 const tail=a=>rearHost(a?.part)&&/\/(tab|plug|port|jack)\d?$/.test(a.key);
 return tail(op)||op?.demo?.passes.some(pass=>pass.some(tail));
}
function trainingRackBlocked(s){
 return s.step!==null&&!s.rack&&(!s.removed.has('cover-1')&&!s.cursor['cover-1']||lessonUsesTail(An[s.step]));
}
// A lesson has a single cursor even when the operation was reached by
// a compact example. Animate its transfer on the same guides and mat as
// free exploration, then resume that cursor (never the group controls).
function guidedTransfer(before,after,op){
 // A card cursor can drive either paddle. Only the module that actually
 // crosses the cage mouth travels between the worktop and the port.
 if(op?.part==='ocp-1'&&(!before.rack||before.step===null)&&
    sfpUnits.some(m=>op.flags?.[m.optic]!==undefined&&!!before.flags[m.optic]!==!!after.flags[m.optic])){
  const log=new Map();
  logBatchAction(before,op,log);
  return {before:{...before,batchMotion:null},guided:true,single:op.part,install:!op.remove,log};
 }
 if(before.step===null&&before.benchPass!==op?.part||before.railLab||isH100Lab(before)||!op?.part)return;
 const id=op.part,kind=id.split('-')[0];
 if(before.rack&&!['bpframe','backplane','fanframe','battery','gpu','drive','bridge'].includes(kind))return;
 if(kind==='drive'){
  const tray=op.key===id+'/bench',disk=op.key===id+'/ssd'||op.key===id+'/inspect';
  // In free service rotate in the tray's own cell. Only the separate
  // bay-alignment step takes it back from the mat to the guide rails.
  if(tray&&before.step===null&&before.benchPass===id&&!before.driveCart)return;
  if((tray||disk)&&onMat(before,id)&&onMat(after,id)){
   const log=new Map();
   logBatchAction(before,op,log);
   return {before:{...before,batchMotion:null},guided:true,heldTray:tray,single:id,install:!op.remove,log};
  }
  return;
 }
 if(onMat(before,id)===onMat(after,id)||!batchPrograms[deskNode(id)]?.travel)return;
 if(kind==='blank')return;
 // A close-up may already be holding the part above its guide. In
 // that case only the native hand-to-slot stroke is left to animate.
 if(!op.remove&&cutaway(before)&&!['battery','fanframe','bpframe','backplane','wire','psu'].includes(kind))return;
 const log=new Map();
 logBatchAction(before,op,log);
 return {before:{...before,batchMotion:null},guided:true,single:id,install:!op.remove,log};
}
// A single click runs all passes in a lesson row. Native actions keep
// the connector camera. Repeated operations use the workbench timeline.
function playExample(){
 const {demo}=pending,pass=pending.pass++;
 const ops=demo.passes[pass],native=demo.kind==='sequence',log=native?null:new Map();
 // A combined lesson row is only a presentation unit. Keep the last
 // completed pass, not the row's precomputed final pose, for early exit.
 pending.checkpoint=re;
 pending.resume=ops[0];
 const q={...re,batchMotion:null};
 for(const op of ops)applyBatchAction(q,op,log);
 const heading=document.querySelector('.course-step h3');
 if(heading)heading.textContent=demo.captions?.[pass]??(pass?demo.repeat:'先示范 · '+demo.sample);
 const button=document.getElementById('toggle');
 if(button)button.disabled=true;
 document.getElementById('hotspot').hidden=true;
 if(native){
  q.playing=ops[0];q.selected=q.playing.part;
  if(ops.length===1)q.batchMotion=guidedTransfer(re,q,q.playing)??null;
 }else if(demo.kind!=='ac')q.batchMotion={example:demo.kind,lessonRole:pass?'rest':'sample',bankPass:demo.bankPasses?.[pass],
  before:{...re,batchMotion:null,selected:null},install:!ops[0].remove,log};
 re={...q,busy:true,exploded:false};
 we.syncBusy(re);
 rs.render(re);
}
// Selecting a stored part is a presentation change only. The procedure
// still knows the next real operation and checks the original prerequisites.
function benchOptic(s){
 const unit=s.step===null&&s.selected==='ocp-1'&&sfpUnit(s.cableEnd);
 return unit&&s.benchChoice===unit.optic&&s.flags[unit.optic]?unit:null;
}
// Carry the physical pose through a lesson exit. The same part can
// still need a screw or latch operation, so keep its normal target live.
function matSlotCard(s,id){
 return !!id&&(s.step===null||!s.rack)&&!s.solo&&!s.exploded&&/^(gpu|nic|raid)-/.test(id)&&onMat(s,id);
}
function benchStroke(s){
 const id=s.selected;
 // The card remains where it was set down during plate changes and
 // contact inspection. Only the following alignment lifts it to the slot.
 if(matSlotCard(s,id))return true;
 if(id==='ocp-1'&&s.step===null&&onMat(s,id)&&!s.solo&&!s.exploded&&(s.cableEnd||s.leadFocus||s.patch))return true;
 // A bench inspection (Pin 1, thermal material, bracket screws, etc.)
 // never picks up the subject. Keep its actual pose until the first
 // guide/seat stroke, even after the inspection left the table overview.
 // A drive has a separate turn from its mat to the upright position.
 if(id&&s.step===null&&(s.table||s.benchPass===id)&&!id.startsWith('drive-')&&
    (!s.rack||rackWorkbench(s))&&!s.solo&&!s.exploded&&onMat(s,id))return true;
 return !!id&&(!s.rack||s.benchPass===id&&(id.startsWith('drive-')||id.startsWith('bridge-')))&&!s.solo&&!s.exploded&&onMat(s,id)&&
   (s.step!==null||s.benchPass===id)&&
   (id.startsWith('drive-')?s.flags[id+'/bench']||s.step===null&&!s.driveCart&&[id+'/bench',id+'/bay'].includes(currentOp(s)?.key):
    !cutaway(s)||id.startsWith('wire-')||id.startsWith('psu-')||
    id.startsWith('fan-')&&(s.benchPass===id||currentOp(s)?.demo?.kind==='fan'));
}
function browsingMat(s){
 if(benchOptic(s))return !s.busy&&!s.solo&&!s.exploded&&(!s.rack||rackWorkbench(s));
 const browsing=s.step===null?s.benchChoice===s.selected:s.phase==='out'&&!An[s.step];
 return browsing&&!!s.selected&&(onMat(s,s.selected)||diskPicked(s))&&!s.solo&&!s.exploded&&(!s.rack||rackWorkbench(s))&&!s.busy;
}
function deskOwner(s,id){
 if(s.step!==null||s.rack&&!rackWorkbench(s)||s.solo||s.exploded)return id;
 if(fanOnFrame(s,id)&&!fanLoomIds.includes(id)&&s.childMode!==id)return fanFrameId;
 if(captiveFanIds.includes(id)){
  const host=harness[Number(id.slice(5))-1].device;
  if(onMat(s,host))return host;
 }
 return id===frontBoardId&&onMat(s,frontFrameId)&&!s.removed.has(id)&&s.childMode!==id&&!s.cursor[id]?frontFrameId:id;
}
function intactCarrier(s,id,pr){
 if(!id.startsWith('drive-')||!onMat(s,id))return false;
 const i=s.cursor[id],prev=pr.ops[i-1];
 // An extracted carrier is ready to go straight back. Turning it over
 // to look at its retainers does not commit the user to removing the SSD.
 return i<pr.split&&(prev?.move===1||prev?.key===id+'/bench'||
  prev?.key===id+'/face'&&isNvmeBay(Number(id.slice(6))-1));
}
// A lesson may have used just one port, or kept a disk in its holder.
// Carry that particular physical target out of the lesson. Neither the
// assembly cursor nor the part's name identifies which end was touched.
function exitServiceChoice(lesson,s){
 const op=lesson?.demo?.passes[0]?.[0]??lesson;
 if(!op||op.safety||op.part!==s.selected||op.fanPlugs)return {};
 // A wiring lesson can continue with a single fan on a parked carrier.
 // Keep that choice until the user selects another part or the carrier.
 if(fanFrameModules.includes(op.part)&&fanOnFrame(s,op.part))return {childMode:op.part};
 const id=op.part,plain=currentOp({...s,step:null});
 if(op.park)return {cableEnd:op.key};
 if(id===frontBoardId&&onMat(s,frontFrameId))return {childMode:id};
 if(plain?.key===op.key&&plain.remove===op.remove)return {};
 const end=cableBySurface.get(op.key);
 if(end?.id===id&&!s.removed.has(id)&&!!s.flags[end.flag]!==op.remove){
  return {cableEnd:end.flag,leadFocus:end.lead?.id??null};
 }
 if(!op.remove&&op.key===id+'/bench'&&intactCarrier(s,id,procedures.get(id)))
  return {cursor:{...s.cursor,[id]:op.index}};
 return {};
}
function pieceAction(s){
 if(sfpUnit(s.cableEnd)||s.selected==='ocp-1'&&s.cableEnd)return;
 if(!s.selected||s.step!==null||s.rack&&!rackWorkbench(s)&&s.selected!=='ocp-1'||s.exploded||s.solo||s.fastRails||s.patch||activeCord(s)||chosenCap(s)||plateSelection(s))return;
 const pr=procedures.get(s.selected);
 if(!pr?.ops.some(a=>a.move===1))return;
 // The loose header is waiting for its tray. Selecting the sleeve
 // or the retainer itself still allows a new removal on the mat.
 if(fanLoomIds.includes(s.selected)&&fanOnFrame(s,s.selected)&&s.cursor[s.selected]===1&&
    s.cableEnd===s.selected+'/lift')return;
 if(s.trayTurn&&s.fastKey===s.trayTurn||intactCarrier(s,s.selected,pr))return 'back';
 // The sleeve can offer a lone unplugged end back while the path
 // to the other end is covered. A selected socket keeps its own action.
 const boardPlug=lowerLeads.includes(s.selected)&&s.cableEnd===s.selected+'/lift';
 const body=s.selected.startsWith('wire-')&&cableOperation({...s,cableEnd:null,planningRemoval:boardPlug});
 if(body?.cableDirect)return body.remove?'out':'back';
 return pr.ops[s.cursor[s.selected]||0]?.remove?'out':'back';
}
// Moving a part out of the chassis and finishing its removal are separate
// milestones. Inspect the procedure, independent of a selected screw or plug.
function remainingPieceWork(s,id){
 if(!onMat(s,id))return;
 const pr=procedures.get(id),i=s.cursor[id];
 if(!pr||!i||i>=pr.split||intactCarrier(s,id,pr))return;
 const op=fastBatchOp(s,pr.ops[i]),key=op.key;
 const label=i+1===pr.split?op.label:'完成剩余步骤';
 let status,message;
 if(key===id+'/tim'){
  status='待清理';message='已清除旧导热材料';
 }else if(id.startsWith('drive-')){
  const empty=!driveLoaded(+id.slice(6)-1);
  status=empty?'待平放':'待拆硬盘';message=empty?'已平放空托架':'已取出硬盘';
 }else if(id==='riser-1'){
  status='待拆支架';message='已取下转接板支架';
 }else return;
 return {status:'已取出，'+status,label,icon:'check',message:Dn(id)+' · '+message};
}
function liftUnsecuredBoard(s,id){
 if(s.fastKey||s.cableEnd||s.busy)return false;
 // At the transfer height, both the alignment and the lift have the
 // same pose. Don't lower a bare tray or pull on a connected head.
 if(id==='daughter-1')return s.cursor[id]===9&&s.flags[id+'/prelift']&&
  lowerLeads.every(k=>onMat(s,k)||s.flags[k+'/pull']);
 if(!id.startsWith('gpu-')||!cardSeated(s,id))return false;
 // A card may be withdrawn again between seating it and fitting the
 // first bridge. Never reverse a chosen screw or a bridge in its guides.
 const op=currentOp(s);
 return !!op&&gpuRefitBolt(op)&&s.flags[id+'/plug']&&s.flags[id+'/bolt1']&&s.flags[id+'/bolt-1']&&
  gpuBridges(+id.slice(4)).every(k=>onMat(s,k)&&s.cursor[k]===procedures.get(k).split);
}
// The bracket, card and loose connectors have separate destinations.
// Finish the mechanical task before the next object needs to be picked.
function rearPieceFinish(s,id){
 if(id==='riser-1'&&onMat(s,id)&&currentOp(s)?.key===id+'/seat')
  return {label:'装好并固定支架',message:'支架已用三颗螺钉固定。'+(ov(s)||'再次选择转接板，即可装入 JSLOT1。')};
 if(!rearSecured(s,id))return;
 if(id==='riser-1')return {label:'装入 JSLOT1',message:'转接板已入座。可分别接回 VGA、COM 和两根网线。'};
 if(id==='ocp-1')return {label:'装回网卡',message:'OCP 网卡已固定。两路光模块和光纤保持原连接状态。'};
 return {label:'装回网卡',message:'ConnectX-7 网卡已固定。可单独接回 OSFP 线缆。'};
}
// Stop verbs describe the last reachable position. A seated card still
// needs its bridges and screws, and a loose harness may reach one end only.
function partialPieceLabel(before,after,id,install,op){
 if(id==='daughter-1'&&after.flags[id+'/prelift'])return install?'托回子板，等待接线':'托起子板，等待拔线';
 if(install&&op&&gpuRefitBolt(op))return '将显卡放入插槽';
 if(id.startsWith('wire-')){
  const moved=cableByPart.get(id)?.filter(e=>!!before.flags[e.flag]!==!!after.flags[e.flag]);
  if(moved?.length===1)return (install?'接回 ':'拔下 ')+moved[0].name;
  if(moved?.length)return (install?'接回':'拔下')+'可操作的 '+moved.length+' 个插头';
  return install?'布放线束':'理开线束';
 }
}
// Only this part's own procedure may run. In particular, a missing frame
// or an inaccessible cable cannot silently trigger a group disassembly.
function piecePlan(s,driveGoal){
 let mode=pieceAction(s);
 if(!mode)return;
 if(looseSSD(s))return drivePiecePlan(s);
 const id=s.selected,pr=procedures.get(id);
 // A spare and its screw use the card's procedure, but a turn at the
 // rear rail must never pick up the card from its mat.
 if(onMat(s,id)&&blankControls.get(s.fastKey)?.id===id)return;
 const intact=intactCarrier(s,id,pr),loaded=id.startsWith('drive-')&&driveLoaded(+id.slice(6)-1);
 if(driveGoal){
  if(!loaded||s.fastKey)return;
  if(driveGoal==='disk'&&intact)mode='out';
  else if(driveGoal!=='tray'||s.removed.has(id)||mode!=='out')return;
 }
 const lift=mode==='back'&&liftUnsecuredBoard(s,id);
 // Selecting the thumbscrew changes the next stroke, never the scope of
 // a whole-card command. Only a group request may strip the two ports.
 if(id==='ocp-1'){
  const install=onMat(s,id)||!rearSecured(s,id)&&mode==='back';
  const finish={label:install?'装回网卡':'单独抽出网卡',message:'OCP 网卡已'+(install?'固定':'放到桌面')+'，保留两路模块和光纤的连接状态。'};
  const next={...s},log=new Map(),reason=ov(s);
  if(reason)return {install,finish,reason};
  resolveOcp(next,install,log,false);
  return {next,log,install,finish};
 }
 const install=mode==='back'&&!lift&&!allowLeadRemoval(s);
 const rear=install&&rearHost(id);
 // A secured card has only its individual ports left. Offer the selected
 // stroke there, while the explicit group command can still refit all.
 if(rear&&rearSecured(s,id)&&rearStroke(pr.ops[s.cursor[id]]))return;
 let finish=install?undefined:lift?{label:'退回桌面'}:remainingPieceWork(s,id);
 if(driveGoal==='tray')finish={label:'连盘抽出托架',message:Dn(id)+' · 已连盘放到桌面'};
 else if(driveGoal==='disk')finish={label:'从托架取出 SSD',message:Dn(id)+' · 已从托架取出'};
 else if(loaded&&!s.rack){
  if(install&&intact)finish={label:'连盘装回托架'};
  if(!install&&!s.removed.has(id))finish={label:'抽出托架并取下 SSD'};
 }
 const q={...s,fastKey:s.trayTurn||null,cableEnd:null,benchChoice:null,planningRemoval:!install},log=new Map();
 if(lift)q.cursor={...q.cursor,[id]:pr.ops.findIndex(a=>a.move===1)};
 else if(!install&&mode==='back')q.cursor={...q.cursor,[id]:cableRemovalIndex(id,q.flags)};
 if(intact&&install){
  const at=s.flags[id+'/face']?'face':s.flags[id+'/bench']?'bench':'bay';
  q.cursor={...q.cursor,[id]:pr.ops.findLastIndex(a=>a.key===id+'/'+at)};
 }
 for(let i=0;i<pr.ops.length*2;i++){
  const op=currentOp(q),reason=ov(q);
  if(reason){
   // A supported board or a lead with its board end seated must wait for
   // another component. Stop at the reachable state without moving its peer.
   const waitForRefit=install&&op&&(gpuRefitBolt(op)||op.key===inletKey||op.key==='riser-1/seat'||
    id.startsWith('wire-')&&pressesBackplane(op)||lowerLeads.includes(id)&&op.key===id+'/b'||
    withRaid&&raidLeads.includes(id)&&op.key===id+'/a');
   if((id==='daughter-1'||yLeads.includes(id)||fanLoomIds.includes(id)||waitForRefit)&&i&&(log.size||q.removed!==s.removed))
    return {next:q,log,install,finish:{label:partialPieceLabel(s,q,id,install,op),message:reason}};
   return {install,finish,reason};
  }
  if(!op||op.part!==id||op.remove===install||op.inspection)break;
  applyBatchAction(q,op,log);
  if(driveGoal==='tray'&&op.move===1)return {next:q,log,install,finish};
  if(q.trayTurn)q.fastKey=q.trayTurn=null;
  freeRackAdvance(s,q,id);
  if(rear){
   const stop=rearPieceFinish(q,id);
   if(stop)return {next:q,log,install,finish:stop};
  }
  if(install&&retainedDaughterLead(id,q.flags,q.removed))
   return {next:q,log,install,finish:{label:'接回主板端',message:upperLeads.includes(id)?'主板端已接好。放平并锁定扩展子板后再接'+(id==='wire-43'?' STBY PWR。':'回 PCIe 子板端。'):'主板端已接好。托回扩展子板后再接底面插头。'}};
  if(install&&fanLoomIds.includes(id)&&onMat(q,fanFrameId)&&q.cursor[id]===1)
   return {next:q,log,install,finish:{label:'装回并固定盲插座',message:'线座已固定。托回整架后再接回主板端。'}};
  if(q.cursor[id]===(install?0:pr.split))return {next:q,log,install,finish};
 }
 return {install,finish,reason:'请先完成当前步骤，再操作这件部件。'};
}
// A selected fitting can also be reached via its parent. Derive its
// title and its handler together so a stale selection cannot be acted on.
function relatedControl(s){
 const id=s.selected;
 if(!id||s.step!==null||s.solo||s.patch||s.exploded||s.fastRails)return;
 const under=undersideChoice(s),stow=parkingChoice(s);
 if(under)return {label:under.label,run:()=>under.flag?cablePick(under.flag):Ah.select(under.id,true)};
 if(stow)return {label:(s.flags[stow.flag]?'取回 ':'理开 ')+stow.port+' 插头',run:()=>cablePick(stow.flag)};
 // A captive lead has one field connector. It cannot be taken to the
 // mat on its own. Link to the obstructing part without moving the lead.
 if(s.blocked&&!s.rack&&(id===inletId||captiveFanIds.includes(id))){
  const host=id===inletId?frontFrameId:harness[+id.slice(5)-1].device;
  const need=!mainSeated(s)?mainId:!s.removed.has('cover-1')?'cover-1':
   onMat(s,host)?host:id===inletId&&currentOp(s)?.key===inletRouteKey?
    inletAccess.find(peer=>!onMat(s,peer)):null;
  if(need)return {label:'定位到'+Dn(need),run:()=>Ah.select(need,true)};
 }
 if(id===inletId&&s.flags[inletKey]&&!s.flags[inletRouteKey]){
  const routed=currentOp(s)?.key===inletRouteKey;
  return {label:routed?'切到主板插头':'切到沿侧壁收线',run:()=>cablePick(routed?inletKey:inletRouteKey)};
 }
 if(s.cableEnd&&id.startsWith('wire-')&&!captiveFanIds.includes(id))
  return {label:'选择线身',run:()=>cablePick('')};
 const member=s.benchMember;
 if(member&&browsingMat(s)&&deskOwner(s,member)===id)
  return {label:'单独操作'+Dn(member),child:member,run:()=>Ah.select(member,true)};
}
// One snapshot per rendered state. Never cache a plan across a motion,
// a changed socket selection or a switch between the bench and the rack.
let presentedActions;
function partActions(s){
 if(presentedActions?.state===s)return presentedActions;
 const op=currentOp(s),plan=piecePlan(s),related=relatedControl(s);
 const items=partChoices(s,plan),fast=fastOptions(s);
 const stroke=!s.blocked&&(op?.button??op?.label);
 // One physical operation often finishes a procedure. Do not present it
 // twice under different names. A shared key alone isn't sufficient: a
 // harness and its card can advance different cursors at the same plug.
 // The automatic return of a clip can add extra animation steps even
 // when seating this one plug is all that remains of the whole cable.
 const same=!!(stroke&&plan?.next&&((plan.log.steps?.length??0)<=1||s.cableEnd&&s.selected.startsWith('wire-'))&&
  deskSignature(plan.next)===deskSignature(operate(s,op)));
 let piece=plan&&!plan.reason&&!same&&(plan.finish?.label??(plan.install?'装回原位':'拆下此件'));
 if(piece&&!plan.finish?.label&&(s.fastKey||s.cableEnd||related?.child)){
  const object=s.selected.startsWith('wire-')?'整线':selectedPartName(s,s.selected);
  piece=(plan.install?'装回':'拆下')+(/^[A-Za-z]/.test(object)?' ':'')+object;
 }
 const alternatives=fast.resume||fast.items.some(item=>!item.disabled&&!item.active);
 return {state:s,op,plan,related,items,piece,stroke,same,fast,
  multiple:!!(related||items.length||alternatives||piece&&stroke)};
}
// Build alternatives from the live joints, not a second copy of the
// service cursor. Both pick surfaces run these same validated operations.
function partChoices(s,plan=piecePlan(s)){
 const id=s.selected,choices=[];
 if(!id||s.step!==null||s.busy||s.solo||s.exploded||s.railLab&&!s.fastRails)return choices;
 const add=(code,label,run,kind)=>choices.push({code,label,run,kind});
 const patch=rackItem(s);
 if(patch){
  const {item,near}=patch;
  const other=near?item.far:item.port;
  add('other-end','定位到 '+other,()=>Ah.patch(item.id+(near?'/far':'/near')));
  if(item.type==='lc'&&near)add('module','操作 P'+item.n+' 光模块',()=>cablePick(sfpUnits[item.n-1].optic,true));
  return choices;
 }
 if(s.fastRails){
  add('end-rail','结束内轨单练',fastRailExit);
  return choices;
 }
 // An end, its catch and the associated harness all use the same
 // identifiers as the physical picker. Changing focus never moves a plug.
 if(id.startsWith('wire-')&&!s.removed.has(id)){
  const end=cableBySurface.get(currentOp(s)?.key);
  for(const e of cableByPart.get(id)??[]){
   const lock=e.lock&&s.cableEnd===e.catchKey;
   if(e!==end||lock)add('end-'+e.flag,'定位到 '+e.name,()=>cablePick(e.flag,true),'endpoint');
   if(e.lock&&!s.flags[e.flag]&&!lock)
    add('keeper','定位到线座压片螺钉',()=>cablePick(e.catchKey,true),'endpoint');
  }
 }
 if((id==='riser-1'||id==='nic-1')&&!s.removed.has(id)){
  for(const e of cableByPart.get(id)??[]){
   if(!e.link||e.flag===s.cableEnd)continue;
   add('end-'+e.flag,'定位到 '+e.link.name,()=>cablePick(e.flag,true),'endpoint');
  }
  if(s.cableEnd)add('host','操作'+Dn(id),()=>cablePick(''),'endpoint');
 }
 if(id==='riser-1'){
  for(const lead of jumperIds)add(lead,'查看 '+jumperPort(lead)+' 整线',()=>Ah.select(lead,true));
 }
 if(jumperIds.includes(id)&&!s.removed.has('riser-1')&&!s.removed.has(id)){
  const name=jumperPort(id);
  add('header','查看 '+name+' 板端',()=>cablePick('riser-1/'+name.toLowerCase(),true));
 }
 // Seed the same graph with the picked item only. In particular, moving
 // a rear lead leaves the neighbouring D-sub and both its posts in place.
 const part=es(id);
 if(!s.rack&&!s.cableEnd&&!s.fastKey&&!s.removed.has(id)&&part&&part.kind!=='drive'&&
    procedures.get(id)?.ops.some(a=>a.move===1)&&
    !liftUnsecuredBoard(s,id)&&(s.blocked||plan?.reason)){
  const out=planDeskBatch(s,'out',part.kind,id);
  if(out?.next)add('prerequisites','连同前置部件拆下',()=>deskBatch('out',part.kind,id));
  else if(out?.target&&out.target!==id)
   add('obstruction','定位到'+Dn(out.target),()=>Ah.select(out.target,true));
 }
 // For a detached part the inverse is not necessarily an entire refit.
 // Check the live dependency graph before offering to seat it. The disk
 // and carrier keep their independent destinations below.
 if(!s.rack&&!s.cableEnd&&!s.fastKey&&part&&part.kind!=='drive'&&
    onMat(s,id)&&plan?.install&&(s.blocked||plan.reason)){
  const back=planDeskBatch(s,'back',part.kind,id);
  if(back?.next){
   const seat=part.kind==='gpu'&&!cardReady(back.next,id);
   const count=back.related.length;
   const label=count?'连同 '+count+' 件关联部件'+(seat?'入槽':'装回'):(seat?'将显卡放入插槽':'装回至可操作位置');
   add('refit',label,()=>deskBatch('back',part.kind,id));
  }
 }
 // Keep a loaded carrier intact for a bay swap, or separate the disk
 // on the bench. Both paths use the same interlocks as individual steps.
 if(!s.rack&&id.startsWith('drive-')&&!looseSSD(s,id)&&currentOp(s)?.move!==1){
  const goal=onMat(s,id)?'disk':'tray',plan=piecePlan(s,goal);
  if(plan&&!plan.reason)add('drive-'+goal,plan.finish.label,
   ()=>movePiece(plan.next,plan.log,plan.install,plan.finish));
 }
 if(id==='ocp-1'){
  const unit=sfpUnit(s.cableEnd)??sfpUnits.find(e=>e.plug===s.cableEnd);
  const port=e=>'P'+e.n;
  if(unit){
   const e=unit,op=currentOp(s),free=s.flags[e.plug],off=s.flags[e.optic];
   const offer=(code,label,target)=>{
    const plan=sfpPlan(s,e,target);
    if(!plan||plan.log.steps.length===1&&plan.log.steps[0].key===op?.key)return;
    add(code,port(e)+' · '+label,()=>movePiece(plan.next,plan.log,plan.install,plan.finish));
   };
   if(free||off)offer('optic',off?(free?'插入光模块':'带光纤插入光模块'):'拔出光模块',e.optic);
   offer('lc',free?(s.flags[e.bail]?'合上拉环并接回光纤':'接回光纤'):'拔出光纤',e.plug);
   if(free&&op?.key!==e.bail&&!ov({...s,cableEnd:e.bail}))
    add('bail',port(e)+(s.flags[e.bail]?' · 合上拉环':' · 翻开拉环'),()=>{cablePick(e.bail);Ah.togglePart()});
   add('card','操作网卡',()=>cablePick(''));
  }else for(const e of sfpUnits){
   const cable=!s.flags[e.plug]&&!s.flags[e.optic];
   add('port-'+e.n,'选择 '+port(e)+(cable?' 光纤':' 光模块'),()=>cablePick(cable?e.plug:e.optic));
  }
 }
 if(!onMat(s,id))return choices;
 if(id==='riser-1'&&!s.fastKey){
  const ops=procedures.get(id).ops;
  if(ops[s.cursor[id]-1]?.move===1&&!s.flags[id+'/bracket']&&![1,2,3].some(n=>s.flags[id+'/bolt'+n])){
   const seat=ops.findIndex(a=>!a.remove&&a.key===id+'/seat');
   const back=piecePlan({...s,cursor:{...s.cursor,[id]:seat}});
   if(back?.next)add('seat-board','连支架装入 JSLOT1',
    ()=>movePiece(back.next,back.log,back.install,back.finish));
  }
 }
 if(looseSSD(s,id)&&[0,1].includes(s.cursor[id]-procedures.get(id).split)){
  const tray=diskPicked(s,id);
  // The disk can be fitted on the mat without a drive cage. Check the
  // entire alternative route to the bay before offering the empty tray.
  const other=drivePiecePlan({...s,benchMember:id+(tray?'/carrier':'/ssd')});
  if(other?.next)add(tray?'tray':'ssd',tray?'仅装回空托架':'将 SSD 装入托架',
   ()=>movePiece(other.next,other.log,other.install,other.finish));
 }
 if(!/^(gpu|nic|raid)-/.test(id))return choices;
 // The card body owns batch commands. Picking one cover or one rear
 // window only offers actions for that particular physical accessory.
 if(chosenCap(s))return choices;
 const plate=blankControls.get(s.fastKey);
 if(plate?.id===id){
  if(!s.blocked&&s.flags[plate.plate]&&s.flags[plate.bolt]){
   const lock=s.fastKey===plate.plate;
   const key=lock?plate.fasten:plate.plate;
   const op=procedures.get(id).ops.find(a=>a.key===key&&a.remove===lock);
   add(lock?'plates-on':'plates-off',op.label,()=>{
    if(lock)fastSelect(plate.bolt);else selectPlate(plate);
    Ah.togglePart();
   });
  }
  return choices;
 }
 const pr=procedures.get(id);
 for(const cap of [true,false])for(const fit of [true,false]){
  if(!cap&&!s.removed.has('cover-1'))continue;
  const ops=pr.ops.filter(a=>a.accessory&&a.remove===fit&&!!nvCapInfo(a.key)===cap&&
   Object.entries(a.flags).some(([key,value])=>(s.flags[key]||0)!==value));
  if(!ops.length)continue;
  const count=cap?ops.length:new Set(ops.map(a=>blankControls.get(a.key))).size;
  const label=(fit?'装上':'取下')+(cap?' NVLink 保护盖':'后窗挡板')+' × '+count;
  add((cap?'caps':'plates')+(fit?'-on':'-off'),label,()=>{
   const q={...s},log=new Map();
   for(const op of ops)applyBatchAction(q,op,log);
   movePiece(q,log,!fit,{accessories:true,label,message:label+' · 已完成'});
  });
 }
 return choices;
}
function runPartChoice(event){
 const code=event.target.closest('[data-part-choice]')?.dataset.partChoice;
 if(code&&!repeatStroke(event))partActions(re).items.find(a=>a.code===code)?.run();
}
function settlePiece(id,install,{stepOnly,message,restoreFocus,module,cap,carrier,afterParking,accessories}={}){
 if(accessories){
  rn({busy:false,batchMotion:null,selected:id,benchMember:null,benchChoice:id,benchPass:id,fastKey:null},false,true);
  we.notify(message,true);return;
 }
 if(afterParking){
  // Keep the current camera while changing ownership from hand to mat.
  rn({busy:false,batchMotion:null,selected:null,benchChoice:null,benchPass:null},false,true);
  afterParking();
  return;
 }
 if(cap){
  // A cover was moved directly on the mat. Keep the user's view of its
  // storage pocket and the neighbouring cards, ready for a fresh pick.
  rn({busy:false,batchMotion:null,selected:null,benchMember:null,benchChoice:null},false,true);
  we.notify(message,true);return;
 }
 if(module&&!install)we.notify('P'+module.n+' SFP28 光模块已放到桌面。');
 // Stopping at the support posts is a handoff, not a completed tray
 // transfer. Keep the tray selected so its underside remains reachable.
 const supported=id==='daughter-1'&&message,laid=install&&lowerLeads.includes(id)&&!looseBoardEnd(re,id);
 if((supported||laid)&&undersideChoice({...re,busy:false})){
  rn({busy:false,batchMotion:null,table:false,benchChoice:null},!!supported,true);
  return;
 }
 if(stepOnly){
  // A pre-cabled optic returns focus to its carrier, still on the mat.
  rn({busy:false,batchMotion:null,table:false,...(module?{benchChoice:re.benchChoice}:{}),
   ...(carrier?{benchPass:id}:{})},true,true);
  restoreStepFocus(re.selected===id&&restoreFocus);
  return;
 }
 const result=message||Dn(id)+(install?' 已装回原位':' 已放到桌面');
 rn({...rs.workState?.(),selected:null,busy:false,batchMotion:null,fastKey:null,cableEnd:null,benchChoice:null,batchKind:'all'},false,true);
 rs.resumeWork?.();
 if(restoreFocus==='work'){
  workFocusFrame=requestAnimationFrame(()=>{
   // Reduced motion can hide the old menu before the browser blurs it.
   if(document.activeElement===document.body||workMenu.hidden&&workMenu.contains(document.activeElement))
    document.getElementById('work-tools-toggle').focus({preventScroll:true});
  });
 }else if(restoreFocus&&document.activeElement===document.body){
  const kind=es(id).kind;
  document.querySelector('.part-row[data-part^="'+kind+'-"]')?.focus({preventScroll:true});
 }
 we.notify(result);
}
function takeMount(s,id){
 if(!s.borrowedMounts?.has(id))return s.borrowedMounts;
 const mounts=new Map(s.borrowedMounts);
 mounts.delete(id);
 return mounts;
}
// A group can borrow a socket or parking position without taking the
// entire lead. A manual stroke claims that joint but not its neighbours.
function takePart(s,next,id){
 // Changing a plug on the workbench doesn't claim the borrowed card.
 if(id==='ocp-1'&&onMat(s,id)&&onMat(next,id)&&(s.cableEnd||s.patch))return s.autoParts;
 const parts=new Set(s.autoParts);
 parts.delete(id);
 if(id.startsWith('wire-')){
  const moved=s.removed.has(id)!==next.removed.has(id);
  for(const token of parts)if(token.startsWith(id+'/')&&(moved||!!s.flags[token]!==!!next.flags[token]))
   parts.delete(token);
 }
 if(next.flags[inletKey]!==s.flags[inletKey]||next.flags[inletRouteKey]!==s.flags[inletRouteKey])parts.delete(inletId);
 return parts;
}
function movePiece(next,log,install,finish){
 const id=re.selected,accessoryOnly=log.steps?.length&&log.steps.every(a=>a.accessory);
 const autoParts=accessoryOnly?re.autoParts:takePart(re,next,id);
 const change={cursor:next.cursor,flags:next.flags,removed:next.removed,autoParts,borrowedMounts:accessoryOnly?re.borrowedMounts:takeMount(re,id),
  patch:finish?.module?next.patch??null:null,
  fastKey:null,cableEnd:finish?.module?next.cableEnd:finish?.socket??null,
  benchChoice:finish?.module?next.benchChoice??null:null,tailsOut:id.startsWith('sink-')?false:re.tailsOut};
 if(id===fanFrameId&&!install)change.openPorts=liftFanHeaders(re);
 const animate=we.stage.dataset.webgl!=='unavailable'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!animate){
  re={...re,...change};
  settlePiece(id,install,finish);
  return;
 }
 const batchMotion={before:re,single:id,finish,install,log};
 rn({...change,batchMotion,busy:true},false,true);
}
function finishMove(wide=false){
 if(pending?.demo){
  if(pending.pass<pending.demo.passes.length)return playExample();
  re={...re,batchMotion:null,playing:null};
 }
 if(re.batchMotion?.guided)re={...re,batchMotion:null,playing:null};
 if(re.batchMotion?.single)return settlePiece(re.batchMotion.single,re.batchMotion.install,re.batchMotion.finish);
 if(re.batchMotion){
  const {table,result,refitDrives}=re.batchMotion;
  rn({busy:false,batchMotion:null,table,nearWork:table&&!wide},false,true);
  if(refitDrives)return deskBatch('back',refitDrives);
  we.notify(result);return;
 }
 if(re.transition){
  const back=!re.exploded;
  rn({transition:false,busy:false},back&&!!re.selected);
  if(back&&!re.selected)rs.view(re.view==='free'?'iso':re.view);
  return;
 }
 if(!pending)return;
 const {next,step,id,pendingEnd,finish,restoreFocus,orderFeedback}=pending; pending=null;
 if(step===null){
  if(pendingEnd){
   re={...re,...next};
   settlePiece(id,pendingEnd==='back',{...finish,restoreFocus});return;
  }
  rn({...next,busy:false},!benchOptic({...re,...next}));
  restoreStepFocus(re.selected===id&&restoreFocus);
  if(orderFeedback)we.notify(orderFeedback);
  return;
 }
 const upcoming=An[step+1];
 const finished={...next,busy:false,step:step+1,selected:upcoming?.part??id,cableEnd:null,leadFocus:null};
 // The final rail check ends at the mounting ear. Ease out to the
 // completed rack shot just as we do between two inspection points.
 const resumeBench=re.rack&&!re.railLab&&lessonUsesTail(upcoming);
 if(resumeBench)Object.assign(finished,{rack:false,railStage:null,extended:true});
 rn(finished,!!upcoming||re.railLab||isH100Lab(re)||browsingMat({...re,...finished}),!!resumeBench);
 if(resumeBench)we.notify('机架样机已断开机尾外线。已回到工作台，继续本课的插拔操作。');
 restoreStepFocus(restoreFocus,!upcoming);
 if(!upcoming&&!isH100Lab(re))we.notify('已完成「'+taskTitle(re)+'」，保持断电。');
}
// Return and confirm can share a physical button. A double-click must
// not confirm a safety step while its view is still returning.
function repeatStroke(event){
 if(!event?.isTrusted||event.detail===0&&event.type==='click')return false;
 const now=performance.now();
 if(now-lastPress<290&&Math.hypot(event.clientX-pressX,event.clientY-pressY)<12)return true;
 lastPress=now;pressX=event.clientX;pressY=event.clientY;
 return false;
}
function performTarget(event){
 const port=fanFramePort(re,currentOp(re));
 if(port)return cablePick(port,true);
 return performStep(event);
}
function performStep(event){
 if(re.busy)return;
 // A lone bench task (for example cleaning off thermal compound) has
 // its own motion caption and completion message. The merged button
 // must retain that feedback whichever side the user operates from.
 const {same,plan}=partActions(re);
 if(same&&plan.finish?.status)return Ah.singlePart(event);
 return Ah.togglePart(event);
}
// At a lesson checkpoint the tray can be vertical in front of the
// guide rails. If the operator changes selection, put it on the bench
// without turning the carrier or advancing the disk procedure.
function heldCarrier(s){
 const id=s.selected;
 if(s.step!==null||!id?.startsWith('drive-')||s.busy||s.solo||s.exploded||
    s.benchPass===id||s.table||browsingMat(s)||!onMat(s,id)||s.flags[id+'/bench'])return false;
 const op=currentOp(s);
 return op?.key===id+'/bay'||op?.key===id+'/bench';
}
function parkHeldCarrier(afterParking){
 if(!heldCarrier(re)||we.stage.dataset.webgl==='unavailable'||matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
 const id=re.selected;
 const batchMotion={before:re,single:id,finish:{afterParking},heldTray:true,install:false,log:new Map()};
 rn({batchMotion,busy:true},false,true);
 return true;
}
const Ah = {
    // Refocusing must preserve the selected accessory, grip, connector
    // and the current side of a loose disk. Nothing is picked again.
    focus(){
      if(!re.busy&&re.selected)rn({},true);
    },
    patch(code){
      if(re.busy||re.railLab||re.step!==null||!re.rack||re.exploded)return;
      const item=rackLinkById(code.split('/')[0]);if(!item)return;
      // A loose AC inlet is beside the target supply. Keep the next
      // physical action in reach instead of zooming into an unusable plug.
      const id=item.owner;
      if(item.type==='ac'&&code===item.id+'/near'&&re.flags[item.nearKey]&&
         !re.extended&&!re.railStage&&!re.removed.has(id)&&re.cursor[id]>=procedures.get(id).split){
        Ah.select(id,true);
        we.notify(outletBlock(re,item),true);
        return;
      }
      we.notify('');
      rn({patch:code,fastKey:null,cableEnd:null,selected:item.owner,solo:false,table:false},true);
    },
    tableView(force){
      if(re.busy||re.rack&&!rackWorkbench(re)||re.step!==null)return;
      if(parkHeldCarrier(()=>Ah.tableView(force)))return;
      const table=force===true||!re.table||re.nearWork;
      rn({table,patch:null,autoOverhead:false,nearWork:false,fastKey:null,cableEnd:null,selected:null,solo:false,exploded:false,view:table?'top':'iso'},false,true);rs.view(re.view);
    },
    inspect(){
      if(re.busy)return;
      if(re.step!==null||!re.selected||re.patch)return;
      we.notify('');
      rn({solo:!re.solo,exploded:false},true);
    },
    select(n, t = !1,member=null) {
      if(re.busy)return;
      if(n!==re.selected&&parkHeldCarrier(()=>Ah.select(n,t,member)))return;
      if(isH100Lab(re)){
        if(t&&n===re.selected)rn({},true);
        return;
      }
      if(re.fastRails){if(!n)fastRailExit();else if(t&&n===re.selected)rn({},true);return}
      // F and the locate button refocus the current loose module even
      // when the carrier itself is also on the bench.
      if(t&&!member&&n===re.selected&&(benchOptic(re)||browsingMat(re)&&looseSSD(re)))return rn({},true);
      if(n!==re.selected)we.notify('');
      if(re.railLab&&n&&n!==re.selected)return;
      if(!n&&re.step===null&&(re.benchChoice||re.table||activeCord(re)||re.cableEnd&&!re.patch)){
        if(re.selected){
          rn({...rs.workState?.(),selected:null,solo:false,fastKey:null,cableEnd:null,batchKind:'all'});
          rs.resumeWork?.();
        }
        return;
      }
      if(n&&re.step===null&&(!re.rack||rackWorkbench(re))&&!re.exploded&&!re.solo&&(onMat(re,n)||member===n+'/ssd'&&looseSSD(re,n))&&
         !(re.selected===n&&t&&!re.benchChoice)){
        rn({selected:n,benchChoice:n,benchMember:member,patch:null,fastKey:null,cableEnd:null,solo:false},t);
        if(re.blocked)we.notify(re.blocked);
        return;
      }
      if(!n&&re.selected&&!Th()&&re.step===null){rn({patch:null,selected:null,fastKey:null,cableEnd:null,solo:false,view:'iso',batchKind:'all'});rs.view('iso');return}
      if(!n&&Th())t=true;

      (rn({ patch:null,benchChoice:null,childMode:n===frontBoardId||fanFrameModules.includes(n)?n:null,fastKey:n===re.selected&&t?re.fastKey:null,cableEnd:n===re.selected?re.cableEnd:n===inletId?inletKey:null,table:false,selected: n ?? Th()?.part ?? null }, t),
        re.blocked && we.notify(re.blocked));
    },
    // Repeated taps on a body must not choose between several outcomes.
    // A specific fastener, plug or latch still has a direct physical hit.
    hitOptic(code){
      const unit=sfpUnit(code);
      if(!unit||re.busy||re.step!==null||re.solo||re.exploded)return;
      if(benchOptic(re)===unit){
        if(code===unit.bail&&re.cableEnd!==unit.bail&&!re.flags[unit.bail]){
          rn({cableEnd:code,benchChoice:unit.optic});
          return;
        }
        if(re.blocked)return we.notify(re.blocked);
        if(code===unit.optic&&partActions(re).multiple)return;
        return Ah.togglePart();
      }
      we.notify('');
      rn({selected:unit.id,benchChoice:unit.optic,benchMember:null,cableEnd:code,
        fastKey:null,patch:null,solo:false});
      if(re.blocked)we.notify(re.blocked);
    },
    hitPiece(id,focus=false,member=null){
      // The parked SSD and its empty tray are distinct objects even
      // though both belong to one bay in the service procedure.
      if(!id||id!==re.selected||!browsingMat(re)||benchOptic(re)||re.step!==null||member&&member!==(re.benchMember??id))
       return Ah.select(id,focus,member!==id?member:null);
      const {plan,multiple}=partActions(re);
      if(multiple)return;
      if(member?.startsWith('plug/')||member&&chosenCap(re)?.key===member)return Ah.togglePart();
      if(plan&&!plan.reason)return Ah.singlePart();
      // If an empty drive bay is not ready, the second click still means
      // "put it back". Never silently switch to stripping the carrier.
      if(plan?.reason&&(looseSSD(re)||plan.install&&currentOp(re)?.remove))return we.notify(plan.reason);
      if(!re.blocked&&currentOp(re))return Ah.togglePart();
      we.notify(re.blocked||plan?.reason);
    },
    singlePart(event){
      if(re.busy||rs.afterDock?.(Ah.singlePart,event)||repeatStroke(event))return;
      const plan=piecePlan(re);
      if(!plan)return;
      if(plan.reason)return we.notify(plan.reason);
      const restoreFocus=stepFocusSource(event);
      movePiece(plan.next,plan.log,plan.install,{...plan.finish,restoreFocus});
    },
    togglePart(event) {
      if(re.busy||rs.afterDock?.(Ah.togglePart,event))return;
      if(re.exploded)return we.notify("请先合并视图，待部件复位后再操作。");
      if(repeatStroke(event))return;
      const { selected: n, step: t, blocked: e } = re;
      if (re.solo)return Ah.inspect();
      if (!n) return we.notify("请先选择要拆装的部件。");
      if (e) return we.notify(e);
      // A single stroke chosen on a parked tray resumes that procedure.
      // It stays on the cart even after leaving and reselecting its bay.
      if(t===null&&n.startsWith('drive-')&&(re.flags[n+'/bench']||browsingMat(re))&&onMat(re,n)&&re.benchPass!==n)
        re={...re,benchPass:n};
      const a=currentOp(re)??{part:n,remove:!re.removed.has(n)};
      const next=operate(re,a),plate=plateSelection(re);
      // Keep the just-inserted shield's screw selected, even if another
      // shield or a cap would be the first step in the card's own refit.
      next.fastKey=plate&&a.key===plate.insert?plate.bolt:null;next.trayTurn=null;
      if(t===null&&browsingMat(re)&&!a.remove&&!a.sfpLoose&&!n.startsWith('drive-')&&onMat(next,n))
        re={...re,benchPass:n};
      if(a.park)next.openPorts=takeParking(re,a);
      if(t===null&&a.key===fanGuide&&a.remove)next.openPorts=liftFanHeaders(re);
      if(t===null&&fanLoomIds.includes(n)&&!a.remove&&a.key===n+'/lock/b'&&next.cursor[n]===1)
       next.cableEnd=n+'/lift';
      if(captiveFanIds.includes(n)||n.startsWith('sink-'))next.tailsOut=false;
      freeRackAdvance(re,next,n);
      // Once handled individually, a previously automatic part belongs
      // to the user and must not be returned by an unrelated group.
      if(re.autoParts.size&&!a.inspection&&!a.sfpLoose&&!a.accessory){
        next.autoParts=takePart(re,next,n);
        next.borrowedMounts=takeMount(re,n);
      }
      const module=a.sfpDirect&&sfpUnits[a.sfpDirect-1];
      if(module&&a.flags[module.optic]!==undefined){
        // Transfer only the selected paddle, never the card or its peer.
        const log=new Map();
        logBatchAction(re,a,log);
        return movePiece(next,log,!a.remove,{module,stepOnly:true,restoreFocus:stepFocusSource(event)});
      }
      // The first manual extraction has no loose parts yet. It still
      // needs the rack's full, collision-free path to the side table.
      const supply=t===null&&a.move===1&&n.startsWith('psu-');
      const mode=supply?'out':pieceAction(re),pr=procedures.get(n);
      const pendingEnd=mode&&!a.inspection&&!a.cableDirect&&!a.capDirect&&
        next.cursor[n]===(mode==='out'?pr.split:0)&&
        (mode==='out'?onMat(next,n):!next.removed.has(n))?mode:null;
      const finish=pendingEnd==='out'?remainingPieceWork(re,n):undefined;
      const returning=(browsingMat(re)||t===null&&benchStroke(re))&&!a.sfpLoose&&!onMat(next,n)&&!a.remove;
      // At the first manual cap, leave the mat overview and frame the
      // actual board before its first cover starts to move.
      const capOnDesk=browsingMat(re)&&nvCapInfo(a.key);
      const restoreFocus=stepFocusSource(event);
      // Clear the whole card before reaching for the replacement
      // plate or driver, even when resuming midway through a lesson.
      const takeCard=t===null&&/^(gpu|nic|raid)-/.test(n)&&a.move===1;
      const carrier=t===null&&a.move===1&&n.startsWith('drive-');
      if((pendingEnd==='out'&&a.move===1)||takeCard||carrier||returning||capOnDesk){
       const log=new Map();
       logBatchAction(re,a,log);
       const socket=returning&&cableByCode.get(re.benchMember?.replace(/^plug\//,''));
       return movePiece(next,log,capOnDesk?!a.remove:returning,{
        ...finish,label:capOnDesk?a.label:finish?.label,stepOnly:!pendingEnd,restoreFocus,carrier,
        ...(a.capDirect?{cap:a.key,message:a.label+' · 已完成'}:{}),
        socket:socket?.id===n?socket.flag:null
       });
      }
      next.benchChoice=a.sfpLoose&&benchOptic(re)?re.benchChoice:null;
      if(t===null&&n===inletId&&a.key===inletRouteKey)next.cableEnd=inletKey;
      pending={next,step:t,id:n,pendingEnd,finish,restoreFocus,orderFeedback:a.orderFeedback,checkpoint:re,resume:a};
      if(a.demo){
       if(matchMedia('(prefers-reduced-motion: reduce)').matches||we.stage.dataset.webgl==='unavailable')return finishMove();
       pending.demo=a.demo;pending.pass=0;
       return playExample();
      }
      const moving=a.move||Object.keys(a.flags??{}).some(key=>(joints.has(key)||key.endsWith('/seat'))&&re.flags[key]!==a.flags[key]);
      if(!moving||matchMedia('(prefers-reduced-motion: reduce)').matches||we.stage.dataset.webgl==='unavailable'){
       finishMove();return;
      }
      // Socket flags describe the destination. Keep showing the plug in
      // hand until its joint settles, even when the next socket is loose.
      const panel=blankControls.get(a.key);
      const playing=t===null&&(n.startsWith('wire-')||a.sfpLoose||panel&&a.flags?.[panel.plate]!==undefined)?a:null;
      if(playing)next.playing=null;
      const batchMotion=guidedTransfer(re,next,a)??null;
      re={...re,benchChoice:next.benchChoice,removed:next.removed,flags:next.flags,playing,busy:true,exploded:false,batchMotion};
      const button=document.getElementById('toggle');
      if(button)button.disabled=true;
      const labEntry=document.getElementById('h100-lab');
      if(labEntry)labEntry.disabled=true;
      document.getElementById('hotspot').hidden=true;
      we.syncBusy(re);
      rs.render(re);
    },
    toggleRack() {
      if(re.busy||re.railLab||isH100Lab(re)||trainingRackBlocked(re))return;
      const looseLid=re.removed.has('cover-1')||!!re.cursor['cover-1'];
      if(re.step===null){
       const stripped=re.removed.has(mainId)||re.removed.has('daughter-1')||re.table&&re.removed.size>1;
       const attached=!re.rack&&looseLid?rackLinks.filter(d=>!re.flags[d.nearKey]):[];
       const hasAC=s=>s&&rackLinks.some(item=>item.type==='ac'&&!s.flags[item.nearKey]);
       // Once the two copies diverge, their patch panels stay independent,
       // even after the last supply has been disconnected.
       if(!re.rack&&(stripped||attached.length||rackSession)){
        benchSession=pauseWorkspace();
        // Start the example at the same lid position if the chassis can
        // still be serviced. Only this copy parks the heads for extension.
        const target=rackSession??(stripped
          ? {...Na(),flags:{},rack:true,extended:false,railStage:0}
          : {...Na(),rack:true,railStage:2,removed:new Set(re.removed),cursor:{...re.cursor},flags:{...re.flags}});
        rn({...target,labels:re.labels},false,true);rs.view('iso');
        we.notify(rackSession?'已恢复独立机架样机，工作台拆装和接线不变。':
          stripped?'工作台拆装进度已保留，当前查看机架中的独立样机。':
          '上盖未固定，查看已拉出的独立机架样机。样机已拔 '+attached.map(d=>d.name).join('、')+'，工作台接线不变。');
        return;
       }
       if(re.rack&&!benchSession&&hasAC(re)){
        // Switching views cannot unplug a live C13. Preserve both ends
        // on the rack and use a separate, unpowered bench copy.
        const parked=parkedSession(re);
        benchSession={state:{...parked,flags:{...parked.flags,...disconnected},
         selected:null,patch:null,rack:false,extended:true,railStage:null,view:'iso',solo:false,exploded:false}};
       }
       if(re.rack&&benchSession){
        const previous=benchSession;benchSession=null;
        rackSession={...parkedSession(re),patch:null,selected:null,fastKey:null,cableEnd:null,view:'iso',solo:false,exploded:false};
        resumeWorkspace({...previous,state:{...previous.state,labels:re.labels}});
        we.notify(hasAC(rackSession)?'已切换到断电工作台。机架样机的供电接线已保留。':'已回到工作台，保留原拆装进度。');return;
       }
      }
      const n = !re.rack, t = !n || looseLid;
      // Enter the rack with a chassis view when leaving the parts mat.
      (rn({ patch:null,view:re.table?'iso':re.view,selected:re.patch?null:re.selected,benchChoice:re.patch?null:re.benchChoice,solo:false,table:false,rack:n,railStage:t?2:0,extended:t,exploded:!1 },!!re.selected&&!re.patch,re.step!==null),
        we.notify(
          n
            ? t
              ? re.step!==null?"机架样机已断开机尾外线并拉出，工作台接线保持原样。":"已上架，机箱保持拉出"
              : "已上架，可沿滑轨拉出机箱"
            : "已返回工作台",
        ));
    },
    toggleExtended() {
      if(re.busy||re.railLab||re.step!==null)return;
      if (!re.rack) return we.notify("请先切换到机架模式。");
      const power=!re.extended&&rackLinks.find(x=>x.type==='ac'&&!re.flags[x.nearKey]);
      if(power){
        const isolated=!!re.flags[power.farKey];
        Ah.patch(power.id+(isolated?'/near':'/far'));
        return we.notify('请先断开 '+(isolated?power.port:power.far)+'。四路交流线均拔离机箱后再拉出。');
      }
      if(!re.extended&&re.step===null&&(re.railStage??0)===0){
       const live=rackLinks.find(x=>!re.flags[x.nearKey]);
       if(live){Ah.patch(live.id+'/near');return we.notify('请先拔下 '+live.name+' 服务器端，再拉出机箱。')}
      }
      if (re.extended && (re.removed.has("cover-1")||re.cursor["cover-1"])){
        Ah.select('cover-1',true);
        return we.notify(re.blocked||'已定位机箱上盖。装回并固定后再推入机架。');
      }
      const stage=((re.railStage??(re.extended?2:0))+1)%5;
      const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches&&we.stage.dataset.webgl!=='unavailable';
      rn({patch:null,table:false,solo:false,railStage:stage,extended:stage===2,exploded:false,busy:animate,transition:animate,selected:re.step===null?null:re.selected,view:re.step===null?'iso':re.view});
      if(!animate){if(re.selected)rs.focus(re.selected);else rs.view('iso')}
      we.notify(['已推入机架','中轨伸出，继续拉出内轨。','已到检修止挡。','两侧释放杆已下压，保持托稳。','已越过止挡，继续向内推。'][stage]);
    },
    toggleExploded() {
      if(re.busy||re.railLab||re.step!==null)return;
      const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches&&we.stage.dataset.webgl!=='unavailable';
      const expand=!re.exploded,selected=re.patch?null:re.selected;
      // The toolbar and the camera share the same preset when leaving the mat.
      const view=expand||(!selected&&re.view==='free')?'iso':re.view;
      (rn({ patch:null,selected,view,table:false,solo:false,exploded:expand,busy:animate,transition:animate },!animate&&!expand&&!!selected),
        we.notify(
          re.exploded
            ? "分解视图仅展示位置关系，不改变拆装状态。"
            : "已退出分解视图",
        ));
    },
    toggleLabels() {
      if(re.busy&&!re.batchMotion)return;
      rn({ labels: !re.labels });
    },
    view(n) {
      if(re.busy&&!re.batchMotion)return;
      (rn({ view: n,autoOverhead:false,nearWork:false }), rs.view(n));
    },
    zoom(n) {
      if(re.busy&&!re.batchMotion)return;
      rs.zoom(n);
    },
    reset() {
      benchSession=rackSession=null;beforeCardLab=null;pending=null;lastPress=-Infinity;
      (rn(Na(),false,true), rs.view("iso"), we.notify("已重置，全部部件已装回"));
    },
    training(n,id='all',phase='both',keep=false) {
      if(!n&&re.fastRails)return fastRailExit();
      const task=lessons.get(id);
      if(n&&(!task||id==='h100'&&re.busy))return;
      if(n&&id!=='h100')benchSession=rackSession=null;
      if(n&&id==='h100'&&!isH100Lab(re))beforeCardLab=re.step===null?pauseWorkspace():{state:Na()};
      if(!n&&isH100Lab(re)){
       pending=null;lastPress=-Infinity;
       const previous=beforeCardLab??{state:Na()};beforeCardLab=null;
       resumeWorkspace(previous);
       we.notify('已退出单卡演示，恢复整机状态。');return;
      }
      if(!n&&re.railLab){
       pending=null;lastPress=-Infinity;
       const mounted=re.lesson==='rack-in'&&!Th();
       rn({...Na(),rack:mounted,extended:!mounted,railStage:mounted?0:null,...(mounted?{removed:new Set(),cursor:{},flags:{...disconnected,...Object.fromEntries(rackLinks.map(d=>[d.nearKey,1]))}}:{})},false,true);
       rs.view('iso');we.notify(mounted?'机箱已就位，保持断电。':'已退出导轨操作。');return;
      }
      const inFlight=pending;
      pending=null;lastPress=-Infinity;
      if(n){
       rn(lessonState(task,phase,keep),true,true);
       we.notify(id==="h100"?"":we.stage.clientHeight<410?"":phase==="back"?"已断电，部件已拆出。按原孔位和线标装回。":task.name+" · 请按本步指引操作。");
       return;
      }
      if(Th()?.safety){
       rn(Na(),false,true);rs.view('iso');we.notify('已退出安全准备，返回断电工作台。');return;
      }
      // A lesson may show an extended rack without having trained cable
      // removal. Exit to the bench before the rack's parking rules run.
      const resume=inFlight?.resume??Th();
      const change=inFlight?{...inFlight.checkpoint,selected:resume.part,step:null,busy:false,batchMotion:null,playing:null}:{};
      if(inFlight){
        // During a pull the renderer already holds the released end pose.
        // Let go of spring catches in the last completed pose, including
        // each member of a repeated pass. Latched handles stay where left.
        const pass=inFlight.demo?.passes[inFlight.pass-1]??[resume];
        for(const selected of new Set(pass.map(op=>op.part)))
          releaseGrip({...inFlight.checkpoint,selected},change);
      }
      const flags=change.flags??re.flags;
      const toBench=re.rack&&(re.extended||re.railStage)&&rackLinks.some(d=>!flags[d.nearKey]);
      if(toBench)Object.assign(change,{rack:false,extended:true,railStage:null,transition:false,busy:false});
      const mat=!inFlight&&browsingMat({...re,...change});
      const checkpoint=inFlight?{...inFlight.checkpoint,selected:resume.part}:re;
      const cart=checkpoint.rack&&/^(drive|bridge)-/.test(checkpoint.selected);
      change.benchPass=benchStroke(toBench||cart?{...checkpoint,rack:false}:checkpoint)?checkpoint.selected:null;
      change.driveCart=!toBench&&cart&&checkpoint.selected.startsWith('drive-')&&
        Object.keys(flags).some(k=>flags[k]&&/^drive-\d+\/(bench|ssd)$/.test(k));
      const choice=exitServiceChoice(resume,{...re,...change});
      // Exiting a lesson can keep a lead on its mat while leaving the
      // close-up framed for the course, behind the free-mode toolbar.
      const matLead=(!re.rack||toBench)&&change.benchPass===checkpoint.selected&&lowerLeads.includes(checkpoint.selected)&&
       !choice.cableEnd;
      rn({...change,...choice,step:null,benchChoice:matLead?checkpoint.selected:mat?re.selected:null},!!(inFlight||toBench||matLead),!!(inFlight||toBench));
      we.notify(matLead?'':(toBench?'已返回工作台并保留接线。':'已退出训练，保留部件状态。')+'重新选课将从第一步开始。');
    },
  },
  we = rv(Ah),
  rs = X_(we.stage, {
    patch: Ah.patch, select: Ah.select, hitPiece: Ah.hitPiece, hitOptic: Ah.hitOptic,
    perform: performTarget,
    settled: finishMove,
    interrupted(){
      if(pending?.demo)pending.pass=pending.demo.passes.length;
      finishMove();
    },
    project: (n) => we.project(n),
    hover: (n) => we.hover(n),
    pin:(x,y)=>we.pin(x,y),
    orbit() {
      (!re.busy||re.batchMotion) && re.view !== "free" && rn({ view: "free",autoOverhead:false });
    },
  });
document.getElementById("hotspot").onclick=performTarget;
document.getElementById("work-piece").onclick=Ah.singlePart;
document.getElementById("work-focus").onclick=Ah.focus;
document.getElementById("work-dismiss").onclick=()=>Ah.select(null);
document.getElementById('work-choices').onclick=runPartChoice;
document.getElementById('inspector').addEventListener('click',runPartChoice);
document.getElementById("work-step").onclick=event=>{
 const check=Th();
 if(check){
  if(event.detail>1)return;
  if(re.selected!==check.part){
   if(!repeatStroke(event))Ah.select(check.part,true);
   return;
  }
 }
 performStep(event);
};
document.getElementById('work-port').onclick=performTarget;
document.getElementById("work-member").onclick=()=>{
 if(!re.busy)relatedControl(re)?.run();
};
rn({});
rs.view("iso");
