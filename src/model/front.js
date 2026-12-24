// The intake, folded cage rails and front trim are a service reconstruction.
// Backplane fastener positions follow Supermicro's AS-4125GS-TNRT WEEE §6.
const cageId='cage-1',intakeId='intake-1';
const baySides=[[-1,264],[-1,340],[1,264],[1,340]];
const cageHoles=baySides.slice(0,2).map(([,z])=>[z,145-88.7,1.84]);
frontMounts[cageId]=baySides.map(([d,z])=>[d*218.5,145,z,'x']);
function intakeParts(cage,mesh){
 // Release the two sprung upper tongues before withdrawing the lower tangs.
 for(const d of [-1,1]){
  const x=d*190, key=intakeId+(d<0?'/left':'/right');
  const finger=joint(mesh,key,x,164,359,(p,u)=>{
   p.rotation.x=.19*u;p.position.y-=2.4*u;
  },[0,1.8,7.6]);
  C(finger,Ke,0,0,0,12,1.15,15,.36);
  C(finger,Re,0,1.86,4.8,11,3.6,1.32,.36);
  C(finger,0x565f66,0,1.1,8.2,11.7,4.5,2.5,.55);
  for(const y of [-.25,1,2.25])C(finger,qn,0,y,9.52,9.5,.45,.34,.14);
  C(mesh,Ke,x,90,357,10,1.19,10,.26);
  C(cage,qn,x,91.18,353,13,1.02,5);
  for(const u of [-1,1])C(cage,Re,x+u*6.25,90.02,353,1,2.35,5);
  for(const z of [264,340]){
   const side=d*216;
   netSheet(cage,Re,side,145,z,[[-5,-6],[5,-6],[5,6],[-5,6]],[],[[0,0,1.64]],1.3,'x');
   const nut=Array.from({length:6},(_,i)=>[2.92*Math.cos(i*Math.PI/3),2.92*Math.sin(i*Math.PI/3)]);
   netSheet(cage,Ke,d*214.15,145,z,nut,[],[[0,0,1.58]],2.4,'x');
  }
 }
 target(mesh,intakeId+'/grip',71,128.5,368.46);
 target(cage,cageId+'/grip',0,171.5,368.4);
}
function intakeOps(){
 const left=intakeId+'/left',right=intakeId+'/right',grip=intakeId+'/grip';
 define(intakeId,[
  act('压下左侧弹片','扶住网罩上沿，向下压左侧弹片，让卡舌退出挡边。',left,{[left]:1}),
  act('压下右侧弹片','保持左侧脱开，再按下右侧弹片。',right,{[right]:1}),
  act('平移取下进风网罩','握住两侧边框，沿机头方向退出下方插舌，托稳网罩再松开弹片。',grip,{[left]:0,[right]:0},1)
 ],[
  act('对正下方插舌','网面朝外，先将下方两处插舌滑入导向片，托住上沿推到止挡。',grip,{[left]:1,[right]:1},-1),
  act('扣回右侧弹片','保持边框贴合，松开右侧弹片使其回弹。',right,{[right]:0}),
  act('扣回左侧弹片','松开左侧弹片，检查两边等高，网罩平整牢靠。',left,{[left]:0})
 ]);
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
