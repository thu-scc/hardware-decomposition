// The two SATA connectors share the original sleeve and have independent spring catches.
if(!withRaid){
 const id='wire-41',a=id+'/a',b=id+'/b',ca=id+'/clipA',cb=id+'/clipB',up=id+'/liftA',back=id+'/liftB',hold=id+'/carry';
 define(id,[
  act('41 · 按住背板端锁片','核对原线签。找到背板 20–23 端口组的 Slimline ×4 插头，本例仅用 20、21 号盘位。按下插壳侧面带两道压筋的金属弹片。',cb,{[cb]:1}),
  act('41 · 拔下背板端插头','保持按压，握住黑色插壳，沿插座轴线向机尾水平退出。插片完全离座后再松开锁片。',b,{[back]:1,[cb]:0}),
  act('41 · 按住主板端锁片','沿编织护套找到主板 SATA0–1。两路 SATA 共用这一只直头。按住金属弹片，让两只卡齿脱离挡边。',ca,{[ca]:1}),
  act('41 · 拔下主板端插头','捏住插壳两侧，沿主板插座轴线垂直向上提起。待金手指完全露出再松手，不要拉扯护套。',a,{[up]:1,[ca]:0}),
  act('41 · 取出 SATA 线','两端都已脱开。托住线身，沿左侧理出风扇架旁的线段。将整条线平放在防静电垫上。画面分段展示理线和取出后的姿态。',hold,{},1)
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
  const tip=wireTipFrame(carrier,turn),rest=new I((second?1:-1)*(L/2+9.5),0,0);
  return {head,tip,align(t){tip.align(t,head.position,rest)}};
 }
 const A=plug(false),B=plug(true),tag=label.position.clone();
 label.userData.joint=true;label.userData.control=id+'/branch';
 target(label,id+'/branch',12.75,2.873,-3.62);
 const grip=Xe(g,-68,49.6,211);grip.userData.joint=true;
 target(grip,id+'/carry',0,2.7,0);
 // Keep distances in the installed sleeve's own coordinates. The same UVs,
 // three material spans and common end rings are reused on the bench.
 const tagSection=rings.findIndex(p=>p.x>=tag.x),tagX=arc[tagSection]+tag.x-rings[tagSection].x-L/2;
 const channels=sections.map(([mesh,start])=>{
  mesh.userData.joint=true;mesh.userData.control=id+'/carry';
  const geo=mesh.geometry,pos=geo.attributes.position,home=pos.array.slice();
  const flat=home.slice(),weight=[];
  for(let j=0;j<pos.count;j++){
   const r=start+Math.floor(j/(sides+1)),s=arc[r],p=rings[r],v=2*Math.PI*(j%(sides+1))/sides;
   const d=Math.min(s,L-s),blend=1-Ze(d,0,11);
   flat[j*3]=s-L/2;
   flat[j*3+1]=-2.73*(1-.24*blend)*Math.cos(v)-.15*Ze(d,12,40);
   flat[j*3+2]=2.73*(1+.98*blend)*Math.sin(v);
   // Lift inboard of the inlet lead. Leave the TB826 crossing at its
   // original Z until both loose ends can clear the fixed front apron.
   const inward=6*Ze(p.z,60,125)*(1-Ze(p.x,-195,-145));
   weight[j]=[1-Ze(s,7,32),1-Ze(L-s,14,52),Ze(p.x,-100,-48)*(1-Ze(p.x,59,134)),
     16*(1-Ze(p.z,-74,30))-40*Ze(p.z,146,209),inward];
  }
  const point=new I();
  return (laid,lift,pull,gather)=>{
   pos.array.set(laid===1?flat:home);
   if(laid!==1)for(let j=0;j<pos.count;j++){
    const [a,b,c,d,inward]=weight[j];
    pos.array[3*j]+=inward*clear;pos.array[3*j+1]+=a*lift+c*gather;pos.array[3*j+2]+=d*clear-b*pull;
    if(laid){
     point.fromBufferAttribute(pos,j);
     if(a)A.tip.follow(point,a);else if(b)B.tip.follow(point,b);
     pos.setXYZ(j,fs(point.x,flat[3*j],laid),fs(point.y,flat[3*j+1],laid),fs(point.z,flat[3*j+2],laid));
    }
   }
   mesh.userData.pickRanges=null;pos.needsUpdate=true;
   geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
  };
 });
 let gather=0,clear=0,detached=false,prior='';
 h.moveSlim=(w,t,preview)=>{
  // Do not sweep the left run through the fixed fan rails. Lift the exposed
  // span, then show the detached pose above the chassis as a separate view.
  gather=preview?0:10*Ze(t,0,1);
  // Tuck the free ends inboard of GPU 1 and the fixed front apron.
  // Restore the full run above the chassis before unfolding it on the mat.
  clear=preview?0:Ze(t,0,.09)*(1-Ze(t,.33,.38));
  detached=t===1;
  if(!preview&&t===1)w.y+=183;
 };
 h.poseSlim=flat=>{
  const lift=A.head.position.y-h.points[0][1],pull=h.points.at(-1)[2]-B.head.position.z;
  const slack=detached&&!flat?0:gather;
  const state=[flat,lift,pull,slack,clear].join();
  if(prior===state)return;prior=state;
  A.align(flat);B.align(flat);
  A.head.parent.position.z+=16*clear;B.head.parent.position.z-=40*clear;
  label.position.set(fs(tag.x,tagX,flat),fs(tag.y,-.15,flat),fs(tag.z,0,flat)-40*clear);
  grip.position.set(-68*(1-flat),fs(49.6+slack,-.15,flat),211*(1-flat)-40*clear);
  for(const bend of channels)bend(flat,lift,pull,slack);
 };
}
