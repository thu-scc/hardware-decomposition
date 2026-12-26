// The GPU procedure and its Y harness deliberately operate the same two joints.
const yLeads=harness.filter(h=>h.device?.startsWith('gpu-')).map(h=>h.id);
for(const id of yLeads){
 const h=harness[+id.slice(5)-1],gpu=h.device;
 const [a,b]=h.from.split(' / '),second='GPU_PWR'+b,num=id.slice(5)+' · ';
 const cap=gpu+'/clip',plug=gpu+'/plug',ca=id+'/clipA',cb=id+'/clipB',la=id+'/lift',lb=id+'/liftB';
 const press=(label,clip)=>act(num+'按下 '+label+' 锁舌','核对 CBL-PWEX-0962Y-30 的两支线标和 '+label+' 原位。捏住黑色壳体，按住靠出线侧的锁舌，使卡钩离开座体凸缘。',clip,{[clip]:1});
 const pull=(label,key,clip,lift)=>act(num+'拔下 '+label,'保持按压，握住 8 针插壳两边，沿插座轴线向上拔至针脚完全分离，再松开锁舌。不要拉拽导线。',id+key,{[lift]:1,[clip]:0});
 const connect=(label,key,lift)=>act(num+'插回 '+label,'按原线签辨认 '+label+'。检查键位和锁舌朝向，握住壳体垂直压入到底，确认锁舌回弹。',id+key,{[lift]:0});
 define(id,[
  act(num+'按住 H100 '+gpu.slice(4)+' 供电锁舌','核对原线签 '+h.from+'。托住卡尾 12+4 针插头，按下侧面锁舌。',cap,{[cap]:1}),
  act(num+'退出卡端 12+4 针插头','捏住插壳，沿接口轴线朝机头拉出。完全脱开后再将线束转向一侧，留出拔卡空间。',plug,{[plug]:1,[cap]:0}),
  press(a,ca),pull(a,'/a',ca,la),press(second,cb),pull(second,'/branch',cb,lb),
  act(num+'取出整条 Y 形线束','确认两只主板插头和卡端插头都已离座。托住分支和护套，沿原路移出，按卡号放在供电线区。',id+'/carry',{},1)
 ],[
  act(num+'取回原卡供电线','核对 '+h.from+' → '+h.to+' 和原线签。分开两支，托住线身沿原走向放回，避免折弯插头根部。',id+'/carry',{},-1),
  connect(second,'/branch',lb),connect(a,'/a',la),
  act(num+'接回 H100 '+gpu.slice(4)+' 供电','核对线签及防呆键，沿卡尾接口轴线推入 12+4 针插壳。保持护套平直，不要侧拉线束。',plug,{[plug]:0,[cap]:0}),
  act(num+'复查卡端锁舌','确认卡扣回弹，接合面贴平，两个主板插头均已扣紧。确认线身低于盖板且未受夹压。',cap)
 ]);
}
// One physical card plug is shared by the card and its numbered lead.
function syncYProgress(op,cursor,flags){
 const isCard=op.part.startsWith('gpu-'),id=isCard?'wire-'+(20+Number(op.part.slice(4))):op.part;
 const card=harness[+id.slice(5)-1].device,other=isCard?id:card,stage=cursor[other]||0;
 // Servicing the shared card plug cannot clear an independent loose
 // motherboard branch, even when its cursor happens to be 2 as well.
 if(isCard&&(flags[id+'/lift']||flags[id+'/liftB'])){
  if(stage!==procedures.get(id).split&&(op.key===card+'/clip'||op.key===card+'/plug'))
   cursor[id]=op.remove?cableRemovalIndex(id,flags):cableReturnIndex(cableByPart.get(id),flags);
  return;
 }
 // If only the card end was unplugged, tightening the last ear screw
 // makes that same loose end ready for insertion from either panel.
 if(isCard&&stage===2&&cursor[card]===procedures.get(card).ops.length-2&&flags[card+'/plug'])
  cursor[id]=procedures.get(id).ops.length-2;
 if(op.key!==card+'/clip'&&op.key!==card+'/plug')return;
 const end=procedures.get(other).ops.length;
 // Both paths share the last two actions, inserting and checking the latch.
 if(stage<=2||stage>=end-2)
   cursor[other]=flags[card+'/plug']?2:flags[card+'/clip']?1:op.key===card+'/plug'?end-1:0;
}
// The bridge sets the spacing of a seated pair before the ears are locked.
// The power harness still needs the stricter, fully secured state.
function cardSeated(s,gpu){return !s.removed.has(gpu)&&!s.flags[gpu+'/seat']}
function cardReady(s,gpu){
 return cardSeated(s,gpu)&&
   !s.flags[gpu+'/bolt-1']&&!s.flags[gpu+'/bolt1']&&
   ((s.cursor[gpu]||0)<=2||s.cursor[gpu]>=procedures.get(gpu).ops.length-2);
}
// Slots bounding each approach to the latch. An aperture can be shared
// by both branches even when the other end belongs to a different H100.
// Empty routes are open through the gap at the middle of the bank.
const yOpenings={
 21:{lift:[[1,2]],liftB:[[2]]},
 22:{lift:[[3]],liftB:[[2],[3]]},
 23:{lift:[[3,4]],liftB:[[3,4]]},
 24:{lift:[[3]],liftB:[[3]]},
 25:{lift:[[]],liftB:[[5],[6]]},
 26:{lift:[[6]],liftB:[[5,6]]},
 27:{lift:[[6],[7]],liftB:[[6],[7]]},
 28:{lift:[[7,8]],liftB:[[7,8],[5,6,7]]}
};
function yAccess(id,op,s){
 const n=Number(id.slice(5)),card=harness[n-1].device;
 const key=(typeof op==='string'?op:op?.key)?.split('/').at(-1);
 const end=op?.move?'':['a','clipA','lift'].includes(key)?'lift':
   ['branch','clipB','liftB'].includes(key)?'liftB':['b','clip','plug'].includes(key)?'plug':'';
 const routes=(yOpenings[n][end]??[[]]).map(path=>path.map(k=>'gpu-'+k));
 const remaining=route=>route.filter(k=>!s||!onMat(s,k)).length;
 const cards=routes.reduce((best,path)=>remaining(path)<remaining(best)?path:best);
 // Both 7 mm plug strokes stay in front of the tray. The loose Y
 // harness, on the other hand, swings back 23 mm across its edge.
 return {end,board:end?'':'away',cards,above:[],below:[],card,routes};
}
// Close only sockets for which this refit would seal the last hand path.
// A detached 16-pin plug and the opposite 8-pin branch remain independent.
function yBranchesUnder(s,refit){
 const blocked=[];
 for(const id of yLeads){
  if(s.removed.has(id))continue;
  for(const key of ['lift','liftB']){
   const flag=id+'/'+key;
   if(!s.flags[flag])continue;
   const {routes}=yAccess(id,flag,s);
   const clear=routes.filter(route=>route.every(k=>onMat(s,k)));
   if(clear.length&&clear.every(route=>route.some(k=>refit.has(k))))blocked.push(flag);
  }
 }
 return blocked;
}
function yServiceBlock(s,id){
 const op=currentOp(s);
 if(op?.inspection)return;
 const off=k=>s.removed.has(k);
 if(yLeads.includes(id)){
  const {end,card,cards,board}=yAccess(id,op,s);
  if(board==='away'&&!off('daughter-1'))return '整条 Y 线移出时要越过子板前缘。请先移开 PCIe 扩展子板。';
  if(end==='plug'&&!cardReady(s,card))return '先将 '+Dn(card)+' 插到底并固定挡板，再连接卡端供电。';
  const over=cards.filter(k=>!onMat(s,k));
  if(over.length)return '先移开 H100 '+over.map(k=>k.slice(4)).join('、')+'，留出操作 '+cableByCode.get(id+'/'+end).name+' 锁舌的空间。';
 }
 if(id.startsWith('gpu-')){
  if(op?.move===1&&!s.flags[id+'/plug'])return '请先拔下这张卡的 12+4 针插头。';
  if(onMat(s,id)&&op?.key===id+'/seat'){
   const loose=yBranchesUnder(s,new Set([id]))[0];
   if(loose)return '先接回 '+cableByCode.get(loose).name+' 的 8 针插头，这张卡会挡住插座。';
  }
 }
 if(id==='daughter-1'&&off(id)){
  const loose=yLeads.find(off);
  if(loose)return '先放回 '+loose.slice(5)+' 号 Y 形供电线，子板会挡住整线的布线路径。';
 }
}
