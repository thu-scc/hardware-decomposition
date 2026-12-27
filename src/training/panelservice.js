// IDC caps retain the ribbon. The keyed shroud at JP1 has no release lever.
const panelLead=harness.find(h=>h.type==='control');
{
 const id=panelLead.id,a=id+'/a',b=id+'/b',hold=id+'/carry',up=id+'/lift',back=id+'/pull';
 define(id,[
  act('42 · 拔下主板 JF1 插头','记住红边与板上 1 脚的对应方向。捏住黑色插壳两端，沿排针垂直提起。不要拉排线或撬开压盖。',a,{[up]:1}),
  act('42 · 拔下 TB826 的 JP1 插头','扶稳转接板，握住双排插壳，沿导向槽向机尾平直退出。旁边的 JP2 软排线留在原位。',b,{[back]:1}),
  act('42 · 取出前面板排线','确认两端都已离座。托起黑色编织套，沿侧壁理出排线，平放到 42 号位。拿稳两个插头，顺着折弯逐段展开，不要拽拉排线。',hold,{},1)
 ],[
  act('42 · 放回前面板排线','核对 CBL-0071L 和原走向。理顺两端灰色排线，沿侧壁放回，避免压在风扇架或托架下面。',hold,{},-1),
  act('42 · 接回 TB826 的 JP1 插头','对照红边和 1 脚标记，把插头定位筋对准槽口。向机头平推至贴合，确认压盖平齐。',b,{[back]:0}),
  act('42 · 接回主板 JF1 插头','将红边对准 JF1 的 1 脚，两排孔对正后压到底。插头覆盖 1–16 位，17、18 位无针，19、20 针留在插头外。',a,{[up]:0})
 ]);
}
function panelEnds(g,h){
 h.panelRoot=g;
 const id=h.id,hold=id+'/carry',span=[-369.94,368.43],stops=[-318,329];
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
  const axis=new I(1,0,0),point=new I();
  const tip=wireTipFrame(carrier,turn),rest=new I(span[side],3.2,0),shift=new I();
  return {carrier,tail,head,home,tip,shift,turn,shiftEnd(d){
   carrier.position.add(d);tail.position.add(d);
  },place(t,gather){
   // Once JF1 lies flat, its former side is under the ribbon.
   // Move the pick point onto the exposed cap, not the first conductor.
   if(!side)targets.get(key).point.set(fs(-2.77,0,t),fs(-.3,6.345,t),fs(-2.76,-2,t));
   shift.copy(head.position).sub(home);
   if(gather){
    // Turn JP1 into the empty bay first. Pass JF1 below the two
    // MCIO leads, then roll its keyed housing up past the fan header.
    const r=side?Ze(gather,0,.49):Ze(gather,.13,1);
    carrier.quaternion.setFromAxisAngle(axis,side?1.41*Ze(r,.095,.68):-1.27*Ze(r,.54,1));
    tail.quaternion.copy(carrier.quaternion);
    const to=side?point.set(11*Ze(r,.04,.38),7.1*Ze(r,0,.118)+14*Ze(r,.55,.94),-4*r):
     point.set(4.6*Ze(gather,0,.14)-2.8*Ze(r,.22,.39),19.5*Ze(r,.20,.45),80*Ze(r,.067,.87));
    to.add(head.position);
    carrier.position.copy(head.position).applyQuaternion(carrier.quaternion).negate().add(to);
    tail.position.copy(home).applyQuaternion(tail.quaternion).negate().add(to);
   }else{
    tip.align(t,head.position,rest);
    tail.quaternion.identity();
    tail.position.copy(shift).multiplyScalar(1-t);
   }
  }};
 });
 // The 16 cores are bonded across the free ribbon. Follow the mean
 // path of its cross sections. Straight interpolation of the two poses
 // used to shorten this part by a third halfway through the turn.
 function blend(point,end,to,t){
  const d=point.distanceTo(end.home);
  if(d<19){
   point.add(end.shift);end.tip.follow(point,1-Ze(d,11,19));point.sub(end.shift);
  }
  return point.lerp(to,t);
 }
 function guide(side,from,to){
  const end=ends[side],n=from[0].length;
  const center=rows=>rows[0].map((_,k)=>{
   const v=new I();
   for(const row of rows)v.add(new I(...row[k]));
   return v.multiplyScalar(1/rows.length);
  });
  const length=pts=>pts.reduce((sum,v,i)=>sum+(i?v.distanceTo(pts[i-1]):0),0);
  const start=center(from),finish=center(to),a=length(start),b=length(finish);
  const path=start.map(()=>new I()),origin=new I(),delta=new I();
  // The ribbon turns with its IDC entry, but both packed ends enter
  // the same sleeve (+Z in the chassis, +X when laid out).
  const packed=side?end.turn:end.turn.clone().setFromAxisAngle(new I(0,1,0),Math.PI/2);
  const rotations=path.map((_,i)=>end.turn.clone().slerp(packed,Ze(i,n-18,n-5)));
  const unturn=rotations.map(q=>q.clone().invert()),pose=rotations.map(q=>q.clone());
  end.ribbon={start,finish,path,pose,unturn};
  end.dressRibbon=t=>{
   for(let i=0;i<n;i++)pose[i].identity().slerp(rotations[i],t);
   for(let i=0;i<n;i++)blend(path[i].copy(start[i]),end,finish[i],t);
   const scale=fs(a,b,t)/length(path);
   origin.copy(path[n-2]);
   delta.copy(path[0]);
   for(const v of path)v.sub(origin).multiplyScalar(scale).add(origin);
   end.carrier.position.add(path[0]).sub(delta);
  };
 }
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
    // Tube vertices run around a core. The connecting web runs
    // lengthwise along each core, with the same section coordinates.
    const {start,finish,path,pose,unturn}=end.ribbon,ring=geo.parameters?geo.parameters.radialSegments+1:0;
    for(let j=0;j<pos.count;j++){
     const k=ring?Math.floor(j/ring):j%path.length;
     // Interpolate the packed section in the connector's own frame.
     // Its two edges then turn together instead of crossing in mid-air.
     point.fromBufferAttribute(src,j).sub(start[k]);
     tmp.fromBufferAttribute(dst,j).sub(finish[k]).applyQuaternion(unturn[k]);
     point.lerp(tmp,t).applyQuaternion(pose[k]).add(path[k]);
     pos.setXYZ(j,point.x,point.y,point.z);
    }
    finishWireShape(mesh);
   }else mesh.geometry=t?flatGeo:geo;
   mesh.userData.pickRanges=null;
  });
  return mesh;
 }
 function flatRibbon(side,j,n){
  const x=span[side],d=side?-1:1,z=(7.5-j)*1.27,col=(1.5-j%4)*(side?.98:j&4?-.95:.95),row=((j>>2)-1.5)*.98*(side?1:-1);
  return Array.from({length:n},(_,k)=>{
   const t=Math.min(k/(n-2),1),roll=Ze(t,.04,.50),fold=Ze(t,.22,1);
   return [x+d*2.78+(stops[side]-x-d*2.78)*t+(k===n-1?d*.65:0),
    6.75-4.12*Ze(t,.04,.97)+row*roll,z+(col-z)*fold];
  });
 }
 function sleeve(curve,mat){
  const N=192,radius=2.63;
  const mesh=sl(g,new Zr(curve,N,radius,16,false),mat,0,0,0);
  mesh.userData.joint=true;mesh.userData.control=hold;
  const line=curve.getSpacedPoints(N),base=line.map(p=>p.clone());
  const [a,b]=stops.map(x=>new I(x,radius,0)),da=new I(),db=new I();
  // Take up a plug's short travel at the nearest bight, never by
  // sliding the other plug or increasing the pitch of the braid.
  const weights=base.map((p,i)=>[
   1-Ze(i,2,19),Ze(i,N-11,N-2),1-Ze(p.z,-28,10)
  ]);
  const armA=new I(),armB=new I();
  function dress(lift,pull,fold,reach){
   let len=0;
   for(let i=0;i<=N;i++){
    const [u,v,w]=weights[i],p=line[i].copy(base[i]);
    p.y+=lift*u;p.z+=pull*v+fold*w;
    if(reach){
     let x,y,z;
     if(i<=25){
      const t=i/25;
      x=armA.x+(base[25].x-armA.x)*Ze(t,.14,.87);
      y=armA.y+(114-armA.y)*Math.sin(t*Math.PI/2);
      z=armA.z+(base[25].z-armA.z)*t*t;
     }else if(i>=165){
      const t=(N-i)/27;
      x=armB.x+(base[165].x-armB.x)*Ze(t,.1,.94);
      y=armB.y+(142-armB.y)*t;
      z=armB.z+(base[165].z-armB.z)*Ze(t,.16,.98);
     }else{
      x=p.x;y=p.y+31;z=p.z;
     }
     const first=i<=25,last=i>=165;
     const amount=first?Ze(reach,.32,.555):last?Ze(reach,.02,.21):reach;
     p.x+=(x-p.x)*amount;p.y+=(y-p.y)*amount;p.z+=(z-p.z)*amount;
     if(first){
      p.addScaledVector(da,(1-amount)*(1-Ze(i,0,14)));
      p.z+=Ze(reach,.14,.42)*(1-Ze(reach,.45,.67))*9*Ze(i,0,9)*(1-Ze(i,11,24));
      p.y+=31*(reach-amount)*Ze(i,8,25);
     }
     if(last){
      p.addScaledVector(db,(1-amount)*Ze(i,176,192));
      p.z+=Ze(reach,.036,.21)*(1-Ze(reach,.3,.59))*14*Ze(i,165,176)*(1-Ze(i,187.7,192));
      p.y+=31*(reach-amount)*(1-Ze(i,165,184));
     }
    }
    if(i)len+=p.distanceTo(line[i-1]);
   }
   return len;
  }
  // The upper pass stays exposed even in a straight overhead view.
  const handle=base.findIndex(p=>p.y>=145.9&&p.z>=10);
  target(mesh,hold,...line[handle].toArray());
  let prevA,prevB,prevReach,parked,gather=0;
  h.posePanel=(w,t)=>{
   gather=Ze(t,0,.21)*(1-Ze(t,.405,.54));
   // The rack close-up uses the same lift window as the full transfer.
   // Gather both IDC tails before clearing the fixed front apron.
   w.y+=183*Ze(t,.21,.51);
  };
  h.parkPanel=flat=>{
   const rise=flat===0?gather:0;
   const lift=ends[0].head.position.y-ends[0].home.y;
   const pull=ends[1].head.position.z-ends[1].home.z;
   if(parked===flat&&lift===prevA&&pull===prevB&&rise===prevReach)return;
   for(const end of ends){
    end.place(flat,rise);
    if(flat>0&&flat<1)end.dressRibbon(flat);
   }
   if(rise){
    const fullPoint=(v,end,p)=>{
     v.copy(p).applyQuaternion(end.tail.quaternion).add(end.tail.position);
    };
    fullPoint(armA,ends[0],base[0]);fullPoint(armB,ends[1],base[N]);
    da.copy(armA).sub(base[0]);da.y-=lift;
    db.copy(armB).sub(base[N]);db.z-=pull;
   }
   // Moving the two aft bends by 1 mm takes up 4 mm of slack.
   const gap=dress(lift,pull,0,rise)-(b.x-a.x);
   dress(lift,pull,gap/4,rise);
   if(flat){
    unfoldSleeve(line,flat,a,b,da,db);
    ends[0].shiftEnd(da);ends[1].shiftEnd(db);
   }
   writeStrand(mesh,line,radius,16);
   targets.get(hold).point.copy(line[handle]);
   if(parked!==flat||flat&&flat<1)for(const apply of swap)apply(flat);
   parked=flat;prevA=lift;prevB=pull;prevReach=rise;
  };
 }
 return {ends,piece,flatRibbon,sleeve,guide};
}
