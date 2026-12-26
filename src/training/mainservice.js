// MNL-2560 Fig. 2-1 marks ten attachment holes. The numbering below is
// the tutorial's locator order. The four power posts move with the PCB.
const mainId='main-1',mainHoles=[[-206,102],[-63,102],[63,102],[205,102],[-205,-137.5],[205,-137.5],[-53,-222],[55,-184],[-52.5,-91],[51.6,-91]];
const mainSites=['前缘左角','前缘左内','前缘右内','前缘右角','左侧电源座旁','右侧电源座旁','后伸区左侧','后伸区右侧','中央左侧','中央右侧'];
const mainKey=i=>mainId+'/bolt'+(i+1);
function mainFixings(g,pan){
 const mount=cutGroup(pan,'spacers');
 for(const [i,[x,z]] of mainHoles.entries()){
  const key=mainKey(i);
  // Hollow supports stay on the lower pan when the board leaves.
  const hex=Array.from({length:6},(_,k)=>[3.43*Math.cos(k*Math.PI/3),3.43*Math.sin(k*Math.PI/3)]);
  netSheet(mount,Ce,x,7.15,z,hex,[],[[0,0,1.58]],10.70,'y');
  yt(mount,Be,x,8.85,z,1.54,.15,'y',16);
  const q=joint(g,key,x,15.9,z,(node,t)=>{
   node.rotation.y=5.5*Math.PI*Ze(t,0,.86);node.position.y+=6.2*t+10*Ze(t,.59,1);node.visible=t<1;
  });
  joints.get(key).duration=.58;
  yt(q,an,0,-3.46,0,1.43,5.16,'y',16);ds(q,0,0,0,2.69);
  for(let j=0;j<6;j++)yt(q,Ce,0,-5.79+j*.54,0,1.52,.19,'y',16);
  target(g,key,x,16.35,z);
 }
 joint(g,mainId+'/clear',0,0,0,()=>{});joints.get(mainId+'/clear').duration=.83;
 target(g,mainId+'/clear',-187,15.1,106.35);
 target(g,mainId+'/carry',185,15.1,106.35);
}
function mainPose(w,t,preview){
 // Keep the exploded stack referenced to the pan even when the live
 // procedure has already parked the motherboard on the mat.
 if(preview)return;
 const open=joints.get(mainId+'/clear').t;
 // Clear the locating shoulders before easing the four PSU receptacles
 // from beneath the projecting shelf. Then lift the assembly evenly.
 w.y+=5.2*Ze(open,0,.32)+204*Ze(t,0,1);
 w.z+=26*Ze(open,.30,1);
}
function mainScrew(i,out){
 const key=mainKey(i),text=(i+1)+' · '+mainSites[i];
 return act((out?'卸下':'装回')+'主板螺钉 '+text,
  (out?'托住板边，用匹配的十字批头垂直咬合这颗螺钉。逆时针旋出并放进主板螺钉格，六角支柱留在底盘上。':
  '对正镀环和底盘支柱，放回同孔取出的螺钉。先用手起扣，再均匀拧紧。不要靠螺钉拉动电路板。')+
  (i===0?'图中编号便于练习定位，装配顺序和扭矩以实机资料为准。':''),key,{[key]:+out});
}
{
 const clear=mainId+'/clear',grip=mainId+'/carry',holes=mainHoles.map((_,i)=>i);
 define(mainId,[
  ...holes.map(i=>mainScrew(i,true)),
  act('托起板边，避开电源仓','确认十颗螺钉已取下，排线、接头和周边板卡都已移开。握住电路板两侧，稍微提起，向机头移开电源插座。遇阻即停。',clear,{[clear]:1}),
  act('双手水平提离主板','四只电源座完全露出后垂直提起。不要抓电源立柱或扳动处理器压框。平放在防静电垫上，保护插座触点。',grip,{},1)
 ],[
  act('放回 H13DSG-O-CPU','检查底盘没有多余支柱或遗落螺钉。四只电源座朝向机尾，保持主板水平，先下放到支柱上方。',grip,{},-1),
  act('对准十个主板安装孔','将四只电源座引入机尾仓下方，托住板边沿支柱落下，核对十个镀环中心。不要把底部元件压在支柱上。',clear,{[clear]:0}),
  ...holes.reverse().map(i=>mainScrew(i,false))
 ]);
}
function mainDependencies(){
 return [fanFrameId,batteryId,'riser-1','daughter-1','ocp-1',...['psu','sink','cpu','dimm'].flatMap(k=>Eh(Nr.find(v=>v.kind===k))),
  ...activeHarness.filter(h=>!h.device?.startsWith('sink-')&&!fanLoomIds.includes(h.id)).map(h=>h.id)];
}
function mainBlock(s,id){
 if(s.removed.has(fanFrameId)&&fanFrameContents.includes(id))return;
 if(id===mainId){
  const required=mainDependencies().find(k=>!onMat(s,k));
  if(required)return '请先移开'+Dn(required)+'。主板需在上层组件、接线和插接件全部脱开后才能取出。';
  if(!s.flags[inletKey])return '请先从主板 JIPMB1 拔下进风传感器引线，背板支架可留在原位。';
 }else if((s.removed.has(mainId)||s.cursor[mainId])&&!bayAccess.has(id)&&!/^(drive|blank|cover|trim|intake)-/.test(id)){
  return '先把 CPU 主板放回底盘，装齐十颗固定螺钉。';
 }
}
function mainCamera(key,c,box){
 if(key.startsWith(mainId+'/bolt')){
  c.y-=1.2;
  box.setFromCenterAndSize(c,new I(43,37,45));
  return {yaw:on(0),tilt:on(86)};
 }
 c.x=0;c.z-=174;c.y+=key.endsWith('/carry')?(re.removed.has(mainId)?-69:110):28;
 box.setFromCenterAndSize(c,new I(473,key.endsWith('/carry')?326:161,433));
 return {yaw:on(8),tilt:on(66)};
}
