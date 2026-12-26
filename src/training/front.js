frontBackplaneOps();
intakeOps();
const frontTrays=Array.from({length:24},(_,i)=>'drive-'+(i+1));
const frontLeads=['wire-39','wire-40',...sataLeads,...raidLeads];
// The sensor stays on the bracket. Only its JIPMB1 plug crosses to the
// motherboard, so it needs a separate service pass but no place on the mat.
const inletId='inlet-1',inletAccess=[fanFrameId,...raidLeads,...sataLeads];
const inletOp=install=>procedures.get(frontFrameId).ops.at(install?-1:0);
function frontFrameFixed(s){
 return !s.removed.has(frontFrameId)&&!frontMounts[frontFrameId].some((_,i)=>s.flags[frontBoltKey(frontFrameId,i)]);
}
function inletBlock(s){
 if(!frontFrameFixed(s))return '请先装回并固定硬盘背板支架，再接回进风传感器引线。';
 if(s.removed.has(mainId)||s.cursor[mainId])return '请先装回并固定主板，再将进风传感器引线接到 JIPMB1。';
 const need=inletAccess.find(k=>!onMat(s,k));
 if(need)return '请先移开'+Dn(need)+'，留出进风传感器引线的收放空间。';
}
// Edges mean that the items in the list clear the named part first.
// The PCB is serviced on the bench, after the complete carrier is out.
const bayAccess=new Map([
 [frontFrameId,[...frontTrays,...frontLeads,fanFrameId]],
 [frontBoardId,[frontFrameId]],
 [cageId,[...intakeIds,frontFrameId,...frontTrays,'wire-42']],
]);
function frontBlock(s,id){
 const off=k=>onMat(s,k);
 const ready=k=>k===frontFrameId?frontFrameFixed(s):!s.removed.has(k)&&!s.cursor[k];
 if(id===frontFrameId){
  if(currentOp(s)?.key===inletKey)return inletBlock(s);
  if(!s.flags[inletKey])return '先从主板 JIPMB1 拔下进风传感器引线，再拆装背板支架。';
 }
 if(s.flags[inletKey]&&inletAccess.includes(id)&&off(id))return '请先接回进风传感器引线，再装回'+Dn(id)+'。';
 // A withdrawn carrier can be serviced on the mat with the cage absent.
 // Only the step that brings it back to the guide needs a complete bay.
 if(id.startsWith('drive-')&&off(id)&&!currentOp(s)?.key?.endsWith('/bay'))return null;
 const need=bayAccess.get(id)?.find(k=>!off(k)&&!(bpEnds.has(k)&&s.flags[bpEnds.get(k).flag]));
 if(bpEnds.has(need))return '请先拔下 '+need.slice(5)+' 号供电线的背板端，主板端留在原位。';
 if(need)return '先移开'+Dn(need)+'。'+(id===frontBoardId?'背板要随支架取出，在工作台上拆分。':
   need.startsWith('drive-')?'所有托架都要退出导轨，盘体和占位件可留在架内。':'留出拆装空间，避免牵拉线束或撞到相邻部件。');
 for(const [later,earlier] of bayAccess){
  if(!earlier.includes(id)||ready(later))continue;
  if(bpEnds.has(id)&&currentOp(s)?.key!==id+'/b')continue;
  return '先装回并固定'+Dn(later)+'，再复位'+Dn(id)+'。';
 }
 return null;
}
function frontCamera(id,key,center,box){
 let yaw=0,tilt=22,size=[452,206,203];
 if(key.includes('/bolt')){
  const side=id===cageId||id===frontFrameId&&/bolt[12]$/.test(key);
  yaw=side?Math.sign(center.x)*84:id===frontFrameId?179:0;
  tilt=side?9:id===frontFrameId?59:76;
  size=side?[47,36,42]:[46,40,47];
 }else if(id===frontFrameId){
  // The bracket's horizontal grip is on the far side of the latch strip.
  yaw=168;tilt=47;size=[485,236,215];
  if(re.removed.has(id)){yaw=13;tilt=66}
 }else if(id===frontBoardId){
  size=[467,88,181];tilt=68;
 }else if(intakeIds.includes(id)){
  if(key.endsWith('/grip')){
   center.y-=35;center.z+=re.removed.has(id)?-58:44;
   size=[179,110,137];tilt=14;yaw=Math.sign(center.x)*12;
  }else{
   size=[66,48,45];tilt=18;yaw=Math.sign(center.x)*9;
  }
 }else if(id===cageId){
  center.y-=80;center.z-=58;size=[486,222,260];yaw=-16;tilt=29;
 }
 box.setFromCenterAndSize(center,new I(...size));
 return {yaw:on(yaw),tilt:on(tilt)};
}
// Wait for the cage to clear the front of the chassis in the overview.
// Both objects use the same chassis coordinates and transform. The PCB only
// leaves the bracket along its normal once the four bench screws are free.
function carrierPose(node,partT,frameT,board,spread,prep,clearance){
 const t=frameT,turn=Ze(t,.5,.86),move=Ze(t,.42,.89),land=Ze(t,.82,1);
 const separate=board?partT:0;
 const angle=-Math.PI/2*turn*(1-prep);
 node.rotation.set(angle,0,0);
 const pivot=new I(0,86,238);
 const at=new I(-974*move,86+231*Ze(t,.21,.43)-301.3*land,
   238-63*Ze(t,0,.21)+981*move);
 if(separate){
  at.y+=105*Ze(separate,0,.22)-(105+11.45)*Ze(separate,.78,1);
  at.x+=482*Ze(separate,.23,.77);
 }
 // Only the exploded view leaves the fan tray in place. Follow the
 // departing drive cage under the fixed apron, then separate above it.
 // The actual service stroke still uses the empty fan bay behind the PCB.
 if(prep){
  const lift=new I(0,86+230*Ze(t,.68,1),238+158*clearance+(board?371:224)*spread);
  at.lerp(lift,prep);
 }
 node.position.copy(at).sub(pivot.applyQuaternion(node.quaternion));
}
