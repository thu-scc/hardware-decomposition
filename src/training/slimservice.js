// The two SATA connectors share the original sleeve and have independent spring catches.
if(!withRaid){
 const id='wire-41',a=id+'/a',b=id+'/b',ca=id+'/clipA',cb=id+'/clipB',up=id+'/liftA',back=id+'/liftB',hold=id+'/carry';
 define(id,[
  act('41 · 按住背板端锁片','核对原线签。找到背板 20–23 端口组的 Slimline ×4 插头，本例仅用 20、21 号盘位。按下插壳侧面带两道压筋的金属弹片。',cb,{[cb]:1}),
  act('41 · 拔下背板端插头','保持按压，握住黑色插壳，沿插座轴线向机尾水平退出。插片完全离座后再松开锁片。',b,{[back]:1,[cb]:0}),
  act('41 · 按住主板端锁片','沿编织护套找到主板 SATA0–1。两路 SATA 共用这一只直头。按住金属弹片，让两只卡齿脱离挡边。',ca,{[ca]:1}),
  act('41 · 拔下主板端插头','捏住插壳两侧，沿主板插座轴线垂直向上提起。待金手指完全露出再松手，不要拉扯护套。',a,{[up]:1,[ca]:0}),
  act('41 · 取出 SATA 线','两端都已脱开。托住线身，沿左侧理出风扇架旁的线段。将整条线平放在防静电垫上。线身越过前部压边后，再顺势放平。',hold,{},1)
 ],[
  act('41 · 取回 SATA 线','核对白签 CBL-SAST-1272-100。托住两只直头，沿原路布线。保持护套平顺，避开风扇架的折边和叶轮。',hold,{},-1),
  act('41 · 插回主板端','按原线签对准 SATA0–1 的键位。握住插壳垂直压入，勿碰触金手指。',a,{[up]:0}),
  act('41 · 复查主板端锁片','确认弹片回弹、双叉卡齿扣住插座挡边，插壳两侧平齐。',ca),
  act('41 · 插回背板端','按线签对准原端口组，沿插座轴线向机头水平推入。保持出线根部平直。',b,{[back]:0}),
  act('41 · 复查背板端锁片','确认金属锁片已回弹，插壳与座口贴合。复核两端线签和风扇架旁的净空。',cb)
 ]);
}
function slimCamera(action,center,box){
 const k=action.key,clip=k.includes('/clip'),near=k.endsWith('/a')||k.endsWith('/clipA');
 if(k.endsWith('/carry')){
  box.setFromObject(harness[40].slimRoot,true).expandByScalar(12);
  if(re.rack)spanRackLead(box,action);
  return {yaw:on(-10),tilt:on(64)};
 }
 if(k.endsWith('/branch')){
  center.x-=12.75;center.z+=3.62;
  box.setFromCenterAndSize(center,new I(48,24,29));
  return {yaw:0,tilt:on(66)};
 }
 if(near){
  center.x-=clip?0:4.7;center.y-=re.flags['wire-41/liftA']?5:1;center.z+=2;
  box.setFromCenterAndSize(center,clip?new I(31,24,28):new I(45,38,40));
  return {yaw:on(clip?214:224),tilt:on(clip?41:43)};
 }
 center.y-=clip?0:4.7;center.z+=re.flags['wire-41/liftB']?5:1;center.x-=1.6;
 box.setFromCenterAndSize(center,clip?new I(27,25,31):new I(44,38,44));
 return {yaw:on(108),tilt:on(19)};
}
function slimMovingEnds(g,h,label,sections,rings,arc,sides){
 const id=h.id,L=arc.at(-1);
 h.slimRoot=g;
 function plug(second){
  const key=id+(second?'/b':'/a'),lock=id+(second?'/clipB':'/clipA'),axis=id+(second?'/liftB':'/liftA');
  const origin=second?h.points.at(-1):h.points[0],carrier=Xe(g);carrier.userData.joint=true;
  const head=joint(carrier,axis,...origin,(n,t)=>{
   if(second)n.position.z-=6.4*t;else n.position.y+=5.2*t;
   joints.get(lock).apply();
  });
  head.userData.control=key;
  const frame=slimFrame(head,[0,0,0],second);
  const leaf=joint(frame,lock,0,0,0,(n,t)=>{
   const d=second?origin[2]-head.position.z:head.position.y-origin[1];
   // Keep both teeth below the keeper throughout the crossing, in either direction.
   const q=Math.max(t,Ze(d,0,.11)*(1-Ze(d,1.66,2.74)));
   n.position.y=-.15*q;hinge.rotation.x=.135*q;
  });
  const hinge=Xe(leaf,0,3.06,2.85),pad=Xe(hinge,0,-3.06,-2.85);
  hinge.userData.joint=pad.userData.joint=true;
  slimTail(frame,leaf,pad);
  target(pad,lock,0,4.63,5.15);target(frame,key,5.24,2.97,7.54);
  carrier.rotation.set(0,second?-Math.PI/2:Math.PI/2,0);
  const turn=carrier.quaternion.clone().multiply(frame.quaternion.clone().invert());
  carrier.quaternion.identity();
  const exit=second?new I(0,0,-9.5):new I(0,9.5,0);
  return {head,align(t,shoulder){
   // Seat the last ring in the boot after turning the plug. Interpolating
   // the two plug centres would swallow 2.8 mm of boot at half travel.
   carrier.quaternion.identity().slerp(turn,t);
   carrier.position.copy(shoulder).sub(temp.copy(head.position).add(exit).applyQuaternion(carrier.quaternion));
  }};
 }
 const A=plug(false),B=plug(true),tag=label.position.clone();
 label.userData.joint=true;label.userData.control=id+'/branch';
 target(label,id+'/branch',12.75,2.873,-3.62);
 const grip=Xe(g,-68,49.6,211);grip.userData.joint=true;
 target(grip,id+'/carry',0,2.7,0);
 // The plug stroke, lift and desk transfer share one centreline. Keep
 // arc length in the exposed cross-run while both heads clear the lips.
 const last=rings.length-1,line=rings.map(p=>p.clone()),cross=new I(1,0,0);
 const weights=rings.map((p,r)=>{
  const s=arc[r],x=p.x,z=p.z;
  // Two shallow bends take up the first slack below the apron. A
  // single high bow would sweep across its edge before the heads clear.
  const bow=Ze(x,-116,-66)*(1-Ze(x,-66,-14))+.74*Ze(x,-14,34)*(1-Ze(x,34,92));
  return [1-Ze(s,7,32),1-Ze(L-s,14,52),bow,
   16*(1-Ze(z,-74,30))-40*Ze(z,146,209),6*Ze(z,60,125)*(1-Ze(x,-195,-145))];
 });
 const along=i=>new I().subVectors(rings[Math.min(i+1,last)],rings[Math.max(0,i-1)]).normalize();
 const fixed=rings.map((p,i)=>along(i));
 const direction=new I(),turn=A.head.quaternion.clone(),temp=new I();
 const channels=sections.map(([mesh,start])=>{
  mesh.userData.joint=true;mesh.userData.control=id+'/carry';
  const pos=mesh.geometry.attributes.position,home=pos.array.slice();
  return laid=>{
   for(let j=0;j<pos.count;j+=sides+1){
    const r=start+j/(sides+1),p=line[r],base=rings[r];
    direction.subVectors(line[Math.min(r+1,last)],line[Math.max(0,r-1)]).normalize();
    turn.setFromUnitVectors(fixed[r],direction);
    // The flattened boot turns as a unit with the housing. Blend into
    // the round braid only beyond the shoulder, not through the crimp.
    if(laid){
     const mix=1-Ze(Math.min(arc[r],L-arc[r]),9,36);
     if(mix)turn.slerp((r>last/2?B:A).head.parent.quaternion,mix);
    }
    for(let k=j;k<=j+sides;k++){
     temp.fromArray(home,k*3).sub(base).applyQuaternion(turn).add(p);
     pos.setXYZ(k,temp.x,temp.y,temp.z);
    }
   }
   finishWireShape(mesh);
  };
 });
 const xAt=x=>{
  const i=rings.findIndex(p=>p.x>=x);
  const t=(x-rings[i-1].x)/(rings[i].x-rings[i-1].x);
  return node=>{
   const a=line[i-1],b=line[i];
   node.position.lerpVectors(a,b,t);
   node.quaternion.setFromUnitVectors(cross,direction.subVectors(b,a).normalize());
  };
 };
 const placeTag=xAt(tag.x),placeGrip=xAt(-68);
 const from=new I(-L/2,0,0),to=new I(L/2,0,0),da=new I(),db=new I();
 let gather=0,clear=0,prior='';
 h.moveSlim=(w,t,preview)=>{
  gather=preview?0:Ze(t,0,.09);
  // Tuck the free ends inboard of GPU 1 and the fixed front apron.
  clear=gather*(1-Ze(t,.33,.38));
  if(!preview)w.y+=183*Ze(t,.09,.405);
 };
 h.poseSlim=flat=>{
  const lift=A.head.position.y-h.points[0][1],pull=h.points.at(-1)[2]-B.head.position.z;
  const state=[flat,lift,pull,gather,clear].join();
  if(prior===state)return;prior=state;
  function dress(height){
   let span=0;
   for(let i=0;i<=last;i++){
    const [a,b,c,d,inward]=weights[i],point=line[i].copy(rings[i]);
    point.x+=inward*clear;
    point.y+=a*lift+c*height;
    point.z+=d*clear-b*pull;
    if(i)span+=point.distanceTo(line[i-1]);
   }
   return span;
  }
  if(dress(0)<L-.006){
   let lo=0,hi=110;
   for(let i=0;i<14;i++){
    const height=(lo+hi)/2;
    if(dress(height)<L)lo=height;else hi=height;
   }
  }
  if(flat){
   unfoldSleeve(line,flat,from,to,da,db);
  }
  A.align(flat,line[0]);B.align(flat,line[last]);
  placeTag(label);placeGrip(grip);
  for(const bend of channels)bend(flat);
 };
}
