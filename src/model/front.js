// The intake, folded cage rails and front trim are a service reconstruction.
// Backplane fastener positions follow Supermicro's AS-4125GS-TNRT WEEE §6.
const cageId='cage-1',intakeId='intake-1';
const intakeIds=[intakeId,'intake-2','intake-3'];
const intakeX=i=>(i-1)*142;
const intakeSlot=i=>470+(i-1)*152;
const baySides=[[-1,264],[-1,340],[1,264],[1,340]];
const cageHoles=baySides.slice(0,2).map(([,z])=>[z,145-88.7,1.84]);
frontMounts[cageId]=baySides.map(([d,z])=>[d*218.5,145,z,'x']);
// Each panel owns both folded side returns, the two upper springs and the
// lower tangs. Only the guide saddles and hook stops stay in the drive bay.
function intakeParts(cage,parts,screen){
 for(const [i,id] of intakeIds.entries()){
  const cx=intakeX(i),mesh=makePart(parts,id,cx);
  // A small reveal separates adjacent pairs of folded edges. The dark
  // face sits forward of the recessed honeycomb on each individual panel.
  Wr(mesh,screen,0,125.12,367.3,135.4,68.26);
  C(mesh,pn,0,90.51,363.16,138,2.28,10.34,.48);
  C(mesh,ai,0,90.58,367.87,138,2.2,1.18,.38);
  C(mesh,pn,0,159.32,361.47,137,.68,12.26,.21);
  C(mesh,ai,0,163.54,367.43,82.3,7.86,2.02,.57);
  C(mesh,pn,0,165.28,355.05,137.3,2.34,1.2,.26);
  for(const d of Li){
   C(mesh,pn,d*68.96,128.45,360.85,2.72,78.2,14.54,.53);
   C(mesh,ai,d*68.95,128.45,367.48,2.78,78.12,1.98,.65);
   C(mesh,ai,d*61.54,163.54,367.43,13.16,7.86,2.02,.57);
   C(mesh,pn,d*27,163.16,360.94,1.35,6.44,10.79,.24);
   const x=d*48,key=id+(d<0?'/left':'/right');
   // The sprung hook clears the underside of the fixed stop as its
   // textured nose depresses. The bent end is tucked behind the top rail.
   const finger=joint(mesh,key,x,164.26,355.58,(p,u)=>{
    // A short bevel passes the stop in the last few millimetres of insertion.
    // The two fingers spring home together, with no separate hand presses.
    const z=mesh.position.z,ride=Ze(z,.08,.36)*(1-Ze(z,2.65,3.68));
    p.rotation.x=.176*Math.max(u,ride);
   },[0,.02,13.36]);
   C(finger,Ke,0,0,5.8,11.96,.84,11.86,.24);
   netSheet(finger,Ke,0,0,0,[[7.89,0],[7.89,2.39],[8.77,3.29],[9.07,3.29],[9.07,0]],[],[],11.86,'x');
   C(finger,Ke,0,.82,-.03,11.96,1.73,.92,.21);
   C(finger,pn,0,0,12.16,12.4,4.43,2.21,.46);
   for(const y of [-1,0,1])C(finger,Ke,0,y,13.3,9.6,.4,.31,.14);
   C(cage,pn,cx+x,167.3,365.7,12.54,1.16,1.42,.15);
   C(mesh,Ke,x,90.16,356.34,10,1.13,9.16,.26);
   C(cage,qn,cx+x,91.33,353.7,13,1,5);
   for(const u of Li)C(cage,Re,cx+x+u*6.06,90.16,353.7,1,2.32,5);
  }
  target(mesh,id+'/grip',0,163.54,368.44);
 }
 for(const [d,z] of baySides){
  netSheet(cage,Re,d*216,145,z,[[-5,-6],[5,-6],[5,6],[-5,6]],[],[[0,0,1.64]],1.3,'x');
  const nut=Array.from({length:6},(_,i)=>[2.92*Math.cos(i*Math.PI/3),2.92*Math.sin(i*Math.PI/3)]);
  netSheet(cage,Ke,d*214.15,145,z,nut,[],[[0,0,1.58]],2.4,'x');
 }
 target(cage,cageId+'/grip',0,171.5,368.4);
}
function intakeOps(){
 for(const [i,id] of intakeIds.entries()){
  const left=id+'/left',right=id+'/right',grip=id+'/grip',name=intakeNames[i]+'网罩';
  define(id,[
   act('压下'+name+'左侧弹片','面向机头，扶稳'+name+'上沿。按下左侧弹片，使卡舌退出挡边。',left,{[left]:1}),
   act('压下'+name+'右侧弹片','保持左侧弹片压下，再按下同一块网罩的右侧弹片。',right,{[right]:1}),
   act('取下'+name,'握住两侧边框，朝机头平直拉出两处下插舌。托稳网罩再松开弹片，按原位置分开放好。',grip,{[left]:0,[right]:0},1)
  ],[
   act('对正下插舌并推入'+name,'网面朝外，两处下插舌对准导向片。握住边框平推到位，两侧弹片越过挡边后自动扣紧。检查边框平齐、轻拉不松脱。',grip,{},-1)
  ]);
 }
 const turn=(i,remove)=>{
  const key=frontBoltKey(cageId,i),at=['左后','左前','右后','右前'][i];
  return act((remove?'卸下':'装回')+'盘笼'+at+'螺钉',
   '面向机头辨认左右。'+(remove?'托住空盘笼，从外侧旋出螺钉，放入对应分格。':'对齐盘笼侧耳和机箱孔，使用原螺钉轻拧到位。'),key,{[key]:+remove});
 };
 define(cageId,[
  ...[0,1,2,3].map(i=>turn(i,true)),
  act('沿机头方向取出空盘笼','双手握住两侧折边，平直拉出导轨总成，确认完全脱离机箱再抬起。',cageId+'/grip',{},1)
 ],[
  act('滑入空盘笼','槽号朝外，托平盘笼沿机箱底面推入，对准两侧安装孔。',cageId+'/grip',{},-1),
  ...[3,2,1,0].map(i=>turn(i,false))
 ]);
}
