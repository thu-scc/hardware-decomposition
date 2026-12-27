// A screw is identified by its physical joint. A hole and a temporary PCIe
// blank can have different camera targets but always share the same screw.
const fastHardware=(()=>{
 const parts=new Map(),controls=new Map();
 for(const [id,pr] of procedures){
  const rows=new Map(),runs=new Map();
  let group;
  for(const op of pr.ops){
   const key=Object.keys(op.flags||{}).find(k=>k.includes('/bolt'));
   // A card and its temporary window plates exchange the original hardware.
   // Count both plate placement and screw turns in that part of the cycle.
   const spare=/^(?:nic|gpu|raid)-/.test(id)&&op.key?.includes('/blank');
   if(!key&&!spare){group=null;continue}
   if(!group||group.remove!==op.remove||group.spare!==spare){
    group={start:op.index,remove:op.remove,spare,steps:[],length:pr.ops.length};
   }
   const flag=key||Object.keys(op.flags)[0];
   group.steps.push({op,flag,value:op.flags[flag]});
   runs.set(op.index,group);
   if(!key)continue;
   if(!rows.has(key))rows.set(key,{key,id,turn:[],spare:[]});
   const row=rows.get(key);
   (spare?row.spare:row.turn)[op.flags[key]]=op;
   if(spare)row.plate=op.key.replace('/blankBolt','/blank');
   controls.set(key,row);controls.set(op.key,row);
  }
  if(!rows.size)continue;
  const list=[...rows.values()];
  if(id.startsWith('sink-'))list.reverse();
  parts.set(id,{pr,list,runs});
 }
 return {parts,controls};
})();
const captiveFastener=id=>/^(sink|cpu|ocp)-/.test(id);
function fastPhysical(key){
 if(fastRailKeys.includes(key))return key;
 if(/^wire-(?:29|3[0-6])\/lock\/b$/.test(key))return key;
 return fastHardware.controls.get(key)?.key||'';
}
// The cursor records HOW MANY operations are complete in the active group.
// The flags record WHICH ones. Never assume the first N holes are empty.
function fastAdvance(s,group,chosen){
 const pending=group.steps.filter(a=>(s.flags[a.flag]||0)!==a.value);
 let op=chosen||pending[0]?.op;
 if(!op)return;
 if(!chosen&&op.part==='daughter-1')
  op=pending.find(row=>onMat(s,daughterBoltCard(row.op)))?.op??op;
 if(!chosen&&(op.part===mainId||op.part===frontFrameId)){
  const over=op.part===mainId?mainBoltOwners:frontBoltOwners;
  op=pending.find(row=>over(row.op).every(id=>onMat(s,id)))?.op??op;
 }
 // Manual turns are allowed. Derive the next recommended number from the
 // remaining physical joints, even after several out-of-order turns.
 if(chosen&&op.part.startsWith('sink-')&&pending[0]&&pending[0].op!==chosen){
  const number=op.key.slice(-1),next=pending[0].flag.slice(-1),verb=op.remove?'松开':'锁紧';
  const orderNote='当前选中 '+number+' 号，建议先'+verb+' '+next+' 号。';
  const orderFeedback='已'+verb+' '+number+' 号，偏离推荐顺序。下一颗请'+verb+' '+next+' 号。';
  op={...op,orderNote,orderFeedback,button:'手动'+verb+' '+number+' 号螺钉',text:orderNote+op.text};
 }
 // Number 4 need not be the last SATA screw in free exploration.
 if(op.part.startsWith('drive-')&&(pending.length===1)!==Object.hasOwn(op.flags,op.part+'/bolt4')){
  const close=op.remove?(pending.length===1?'保持托架和盘体贴合，准备翻面。':'把螺钉放入零件盘，勿让盘体滑出。'):
   (pending.length===1?'检查四颗螺钉均贴合，螺头不可高出导轨。':'保持盘体平整，避免过紧。');
  op={...op,text:op.text.split('。')[0]+'。'+close};
 }
 if(op.part===fanFrameId&&!op.remove){
  const check='轻提两端，确认支架已固定。';
  if((pending.length===1)!==op.text.endsWith(check))op={...op,text:op.text.replace(check,'')+(pending.length===1?check:'')};
 }
 const nextIndex=(group.start+group.steps.length-pending.length+1)%group.length;
 return nextIndex===(op.index+1)%group.length?op:{...op,nextIndex};
}
function fastBatchOp(s,op){
 if(op&&!op.remove&&onMat(s,op.part)&&/^(gpu|nic|raid)-/.test(op.part)){
  const pr=procedures.get(op.part);
  const needed=pr.ops.find(a=>a.accessory&&!a.remove&&Object.entries(a.flags).some(([k,v])=>(s.flags[k]||0)!==v));
  if(needed)return needed;
  if(op.accessory)op=pr.ops.find(a=>!a.remove&&!a.accessory);
 }
 const group=op&&fastHardware.parts.get(op.part)?.runs.get(op.index);
 return group?fastAdvance(s,group)||op:op;
}
function fastCandidate(s,row,base){
 if(!base||!row||row.id!==base.part)return;
 const {id,key,plate}=row,open=s.flags[key]?0:1;
 if(looseSSD(s,id))return;
 // The captive AIOM screw needs the card flush with the chassis. Both
 // optical ports can travel with the card, whatever their current state.
 if(id==='ocp-1')return !s.removed.has(id)&&!s.flags[id+'/release']?row.turn[open]:undefined;
 // The plate and its own screw live on the rear rail. Lifting a bolt
 // there cannot skip a protective cap on the card lying on the mat.
 if(plate&&s.removed.has(id))return s.flags[plate]?row.spare[open]:undefined;
 if(nvCapInfo(base.key))return;
 const data=fastHardware.parts.get(id),i=base.index;
 // Both directions remain available up to the next physical movement.
 // In particular a loose screw can go straight back before the part lifts.
 const reachable=row.turn.some(op=>{
  const group=data.runs.get(op.index);
  if(i>=group.start&&i<=group.start+group.steps.length)return true;
  // An aligned cover or card can be secured directly from its visual check.
  return i+1===group.start&&!base.remove&&!base.move&&!Object.keys(base.flags).length;
 });
 if(!reachable)return;
 return row.turn[open];
}
function fastStep(s,base){
 if(s.fastRails&&s.step===null)return fastRailOp(s);
 if(!base||s.step!==null)return base;
 if(s.fastKey){
  const panel=plateSelection(s);
  if(panel){
   const {pr}=fastHardware.parts.get(panel.id);
   const key=s.flags[panel.plate]?panel.plate:panel.insert,action=pr.ops.find(op=>op.key===key);
   return action;
  }
  const row=fastHardware.controls.get(s.fastKey),chosen=fastCandidate(s,row,base);
  if(chosen){
   const {runs}=fastHardware.parts.get(row.id),group=runs.get(chosen.index);
   // The AIOM screw sets the mechanical direction independently of the
   // port cursor. Loosening leads to withdrawal, tightening resumes refit.
   if(group.spare||row.id==='ocp-1')return chosen;
   const turn=fastAdvance(s,group,chosen);
   // Taking a real screw from the tray starts the matching refit run.
   // A numbered control or an empty hole still undoes just one turn.
   // A disconnected rear card may still be waiting for its last plug
   // after a previous refit. Allow a fresh withdrawal in that case.
   if(chosen.remove&&rearHost(row.id)&&rearProgress(s,row.id,s.flags,false)===group.start)return turn;
   if(chosen.remove===base.remove||s.trayTurn===row.key&&!chosen.remove&&!group.spare)return turn;
   // Undo just this turn in the active run. The opposite action supplies
   // the physical motion and instructions, never the procedure position.
   const pair=group.spare?row.spare:row.turn;
   const active=runs.get(pair.find(op=>op.remove===base.remove).index);
   const done=active.steps.filter(a=>(chosen.flags[a.flag]??s.flags[a.flag]??0)===a.value);
   return {...turn,undoTurn:true,nextIndex:active.start+done.length};
  }
 }
 return fastBatchOp(s,base);
}
// A removed fastener leaves no pick mesh. Reuse each mounting plane's
// depth check, but allow a different, still reachable seat on this part.
// Guided steps own just their current seat, never the rest of the group.
function openFastSeat(s,op,pick,hit,parts){
 if(s.busy||s.solo||s.exploded||s.patch||browsingMat(s)||pick.binScrew())return;
 if(s.fastRails){
  if(s.blocked)return;
  for(const key of fastRailKeys){
   if(s.flags[key])continue;
   const seat=lessons.get('rack-in').rawSteps.find(a=>a.key===key);
   if(openRailSeat(s,seat,pick))return key;
  }
  return;
 }
 const id=s.selected??hit,data=fastHardware.parts.get(id);
 if(!data||s.railLab||captiveFastener(id))return;
 const active=fastPhysical(op?.key);
 let base;
 for(const row of data.list){
  if(!s.flags[row.key])continue;
  let key;
  if(active===row.key){
   if(s.blocked)continue;
   key=op.key;
  }else{
   if(s.step!==null)continue;
   base??=serviceOperation(s.selected?s:{...s,selected:id},data.pr);
   const choice=fastCandidate(s,row,base);
   if(choice?.flags[row.key]!==0)continue;
   key=choice.key;
  }
  // Card and blank share the same threaded seat. Use the fixed opening,
  // even when the refit action has a separate camera target on the card.
  if(blankControls.has(row.key))key=blankControls.get(row.key).fasten;
  if(fittingSurface(id,key,hit,pick.surfaceKey(),pick.hitPoint(),parts,s.flags,pick.hitRay()))return row.key;
 }
}
function fastSelect(key,fromTray=false){
 if(re.busy||re.step!==null||re.exploded||re.solo)return false;
 if(re.fastRails){
  if(!fastRailKeys.includes(key))return false;
  rn({fastRails:{...re.fastRails,key},fastKey:key,cableEnd:null},true);
  return true;
 }
 if(re.railLab)return false;
 const physical=fastPhysical(key);
 if(!physical)return false;
 if(physical.startsWith('wire-')&&typeof cablePick==='function'){cablePick(physical);return true}
 const row=fastHardware.controls.get(physical);
 if(!row)return false;
 const id=row.id,base=serviceOperation({...re,selected:id},procedures.get(id));
 const available=fastCandidate(re,row,base);
 we.notify('');
 // An empty fixing hole does not exist until its part is in place.
 // Follow the same selection path as a tap on the loose part. Otherwise
 // merely checking a screw would lift a board off the mat into midair.
 if(!available&&onMat(re,id)&&(!re.rack||rackWorkbench(re))){
  // A second pick aimed at a screw ends the raised selection, without
  // treating it as a request to install the whole part underneath.
  if(re.benchChoice===id)
   rn({selected:id,benchChoice:null,benchMember:null,table:false,benchPass:id,fastKey:null,cableEnd:null});
  else Ah.select(id,false);
  if(!re.blocked)we.notify('请先完成「'+currentOp(re).label+'」。');
  rs.focus(id);
  return true;
 }
 const trayTurn=fromTray&&available&&!available.remove&&!row.spare.includes(available)?physical:null;
 // A tray screw may also belong to an assembly still on the bench
 // (for example the I/O bracket). Preserve its pose through refocus.
 const parked=onMat(re,id)&&(!re.rack||rackWorkbench(re))&&
  (!id.startsWith('drive-')||re.flags[id+'/bench']);
 rn({selected:id,fastKey:available?physical:null,trayTurn,cableEnd:null,patch:null,table:false,
  ...(parked?{benchPass:id}:{})},true);
 if(re.blocked)we.notify(re.blocked);
 else if(!available)we.notify('请先完成「'+currentOp(re).label+'」。');
 return true;
}
function fastName(id,i){
 const n=i+1;
 if(id==='cover-1')return ['左侧','右侧'][i];
 if(id==='brace-1')return ['左端靠机头','左端靠机尾','右端靠机头','右端靠机尾'][i];
 if(id.startsWith('trim-'))return '正面下方';
 if(id===frontFrameId)return i<2?['左侧','右侧'][i]:'底部 '+(i-1);
 if(id===frontBoardId)return '从左 '+n;
 if(id===cageId)return ['左后','左前','右后','右前'][i];
 if(id==='fanframe-1')return ['左侧下孔','左侧上孔','右侧下孔','右侧上孔'][i];
 if(jumperIds.includes(id))return ['后窗左侧','后窗右侧'][i];
 if(id==='riser-1')return ['机尾端','中部','金手指端'][i];
 if(id==='daughter-1')return ['机尾左侧','机尾右侧','板中左侧','板中右侧'][i];
 if(id===mainId)return mainSites[i];
 if(id.startsWith('drive-'))return ['左前','右后','右前','左后'][i];
 if(id.startsWith('sink-'))return ['左中','右中','左后','右前','右后','左前'][i];
 if(id.startsWith('cpu-'))return 'SP5 压框';
 if(id.startsWith('gpu-'))return '后窗 '+(n===1?'A':'B');
 if(id==='ocp-1')return '蓝色手拧螺钉';
 return '后窗挡板';
}
// Both selectors and the hover text identify the physical screw, including
// a spare plate that reuses the card's original hardware.
function fastInfo(s,row,i){
 const {id,key}=row,off=!!s.flags[key],captive=captiveFastener(id);
 const label=id.startsWith('gpu-')?(i?'B':'A'):String(i+1);
 const state=off?(captive?'已松':'已取下'):row.plate&&s.flags[row.plate]?'锁在挡板':'已锁';
 const name=label+(jumperIds.includes(id)?' 号六角螺柱 · ':' 号螺钉 · ')+fastName(id,i);
 return {key,label,name,state,off,action:(off?'锁回':captive?'松开':'卸下')+name};
}
function railFastInfo(s,key,i){
 // Rail flags record installed screws. Component flags record removed ones.
 const label=['左前','左后','右前','右后'][i],off=!s.flags[key],name=label+'内轨螺钉';
 return {key,label,name,off,state:off?'已取下':'已锁',action:(off?'装入':'卸下')+name};
}
function fastTitle(s,key){
 const physical=fastPhysical(key);
 if(!physical)return '';
 if(fastRailKeys.includes(physical)){
  const {name,state}=railFastInfo(s,physical,fastRailKeys.indexOf(physical));
  return name+' · '+state;
 }
 if(physical.startsWith('wire-'))return Dn(physical.split('/')[0])+' · 线座压片螺钉 · '+(s.flags[physical]?'已松':'已锁');
 const row=fastHardware.controls.get(physical),i=fastHardware.parts.get(row.id).list.indexOf(row);
 const {name,state}=fastInfo(s,row,i);
 return Dn(row.id)+' · '+name+' · '+state;
}
function fastOptions(s,id=s.selected){
 const empty={items:[],resume:false,note:''};
 if(s.step!==null||s.solo||s.patch||s.table)return empty;
 if(s.fastRails){
  const items=fastRailKeys.map((key,i)=>({...railFastInfo(s,key,i),active:key===s.fastRails.key,available:true,disabled:!!s.busy}));
  return {...empty,items};
 }
 const data=fastHardware.parts.get(id);
 if(!data||s.railLab)return empty;
 const base=serviceOperation(s,data.pr),current=currentOp(s),active=fastPhysical(current?.key);
 const items=data.list.map((row,i)=>{
  const op=fastCandidate(s,row,base);
  // A blocked suggested hole must not disable a different open slot,
  // including tightening the one screw just removed through that slot.
  const separate=op?.accessory||id==='daughter-1'||id===mainId||id===frontFrameId||id==='ocp-1';
  const disabled=!op||s.busy||s.exploded||(separate?ov({...s,fastKey:row.key,cableEnd:null}):s.blocked);
  return {...fastInfo(s,row,i),active:active===row.key,available:!!op,disabled:!!disabled};
 });
 return {items,resume:!!s.fastKey&&fastPhysical(fastBatchOp(s,base)?.key)!==active,note:current?.orderNote||''};
}
function fastResume(){
 if(re.busy||!fastOptions(re).resume)return;
 rn({fastKey:null},true);
}
function fastPanel(s,id){
 const {items,resume,note}=fastOptions(s,id);
 if(!items.length||s.fastRails)return '';
 const loose=items.filter(row=>row.off).length,any=items.some(row=>row.available);
 let button='';
 const buttons=items.map(({key,label,name,state,off,active,available,disabled,action},i)=>{
  if(active&&available)button='<button type="button" id="fast-turn" class="fast-turn" '+(disabled?'disabled':'')+'>'+action+'</button>';
  return '<button type="button" class="'+(off?'loose':'')+'" id="fast-pick-'+(i+1)+'" data-fast-key="'+key+
   '" title="'+name+' · '+state+'" aria-label="'+name+'，'+state+'" aria-pressed="'+active+'" '+(disabled?'disabled':'')+'><b>'+label+'</b><small>'+state+'</small></button>';
 }).join('');
 const notes=[];
 if(s.exploded)notes.push('合并视图后可操作螺钉。');
 else if(!s.blocked&&!any&&currentOp(s))notes.push('请先完成「'+currentOp(s).label+'」。');
 else if(!s.blocked&&any&&!button)notes.push('点选编号可单独松开或锁回螺钉。');
 if(id.startsWith('sink-')&&any)notes.push('散热器按 6 → 1 松开，按 1 → 6 锁紧。');
 const reset=resume?'<button type="button" id="fast-resume" class="fast-resume">继续原步骤</button>':'';
 return '<section class="fast-panel" aria-label="逐颗拆装螺钉"><h3>逐颗拆装 <span>'+(captiveFastener(id)?'已松 ':'已取下 ')+loose+' / '+items.length+
  '</span></h3><div class="fast-grid">'+buttons+'</div>'+
  (note?'<p class="fast-order" role="status">'+note+'</p>':'')+button+reset+
  (notes.length?'<p class="fast-note">'+notes.join('')+'</p>':'')+'</section>'+(id==='cover-1'?fastRailEntry(s):'');
}
function fastBind(element){
 const entry=element.querySelector('#fast-rail-enter'),exit=element.querySelector('#fast-rail-exit');
 if(entry)entry.onclick=fastRailStart;
 if(exit)exit.onclick=fastRailExit;
 for(const b of element.querySelectorAll('[data-fast-key]'))b.onclick=()=>fastSelect(b.dataset.fastKey);
 const turn=element.querySelector('#fast-turn');
 if(turn)turn.onclick=event=>{if(fastPhysical(currentOp(re)?.key))Ah.togglePart(event)};
 const resume=element.querySelector('#fast-resume');
 if(resume)resume.onclick=fastResume;
}

// Use the ungrouped operations for the unloaded pose and individual turns.
// The guided lesson may demonstrate all four screws with a single click.
const fastRailKeys=['rail/L/bolt1','rail/L/bolt2','rail/R/bolt1','rail/R/bolt2'];
function fastRailEntry(s){
 if(s.step!==null||s.railLab||s.solo||s.patch||s.table)return '';
 return '<section class="fast-panel rail-practice"><button id="fast-rail-enter" class="fast-turn" type="button" '+
  (s.busy||s.exploded?'disabled':'')+'>'+Te('rack')+'单练内轨螺钉 · 4 颗</button>'+
  '<p class="fast-note">在升降台上练习，保留当前拆装进度。</p></section>';
}
function fastRailStart(){
 if(re.busy||re.railLab||re.solo||re.exploded||re.step!==null||re.table)return;
 const task=lessons.get('rack-out'),flags={...task.initial.flags};
 for(const step of task.rawSteps){
  if(fastRailKeys.includes(step.key))break;
  Object.assign(flags,step.flags);
 }
 const key=fastRailKeys[0],{state:source,origin}=pauseWorkspace();
 we.notify('');
 rn({...Na(),...task.initial,flags,removed:new Set(),cursor:{},selected:'cover-1',lesson:task.id,
  step:null,railStage:null,labels:source.labels,fastRails:{source,key,origin},fastKey:key},true,true);
}
function fastRailBlock(s){
 const f=s.flags;
 if(!s.rack||!s.railLab||s.extended||s.railStage||s.patch||s.selected!=='cover-1'||
    !f['rail/support']||f['rail/feed']||f['rail/pull']||rackLinks.some(d=>!f[d.nearKey]))
  return '内轨螺钉只可在机箱断开外接线、完全离架且升降台稳定支撑后操作。';
 if(['L','R'].some(side=>!f['rail/'+side+'/align']||!f['rail/'+side+'/slide']))
  return '先对准两侧内轨挂钩，滑到固定孔对齐的位置。';
 return null;
}
function fastRailOp(s){
 const key=s.fastRails.key,task=lessons.get(s.flags[key]?'rack-out':'rack-in');
 const op=task.rawSteps.find(a=>a.key===key);
 return {...op,remove:!!s.flags[key],text:op.text.replace('本例选装两颗','本例每侧选装两颗')};
}
function fastRailExit(){
 if(!re.fastRails||re.busy)return;
 const {source,origin}=re.fastRails;
 we.notify('');
 const focus=!!source.selected&&source.view==='free';
 const view=source.view==='free'&&!focus?'iso':source.view;
 rn({...source,fastRails:null,view},focus,true);
 if(source.selected)rs.restoreWorkView?.(origin);
 if(!focus)rs.view(view);
}
function fastRailPanel(s){
 const {source}=s.fastRails,op=fastRailOp(s),{items}=fastOptions(s);
 const loose=items.filter(row=>row.off).length;
 const buttons=items.map(({key,label,name,active,off,state,disabled},i)=>
  '<button type="button" id="fast-rail-'+i+'" data-fast-key="'+key+'" aria-pressed="'+active+
   '" class="'+(off?'loose':'')+'" aria-label="'+name+'，'+state+'" '+(disabled?'disabled':'')+
   '><b>'+label+'</b><small>'+state+'</small></button>'
 ).join('');
 return '<div class="panel-head"><button id="fast-rail-exit" type="button">'+Te('back')+'返回'+(source.rack?'机架':'工作台')+
  '</button><span class="status">升降台支撑</span></div><div class="panel-scroll">'+
  '<h2>内轨螺钉</h2><span class="spec">离架单练 · M4 × 4 平头螺钉</span>'+
  '<section class="fast-panel"><h3>逐颗拆装 <span>已取下 '+loose+' / 4</span></h3><div class="fast-grid">'+buttons+
  '</div><p class="fast-note">面向机头判断左右。机箱已断开外接线，完全离架，由升降台承托。</p></section>'+
  '<section class="live-op"><h3>'+op.label+'</h3><p>'+op.text+'</p></section>'+
  '<p class="description">本次单练独立于原机箱。返回后恢复进入前的拆装进度。</p></div>'+bh(s);
}
