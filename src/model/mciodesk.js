// One loose U per long MCIO lead. Units are mm. Reuse the connector joints,
// numbered tabs, hit targets and original braid material in both poses.
function longMcioDesk(h,sleeve,length,N){
 const installed=sleeve.geometry,ends=[],seat=2.815,rise=1.01;
 const id=Number(h.id.slice(5)),R=43.5,offset=(id%2?1:-1)*(id<11?18:23);
 let laid,travel,parked=0;
 // Capture the actual terminal frame before Fo batches the connector meshes.
 // The carrier cancels the current extraction stroke only while on the mat.
 h.fitLongEnd=(root,source,mark)=>{
  const head=source?h.cpuHead:h.ioHead,carrier=head.parent;
  carrier.userData.joint=true;
  const key=root.quaternion.clone();
  for(let q=root.parent;q!==head;q=q.parent)key.premultiply(q.quaternion);
  carrier.rotation.y=Math.PI;
  const turn=carrier.quaternion.clone().multiply(key.invert());
  carrier.rotation.set(0,0,0);
  const home=new I(...h.points.at(source?0:-1)),exit=new I(...h.points.at(source?1:-2));
  ends[source?0:1]={head,home,mark,tip:wireTipFrame(carrier,turn),turn,flatTurn:turn.clone(),tail:exit.distanceTo(home)};
 };
 function rest(){
  // Each end has a straight lead-in through its crimp. The thinner sleeve
  // falls onto the mat over the next 30 mm. Vary the two runs independently.
  function path(run){
   const points=[],arm=(side,L)=>{
    const count=Math.ceil(L/3),inset=side<0?12:9;
    for(let i=0;i<=count;i++){
     const t=side<0?i/count:1-i/count,s=t*L;
     const x=R-inset*(1-Ze(t,.09,1))+(side<0?2:-3)*Math.sin(Math.PI*Ze(t,.1,.94))**2;
     points.push(new I(side*x,seat+(rise-seat)*Ze(s,3,33),L-s));
    }
   };
   arm(-1,run+offset);
   for(let j=1;j<64;j++){
    const a=Math.PI*j/64;
    points.push(new I(-R*Math.cos(a),rise,-R*Math.sin(a)));
   }
   arm(1,run-offset);
   return points;
  }
  let run=(length-Math.PI*R)/2,points,arc;
  // Compensate for lateral slack and the drop instead of stretching the braid.
  for(let n=0;n<4;n++){
   points=path(run);arc=[0];
   for(let j=1;j<points.length;j++)arc.push(arc.at(-1)+points[j].distanceTo(points[j-1]));
   run+=(length-arc.at(-1))/2;
  }
  const pos=[],uv=[],normal=[],ix=[],last=points.length-1;
  for(let j=0;j<=last;j++){
   const p=points[j],t=points[Math.min(j+1,last)].clone().sub(points[Math.max(0,j-1)]).normalize();
   const u=new I(-t.z,0,t.x).normalize(),v=u.clone().cross(t).normalize();
   for(let i=0;i<=N;i++){
    const a=2*Math.PI*i/N,c=Math.cos(a),s=Math.sin(a);
    pos.push(...p.clone().addScaledVector(u,3.76*c).addScaledVector(v,rise*s).toArray());
    normal.push(...u.clone().multiplyScalar(c/3.76).addScaledVector(v,s/rise).normalize().toArray());
    uv.push(i/N,arc[j]/12);
    const x=j*(N+1)+i;
    if(i&&j)ix.push(x-N-2,x-1,x,x-N-2,x,x-N-1);
   }
  }
  const geo=new Ye();
  geo.setAttribute('position',new Fe(new Float32Array(pos),3));
  geo.setAttribute('normal',new Fe(new Float32Array(normal),3));
  geo.setAttribute('uv',new Fe(new Float32Array(uv),2));geo.setIndex(ix);
  geo.computeBoundingBox();geo.computeBoundingSphere();
  for(const [i,end] of ends.entries()){
   end.rest=points[i?last:0].clone();end.rest.z+=end.tail;
  }
  return geo;
 }
 // The installed route and the U have different ring counts. Preserve
 // every bend in both by sampling the union of their arclength stations.
 function transition(){
  const stride=N+1,stations=geo=>{
   const a=geo.attributes.uv,out=[];
   for(let i=0;i<a.count;i+=stride)out.push(a.getY(i));
   return out.map(x=>x/out.at(-1));
  };
  const a=stations(installed),b=stations(laid);
  const knots=[...new Set([...a,...b])].sort((x,y)=>x-y);
  const geo=new Ye(),uv=[],ix=[],rings=[];
  let j=0,k=0;
  for(const [r,u] of knots.entries()){
   while(j+2<a.length&&a[j+1]<u)j++;
   while(k+2<b.length&&b[k+1]<u)k++;
   const d=Math.min(u,1-u)*length;
   rings.push({j:j*stride,k:k*stride,f:(u-a[j])/(a[j+1]-a[j]),g:(u-b[k])/(b[k+1]-b[k]),
    tip:ends[u<.5?0:1].tip,weight:1-Ze(d,3,34)});
   for(let i=0;i<=N;i++){
    const x=r*stride+i;
    uv.push(i/N,u*length/12);
    if(i&&r)ix.push(x-N-2,x-1,x,x-N-2,x,x-N-1);
   }
  }
  const pos=new Fe(new Float32Array(knots.length*stride*3),3);
  geo.setAttribute('position',pos);geo.setAttribute('uv',new Fe(new Float32Array(uv),2));geo.setIndex(ix);
  const src=installed.attributes.position,dst=laid.attributes.position,p=new I(),q=new I(),v=new I();
  // During the hand-off the S6 plugs are both free. A direct blend of
  // corresponding rings shortens the U and pinches the elliptical braid.
  // Restore the measured centreline length about its midpoint, carry both
  // shoulders with the end rings and leave the plug bodies at true scale.
  const centers=id===9||id===10?knots.map(()=>new I()):null;
  const middle=new I(),wide=new I(),thin=new I();
  const rim=Array.from({length:stride},(_,i)=>[3.76*Math.cos(i*2*Math.PI/N),rise*Math.sin(i*2*Math.PI/N)]);
  function fair(){
   let span=0;
   for(let i=0;i<centers.length;i++){
    const u=i*stride;
    centers[i].fromBufferAttribute(pos,u).add(v.fromBufferAttribute(pos,u+N/2)).multiplyScalar(.5);
    if(i)span+=centers[i].distanceTo(centers[i-1]);
   }
   const scale=length/span;
   middle.lerpVectors(centers[0],centers.at(-1),.5);
   for(let i=0;i<2;i++){
    const end=centers[i?centers.length-1:0];
    ends[i].head.parent.position.addScaledVector(v.subVectors(end,middle),scale-1);
   }
   let n=0;
   for(const center of centers){
    wide.fromBufferAttribute(pos,n).sub(center).normalize();
    thin.fromBufferAttribute(pos,n+N/4).sub(center);
    thin.addScaledVector(wide,-thin.dot(wide)).normalize();
    center.sub(middle).multiplyScalar(scale).add(middle);
    for(const [x,y] of rim){
     v.copy(center).addScaledVector(wide,x).addScaledVector(thin,y);
     pos.setXYZ(n++,v.x,v.y,v.z);
    }
   }
  }
  return t=>{
   let index=0;
   for(const {j,k,f,g,tip,weight} of rings)for(let i=0;i<=N;i++){
    p.fromBufferAttribute(src,j+i).lerp(v.fromBufferAttribute(src,j+i+stride),f);
    q.fromBufferAttribute(dst,k+i).lerp(v.fromBufferAttribute(dst,k+i+stride),g);
    if(weight)tip.follow(p,weight);
    p.lerp(q,t);pos.setXYZ(index++,p.x,p.y,p.z);
   }
   if(centers)fair();
   sleeve.geometry=geo;finishWireShape(sleeve);
  };
 }
 const origin=new I(),inverse=new Ci();
 return flat=>{
  if(!flat&&!parked)return;
  if(flat)laid??=rest();
  for(const {head,tip,home,rest,turn,flatTurn} of ends){
   // The S6 shoulder can start on a tilted board. Rotate about that actual
   // shoulder and cancel the board angle on the way to the flat U.
   turn.copy(flatTurn).multiply(inverse.copy(head.quaternion).invert());
   tip.align(flat,origin.copy(home).applyQuaternion(head.quaternion).add(head.position),rest);
  }
  if(flat&&flat<1)(travel??=transition())(flat);
  else sleeve.geometry=flat?laid:installed;
  if(flat!==parked){
   ends[1].mark.rotation.z=Math.PI*flat;
   sleeve.userData.pickRanges=null;parked=flat;
  }
 };
}
