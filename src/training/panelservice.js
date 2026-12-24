// IDC caps retain the ribbon. The keyed shroud at JP1 has no release lever.
const panelLead=harness.find(h=>h.type==='control');
{
 const id=panelLead.id,a=id+'/a',b=id+'/b',hold=id+'/carry',up=id+'/lift',back=id+'/pull';
 define(id,[
  act('42 · 拔下主板 JF1 插头','记住红边与板上 1 脚的对应方向。捏住黑色插壳两端，沿排针垂直提起。不要拉排线或撬开压盖。',a,{[up]:1}),
  act('42 · 拔下 TB826 的 JP1 插头','扶稳转接板，握住双排插壳，沿导向槽向机尾平直退出。旁边的 JP2 软排线留在原位。',b,{[back]:1}),
  act('42 · 取出前面板排线','确认两端都已离座。托起黑色编织套，沿侧壁理出排线，平放到 42 号位。画面分段展示理线和移出后的状态。',hold,{},1)
 ],[
  act('42 · 放回前面板排线','核对 CBL-0071L 和原走向。理顺两端灰色排线，沿侧壁放回，避免压在风扇架或托架下面。',hold,{},-1),
  act('42 · 接回 TB826 的 JP1 插头','对照红边和 1 脚标记，把插头定位筋对准槽口。向机头平推至贴合，确认压盖平齐。',b,{[back]:0}),
  act('42 · 接回主板 JF1 插头','将红边对准 JF1 的 1 脚，两排孔对正后压到底。插头覆盖 1–16 位，17、18 位无针，19、20 针留在插头外。',a,{[up]:0})
 ]);
}
function panelEnds(g,h){
 const id=h.id,hold=id+'/carry',span=[-372.155,371.28],stops=[-318,329];
 const ends=[0,1].map(side=>{
  const key=id+(side?'/b':'/a'),home=new I(...h.points.at(side?-1:0));
  if(!side)home.y-=3.3;
  const carrier=Xe(g),tail=Xe(g);
  carrier.userData.joint=tail.userData.joint=true;tail.userData.control=hold;
  const head=joint(carrier,id+(side?'/pull':'/lift'),...home.toArray(),(n,t)=>{
   if(side)n.position.z-=7.5*t;else n.position.y+=7.5*t;
  });
  head.userData.control=key;
  const plug=Xe(head);
  if(side)plug.rotation.set(0,Math.PI,Math.PI/2);
  else plug.rotation.set(-Math.PI/2,0,-Math.PI/2);
  panelTail(plug,side?1:-1);
  target(head,key,...(side?[-1.6,0,-6.345]:[-2.77,-.3,-2.76]));
  carrier.rotation.set(-Math.PI/2,0,Math.PI/2);
  const turn=carrier.quaternion.clone().multiply(plug.quaternion.clone().invert());
  carrier.quaternion.identity();
  const tip=wireTipFrame(carrier,turn),rest=new I(span[side],3.2,0),shift=new I();
  return {tail,head,home,tip,shift,place(t,offset){
   const rise=side?0:offset;
   tip.align(t,head.position,rest,rise);
   shift.copy(head.position).sub(home);shift.y+=rise;
   tail.position.copy(shift).multiplyScalar(1-t);
  }};
 });
 const swap=[];
 function piece(parent,geo,material,laid){
  const mesh=sl(parent,geo,material,0,0,0);mesh.userData.joint=true;mesh.userData.control=hold;
  const end=ends.find(v=>v.tail===parent),point=new I(),tmp=new I();
  let flatGeo,moving;
  swap.push(t=>{
   if(t)flatGeo??=laid();
   if(t>0&&t<1){
    mesh.geometry=moving??=geo.clone();
    const pos=moving.attributes.position,src=geo.attributes.position,dst=flatGeo.attributes.position;
    for(let j=0;j<pos.count;j++){
     point.fromBufferAttribute(src,j);
     if(end){
      const d=point.distanceTo(end.home);
      if(d<19){
       point.add(end.shift);end.tip.follow(point,1-Ze(d,11,19));point.sub(end.shift);
      }
     }
     point.lerp(tmp.fromBufferAttribute(dst,j),t);
     pos.setXYZ(j,point.x,point.y,point.z);
    }
    finishWireShape(mesh);
   }else mesh.geometry=t?flatGeo:geo;
   mesh.userData.pickRanges=null;
  });
  return mesh;
 }
 function flatRibbon(side,j,n){
  const x=span[side],d=side?-1:1,z=(7.5-j)*1.27,col=(1.5-j%4)*.98,row=((j>>2)-1.5)*.98;
  return Array.from({length:n},(_,k)=>{
   const t=Math.min(k/(n-2),1),roll=Ze(t,.04,.50),fold=Ze(t,.22,1);
   return [x+d*2.78+(stops[side]-x-d*2.78)*t+(k===n-1?d*.65:0),
    6.75-4.12*Ze(t,.04,.97)+row*roll,z+(col-z)*fold];
  });
 }
 function sleeve(geo,mat,length){
  const mesh=piece(g,geo,mat,()=>new Zr(new Qa(stops.map(x=>new I(x,2.63,0))),72,2.63,16,false));
  const p=geo.attributes.position,base=p.array.slice(),v=new I(),w=new I();
  // The ends of the braid follow their own IDC tails. Leave a short straight
  // section at each collar and blend both strokes over the remaining run.
  const first=h.points[1][2]+4,last=h.points.at(-2)[2]-4;
  const weight=Array.from({length:p.count},(_,i)=>Ze(p.getZ(i),first,last));
  // Aim through the middle ring so the ray hits the braid away from a seam.
  const {radialSegments,tubularSegments}=geo.parameters;
  const mid=(radialSegments+1)*Math.floor(tubularSegments/2);
  const grip=()=>v.fromBufferAttribute(p,mid).lerp(w.fromBufferAttribute(p,mid+radialSegments/2),.5);
  target(mesh,hold,...grip().toArray());
  let detached=false,parked=0,prevA=0,prevB=0,prevGather=0,gather=0;
  h.posePanel=(w,t)=>{
   // The fixed shelf closes the direct vertical path. Take up slack at the
   // exposed end, then cut to the detached view after the channel is clear.
   gather=3*t;detached=t===1;
   if(t===1)w.y+=183;
  };
  h.parkPanel=flat=>{
   const a=ends[0].head.position.y-ends[0].home.y,b=ends[1].head.position.z-ends[1].home.z;
   const slack=detached&&!flat?0:gather;
   if(parked===flat&&a===prevA&&b===prevB&&prevGather===slack)return;
   for(const end of ends)end.place(flat,slack);
   if(flat!==1){
    for(let i=0;i<p.count;i++){
     p.setY(i,base[i*3+1]+(a+slack)*(1-weight[i]));
     p.setZ(i,base[i*3+2]+b*weight[i]);
    }
    p.needsUpdate=true;mesh.userData.pickRanges=null;
    if(!flat){geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere()}
    targets.get(hold).point.copy(grip());
   }else targets.get(hold).point.set(0,5.26,0);
   if(parked!==flat||flat&&flat<1){
    for(const apply of swap)apply(flat);
    mat.map.repeat.x=fs(length,stops[1]-stops[0],flat)/4;
   }
   parked=flat;prevA=a;prevB=b;prevGather=slack;
  };
 }
 return {ends,piece,flatRibbon,sleeve};
}
