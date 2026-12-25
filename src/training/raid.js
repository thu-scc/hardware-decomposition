// Teaching retrofit. S8 and AIOM take one x8 host link each. The ROC's
// downstream lanes are independent of these two CPU ports.
const raidId='raid-1',raidLeads=['wire-44','wire-45'];
const raidService=[...fanFrameModules,fanFrameId,...raidLeads];
function pullStrap(id,clip){
 return isMcioLead(id)||raidLeads.includes(id)&&(!withRaid||id==='wire-44'&&clip==='clipB');
}
function isDataLoom(id){return isMcioLead(id)||raidLeads.includes(id)}
if(withRaid)define(raidId,[
 act('卸下 S8 挡板螺钉','确认 J17 和 J18 的两束数据线均已移开。扶稳卡边，卸下全高挡板的固定螺钉。',raidId+'/bolt',{[raidId+'/bolt']:1}),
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
 const out=k=>onMat(s,k),ready=k=>!s.removed.has(k)&&!s.cursor[k];
 if(id===raidId){
  if(!ready('daughter-1')||looseMcio(s,'wire-20'))return '先接好 20 号线并固定 PCIe 子板，再操作 S8 阵列卡。';
  if(!raidLeads.every(out))return '先移开 44、45 号数据线，避免提卡时拉扯前背板。';
 }
 if(withRaid&&id==='daughter-1'&&!out(raidId))return '请先移走 S8 阵列卡。';
 if(!withRaid){
  if(id==='wire-41'&&!out('wire-45'))return '先移开上层 44、45 号 NVMe 线，再操作下方的 41 号 SATA 线。';
  if(id==='wire-45'&&out(id)&&!ready('wire-41'))return '先接好下层 41 号 SATA 线，再布放 45 号 NVMe 线。';
 }
 if(raidLeads.includes(id)){
  if(withRaid&&!ready(raidId))return '先将阵列卡装入 S8，固定挡板后再接线。';
  if(!out(fanFrameId))return '先移开风扇架，露出背板数据口和理线路径。';
  if(id==='wire-45'&&!out('wire-44'))return '先移开上层 44 号线，再操作 45 号线。';
  if(id==='wire-44'&&out(id)&&!ready('wire-45'))return '先接好 45 号线，再布放 44 号线。';
 }
 if(id===fanFrameId&&out(id)&&!raidLeads.every(ready))return '请先接好 45、44 号线，再放回风扇架。';
}
function arrayHead(stage,t){
 return withRaid&&stage==='sas'?(t<.22?'a':t<.47?'b':t<.73?'branch':'carry'):(t<.27?'a':t<.61?'b':'carry');
}
function raidCamera(op,c,box){
 const key=op.key.split('/')[1];
 function frame(w,h,d,yaw,tilt){
  box.setFromCenterAndSize(c,new I(w,h,d));return {yaw:on(yaw),tilt:on(tilt)};
 }
 if(op.part===raidId){
  if(key==='edge')return frame(48,46,99,-88,-24);
  if(key==='grip'){c.y+=42;return frame(144,233,227,-126,45)}
  if(key==='seat')return frame(104,97,169,-87,48);
  return frame(48,44,52,167,40);
 }
 if(key==='carry'){
  box.setFromObject(harness[+op.part.slice(5)-1].raidRoot,true).expandByScalar(17);
  return {yaw:on(-22),tilt:on(68)};
 }
 const card=key==='a'||key==='clipA';
 if(card&&!withRaid)return frame(48,65,54,42,52);
 c.z+=card?5:-5;
 return frame(54,54,72,card?-59:134,27);
}
