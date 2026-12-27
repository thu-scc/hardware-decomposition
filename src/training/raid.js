// Teaching retrofit. S8 and AIOM take one x8 host link each. The ROC's
// downstream lanes are independent of these two CPU ports.
const raidId='raid-1',raidLeads=['wire-44','wire-45'];
const raidService=[fanFrameId,...raidLeads];
// A tray lift needs clearance beyond the unplug stroke. Keep both
// backplane ends connected and route the two loose heads independently.
const parkJobs=withRaid?raidLeads.map((id,i)=>{
 const flag=id+'/park',port=i?'J18':'J17';
 const step=remove=>({...act((remove?'向前理开 ':'取回 ')+port+' 插头',remove?
  '握稳已拔出的 '+port+' 插壳，托住编织护套，沿中间空隙把余线向机头翻回，避开子板前沿。背板端保持连接。':
  '确认子板已锁定或已移至工作台。托住弯曲段和 '+port+' 插壳，沿原来的中间通路送回卡槽一侧，先不要插进阵列卡。',
  flag,{[flag]:+remove}),part:id,key:flag,remove,park:true});
 const out=step(true),back=step(false);
 out.title=out.label;back.title=back.label;
 return {id,flag,port,out:[out],back:[back]};
}):[];
const parkJob=token=>parkJobs.find(p=>p.flag===token);
function waitForParking(s){return parkJobs.find(p=>!onMat(s,p.id)&&!s.flags[p.flag])}
// The four side screws turn outwards, away from the parked card ends.
// Only a vertical lift or a reach under the frame needs the front gap.
function fanSideTurn(id,op){return id===fanFrameId&&op?.key?.startsWith(id+'/bolt')}
function trayInHand(s){return withRaid&&!daughterAnchored(s)&&!onMat(s,'daughter-1')}
// The two folded runs straddle the centre aisle. Only the cartridges
// still inside the chassis and the two innermost DIMMs on each side
// traverse a parked run. J18 lies over J17 at the crossing.
function parkingPath(s,id){
 if(!withRaid)return;
 const fan=!s.removed.has(fanFrameId);
 return id==='dimm-1'||id==='dimm-2'||fan&&(id==='fan-3'||id==='fan-7')?parkJobs[1]:
  id==='dimm-23'||id==='dimm-24'||fan&&(id==='fan-2'||id==='fan-6')?parkJobs[0]:null;
}
function parkedOver(s,id){
 const job=parkingPath(s,id);
 if(job&&s.flags[job.flag])return job;
}
function parkingChoice(s){
 if(!withRaid||!onMat(s,raidId)||!onMat(s,'brace-1'))return;
 const id=s.selected,op=currentOp(s);
 if(fanSideTurn(id,op))return;
 if(id==='daughter-1'&&!daughterBoltCard(op)&&(op?.remove||onMat(s,id)))return waitForParking(s);
 // A cable parked for board access stays put when inspecting the
 // waiting card or crossbar. Only offer the reverse stroke to a part
 // that can be fitted now, or to clear access to the fan bank.
 if(trayInHand(s))return;
 if(parkedOver(s,id))return parkJobs.findLast(p=>s.flags[p.flag]);
 if(!daughterAnchored(s)&&id!==fanFrameId&&
   (!raidLeads.includes(id)||!op?.remove&&!op?.move))return;
 if([raidId,'brace-1',fanFrameId].includes(id)||raidLeads.includes(id)&&!op?.park)
  return parkJobs.findLast(p=>s.flags[p.flag]);
}
function parkingBlock(s,id){
 const op=currentOp(s);
 if(!withRaid||op?.inspection||fanSideTurn(id,op))return;
 if(op?.park){
  if(s.removed.has(id)||!s.flags[id+'/lift'])return '请先断开这根线的阵列卡端。';
  if(!s.removed.has(raidId)||!s.removed.has('brace-1'))return '先移出阵列卡和 GPU 横梁，给插头留出转向空间。';
  if(trayInHand(s))return '请先将子板放平并锁定，或移至工作台。';
  if(op.remove){
   const held=Object.keys(s.flags).find(k=>k.endsWith('/seat')&&s.flags[k]&&parkingPath(s,k.slice(0,-5))?.id===id);
   if(held)return '先压入正在对位的'+Dn(held.slice(0,-5))+'，再理开 '+id.slice(5)+' 号线。';
  }
  const other=parkJobs[op.remove?0:1];
  if(other.id!==id&&!s.removed.has(other.id)&&!!s.flags[other.flag]!==op.remove)
   return '请先'+(op.remove?'理开 ':'取回 ')+other.port+' 插头。';
  return;
 }
 if(id==='daughter-1'&&(op?.key==='daughter-1/lock'||op?.move||op?.key==='daughter-1/prelift')){
  const loose=waitForParking(s);
  if(loose)return '先将 '+loose.port+' 的插壳和线束理到风扇架一侧，避开子板前沿。';
 }
 const parked=parkJobs.findLast(p=>s.flags[p.flag]);
 if(parked&&(parkedOver(s,id)||id===fanFrameId||id===raidId||id==='brace-1'||raidLeads.includes(id))){
  if(trayInHand(s))return '请先将子板放平并锁定，或移至工作台。';
  if(onMat(s,'daughter-1')&&[raidId,'brace-1'].includes(id))return '先装回扩展子板并锁定，保留已理开的插头。';
  return '先取回理在风扇架一侧的 '+parked.port+' 插头。';
 }
}
function pullStrap(id,clip){
 return isMcioLead(id)||raidLeads.includes(id)&&(!withRaid||id==='wire-44'&&clip==='clipB');
}
function isDataLoom(id){return isMcioLead(id)||raidLeads.includes(id)}
if(withRaid)define(raidId,[
 act('卸下 S8 挡板螺钉','确认 J17 和 J18 插头已退出卡端，背板端可以保留。扶稳卡边，卸下全高挡板的固定螺钉。',raidId+'/bolt',{[raidId+'/bolt']:1}),
 act('垂直拔出 S8 阵列卡','握住板边和全高挡板，平稳向上提。金手指退出槽口后，把卡放在防静电垫上。',raidId+'/grip',{},1)
],[
 act('核对阵列卡金手指','对照 S8 槽键检查 PCIe ×8 金手指缺口。短段靠机尾，手指避开触点。',raidId+'/edge'),
 act('对正 S8 与挡板下舌','对好槽键和后窗下舌，保持板卡竖直，先放至槽口。',raidId+'/seat',presentToSlot(raidId)),
 act('将阵列卡压入 S8','在板边两端均匀施力。×8 卡占用 ×16 插槽靠机尾挡板的一段，机头一侧留空，确认两端等高、挡板齐平。',raidId+'/seat',pressToStop(raidId),-1),
 act('固定 S8 阵列卡','扶稳折耳，拧紧原螺钉。先接下方 J18，再接上方 J17，核对两路盘组。',raidId+'/hole',{[raidId+'/bolt']:0})
]);
for(const id of raidLeads){
 const h=harness[+id.slice(5)-1],n=id.slice(5)+' · ',k=id+'/';
 const heads=[['a','clipA','lift',h.from],['b','clipB','pull',h.branch?'SAS 扩展器上行 A':h.to]];
 if(h.branch)heads.push(['branch','clipC','liftB','SAS 扩展器上行 B']);
 const out=[],back=[];
 for(const [key,clip,flag,name] of heads){
  const card=key==='a',strap=pullStrap(id,clip),vertical=h.direct&&card;
  out.push(act(n+'解锁 '+name,'核对 '+name+' 线签。握住接头外壳，'+(strap?'拉紧 MCIO 拉带，确认卡齿脱离。':'压住锁片，让卡齿脱离挡边。'),k+clip,{[k+clip]:1}),
   act(n+'拔下 '+name,'保持解锁，沿插座轴线向'+(vertical?'上':card?'机头':'机尾')+'直退，完全离座再松手。不要拉拽线身。',k+key,{[k+flag]:1,[k+clip]:0}));
  back.unshift(act(n+'接回 '+name,'对照 '+name+' 线签和防呆键，握住插壳向'+(vertical?'下':card?'机尾':'机头')+'推至锁齿自动扣紧。轻拉确认，复查接合面。',k+key,{[k+flag]:0}));
 }
 out.push(act(n+(h.direct?'移开 NVMe 直连线':'移开阵列卡数据线'),'确认所有插头都已退出，沿原路径理出线束，放入对应的线缆区。',k+'carry',{},1));
 back.unshift(act(n+(h.direct?'布放 NVMe 直连线':'布放阵列卡数据线'),'按端口组核对线签，保持接头根部平直，理顺弯曲段并避开风扇架导向槽。',k+'carry',{},-1));
 define(id,out,back);
}
function raidBlock(s,id){
 const wait=parkingBlock(s,id);
 if(wait||currentOp(s)?.park)return wait;
 const out=k=>onMat(s,k),ready=k=>!s.removed.has(k)&&!s.cursor[k];
 if(id===raidId){
  if(!daughterAnchored(s)||s.flags['wire-20/pull']||s.removed.has('wire-20'))return '先接好 20 号线的 S8 端并固定 PCIe 子板，再操作阵列卡。';
  const attached=hostPorts.find(p=>!portComplete(s,p));
  if(attached)return '先断开 '+attached.id.slice(5)+' 号线的阵列卡端 '+(attached===hostPorts[0]?'J17':'J18')+'，背板端可留在原位。';
 }
 if(withRaid&&id==='daughter-1'&&!daughterBoltCard(currentOp(s))&&!out(raidId))return '请先移走 S8 阵列卡。';
 if(!withRaid){
  if(id==='wire-41'){
   // The overlying NVMe run crosses only the jacket. The SATA
   // backplane plug is in the opposite bay, beyond the fan rail.
   const op=currentOp(s);
   if(!out(fanFrameId)&&!/\/(a|clipA)$/.test(op?.key))return '先移开风扇架，露出 41 号 SATA 线的背板端。';
   if(op?.move&&!out('wire-45'))return '请先移开上层 44、45 号 NVMe 线，再取放整条 41 号 SATA 线。';
  }
  if(id==='wire-45'&&out(id)&&out('wire-41'))return '先放回下层 41 号 SATA 线，再布放 45 号 NVMe 线。';
 }
 if(raidLeads.includes(id)){
  const op=currentOp(s);
  if(!op?.move&&/\/(a|clipA)$/.test(op?.key)){
   if(withRaid&&!ready(raidId))return '先将阵列卡装入 S8，固定挡板后再接线。';
   return;
  }
  if(op?.move===-1&&trayInHand(s))
   return '先将子板放平并锁定，再从前缘布放数据线。';
  if(!out(fanFrameId))return '先移开风扇架，露出背板数据口和理线路径。';
  if(id==='wire-45'&&op?.move&&!out('wire-44'))return '先移开上层 44 号线，再取放下层 45 号线。';
  if(id==='wire-44'&&out(id)&&out('wire-45'))return '先放回下层 45 号线，再布放 44 号线。';
 }
 if(id===fanFrameId&&out(id)){
  const missing=storagePorts.find(p=>portComplete(s,p));
  if(missing){
   const end=cableByCode.get(missing.flag);
   return '请先接好 '+missing.id.slice(5)+' 号线的背板端（'+end.name+'），再放回风扇架。';
  }
 }
}
function arrayHead(stage,t){
 return withRaid&&stage==='sas'?(t<.22?'a':t<.47?'b':t<.73?'branch':'carry'):(t<.27?'a':t<.61?'b':'carry');
}
function raidCamera(op,c,box){
 if(op.park){
  // The slack loop follows the chassis when the slides are extended.
  harness[Number(op.part.slice(5))-1].raidRoot.localToWorld(c.set(0,176,-12));
  box.setFromCenterAndSize(c,new I(165,312,475));return {yaw:on(-70),tilt:on(29)};
 }
 const key=op.key.split('/')[1];
 function frame(w,h,d,yaw,tilt){
  box.setFromCenterAndSize(c,new I(w,h,d));return {yaw:on(yaw),tilt:on(tilt)};
 }
 if(op.part===raidId){
  if(key==='edge')return frame(48,46,99,-88,-24);
  if(key==='grip'){c.y+=42;return frame(144,233,227,-126,45)}
  if(key==='seat'){
   if(!re.flags[op.key]){c.y+=81;return frame(105,233,217,-87,26)}
   return frame(104,97,169,-87,48);
  }
  return frame(48,44,52,167,40);
 }
 if(key==='carry'){
  const lead=harness[+op.part.slice(5)-1];
  box.setFromObject(lead.raidRoot,true);
  if(re.rack&&(lead.direct||!op.remove)){
   // Include the socket positions while the cable is still carried flat.
   // The direct NVMe loom also straightens completely on the way out.
   const chassis=lead.raidRoot.parent;
   for(const point of lead.points)box.expandByPoint(chassis.localToWorld(new I(...point)));
   if(lead.direct)for(const side of xe)box.expandByPoint(chassis.localToWorld(new I(side*lead.straightLength/2,202,0)));
  }
  box.expandByScalar(17);
  return {yaw:on(-22),tilt:on(68)};
 }
 const card=key==='a'||key==='clipA';
 if(card&&!withRaid)return frame(48,65,54,op.part==='wire-45'?30:42,op.part==='wire-45'?31:52);
 c.z+=card?5:-5;
 if(!withRaid&&op.part==='wire-45')return frame(54,54,72,119,36);
 return frame(54,54,72,card?-59:134,27);
}
