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
function yServiceBlock(s,id,i){
 if(currentOp(s)?.inspection)return;
 const off=k=>s.removed.has(k);
 if(yLeads.includes(id)){
  const gpu=harness[+id.slice(5)-1].device;
  if(i>=2&&i<10){
   if(!off('daughter-1'))return '请先移开 PCIe 扩展子板，再操作下方的两只 8 针插头。';
  }else if(!cardReady(s,gpu))
   return '先将 '+Dn(gpu)+' 插到底并固定挡板，再连接卡端供电。';
 }
 if(id.startsWith('gpu-')&&currentOp(s)?.move===1&&!s.flags[id+'/plug'])return '请先拔下这张卡的 12+4 针插头。';
 const missing=w=>off(w)||(s.cursor[w]||0)>2&&s.cursor[w]<10;
 if(id==='daughter-1'&&off(id)){
  const loose=yLeads.find(missing);
  if(loose)return '先复位 '+loose.slice(5)+' 号供电线的两支 8 针插头，子板会挡住插座。';
 }
}
