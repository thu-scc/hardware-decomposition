// CBL-PWEX-1142-60 photographs show a broad catch at each end of the ribbon.
const bpFeeds=harness.filter(h=>/^BP_PWR[12]$/.test(h.from));
const bpEnds=new Map();
for(const {id,from,to} of bpFeeds){
 const n=id.slice(5)+' · ',a=id+'/a',b=id+'/b',ca=id+'/clipA',cb=id+'/clipB',up=id+'/lift',back=id+'/pull',hold=id+'/carry';
 const ops=define(id,[
  act(n+'按下 '+from+' 锁舌','核对主板丝印和原线签。捏住黑色双排插壳，按下靠出线端的宽锁舌，让前端卡钩抬离座体。',ca,{[ca]:1}),
  act(n+'拔下 '+from,'保持按压，握紧插壳两侧，沿主板插座轴线向上直拔。插头脱开后再松手，避免拉拽导线。',a,{[up]:1,[ca]:0}),
  act(n+'按下'+to+'锁舌','沿四黄四黑的扁平线束找到背板端。按住插壳侧面的宽锁舌，确认卡钩已经离开止挡。',cb,{[cb]:1}),
  act(n+'拔下'+to,'握住壳体沿插座轴线向机尾平直退出，脱开后松开锁舌。不要侧扭背板插座。',b,{[back]:1,[cb]:0}),
  act(n+'移出背板供电线','两端都已脱开。握住插壳，向机尾收回背板端，避开笼顶折边，再沿右侧提起线束，按线号平放。',hold,{},1)
 ],[
  act(n+'取回背板供电线','核对 CBL-PWEX-1142-60 和原机线签。沿右侧恢复走线，将余线放回风扇架旁，避免折弯根部。',hold,{},-1),
  act(n+'接回'+to,'核对背板端键位。向机头平推插壳至接合面贴合，确认锁舌越过止挡并回弹。',b,{[back]:0}),
  act(n+'接回 '+from,'按线签对准 '+from+'，垂直压入，确认锁舌回弹。检查两端接合面和风扇净空。勿与 GPU 供电线混接。',a,{[up]:0})
 ]);
 // A bracket swap leaves both motherboard plugs and the long right-hand
 // runs in the chassis. Use the same socket joints as direct end selection.
 const direct=op=>({...op,cableDirect:true,bpEndOnly:true});
 bpEnds.set(id,{flag:back,out:[direct(ops[2]),direct(ops[3])],back:[direct(ops[6])]});
}
// BP_PWR2 passes underneath the bend of BP_PWR1 at the right wall.
// Only its loose backplane end needs to swing clear. The board end stays put.
const upperFeedPort='wire-39/pull',lowerFeedId='wire-40';
function holdsLowerFeed(s){
 return !s.removed.has('wire-39')&&!s.flags[upperFeedPort];
}
// When returning the whole harness, do not close the path of a lead
// still on the mat. A deliberate choice of the upper plug stays independent.
function reserveFeedPath(s,id){
 return id==='wire-39'&&s.step===null&&!s.cableEnd&&!s.busy&&onMat(s,lowerFeedId);
}
function bpServiceBlock(s,id,phase){
 if(currentOp(s)?.inspection)return;
 if(reserveFeedPath(s,id)&&currentOp(s)?.key===id+'/b'&&!currentOp(s).remove&&
    !s.removed.has(frontFrameId)&&!frontFrameLoose(s))
  return '先放回下层 40 号线束，再接回 39 号线的背板端。主板端保持连接。';
 const over=['wire-19',withRaid?'wire-20':'wire-41','wire-45'];
 if(bpFeeds.some(h=>h.id===id)&&phase>=4&&phase<=5){
  const w=over.find(k=>!s.removed.has(k));
  if(w)return '先移开横跨背板供电线的 '+w.slice(5)+' 号线，再托起或放回整根线束。';
  if(id===lowerFeedId&&holdsLowerFeed(s))return '先拔下 39 号供电线的背板端，托住上层线束，给 40 号让出通道。主板端可以保留。';
 }
 if(over.includes(id)&&s.removed.has(id)){
  const h=bpFeeds.find(h=>s.removed.has(h.id));
  if(h)return '先将 '+h.id.slice(5)+' 号背板供电线沿原路径放回，再装上方的线束。';
 }
}
const bpFoldStart=.072,bpFoldEnd=.145;
function bpMovingEnds(g,h,lanes,label){
 const id=h.id,stroke=6.4,half=295.29,lower=h.from==='BP_PWR2';
 const span=2*(half-4.44),tagDesk=new I(lower?-87:-189,1.125,0);
 const retreat=z=>lower?Ze(z,-43,193):Ze(z,31,197);
 // Both mating shoulders use local +Z toward the outgoing wires, +Y toward the latch.
 function plug(second){
  const key=id+(second?'/b':'/a'),lever=id+(second?'/clipB':'/clipA'),axis=id+(second?'/pull':'/lift');
  const home=new I(...(second?h.points.at(-1):h.points[0]));
  const carrier=Xe(g);carrier.userData.joint=true;
  const head=joint(carrier,axis,...home.toArray(),(n,t)=>{
   if(second)n.position.z-=stroke*t;else n.position.y+=stroke*t;
   joints.get(lever)?.apply();
  });
  head.userData.control=key;
  const face=second?Xe(head):harnessFrame(head,true);
  if(second)face.rotation.set(0,Math.PI,-Math.PI/2);
  const arm=joint(face,lever,0,4.79,.92,(n,t)=>{
   const d=second?home.z-head.position.z:head.position.y-home.y;
   // The tooth stays raised until past the shoulder. On return the socket ramp
   // lifts it during the last few millimetres and it snaps back behind the stop.
   n.rotation.x=Math.max(.214*t,.214*Ze(d,0,.085)*(1-Ze(d,2.3,3.55)));
  },[0,1.015,3.22]);
  const rocker=Xe(arm,0,-4.79,-.92);rocker.userData.terminal=lever;
  bpPlug(face,rocker);
  target(head,key,-3.09,second?4.19:2.36,second?-2.36:-4.19);
  carrier.rotation.set(0,second?-Math.PI/2:Math.PI/2,0);
  const turn=carrier.quaternion.clone().multiply(face.quaternion.clone().invert());
  carrier.quaternion.identity();
  const tip=wireTipFrame(carrier,turn),rest=new I(second?half:-half,3.11,0);
  return {head,home,align(t){tip.align(t,head.position,rest)}};
 }
 const a=plug(false),b=plug(true),base=label.position.clone();
 label.userData.joint=true;label.userData.control=id+'/carry';
 target(label,id+'/carry',-1.124,0,0);
 // A station is the distance along the centre of the ribbon. Inside and
 // outside jackets turn at different radii. Using each jacket's own arc
 // fraction would put the two rows of crimps on top of one another.
 const spine=lanes[0].map((_,i)=>lanes.reduce((u,l)=>u.add(l[i]),new I()).multiplyScalar(1/lanes.length));
 const station=[0];
 for(let i=1;i<spine.length;i++)station.push(station[i-1]+spine[i-1].distanceTo(spine[i]));
 for(let i=1,total=station.at(-1);i<station.length;i++)station[i]/=total;
 const sections=[];
 const wires=lanes.map((path,j)=>{
  const rings=jacketRings(path,.024),samples=[rings[0]],arc=[0];
  let prev=0;
  for(let k=1;k<rings.length;k++){
   const a=rings[k-1],b=rings[k],n=Math.ceil(a.distanceTo(b)/4.5);
   const next=path.indexOf(b,prev+1);
   for(let t=1;t<=n;t++){
    samples.push(a.clone().lerp(b,t/n));
    arc.push(fs(station[prev],station[next],t/n));
   }
   prev=next;
  }
  const last=samples.length-1;
  const length=[0];
  for(let k=1;k<=last;k++)length[k]=length[k-1]+samples[k].distanceTo(samples[k-1]);
  const d=j<4?-1:1;
  const laid=samples.map((_,k)=>{
   const t=arc[k],s=Math.min(t,1-t)*span;
   const row=Ze(s,23,45),merge=Ze(s,42,58);
   return new I((2*t-1)*(half-4.44),1.125+(3.11+d*1.5-1.125)*(1-merge),
    -((j%4-1.5)*(3-.98*row)+d*4.04*row));
  });
  function jacket(points){
   const curve=new Qa(points);curve.getPointAt=curve.getPoint;curve.getTangentAt=curve.getTangent;
   return new Zr(curve,last,.89,7,false);
  }
  const geo=jacket(samples),mesh=sl(g,geo,kt(j<4?0x23262b:0xeabb34,.075,.48),0,0,0);
  mesh.userData.joint=true;mesh.userData.control=id+'/carry';
  const {position:pos,normal}=geo.attributes,installed=pos.array.slice(),normals=normal.array.slice();
  let mat;
  const line=samples.map(p=>p.clone());
  sections.push({line,arc,laid,samples,mesh});
  mesh.userData.bpStation=arc;
  // BP_PWR2 passes beneath 19. Let the first elbow turn inward and
  // toward the rear as the latch lifts, keeping the flat run in its slot.
  const source=lower?length.map(d=>1-Ze(d,3,42)):samples.map(p=>1-Ze(p.z,-74,-17));
  const elbow=lower&&length.map(d=>Ze(d,3,19)*(1-Ze(d,19,48)));
  const dest=samples.map(p=>!lower?Ze(p.z,200,211)*Ze(p.x,77,116):Ze(p.z,193,211));
  // During a bracket swap the two transverse U bends open towards
  // the vacant fan bay. Keep the layers apart as the lower one passes
  // the edge of the motherboard and its right-hand locating stud.
  const slackRun=samples.map(p=>retreat(p.z));
  const rise=samples.map(p=>10.6*Ze(p.z,lower?102:27,lower?150:98)*Ze(p.x,160,205));
  const fold=samples.map(p=>p.z<188?0:p.z<(lower?205:210)?
    1-Ze(p.x,lower?-8:54,160):
    1-Ze(p.x,lower?-14:53,lower?-9:59));
  // Measure the length freed along the side of this conductor. Moving
  // its hairpin by half that amount pays it into the two straight legs.
  function takeUp(aside,raised){
   let excess=0;
   for(let k=1;k<=last;k++){
    if(slackRun[k]===slackRun[k-1]&&rise[k]===rise[k-1])continue;
    const from=samples[k-1],to=samples[k],dx=to.x-from.x,
      dy=to.y-from.y+raised*(rise[k]-rise[k-1]),
      dz=to.z-from.z-aside*(slackRun[k]-slackRun[k-1]);
    excess+=length[k]-length[k-1]-Math.sqrt(dx*dx+dy*dy+dz*dz);
   }
   return excess*.5;
  }
  return (flat,lift,pull,aside,dynamic)=>{
   if(flat===1){
    mat??=jacket(laid).attributes;
    pos.array.set(mat.position.array);normal.array.set(mat.normal.array);
   }else{
    const raised=Ze(aside,0,58),loop=aside?takeUp(aside,raised):0;
    if(!dynamic){pos.array.set(installed);normal.array.set(normals)}
    for(let k=0;k<=last;k++){
     const turn=elbow?lift*elbow[k]:0;
     const x=-fold[k]*loop-.45*turn,y=source[k]*lift+rise[k]*raised,
       z=-dest[k]*pull-aside*slackRun[k]-.61*turn;
     if(dynamic){line[k].set(x,y,z).add(samples[k]);continue}
     for(let i=k*8;i<k*8+8;i++){
      if(x)pos.setX(i,pos.getX(i)+x);
      pos.setY(i,pos.getY(i)+y);
      pos.setZ(i,pos.getZ(i)+z);
     }
    }
   }
   if(dynamic)return;
   mesh.userData.pickRanges=null;pos.needsUpdate=normal.needsUpdate=true;
   geo.computeBoundingBox();geo.computeBoundingSphere();
  };
 });
 let unfold,flatBefore=0,lastA=0,lastB=0,aside=0,lastAside=0,lastBow=0;
 h.poseBP=(w,t,frame)=>{
  h.haulBP=t;
  // Clear the drive apron before lifting. A bracket under service can
  // already have moved the disconnected backplane end farther back.
  const pull=Ze(joints.get(id+'/pull').pose??0,0,1);
  const clear=Ze(t,Ze(bpFoldStart,0,1),Ze(bpFoldEnd,0,1));
  aside=fs(74*Ze(frame,0,.18),43,clear)*pull;
  b.head.position.z=b.home.z-stroke*pull-aside;
  w.y+=183*Ze(t,Ze(bpFoldEnd,0,1),1);
 };
 const mark=label.quaternion.clone(),rest=mark.clone();
 label.rotation.set(-Math.PI/2,Math.PI/2,0);rest.copy(label.quaternion);label.quaternion.copy(mark);
 h.parkBP=flat=>{
  const lift=a.head.position.y-a.home.y,pull=b.home.z-b.head.position.z-aside;
  const travel=bpFeeds[1].haulBP??0;
  const bow=!lower&&!flat&&!h.haulBP&&pull>stroke-.01?1.38*Ze(travel,0,.049)*(1-Ze(travel,.36,.66)):0;
  if(bow===lastBow&&flat===flatBefore&&lift===lastA&&pull===lastB&&aside===lastAside)return;
  const moving=flat>0&&flat<1;
  for(const wire of wires)wire(flat,lift,pull,aside,moving||bow);
  label.position.copy(base);label.position.z-=aside*retreat(base.z);
  if(moving){
   unfold??=bpUnfold(sections,label,tagDesk,span);
   unfold(flat,a.head,b.head);
  }else{
   a.align(flat);b.align(flat);
   label.quaternion.copy(flat?rest:mark);
   if(flat)label.position.copy(tagDesk);
   if(bow)holdFeedBend(sections,b.head,bow);
  }
  flatBefore=flat;lastA=lift;lastB=pull;lastAside=aside;lastBow=bow;
 };
}

// While 40 travels, bend the released end of 39 over a 38 mm length
// just past its label. The motherboard crimp and the band stay fixed.
function holdFeedBend(sections,head,angle){
 const radius=38/angle;
 const curve=v=>{
  const z=v.z-31;if(z<=0)return v;
  const theta=Math.min(z,38)/radius,c=Math.cos(theta),s=Math.sin(theta);
  const d=Math.max(0,z-38),y=v.y-37;
  return v.set(v.x,37+(1-c)*radius+s*d+c*y,31+s*radius+c*d-s*y);
 };
 for(const {mesh,line} of sections){
  line.forEach(curve);
  writeStrand(mesh,line,.89,7);
 }
 const g=head.parent;
 g.rotation.x=-angle;
 g.position.copy(curve(head.position.clone())).sub(head.position.clone().applyQuaternion(g.quaternion));
}

// The eight conductors share a ribbon. Rotate successive spans into the
// table frame, then carry all eight jackets, both plugs and the band on it.
// Blending XYZ positions would flatten the two return bends through zero.
function bpUnfold(strands,label,tagDesk,span){
 // Sample at about 3.5 mm per span, including the rigid crimp axes.
 const N=164,half=Math.PI/2,angle=label.rotation.clone(),quat=()=>label.quaternion.clone();
 const orientation=(q,yaw,pitch,twist)=>q.setFromEuler(angle.set(-pitch,yaw,twist,'YXZ'));
 const mat=orientation(quat(),half,0,-half).invert();
 const u=new I(),v=new I(),delta=new I(),rotation=quat();
 const center=Array.from({length:N+1},(_,k)=>{
  const t=k/N,initial=new I(),desk=new I();
  const samples=strands.map(({arc,laid,samples,line})=>{
   const i=Math.max(1,arc.findIndex(d=>d>=t)),a=i-1,f=(t-arc[a])/(arc[i]-arc[a]);
   initial.add(u.lerpVectors(samples[a],samples[i],f));
   desk.add(u.lerpVectors(laid[a],laid[i],f));
   return {line,a,i,f};
  });
  return {samples,initial:initial.multiplyScalar(.125),desk:desk.multiplyScalar(.125),p:new I(),out:new I(),q:quat(),r:quat()};
 });
 for(const [i,row] of center.entries()){
  const t=delta.subVectors(center[Math.min(N,i+1)].initial,center[Math.max(i-1,0)].initial);
  row.yaw=Math.atan2(t.x,t.z)*Ze(i,1,6);
  row.pitch=Math.atan2(t.y,Math.hypot(t.x,t.z));
  if(i===0){row.pitch=half;row.yaw=0}
  if(i===N){row.pitch=0;row.yaw=0}
  row.bind=orientation(quat(),row.yaw,row.pitch,0).invert();
 }
 const marker=.5+tagDesk.x/span;
 return (flat,a,b)=>{
  for(const row of center){
   row.p.set(0,0,0);
   for(const {line,a,i,f} of row.samples)row.p.add(u.lerpVectors(line[a],line[i],f));
   row.p.multiplyScalar(.125);
   orientation(rotation,fs(row.yaw,half,flat),row.pitch*(1-flat),-half*flat);
   row.q.multiplyQuaternions(rotation,row.bind);
   row.r.multiplyQuaternions(rotation,mat);
  }
  const first=center[0],last=center[N];
  first.out.set(0,0,0);
  for(let k=1;k<=N;k++){
   const p=center[k-1],q=center[k];
   const a=u.subVectors(q.p,p.p),b=v.subVectors(q.desk,p.desk);
   const span=fs(a.length(),b.length(),flat);
   a.applyQuaternion(rotation.copy(p.q).slerp(q.q,.5));
   b.applyQuaternion(rotation.copy(p.r).slerp(q.r,.5));
   q.out.copy(p.out).add(a.lerp(b,flat).setLength(span));
  }
  delta.lerpVectors(first.p,first.desk,flat).add(u.lerpVectors(last.p,last.desk,flat)).sub(last.out).multiplyScalar(.5);
  for(const row of center)row.out.add(delta);
  function place(point,goal,t){
   const k=Math.min(Math.floor(t*N),N-1),p=center[k],q=center[k+1],f=t*N-k;
   u.lerpVectors(p.p,q.p,f).sub(point).negate().applyQuaternion(rotation.copy(p.q).slerp(q.q,f));
   v.lerpVectors(p.desk,q.desk,f).sub(goal).negate().applyQuaternion(rotation.copy(p.r).slerp(q.r,f));
   point.lerpVectors(p.out,q.out,f).add(u.lerp(v,flat));
  }
  for(const {line,laid,arc,mesh} of strands){
   for(let k=0;k<line.length;k++)place(line[k],laid[k],arc[k]);
   writeStrand(mesh,line,.89,7);
  }
  for(const head of [a,b]){
   const start=head===a,row=start?first:last,tube=head.parent;
   tube.quaternion.copy(row.q);
   u.copy(head.position);if(start)u.y+=4.44;else u.z-=4.44;
   tube.position.copy(row.out).sub(u.applyQuaternion(row.q));
  }
  place(label.position,tagDesk,marker);
  label.quaternion.copy(center[Math.round(marker*N)].q);
 };
}
