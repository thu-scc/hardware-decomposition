// Moving pieces keep local pivots when static geometry is batched.
const joints=new Map(), targets=new Map(), procedures=new Map();
function joint(parent,key,x,y,z,animate,tip=[0,0,0]){
 const g=Xe(parent,x,y,z);g.userData.joint=true;g.userData.control=key;
 const home=g.position.clone();
 const link={g,key,t:0,target:0,apply(t=this.t){this.pose=t;g.position.copy(home);animate(g,driverStroke(this,t))}};
 joints.set(key,link);targets.set(key,{g,point:new I(...tip)});return g;
}
function target(parent,key,x,y,z){targets.set(key,{g:parent,point:new I(x,y,z)})}
// Alignment starts at the parked card. The next press belongs to the
// slot, whose own local datum is also used when testing an empty socket.
function slotTarget(frame,card,id,seat,grip){
 const slot={g:frame,point:new I(...seat)},pad=new I(...grip);
 const pickup=()=>card.userData.parked&&matSlotCard(re,id);
 targets.set(id+'/seat',{slot,get g(){return pickup()?card:frame},
  get point(){return pickup()?pad:slot.point}});
}
function setJoints(s,instant){
 for(const j of joints.values()){
  j.target=s.flags[j.key]??0;
  if(instant){j.t=j.target;j.apply()}
 }
}
function tickJoints(dt){
 let moved=false;
 for(const j of joints.values())if(Rr(j,j.target,(j.driving?Math.min(dt,.05):dt)/(j.duration??.39))){j.apply();moved=true}
 return moved;
}
function actionOp(label,text,key,flags={},move=0){return {label,text,key,flags,move}}
function define(id,out,back){
 const ops=[...out,...back].map((step,index)=>({...step,part:id,index,remove:index<out.length,title:step.label}));
 procedures.set(id,{ops,split:out.length});return ops;
}
function currentOp(s){
 if(s.busy&&s.playing)return s.playing;
 if(rackItem(s))return rackAct(s);
 if(!s.selected)return;
 if(s.step!==null)return An[s.step]?.part===s.selected?An[s.step]:undefined;
 return capOperation(s)??cableOperation(s)??fastStep(s,fanFrameOperation(s,serviceOperation(s,procedures.get(s.selected))));
}
function operate(s,a){
 if(a.park)return {removed:s.removed,cursor:s.cursor,flags:{...s.flags,...a.flags},exploded:false};
 if(a.demo){
  const state={...s};
  for(const pass of a.demo.passes)for(const op of pass)Object.assign(state,operate(state,op));
  const {cursor,removed,flags}=state;
  return {cursor,removed,flags,exploded:false};
 }
 if(a.cardLab)return {flags:{...s.flags,...a.flags},removed:s.removed,cursor:s.cursor,exploded:false};
 if(a.inspection)return {removed:s.removed,cursor:s.cursor,flags:s.flags,exploded:false};
 const id=a.part,changed=!!a.move||(!a.safety&&a.index==null);
 const removed=changed?new Set(s.removed):s.removed,cursor={...s.cursor};
 const flags=Object.keys(a.flags??{}).length?{...s.flags,...a.flags}:s.flags;
 if(a.move===1)removed.add(id);
 if(a.move===-1)removed.delete(id);
 if(a.safety){}else if(a.index!=null)cursor[id]=a.nextIndex??(a.index+1)%procedures.get(id).ops.length;
 else if(a.remove)removed.add(id);else removed.delete(id);
 if(a.patch){
  const link=rackItem(s);
  // The next card operation follows the live sockets, in either patch order.
  if(link?.near&&link.item.type!=='ac'&&!s.removed.has(id))cursor[id]=rearProgress(s,id,flags);
 }
 if(a.index!=null&&/^sink-[12]\/plug$/.test(a.key)){
  const sid=a.key.split('/')[0],wid=harness.find(h=>h.device===sid).id;
  if(id===sid)cursor[wid]=flags[a.key]?1:0;
  if(id===wid)cursor[sid]=flags[a.key]?1:0;
 }
 if(a.index!=null&&/^(?:gpu-[1-8]|wire-2[1-8])$/.test(id)){
  syncYProgress(a,cursor,flags);
  // Pressing a shared latch alone does not reverse the other panel's
  // pending branch insertion or final latch check.
  if(a.remove&&a.key.startsWith('gpu-')&&a.key.endsWith('/clip')){
   const card=a.key.split('/')[0],peer=id===card?'wire-'+(20+Number(id.slice(4))):card;
   if(s.cursor[peer]>procedures.get(peer).split)cursor[peer]=s.cursor[peer];
  }
 }
 if(a.move===-1&&id.startsWith('bridge-'))
  for(const gpu of bridgeCards(+id.slice(7)))resumeSeatedGpu(gpu,cursor,flags);
 // Optional covers and rear plates never advance the card's mounting path.
 if(a.accessory)cursor[id]=s.cursor[id]??procedures.get(id).split;
 syncFanPlugs(a,cursor,flags,removed);
 cableProgress(s,a,cursor,flags,removed);
 if(a.sfpDirect)return {removed,cursor,flags,exploded:false,...sfpChoice(s,a,flags)};
 return {removed,cursor,flags,exploded:false};
}
// A cutaway can expose the socket on a different part. Constrain the hit
// to the intended connector in its own coordinates and the visible surface.
function fittingSurface(id,key,hit,action,point,parts,flags,ray){
 const part=parts.get(id),mark=targets.get(key);
 if(!part||!mark)return false;
 const item=hit===id,op=key.split('/')[1],local=g=>g.worldToLocal(point.clone());
 const delta=()=>local(mark.g).sub(mark.point);
 if(id===inletId)return item&&action===inletKey;
 if(op==='park')return item&&(action===id+'/a'||action===id+'/carry');
 if(key.startsWith('h100/'))return item&&(action===key||delta().length()<3);
 const {abs}=Math;
 // An empty bay or threaded hole is identified in the plane of its
 // opening. A nearer object blocks it. A rear wall beyond it does not.
 function opening(axis,w,h,depth=1){
  const r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
  if(abs(r.direction[axis])<.05)return false;
  const t=(mark.point[axis]-r.origin[axis])/r.direction[axis];
  if(t<0||t>local(mark.g).distanceTo(r.origin)+depth)return false;
  const q=r.at(t,new I()).sub(mark.point);
  return abs(axis==='x'?q.z:q.x)<w&&abs(axis==='y'?q.z:q.y)<h;
 }
 if(jumperIds.includes(id))return op==='grip'?item:flags[key]?opening('z',2.1,2.1,2):action===key;
 if(id==='cover-1'){
  if(key==='lid/home')return item||opening('y',213,213,3);
  if(key.startsWith('lid/bolt')&&flags[key])
   return opening('x',3.4,3.4,1);
 }
 if(id==='cover-1'&&item){
  if(key==='lid/release')return action==='lid/release'||action==='lid/release2';
  if(key==='lid/track'||key==='lid/slide')return !action||action===key;
 }
 if(id.startsWith('psu-')&&op==='bay')
  return item||opening('z',36.5,20.5,2);
 if(id.startsWith('psu-')&&item){
  if(action===key||(op==='engage'||op==='rail')&&action===id+'/handle')return true;
  // The fixed shell is a child of the final 13 mm insertion joint.
  if(action&&action!==id+'/engage')return false;
  const q=delta();
  // A ray through the recessed AC socket hits its back wall 15.25 mm in.
  if(op==='input')return abs(q.x)<17&&abs(q.y)<14&&abs(q.z)<16;
  if(op==='pins')return Math.abs(q.z)<12&&Math.abs(q.y)<13;
  if(op==='rail')return Math.abs(q.y)<7&&Math.abs(q.z)<85;
  if(op==='engage')return Math.abs(q.z)<15;
 }
 if(blankControls.has(key))return blankSurface(key,action,point,flags,ray);
 if(id===batteryId){
  if(op==='clip')return action===key;
  return item&&(op!=='press'||local(part).x<0);
 }
 if(id==='daughter-1')return daughterSurface(key,hit,action,point,mark,flags,ray);
 if(id===raidId){
  if(op==='seat'&&hit==='daughter-1')return abs(delta().x)<4.3&&abs(delta().z)<46;
  if(op==='hole')return action===id+'/bolt'||delta().lengthSq()<36;
  if(op==='edge'){
   if(item&&abs(delta().z)<10&&abs(delta().y)<9)return true;
   // The S8 target is in the routed gap. Its PCB uses the chassis
   // coordinate system, unlike the short adapter in S6.
   const r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
   const t=(mark.point.x-r.origin.x)/r.direction.x;
   if(!(t>0&&t<=local(mark.g).distanceTo(r.origin)+.9))return false;
   const q=r.at(t,new I());
   return abs(q.z-mark.point.z)<.95&&q.y>=108+pcieTip+1.15&&q.y<=108-48.15;
  }
  if(op==='grip'||op==='seat')return item;
 }
 if(raidLeads.includes(id)){
  if(op==='carry')return item;
  const end=cableBySurface.get(key);
  if(end&&action&&cableBySurface.get(action)===end)return true;
  return !op.startsWith('clip')&&delta().lengthSq()<68;
 }
 if(id==='riser-1')return ptgHit(op,item,hit,action,point,parts,ray);
 if(id===mainId){
  if(op==='clear'||op==='carry')return item;
  if(!op.startsWith('bolt'))return false;
  if(!flags[key])return action===key;
  const r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
  const t=(mainY-r.origin.y)/r.direction.y;
  if(t<0||t>local(mark.g).distanceTo(r.origin)+.1)return false;
  const v=r.at(t,new I()).sub(mark.point);return Math.hypot(v.x,v.z)<2.4;
 }
 if(id.startsWith('trim-'))return trimSurface(key,hit,action,point,mark,flags,ray);
 if(intakeIds.includes(id))return op==='grip'?item:action===key;
 if(id===frontFrameId||id===frontBoardId||id===cageId)
  return frontBackplaneSurface(key,hit,action,point,mark,flags,ray);
 if(id===fanFrameId)return fanFrameSurface(key,hit,action,point,mark,flags,ray);
 if(id==='brace-1'){
  if(op==='grip')return item;
  if(op==='rest'){
   const q=local(mark.g);
   return item||(!hit&&abs(abs(q.x)-217.6)<.92&&abs(q.y-171.76)<.11&&abs(q.z-braceZ)<19.04);
  }
  if(op.startsWith('bolt')){
   if(!flags[key])return action===key;
   // On refit a ray through the open hole can end on the tab or inside the case.
   const r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
   const t=(Math.sign(mark.point.x)*218.5-r.origin.x)/r.direction.x;
   if(t<=0||t>local(mark.g).distanceTo(r.origin)+.05)return false;
   const q=r.at(t,new I()).sub(mark.point);
   return Math.hypot(q.y,q.z)<1.69;
  }
 }
 // The alignment gap itself has no triangles. Test the narrow opening
 // on the true board plane, rejecting any closer intervening surface.
 if(op==='key'||op==='fingers'||op==='edge'&&id==='nic-1'){
  const dimm=id.startsWith('dimm-'),gpu=id.startsWith('gpu-');
  const plane=dimm?0:gpu?13.5:7.6;
  const r=ray.clone().applyMatrix4(new ae().copy(part.matrixWorld).invert());
  const t=(plane-r.origin.x)/r.direction.x;
  if(t>0&&t<=local(part).distanceTo(r.origin)+.9){
   const q=r.at(t,new I());
   if(dimm?abs(q.z-rdimmKey)<1.2&&q.y>=-15.46&&q.y<=-11.2:
      abs(q.z+(gpu?46:0)-pcieKey)<1.16&&q.y>=pcieTip-.15&&q.y<=-47)return true;
  }
 }
 if(id.startsWith('drive-')){
  const drive=id+'/ssd',shell=id+'/face',lever=id+'/handle';
  if(op==='number')return item||hit===cageId&&opening('z',Da*.45,3.2,1);
  if(op==='bay'&&opening('z',Da*.46,38,2))return true;
  if(op==='bench'||op==='face')return item&&(action===drive||action===shell);
  if(op==='ssd')return item&&action===drive;
  if(op==='inspect')return item&&(action===drive||action===shell);
  if(op==='connector'&&item&&action===drive){
    // Only the plug lips, contact blades and two guide wells, in the SSD frame.
    const q=local(mark.g);
    return q.z<-44.76&&q.z>=-51.46&&abs(q.x+2.94)<2.59&&abs(q.y+4.8)<20.58;
  }
  if(op==='bay'||op==='frame')return item&&(action===shell||action===drive||action===lever);
  if(key.endsWith('/hole')&&item){
    const q=delta();
    return abs(q.x)<4.6&&Math.hypot(q.y,q.z)<3.85;
  }
 }
 if(id==='ocp-1'&&op==='seat'&&!hit){
  const q=local(mark.g);
  if(abs(abs(q.x+18)-38.2)<2.56&&q.z<-249&&q.z>-365&&abs(q.y-12.2)<5.2)return true;
  // A point visible through the entrance can be on the chassis floor.
  // Accept it only inside the two rail mouths, in the plane of the rear opening.
  const r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
  const t=(-363.50-r.origin.z)/r.direction.z;
  if(t>0&&t<q.distanceTo(r.origin)+.05){
   const edge=r.at(t,new I());return abs(edge.x+18)<39.35&&edge.y>4.3&&edge.y<23.55;
  }
 }
 if(id==='ocp-1'&&/^(tab|plug|bail|optic|cage|jack)[12]$/.test(op))return sfpSurface(key,action,item,point);
 if(id==='nic-1'&&op==='port'){
  const cable=id+'/plug';
  if(action===cable||action===cable.replace('plug','tab'))return true;
  if(item){
   const q=delta();
   return abs(q.x)<8.4&&abs(q.y)<13.7&&q.z<18&&q.z>-4;
  }
 }
 if(id.startsWith('fan-')){
  if(op==='release')return action===key+'2';
  if(op==='seat'||op==='grip'){
   if(item){
    const q=local(part);
    return q.y>39.5||abs(q.x)>41&&q.y>18;
   }
   if(op==='seat'){
    if(hit?.startsWith('wire-'))return fanSeatSurface(id,key,hit,action);
    const q=delta();
    return (!hit||hit===fanFrameId)&&abs(q.x)<5.6&&abs(q.z)<8.4&&abs(q.y)<8;
   }
  }
 }
 if(id.startsWith('cpu-')){
  if(op==='rail'&&action===key){
   const q=local(mark.g);
   return abs(abs(q.x)-41)<2.8&&q.z>94.9&&q.z<100.7;
  }
  if(op==='force')return action===key;
  if(op==='handle'&&item){
   const q=local(part);
   return abs(q.x)<20.2&&q.z>=37.4&&q.z<44.8;
  }
  if(op==='guide')return action===id+'/rail'||item&&local(part).z>35;
 }
 if(id.startsWith('sink-')){
  const cpu='cpu-'+id.slice(5);
  if(item&&(op==='body'||op==='seat')){
   const q=local(part);
   // Keep the centre of the fan clear. Hold the fixed frame and fins.
   return q.z<32||Math.hypot(q.x,q.y)>28;
  }
  if(op==='tim'&&hit===cpu){
   const q=local(parts.get(cpu));
   return abs(q.x)<28.7&&abs(q.z)<35.8&&q.y>-.1;
  }
  if(op==='seat'){
   if(hit===cpu)return true;
   if(hit==='main-1'){
    const q=local(parts.get(cpu));
    return abs(q.x)<46.4&&abs(q.z)<59;
   }
  }
 }
 if(id.startsWith('sink-')&&op==='plug'&&flags[key]&&hit==='main-1'){
  const fan=harness.find(h=>h.device===id),q=local(parts.get('main-1'));
  return fan&&abs(q.x-fan.points[0][0])<3.24&&abs(q.z-fan.points[0][2])<5.48&&q.y>=mainY&&q.y<mainY+8.3;
 }
 if(id.startsWith('dimm-')&&['edge','key','slot'].includes(op)){
  if(item){
   const q=local(part);
   if(op==='key')return abs(q.z-rdimmKey)<9&&q.y<-6;
   return q.y>10||abs(q.z)>57&&q.y>0;
  }
  if(hit==='main-1'&&op!=='edge'){
   if(/^dimm-\d+\/slot$/.test(action))return action===id+'/slot';
   const slot=targets.get(id+'/slot'),q=local(slot.g).sub(slot.point);
   return abs(q.x-Math.sign(slot.point.x)*rdimmWall)<3.02&&abs(q.z+rdimmMark-rdimmKey)<67&&q.y>-4&&q.y<12;
  }
 }
 if(id.startsWith('gpu-')&&nvCapInfo(key))return nvCapHit(key,hit,action,point,parts,flags);
 if(id.startsWith('bridge-')&&(op==='seat'||op==='grip')){
  if(item)return true;
  if(op==='seat'&&hit?.startsWith('gpu-')){
   const q=local(part),p=local(parts.get(hit));
   return abs(abs(q.x)-20.32)<4.1&&abs(q.z)<22.5&&p.y>46;
  }
 }
 if(id.startsWith('gpu-')||id==='nic-1'){
  const gpu=id!=='nic-1',seat=targets.get(id+'/seat').slot;
  if(hit==='daughter-1'&&['seat','tab','lift','depth'].includes(op)){
   const q=local(seat.g).sub(seat.point);q.z-=gpu?0:29;
   return abs(q.x)<4.1&&q.y>=-9.1&&q.y<=.25&&abs(q.z-.73)<44.6&&(op!=='tab'||q.z>30);
  }
  if(item){
   if(['lift','seat','grip','body'].includes(op))return true;
   const q=local(part);
   if(op==='edge'&&!gpu)return q.y<-43.45&&abs(q.z-pcieKey)<7.45;
   if(op==='fingers')return q.y<=-46.62&&abs(q.z+46)<43.1;
   if(op==='depth')return q.y<-33;
  }
  // A ray through the bracket bore can hit the sheet metal below it.
  if(op==='hole')return action===id+'/bolt'||delta().lengthSq()<34;
 }
 if(id==='ocp-1'&&item){
  const q=local(part);
  if(op==='grip')return q.x>35&&q.z<-56;
  if(op==='release')return q.z<-56&&action!==id+'/bolt';
  if(op==='edge')return q.z>48||abs(q.x)>34;
  if(op==='seat')return q.z<-55||abs(q.x)>34;
 }
 return false;
}
// The same line of sight determines both the clickable ring and which
// point stays framed if a rack shot is interrupted with labels turned off.
function actionMarker(s,a){
 return targets.get(a?.key===s.selected+'/bay'&&stagedCarrier(s)?s.selected+'/handle':a?.key);
}
function visibleAction(s,camera,width,height,picker){
 const a=currentOp(s),mark=actionMarker(s,a);
 if(!mark||s.busy||s.solo||s.blocked||s.exploded||browsingMat(s))return;
 const anchor=mark.g.localToWorld(mark.point.clone()),distance=anchor.distanceTo(camera.position);
 const pos=anchor.project(camera);
 const x=(1+pos.x)*width*.5,y=(1-pos.y)*height*.5;
 if(Math.abs(pos.z)>1||x<18||x>width-18||y<25||y>height-48)return;
 // A recess may be empty, so a hit beyond it is valid. A closer wall is not.
 // Reuse the scene picker and its per-batch bounds, only when reprojection is due.
 picker.pick(x,y,width,height);
 const drive=s.selected?.startsWith('drive-'),action=picker.surfaceKey();
 if(drive&&/\/(?:bolt[1-4]|retainer-?1|release|handle)$/.test(a.key)&&action!==a.key)return;
 if(a.key.endsWith('/rail')&&s.selected?.startsWith('cpu-')&&action!==a.key)return;
 const depth=drive?1.6:/\/(?:bolt-?\d*|front|rear|clip|tab[12]?)$/.test(a.key)?3:6;
 if(distance-picker.hitDistance()>depth&&!(a.patch&&action===a.key))return;
 return {a,mark,pos,x,y,drive};
}
function projectAction(s,camera,width,height,picker,bar,settling=false){
 const btn=document.getElementById('hotspot');
 btn.hidden=true;
 const second=btn.querySelector('.lid-pair');if(second)second.hidden=true;
 const view=!settling&&s.labels&&visibleAction(s,camera,width,height,picker);
 if(!view)return;
 const {a,mark,pos,x,y,drive}=view;
 // Keep the two screws on one ear independently hittable even after zooming out.
 const pair=a.key.startsWith('brace-1/bolt')&&targets.get(a.key.replace(/(front|rear)$/,v=>v==='front'?'rear':'front'));
 let diameter='';
 if(pair){
   const p=pair.g.localToWorld(pair.point.clone()).project(camera);
   const separation=Math.hypot((p.x-pos.x)*width,(p.y-pos.y)*height)*.5;
   if(separation<10)return;
   diameter=Math.min(32,separation*.86)+'px';
 }
 const narrow=drive&&(a.key.endsWith('/bay')||a.key.endsWith('/handle')&&a.move===1);
 if(narrow){
   const next=mark.g.localToWorld(mark.point.clone());
   next.x+=Da;next.project(camera);
   diameter=fi.clamp(Math.abs(next.x-pos.x)*width*.43,14,32)+'px';
 }
 const shortSeat=height<360&&s.selected?.startsWith('fan-')&&a.key.endsWith('/seat');
 if(shortSeat)diameter='20px';
 const underBar=(u,v,r)=>bar&&v+r>bar.y&&u+r>bar.x&&u-r<width-bar.x;
 if(underBar(x,y,(parseFloat(diameter)||32)/2))return;
 btn.classList.toggle('paired',!!pair||narrow||shortSeat);

 btn.style.width=btn.style.height=diameter;
 btn.classList.toggle("keyed",a.key.endsWith("/key"));btn.style.left=x+'px';btn.style.top=y+'px';btn.hidden=false;
 const port=fanFramePort(s,a);
 const title=port?'选择 '+cableByCode.get(port).name+' 主板端':a.orderNote?a.orderNote+' '+a.button:a.label;
 btn.classList.toggle('manual-turn',!!a.orderNote);
 btn.setAttribute('aria-label',title);btn.title=title;
 if(a.key==='lid/release'){
  // A single accessible action drives both hands. Either visible ring triggers it.
  const rhs=targets.get('lid/release2'),q=rhs.g.localToWorld(rhs.point.clone()),dist=q.distanceTo(camera.position);
  q.project(camera);
  const u=(1+q.x)*width*.5,v=(1-q.y)*height*.5;
  if(u<18||u>width-18||v<25||v>height-48||Math.abs(q.z)>1||underBar(u,v,16))return view;
  picker.pick(u,v,width,height);
  if(dist-picker.hitDistance()>2||picker.surfaceKey()!=='lid/release2')return view;
  view.second={x:u,y:v};
  const other=second||btn.appendChild(document.createElement('span'));
  other.className='lid-pair';other.hidden=false;other.setAttribute('aria-hidden','true');
  other.style.cssText='position:absolute;box-sizing:border-box;left:50%;top:50%;width:32px;height:32px;border:inherit;border-radius:50%;box-shadow:inherit;background:inherit;transform:translate(-50%,-50%) translate('+(u-x)+'px,'+(v-y)+'px)';
 }
 return view;
}
const psuCentres=[-176.5,-101.5,101.5,176.5];
function screw(parent,key,x,y,z,r=3,kind='cross',captive=false){
 const g=joint(parent,key,x,y,z,(node,t)=>{
   node.rotation.y=t*Math.PI*5;
   node.position.y+=t*(captive?4:14);
   node.visible=captive||t<.99;
 });
 if(!captive)target(parent,key,x,y,z);
 yt(g,Ce,0,-3,0,r*.52,5.4);ds(g,0,0,0,r,kind);
}
// The passive deflection depends on the current distance to the stop.
// Re-evaluate after a workbench transfer replaces the native part pose.
function refreshTabs(kind,id){
 if(kind==='fan'){joints.get(id+'/release').apply();joints.get(id+'/release2').apply()}
 if(kind==='intake'){joints.get(id+'/left').apply();joints.get(id+'/right').apply()}
}
function fanTabs(fan,i){
  // The two spring arms flex toward the centre of the cartridge.
  const resin=kt(0xe2cfa5,.09,.51);
  for(const side of [1,-1]){
    const broad=side===1, width=broad?24:18;
    const tab=joint(fan,'fan-'+i+(broad?'/release':'/release2'),side*46.9,21.4,0,
      (arm,t)=>{
       const lift=fan.position.y-116-(fan.userData.trayHeight||0);
       const flex=Math.max(t,Ze(lift,.12,2.32)*(1-Ze(lift,9.2,14.4)));
       // Limit the inward stroke so the wide thumb pad clears the corner web.
       arm.rotation.z=side*.122*flex;arm.position.y-=.48*flex;
      },
      [-side*(broad?5.4:3),28.3,0]);
    C(tab,resin,0,11.7,0,1.85,24.6,width,.65);
    // A ramp on the lower face cams the latch inward on insertion.
    // The top ledge catches the aperture in the shared metal divider.
    netSheet(tab,resin,0,0,0,[[.65,16.9],[4.35,19.56],[4.35,21.04],[.65,21.04]].map(([x,y])=>[x*side,y]),[],[],7.5);
    // Folded lip with a rounded thumb pad, deeper on the wide side.
    const span=broad?6.5:4;
    C(tab,resin,-side*span*.49,25.2,0,span+1.6,2.2,width,.76).rotation.z=-side*.55;
    C(tab,resin,-side*span,27.5,0,3.4,4.1,width-.8,1.14);
    C(tab,resin,-side*(span+.85),29.2,0,4.65,1.65,width-1.6,.77);
    for(const z of xe)C(tab,resin,-side*(span*.48),26.9,z*(width/2-.89),span+.9,2.8,1.4,.44).rotation.z=-side*.57;
  }
}

// Low-profile flanged heads. The driver recess has side walls and a floor.
function lidBolts(lid){
 const head=new Zs(),drive=new Gs(),r=.47;
 head.absarc(0,0,2.94,0,2*Math.PI,false);
 for(const [i,[u,v]] of [[-r,-2.03],[r,-2.03],[r,-.8],[.8,-r],[2.03,-r],[2.03,r],[.8,r],[r,.8],
   [r,2.03],[-r,2.03],[-r,.8],[-.8,r],[-2.03,r],[-2.03,-r],[-.8,-r],[-r,-.8]].entries()){
   drive[i?'lineTo':'moveTo'](u,v);
 }
 drive.closePath();head.holes.push(drive);
 const crown=new vs(head,{depth:.72,curveSegments:14,bevelEnabled:false});
 const rim=new $r([[1.742,-.9],[3.84,-.9],[4.07,-.84],[4.15,-.7],[4.09,-.57],[3.53,-.57],
   [3.42,-.4],[3.36,.08],[3.22,.3],[2.94,.43],[2.94,-.29],[2.19,-.29],[2.19,-.39],[1.742,-.39],[1.742,-.9]].map(p=>new it(...p)),28);
 for(const side of xe){
  const key='lid/bolt'+side;
  const pivot=joint(lid,key,side*221.295,-3.9,292.8,(node,t)=>{
    node.rotation.x=side*(.4+5*Math.PI*Math.min(1,t/.67));
    node.position.x+=side*(1.5*Math.min(1,t/.67)+12.5*Ze(t,.67,1));
    node.visible=t<.99;
  });
  joints.get(key).duration=1.12;
  target(lid,key,side*221.295,-3.9,292.8);
  const g=Xe(pivot);g.rotation.z=-side*Math.PI/2;
  yt(g,Ce,0,-2.76,0,1.19,3.72,'y',20);
  yt(g,Ce,0,-.65,0,1.742,.54,'y',20);
  sl(g,rim,Ce,0,0,0);
  yt(g,Pe,0,-.34,0,2.19,.1,'y',20);
  sl(g,crown,Ln,0,-.29,0).rotation.x=-Math.PI/2;
 }
}
// Twin spring latches. The hidden leaf geometry and travel illustrate the action.
// The plungers run just behind the apron, with only the noses inside its windows.
function lidButtons(lid){
 for(const side of xe){
  const x=side*167,key=side<0?'lid/release':'lid/release2';
  const leaf=Xe(lid,x,-3.84,268.6);leaf.userData.joint=true;
  const cap=joint(lid,key,x,0,292.8,(node,t)=>{
    node.position.y-=1.68*t;
    leaf.rotation.x=Math.asin(1.68*t/17.75);
  },[0,1.78,0]);
  const button=joints.get(key);
  button.duration=.55;
  // The bevel depresses the hidden leaf without a second button press.
  button.cam=t=>{leaf.rotation.x=Math.asin(1.68*Math.max(t,Ze(button.t,0,1))/17.75)};
  const dark=kt(0x303b44,.24,.44),grip=kt(0x78858c,.61,.36);
  const profile=[[0,1.10],[6.37,1.10],[6.69,1.25],[6.73,1.52],[6.51,1.78],[5.96,1.88],[5.48,1.76],[4.76,1.58],[0,1.58]];
  sl(cap,new $r(profile.map(p=>new it(...p)),40),dark,0,0,0);
  yt(cap,qn,0,1.65,0,5.12,.16,'y',40);
  for(let i=-2;i<=2;i++)C(cap,grip,0,1.765,i*1.55,7.5-.65*i*i,.09,.51,.044);
  C(cap,Re,0,-1.24,-6.45,2.28,4.68,.64,.15);
  // The two rivets retain the fixed end of the leaf under the sheet.
  for(const z of [258.8,268.6])yt(lid,Re,x,-2.16,z,1.37,2.82,'y',16);
  C(lid,Re,x,-3.84,263.13,7.9,.52,10.86,.18);
  C(leaf,Re,0,0,12.58,6.18,.52,25.16,.2);
  netSheet(leaf,qn,0,0,0,[[23.53,.26],[23.53,2.56],[24.08,2.56],[25.09,.74],[25.09,.26]],[],[],5.84,'x');
 }
}
function serviceHardware(frame,parts){
 networkHardware(frame,parts);
 nvCapHardware(parts);
 const lid=parts.get('cover-1');
 joint(frame,"lid/slide",0,0,0,()=>{});
 lidBolts(lid);lidButtons(lid);
 joints.get('lid/slide').duration=1.04;
 target(lid,'lid/slide',0,.75,252);target(frame,'lid/home',0,177,60);
 // Indicate the sliding skin, not the nearby spring button.
 target(lid,'lid/track',167,.75,276.8);
 drawPowerCords(frame);
 for(let i=1;i<=4;i++)target(joints.get('ac/'+i).g,'ac/label'+i,-1.9,4.98,-47.8);
 for(let i=1;i<=8;i++){
  const id='gpu-'+i,g=parts.get(id);
  for(const d of xe)screw(frame,id+'/bolt'+d,Ia[i-1]+d*10,165.83,-367.3,2.5);
  target(g,id+'/fingers',13.5,-51.55,-46+pcieKey);
  target(g,id+'/body',0,55,61);target(g,id+'/depth',16.65,-50,-66.5);
  slotTarget(frame,g,id,[Ia[i-1]+13.5,59,-276],[20.1,6,-30]);
  const fan=parts.get('fan-'+i);
  fanTabs(fan,i);
  target(fan,'fan-'+i+'/grip',0,47,0);
  target(parts.get(fanFrameId),'fan-'+i+'/seat',fan.position.x-40.3,67.2,fan.position.z);
 }
 for(let i=1;i<=12;i++){
  const id='bridge-'+i,bridge=parts.get(id);
  target(bridge,id+'/grip',0,7.01,0);
  targets.set(id+'/seat',{g:bridge,get point(){return new I(0,re.flags[id+'/seat']?7.01:4.71,0)}});
 }
}
// During rack service the freed lead is held above its route. Keep both
// housings and the receiving channel in frame for the whole stroke.
function spanRackLead(box,action){
 if(action.remove)box.max.y+=183;
 else box.min.y-=183;
}
function cameraAtStep(id,box,extension){
 const action=currentOp(re),k=action?.key,mark=targets.get(k);
 if(isH100Lab(re))return h100Camera(action,box);
 if(action?.patch)return rackLinkCamera(re,box);
 if(action?.rails)return rackLessonCamera(action,box);
 if(action?.safety&&(action.demo||!k&&re.flags['ac/4'])&&!re.exploded&&!re.blocked){
  const middle=joints.get('ac/1').g.parent.localToWorld(new I(0,39,-365));
  box.setFromCenterAndSize(middle,new I(457,107,74));
  return {yaw:on(180),tilt:on(7)};
 }
 if(!mark||re.exploded||re.blocked&&!looseFiberPort(re)||id!==re.selected||!mark.g.parent)return null;
 if(id.startsWith('wire-')&&!re.busy&&benchStroke(re)){
  box.expandByScalar(12);
  return {yaw:on(7),tilt:on(67)};
 }
 if(/^(drive|psu)-/.test(id))return storageCamera(id,box,extension);
 const center=mark.g.localToWorld(mark.point.clone());
 if(id.startsWith('trim-')){
  if(k.endsWith('/grip'))center.z+=re.removed.has(id)?-19:19;
  box.setFromCenterAndSize(center,k.endsWith('/grip')?new I(60,85,66):new I(39,36,24));
  return {yaw:on(Math.sign(center.x)*12),tilt:on(7)};
 }
 if(id===inletId)return inletCamera(box);
 if(bayAccess.has(id))return frontCamera(id,k,center,box);
 if(id===fanFrameId)return action.fanPlugs?fanLoomCamera(k.split('/')[0],action,center,box):fanFrameCamera(k,center,box);
 if(id===mainId)return mainCamera(k,center,box);
 if(blankControls.has(k))return blankCamera(k,center,box);
 if(matSlotCard(re,id)&&k.endsWith('/seat')){
  box.expandByScalar(11);
  return {yaw:on(9),tilt:on(69)};
 }
 if(matSlotCard(re,id)&&/\/(edge|fingers)$/.test(k)){
  const raid=id===raidId;
  center.z+=raid?14:27;
  box.setFromCenterAndSize(center,new I(54,32,raid?84:116));
  return {yaw:on(9),tilt:on(76)};
 }
 if(id===raidId||raidLeads.includes(id))return raidCamera(action,center,box);
 if(id==='wire-41')return slimCamera(action,center,box);
 if(fanLoomIds.includes(id))return fanLoomCamera(id,action,center,box);
 if(id===batteryId)return batteryCamera(k,center,box);
 if(id==='daughter-1')return daughterCamera(k,center,box);
 if(jumperIds.includes(id)){
  const bolt=k.includes('/bolt');
  box.setFromCenterAndSize(center,bolt?new I(43,31,35):new I(78,53,64));
  return {yaw:on(174),tilt:on(bolt?10:17)};
 }
 if(id==='riser-1')return ptgCamera(k,center,box);
 if(id==='nic-1'||id==='ocp-1')return networkCamera(k,center,box,extension);
 let width=130,height=78,depth=88,yaw=18,tilt=64;
 if(k.startsWith('ac/')){const label=k.includes('label');yaw=label?191:re.rack&&k==='ac/1'?166:207;tilt=label?51:32;width=label?86:72;depth=label?74:63;height=label?46:44;if(label)center.z+=2}
 else if(k.startsWith('lid/bolt')||k==='lid/track'){
   const scale=fi.clamp(Math.min(we.stage.clientWidth/320,we.stage.clientHeight/291),1,2.15);
   if(k==='lid/track'){
     center.z-=4;width=61*scale;depth=69*scale;height=24*scale;yaw=18;tilt=39;
   }else{
     const d=Math.sign(center.x);center.x+=d*3;center.y+=2;
     width=39*scale;height=43*scale;depth=68*scale;yaw=78*d;tilt=18;
   }
 }
 else if(k==='lid/release'){
   center.x=0;center.z+=1;width=406;depth=103;height=40;yaw=0;tilt=59;
 }
 else if(k==='lid/slide'||k==='lid/home'){
   if(action.move){
     center.z-=k==='lid/slide'?224:131;center.y+=60;
     width=464;height=240;depth=641;yaw=22;tilt=32;
   }else{
     center.z-=131;center.y-=42;width=458;height=128;depth=630;yaw=2;tilt=77;
   }
 }
 else if(k.startsWith('cpu-')||k.startsWith('sink-')){
   width=156;depth=151;yaw=0;tilt=86;
   // The coating scales and slides across the IHS. Frame its fixed
   // contact centre, including at the fully cleared end of the stroke.
   if(k.endsWith('/tim'))center.copy(mark.g.parent.localToWorld(new I(0,mark.g.position.y,0)));
   else if(k.endsWith('/guide')||k.endsWith('/handle')){
    const held=k.endsWith('/handle')&&re.removed.has(id);
    yaw=id==='cpu-1'?13:-13;tilt=32;depth=119;height=217;
    center.y+=held?-99:k.endsWith('/guide')?40:47;
    if(k.endsWith('/guide'))center.x-=39;
   }
   else if(k.endsWith('/rail')||k.endsWith('/force')){yaw=10;tilt=re.flags[k]?48:82;depth=165;height=132}
   else if(k.endsWith('/plug')){
    const side=k.startsWith('sink-1/')?1:-1;
    yaw=side*(re.flags[k]?43:47);tilt=re.flags[k]?34:42;width=65;depth=54;height=48;
    center.x+=side*(re.flags[k]?7:-4);center.y+=re.flags[k]?-2:4;center.z+=re.flags[k]?0:4;
   }
   else if(k.endsWith('/body')&&id.startsWith('sink-')){
     // Allow for the upward lift followed by the sideways move off the socket.
     const side=id==='sink-1'?1:-1;
     center.x+=side*109;center.y+=31;
     yaw=side*6;tilt=57;width=349;height=277;depth=154;
   }
   else if(k.endsWith('/seat')&&id.startsWith('sink-')){
    const side=id==='sink-1'?1:-1;
    if(re.flags[k]){
     center.y-=49;center.z-=10.64;
     yaw=side*23;tilt=32;width=135;height=122;depth=137;
    }else{
     center.x+=side*109;center.y+=98;center.z+=5;
     yaw=side*6;tilt=58;width=337;height=274;depth=131;
    }
   }
   else if(k.includes('/bolt')&&id.startsWith('sink-')&&Th()?.demo){
    // Keep all six numbered captive screws in view as the driver crosses
    // the heatsink. The fan housing obscures the far pair at a low angle.
    const mark=targets.get(id+'/body');
    center.copy(mark.g.localToWorld(mark.point.clone()));center.y-=35;
    // A shallow perspective angle keeps both tool channels open on
    // wide screens where the near fin otherwise covers screw 1.
    box.setFromCenterAndSize(center,new I(134,89,146));
    return {yaw:0,tilt:on(88),fov:10};
   }
   else if(k.includes('/bolt')){width=105;depth=108}
 }
 else if(k.startsWith('wire-')){
  const index=Number(id.slice(5))-1,h=harness[index],near=k.endsWith('/a')||k.endsWith('/branch')||k.endsWith('/clipA');
  // Use the actual endpoints of the A/B pair, including the reversed front banks.
  const paired=h.type==='signal'||h.type==='aiom',mate=paired?harness[index^1]:null;
  width=142;depth=135;tilt=near?74:69;yaw=near?6:-15;
  if(action.move&&(h.below||h.type==='aiom')){
   const left=h.points[0][0]<0;
   center.copy(targets.get(daughterKey+'prelift').g.parent.localToWorld(new I(left?-93:92,130,-82)));
   width=282;height=319;depth=420;yaw=left?-49:49;tilt=52;
  }else if(action.move&&(paired||h.type==='standby')){
   // The loose cable travels 183 mm between the bench and its connector.
   center.y+=action.move*91.5;width=209;depth=238;height=220;yaw=39;tilt=43;
  }else if(h.poseY&&/\/(a|branch|clipA|clipB)$/.test(k)){
   const second=/\/(branch|clipB)$/.test(k);
   yaw=second?-65:158;tilt=second?22:40;width=50;height=39;depth=50;
  }else if(h.poseY&&k.endsWith('/carry')){
   yaw=-140;tilt=40;width=130;height=206;depth=120;center.y+=45;
  }else if(paired&&!near&&index%2&&h.type==='signal'&&!h.below){
   yaw=66;tilt=16;width=50;height=24;depth=62;
   center.x-=6;center.z-=7;center.y+=2;
  }else if(paired&&near){
   yaw=38;tilt=42;width=58;depth=51;height=37;
   // The raised B fold masks the shorter A strap at a steep angle.
   if(!(index%2)&&cardLeads.includes(id)){yaw=30;tilt=25;}
   center.x+=(mate.points[0][0]-h.points[0][0])/2;center.z-=5.8;center.y+=2.7;
  }else if(paired&&!near&&h.below){
   // Reuse the same supported-board datum in manual service and playback.
   return undersideCamera(id,box);
  }else if(paired){
   const a=h.points.at(-1),b=h.type==='aiom'?a:mate.points.at(-1);
   yaw=h.type==='aiom'?-10:20;tilt=64;width=70;depth=h.type==='aiom'?67:88;height=38;
   center.x+=(b[0]-a[0])/2-6;center.z+=(b[2]-a[2])/2+(h.type==='aiom'?1.4:-5.7);
  }
  else if(h.posePanel&&k.endsWith('/carry')){
   if(re.rack){
    box.setFromObject(h.panelRoot,true).expandByScalar(10);
    spanRackLead(box,action);
    return {yaw:on(-66),tilt:on(44)};
   }
   yaw=-65;tilt=35;width=230;depth=228;height=233;center.z+=7;center.y+=re.removed.has(id)?-86:86;
  }
  else if(h.poseBP){
   const board=near||k.endsWith('/clipA');
   if(k.endsWith('/carry')){
    yaw=-44;tilt=49;width=284;depth=375;height=230;
    center.x-=h.from==='BP_PWR1'?68:101;center.z+=h.from==='BP_PWR1'?60:-17;
    center.y+=re.removed.has(id)?-86:86;
   }else{
    // Sight above the open SP5 loading frame, even before CPU 1 returns.
    yaw=board?-64:-119;tilt=board?54:43;width=47;depth=48;height=34;
    center.x+=2.4;center.y+=board?1.5:0;
   }
  }
  else if(h.type==='standby'){if(near){width=51;depth=47;height=35;tilt=35;yaw=22;center.z-=3.5}else{width=66;depth=62;height=33;tilt=66;yaw=-12;center.z+=10;center.y-=3;center.x-=12}}
  else if(h.type==='control'&&near){yaw=-65;tilt=20;width=44;depth=48;height=30;center.z+=3;center.y+=3}
  else if(h.type==='storage'&&near){if(k.endsWith('/branch')){yaw=0;tilt=66;width=48;depth=29;height=24;center.x-=12.75;center.z+=3.62}else{yaw=224;tilt=43;width=46;depth=38;height=36;center.x-=4.7}}
  else if(h.device?.startsWith('sink-')){
   const side=h.points[0][0]>0?1:-1;
   if(near){yaw=side*122;tilt=38;width=61;height=46;depth=52;center.x-=side*4;center.y+=4;center.z+=4}
   else{yaw=side*33;tilt=17;width=66;depth=62;height=56;center.x-=side*6;center.y+=7}
  }
  else if(h.type==='fan'&&near){yaw=174;tilt=72;width=101;depth=80}
  else if(h.type==='fan'&&!near&&!h.device){yaw=-84;tilt=-45;width=75;depth=71;height=52}
  else if(near&&h.device?.startsWith('gpu-')){
   const side=h.points[0][0]>0?-1:1,second=k.endsWith('/branch');
   yaw=side*(second?23:158);tilt=second?31:40;
   width=56;height=35;depth=53;center.z+=second?-5.3:5.1;
  }
  else if(!near&&h.type==='power'&&h.device){yaw=-66;tilt=24;width=74;depth=66;height=54;center.z-=3}
  else if(!near&&h.type==='control'){yaw=-139;tilt=17;depth=43;height=47;width=56}
  else if(!near&&h.type==='storage'){yaw=108;tilt=19;width=44;depth=44;height=38;center.y-=4.7}
  else if(!near&&h.type==='power'){yaw=165;tilt=32;width=100;depth=75;height=62}
 }
 else if(k.startsWith('brace-')){
  if(k.endsWith('/rest')){center.x=0;center.z+=13.8}
  if(k.includes('bolt')){yaw=center.x>0?76:-76;tilt=19;width=40;depth=35;height=29}
  else{yaw=4;tilt=78;width=473;depth=112}
 }
 else if(k.startsWith('dimm-')){
  if(k.endsWith('/key')||k.endsWith('/slot')){
   const seat=targets.get(id+'/slot');
   center.copy(seat.g.localToWorld(seat.point.clone()));
   const down=k.endsWith('/slot');
   center.x+=Math.sign(center.x)*rdimmWall;center.y+=down?16:41;center.z-=rdimmKey+rdimmMark;
   yaw=center.x>0?-89:89;tilt=down?46:37;width=13;height=down?62:100;depth=down?151:166;
  }else if(k.endsWith('/edge')){yaw=-8;tilt=82;depth=183;width=130}
  else if(k.endsWith('/rear')){width=58;depth=52;height=41;tilt=83;yaw=-6}
  else{width=65;depth=61;height=50;tilt=87;yaw=0}
 }else if(k.startsWith('gpu-')){
  if(k.includes('/bolt')){yaw=164;tilt=51;width=102;depth=62}
  else if(k.endsWith('/plug')||k.endsWith('/clip')){yaw=-64;tilt=22;width=64;depth=62;height=47;center.z-=2}
  else if(k.endsWith('/seat')){
   const down=re.flags[k];yaw=down?-83:-71;tilt=down?5:10;
   width=down?39:75;height=down?66:191;depth=down?140:196;
   center.y+=down?7:68;center.z-=down?9:28;
  }
  else if(k.endsWith('/depth')){yaw=82;tilt=11;width=36;height=52;depth=167;center.z-=5;center.y+=5}
  else if(k.endsWith('/fingers')){yaw=-82;tilt=-8;width=39;depth=120;height=54;center.z+=23.52;center.y+=4.87}
  else return null;
 }else if(k.startsWith('bridge-')){
  if(k.endsWith('/seat')){
    if((action.demo?.kind==='bridge'||re.benchPass===id)&&onMat(re,id)){
     box.setFromCenterAndSize(center,new I(77,27,62));
     return {yaw:on(17),tilt:on(53)};
    }
    const down=re.flags[k];width=down?53:48;depth=down?50:48;height=down?35:74;tilt=down?14:-6;yaw=down?66:10;
    center.y-=down?9.01:36;
    if(!down){
     box.setFromCenterAndSize(center,new I(width,height,depth));
     return {yaw:on(yaw),tilt:on(tilt),fov:81};
    }
  }
  else if(/^bridge-\d+\/cap[12]$/.test(k)){
    // The backplate faces up and the NVLink edge faces left on the mat.
    center.x-=6;center.y+=4;center.z-=re.flags[k]?4:5.4;
    width=49;depth=79;height=33;yaw=-79;tilt=47;
  }
  else if(action.index===procedures.get(id).ops.length-1){
    // Look across the two end stops after pressing, before returning to the overview.
    yaw=4;tilt=12;width=68;height=32;depth=73;center.y-=7;
  }
  else{width=116;depth=102;tilt=66}
 }
 else if(k.startsWith('fan-')){
    width=167;depth=153;tilt=67;
    if(k.endsWith('/grip')&&!action.move){
     const x=103.5-gh[(Number(id.slice(4))-1)%4];
     center.x+=x*.5;center.z-=Number(id.slice(4))<=4?13:-13;
     width=Math.abs(x)+110;depth=145;tilt=73;yaw=2;
    }
    if(k.endsWith('/seat')){
      // In a lesson the group starts on the mat. Sight down through
      // the empty bay onto its blind socket before the example arrives.
      if((action.demo?.kind==='fan'||re.benchPass===id)&&onMat(re,id)){
       center.add(new I(21,30,0));
       box.setFromCenterAndSize(center,new I(149,118,140));
       return {yaw:on(27),tilt:on(81)};
      }
      // Place the eye between the four sockets and their fixed pins.
      const down=re.flags[k],front=Number(id.slice(4))<=4;
      center.add(new I(down?22:24,down?73:92,down||!front?0:51));
      box.setFromCenterAndSize(center,down?new I(93,157,72):new I(116,204,106));
      return {yaw:on(-64),tilt:on(5),fov:56};
    }
    if(k.endsWith('/release'))center.x-=36;
 }
 else return null;
 box.setFromCenterAndSize(center,new I(width,height,depth));
 return {yaw:on(yaw),tilt:on(tilt)};
}
function splitOps(id,remove=true){
 const p=procedures.get(id);
 return remove?p.ops.slice(0,p.split):p.ops.slice(p.split);
}

function portrait(id,box){
 const kind=es(id).kind;
 const [yaw,tilt]=({trim:[24,11],intake:[24,15],bpframe:re.flags[inletKey]?[12,18]:[-44,32],backplane:[14,21],cage:[32,26],blank:[214,22],jumper:[162,32],riser:[-104,13],main:[3,76],battery:[-12,56],daughter:[-7,73],gpu:[-57,26],raid:[-65,16],nic:[-139,-14],dimm:[78,10],wire:[17,53],ocp:[215,36],bridge:[96,-69],fanframe:[21,23],fan:[22,17],drive:[53,20],psu:[212,22],cover:[34,46]})[kind]??[32,36];
 box.expandByScalar(1.7);
 return {yaw:on(yaw),tilt:on(tilt)};
}
function cutaway(s){
 if(s.solo||!s.selected||s.exploded||s.transition||s.blocked||s.patch||s.batchMotion||browsingMat(s)||!s.busy&&matSlotCard(s,s.selected))return '';
 if(currentOp(s)?.key?.endsWith('/pins'))return 'pins';
 if(s.rack&&s.extended&&s.selected.startsWith('psu-'))return 'supplyAccess';
 if(!s.removed.has('cover-1'))return '';
 const kind=es(s.selected).kind;
 if(s.selected===inletId)return 'inlet';
 if(kind==='riser'&&!/\/(tab|plug|jack)[12]$/.test(currentOp(s)?.key??''))return 'riser';
 if(kind==='nic'||kind==='raid'){
  const key=currentOp(s)?.key??'';
  if(key.endsWith('/edge'))return 'edge';
  if(key.endsWith('/seat')||key.endsWith('/lift')&&(s.flags[key]||s.busy))return 'cardSeat';
 }
 if(kind==='bridge'){
  const op=currentOp(s),i=Number(s.selected.slice(7));
  if((op?.demo?.kind==='bridge'||s.benchPass===s.selected)&&onMat(s,s.selected))return '';
  if(op?.key?.endsWith('/seat')||op?.index===procedures.get(s.selected).ops.length-1&&i%3!==0&&!s.removed.has('bridge-'+(i+1)))return 'bridgeSeat';
 }
 if(kind==='fanframe'&&currentOp(s)?.key?.endsWith('/guide'))return 'fanFrameGuide';
 if(kind==='fan'&&currentOp(s)?.key?.endsWith('/seat'))return 'fanSeat';
 if(kind==='gpu'&&/\/(seat|depth)$/.test(currentOp(s)?.key??''))return 'cardSeat';
 if(kind==='gpu'&&/\/(plug|clip)$/.test(currentOp(s)?.key??''))return 'powerPlug';
 if(kind==='sink'&&currentOp(s)?.key?.endsWith('/seat')&&!s.blocked)return 'cpuPlug';
 if(kind==='sink'&&currentOp(s)?.key?.endsWith('/plug')&&!s.blocked)return 'cpuPlug';
 if(kind==='cpu'&&/\/(handle|guide)$/.test(currentOp(s)?.key??''))return 'frame';
 if(kind==='cpu'&&currentOp(s)?.key?.endsWith('/force')&&s.flags[currentOp(s).key]&&!s.blocked)return 'frame';
 if(kind==='gpu'&&currentOp(s)?.key?.endsWith('/fingers'))return 'edge';
 if(kind==='dimm'&&/\/(front|rear|key|slot)$/.test(currentOp(s)?.key??'')&&!s.blocked)return 'memory';
 if(lowerLeads.includes(s.selected)&&/\/(b|clipB)$/.test(currentOp(s)?.key))return 'underside';
 if(kind==='daughter'&&/\/(prelift|lift|seat)$/.test(currentOp(s)?.key))return 'support';
 if(['wire','main','daughter'].includes(kind))return kind;
 return '';
}
