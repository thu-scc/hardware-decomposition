// Supermicro AS-4125GS-TNRT_callout_rear.JPG. 21 shield positions map to
// 13 daughterboard slots. The three punched slots sit above the midline.
// The folds, guides and screw clearances follow the modelled rear rail.
const rearWindows=[[-37.54,16.51,5],[5.04,18.9,7],[25.36,18.9,8],[207.47,17.2,13]];
const blankHomes=rearWindows.filter(([,,slot])=>!withRaid||slot!==8);
const blankControls=new Map(),blankPieces=[];
Nr.splice(Nr.findIndex(v=>v.kind==='nic')+1,0,{
 kind:'blank',name:'PCIe 空槽挡板',count:blankHomes.length,spec:blankHomes.map(([,,slot])=>'S'+slot).join('、')+' · 全高单槽',
 description:'每个空槽都预装一块带三个通风长孔的金属挡板。整机拆解时保留这些挡板，也可以单独选择槽位拆装。如需封住空槽，一张双宽 H100 对应两块备用挡板，单宽卡对应一块。',
 tip:'先扶住挡板，卸下折耳螺钉，再沿导槽向上提。装回时先插入下舌，确认折耳平贴后再锁紧。切勿用螺钉强行拉入。'
});
function slotFiller(g,b){
 const {w,gpu,side,nic}=b,a=w/2,steel=kt(0xd5dadd,.57,.37),edge=kt(0xb7bec2,.56,.39);
 const heel=nic?.65:0,top=55.34+heel,base=gpu?-55.65:-62.23,offset=gpu?.95*side:0;
 const path=new Zs();
 path.moveTo(-a,top);path.lineTo(-a,-48.4);path.lineTo(-a+1.2,-49.6);
 path.lineTo(offset-5.36,-49.6);path.lineTo(offset-5.36,base+1.45);
 path.lineTo(offset-4.03,base);path.lineTo(offset+4.03,base);
 path.lineTo(offset+5.36,base+1.45);path.lineTo(offset+5.36,-49.6);
 path.lineTo(a-1.2,-49.6);path.lineTo(a,-48.4);path.lineTo(a,top);path.closePath();
 // True pierced oblongs. A shallow drawn lip catches light along each edge.
 function vent(s,y,r){
  s.moveTo(-r,y-5.42);s.absarc(0,y-5.42,r,Math.PI,2*Math.PI,false);
  s.lineTo(r,y+5.42);s.absarc(0,y+5.42,r,0,Math.PI,false);
  s.closePath();return s;
 }
 for(const y of [-12.64,6.56,25.76]){
  path.holes.push(vent(new Gs(),y,2.11));
  const lip=vent(new Zs(),y,2.46);lip.holes.push(vent(new Gs(),y,2.11));
  sl(g,new vs(lip,{depth:.07,curveSegments:7,bevelEnabled:true,bevelSegments:1,bevelThickness:.04,bevelSize:.055}),edge,0,0,-.65);
 }
 sl(g,new vs(path,{depth:1.08,curveSegments:7,bevelEnabled:false}),steel,0,0,-.54);
 // Long pressed beads are inside the clear aperture and stop before the foot.
 for(const d of xe){
  const x=d*(a-3.47);
  C(g,edge,x,3.7,-.556,.96,91.4,.13,.063);
  C(g,steel,x,3.7,-.62,.63,90.94,.21,.1);
 }
 // Roll the upper edge into a 90-degree flange. The screw hole is open
 // through the ear and concentric with the existing nut below the rail.
 const bend=[];
 for(const r of [1.59,.51])for(let k=0;k<=8;k++){
  const a=(r>1?k:8-k)*Math.PI/16;
  bend.push([-1.05+r*Math.cos(a),top+r*Math.sin(a)]);
 }
 netSheet(g,steel,0,0,0,bend,[],[],w,'x');
 const z=b.z+364,far=nic?-8.52:-8.65;
 const lip=[[-a,-1.05],[a,-1.05],[a,-3.07],[a-2.17,-3.07],[a-2.98,-3.9],
   [a-2.98,-5.1],[a-2.13,-5.91],[a,-5.91],[a,far+1.12],[a-1.12,far],[-a+1.08,far],[-a,far+1.08]];
 netSheet(g,steel,0,top+1.05,0,lip,[],[[0,z,nic?1.87:1.72]],1.08,'y');
}
// One physical fastener per window is transferred between the card's bracket
// and its matching blank. Never draw a second shank in an occupied bore.
function blankLayout(){
 const all=[];
 function add(id,slot,x,w,side=0){
  const gpu=id.startsWith('gpu-'),nic=id.startsWith('nic-'),resident=id.startsWith('blank-');
  const tag=gpu?(side<0?'A':'B'):'',z=nic?-368:-367.3;
  all.push({id,slot,x,w,side,gpu,nic,resident,tag,z,
   plate:id+'/blank'+tag,insert:id+'/blankIn'+tag,fasten:id+'/blankBolt'+tag,bolt:id+'/bolt'+(gpu?side:'')});
 }
 for(const [i,[x,w,slot]] of blankHomes.entries())add('blank-'+(i+1),slot,x,w);
 for(const [i,x] of Ia.entries())for(const d of xe)add('gpu-'+(i+1),i<4?i+1:i+5,x+10*d,18.9,d);
 add('nic-1',6,slotsX[5]-7.6,18.42);
 if(withRaid)add(raidId,8,25.36,18.9);
 return all.sort((a,b)=>a.x-b.x);
}
// A flanged cross-recess head with a cut driving socket and threaded shank.
// Keeping the original joint also preserves the fastener's tray assignment.
function blankScrewHead(group,nic){
 const r=nic?1.38:1.16;
 const steel=kt(0xc0c4c6,.66,.35),rim=kt(0x90979d,.66,.38);
 yt(group,rim,0,-3.2,0,r-.08,4.73,'y',20);
 const flank=new $r([[r-.1,-.15],[r+.16,-.02],[r+.16,.023],[r-.1,.15],[r-.1,-.15]].map(p=>new it(...p)),16);
 for(let i=0;i<9;i++)sl(group,flank,steel,0,-5.25+i*.48,0);
 const profile=[[0,-.9],[2.89,-.9],[3.05,-.82],[3.1,-.7],[3.1,-.56],[3.03,-.48],[2.71,-.48],
  [2.65,-.23],[2.58,.03],[2.42,.26],[2.19,.4],[2.03,.46],[2.03,-.24],[0,-.24],[0,-.9]];
 sl(group,new $r(profile.map(p=>new it(...p)),28),steel,0,0,0);
 const head=new Zs(),drive=new Gs();
 head.absarc(0,0,2.03,0,2*Math.PI,false);
 for(let q=0;q<4;q++){
  const u=q*Math.PI/2,c=Math.cos(u),s=Math.sin(u);
  for(const [x,z] of [[.35,.66],[.35,1.64],[-.35,1.64],[-.35,.66]]){
   const X=x*c-z*s,Z=x*s+z*c;
   if(!q&&x>0&&z<1)drive.moveTo(X,Z);else drive.lineTo(X,Z);
  }
 }
 drive.closePath();head.holes.push(drive);
 yt(group,Pe,0,-.196,0,1.84,.09,'y',24);
 sl(group,new vs(head,{depth:.66,curveSegments:14,bevelEnabled:false}),Ln,0,-.2,0).rotation.x=-Math.PI/2;
}
function installBlanks(frame,parts){
 const templates=new Map();
 blankPieces.length=0;blankControls.clear();
 for(const [i,b] of blankLayout().entries()){
  const {id,x,z,resident,plate,insert,fasten,bolt}=b;
  const parent=resident?new Oe():frame;
  if(resident){
   parts.set(id,parent);
   screw(frame,bolt,x,165.83,z,2.5);
  }
  const screwGroup=joints.get(bolt).g;
  if(!templates.has(b.nic)){
   const head=new Oe();blankScrewHead(head,b.nic);templates.set(b.nic,head);
  }
  screwGroup.clear();screwGroup.add(templates.get(b.nic).clone());
  // Lift out of the lower guide before clearing the rear lip. Lay the sheet
  // flat with the flange up. All 21 locations fit a 442 × 194 mm parts mat.
  const g=joint(parent,plate,x,108,-364,(node,t)=>{
   const loose=resident?t:1-t,raise=Ze(loose,0,.29),slide=Ze(loose,.28,.5);
   const move=Ze(loose,.45,.91),lay=Ze(loose,.55,.91),down=Ze(loose,.77,1);
   node.position.x=fs(x,-1139+21*i,move);
   node.position.y=108+136*raise-243.42*down;
   node.position.z=-364-106*slide-181*move;
   node.rotation.x=Math.PI*.5*lay;
   b.travel=move;b.baseX=node.position.x;b.baseY=node.position.y;b.baseZ=node.position.z;
  },[3.58,17.34,-.54]);
  b.g=g;blankPieces.push(b);joints.get(plate).duration=1.08;
  slotFiller(g,b);
  // The operator starts at the loose sheet, not at the empty guide.
  // Retain a separate fixed datum for hit-testing the guide itself.
  const guide={g:frame,point:new I(x,54,-368.34)},hold=targets.get(plate);
  const inHand=()=>g.userData.onDesk&&g.visible&&!re.solo&&!re.exploded;
  targets.set(insert,{guide,get g(){return inHand()?g:frame},
    get point(){return inHand()?hold.point:guide.point}});
  target(frame,fasten,x,b.nic?165.61:164.94,z);
  for(const key of [plate,insert,fasten,bolt])blankControls.set(key,b);
 }
}
function showRackPlates(s){
 if(!s.rack||s.step===null||s.solo||s.exploded||s.railLab)return false;
 const key=currentOp(s)?.key;
 return !!(s.rackPlates||key&&(key.includes('/blank')||key.startsWith('blank-')));
}
function blankVisibility(state,layer){
 const adjacent=rackWorkbench(state);
 const overview=(!state.rack||adjacent||showRackPlates(state))&&!state.solo&&!layer&&!state.exploded&&!state.railLab&&!state.transition;
 for(const b of blankPieces){
  const joint=joints.get(b.plate),parked=joint.t===(b.resident?1:0);
  const solo=state.solo&&b.resident&&state.selected===b.id;
  if(b.travel){
   const chassis=b.g.parent.parent;
   b.g.position.x=b.baseX+(adjacent?serviceDeskX*b.travel:0);
   b.g.position.z=b.baseZ+(adjacent?(serviceDeskZ-chassis.position.z)*b.travel:0);
  }
  if(!b.resident)b.g.position.y=b.baseY??b.g.position.y;
  if(b.g.userData.onDesk!==parked){
   b.g.userData.onDesk=parked;
   b.g.traverse(n=>{n.userData.deskLoose=parked;n.userData.slotPlate=!b.resident?b.insert:null});
  }
  b.g.visible=solo||(!state.solo&&(!parked||overview)&&!['pins','edge','bridgeSeat'].includes(layer));
 }
}
function sparePlate(key){
 const b=blankControls.get(key);
 return b&&!b.resident&&key===b.plate?b:null;
}
function slotName(b){
 return 'S'+b.slot+' 后窗'+(b.tag?' '+b.tag:'')+' · 空槽挡板';
}
function plateSelection(s){
 const b=sparePlate(s.fastKey);
 if(b&&b.id===s.selected&&onMat(s,b.id)&&s.flags[b.bolt]&&s.step===null)return b;
}
function selectPlate(b){
 if(!re.removed.has('cover-1')&&!onMat(re,b.id))return we.notify(slotName(b)+'，先开盖并取出对应板卡。',true);
 if(!onMat(re,b.id))return we.notify(slotName(b)+'，先取出对应板卡。',true);
 if(!re.flags[b.bolt])return fastSelect(b.bolt);
 // Raising a spare never moves its card or its neighbour. A second press
 // commits only the plate stroke, using the same datum as the lesson.
 rn({selected:b.id,fastKey:b.plate,benchChoice:null,benchMember:null,cableEnd:null,patch:null,trayTurn:null},false);
 if(re.blocked)we.notify(re.blocked);
}
function blankCamera(key,c,box){
 const b=blankControls.get(key);
 if(key===b.insert&&targets.get(key).g===b.g){
  box.setFromObject(b.g,true).expandByScalar(14);
  return {yaw:on(166),tilt:on(62)};
 }
 if(key===b.plate||key===b.insert){
  c.x=b.x;c.y=110;
  box.setFromCenterAndSize(c,new I(79,132,36));
  // Look away from the DAC leaving S6 when aiming at S5's guide tongue.
  return {yaw:on(b.slot===5?190:180+(b.x>160?7:-7)),tilt:on(13)};
 }
 // View the fold from the top rear, keeping the shank and hole concentric.
 box.setFromCenterAndSize(c,new I(54,34,48));
 return {yaw:on(b.x>130?166:197),tilt:on(61)};
}
function blankSurface(key,action,point,flags,ray){
 const b=blankControls.get(key);
 if(key===b.plate)return action===key;
 if(key===b.insert&&action===b.plate)return true;
 if(key!==b.insert&&!flags[b.bolt])return action===b.bolt;
 // Check the open window or bore in the fixed frame. A ray ending on a
 // foreground obstruction cannot select a plate or screw through that wall.
 const mark=targets.get(key).guide??targets.get(key),r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
 const axis=key===b.insert?'z':'y';
 const t=(mark.point[axis]-r.origin[axis])/r.direction[axis];
 if(t<=0||t>mark.g.worldToLocal(point.clone()).distanceTo(r.origin)+.5)return false;
 const q=r.at(t,new I()).sub(mark.point);
 return key===b.insert?Math.abs(q.x)<7.4&&q.y>-2.2&&q.y<108.7:Math.hypot(q.x,q.z)<3.38;
}
function blankOps(){
 const rows=new Map();
 for(const b of blankLayout()){
  if(!rows.has(b.id))rows.set(b.id,[]);
  const {slot,tag,plate,insert,fasten,bolt,resident}=b;
  const label='S'+slot+(tag?' 后窗 '+tag:'');
  const fit=act('装入 '+label+' 空槽挡板',(resident?'':'本步演示留空槽时如何补位，断电原位换卡可直接更换。')+'从台面取一块全高挡板。让折耳朝向机尾，将下端定位舌对准 '+label+' 下方导槽，竖直放入，直到折耳与螺孔对齐。',insert,{[plate]:resident?0:1},resident?-1:0);
  const secure=act('锁紧 '+label+' 挡板螺钉','扶住挡板，确认定位舌已入槽、折耳平贴。将该孔位的原螺钉顺时针拧紧，轻推挡板确认不松动。',fasten,{[bolt]:0});
  const release=act('卸下 '+label+' 挡板螺钉','一手扶稳空槽挡板，用十字起子逆时针旋出折耳上的固定螺钉，按原孔位收好。',fasten,{[bolt]:1});
  const lift=act('取下 '+label+' 空槽挡板','捏住挡板上沿，沿机尾导槽竖直上提。等下舌完全退出后，将挡板平放在台面上。',plate,{[plate]:resident?1:0},resident?1:0);
  rows.get(b.id).push({install:[fit,secure],remove:[release,lift]});
 }
 for(const [id,plates] of rows){
  const add=plates.flatMap(b=>b.install),take=plates.slice().reverse().flatMap(b=>b.remove);
  if(id.startsWith('blank-')){define(id,take,add);continue}
  const out=splitOps(id),back=splitOps(id,false);
  out.splice(out.findIndex(a=>a.move===1)+1,0,...add);
  // Prepare the H100 on the mat before opening its rear windows.
  back.splice(back.findIndex(a=>!nvCapInfo(a.key)),0,...take);
  const ops=define(id,out,back);
  // These actions share physical screws with the card but have their own
  // goals. A lift ends at the mat, never at a newly filled rear window.
  for(const op of ops)if(op.key.includes('/blank')||nvCapInfo(op.key))op.accessory=true;
  ops.find(op=>op.move===1).nextIndex=out.length;
 }
}
