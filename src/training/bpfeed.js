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
  act(n+'移出背板供电线','两端都已脱开。托住线身，沿右侧理出风扇架下的余线，按原线号平放。画面分段展示理线和移出后的位置。',hold,{},1)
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
function bpServiceBlock(s,id,phase){
 if(currentOp(s)?.inspection)return;
 const over=['wire-19',...(withRaid?['wire-20']:['wire-41','wire-45'])];
 if(bpFeeds.some(h=>h.id===id)&&phase>=4&&phase<=5){
  const w=over.find(k=>!s.removed.has(k));
  if(w)return '先移开横跨背板供电线的 '+w.slice(5)+' 号线，再托起或放回整根线束。';
 }
 if(over.includes(id)&&s.removed.has(id)){
  const h=bpFeeds.find(h=>s.removed.has(h.id));
  if(h)return '先将 '+h.id.slice(5)+' 号背板供电线沿原路径放回，再装上方的线束。';
 }
}
function bpMovingEnds(g,h,lanes,label){
 const id=h.id,stroke=6.4,half=295.29,lower=h.from==='BP_PWR2';
 // On the lower run, the exposed portion behind the label rises first.
 // Leave the front return under the fixed fan shelf until the off-case view.
 const slack=z=>lower?1-Ze(z,-48,59):1-Ze(z,28,134);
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
  return {head,home,tip,align(t,carry){tip.align(t,head.position,rest,second?0:carry)}};
 }
 const a=plug(false),b=plug(true),base=label.position.clone();
 label.userData.joint=true;label.userData.control=id+'/carry';
 target(label,id+'/carry',-1.124,0,0);
 // Keep one mesh per jacket and one wrap. Both poses share the same pickable
 // geometry. Store the original section centres so repeated cycles cannot drift.
 const wires=lanes.map((path,j)=>{
  const rings=jacketRings(path,.024),samples=[rings[0]];
  for(let k=1;k<rings.length;k++){
   const a=rings[k-1],b=rings[k],n=Math.ceil(a.distanceTo(b)/4.5);
   for(let t=1;t<=n;t++)samples.push(a.clone().lerp(b,t/n));
  }
  const last=samples.length-1;
  const length=[0];
  for(let k=1;k<=last;k++)length[k]=length[k-1]+samples[k].distanceTo(samples[k-1]);
  const L=length[last],d=j<4?-1:1;
  const laid=samples.map((_,k)=>{
   const t=length[k]/L,s=Math.min(t,1-t)*581.7;
   const row=Ze(s,12,42),merge=Ze(s,36,56);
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
  const point=new I(),tmp=new I();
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
  return (flat,lift,pull,carry,aside)=>{
   if(flat===1){
    mat??=jacket(laid).attributes;
    pos.array.set(mat.position.array);normal.array.set(mat.normal.array);
   }else{
    if(flat)mat??=jacket(laid).attributes;
    const raised=Ze(aside,0,58),loop=aside?takeUp(aside,raised):0;
    pos.array.set(installed);normal.array.set(normals);
    for(let k=0;k<=last;k++){
     const turn=elbow?lift*elbow[k]:0;
     const x=-fold[k]*loop-.45*turn,y=source[k]*lift+slack(samples[k].z)*carry+rise[k]*raised,
       z=-dest[k]*pull-aside*slackRun[k]-.61*turn;
     for(let i=k*8;i<k*8+8;i++){
      if(x)pos.setX(i,pos.getX(i)+x);
      pos.setY(i,pos.getY(i)+y);
      pos.setZ(i,pos.getZ(i)+z);
      if(flat){
       point.fromBufferAttribute(pos,i);
       const d=length[k];
       if(d<32)a.tip.follow(point,1-Ze(d,3,32));
       if(L-d<32)b.tip.follow(point,1-Ze(L-d,3,32));
       point.lerp(tmp.fromBufferAttribute(mat.position,i),flat);
       pos.setXYZ(i,point.x,point.y,point.z);
      }
     }
    }
   }
   if(flat&&flat<1)geo.computeVertexNormals();
   mesh.userData.pickRanges=null;pos.needsUpdate=normal.needsUpdate=true;
   geo.computeBoundingBox();geo.computeBoundingSphere();
  };
 });
 let detached=false,flatBefore=0,lastA=0,lastB=0,lastGather=0,gather=0,aside=0,lastAside=0;
 h.poseBP=(w,t,frame)=>{
  // A loose backplane head follows the empty fan bay away from the
  // withdrawing bracket. Keep the motherboard head seated throughout.
  const pull=Ze(joints.get(id+'/pull').pose??0,0,1);
  aside=74*Ze(frame,0,.18)*pull*(1-t);
  b.head.position.z=b.home.z-stroke*pull-aside;
  // The drive deck and fan shelf close off the vertical path. Show the
  // extraction grip, then switch to the detached presentation on completion.
  gather=18*t;detached=t===1;
  w.y+=t===1?183:(lower?1.5:7)*t;
 };
 const mark=label.quaternion.clone(),rest=mark.clone();
 label.rotation.set(-Math.PI/2,Math.PI/2,0);rest.copy(label.quaternion);label.quaternion.copy(mark);
 h.parkBP=flat=>{
  const lift=a.head.position.y-a.home.y,pull=b.home.z-b.head.position.z-aside;
  const carry=detached&&!flat?0:gather;
  if(flat===flatBefore&&lift===lastA&&pull===lastB&&carry===lastGather&&aside===lastAside)return;
  a.align(flat,carry);b.align(flat,carry);
  label.quaternion.copy(mark).slerp(rest,flat);
  label.position.set(fs(base.x,lower?-87:-189,flat),fs(base.y+carry*slack(base.z),1.125,flat),(base.z-aside*retreat(base.z))*(1-flat));
  for(const wire of wires)wire(flat,lift,pull,carry,aside);
  flatBefore=flat;lastA=lift;lastB=pull;lastGather=carry;lastAside=aside;
 };
}
