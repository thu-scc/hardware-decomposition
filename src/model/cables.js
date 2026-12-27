// Illustrative harness schedule. x8 A/B pairs are assigned once; one root port goes to AIOM.
const harness=[];
function lead(type,from,to,points,desc,device=null){
 const id='wire-'+(harness.length+1);
 harness.push({id,type,from,to,points,desc,device});
}
// Cubic B-splines retain straight, tangent lead-ins. The four sheaths use a
// transported normal so the width does not collapse in the fore-aft bends.
function ribbonPath(pts,steps=6){
 const nodes=pts.map(p=>new I(...p)),clamp=k=>nodes[Math.max(0,Math.min(nodes.length-1,k))];
 const v=[];
 for(let i=-1;i<nodes.length;i++){
  const A=clamp(i-1),B=clamp(i),C=clamp(i+1),D=clamp(i+2);
  for(let j=0;j<steps;j++){
   const t=j/steps,r=1-t;
   if(i<0&&j&&j<steps-1||i===nodes.length-1&&j>0)continue;
   const pt=A.clone().multiplyScalar(r*r*r/6).addScaledVector(B,(4-6*t*t+3*t*t*t)/6).addScaledVector(C,(1+3*t+3*t*t-3*t*t*t)/6).addScaledVector(D,t*t*t/6);
   if(!v.length||v.at(-1).distanceToSquared(pt)>.002)v.push(pt);
  }
 }
 v.push(nodes.at(-1));return v;
}
// Keep the rings at the bends while skipping sub-pixel intervals on straight runs.
function jacketRings(points,tolerance=.039){
 const out=[points[0]],ab=new I(),ap=new I();
 function visit(i,j){
  const a=points[i];ab.subVectors(points[j],a);
  const den=ab.lengthSq()||1;
  let worst=tolerance*tolerance,k=-1;
  for(let m=i+1;m<j;m++){
   ap.subVectors(points[m],a);
   const t=Math.min(1,Math.max(0,ap.dot(ab)/den)),d=ap.addScaledVector(ab,-t).lengthSq();
   if(d>worst){worst=d;k=m}
  }
  if(k>i){visit(i,k);visit(k,j)}else out.push(points[j]);
 }
 visit(0,points.length-1);return out;
}
// Lift only after a free lead has slipped out of its neighbour's return.
// Single and batch transfers share the same clock, including reverse seeks.
function foldedRise(t){return 183*Ze(t,.31,1)}
function moveFoldedLead(id,w,t){
 const rise=foldedRise(t);
 w.y+=rise;
 if(id==='wire-17')w.x+=4*Ze(rise,8,16)*(1-Ze(rise,129,165));
 if(id==='wire-15')w.x+=2*Ze(rise,34,45)*(1-Ze(rise,129,165));
 w.z-=3.8*Ze(rise,32,58)*(1-Ze(t,.75,1));
}
function foldGuide(n){
 // Motherboard plug [x,y,z], lower arc [x,z], diagonal [x,z] and
 // rear plug x. The outer two lanes skirt STBY and the S8 run.
 // The two A returns for S11/S12 must swing outward before
 // rising above the graphics card in the preceding slot.
 if(n===15)return [[2,1,4.1],[5.1,0],[13,0],0];
 if(n===17)return [[9,1,1],[11,0],[19,0],0];
 if(n%2)return [[2,1,4.1],[5,0],[5,0],0];
 if(n===8)return [[7,1,10],[22,17],[22,17],34];
 if(n===18)return [[7,1,10],[20,16],[21,18],25];
 return [[-2,3.5,14],[13,20.7],[23,14.8],n<10?38:27];
}
// CBL-MCIO-1228M5FB. A and B share a folded turn, one above the other.
// The laminated silver faces are continuous, with a dark diagonal reinforcement.
function gpuRibbon(owner,h,index){
 // The plug card clears the socket lip after 4.54 mm. The stamped
 // catches are pulled down separately before the plug starts moving.
 const [x,y,z]=h.points[0],[ex,ey,ez]=h.points.at(-1),B=index&1;
 const stroke=5.65,travel=12.6;
 const [plug,arcShift,corner,rearShift]=foldGuide(index+1);
 let released=0,withdrawn=0,slip=0,forward=0,raise=0,pass=0;
 h.foldX=x-17*B;
 h.relief=0;
 const g=joint(owner,h.id+'/lift',0,0,0,(node,t)=>{
  released=t;node.position.y=stroke*t;
  h.nearCatch(node.position.y);
 });
 const tail=joint(owner,h.id+'/pull',0,0,0,(node,t)=>{
  withdrawn=t;node.position.z=travel*t;
  h.farCatch(node.position.z);
 });
 h.cpuHead=g;h.ioHead=tail;
 const a=x-17*B,span=10.12,r=6.6+1.65*B,low=37.4+B*2.48,top=62.98-B*2.65;
 const mid=a-7.8,turn=a+6.8,arc=(top-low)/2,sections=[];
 // Once the rear plug clears, gather the return over its own 17 mm lane.
 // The stem takes up the change in the lower run and the twenty chords
 // released by tightening the half circle. The diagonal stays rigid.
 const across=x-mid-10.2,tighten=arc-3.3,up=across+(40*Math.sin(Math.PI/40)-2)*tighten;
 let gather=0,raised=0,partner=0;
 // A shallow service loop in the loose B stem keeps its longer fold
 // underneath A. Opposite arcs have equal chords and cancel in X.
 const stem=B?16:1,first=stem+10;
 const curve=Array.from({length:stem},(_,k)=>({
  phase:Math.sin(2*Math.PI*k/stem),chord:Math.sin(2*Math.PI*(k+.5)/stem),
 }));
 function setStem(t){
  raised=up*gather;
  if(!B||!gather)return;
  const bow=(1.28+.33*Math.max(0,gather-partner))*Ze(gather,0,.18);
  const length=low-r-28.18+(dr-stroke)*t+(up+2*tighten)*gather;
  let x=0,y=0;
  for(const p of curve){
   const theta=bow*p.phase,angle=bow*p.chord;
   p.x=x;p.y=y;p.co=Math.cos(theta);p.si=Math.sin(theta);
   x+=length*Math.sin(angle)/stem;
   y+=length*Math.cos(angle)/stem;
  }
  raised-=length-y;
 }
 const add=(x,y,z,ux,uy,uz,wx,wy,wz)=>sections.push([x,y,z,ux,uy,uz,wx,wy,wz]);
 const straight=(x,y,z)=>add(x,y,z,1,0,0,0,1,0);
 // Close the quarter-turn as the ferrule rises. The two arcs remain
 // circular with horizontal tangents at the join. A stays below B at
 // the straight run, outside it at the return and above it at the fold.
 const flex=[],dr=r-(B?5.56:4.17),rise=B?0:.72;
 function bend(t){
  const co=Math.cos(t),si=Math.sin(t);
  add(x-r+r*co,low-r+r*si,z,0,0,1,co,si,0);
  flex.push([dr*(1-co),rise+dr*(1-si),0,2*tighten]);
 }
 for(let k=0;k<stem;k++){
  add(x,fs(28.18,low-r,k/stem),z,0,0,1,1,0,0);
  flex.push([0,fs(stroke,rise+dr,k/stem),0,0]);
 }
 for(let j=0;j<=9;j++)bend(j*Math.PI/18);
 for(let j=0;j<=20;j++){
  const t=j*Math.PI/20,co=Math.cos(t),si=Math.sin(t);
  // The section faces point towards the centre of this return.
  // Reversing X would swap the two skins twice along the semicircle.
  add(mid-arc*si,low+arc*(1-co),z,0,0,1,si,co,0);
  flex.push([rise*.5*si,rise*.5*(1+co),across+tighten*si,tighten*(1+co)]);
 }
 add(turn-span-1.65,top,z,0,0,1,0,-1,0);
 flex.push([0,0,0,0]);
 // Store the neutral line before building the second half of the strip.
 const rim=sections.slice(first,first+21).map((p,i)=>{
  const a=i*Math.PI/20;
  return {x:-Math.sin(a),y:-Math.cos(a),mix:index===14?Ze(p[1],low,low+1.25*arc):Ze(p[1],40,60)};
 });
 const nearFlex=skin(sections);
 // The two facets meet at the bias-cut edge of the folded tape.
 const cap=turn-span-1.65;
 const strip=Xe(owner);strip.userData.joint=true;
 const tape=netSheet(strip,0x25282b,0,top,0,[[cap,z+span],[turn-span,z+span],[turn+span,z-span],[turn+span,z-span-1.65],[turn-span,z-span-1.65],[turn-span,z-span],[cap,z-span]],[],[],1.39,'y');
 sections.length=0;
 const enter=z-span-1.65,level=B?-189:-196,end=ez+13;
 for(let j=0;j<=22;j++){
  const t=j/22,v=t*t*(3-2*t);
  straight(turn+(ex-turn)*v,top,enter+(level-enter)*t);
 }
 const over=B?level:-235;
 if(!B)for(let j=1;j<=12;j++)straight(ex,top,fs(level,over,j/12));
 for(let j=1;j<=12;j++){
  const t=j/12;
  straight(ex,top+(ey-top)*t*t*(3-2*t),over+(end-over)*t);
 }
 straight(ex,ey,ez+4.18);
 const farFlex=skin(sections);
 // Let the diagonal move into the space left by the next fold. Opening
 // the front quarter-turn shortens its chords. The remainder fits in
 // the straight run before the seam while the other plug stays put.
 const reserve=stroke+(20*Math.sin(Math.PI/40)-1)*rise+(18*Math.sin(Math.PI/36)-2)*dr;
 const gap=cap-mid,run=ex-turn,depth=level-enter;
 const intervals=Array.from({length:22},(_,k)=>Ze(k+1,0,22)-Ze(k,0,22));
 const datum=intervals.reduce((s,v)=>s+Math.hypot(run*v,depth/22),0);
 const freeAcross=!B&&index!==16;
 let retrieve=0,reach=0,setback=0,heel=0,feedAcross=0;
 function rollReturn(t,lift){
  heel=feedAcross=0;
  if(!slip)return;
  const radius=arc-rise*t*.5,interval=x-r-mid+dr*t;
  const share=!B ? 0 : index===17 ? .8 : .9;
  for(let i=0;i<rim.length;i++){
   const p=rim[i];
   if(B){
    // Bring B in front of A after it clears the DIMM latches, then
    // tuck it back in below the two branches of GPU power.
    const height=low+arc*(1+p.y)+lift;
    const slot=20.65-2.1*(1-Ze(height,47.5,55))-6.8*Ze(height,64.1,72.5);
    const travel=(1-Ze(i,11,18))*(1-Ze(lift,25,35));
    p.dz=fi.lerp(fi.lerp(arcShift[1],corner[1],p.mix),slot,travel)*forward;
    p.dy=0;
   }else{
    const lead=freeAcross?1-Ze(i,0,7):0;
    p.dz=plug[2]*forward*lead;p.dy=raise*lead;
   }
  }
  // Conserve the straight runs and the twenty chords of the return
  // together. Their effective radius changes when the plug is free.
  const rest=interval+reserve*t*slip+40*Math.sin(Math.PI/40)*radius;
  let offset=0;
  for(let iter=0;iter<6;iter++){
   const dx=interval+g.position.x-arcShift[0]*slip+offset;
   const lead=Math.hypot(dx,raise-rim[0].dy,g.position.z-rim[0].dz);
   const skew=(corner[0]-arcShift[0])*slip+offset*share;
   let error=lead-rest,slope=dx/lead;
   for(let i=1;i<rim.length;i++){
    const v=rim[i],u=rim[i-1],mix=v.mix-u.mix;
    const x=(v.x-u.x)*radius+mix*skew;
    const segment=Math.hypot(x,(v.y-u.y)*radius+v.dy-u.dy,v.dz-u.dz);
    error+=segment;slope+=x*mix*share/segment;
   }
   // A can move its diagonal into the vacant lane, except beside S8.
   // Otherwise split the correction between the heel and the free plug.
   if(freeAcross){
    const run=Math.hypot(gap+reach,setback)-error;
    feedAcross=Math.sqrt(Math.max(.01,run*run-setback*setback))-gap-reach;
    return;
   }
   if(Math.abs(error)<.00001)break;
   offset=fi.clamp(offset-error/Math.max(slope,.3),0,24);
  }
  g.position.x+=offset*(1-share);
  heel=offset*share;
 }
 function drawSeam(t){
  if(t===retrieve)return;
  retrieve=t;reach=setback=0;
  if(!t)return;
  // Hold the length on both sides of the diagonal. Its X offset
  // follows from the new straight span. Solve Z against the rear arc.
  const free=gap+t*reserve;
  for(let pass=0;pass<5;pass++){
   const slack=Math.sqrt(Math.max(.01,free*free-setback*setback));
   reach=slack-gap;
   const dx=run-reach,dz=(depth-setback)/22;
   let route=0,slope=0;
   for(const v of intervals){
    const len=Math.hypot(dx*v,dz);
    route+=len;slope+=(dx*v*v*setback/slack-dz/22)/len;
   }
   if(Math.abs(route-datum)<.00001)break;
   setback-=(route-datum)/slope;
  }
 }
 // The two outside lanes roll one edge upward. Continue the roll
 // through the bias seam rather than separating the two tape ends.
 const edge=tape.geometry.attributes.position,flat=edge.array.slice();
 function roll(x,z){
  if(!slip||!pass)return 0;
  if(index===7)return 4*Ze(x,-26,-18)*Ze(z,-133,-119)*pass;
  if(index===17)return 9*Ze(x,183,197)*Ze(z,-145,-138)*(1-Ze(z,-120,-112))*pass;
  return 0;
 }
 // Park the loose ends in front of the tray before it rises. Pivot
 // about the displaced diagonal, keeping the motherboard plug fixed.
 let previous=0,park=0,headY=0,headZ=0;
 const bendAt=k=>park*Ze(k,B?1.5:0,B?6.5:4.75);
 h.follow=(t=0)=>{
  const rise=foldedRise(t);
  // Withdraw axially past the 4.54 mm lip before moving sideways.
  // Ease back into the existing carry path before the two folds slip apart.
  // A wraps around B. Leave it open while B is still seated, and
  // keep a loose B tucked below A if it is the first one out.
  partner=Ze(joints.get(harness[index^1].id+'/pull').pose,.4,1);
  gather=Math.min(Ze(withdrawn,.4,1),B?1:partner)*(1-Ze(t,0,.11));
  park=1.74*withdrawn*Ze(joints.get(daughterKey+'lock').pose,0,1)*(1-Ze(t,0,.11));
  h.relief=Ze(t,0,.11)*(1-Ze(rise,134,169));
  slip=Ze(t,.11,.31)*(1-Ze(t,.75,1));
  forward=slip*(1-Ze(rise,26,45));
  pass=1-Ze(rise,18,35);
  raise=plug[1]*(B?Ze(slip,0,.52):slip);
  // Once both heads are above the cards, let the short turns spring
  // back. Keep the two latch states independent of this free shape.
  const held=1-Ze(t,.84,1);
  g.position.set(plug[0]*slip,released*stroke*held+raise,plug[2]*forward);
  // Bring the loose tail forward with its fold. The outside two also
  // roll one edge over the crossing lead before breaking free.
  const feed=index===7?3.65:index===17?10.5:B&&index>9?3.5:0;
  // Park the two outside B noses beyond the driver holes for screws 3 and 4.
  const clearBolt=index===1||index===17?8*gather:0;
  tail.position.set(rearShift*slip+across*gather,0,withdrawn*(travel*held+feed*forward)+clearBolt);
  setStem(released*held);
  drawSeam(released*held*(1-slip));
  rollReturn(released*held,rise);
  strip.position.set(corner[0]*slip+reach+feedAcross+across*gather,raised,corner[1]*forward+setback);
  if((index===7||index===17)&&previous!==t){
   for(let j=0;j<flat.length;j+=3)
    edge.array[j+2]=flat[j+2]-roll(flat[j]+strip.position.x,flat[j+1]+strip.position.z);
   edge.needsUpdate=true;tape.geometry.computeBoundingBox();tape.geometry.computeBoundingSphere();
  }
  previous=t;
  nearFlex(t);farFlex(t);
  tail.rotation.x=park;
  if(park){
   const dz=tail.position.z;
   tail.position.y=headY-Math.sin(park)*dz;
   tail.position.z=headZ+Math.cos(park)*dz;
  }
 };
 function skin(points){
  const rear=points[0][2]!==z,p=[],ix=[],n=[],uv=[],distance=[0];
  for(let k=1;k<points.length;k++){
   const v=points[k],u=points[k-1];
   distance.push(distance.at(-1)+Math.hypot(v[0]-u[0],v[1]-u[1],v[2]-u[2]));
  }
  const length=distance.at(-1),profile=[],pitch=(2*span-.44)/12;
  // Emboss the twelve visible ridges of the laminate. They are not a pin map.
  for(const face of [-1,1]){
   const line=[[-span,.32*face,-.9,.42*face]];
   for(let i=0;i<12;i++){
    const x=-span+.14+(i>=6?.16:0)+pitch*i;
    line.push([x,face*.39,-.46,face*.89],[x+pitch*.51,face*.51,0,face],[x+pitch-.08,face*.39,.46,face*.89]);
   }
   line.push([span,.32*face,.9,.42*face]);
   profile.push(...(face<0?line:line.reverse()));
  }
  const per=profile.length;
  for(const [k,v] of points.entries()){
   const [x,y,z,ux,uy,uz,wx,wy,wz]=v;
   const prev=points[k?k-1:k],next=points[k+1]||v;
   const tangent=new I(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize();
   const U=new I(ux,uy,uz),V=new I().crossVectors(tangent,U).normalize();
   if(V.dot(new I(wx,wy,wz))<0)V.negate();
   // A strip is flat beneath the printed band, without z-fighting decals.
   const s=length-distance[k],pressed=rear?Math.max(Ze(s,17,18)*(1-Ze(s,27,28)),Ze(s,36,37)*(1-Ze(s,62,63))):0;
   for(const [du,dv,sx,sy] of profile){
    const h=dv+pressed*(Math.sign(dv)*.505-dv);
    p.push(x+du*ux+h*V.x,y+du*uy+h*V.y,z+du*uz+h*V.z);
    const a=sx*(1-pressed);
    n.push(a*ux+sy*V.x,a*uy+sy*V.y,a*uz+sy*V.z);
    uv.push(.5+(rear?-du:du)/(2*span),s/length);
   }
   if(k)for(let i=0;i<per;i++){
    const a=per*k+i,b=per*k+(i+1)%per;
    if(rear)ix.push(a-per,b-per,b,a-per,b,a);
    else ix.push(a-per,b,b-per,a-per,a,b);
   }
  }
  const geo=new Ye();geo.setAttribute('position',new Fe(new Float32Array(p),3));geo.setAttribute('normal',new Fe(new Float32Array(n),3));geo.setAttribute('uv',new Fe(new Float32Array(uv),2));geo.setIndex(ix);
  const m=ribbonFinish(rear,B);
  const tape=sl(owner,geo,m,0,0,0);
  tape.userData.joint=true;
  const attr=geo.attributes.position,home=attr.array.slice();
  // Labels stay with the rear run, including while the seam slides.
  const shift=rear?distance.map(s=>travel*Ze(s,2,length-42)):flex;
  // A stores the loose span above the vacant slot. B is underneath
  // A, so use the two channels under its laminate. Shorten the forward
  // channel beside STBY (06, 08) and the right-hand riser lead (18).
  const bow=(k,a,b)=>k<=a||k>=b?0:Math.sin(Math.PI*(k-a)/(b-a))**2;
  const channel=index===5||index===17?8:index===7?7:0;
  // Leave room for the detached GPU_PWR3 branch under the first B turn.
  const entry=index===1?2.5:1;
  const turn=rear&&points.map((p,k)=>({
   x:p[0],y:p[1],z:p[2],dx:0,dz:0,
   mode:!B?bow(k,23.5,34):channel?-bow(k,channel,15)-bow(k,15,22):-bow(k,entry,13)-.68*bow(k,13,22)
  }));
  const normals=geo.attributes.normal,original=(rear||B)&&normals.array.slice();
  function takeUp(t){
   for(let k=0;k<turn.length;k++){
    const p=points[k],u=turn[k],z0=p[2]+t*shift[k];
    u.dx=across*gather+slip*fi.lerp(corner[0],rearShift,1-Ze(z0,B?-145:-220,enter));
    u.dz=t*shift[k]+corner[1]*forward*Ze(z0,-132,enter);
    const blend=1-Ze(k,0,22);
    if(k<22){u.dx+=(reach+feedAcross)*blend;u.dz+=setback*(1-k/22)}
    u.x=p[0]+u.dx;u.z=p[2]+u.dz;
    u.level=p[1]+raised*blend;
    u.y=u.level+.5*(roll(u.x-span,u.z)+roll(u.x+span,u.z));
    if(k){
     const v=turn[k-1];
     u.d2=(u.x-v.x)**2+(u.z-v.z)**2;u.dy=u.y-v.y;u.dm=u.mode-v.mode;
    }
   }
   if(!t)return 0;
   // One free bend depth stores the measured excess along the neutral axis.
   let low=0,high=24;
   for(let j=0;j<17;j++){
    const d=(low+high)*.5;
    let len=0;
    for(let i=1;i<turn.length;i++){
     const u=turn[i];len+=Math.sqrt(u.d2+(u.dy+u.dm*d)**2);
    }
    if(len<length)low=d;else high=d;
   }
   return .5*(low+high);
  }
  let last=0,carry=0,drawn=0,angleBefore=0,gathered=0,altitude=0;
  return motion=>{
   const t=rear?tail.position.z/travel:(g.position.y-raise)/stroke;
   if(t===last&&carry===motion&&drawn===retrieve&&gathered===gather&&altitude===raised&&(!rear||angleBefore===park))return;
   last=t;carry=motion;drawn=retrieve;angleBefore=park;gathered=gather;altitude=raised;
   const stored=rear?takeUp(t):0;
   let prevY,prevZ,bentY,bentZ;
   for(let k=0,j=0;k<distance.length;k++){
    if(rear){
     const u=turn[k],q=points[k],a=Math.max(k-1,0),b=Math.min(k+1,turn.length-1);
     const den=turn[a].z-turn[b].z,dy=points[b][1]-points[a][1];
     // Tilt the profile and its normals together, including the flat label.
     const angle=Math.atan2(turn[b].level-turn[a].level+stored*(turn[b].mode-turn[a].mode),den)-Math.atan2(dy,den)+bendAt(k);
     const c=Math.cos(angle),s=Math.sin(angle);
     const y0=u.level+stored*u.mode,z0=u.z;
     // Rotate each chord without stretching it, then keep the rigid
     // insert and pull strap in the frame of the final section.
     if(park&&k){
      const arc=bendAt(k-.5),cos=Math.cos(arc),sin=Math.sin(arc);
      bentY+=cos*(y0-prevY)-sin*(z0-prevZ);
      bentZ+=sin*(y0-prevY)+cos*(z0-prevZ);
      if(k===turn.length-1){
       headY=bentY-Math.cos(park)*y0+Math.sin(park)*z0;
       headZ=bentZ-Math.sin(park)*y0-Math.cos(park)*z0;
      }
     }else{bentY=y0;bentZ=z0}
     prevY=y0;prevZ=z0;
     for(let i=0;i<per;i++,j+=3){
      const x=attr.array[j]=home[j]+u.dx;
      const y=home[j+1]-q[1],z=home[j+2]-q[2];
      attr.array[j+1]=bentY+c*y-s*z+roll(x,home[j+2]+u.dz);
      attr.array[j+2]=bentZ+c*z+s*y;
      normals.array[j+1]=c*original[j+1]-s*original[j+2];
      normals.array[j+2]=s*original[j+1]+c*original[j+2];
     }
    }else{
     if(B&&k<stem){
      const u=curve[k],co=gather?u.co:1,si=gather?u.si:0;
      const x0=x+g.position.x+(gather?u.x:0),y0=gather?28.18+g.position.y+u.y:home[j+1]+shift[k][1]*t+raise;
      for(let i=0;i<per;i++,j+=3){
       attr.array[j]=x0+co*(home[j]-x);
       attr.array[j+1]=y0-si*(home[j]-x);
       attr.array[j+2]=home[j+2]+g.position.z;
       normals.array[j]=co*original[j];normals.array[j+1]=-si*original[j];
      }
      continue;
     }
     const elbow=rim[k-first];
     const slide=elbow?fi.lerp(arcShift[0]*slip-heel,corner[0]*slip,elbow.mix):strip.position.x;
     const dx=shift[k][0]*t+shift[k][2]*gather+(k<first?g.position.x:slide);
     const dy=shift[k][1]*t+shift[k][3]*gather+(k>=stem?raised:0)+(k<first?raise:elbow&&slip?elbow.dy:0);
     const dz=k<first?g.position.z:elbow?(slip?elbow.dz:0):strip.position.z;
     for(let i=0;i<per;i++,j+=3){
      attr.array[j]=home[j]+dx;attr.array[j+1]=home[j+1]+dy;attr.array[j+2]=home[j+2]+dz;
     }
    }
   }
   if(rear||B)normals.needsUpdate=true;
   attr.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();
  };
 }
}
const ribbonSkins=new Map();
function ribbonFinish(rear,B){
 const id=2*Number(rear)+B;
 if(ribbonSkins.has(id))return ribbonSkins.get(id);
 const w=20.24,h=rear?(B?112:158):66;
 const mat=Ks(w,h,10,c=>{
  const p=(w-.44)/12;
  c.fillStyle='#68717c';c.fillRect(0,0,w,h);
  for(let i=0;i<12;i++){
   const x=.14+(i>=6?.16:0)+p*i;
   const t=c.createLinearGradient(x,0,x+p,0);
   for(const [u,s] of [[0,'#75848e'],[.13,'#aebac3'],[.39,'#e9ece8'],[.62,'#c7d2db'],[.84,'#a7b5bc'],[1,'#73828c']])t.addColorStop(u,s);
   c.fillStyle=t;c.fillRect(x,0,p,h);
  }
  c.fillStyle='#343d46';c.font='1.22px Menlo,monospace';c.save();
  c.translate(w/2,h-6);c.rotate(-Math.PI/2);
  c.fillText('AWM   30AWG   85Ω',0,0,21);if(rear)c.fillText('MCIO  PCIe 5.0   30AWG',60,0,23);c.restore();
  if(!rear)return;
  const ink='#202225';
  c.fillStyle='#27292a';c.fillRect(0,h-27,w,9.5);
  c.fillStyle='#404347';c.fillRect(0,h-27,w,.38);c.fillRect(0,h-17.75,w,.32);
  c.save();c.translate(w/2,h-49.5);c.rotate(-Math.PI/2);
  c.fillStyle='#efece1';c.fillRect(-12.8,-w/2,25.6,w);
  c.fillStyle=ink;
  for(const y of [-8.95,5.73])for(let i=0;i<64;i++){
   if(i%13===3||i%17===5)continue;
   const x=-11.2+i*.35;
   c.fillRect(x,y,[.17,.26,.09,.11,.21,.105,.24][(i+Math.floor(y+9))%7],3.2);
  }
  c.font='bold 1.59px Menlo,monospace';c.fillText('SUPERMICRO',-11,-3.29);
  c.font='bold 1.46px Menlo,monospace';c.fillText('CBL-MCIO-1228M5FB',-11,-.53,18.3);
  c.font='1.27px Menlo,monospace';c.fillText('REV 1.0   MCIO x8',-11,2.1);
  c.fillText('30 AWG        RoHS',-11,4.24);
  c.font='bold 4.15px sans-serif';c.fillText(B?'B':'A',7.25,2.6);c.restore();
 });
 mat.metalness=.31;mat.roughness=.42;mat.polygonOffset=false;mat.side=2;
 ribbonSkins.set(id,mat);return mat;
}
// WEEE §8 calls for lifting the assembly before servicing the underside.
// Keep all four front sleeves coaxial with the posts. The amount of
// clearance shown is illustrative. All lower plugs share the board's rise.
function aomServiceRise(t){return 116*Ze(t,0,1)}
// Draw the disconnected heads past the front edge before lifting the
// whole lead. A vertical stroke from the seated Z would cross the PCB.
function lowerCarryRise(t){return 183*Ze(t,.62,1)}
// Feed S6 from the left transverse run and S8 from the right outer loop.
// Both keep the last crimp square with the level board.
// Cubic splines are linear in their controls, so a single precomputed
// mode lets us close the length constraint without re-tessellating.
function lowerBraid(h,spine,length,geo,N){
 const home=h.points.slice(1,-1),k=home.length-13,raid=h.id==='wire-20';
 const service=(raid?
   [[91,55,-139],[79,82,-142],[61,102,-161],[50,117,-190],[48,130,-222],[45,138,-239]]:
   h.id==='wire-9'?
   [[-125,49,-154],[-70,86,-158],[-6,108,-183],[12,124,-204],[13,133,-222],[12,138,-239]]:
   [[-125,44,-139],[-66,60,-141],[5,78,-155],[18,99,-193],[13,113,-228],[12,128,-266]]
 ).map(p=>new I(...p));
 // The direct model threads 09 between two DIMMs. Once above the
 // modules it can pass between the left-wall IDC ribbon and GPU 1.
 const bypass=!withRaid&&h.id==='wire-9'?
   [[-184.87,-39],[-187,-51],[-211.5,-54],[-211.5,-73],[-211.5,-86]]:null;
 const weights=raid?[0,0,1,1,1,.6,.18]:[0,0,.1,.65,1,1,.96,.62];
 const axis=raid?'y':'x';
 const mode=ribbonPath(home.map((p,i)=>{
  const q=p.slice();q[raid?1:0]+=weights[raid?i:i-k]||0;return q;
 })).map((p,i)=>p[axis]-spine[i][axis]);
 const pos=geo.attributes.position,normal=geo.attributes.normal;
 const cross=new I(),up=new I(),target=new I(),bend=new I(),v=new I();
 const ring=Array.from({length:N+1},(_,i)=>[Math.cos(i*2*Math.PI/N),Math.sin(i*2*Math.PI/N)]);
 const tangents=spine.map(()=>new I()),widths=spine.map(()=>new I()),arc=[0];
 return (t,lift,pull,{rise,carry,back,forward,side,turn,lateral,aside})=>{
  const raised=Ze(t,0,1),free=Ze(carry,0,.05),draw=Ze(carry,.24,.62);
  const path=home.map(([x,y,z],i)=>{
   const j=i-k;
   if(i<3){y+=lift*[1,.88,.31][i];x+=lateral*(1-Ze(i,1,3))}
   // Keep the direct S6 return just in front of the PSU roof as it rises.
   if(bypass&&j===0)z+=3*raised*(1-free);
   if(j<=0)return [x,y,z];
   // Round the approach to the last crimp. The inside edge of the
   // 7.52 mm jacket needs more room than its centreline.
   if(raid){
    // Use the space in front of J8A, away from the PTG fastener.
    if(j===7){x+=2;z+=8*(1-draw)}
    if(j===8)z+=2*(1-draw);
   }else if(j===7&&h.id==='wire-9'){x+=2.5*raised;z+=raised}
   if(j>=7)return [x+side,y+rise-pull,z];
   // Draw A clear of the left PSU roof before raising that span.
   if(h.id==='wire-9'&&j<=2)z+=7*Ze(raised,0,.21);
   v.set(x,y,z).lerp(service[j-1],raised);
   v.x+=side*(raid&&j===6?1.55:Ze(j,1,5));
   v.y-=pull*Ze(j,3,7);
   return v.toArray();
  });
  if(carry){
   // Only the underside end travels forward. The motherboard plug rises between
   // the cooler lead and the fan frame, then tucks aft to clear its lip.
   // A threads the PSU roof cutout. B clears the loose GPU power head.
   const swing=Ze(carry,.135,.34);
   const spread=Ze(carry,.64,.735)*(1-Ze(carry,.86,.94));
   const clear=Ze(carry,.05,.24)*(1-Ze(carry,.62,.91));
   for(let i=0;i<path.length;i++){
    const j=i-k,p=path[i];
    p[2]-=back*(1-Ze(i,2,5));
    if(h.id==='wire-9'){
     if(bypass?.[i-9]){
      const [x,z]=bypass[i-9];
      p[0]=fs(p[0],x,spread);p[2]=fs(p[2],z,spread);
     }
     // Spread each turn across both shoulders as the span opens.
     if(j===-2)p[2]+=5*free;
     if(j===-1){p[2]+=12.8*free;p[0]+=3*Ze(carry,.08,.2)}
     if(j===0)p[2]+=12.5*free;
     if(j===4)p[0]-=3*draw;
     if(j===6){p[0]-=2*draw;p[1]+=8*draw}
     p[1]+=9*Ze(carry,0,.14)*(1-Ze(carry,.28,.52))*Ze(j,3,6)*(1-Ze(j,6,9));
    }else if(!raid)p[0]-=9*swing*Ze(i,2,5)*(1-Ze(i,7,10));
    if(h.id==='wire-10'&&i===3)p[2]-=3.6*swing;
    p[1]+=32*clear*Ze(j,-6,-3)*(1-Ze(j,1,4));
    if(j>=7)p[2]+=forward;
    else if(j>=-3){
     // Open the tight turn between the left posts as the loop clears them.
     if(h.id==='wire-9'&&j<0)p[0]+=draw*(j+4)*4;
     p[2]+=draw*(-125+19*Ze(j,1,7)-p[2]);
    }
   }
  }
  const points=ribbonPath(path),end=points.length-1;
  // On the RAID model the long S6 sleeves pass inside ribbon 42.
  if(withRaid&&!raid&&carry){
   const shift=14*Ze(carry,.4,.62)*(1-Ze(carry,.835,.912));
   for(const p of points)p.x+=shift*Ze(p.z,-67,-44)*(1-Ze(p.x,-211,-184));
  }
  // While the tray is on the mat, route both S6 shoulders inside the
  // driver path to motherboard hole 5, clear of the adjacent PSU socket.
  if(withRaid&&!raid&&aside){
   const shift=(h.id==='wire-9'?1.5:3.5)*aside;
   for(const p of points)p.x+=shift*Ze(p.z,-153,-140)*(1-Ze(p.z,-132,-113))*(1-Ze(p.x,-174,-135));
  }
  let reach=0;
  for(let iter=0;iter<7;iter++){
   let sum=0,slope=0;
   for(let i=1;i<=end;i++){
    const d=mode[i]-mode[i-1];
    v.subVectors(points[i],points[i-1]);v[axis]+=reach*d;
    const len=v.length();sum+=len;slope+=v[axis]*d/len;
   }
   if(Math.abs(sum-length)<.0001||Math.abs(slope)<.001)break;
   reach+=(length-sum)/slope;
  }
  for(let i=0;i<=end;i++)points[i][axis]+=reach*mode[i];
  widths[0].set(0,0,1);
  for(let i=0;i<=end;i++){
   const b=tangents[i].subVectors(points[Math.min(i+1,end)],points[Math.max(i-1,0)]).normalize();
   if(!i)continue;
   const a=tangents[i-1],w=widths[i].copy(widths[i-1]);
   w.addScaledVector(bend.addVectors(a,b),-w.dot(b)/(1+a.dot(b))).normalize();
   arc[i]=arc[i-1]+points[i].distanceTo(points[i-1]);
  }
  // Keep the same face of the flat braid up throughout the turn. Picking
  // the nearest face at each frame would flip it halfway through the lift.
  target.set(0,0,1);
  const w=widths[end];
  let roll=Math.atan2(cross.crossVectors(w,target).dot(tangents[end]),w.dot(target));
  // The direct route crosses zero during the draw, not the π cut.
  if(roll<(carry&&withRaid?0:-Math.PI/2))roll+=2*Math.PI;
  for(let j=0,n=0;j<=end;j++){
   const a=tangents[j],u=widths[j].applyAxisAngle(a,roll*Ze(arc[j],length*.54,length-18)+turn*(1-Ze(arc[j],0,43)));
   if(raid){
    // Present the thin edge in the six-millimetre riser-to-tray gap.
    const p=points[j];
    const flat=Ze(p.x,27,43)*(1-Ze(p.x,67,90))*(1-Ze(p.y,46,59))*(1-Ze(Math.abs(p.z+139),6,18));
    if(flat){
     target.set(a.z,0,-a.x).normalize();
     u.lerp(target,flat).normalize();
    }
   }
   up.crossVectors(u,a).normalize();
   for(const [c,s] of ring){
    v.copy(points[j]).addScaledVector(u,3.76*c).addScaledVector(up,1.01*s);
    pos.setXYZ(n,v.x,v.y,v.z);
    v.copy(u).multiplyScalar(c/3.76).addScaledVector(up,s).normalize();
    normal.setXYZ(n++,v.x,v.y,v.z);
   }
  }
  pos.needsUpdate=normal.needsUpdate=true;
  geo.computeBoundingBox();geo.computeBoundingSphere();
 };
}
// Each turn of the free RA1 end adds an arc of about 108 mm at the
// hand. Distribute the existing lift time over that longer trajectory.
const aiomTurnOut=t=>Ze(t,.087,.157),aiomTurnBack=t=>Ze(t,.51,.81);
function aiomTravel(t){
 if(!withRaid||t<=0||t>=1)return t;
 let lo=0,hi=1;
 for(let i=0;i<18;i++){
  const u=(lo+hi)/2;
  const distance=183*u+12*Ze(u,.002,.042)+108*(aiomTurnOut(u)+aiomTurnBack(u));
  if(distance<(183+12+216)*t)lo=u;else hi=u;
 }
 return (lo+hi)/2;
}

// The P1 end stores slack in the turn at the right sidewall. The
// JMCIO-RA1 end has a separate bend behind the I/O riser. Neither
// adjustment should move the other plug or the run over the riser.
function aiomBraid(geo,rings,base,N,far){
 const edge=new I(),turn=new Ci(),attr=geo.attributes.position,norm=geo.attributes.normal;
 const spin=new Ci(),stride=(N+1)*3,homeNormals=norm.array.slice(),last=rings.length-1;
 const spine=rings.map((s,k)=>{
  const j=k*stride,x=base[j],z=base[j+2];
  const p=new I().fromArray(base,j).lerp(edge.fromArray(base,j+3*N/2),.5);
  const shoulder=1-Ze(s,34,193),tail=rings[last]-s;
  return {p,at:p.clone(),shoulder,back:1-Ze(s,10,67),elbow:Ze(s,1,11)*(1-Ze(s,25,60)),rear:1-Ze(tail,9,62),
   w:shoulder*Ze(s,6,25)+Ze(tail,9,42)*(1-Ze(tail,49,86)),
   corner:Ze(x,160,188)*(1-Ze(x,196,210))*(1-Ze(z,-144,-110))};
 });
 const tangent=(k,field,vec=new I())=>vec.subVectors(spine[k][field],spine[Math.max(k-1,0)][field]).normalize()
   .add(edge.subVectors(spine[Math.min(k+1,last)][field],spine[k][field]).normalize()).normalize();
 const original=spine.map((q,i)=>tangent(i,'p'));
 const split=rings.findIndex(s=>s>390);
 const shift=new I(),segment=new I(),prior=new I(),axis=new I();
 function sweep(yaw){
  // Turn the free, rear span around the two unplugged RAID leads.
  // Integrate the change of heading through the straight run.
  shift.set(0,0,0);prior.copy(spine[0].at);
  for(let k=1;k<=last;k++){
   const v=spine[k].at,theta=yaw*Ze(rings[k],303,347);
   segment.subVectors(v,prior);prior.copy(v);
   if(theta){
    const c=Math.cos(theta),s=Math.sin(theta);
    shift.x+=segment.x*(c-1)+segment.z*s;
    shift.z+=segment.z*(c-1)-segment.x*s;
    v.add(shift);
   }
  }
  far.rotation.y=yaw;
  far.position.copy(spine[last].at).sub(edge.copy(spine[last].p).applyQuaternion(far.quaternion));
 }
 // Solve each bend for its original arc length. The terminal straight
 // sections have zero weight so both shoulders stay in their crimps.
 function adjust(first,end,axis){
  for(let pass=0;pass<4;pass++){
   let delta=0,rate=0;
   for(let k=first+1;k<=end;k++){
    const a=spine[k-1],b=spine[k],step=edge.subVectors(b.at,a.at),span=step.length();
    delta+=span-b.p.distanceTo(a.p);rate+=(b.w-a.w)*step[axis]/span;
   }
   if(Math.abs(delta)<.00001)return;
   for(let k=first;k<=end;k++)spine[k].at[axis]-=delta/rate*spine[k].w;
  }
 }
 return (lift,pull,back,clear,angle,yaw)=>{
  // Ease the first bend away from a partially withdrawn 45 lead.
  const relief=3.4*Ze(lift,0,9.5)*(1-Ze(back,0,5.4));
  for(const row of spine){
   row.at.copy(row.p);row.at.y+=lift*row.shoulder;
   row.at.z+=pull*row.rear-back*row.back+clear*row.corner-relief*row.elbow;
  }
  adjust(0,split,'y');adjust(split,last,'z');sweep(yaw);
  for(const [i,{p,at}] of spine.entries()){
   tangent(i,'at',axis);
   turn.setFromUnitVectors(original[i],axis);
   if(angle&&rings[i]<55)turn.premultiply(spin.setFromAxisAngle(axis,angle*(1-Ze(rings[i],4,55))));
   for(let j=i*stride;j<(i+1)*stride;j+=3){
    edge.fromArray(base,j).sub(p).applyQuaternion(turn).add(at).toArray(attr.array,j);
    edge.fromArray(homeNormals,j).applyQuaternion(turn).toArray(norm.array,j);
   }
  }
  norm.needsUpdate=attr.needsUpdate=true;
  geo.computeBoundingBox();geo.computeBoundingSphere();
 };
}

function mcioBundle(g,h){
 const below=h.below,front=h.type==='aiom'||below;
 const spine=ribbonPath(h.points.slice(1,-1)),end=spine.length-1;
 const at=k=>spine[Math.min(end,Math.max(0,k))],tan=spine.map((p,i)=>at(i+1).clone().sub(at(i-1)).normalize());
 const width=[new I(0,0,1)],arc=[0];
 for(let i=1;i<=end;i++){
  const a=tan[i-1],b=tan[i],v=width.at(-1).clone();
  v.addScaledVector(a.clone().add(b),-v.dot(b)/(1+a.dot(b))).normalize();
  width.push(v);arc.push(arc.at(-1)+spine[i].distanceTo(spine[i-1]));
 }
 const n=width[end],w=below?new I(0,0,1):new I(1,0,0);
 if(n.dot(w)<0)w.negate();
 const roll=Math.atan2(n.clone().cross(w).dot(tan[end]),n.dot(w));
 const first=front?arc[end]*.54:36,last=front?arc[end]-18:Math.min(arc[end]-9,108);
 for(let k=0;k<=end;k++)width[k].applyAxisAngle(tan[k],roll*Ze(arc[k],first,last));
 // Long single-port looms have a woven jacket. Rotate the transported
 // section with the keyed end and keep the last crimp in the plug frame.
 h.long=true;
 const near=h.cpuHead=joint(Xe(g),h.id+'/lift',0,0,0,(q,t)=>q.position.y=11.5*t);
 let pull=0;
 const far=h.ioHead=joint(Xe(g),h.id+'/pull',0,0,0,(q,t)=>{
  if(below)pull=10.8*t;else pull=q.position.z=12*t;
 });
 const pos=[],uv=[],ix=[],normal=[],ts=[],N=12;
 const length=arc[end],cross=new I();
 const indices=new Set(jacketRings(spine,.064));
 for(let k=0;k<=end;k++){
  if(!below&&!indices.has(spine[k])&&k%6!==0)continue;
  const p=spine[k],u=width[k];
  // Turn the AIOM jacket edge-on between the post and the PSU flange.
  if(!below){
   const corner=Ze(p.x,163,185)*(1-Ze(p.x,195,202))*(1-Ze(p.z,-148,-128));
   u.applyAxisAngle(tan[k],1.36*corner);
  }
  const v=cross.crossVectors(u,tan[k]).normalize();
  const j=ts.length;
  ts.push(arc[k]);
  for(let i=0;i<=N;i++){
   const t=i*2*Math.PI/N,c=Math.cos(t),s=Math.sin(t);
   const a=p.clone().addScaledVector(u,3.76*c).addScaledVector(v,1.01*s);
   const n=u.clone().multiplyScalar(c/3.76).addScaledVector(v,s).normalize();
   pos.push(...a.toArray());normal.push(...n.toArray());uv.push(i/N,arc[k]/12);
   const x=j*(N+1)+i;
   if(i&&j)ix.push(x-N-2,x-1,x,x-N-2,x,x-N-1);
  }
 }
 if(!mcioBundle.braid){
  const m=Ks(16,12,14,c=>{
    c.fillStyle='#bbc3c1';c.fillRect(0,0,16,12);
    for(const side of [-1,1])for(let i=-6;i<13;i++)
     for(const [off,weight,color] of [[0,1.21,'#171c21'],[.12,.82,'#363d42'],[.26,.15,'#7e8587']]){
      c.strokeStyle=color;c.lineWidth=weight;c.beginPath();c.moveTo(2*i+off,0);c.lineTo(2*i+off+side*12,12);c.stroke();
     }
  });
  m.map.wrapT=1000;m.metalness=.19;m.roughness=.7;m.side=2;m.polygonOffset=false;mcioBundle.braid=m;
 }
 const geo=new Ye(),attr=new Fe(new Float32Array(pos),3);
 geo.setAttribute('position',attr);geo.setAttribute('normal',new Fe(new Float32Array(normal),3));geo.setAttribute('uv',new Fe(new Float32Array(uv),2));geo.setIndex(ix);
 const sleeve=sl(g,geo,mcioBundle.braid,0,0,0);sleeve.userData.joint=true;
 h.parkLong=longMcioDesk(h,sleeve,length,N);
 const flex=below?lowerBraid(h,spine,length,geo,N):aiomBraid(geo,ts,pos,N,far);
 const restingX=h.id==='wire-20'?10:h.id==='wire-9'?-21:-30;
 const restingLift=h.id==='wire-20'?.38:h.id==='wire-9'?.36:.25;
 let lastA=-1,lastB=-1,lastPre=-1,lastCarry=-1;
 h.follow=(carry=0,tray=0)=>{
  const a=near.position.y,b=pull;
  h.nearCatch(a);h.farCatch(b);
  if(below){
   // With the tray gone, lay the loose S6 heads to the left of BT1
   // and S8 between the cell and riser. Keep the motherboard ends fixed.
   const away=Ze(tray,0,.82),aside=away*(1-Ze(carry,0,.22));
   const side=restingX*aside;
   // When taking a retained loom out later, lift it back onto the
   // service path before drawing its two free plugs past the posts.
   if(carry&&carry<.62)carry=fs(carry,Math.max(0,(carry-.22)*.62/.4),away);
   const pre=fs(carry?1:(joints.get('daughter-1/prelift')?.pose||0),restingLift,aside);
   const back=3.96*Ze(carry,.096,.148);
   // Turn the released plug about its own vertical axis. Its thin
   // face clears the gap between the cooler lead and front data loom.
   const turn=1.35*Ze(carry,.25,.6)*(1-Ze(carry,.744,.93));
   const lateral=h.id==='wire-9'?3*Ze(carry,.17,.37)*(1-Ze(carry,.74,.86)):0;
   const forward=(-106-h.points.at(-1)[2])*Ze(carry,.24,.62);
   // joint.apply resets the local position even if the stroke was unchanged.
   // The stroke is measured in the plug frame, independently of tray lift.
   const rise=aomServiceRise(pre);
   far.position.set(side,rise-b,0);
   const [x,,z]=h.points[0],sn=Math.sin(turn),off=1-Math.cos(turn);
   near.rotation.y=turn;
   near.position.x=x*off-z*sn+lateral;near.position.z=z*off+x*sn-back;
   far.position.z+=forward;
   if(lastA!==a||lastB!==b||lastPre!==pre||lastCarry!==carry){
    flex(pre,a,b,{rise,carry,back,forward,side,turn,lateral,aside});
    lastCarry=carry;sleeve.userData.pickRanges=null;
    lastA=a;lastB=b;lastPre=pre;
   }
   return;
  }
  // Pass the P1 shell edge first between the cooler cord and the
  // front storage lead. Both can remain plugged into the board.
  const above=Ze(carry,.16,.32),angle=.85*Ze(carry,.002,.042)*(1-above);
  const back=fs(5.4*Ze(carry,0,.028),3.96,above);
  const [x,,z]=h.points[0],sn=Math.sin(angle),off=1-Math.cos(angle);
  near.rotation.y=angle;near.position.x=x*off-z*sn;
  near.position.z=z*off+x*sn-back;
  if(lastA===a&&lastB===b&&lastCarry===carry&&(!carry||carry===1))return;
  lastA=a;lastB=b;lastCarry=carry;
  const clear=3.86*Ze(carry,0,.025)*(1-Ze(carry,.12,.25));
  const yaw=withRaid?-.57*(aiomTurnOut(carry)-aiomTurnBack(carry)):0;
  flex(a,b,back,clear,angle,yaw);sleeve.userData.pickRanges=null;
 };
}
// The lead-ins share the connector centres with the motherboard and riser.
// Control points are in chassis millimetres, excluding both rigid plug bodies.
function signalRoute(cpu,pair,leg,slot){
 const left=cpu===2,raid=slot===8,aiom=slot===null;
 const x=pair===5?frontLanes[2-cpu][(left?1:3)-leg]:cpuLanes[2-cpu][(pair-1)*2+leg];
 const z=pair===5?86.6:-100,[endX,endZ]=aiom?[-33,-216]:daughterPort(slot,raid?0:leg);
 const points=[[x,24,z]];
 if(pair!==5){
  // The flat pair has a folded path built from the two measured end datums.
  points.push([endX,54.1,endZ+9]);
 }else if(raid){
  // P1-5B goes to J8A. Keep the braid above the right-hand AIOM run
  // and skirt the top edge of the I/O riser before turning down to J8A.
  points.push([x,33.9,z],[x,39,z],[x,75,z],[211.5,75,z],[211.5,75,52],
   [211.5,75,-21],[211.5,75,-92],[211.5,72,-121],[202,60,-132],[184,39,-139],
   [127,37.5,-139],[84,37.5,-139],[70,45.2,-139],[53,45.2,-139],[27,45.2,-139],
   [26,36.5,-183],[30,28,-227],[36.2,23.5,endZ],
   [endX+9,23.5,endZ],[endX+6,23.5,endZ],[endX+2.6,24.21,endZ],
   [endX+.49,26.33,endZ],[endX,29.1,endZ],[endX,39,endZ]);
 }else{
  points.push([x,33.9,z],[x,39,z]);
  const outer=left?-1:1,side=outer*(aiom?209:leg?202.6:211.5),up=leg||aiom?59.2:70.4;
  const y=left?37.5:29.8,run=leg?-139.03:aiom?-159.5:-162;
  // Keep S6 A edge-on above the gap between DIMMs 14 and 15. Turn
  // behind the loose SATA head before entering the GPU side channel.
  if(!withRaid&&slot===6&&!leg){
   const gap=-184.87;
   points.push([x,60,86.6],[x,up,80],[x,up,72],[-163,up,72],[gap,up,72],[gap,up,65],
    [gap,up,52],[gap,up,-21],[gap,up,-65],[gap,up,-78],[gap,up,-92],[-193,up,-92],
    [side,up,-92],[side,up,-100]);
  }else points.push([x,up,86.6],[side,up,86.6],[side,up,52],[side,up,-21],[side,up,-92]);
  points.push([side,up-2,-116]);
  // Guide the A bundle between the two corner posts, above its B partner.
  if(aiom)points.push([side,44,-120],[199.6,y+5,-136],[199.6,y+5,-160],[167,y,run]);
  else if(leg)points.push([side,y+1,-125],[outer*201,y,run],[outer*185,y,run]);
  else points.push([side,up-8,-118],[outer*201,y+6,-128],[outer*197.3,y+4,-136],[outer*197.3,y+3,-152],[outer*197.3,y+2,-167],[outer*167,y,-168]);
  if(aiom){
   // The AIOM bundle crosses over the top edge of the vertical I/O riser.
   points.push([135,y,run],[100,y,run],[83,33,run],[70,45.1,run],[58,45.1,run],[41,45.3,run],[29,33.4,run],[17,y,run],[endX,y,run],[endX,20,-180],[endX,19.1,-191],[endX,19.1,-197],[endX,19.1,-207]);
  }else{
   const lane=endX+(leg?32:20);
   points.push([-125,y,run],[-58,y,run],[lane,y,run],[lane,y,-185],
    [lane,34.5,-211],[lane,27.6,endZ+21],[lane,23.5,endZ],
    [endX+12,23.5,endZ],[endX+6,23.5,endZ],[endX+2.6,24.21,endZ],
    [endX+.49,26.33,endZ],[endX,29.1,endZ],[endX,39,endZ]);
  }
 }
 lead(aiom?'aiom':'signal',mcioName(cpu,pair,leg),aiom?'JMCIO-RA1':'子板 S'+slot+' · '+'AB'[raid?0:leg],points,
 aiom?'AIOM 输入示例。MCIO ×8 接入主板后部的 JMCIO-RA1，RA2 留空。复接前查验原线签。':raid?'P1-PCIe5B 接到子板底面 J8A，为 S8 阵列卡提供 PCIe ×8 通道。按原机线签核对。':'这根 MCIO ×8 与同组另一根配对，为'+(slot===6?' CX-7':' GPU '+(slot<5?slot:slot-4))+' 提供 PCIe 5.0 ×16。A / B 为本例的分支标记。');
 harness.at(-1).slot=slot;
 harness.at(-1).below=slot===6||raid;
}
for(const cpu of [2,1])for(let k=1;k<=5;k++)for(let j=0;j<2;j++)signalRoute(cpu,k,j,k<5?k+(cpu===2?0:8):cpu===2?6:j?8:null);
for(let i=0;i<8;i++){
 const feed=i<4?i*2:i*2+2,[x,z]=gpuFeeds[feed],to=Ia[i]+12;
 lead('power','GPU_PWR'+(feed+1)+' / '+(feed+2),'H100 '+(i+1)+' · 16 针',gpuPowerRoute(x,z,to),'本例采用 CBL-PWEX-0962Y-30 型 Y 线。主板两个 8 针，卡端一个 12+4 针。GPU_PWR 对应手册的 JPWR。配对和线色仅作示意，按原机线号复核，勿混接 CPU 或背板电源。','gpu-'+(i+1));
 harness.at(-1).branch=[x,24,z+13];
}
// CBL-PWEX-1069 rev D. The folds and ties are illustrative. Cable colours
// and 1x4 connector pitch follow MNL-2614 §4.4 and the Supermicro parts list.
const trayColors=[0x232528,0xd42343,0xf0b630,0x1577bd];
function trayFanPath(i){
 const rear=!!(i&1),left=i>=6,cx=gh[3-(i>>1)]-40.3,u=fanHeaders[i]-cx,z=rear?119:177;
 const p=[[u,24,103.2],[u,28.2,103.2],[u,39,103.2]];
 if(!rear){
  const bend=[12,23,14.5,12][i>>1];
  p.push([u,49,109],[bend,49,109],[bend,49,136],[80,49,136],[80,30,136],
   [46,31,136],[46,31,149],[46,31,177],[0,40,177]);
 }else{
  const bend=[80,76,68,56][i>>1];
  p.push([u,39,115],[bend,39,115],[bend,39,133],[12,39,133],[12,20.5,132]);
  if(!left)p.push([42,23.5,132],[42,27,149],[42,27,166],[0,41,166],[0,41,145],[0,41,119]);
  else p.push([12,21,113],[49,21,113],[49,21,135],[17,21,135],[14,21,120],[0,25,119]);
 }
 p.push([0,56.15,z],[0,62,z]);
 return p.map(([x,y,d])=>[x+cx,y,d]);
}
for(let i=0;i<8;i++){
 const fan=[3,7,2,6,1,5,0,4][i];
 lead('fan','FAN'+(i+1),'风扇座 '+(fan+1),trayFanPath(i),'四芯风扇线束。模块向上脱离底部盲插座，插座和延长线留在风扇架上。图中座号和余线走向为示意，复接时按原机线签和防呆筋核对。');
}
for(let i=0;i<2;i++){
 lead('fan','FAN'+(i+9),'CPU '+(i+1)+' 散热风扇',coolerFanRoute(i),'四针 PWM 风扇线。握住插壳沿针脚方向拔出，脱离后移开线束。导线固定在风扇框下角，随散热器移出。走线为示意，复接时按原机线签核对。','sink-'+(i+1));
}
for(let i=0;i<2;i++){
 lead('power','BP_PWR'+(i+1),'背板电源 '+(i+1),bpRoute(i),'本例使用两条 CBL-PWEX-1142-60 双排 8 针线，主板第三个接口留空。走线和配对为示意，线色不代表针序。按原机线签复接，勿与 GPU 供电线混接。');
}
// One CBL-SAST-1272-100, with Slimline x4 plugs on both ends.
function slimRoute(){
 const route=[[-195,25,-100],[-195,34.5,-100],[-195,36.0,-100]];
 for(let k=1;k<=6;k++){
  const a=k*Math.PI/12,run=14*(1-Math.cos(a));
  route.push([-195-run*.44,36+14*Math.sin(a),-100+run*.9]);
 }
 // Rise above TB826, then pass outboard of the fan shelf's centre plate.
 route.push([-207,49,-74],[-209,44,-59],[-209,44,38],[-209.75,45,72],
   [-210.75,54,113],[-211.6,53.5,133],[-213,53.5,147],[-213,53.5,156],[-211,37,175],[-208,21,187],
   [-191,15,202],[-176,15,210],[-165,15,210],[-143,15,210],[-118,15,210],[-102,46,210],[-87,49,210],[0,50,214],[119,59,214],[143,66,214],[156,70,214]);
 for(let k=1;k<=6;k++){
  const a=k*Math.PI/12;
  route.push([156+15*Math.sin(a),70,229-15*Math.cos(a)]);
 }
 return route.concat([[171,70,230.5],[171,70,240]]);
}
lead('storage','SATA0–1 · Slimline ×4','背板 SlimSAS · 20–23',slimRoute(),'主板上的两路 SATA 共用一条 Slimline ×4 线。这里把它接到背板的 20–23 号端口组，示例仅启用 20、21 号位。具体盘位和线缆按原机核对。');
lead('control','JF1','TB826 · JP1',[
 [-207,24,21.46],[-212.45,34.3,62],[-212.45,34.3,68],[-211.75,30,80],
 [-207.75,28.5,87],[-207.75,28.5,91],[-204.7,28.5,128]
],'CBL-0071L 两端均为 16 位插头。JF1 的 1–16 脚接入插头，17、18 位无针，19、20 脚留在插头外。本例将 75 cm 排线的余量沿侧壁折返收好，具体走线以原机为准。');
// CBL-PWEX-1080-10. Clear the 9.6 mm nose by another 2 mm. The
// motherboard plug lifts independently of the horizontal STBY plug.
const standbyStroke=11.6;
function standbyRoute(a,d){
 // Spline controls in chassis coordinates, measured in mm. The two
 // strokes and their combined deflection leave the label below 07/08.
 // The last two terms take up mid-stroke slack to keep the four crimps
 // at 106/107.6 mm including the contact tails. Twist is in radians.
 const v=(home,lift,slide,both,bowA,bowB)=>home+lift*a+slide*d+both*a*d+bowA*a*(1-a)+bowB*d*(1-d);
 const z=standbyEnds[1][2]+6.6+28*d;
 return {points:[
  [-57.7,34.4+standbyStroke*a,-120.6],
  [-57.7,v(39,9.14,-.664,.816,3.367,-.261),-120.6],
  [-57.7,v(44.15,8.222,-.608,.713,3.352,-.272),-120.6],
  [-51,v(50.4,7.293,-.756,.971,2.116,-.358),v(-117.5,-3.262,.729,-.591,-4.284,.478)],
  [-33,v(50.4,-3.417,-3.275,3.293,-2.006,-.665),v(-112.352,-6.432,-2.69,2.598,2.914,.289)],
  [v(-17,12.147,7.271,-.763,.552,3.414),v(56.18178,11.162,2.208,-1.757,3.979,-.402),v(-107.776,-1.549,4.007,6.906,5.423,4.197)],
  [v(-5,6.87,3.569,-.627,1.438,6.482),v(59.966,-11.573,-.511,.175,7.185,1.277),v(-109,-7.594,14.037,4.646,8.95,.209)],
  [v(0,-3.334,5.55,-.584,5.47,4.393),v(57.1347,-6.616,-4.075,-.255,-2.541,.622),v(-114,-13.06,17.695,1.684,7.696,1.485)],
  [v(0,-4.716,5.943,-.044,-3.157,6.199),v(54.8,-3.1,-5.807,4.955,-.422,-1.301),v(-123,-7.043,19.301,-.637,-.239,3.679)],
  [0,54.8,z+v(5.8,-1.313,.995,-1.098,6.363,.949)],[0,54.8,z]
 ],near:v(-.4907,.5766,-.0317,.0087,.2585,.0397),far:v(-.0638,.5526,.6637,-.1429,-.218,.1123)};
}
lead('standby','JPW_STBY1','子板 STBY PWR',[standbyEnds[0],...standbyRoute(0,0).points,standbyEnds[1]],'CBL-PWEX-1080-10，双排 4 针 MiniFit，10 cm，16 AWG。线色和走线仅供辨认，复接时请核对原机线签和锁扣方向。');
// Storage-side links of the S8 upgrade. Numbering is independent of the
// host cable (20) and of the motherboard's two SATA lanes (41).
if(withRaid){
lead('array','J17 · C0 · SlimSAS ×8','背板 MCIO · NVMe 00–01',[raidPorts[0],[-2.94-11*Da,38.2,234.1]],
 '上层 44 号线。两路 PCIe ×4 经 U.2 适配线接入阵列卡，供 00、01 号 NVMe 盘使用。按背板核对引脚、侧带信号和固件。');
lead('array','J18 · C1 · SlimSAS ×8','SAS 扩展器 · 上行 A / B',[raidPorts[1],[-2.94-6*Da,64,240]],
 '下层 45 号线从 ×8 拆成两支 ×4，分别接到背板 SAS 扩展器的上行 A、B。02–23 号盘共享上行带宽，主板 SATA 口留空。');
harness.at(-1).branch=[-2.94-2*Da,69,240];
}else{
 // Two independent x8 MCIO cables. The former S6 B and S8 A host
 // connections are unpopulated, so each root port has exactly one owner.
 for(const [i,source] of [9,19].entries()){
  const {from,points}=harness[source],pair=i?'02–03':'00–01';
  lead('array',from,'背板 MCIO · NVMe '+pair,[points[0],[-2.94+(2*i-11)*Da,38.2,234.1]],
   '主板 '+from+' 经一根 MCIO ×8 线直连背板，分为两路 ×4，分别接入 '+pair+' 号 U.2 盘。');
  Object.assign(harness.at(-1),{direct:true,pair});
 }
 harness[8].desc='本例只接 S6 A，CX-7 使用 PCIe ×8。P2-PCIe5B 经 44 号线直连 00、01 号盘。';
}
// Keep the socket numbers stable across variants, including gaps.
const activeHarness=harness.filter(h=>withRaid?h.id!=='wire-41':!['wire-10','wire-20'].includes(h.id));
Nr.push({kind:'wire',name:'内部线缆',count:activeHarness.length,ids:activeHarness.map(h=>h.id),fixed:true,spec:'信号 · 供电 · 风扇 · 前面板',description:'',tip:'此处展示一套教学线序，实机以线标、板卡版本及厂商线表为准。逐根对照两端，不能只按颜色插线。板间接插件与电源盲插座不计作软线。'});
// Both halves share the same shoulder datum. A vacant board socket has no
// training target. Use the endpoint itself so A and B cannot be interchanged.
function tagTerminal(group){
 const {x,y,z}=group.position;
 const same=v=>Math.abs(x-v[0])<.005&&Math.abs(y-v[1])<.005&&Math.abs(z-v[2])<.005;
 for(const h of activeHarness){
  const key=same(h.points[0])?'a':same(h.points.at(-1))?'b':h.branch&&same(h.branch)?'branch':null;
  if(key)return group.userData.terminal=h.id+'/'+key;
 }
}
// A ray can pass between exposed pins or all the way through a slot.
// Store the opening in its support's frame, before the housing is batched
// into the support. +Z points out of the opening, toward the mating plug.
const harnessSockets=new Map();
function registerSocket(g,width,height,depth=0,key=g.userData.terminal??tagTerminal(g)){
 if(!key)return;
 g.userData.terminal=key;
 g.updateMatrix();
 harnessSockets.set(key,{owner:g.parent,local:g.matrix.clone().invert(),width,height,depth});
 return key;
}
function leadName(i){return harness[i-1].from}
function wireInfo(i){
 const h=harness[i-1];return '<div class="pathlabel"><b>'+h.from+'</b> → <b>'+h.to+'</b></div>'+h.desc;
}
function tube(parent,path,color,radius,segments=36){
 const curve=new Qa(path.map(p=>new I(...p)));
 return sl(parent,new Zr(curve,segments,radius,7,false),kt(color,.11,.61),0,0,0);
}
// Turn a loose plug around its own shoulder. The jacket follows the same
// rigid turn close to the crimp and eases back to the interpolated run.
// The correction is zero at both endpoints, including after a reverse seek.
function wireTipFrame(carrier,turn){
 const from=new I(),v=new I(),dst=new I();
 let blend=0;
 return {
  align(t,origin,rest,rise=0){
   blend=t;from.copy(origin);from.y+=rise;
   carrier.quaternion.identity().slerp(turn,t);
   carrier.position.lerpVectors(from,rest,t).sub(v.copy(origin).applyQuaternion(carrier.quaternion));
  },
  follow(point,weight){
   if(!weight||!blend||blend===1)return;
   v.copy(point).sub(from);
   dst.copy(v).applyQuaternion(turn);
   dst.lerp(v,1-blend);
   point.addScaledVector(v.applyQuaternion(carrier.quaternion).sub(dst),weight/(1-blend));
  }
 };
}
// Lay an articulated cable along +X. Interpolate the tangent directions
// and integrate fixed-length links. Blending the vertex positions instead
// would collapse a return bend or stretch a short chord across the desk.
// Both moulded ends get the same displacement as their terminal rings.
function unfoldSleeve(line,flat,targetA,targetB,offsetA,offsetB){
 const first=line[0],last=line.at(-1),step=new I(),previous=new I();
 const a=offsetA.lerpVectors(first,targetA,flat),b=offsetB.lerpVectors(last,targetB,flat);
 const center=new I().addVectors(a,b).multiplyScalar(.5);
 previous.copy(first);first.set(0,0,0);
 for(let i=1;i<line.length;i++){
  const next=line[i];
  step.subVectors(next,previous);previous.copy(next);
  const r=Math.hypot(step.y,step.z),length=Math.hypot(step.x,r);
  const angle=Math.atan2(r,step.x)*(1-flat);
  const s=length*Math.sin(angle)/(r||1);
  next.set(length*Math.cos(angle),r?step.y*s:length*Math.sin(angle),step.z*s).add(line[i-1]);
 }
 center.addScaledVector(last,-.5);
 for(const p of line)p.add(center);
 a.sub(first).negate();b.sub(last).negate();
}
function finishWireShape(mesh){
 const geo=mesh.geometry;
 mesh.userData.pickRanges=null;
 geo.attributes.position.needsUpdate=true;
 geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
}
const flexWires=[];
function flexTail(){
 // The two CPU banks can move concurrently, one layer at a time.
 const folds=[null,null];
 for(const h of harness)if(h.relief)folds[h.foldX>0?1:0]=h;
 for(const a of flexWires){
  const link=joints.get(a.id),value=link.pose??link.t;
  if(a.yFeed){
   const u=a.yFeed[0].position.y-24,v=a.yFeed[1].position.y-24;
   const fold=a.park?null:folds[a.lane>0?1:0];
   if(value===a.last&&a.a===u&&a.b===v&&a.flat===a.park&&a.fold===fold&&a.relief===fold?.relief)continue;
   a.fold=fold;a.relief=fold?.relief;
   a.a=u;a.b=v;a.flat=a.park;
  }else if(value===a.last)continue;
  a.last=value;
  a.bend(link.g.position.clone().sub(a.home),link.g.rotation.y,a.a,a.b,a.flat,a.fold);
 }
}
// Dynamic round conductors share their buffers across plug motion and reverse seeks.
function writeStrand(mesh,line,radius,rings){
 const n=line.length-1,U=new I(),T=new I(),V=new I(),A=new I();
 const geo=mesh.geometry,{position:pos,normal}=geo.attributes;
 U.set(0,0,1);
 for(let k=0;k<=n;k++){
  T.subVectors(line[Math.min(n,k+1)],line[Math.max(0,k-1)]).normalize();
  if(Math.abs(T.dot(U))>.999)U.set(Math.abs(T.x)<.9?1:0,Math.abs(T.x)<.9?0:1,0);
  V.crossVectors(T,U).normalize();U.crossVectors(V,T);const q=line[k];
  for(let m=0;m<=rings;m++){
   const idx=k*(rings+1)+m,angle=-m*2*Math.PI/rings;
   A.copy(U).multiplyScalar(Math.cos(angle)).addScaledVector(V,Math.sin(angle));
   pos.setXYZ(idx,q.x+radius*A.x,q.y+radius*A.y,q.z+radius*A.z);
   normal.setXYZ(idx,A.x,A.y,A.z);
  }
 }
 mesh.userData.pickRanges=null;pos.needsUpdate=normal.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();
}
// SNK-P0084AP4. The four leads leave the fixed lower corner of the fan.
// Wire colours follow MNL-2614 §4.4. Routing and mirrored exits are illustrative.
function coolerFanRoute(i){
 const d=i?-1:1;
 return [[207*d,24,i?60:74],[201*d,43,68],[177*d,47,67.3],[152*d,47,68.8],
  [141*d,46,65.7],[138*d,44,58],[136*d,41.72,49],[135.6*d,41.57,42],[135.6*d,41.57,36.9]];
}
function coolerFanPlug(g){
 // Match the 1×4 board header (2.5 pitch). The pins enter four open pockets.
 const resin=0xf0ebdb,edge=0xd6d0bc;
 const profile=new Zs();
 profile.moveTo(-5.16,-2.03);profile.lineTo(5.16,-2.03);profile.lineTo(5.16,2.03);profile.lineTo(-5.16,2.03);profile.closePath();
 for(let j=0;j<4;j++){
  const x=2.5*(j-1.5),h=new Gs();
  h.moveTo(x-.86,-.89);h.lineTo(x-.86,.89);h.lineTo(x+.86,.89);h.lineTo(x+.86,-.89);h.closePath();profile.holes.push(h);
  C(g,0x37352f,x,0,-1.28,1.75,1.81,.22);
  for(const side of xe)C(g,0xb9a779,x+.397*side,0,-1.976,.156,1.23,1.308);
  C(g,0x6b6557,x,0,3.26,1.75,1.81,.32);
  C(g,0x6c685f,x,2.032,.03,1.09,.056,1.82);
  C(g,0xb4a589,x,2.069,.31,.85,.048,.89);
 }
 sl(g,new vs(profile,{depth:6.74,bevelEnabled:false}),resin,0,0,-2.86);
 for(const x of [-4.74,2.37])C(g,edge,x,-2.45,.51,.77,1.05,5.94,.12);
 C(g,edge,-1.18,-2.67,2.94,7.78,.68,1.07,.13);
 C(g,edge,-1.18,-2.234,-1.86,6.32,.46,.87,.1);
 for(const sign of xe)C(g,edge,sign*4.74,0,3.65,.8,4.26,.62,.13);
}
function drawCoolerFan(g,h){
 const [start,...route]=h.points,end=route.at(-1),side=Math.sign(start[0]);
 const outlet=Xe(g,...end);
 // Strain relief under the stationary flange, behind the guard and clear of the driver.
 C(outlet,0x21252a,0,.13,-1.77,4.5,3.16,3.62,.47);
 C(outlet,0x363a40,0,.12,-.4,4.17,3.26,1.06,.21);
 C(outlet,0x16191c,0,0,.11,3.28,3.09,.15,.07);
 const n=90,rings=7,radius=.56;
 const wires=[0x25272b,0xc33038,0xe9bd26,0x2575bb].map(col=>{
  const geo=new Zr(new Qa([new I(),new I(0,1,0)]),n,radius,rings,false);
  const mesh=sl(g,geo,kt(col,.05,.45),0,0,0);mesh.userData.joint=true;return mesh;
 });
 // The fan-side bend is clear of the PCIe and SAS looms even after
 // the coolers have swapped sockets. Read a live ring after deformation.
 g.userData.leadPoint=point=>{
  const strand=wires[1],pos=strand.geometry.attributes.position;
  const start=Math.round(n*5/6)*(rings+1),q=new I();
  point.set(0,0,0);
  for(let i=0;i<rings;i++)point.add(q.fromBufferAttribute(pos,start+i));
  return strand.localToWorld(point.multiplyScalar(1/rings));
 };
 // Two passes of corner cutting keep the straight entry tangents and soften the turns.
 const smooth=pts=>{
  for(let j=0;j<2;j++){
   const line=[pts[0]];
   for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i];line.push(a.clone().lerp(b,.25),a.clone().lerp(b,.75));
   }
   line.push(pts.at(-1));pts=line;
  }
  return pts;
 };
 let length=0,last=-1,rest=0,tuck=0,bend=0;
 function flex(p,t,yaw=0){
  if(t===last)return;last=t;
  const x=p.x*side,y=p.y,z=p.z,fwd=66.15-z;
  const path=height=>smooth([
    new I(p.x,y+3.36,z),new I(p.x,y+5.76,z),
    new I((x-2.07)*side,y+10.8,z+.09*fwd),
    new I((x-4.65)*side,y+13.7,z+.64*fwd),
    new I((x-10.5)*side,y+16.8,66.15),
    new I((x-17)*side,47+height*.68,67.4),new I((x-30)*side,47+height,67.6),
    new I((153-(207-x)*.18)*side,47+height*.75,68.6),
    new I(141*side,46+height*.19,65.7),...route.slice(4).map(q=>new I(...q))
  ]);
  const span=ps=>ps.reduce((d,q,i)=>i?d+q.distanceTo(ps[i-1]):0,0);
  // Loose wire rises into an arch as the plug is drawn clear. Preserve its length.
  if(!length)length=span(path(0));
  let lo=0,hi=55;
  if(t)for(let j=0;j<10;j++){
   const mid=(lo+hi)/2;if(span(path(mid))<length)lo=mid;else hi=mid;
  }
  const points=new Qa(path(lo)).getSpacedPoints(n),strand=wires.map(()=>[]);
  points[1].set(p.x,y+3.36+length/n,z);
  const U=new I(0,0,1),V=new I(),T=new I(),A=new I(),B=new I();
  for(let k=0;k<=n;k++){
   T.subVectors(points[Math.min(n,k+1)],points[Math.max(0,k-1)]).normalize();
   V.crossVectors(T,U).normalize();U.crossVectors(V,T).normalize();
   const arc=length*k/n,wrap=Ze(arc,1.1,12.9),angle=side*10.8*Ze(arc,10,length-3.5)+yaw*(1-Ze(arc,5,length*.51));
   A.copy(U).multiplyScalar(Math.cos(angle)).addScaledVector(V,Math.sin(angle));
   // Keep both end frames stationary in their respective fittings.
   if(k===0)A.set(Math.sin(yaw),0,Math.cos(yaw));
   const lock=Ze(arc,length-18,length-2);
   if(lock)A.lerp(new I(.7071*side,-.7071,0),lock).normalize();
   B.crossVectors(T,A).normalize();
   for(let j=0;j<4;j++){
    const a=(1.5-j)*2.5*(1-wrap)+[1,0,0,-1][j]*wrap;
    const b=[0,1,-1,0][j]*wrap;
    strand[j].push(points[k].clone().addScaledVector(A,a).addScaledVector(B,b));
   }
  }
  for(const [j,mesh] of wires.entries())writeStrand(mesh,strand[j],radius,rings);
 }
 const plug=joint(g,h.device+'/plug',...start,(node,t)=>{
  // Clear the pins vertically first. Keep the housing inside the BP / SATA leads.
  node.position.y+=2.75*Ze(t,0,.22)+13.25*Ze(t,.29,.74);
  // The cooler stays upright on the mat. Lower only the free housing
  // until it rests beside the base, retaining the fixed fan outlet.
  node.position.y-=13.17*rest*t;
  node.position.x-=side*(4.9*Ze(t,.16,.46)+(side>0?17.1:12.1)*Ze(t,.64,1));
  node.position.z+=(68.75-start[2])*Ze(t,.26,.64);
  // Quarter-turn the free FAN9 plug through the gap behind P1-PCIe5B.
  node.rotation.y=side>0?Math.PI*.5*Ze(t,.68,.94):0;
  if(side>0)node.position.z-=2.05*Ze(t,.91,1);
  node.position.x+=12*tuck*t;
  node.position.z-=6*bend*t;
  flex(node.position,t,node.rotation.y);
 });
 coolerFanPlug(harnessFrame(plug,true));flex(plug.position,0);
 h.restCooler=(value,rise)=>{
  // On the direct system the S6 A ribbon follows the DIMM gap. Draw the
  // loose FAN10 housing inward first, then turn it past the DIMM latches.
  const shift=!withRaid&&side<0?Ze(rise,0,12)*(1-Ze(rise,44,95)):0;
  const turn=shift*Ze(rise,9,18);
  if(value===rest&&tuck===shift&&bend===turn)return;
  tuck=shift;bend=turn;
  rest=value;last=-1;
  const link=joints.get(h.device+'/plug');
  link.apply(link.pose);
 };
 target(plug,h.id+'/a',0,0,0);target(g,h.id+'/b',...end);
}

function drawHarness(parts,body){
 for(const h of activeHarness){
  const index=Number(h.id.slice(5))-1;
  const g=makePart(parts,h.id),pts=h.points,start=pts[0],end=pts.at(-1);
  if(h.type==='standby'){standbyBundle(g,h);continue}
  if(h.type==='array'){raidHarness(g,h);continue}
  if(h.type==='storage'){slimHarness(g,h);continue}
  if(h.from.startsWith('BP_PWR')){bpBundle(g,h);continue}
  if(h.type==='fan'&&!h.device){trayHarness(g,h,body);continue}
  if(h.device?.startsWith('sink-')){drawCoolerFan(g,h);continue}
  const isGPU=h.device?.startsWith('gpu'),signal=h.type==='signal'||h.type==='aiom';
  if(isGPU){
   const bundle=Xe(g);bundle.userData.joint=true;
   const feed=gpuFeedPair(g,h);
   const cable={id:h.device+'/plug',home:new I(...end),last:0,bend:gpuPowerBundle(bundle,h),yFeed:feed,a:0,b:0,park:0,flat:0,lane:h.points[4][0]};
   flexWires.push(cable);
   h.poseY=t=>{cable.park=t};
  }
  if(h.type==='control'){panelBundle(g,h);continue}
  if(signal){
    if(h.type==='signal'&&!h.below)gpuRibbon(g,h,index);
    else mcioBundle(g,h);
  }
  const source=isGPU?null:harnessFrame(Xe(h.cpuHead||g,...start),signal);
  if(signal)mcioTail(source,true,index);
  if(signal)target(h.cpuHead||g,h.id+'/a',start[0]+2.55,start[1]+1.42,start[2]+5.8);
  if(isGPU){
   const head=Xe(g);head.userData.joint=true;h.powerHead=head;
   const plug=joint(head,h.device+'/plug',...end,(u,t)=>{
    // Withdraw squarely. Only after the pins clear, carry the sleeve and
    // upper return sideways together, leaving room for the SP5 lift.
    const lift=Ze(t,.57,1),turn=u.rotation.y=gpuParkAngle*lift;
    u.position.z+=13*Ze(t,0,.57);
    u.position.y+=3.25*lift;
    if(turn)gpuFold(u.position,end[0]-1.18,turn,13);
    joints.get(h.device+'/clip')?.apply();
   });
   hpwrTail(plug,h.device);
   target(plug,h.device+'/plug',-4.99,5.6,-2.8);
  }else{
   const b=Xe(h.ioHead||g,...end);
   if(signal){if(h.below){b.rotation.x=Math.PI/2;b.rotation.z=Math.PI/2}mcioTail(b,false,index)}
  }
  if(isGPU)target(joints.get(h.device+'/plug').g,h.id+'/b',-4.99,5.6,-3.83);
  else if(signal){
   const below=h.below;
   target(h.ioHead||g,h.id+'/b',end[0]+(below?-2.55:h.type==='signal'&&index%2?11.28:5.8),end[1]+(below?-1.42:2.55),end[2]+(below?5.8:1.42));
  }
 }
}
// Connector-local +Z always points toward the bundle. Small details batch with
// the static part, or with the moving plug and its independently movable latch.
function harnessFrame(parent,longitudinal=false,point=[]){
 const g=Xe(parent,...point);g.rotation.x=-Math.PI/2;if(longitudinal)g.rotation.z=Math.PI/2;return g;
}
function tailStrand(g,color,x,y,z,X,Y,Z,r){
 const d=new I(X-x,Y-y,Z-z),len=d.length();
 const wire=yt(g,color,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,'y',6);
 wire.quaternion.setFromUnitVectors(new I(0,1,0),d.normalize());
}
// CBL-PWEX-1142-60. The two banks are 3 mm pitch. The exposed ribbon
// has four yellow and four black leads. Colour is for identification only.
function bpRoute(i){
 const z=-87-19*i,x=i?-2:138;
 const route=i?
    [[204,48,z,14.5],[212.55,48,-72,20],[214,48,-43,29],[214,48,0,30],
     [214,39,57,40],[214,39,109,31],[214,16,144,25],[214,16,193,37],
     [-20.9,16,193,10.7],[-20.9,16,215,9.31],[-2,16,215,9.3]]:
    [[204,42.8,z,12.3],[204,42.8,-70,21],[211.45,37,-38,27],[211.45,37,92,36],
     [211.45,34,166,32],[211.45,34,197,14],[42,34,197,10.4],[42,34,218,10.4],
     [60,34,218,29],[111,16,218,28],[138,16,218,10.6]];
 return [[204,24,z],[204,28.44,z],...route,[x,16,230.86],[x,16,235.3]];
}
// The plug datum is the mating shoulder. Local +Z faces the cable, +Y the catch.
function bpSocket(g){
 registerSocket(g,13.84,7.69);
 const shell=0x25292e,face=0x363a40,contact=kt(0xc2b587,.64,.35);
 C(g,shell,0,0,-7.18,13.84,7.69,3.64,.19);
 for(const d of xe){
  C(g,shell,d*6.56,0,-2.7,.72,7.68,5.38);
  C(g,shell,0,d*3.46,-2.7,12.40,.76,5.38);
  C(g,face,d*6.56,0,-.41,.76,7.69,.73);
  C(g,face,0,d*3.46,-.41,12.40,.8,.73);
  for(let j=0;j<4;j++){
   const u=3*(j-1.5),v=d*1.5;
   C(g,0x101215,u,v,-5.31,2.74,2.74,.17);
   C(g,contact,u,v,-3.33,.62,.60,4.02,.065);
  }
 }
 // Stop on the latch side. The plug hook rests just behind its square face.
 C(g,face,0,4.04,-1.44,2.81,.54,1.17,.08);
 C(g,face,0,3.91,-.56,2.81,.46,.94,.07).rotation.x=.3;
}
function bpPlug(g,rocker){
 const shell=0x2c3035,edge=0x41454a,metal=kt(0xbfc2bb,.72,.29);
 const holes=[];
 for(const d of xe)for(let j=0;j<4;j++){
  const x=3*(j-1.5),y=d*1.5;
  holes.push([x,y,2.34,2.34]);
  const s=1.29,b=.54;
  // The two clipped corners are visible from the open end of each tube.
  const key=[[-s,-s],[s,-s],[s,s-b],[s-b,s],[-s+b,s],[-s,s-b]].map(([u,v])=>[u,d*v]);
  netSheet(g,shell,x,y,-2.35,key,[[0,0,1.55,1.52]],[],4.72);
  C(g,metal,x,y-.59,-2.08,1.25,.16,3.66);
  for(const f of xe)C(g,metal,x+f*.40,y,-2.08,.18,1.05,3.66);
  C(g,0x15171b,x,y,4.21,2.36,2.36,.51);
 }
 netSheet(g,shell,0,0,2.35,[[-6.35,-3.11],[6.35,-3.11],[6.35,3.11],[-6.35,3.11]],holes,[],4.70);
 for(const d of xe){
  C(g,edge,4.74*d,3.34,4.26,3.2,.56,.88,.08);
  C(g,edge,1.22*d,3.87,1.14,.69,1.59,1.39,.08);
 }
 C(rocker,shell,0,4.79,.77,3.68,.74,7.68,.11);
 C(rocker,edge,0,4.29,-2.66,3.49,.79,1.02,.09);
 C(rocker,edge,0,5.41,4.14,3.76,.83,.95,.1).rotation.x=.18;
}
function bpBundle(g,h){
 const second=h.from==='BP_PWR2',points=h.points.slice(1,-1).map(p=>p.slice());
 // Lift the second lead outboard as it bends over the first plug.
 if(second)points[0][0]=points[1][0]=212.55;
 const spine=[new I(...points[0])];
 function line(b){
  const a=spine.at(-1),length=a.distanceTo(b);if(length<1e-5)return;
  const n=Math.ceil(length/1.75);
  for(let j=1;j<=n;j++)spine.push(a.clone().lerp(b,j/n));
 }
 // The two folds ahead of the tray store the excess of the 60 cm harness.
 for(let k=1;k<points.length-1;k++){
  const p=new I(...points[k]),a=p.clone().sub(new I(...points[k-1])),b=new I(...points[k+1]).sub(p);
  const A=a.length(),B=b.length();a.normalize();b.normalize();
  const axis=a.clone().cross(b),angle=Math.atan2(axis.length(),a.dot(b));
  if(angle<.001)continue;
  const slope=Math.tan(angle/2),r=Math.min(points[k][3],(k===1||k===points.length-2||second&&k===8 ? .93 : .499)*Math.min(A,B)/slope);
  const start=p.clone().addScaledVector(a,-r*slope),n=Math.ceil(angle/.102);
  const centre=axis.normalize().clone().cross(a).multiplyScalar(r).add(start);
  line(start);
  for(let j=1;j<=n;j++)line(start.clone().sub(centre).applyAxisAngle(axis,angle*j/n).add(centre));
 }
 line(new I(...points.at(-1)));
 const up=new I(0,1,0),end=spine.length-1,arc=[0],lanes=Array.from({length:8},()=>[]);
 for(let k=1;k<=end;k++)arc.push(arc.at(-1)+spine[k].distanceTo(spine[k-1]));
 for(let k=0;k<=end;k++){
  const p=spine[k],t=spine[Math.min(end,k+1)].clone().sub(spine[Math.max(0,k-1)]).normalize();
  const side=t.clone().cross(up);
  if(side.lengthSq()<1e-8)side.set(-1,0,0);else side.normalize();
  const width=side.clone().cross(t),dist=Math.min(arc[k],arc[end]-arc[k]);
  // Separate the two rows before bringing them into the same plane.
  const spread=Ze(dist,23,45),flat=Ze(dist,42,58),pitch=3-.98*spread;
  const q=p.clone();
  if(second)q.x-=8.55*(1-Ze(arc[k],1,30));
  for(let j=0;j<8;j++){
   const d=j<4?-1:1;
   lanes[j].push(q.clone().addScaledVector(width,(j%4-1.5)*pitch+d*4.04*spread).addScaledVector(side,d*1.5*(1-flat)));
  }
 }
 // A single paper label lies inside a clear wrap on the flat section.
 const label=Xe(g,second?214:211.45,second?39:37,second?82:7);
 const tag=Ks(37,16,11,c=>{
  c.fillStyle='#eeeee8';c.fillRect(0,0,37,16);
  c.fillStyle='#292b2c';c.textAlign='center';
  for(let j=0;j<91;j++)c.fillRect(3.5+j*.33,1.03,.095+.067*((j*17+j*j)%5),3.32);
  c.font='1.86px monospace';c.fillText('672042478972',18.5,6.56);
  c.font='bold 2.09px sans-serif';c.fillText('SUPER MICRO',18.5,9.02);c.fillText('CBL-PWEX-1142-60',18.5,11.80);
  c.font='1.98px sans-serif';c.fillText('Rev 1.00  8A  CHN',18.5,14.54);
 });
 C(label,0xd6d7d1,-.984,0,0,.18,16,37);
 sl(label,new gn(37,16),tag,-1.082,0,0).rotation.y=-Math.PI/2;
 const film=kt(0xb9bdba,.08,.26).clone();film.transparent=true;film.opacity=.19;film.depthWrite=false;
 C(label,film,0,0,0,2.25,16.17,37.9,.51);
 bpMovingEnds(g,h,lanes,label);
}
// Distinct clearances at the overlapping horizontal returns. Position is
// measured from the detached plug pose. X goes across the motherboard.
const yClearPaths=[
 [[0,20,-20]],
 [[2,12,-6],[4,14,-6],[6,14,-12],[2,20,-18]],
 [[8,6,-12],[8,6,-14],[2,16,-22]],
 [[4,0,-10],[8,4,-14],[8,6,-16],[0,35,-23]],
 [[-4,12,-12]],
 [[3,0,-12],[4,3,-15],[0,35,-23]],
 [[6,16,-16],[2,20,-20]],
 [[6,14,-16],[6,15,-18],[4,16,-18],[0,35,-23]]
];
function moveYLead(h,w,t){
 const path=[[0,0,0],...yClearPaths[+h.id.slice(5)-21],[0,140,-23],[0,183,-23]];
 const lengths=path.slice(1).map(([x,y,z],i)=>Math.hypot(x-path[i][0],y-path[i][1],z-path[i][2]));
 let s=t*lengths.reduce((a,b)=>a+b,0);
 for(let k=1;k<path.length;k++){
  const [x,y,z]=path[k-1],next=path[k],dx=next[0]-x,dy=next[1]-y,dz=next[2]-z;
  const d=lengths[k-1];
  if(s<=d||k===path.length-1){
   const u=Math.min(1,s/d);
   w.x+=x+u*dx;w.y+=y+u*dy;w.z+=z+u*dz;
   return;
  }
  s-=d;
 }
}

// Supermicro CBL-PWEX-0962Y-30, IT Creations 153980 views 0–4.
// One independent three-pair loom per 8-position plug. The last strip of
// woven tape at the card covers both combs. This is an exterior model only.
const gpuParkAngle=-1.16;
function gpuFold(p,x0,turn,pull){
 // Rotate about the vertical riser, taking in 6*(1-cos) mm of slack.
 const c=Math.cos(turn),s=Math.sin(turn),x=p.x-x0,z=p.z+86-pull;
 p.x+=(c-1)*x+s*z;
 p.z+=(c-1)*(z+6)-s*x;
}
function gpuPowerRoute(x,z,to){
 // Stay behind the fully raised SP5 force frame, then return above
 // the T20 screw. The turn has a straight lead-in before the GPU boot.
 const outer=Math.abs(to)>165,s=x<0?1:-1,u=to-1.18,w=s*65+(u-x)*.47,a=x+w;
 const b=to>-160&&to<-120?-4:0;
 const lane=({'-154':-149,'-134':-118,'-114':-107,'-94':-81,74:57,94:86,114:99,134:123})[x];
 return [[x,24,z],[x,28.4,z+6.5],[x,34,z+6.5],
  [x,47.9,-124.2],[lane,50.9,-118],[lane,51,-99],
  [lane,51,-89.5],[lane,56.8,-81.1],[lane,73,-81.3],
  [lane+(a-lane)*.59,83,-83.6],[(a+u)*.5,95,-85.6],
  [u+(a-u)*(outer ? .115 : .15),107,-86.1],[u+b,120.7,-87.68],
  [u+b,129.4,-85.6],[u+b,132.35,-79.4],[u+b,132.2,-75.8],
  [u+b,132.2,-70],[u+b,135.05,-63.1],[u+b,142,-60.2],
  [u+b*.8,148.95,-63.1],[u+b*.12,151.8,-70],
  [u,150,-77.85],[u,150,-78.4],
  [u,150,-79.7],[u,150,-81.7],[to,150,-84]];
}
function gpuPowerLoom(h){
 const points=h.points.slice(1,-1).map(p=>new I(...p)),axis=new I(1,0,0);
 // Sample the cubic B-spline and its tangent together. U and V span
 // the local cross-section, including the return bend by the card.
 const knot=n=>points[Math.max(0,Math.min(n,points.length-1))];
 const lanes=[],steps=(points.length-1)*5;
 for(const side of xe)for(const pair of [-1,0,1])for(const row of xe)lanes.push({side,pair,row,path:[]});
 for(let k=0;k<=steps;k++){
  const v=k/5,j=Math.floor(v),t=v-j,r=1-t,A=knot(j-1),B=knot(j),C=knot(j+1),D=knot(j+2);
  const here=A.clone().multiplyScalar(r*r*r/6).addScaledVector(B,(4-6*t*t+3*t*t*t)/6).addScaledVector(C,(1+3*t+3*t*t-3*t*t*t)/6).addScaledVector(D,t*t*t/6);
  const T=A.clone().multiplyScalar(-r*r).addScaledVector(B,3*t*t-4*t).addScaledVector(C,1+2*t-3*t*t).addScaledVector(D,t*t).normalize(),U=new I().crossVectors(T,axis).normalize(),V=new I().crossVectors(U,T);
  if(!k)here.copy(points[0]);if(k===steps)here.copy(points.at(-1));
  here.y-=.1*Ze(v,19,21);
  const narrow=Ze(v,.44,2.7),fan=Ze(v,17.3,19.6),end=Ze(v,17.3,19.6);
  const angle=Math.PI/2*Ze(v,6.6,10),c=Math.cos(angle),s=Math.sin(angle);
  const pitch=3-.54*narrow+.56*fan,span=1.5-.27*narrow+.33*fan;
  const turn=Ze(v,10,13)*(1-Ze(v,17.3,19.6));
  for(const {side,pair,row,path} of lanes){
   const du=side*(6.5-2.12*narrow+.15*end-.91*turn)+pair*(pitch-.19*turn)*s+row*span*c*side;
   const dv=side*1.5*(1-narrow)+pair*pitch*c*side-row*span*s;
   const p=here.clone().addScaledVector(U,du).addScaledVector(V,dv);
   // Give each conductor a tangent half-circle and a straight run into the sleeve.
   if(v>13.35&&v<=21){
    const bottom=side*3.120+pair*2.08,top=side*4.53+pair*3.02;
    const y=131.7+bottom,r=(149.9-top-y)/2,z=-70.7+0.13*bottom;
    const theta=Math.PI*Math.max(0,Math.min(1,(v-15)/4)),mix=Ze(v,13.35,15);
    const run=v<15?(v-15)*5:v>19?(v-19)*(-78.525-z)/2:0;
    p.y+=(y+r*(1-Math.cos(theta))-p.y)*mix;
    p.z+=(z+r*Math.sin(theta)+run-p.z)*mix;
    const exit=points.at(-1).x,entry=points[14].x;
    const f=Ze(v,bottom<0&&entry!==exit?17.55:14.5,19);
    p.x+=(entry+(exit-entry)*f-row*(1.23+.33*f)-p.x)*mix;
   }
   // Match the 7.6 mm RDIMM spacing. Keep the outer looms clear
   // of the vertical travel of P1-K1 and P2-D1 / P2-C1.
   if(Math.abs(h.points.at(-1)[0])>165){
    const left=h.points[0][0]<0,mid=left?-177:188.4;
    const x=mid-row*(left ? .976 : 3.05);
    p.x+=(x-p.x)*Ze(v,10.04,11.83)*(1-Ze(v,15.9,19));
   }
   path.push(p.toArray());
  }
 }
 return lanes;
}
// White stock and artwork from the photographed label, scaled to fit the
// straight section under the card. The displayed barcode is illustrative.
let yWrapMaterial;
function gpuWrapLabel(){
 return yWrapMaterial??=Ks(15.45,7.55,24,c=>{
  c.fillStyle='#edeae0';c.fillRect(0,0,15.45,7.55);c.fillStyle='#22252a';
  for(let j=0;j<74;j++)if(j%8!==4)c.fillRect(.48+j*.195,.43,[.06,.11,.08,.16,.08][j%5],1.59);
  c.font='bold 1.22px monospace';c.fillText('UPC:672042510733',.51,3.55);
  c.fillText('SUPER MICRO COO:CHN',.51,5.06);
  c.font='bold 1.34px monospace';c.fillText('CBL-PWEX-0962Y-30',.51,6.82);
 });
}

function gpuPowerBundle(g,h){
 const lanes=gpuPowerLoom(h),n=lanes[0].path.length,rings=7,count=n*rings*lanes.length;
 const geo=new Ye(),pos=new Fe(new Float32Array(count*3),3),normal=new Fe(new Float32Array(count*3),3),rgb=new Fe(new Float32Array(count*3),3);
 const index=[],mat=kt(0xffffff,.08,.53).clone();mat.vertexColors=true;
 // Let the return take up the last tenth of the pull before the boot.
 // Cache both poses here so each strand only interpolates during motion.
 const shift=Array.from({length:n},(_,k)=>{
  const v=k/5,draw=.9*Ze(v,11,16.4)+.1*Ze(v,17.2,19.2);
  return [Ze(v,11,14),draw,Ze(v,5.83,7.3)-Ze(v,7.3,10),Ze(v,10.35,13.95)-draw];
 });
 const cs=Array.from({length:rings},(_,i)=>[Math.cos(2*Math.PI*i/rings),Math.sin(2*Math.PI*i/rings)]);
 for(const [i,lane] of lanes.entries()){
  // Jacket colours follow the photographed sample, not an electrical pinout.
  const tone=new Qt(lane.row>0?0xe8b631:0x24252a);
  lane.base=lane.path.map(p=>new I(...p));lane.path=lane.base.map(p=>p.clone());
  for(let k=0;k<n;k++)for(let j=0;j<rings;j++){
   const a=(i*n+k)*rings+j,b=(i*n+k)*rings+(j+1)%rings;
   if(k>=104)rgb.setXYZ(a,.017,.018,.021);else rgb.setXYZ(a,tone.r,tone.g,tone.b);
   if(k<n-1)index.push(a,b,a+rings,a+rings,b,b+rings);
  }
 }
 geo.setAttribute('position',pos);geo.setAttribute('normal',normal);geo.setAttribute('color',rgb);geo.setIndex(index);
 const bundle=sl(g,geo,mat,0,0,0);
 const ranges=[];
 for(let i=0;i<lanes.length;i++)for(let k=0;k<n-1;k+=6){
  const len=Math.min(6,n-1-k);
  ranges.push({box:new ln(),first:(i*n+k)*rings,last:(i*n+k+len+1)*rings,
               start:(i*(n-1)+k)*rings*6,count:len*rings*6});
 }
 bundle.userData.pickRanges=ranges;
 const T=new I(),U=new I(),V=new I();
 const middle=Array.from({length:n},(_,k)=>lanes.reduce((s,row)=>s+row.base[k].x,0)/lanes.length);
 const wraps=[];
 // These stations cover the flexible return, before the taped boot.
 // Keep each cable's working buffers local to its twelve conductors.
 const fitAxis=new I(),contact=new I(),free=new I(),adjusts=new Float64Array(66);
 const rest=Array.from({length:68},()=>new I()),bent=rest.map(v=>v.clone());
 const offset=lanes.map(()=>rest.map(v=>v.clone()));
 const elbow=rest.slice(0,21).map(v=>v.clone());
 const turned=g.quaternion.clone(),tilt=turned.clone();
 function center(q,k){
  q.set(0,0,0);
  for(const {path} of lanes)q.add(path[k]);
  return q.multiplyScalar(1/lanes.length);
 }
 function feedBend(p,lane,k,rise){
  // Build each group of six from its own plug to the flat run.
  // Roll the two rows around the bend and keep all three columns
  // normal to the sideways sweep, even with one shoulder raised.
  const {side,pair,row,base}=lane,start=base[0],end=base[21],u=k/21,f=u*u*(3-2*u);
  const theta=u*Math.PI/2,c=Math.cos(theta),s=Math.sin(theta);
  const x=start.x-side*pair*3,y=start.y+rise,z=start.z+row*side*1.5;
  const X=end.x-side*pair*2.46,Y=end.y-row*side*1.23;
  const span=side<0&&Math.abs(X-x)>10 ? .73 : 1,t=Math.min(1,u/span);
  const rear=side<0 ? .55 : 0;
  const dx=(X-x)*t*(1-t)*12/(Math.PI*span),j=(Y-y)*c*c*(1+rear*(1-2*s))+(end.z-z)*s*s;
  const w=side*pair*(3-.54*f)/Math.hypot(j,dx),r=side*row*(1.5-.27*f);
  p.set(x+(X-x)*t*t*(3-2*t)+w*j,y+((Y-y)*(1+rear*(1-s))+r)*s-w*dx*c,end.z+(z-end.z-r)*c-w*dx*s);
 }
 // The tied run may rotate and change height, but the length of
 // the twelve insulated paths is conserved. Only a free plug can move.
 const yieldLoop=rest.map((_,k)=>Ze(k,30,39)*(1-Ze(k,40,49)));
 const yieldPlug=rest.map((_,k)=>Ze(k,42,60));
 function payOut(length,profile){
  let step=0;
  for(let j=0;j<4;j++){
   let total=0,slope=0;
   for(const {path} of lanes)for(let k=1;k<=67;k++){
    const w=profile[k]-profile[k-1];
    const edge=contact.subVectors(path[k],path[k-1]).addScaledVector(fitAxis,w*step);
    const d=edge.length();
    total+=d;
    if(w&&d)slope+=w*edge.dot(fitAxis)/d;
   }
   if(Math.abs(length-total)<.025||Math.abs(slope)<1e-6)break;
   step=fi.clamp(step+(length-total)/slope,-4,24);
  }
  for(const {path} of lanes)for(let k=30;k<n;k++)
   path[k].addScaledVector(fitAxis,step*profile[Math.min(k,65)]);
  if(profile===yieldPlug)h.powerHead.position.addScaledVector(fitAxis,step);
 }
 function clearance(fold,lift,a,b){
  const lane=h.points[4][0],inner=Number(fold.id.slice(5))%2===0;
  const away=fold.relief,sway=Math.sin(Math.PI*away);
  // The 03/04 turn sits between the two 8-pin rows and the STBY plug.
  const second=fold.foldX===-112;
  let before=0;
  for(const {path} of lanes)for(let k=1;k<=67;k++)before+=path[k].distanceTo(path[k-1]);
  const original=before;
  if(!lift){
   // GPU 1 can still be present when working on the next slot.
   // Roll the service loop about its two fixed ends, leaving both boots still.
   if(h.id==='wire-21'&&second){
    const origin=center(contact,26);
    fitAxis.subVectors(center(free,56),origin).normalize();
    for(let k=25;k<55;k++){
     turned.setFromAxisAngle(fitAxis,-1.38*away*Ze(k,24,35)*(1-Ze(k,45,55)));
     for(const {path} of lanes)path[k].sub(origin).applyQuaternion(turned).add(origin);
    }
   }else if(!inner&&lane>=fold.foldX-40){
    for(const {path} of lanes)for(let k=26;k<57;k++)
     path[k].z+=away*2.1*Ze(k,25,33)*(1-Ze(k,39,57));
   }else return;
   center(free,30).lerp(center(contact,49),.5);
   fitAxis.subVectors(center(contact,39),free).normalize();
   payOut(before,yieldLoop);
   return;
  }
  // With one or both branches already raised, feed 23 has less room
  // under the 03/04 turn. Let that leg turn earlier at the same length.
  before=0;
  for(const arm of lanes){
   const rise=arm.side===1?a:b;
   if(second&&h.id==='wire-23'&&rise)
    for(let k=1;k<20;k++)feedBend(arm.path[k],arm,k,rise*(1-.74*away*Ze(k,1,6)));
   for(let k=1;k<=65;k++)before+=arm.path[k].distanceTo(arm.path[k-1]);
  }
  const slots=flexWires.filter(a=>a.lane>=fold.foldX-10&&a.lane<lane).length;
  const span=inner?(h.id==='wire-28'?28.5:27):16;
  const slack=lane<fold.foldX-10?0:Math.max(0,fold.foldX+span+slots*16-lane);
  for(let k=0;k<rest.length;k++){
   center(rest[k],k);
   for(let i=0;i<12;i++)offset[i][k].copy(lanes[i].path[k]).sub(rest[k]);
  }
  // Keep the leg nearest the fold below its tape. The two outer ties
  // rise over the DIMM clips. All distances below are in millimetres.
  for(let k=1;k<66;k++){
   const arc=(a,b,c,d)=>Ze(k,a,b)*(1-Ze(k,c,d));
   let x=slack*arc(2.1-.25*slots,18.1-1.65*slots,22,25),y=0,z=(inner?21.8:13)*arc(12,28,43,66);
   if(slack){
    if(lane<0)y+=Ze(slack,0,18)*(h.id==='wire-22'?5:h.id==='wire-24'&&slots?-3.5:0)*arc(1,8,12,20);
    if(fold.foldX<-120&&h.id==='wire-21')y+=3.1*arc(2,10,12,17);
    if(second){
     // Stagger the three elbows, including an already unplugged 8-pin head.
     if(h.id==='wire-24')y+=2.1*arc(0,3,4,8)+(inner ? .95 : 0)*arc(7,10,14,18);
     if(h.id==='wire-23'){y+=3.55*arc(5,9,11,16);z+=2.6*arc(3,9,10,17)}
     if(h.id==='wire-22'){y+=1.2*arc(3,7,10,14);if(inner)z+=2.9*arc(2,9,10,17)}
    }
    if(!inner)z-=2.7*arc(4,10,13,18);
    if(h.id==='wire-28'&&inner)z+=1.3*arc(15,21,28,39);
    if(h.id==='wire-27'&&slots)x+=1.6*arc(19,25,30,38);
   }
   if(h.id==='wire-22'&&fold.id==='wire-2')z+=.9*arc(43,49,52,56);
   if(h.id==='wire-26'&&fold.id==='wire-12')x+=7.8*arc(30,37,42,48);
   const sweep=h.id==='wire-23'&&fold.foldX===-78?2.25*sway*arc(27,33,39,43):0;
   const rise=h.id==='wire-24'?7:h.id==='wire-28'?4.6*Ze(away,.25,.8):0;
   const dimm=rise*away*Ze(slack,20,27)*arc(17,21,26,33);
   for(const {path} of lanes){
    const p=path[k];
    p.x+=away*x+sweep;p.y+=away*y;p.z+=away*z;
    if(dimm)p.y+=dimm*(1-Ze(p.y,47,55));
   }
  }

  for(let k=0;k<=65;k++)adjusts[k]=away*(fi.lerp(lane+slack,middle[57],Ze(k,25,57))-middle[k])*Ze(k,22,25)*(1-Ze(k,57,61));
  center(contact,24).x+=adjusts[24];center(free,57).x+=adjusts[57];
  fitAxis.subVectors(contact,free);fitAxis.x*=.42;
  if(h.id==='wire-22'&&second){fitAxis.z+=4.7*away;fitAxis.x+=2.4*away}
  fitAxis.normalize();
  // Straighten the bend only as much as needed. If the GPU plug
  // is free it can also move toward the knee to preserve the measured
  // total length. Both adjustments vanish on reversing the stroke.
  function length(weight,draw){
   let result=0;
   for(const {path} of lanes){
    let x=path[0].x,y=path[0].y,z=path[0].z;
    for(let k=1;k<=65;k++){
     const t=draw*Ze(k,26,57),b=path[k],u=b.x+weight*adjusts[k]+fitAxis.x*t,v=b.y+fitAxis.y*t,w=b.z+fitAxis.z*t;
     result+=Math.hypot(u-x,v-y,w-z);x=u;y=v;z=w;
    }
   }
   return result;
  }
  let weight=1,draw=0;
  if(length(weight,0)<before){
   let a=0,b=1;
   for(let i=0;i<8;i++){const m=(a+b)/2;if(length(m,0)>before)a=m;else b=m}
   weight=(a+b)/2;
  }else{
   let a=0,b=50*lift;
   for(let i=0;i<9;i++){const m=(a+b)/2;if(length(1,m)>before)a=m;else b=m}
   draw=(a+b)/2;
  }
  if(h.powerHead)h.powerHead.position.copy(fitAxis).multiplyScalar(draw);
  for(const {path} of lanes)for(let k=1;k<n;k++){
   const t=draw*Ze(k,26,57);
   if(k<adjusts.length)path[k].x+=weight*adjusts[k];
   path[k].addScaledVector(fitAxis,t);
  }
  // Moving the twelve sampled polylines in parallel would crush the
  // inner pair at a sharp turn. Smooth just the centreline, then roll
  // each section from its former tangent to the new one.
  for(let k=0;k<bent.length;k++)center(bent[k],k);
  for(let pass=0;pass<14;pass++){
   contact.copy(bent[0]);
   for(let k=1;k<66;k++){
    free.copy(bent[k]);
    const amount=away*.235*Ze(k,0,4)*(1-Ze(k,57,66));
    bent[k].multiplyScalar(1-2*amount).addScaledVector(contact,amount).addScaledVector(bent[k+1],amount);
    contact.copy(free);
   }
  }
  // Each half has its own tangent until the two cable ties. Their
  // centroids are symmetric about the centre of the twelve strands.
  for(let k=0;k<elbow.length;k++){
   elbow[k].set(0,0,0);
   for(let i=0;i<6;i++)elbow[k].add(offset[i][k]);
   elbow[k].multiplyScalar(1/6);
  }
  for(let k=1;k<67;k++){
   contact.subVectors(rest[k+1],rest[k-1]).normalize();
   free.subVectors(bent[k+1],bent[k-1]).normalize();
   turned.setFromUnitVectors(contact,free);
   const knee=Ze(k,21,26)*(1-Ze(k,31,36)),outer=h.id==='wire-28'?Ze(k,50,57)*(1-Ze(k,62,67)):0;
   for(let i=0;i<12;i++){
    const {path,pair}=lanes[i],p=path[k].copy(offset[i][k]);
    const expand=inner ? .17*away*(knee+(i<2?outer:0)) : 0;
    if(expand&&pair)p.addScaledVector(contact.subVectors(p,offset[i-pair*2][k]),expand);
    p.applyQuaternion(turned).add(bent[k]);
    if(k>=20)continue;
    const s=i<6?1:-1;
    if(i%6===0){
     contact.subVectors(rest[k+1],rest[k-1]).addScaledVector(elbow[k+1],s).addScaledVector(elbow[k-1],-s).normalize();
     free.subVectors(bent[k+1],bent[k-1]).addScaledVector(elbow[k+1],s).addScaledVector(elbow[k-1],-s).normalize();
     tilt.setFromUnitVectors(contact,free);
    }
    free.copy(offset[i][k]).addScaledVector(elbow[k],-s).applyQuaternion(tilt).addScaledVector(elbow[k],s).add(bent[k]);
    p.lerp(free,1-Ze(k,12,20));
    if(i<6&&h.id==='wire-22'&&second)
     p.y+=(1.86*away+1.12*sway)*(1-.34*(pair+1))*Ze(k,4,10)*(1-Ze(k,14,20));
   }
  }
  // Return the length gained by rounding the bend to the loose upper end.
  fitAxis.set(0,1,0);
  payOut(original,yieldPlug);
 }
 let pose=null;
 function bend(delta,turn=0,a=0,b=0,flat=0,fold=null){
  const pull=turn?13:delta.z,lift=turn/gpuParkAngle,x0=h.points.at(-1)[0]-1.18;
  // Ease the horizontal run earlier, keeping the same 6.695 mm parked offset.
  const takeUp=/gpu-[2367]$/.test(h.device)?0:Math.sign(h.points[0][0])*(.5*pull+.06*delta.y);
  for(const [i,{base,path}] of lanes.entries()){
   for(let k=0;k<n;k++){
    const p=path[k].copy(base[k]);
    if(k<21)feedBend(p,lanes[i],k,lanes[i].side===1?a:b);
    // Flex the left bank shallowly apart as each disconnected card end parks.
    if(lift&&k>=29&&k<45){
     const lane=h.id==='wire-22'?-2.1:h.id==='wire-24'?1.65:0;
     p.x+=lane*lift*Ze(k,29,34)*(1-Ze(k,40,45));
    }
    p.x+=takeUp*shift[k][2];
    p.y+=delta.y*shift[k][0];
    const v=k/5,dz=pull*(shift[k][1]+lift*shift[k][3]);
    p.z+=dz;
    if(turn&&v>9.4){
     // Open the two rows slightly through the twist. The sleeve and
     // all twelve ends follow the same rigid transform as the plug.
     p.x-=lanes[i].row*.65*lift*(Ze(v,9.4,11.25)-Ze(v,12.1,15.85));
     gpuFold(p,x0,turn*Ze(v,10.2,11.9),dz);
    }
   }
  }
  if(flat&&!pose)pose=gpuBenchPose(h,lanes);
  if(pose)pose(flat);
  if(!flat&&h.powerHead)h.powerHead.position.set(0,0,0);
  if(fold&&Math.abs(h.points[4][0]-fold.foldX)<=65)clearance(fold,lift,a,b);
  for(const [i,{path}] of lanes.entries()){
   U.set(1,0,0);
   if(flat&&Math.abs(T.subVectors(path[1],path[0]).normalize().x)>.92)U.set(0,1,0);
   for(let k=0;k<n;k++){
    T.subVectors(path[Math.min(k+1,n-1)],path[Math.max(k-1,0)]).normalize();
    V.crossVectors(T,U).normalize();U.crossVectors(V,T);
    const p=path[k];
    for(let j=0;j<rings;j++){
     const a=(i*n+k)*rings+j;
     const c=cs[j][0],s=cs[j][1],x=c*U.x+s*V.x,y=c*U.y+s*V.y,z=c*U.z+s*V.z;
     pos.setXYZ(a,p.x+.944*x,p.y+.944*y,p.z+.944*z);normal.setXYZ(a,x,y,z);
    }
   }
  }
  for(const setBand of wraps)setBand();
  // Each vertex belongs to a picking span. Reuse its local bounds so the
  // renderer and the picker share the same cable envelope after a bend.
  const bounds=geo.boundingBox??=new ln();
  bounds.makeEmpty();
  for(const q of ranges)bounds.union(q.box.setFromArray(pos.array.subarray(q.first*3,q.last*3)));
  pos.needsUpdate=normal.needsUpdate=true;
  if(!geo.boundingSphere){geo.computeBoundingSphere();return}
  const {x,y,z}=bounds.getCenter(geo.boundingSphere.center),vertices=pos.array;
  let r2=0;
  for(let j=0;j<vertices.length;j+=3){
   const dx=vertices[j]-x,dy=vertices[j+1]-y,dz=vertices[j+2]-z;
   r2=Math.max(r2,dx*dx+dy*dy+dz*dz);
  }
  geo.boundingSphere.radius=Math.sqrt(r2);
 }
 bend(new I());
 // Each tie follows its own moving conductor frame, including during refit.
 for(let i=0;i<2;i++){
  const row=lanes[i*6+2].path,other=lanes[i*6+3].path;
  const band=k=>{
   const p=Xe(g);p.userData.joint=true;
   const refresh=()=>{
   const T=new I().subVectors(row[k+1],row[k-1]).normalize();
   const U=new I().subVectors(lanes[i*6+4].path[k],lanes[i*6].path[k]).normalize(),V=new I().crossVectors(T,U).normalize();
   U.crossVectors(V,T);p.position.lerpVectors(row[k],other[k],.5);p.quaternion.setFromRotationMatrix(new ae().makeBasis(U,V,T));
   };wraps.push(refresh);refresh();return p;
  };
  const strap=band(i?24:25);
  C(strap,0xe7e5dc,0,0,0,7.64,5.18,2.15,.56);
  C(strap,0xd3d1c7,0,i?2.82:-2.82,0,2.86,1.29,2.78,.25);
  if(i){
   const tag=band(21);tag.userData.terminal=h.id+'/carry';
   target(tag,h.id+'/carry',0,2.61,0);
   C(tag,0xedeae0,0,0,0,7.86,5.06,15.8,.51);
   sl(tag,new gn(15.45,7.55),gpuWrapLabel(),0,2.546,0).rotation.set(-Math.PI/2,0,-Math.PI/2);
  }
 }
 return bend;
}
// CBL-PWEX-0962Y-30. The two 8-position shells face away from each other. Each
// moving rocker is pivoted on the pair of moulded posts at +0.92 mm.
// Laid on the mat with each release pad facing up. The board plugs retain
// their empty outside columns; the translucent ties still grip their own leg.
function gpuBenchPose(h,lanes){
 const pin=joints.get(h.device+'/plug').g,n=lanes[0].path.length;
 const quat=()=>pin.quaternion.clone().identity();
 function holder(g,position,u,v){
  const spin=quat().setFromRotationMatrix(new ae().makeBasis(u,v,new I().crossVectors(u,v)));
  spin.multiply(g.quaternion.clone().invert());
  return {frame:g.parent,from:g.position.clone(),position,spin};
 }
 // Use the same material stations for all twelve cores. Individual arc
 // fractions otherwise slide neighbouring wires through the inside bend.
 const shared=[0];
 for(let k=1;k<lanes[0].path.length;k++)shared.push(shared.at(-1)+lanes.reduce((s,l)=>s+l.path[k].distanceTo(l.path[k-1]),0)/12);
 const length=shared.at(-1);
 const span=length-3;
 const end=span*.5-6,card=holder(pin,new I(end,5.02,0),new I(0,-1,0),new I(0,0,1));
 const feeds=[1,-1].map(s=>holder(joints.get(h.id+(s>0?'/lift':'/liftB')).g,
   new I(end-span-4+5.4*s,3.58,-s*17.9+1.5),new I(0,0,-s),new I(1,0,0)));
 const laid=lanes.map(({side,pair,row})=>{
  const offset=feeds[side>0?0:1].position;
  return shared.map(d=>{
   const u=d/length,f=Ze(u,.035,.47),g=Ze(u,.75,.935);
   const cinch=Ze(u,.03,.156)*(1-Ze(u,.754,.92));
   const x=offset.x+4.4+(end-2.3-offset.x-4.4)*u;
   const y=(side<0 ? .79*Ze(u,.065,.13)*(1-Ze(u,.31,.4)):0)+3.58-.74*Ze(u,.035,.145)+3.36*g+row*(1.5-.25*cinch+.06*g);
   const z=-side*(17.9-13.37*f)-.1*g-pair*(3-.54*cinch+.02*g)+4.7*Math.sin(2*Math.PI*u)*Ze(u,.03,.22)*(1-Ze(u,.7,.95));
   return new I(x,y,z);
  });
 });
 // Fit the spread and curves without changing the midpoint of the tray slot.
 for(let pass=0;pass<3;pass++){
  let total=0;
  for(const line of laid)for(let k=1;k<line.length;k++)total+=line[k].distanceTo(line[k-1]);
  const amount=length-total/12;
  for(const line of laid)for(let k=0;k<line.length;k++)line[k].x+=amount*(shared[k]/length-.5);
  card.position.x+=amount*.5;
  for(const feed of feeds)feed.position.x-=amount*.5;
 }
 const zz=new I(0,0,1);
 // A section has a shared tangent and two independent six-core combs.
 // Store the conductor offsets in the comb frames, including the roll
 // where the two sets of contacts meet the GPU plug.
 function frames(path){
  const mean=(k,j)=>path.slice(j,j+6).reduce((s,l)=>s.add(l[k]),new I()).multiplyScalar(1/6);
  const chain=path[0].map((_,k)=>{
   const centers=[mean(k,0),mean(k,6)];
   return {centers,mid:centers[0].clone().lerp(centers[1],.5),row:[]};
  });
  for(let k=0;k<n;k++){
   const m=chain[k],prev=chain[Math.max(0,k-1)],next=chain[Math.min(n-1,k+1)];
   const normal=new I().subVectors(next.mid,prev.mid).normalize();
   const side=new I().subVectors(m.centers[1],m.centers[0]);
   const up=new I().crossVectors(normal,side).normalize();
   side.crossVectors(up,normal);
   m.q=quat().setFromRotationMatrix(new ae().makeBasis(side,up,normal));
   const inv=m.q.clone().invert();
   m.step=new I().subVectors(m.mid,prev.mid).applyQuaternion(inv);
   for(let g=0;g<2;g++){
    const a=g*6,U=new I().subVectors(path[a+5][k],path[a+1][k]).add(path[a+4][k]).sub(path[a][k]);
    const angle=Math.atan2(U.dot(up),U.dot(side));
    const section=m.q.clone().multiply(quat().setFromAxisAngle(zz,angle)),invSection=section.clone().invert();
    const offset=m.centers[g].clone().sub(m.mid).applyQuaternion(inv);
    const points=path.slice(a,a+6).map(l=>l[k].clone().sub(m.centers[g]).applyQuaternion(invSection));
    m.row.push({angle,section,offset,points});
   }
  }
  return chain;
 }
 const source=frames(lanes.map(l=>l.path)),dest=frames(laid);
 for(let k=0;k<n;k++){
  const m=source[k],dq=dest[k].q.clone().multiply(m.q.clone().invert());
  // Keep quaternion signs continuous along the run, including through
  // the near half-turn at the boot.
  if(k?dq.dot(source[k-1].dq)<0:dq.w<0)dq.set(-dq.x,-dq.y,-dq.z,-dq.w);
  m.dq=dq;m.angle=Math.acos(fi.clamp(dq.w,-1,1));
  m.roll=quat();m.position=new I();
 }
 const aux=quat(),turn=quat(),v=new I(),ctr=new I(),shift=new I(),gap=new I();
 const hooks=[...feeds,card];
 function crimp(holder,group){
  const k=group<0?n-1:0,a=source[k],b=dest[k];
  const start=group<0?a.mid:a.centers[group],end=group<0?b.mid:b.centers[group];
  const q0=group<0?a.q:a.row[group].section,q1=group<0?b.q:b.row[group].section;
  const inv=q0.clone().invert(),residue=q0.clone().multiply(q1.clone().invert()).multiply(holder.spin);
  const offset=start.clone().sub(holder.from).applyQuaternion(holder.spin).add(holder.position).sub(end);
  return (center,section,t)=>{
   const {quaternion:q,position:p}=holder.frame;
   q.copy(section).multiply(inv).multiply(aux.identity().slerp(residue,t));
   p.copy(center).sub(v.copy(start).applyQuaternion(q)).addScaledVector(offset,t);
  };
 }
 const connect=[crimp(feeds[1],0),crimp(feeds[0],1),crimp(card,-1)];
 return t=>{
  if(!t){
   for(const {frame} of hooks){frame.quaternion.identity();frame.position.set(0,0,0)}
   return;
  }
  // Integrate the turning segments instead of interpolating world
  // positions. A straight position blend cuts across every return bend.
  source[0].position.set(0,0,0);
  shift.set(0,0,0);
  for(let k=0;k<n;k++){
   const m=source[k],end=dest[k],d=m.dq,a=m.angle;
   const s=a<1e-7?t:Math.sin(t*a)/Math.sin(a);
   m.roll.set(s*d.x,s*d.y,s*d.z,Math.cos(a*t)).multiply(m.q);
   if(k)m.position.copy(source[k-1].position).add(v.lerpVectors(m.step,end.step,t).applyQuaternion(m.roll));
   shift.add(v.lerpVectors(m.mid,end.mid,t)).sub(m.position);
  }
  shift.multiplyScalar(1/n);
  let total=0,slope=0;
  for(let k=0;k<n;k++){
   const m=source[k],end=dest[k];
   m.position.add(shift);
   if(k)gap.subVectors(m.position,source[k-1].position);
   for(let g=0;g<2;g++){
    const a=m.row[g],b=end.row[g];
    turn.copy(m.roll).multiply(aux.setFromAxisAngle(zz,fi.lerp(a.angle,b.angle,t)));
    ctr.lerpVectors(a.offset,b.offset,t).applyQuaternion(m.roll).add(m.position);
    for(let j=0;j<6;j++){
     const {path}=lanes[6*g+j];
     path[k].lerpVectors(a.points[j],b.points[j],t).applyQuaternion(turn).add(ctr);
     if(k){
      const link=v.subVectors(path[k],path[k-1]),len=link.length();
      total+=len;slope+=link.dot(gap)/len;
     }
    }
    if(!k)connect[g](ctr,turn,t);
   }
   if(k===n-1)connect[2](m.position,m.roll,t);
  }
  // Changing curvature alters the pitch on the inner and outer strands.
  // Correct the common span and translate each boot with its crimp.
  const gain=(12*length-total)/slope;
  for(let k=0;k<n;k++){
   v.copy(source[k].position).sub(shift).multiplyScalar(gain);
   for(const {path} of lanes)path[k].add(v);
   if(!k)for(const feed of feeds)feed.frame.position.add(v);
   if(k===n-1)card.frame.position.add(v);
  }
 };
}

function gpuFeedPair(g,h){
 return [h.points[0],h.branch].map((base,i)=>{
  const key=h.id+(i?'/branch':'/a'),lever=h.id+(i?'/clipB':'/clipA');
  const frame=Xe(g);frame.userData.joint=true;
  const feed=joint(frame,h.id+(i?'/liftB':'/lift'),...base,(node,t)=>{
   node.position.y+=7*t;
   joints.get(lever)?.apply();
  });
  const end=harnessFrame(feed);if(i)end.rotation.z=Math.PI;
  end.userData.terminal=key;
  const catchArm=joint(end,lever,0,4.89,.92,(node,t)=>{
   const d=feed.position.y-base[1];
   // Hold the tooth clear through the first part of withdrawal. The
   // socket ramp lifts it automatically on the return stroke.
   node.rotation.x=Math.max(.223*t,.213*Ze(d,0,.066)*Math.min(1,Math.max(0,(3.19-d)/1.72)));
  },[0,.56,3]);
  const rocker=Xe(catchArm,0,-4.89,-.92);
  rocker.userData.terminal=lever;
  gpuFeedTail(end,rocker);
  target(feed,key,i?-3.82:3.82,2.44,i?2.98:-2.98);
  return feed;
 });
}

function gpuFeedTail(g,rocker){
 const {spigots,housing,lip,pins}=gpuFeedShapes();
 const black=0x25272c,edge=0x373a3f,spring=kt(0xc5c3bd,.71,.28);
 for(const spigot of spigots)sl(g,spigot,0x303238,0,0,-4.77);
 sl(g,housing,black,0,0,.02);sl(g,lip,edge,0,0,4.09);
 // The outside column on the photographed Y cable is open all the way through.
 for(const [u,v,d,j] of pins)if(j){
  for(const side of xe)C(g,spring,u+side*.398,v,-.37,.16,1.18,8.2);
  C(g,spring,u,v+d*.53,-.37,.94,.16,8.2);
  C(g,0x16181b,u,v,4.04,2.19,2.19,.72);
 }
 for(const d of xe){
  C(g,black,d*1.32,3.96,.92,.71,1.73,1.44);
  C(rocker,edge,d*1.61,4.88,-.85,.55,.65,4.14);
  for(const y of xe)yt(g,0x101215,d*6.33,y*1.52,1.92,.34,.038,'x',8);
 }
 g=rocker;
 // Recessed tooth catches behind the ramp with .07 mm axial free play.
 C(g,black,0,4.89,-2.57,3.78,.69,1.23);
 C(g,black,0,4.95,-.88,2.68,.61,2.35);
 C(g,edge,0,4.32,-2.58,3.49,.84,.90);
 C(g,black,0,4.97,2.09,3.83,.78,3.98).rotation.x=-.064;
 C(g,edge,0,5.45,3.92,3.87,.86,.92,.09);
}
// Both mating faces use the same 3 mm grid and single keyed corner.
function hpwrKey(d,j){return j===(d<0?3:4)?-1:1}
function hpwrProfile(group,points,y,width,material){
 const p=new Zs();
 points.forEach(([x,z],i)=>i?p.lineTo(x,-z):p.moveTo(x,-z));p.closePath();
 const m=sl(group,new vs(p,{depth:width,bevelEnabled:false}),material,0,y-width/2,0);
 m.rotation.x=-Math.PI/2;
 return m;
}
function hpwrTail(plug,id){
 // The shoulder stops 0.02 mm short of the card face. Keep the original exit and sleeve.
 const black=0x24262a,rim=0x383c42,spring=0xbfbab1;
 C(plug,black,-1.18,0,-4.465,7.62,19.5,13.47,.18);
 C(plug,rim,-1.18,0,2.07,8.02,19.97,.94,.18);
 C(plug,black,3.41,0,-4.575,2.69,11.48,13.25,.18);
 const noses=xe.map(q=>{
  const p=new Zs(),hole=new Gs();
  [[-1.115,-1.115*q],[1.115,-1.115*q],[1.115,.505*q],[.505,1.115*q],[-1.115,1.115*q]].forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));
  p.closePath();hole.moveTo(-.74,-.74);hole.lineTo(-.74,.74);hole.lineTo(.74,.74);hole.lineTo(.74,-.74);hole.closePath();p.holes.push(hole);
  return new vs(p,{depth:6.03,bevelEnabled:false});
 });
 for(const d of xe)for(let i=0;i<6;i++){
  const x=-1.18+1.5*d,y=-7.5+i*3;
  sl(plug,noses[(hpwrKey(d,i)+1)/2],0x33353b,x,y,-17.19);
  C(plug,0x111316,x,y,-11.24,1.49,1.49,.15);
  for(const r of xe)C(plug,spring,x,y+.403*r,-14.04,1.1,.15,5.58);
  C(plug,spring,x-.48,y,-14.04,.14,.93,5.58);
 }
 // One shallow tongue with four through-openings on 2 mm centres opposite the clip.
 const tongue=new Zs();tongue.moveTo(2.11,-4.51);tongue.lineTo(3.82,-4.51);tongue.lineTo(3.82,4.51);tongue.lineTo(2.11,4.51);tongue.closePath();
 for(let i=0;i<4;i++){
  const y=-3+i*2,hole=new Gs();
  hole.moveTo(2.35,y-.45);hole.lineTo(2.35,y+.45);hole.lineTo(3.19,y+.45);hole.lineTo(3.19,y-.45);hole.closePath();tongue.holes.push(hole);
  for(const r of xe)C(plug,spring,2.77,y+r*.211,-13.09,.65,.106,3.86);
  C(plug,0x1b1e22,4.83,y,-9.64,.23,1.30,2.39);
 }
 sl(plug,new vs(tongue,{depth:4.14,bevelEnabled:false}),rim,0,0,-15.3);
 // Fabric sleeve stays straight with the plug. The wires continue inside it.
 C(plug,0x212225,-1.18,0,6.27,5.99,18.04,8.49,.78);
 for(const r of xe)for(let i=0;i<6;i++)C(plug,0x26272b,-1.18+2.74*r,-7.65+i*3.02,6.25,.75,2.48,8.12,.37);
 C(plug,0x2d2e30,-1.18,0,10.02,6.08,18.14,1.09,.39);
 // Pinch the cable end to lift the hook. During insertion the moulded ramp
 // lifts the same tooth until it snaps behind the retaining face.
 const seatedZ=plug.position.z;
 const clip=joint(plug,id+'/clip',-6.64,0,-7.25,(g,t)=>{
  const dz=plug.position.z-seatedZ;
  const cam=.129*Ze(dz,0,.065)*Math.min(1,Math.max(0,(1.905-dz)/1.195));
  g.rotation.y=Math.max(.156*t,cam);
 },[.01,0,3.75]);
 for(const r of xe){
  C(plug,rim,-5.83,2.03*r,-7.25,1.87,.94,1.13,.12);
  C(clip,0x373a40,-.32,2.03*r,-1.02,.69,.93,12.86,.13);
 }
 hpwrProfile(clip,[[-.65,-7.89],[-.05,-7.89],[1.12,-7.13],[1.12,-6.98],[.01,-6.98],[.01,-6.65],[-.65,-6.65]],0,4.96,0x41454c);
 C(clip,0x42464e,-.26,0,2.95,.98,5.19,5.30,.18);
 C(clip,0x50535a,-.86,0,5.34,.78,5.19,.96,.13);
}
// Both families use a narrow pull strip through the eye of a stamped latch.
// +Z goes out of the socket, independent of the motherboard / RA / S6 pose.
// Stroke and spring deflection are fitted to the model's retaining windows.
function mcioPullTab(g,source,index,single,teeth){
 const h=harness[index],key=h.id+(source?'/clipA':'/clipB');
 const tape=single?0x237dc6:0xe6e3da,neck=single?0x226db2:0xd9dbd2;
 // The B receptacle sits underneath A's return. A dogleg in the flat
 // pull strip puts the grip outside that fold, level with the plug side.
 const reach=!source&&!single&&index%2?14.6:0;
 const fold=source&&!single,half=reach?4.06:single?4.74:5.82,depth=reach?3.1:single?2.45:2.69;
 let held=0,travel=0;
 const pad=joint(g,key,reach,3.84,7.65,(_,t)=>{held=t;pose()},[0,.194,0]);
 // The broad, rounded grip and its branch mark are one moving surface.
 const edge=[],r=single?.68:1.08;
 for(let i=0;i<4;i++)for(let j=0;j<=4;j++){
  if(reach&&i===2&&!j)edge.push([-half-.9,1.52],[-reach+.16,.78],
   [-reach-1.52,-.7],[-reach-1.52,-depth],[-reach+1.52,-depth],[-reach+1.94,-2.4],[-half-.9,-1.58]);
  const a=(i+j/4)*Math.PI/2;
  edge.push([(i===0||i===3?1:-1)*(half-r)+r*Math.cos(a),
             (i<2?1:-1)*(depth-r)+r*Math.sin(a)]);
 }
 netSheet(pad,tape,0,0,0,edge,[],[],.36,'y');
 const mark=Nn(pad,single?String(index+1).padStart(2,'0'):'AB'[index%2],
  '#18222b',0,.194,0,single?5.81:5.7,single?3.15:3.7,'top','#f7f5ed');
 if(source)mark.rotation.z=Math.PI;
 // Only the length of strip exposed beyond the eye changes. The eye
 // stays on the plug. No part of the silver cable or braid is a grip.
 C(g,neck,0,3.51,2.51,3.04,.23,1.21).rotation.x=-.52;
 const strip=C(g,neck,0,0,0,3.04,.22,1);
 strip.userData.joint=true;strip.userData.control=key;
 function pose(){
  const d=travel,clear=1-Ze(d,2.6,3.4);
  // On insertion the rim depresses the spring without pulling the tab.
  // Holding a tab while seated also works when the other end is loose.
  const spring=Math.max(Ze(held,.2,.89),Ze(d,0,.24))*clear;
  teeth.position.y=2.83-.28*spring;
  const draw=Math.max(held,Ze(held,0,.2)*Ze(d,0,.75))*(1-Ze(d,2.6,4.25));
  // The short motherboard tabs have to tuck under the neighbouring fold.
  const bend=fold?(index%2?.45*Ze(d,0,3.2):.62*d/5.65):0;
  const angle=bend-(fold?.065:.14)*draw;
  const length=4.85+2.35*draw,show=length-depth+.14;
  const c=Math.cos(angle),s=Math.sin(angle);
  pad.position.set(reach,3.84-length*s,2.8+length*c);
  strip.position.set(0,3.84-show*s/2,2.8+show*c/2);
  strip.scale.z=show;
  strip.rotation.x=pad.rotation.x=angle;
 }
 h[source?'nearCatch':'farCatch']=d=>{if(travel!==d){travel=d;pose()}};
 pose();
 return mark;
}
function mcioTail(frame,source,index){
 frame.userData.terminal=harness[index].id+(source?'/a':'/b');
 // The board frame already supplies the exit axis. The mainboard key
 // faces +X, the downward-mounted S6 key faces -X, and both RA keys face up.
 const root=Xe(frame),g=Xe(root);
 if(source)root.rotation.z=Math.PI;
 const single=harness[index].type==='aiom'||harness[index].below;
 const teeth=Xe(g,0,2.83,0);
 teeth.userData.joint=true;teeth.userData.terminal=frame.userData.terminal;
 harness[index][source?'nearTeeth':'farTeeth']=teeth;
 const resin=single?0xe6e3da:0x23282e,lip=single?0xb6b5b0:0x393f47,steel=kt(0xbfc6c8,.67,.3);
 C(g,0x345c47,0,0,-4.47,22.42,1.54,5.03,.1);
 for(const d of xe)for(let j=0;j<37;j++){
  const length=j%3===0?3.76:3.16;
  C(g,0xc8a354,(j-18)*.6,d*.78,-2.79-length/2,.35,.02,length);
 }
 // Moulded shoulders stop on the socket rim; the PCB passes inside it.
 C(g,resin,0,-.13,.64,24.36,5.07,6.2,.25);
 C(g,lip,0,-.13,2.93,24.55,5.18,.35);
 C(g,resin,0,-.06,3.67,22.89,4.56,.7,.13);
 for(const d of xe){
  C(g,resin,d*12.35,-.11,.46,.9,5.41,5.81,.16);
  C(g,lip,d*11.32,2.47,.44,.54,.26,5.08);
  C(g,lip,d*4.3,2.49,.95,1.02,.54,3.24);
  yt(g,0x11151a,d*8.71,2.435,1.29,.66,.1,'y',12);
  yt(g,lip,d*8.71,2.5,1.29,.43,.07,'y',12);
  // Two prongs under the stamped guide. The bumps rise into its windows.
  C(teeth,steel,d*2.42,.12,-2.45,1.4,.2,5.5);
  C(teeth,steel,d*2.42,.35,-4.45,1.13,.55,1.11,.1);
  C(g,steel,d*2.42,2.59,-.75,1.25,.29,2.14);
 }
 C(g,steel,0,2.82,-.84,6.2,.3,2.62);
 C(g,steel,0,3.21,.99,5.65,.31,1.69).rotation.x=-.49;
 for(const d of xe){
  C(g,steel,d*2.4,3.59,2.31,.84,.3,1.46);
  yt(g,0xe0e2dc,d*2.37,3,-1.22,.42,.12,'y',10);
 }
 C(g,steel,0,3.59,3.18,5.66,.31,.58);
 const mark=mcioPullTab(g,source,index,single,teeth);
 if(!single){
  C(g,0x161b21,0,0,4.02,21.5,3.29,.34,.12);
  return;
 }
 harness[index].fitLongEnd(root,source,mark);
 // The pairs converge into one braided sleeve behind the plug.
 C(g,0x12191f,0,0,4.04,20.51,3.55,.18);
 for(const d of xe)for(let j=0;j<8;j++){
  const x=(j-3.5)*2.46;
  tailStrand(root,[0x9eaeb3,0x637e90,0xb6c3c8,0x7893a2][j%4],x,d*.71,3.94,(j-3.5)*.9,d*.52,8.4,.49);
 }
 C(root,0x171c22,0,0,9.17,8.57,3.02,2.87,.33);
 C(root,0x363c42,0,0,8.17,8.72,3.2,.51,.17);
 C(root,0x262b31,0,0,10.28,8.59,3.07,.33,.08);
}
// CBL-0071L. Local -Z is the insertion direction. Pin 1 is at (-X,-Y).
// A shallow square lead-in opens onto a deeper cavity with two spring leaves.
function panelTail(g,exit){
 const black=kt(0x202328,.09,.48),edge=kt(0x33373c,.11,.43);
 const alloy=kt(0xc0a363,.69,.32),pockets=[];
 const outline=[[-10.42,-2.77],[10.42,-2.77],[10.54,-2.65],[10.54,2.65],[10.42,2.77],[-10.42,2.77],[-10.54,2.65],[-10.54,-2.65]];
 for(let j=0;j<8;j++)for(const d of xe){
  const x=(j-3.5)*2.54,y=d*1.27;
  pockets.push([x,y,1.22,1.22]);
  for(const s of xe)C(g,alloy,x+s*.395,y,.315,.19,.81,5.05);
 }
 netSheet(g,edge,0,0,-2.98,outline,pockets.map(([x,y])=>[x,y,1.62,1.62]),[],.44);
 netSheet(g,black,0,0,.04,outline,pockets,[],5.6);
 C(g,black,0,0,2.94,21.08,5.54,.2);
 C(g,black,0,-3.24,-.01,3.42,.96,5.97,.08);
 netSheet(g,edge,-8.89,-2.81,-.95,[[-.77,.78],[.77,.78],[0,-.78]],[],[],.09,'y');
 // The ribbon crosses under the black cap. Its sixteen trimmed ends show
 // on the opposite side. The red tracer follows the first edge of the ribbon.
 C(g,0xb6b5af,0,0,3.55,19.75,5.5,.51);
 for(let j=0;j<16;j++){
  const x=(j-7.5)*1.27;
  yt(g,j?0xd1cdc0:0xb83356,x,0,3.55,.49,5.56,'y',9);
  yt(g,0xe3dbc9,x,-exit*2.795,3.55,.41,.036,'y',9);
  yt(g,0x95806a,x,-exit*2.82,3.55,.135,.02,'y',7);
 }
 C(g,black,0,0,5.13,21.55,5.69,2.18,.12);
 C(g,edge,0,0,6.23,21.49,5.64,.23,.09);
 for(const d of xe){
  C(g,black,10.38*d,0,3.55,.51,5.52,1.06);
  for(const s of xe)C(g,black,10.76*d,s*2.19,4.34,.42,1.25,3.78,.08);
  C(g,edge,10.75*d,0,3.04,.39,3.23,.69,.055);
 }
}
// The teaching route parks the 75 cm lead on edge in the narrow space
// between the first DIMM bank and the wall. The real tie positions vary.
// Leave the sensor and SlimSAS runs below the four long passes.
function panelSpine(){
 const at=(x,y,z)=>new I(x,y,z);
 const path=left=>{
  // The RAID runs leave a passage for the loose JIPMB1 housing by the
  // wall, then turn outward again below the overlying S6 A braid.
  const pts=[at(-212.45,34.3,62),at(-212.1,34.4,66),at(withRaid?-212.65:-204.9,35.4,72),
   at(withRaid?-206.85:-202.9,41,withRaid?76:75.6),at(withRaid?-206.05:-202.4,55,withRaid?82.5:76),
   at(withRaid?-210.45:-204,73,withRaid?84.3:77.5),at(-211.5,81,65),at(-212.4,83,49)];
  const r=10.5;
  for(let i=0;i<3;i++){
   const d=i===1?1:-1,z=d<0?left:39;
   pts.push(at(-212.4,83+i*r*2,z-12*d));
   for(let j=0;j<=10;j++){
    const a=Math.PI*j/10;
    pts.push(at(-212.4,83+r*(i*2+1-Math.cos(a)),z+d*r*Math.sin(a)));
   }
   pts.push(at(-212.4,83+(i+1)*r*2,z-12*d));
  }
  const ret=withRaid?-207.5:-197,z=withRaid?90.4:85,bight=withRaid?-206.25:ret;
  pts.push(at(-212.4,146,41),at(-210,144,62),at(ret-4,137,76),at(ret,120,z),
   at(bight,81,z),at(bight,51,withRaid?91.4:z));
  if(withRaid)pts.push(at(-203.5,41,89),at(-206.5,32,84),at(-207.75,28.5,87.5));
  else pts.push(at(ret-.5,36,z-1),at(-201,30,84),at(-206,28.5,87.5));
  pts.push(at(-207.75,28.5,91));
  // Keep the direct model's outer lane clear for SlimSAS withdrawal.
  if(!withRaid)for(const p of pts)if(p.y>=70)p.x=Math.max(p.x,-201.5);
  const curve=new Qa(pts);
  curve.arcLengthDivisions=1024;
  return curve;
 };
 // Four equal runs consume what remains after both fan-outs and turns.
 const l=-48;
 return path(l+(path(l).getLength()-647)/4);
}
function panelBundle(g,h){
 const curve=panelSpine(),spine=curve.points;
 const weave=hi(4,4,24,c=>{
  c.fillStyle='#18191d';c.fillRect(0,0,4,4);
  for(let j=-1;j<=8;j++)for(let k=-1;k<=8;k++){
   c.save();c.translate(j*.5,k*.5);c.rotate(((j+k)%2?1:-1)*.7854);
   c.fillStyle='#2c2e32';c.fillRect(-.33,-.14,.66,.28);
   c.fillStyle='#414346';c.fillRect(-.27,-.08,.54,.07);c.restore();
  }
 });
 weave.map.repeat.set(curve.getLength()/4,4);
 const panel=panelEnds(g,h),[px,py,pz]=h.points.at(-1);
 panel.sleeve(curve,weave);
 // The square-to-round packing is illustrative. The ribbon cores stay
 // ordered at the IDC clamps and disappear just inside the opaque sleeve.
 for(const side of [0,1]){
  const end=spine[side?spine.length-1:0],ribbon=[],flat=[],tail=panel.ends[side].tail;
  for(let j=0;j<16;j++){
   const s=(j-7.5)*1.27,col=(j%4-1.5)*(j&4?-.95:.95),row=((j>>2)-1.5)*.98,pts=[];
   // Turn back towards the sidewall early enough to clear FAN8 on withdrawal.
   const bend=side?2.75:3.65;
   for(let k=0;k<=9;k++){
    const a=k*Math.PI/18,w=bend*Math.sin(a),v=bend*(1-Math.cos(a));
    pts.push(side?[px+2.78+w,py+s,pz-3.55-v]:[-209.78-w,24.25+v,21.46+s]);
   }
   if(!side){
    for(let k=1;k<=13;k++){
     const a=k*Math.PI/26,r=33.6-(21.46+s);
     pts.push([-213.43,27.90+.57*r*Math.sin(a),33.6-r*Math.cos(a)]);
    }
   }
   const [x,y,z]=pts.at(-1);
   for(let k=1;k<=16;k++){
    const t=k/16,f=Ze(t,0,side?.69:1),u=Ze(t,.01,.67),v=Ze(t,.125,1);
    pts.push([x+(end.x-x)*f+col*u,y+(end.y+(side?row:-row)-y)*v,z+(end.z-z)*t]);
   }
   pts.push([end.x+col,end.y+(side?row:-row),end.z+(side?-1:1)*.65]);
   function core(line){
    const path=new Qa(line.map(p=>new I(...p)));path.getPointAt=path.getPoint;path.getTangentAt=path.getTangent;
    return new Zr(path,line.length-1,.45,8,false);
   }
   ribbon.push(pts);flat.push(panel.flatRibbon(side,j,pts.length));
   panel.piece(tail,core(pts),kt(j?0xcecabc:0xb32e51,.045,.59),()=>core(flat[j]));
  }
  const resin=kt(0xbebbad,.04,.62).clone();resin.side=2;
  function web(lines){
   const n=lines[0].length,verts=[],faces=[];
   for(let j=0;j<16;j++)for(let k=0;k<n;k++){
    const a=j*n+k;verts.push(...lines[j][k]);
    if(j&&k)faces.push(a-n-1,a-n,a,a-n-1,a,a-1);
   }
   const mesh=new Ye();
   mesh.setAttribute('position',new he(verts,3));mesh.setIndex(faces);mesh.computeVertexNormals();
   return mesh;
  }
  panel.guide(side,ribbon,flat);
  panel.piece(tail,web(ribbon),resin,()=>web(flat));
 }
}

// CBL-SAST-1272-100. The two straight plugs share their mating geometry.
// Local +Z follows the cable, +Y faces the spring. Dimensions are in mm.
function slimFrame(g,point,back){
 const socket=Xe(g,...point);
 if(back)socket.rotation.set(0,Math.PI,Math.PI/2);
 else socket.rotation.x=-Math.PI/2;
 return socket;
}
function slimSocket(g,depth){
 registerSocket(g,16.14,8.27);
 const dark=kt(0x232831,.13,.53),rim=kt(0x3c434c,.19,.42),metal=kt(0xbac2c8,.64,.33);
 const fixed=3.61;
 // Recessed base, side cheeks and an unobstructed 1.61 mm throat.
 C(g,dark,0,0,-(depth+fixed)/2,16.14,8.27,depth-fixed);
 for(const d of xe){
  C(g,dark,d*7.245,0,-fixed/2,1.65,8.27,fixed);
  C(g,metal,d*8.19,0,-2.22,.24,6.94,2.74);
  C(g,rim,d*5.03,3.48,-fixed/2,2.78,1.31,fixed);
 }
 C(g,dark,0,-2.47,-fixed/2,12.84,3.33,fixed);
 C(g,dark,0,1.815,-fixed/2,12.84,2.02,fixed);
 C(g,dark,0,3.48,-2.805,7.28,1.31,1.61);
 C(g,metal,0,3.9875,-.25,7.28,.295,.5);
 // 38 contact springs meet the two faces of the paddle at |Y| = .47.
 for(const d of xe){
  const strip=[[-3.61,.805],[-3.2,.70],[-2.21,.47],[-1.83,.47],[-.86,.65],[-.28,.805],[-.64,.805],[-1.91,.585],[-2.19,.585],[-3.12,.805]];
  const leaf=netSheet(g,0xcfa760,-5.4,0,0,strip.map(([z,y])=>[z,y*d]),[],[],.29,'x');
  for(let j=1;j<19;j++){const pin=leaf.clone();pin.position.x+=j*.6;g.add(pin)}
 }
}
function slimTail(g,leaf,pad){
 tagTerminal(g);
 const dark=kt(0x181d28,.09,.54),rim=kt(0x303643,.08,.46),steel=kt(0xb9c4ce,.65,.27);
 // Staggered contacts on the edge card, physically separate from the overmould.
 C(g,0x66704c,0,0,-1.625,11.63,.84,3.25,.06);
 for(const d of xe)for(let j=0;j<19;j++){
  const length=j%3===1?3.09:2.36;
  C(g,0xd7b36b,(j-9)*.6,d*.445,-.07-length/2,.34,.05,length);
 }
 C(g,dark,0,0,1.76,12.46,4.9,3.52,.15);
 C(g,dark,0,0,6.51,14.76,5.94,5.98,.34);
 for(const d of xe){
  C(g,rim,d*6.32,0,1.34,.18,3.83,1.65,.06);
  C(g,rim,d*3.94,2.95,2.26,.96,1,2.52,.11);
  C(g,rim,d*3.94,3.21,5.06,.96,.48,3.08,.1);
  yt(g,0x0b0f14,d*6.19,2.99,7.86,.49,.04,'y',12);
  yt(g,0x0b0f14,d*6.19,-2.99,7.86,.49,.04,'y',12);
  C(leaf,steel,d*2.06,3.59,-1.1,1.05,.58,.86,.07);
  C(g,rim,d*2.06,2.67,.96,1.54,.44,1.09);
 }
 // Split latch under the transverse keeper, with a folded, ribbed thumb pad.
 netSheet(leaf,steel,0,3.18,0,[[-3.1,-1.79],[-1.05,-1.79],[-1.05,.22],[-.7,.59],[.7,.59],[1.05,.22],[1.05,-1.79],[3.1,-1.79],[3.1,2.32],[2.57,2.85],[-2.57,2.85],[-3.1,2.32]],[],[],.24,'y');
 netSheet(pad,steel,0,0,0,[[2.85,3.06],[4.32,4.15],[7.35,4.15],[7.64,4.03],[7.71,4.25],[7.43,4.39],[4.24,4.39],[2.85,3.3]],[],[],5.14,'x');
 for(const z of [5.15,6.54])C(pad,kt(0xe2e8ee,.72,.24),0,4.511,z,3.82,.24,.69,.115);
}
function slimLabel(g){
 // Folded paper wrap on the straight inspection span. The inside is hollow.
 const paper=kt(0xf2f3ed,.01,.73),tag=Xe(g,-143,15,210);
 const profile=[[-4.8,2.86],[4.8,2.86],[4.8,2.57],[3.18,-2.86],[-3.18,-2.86],[-4.8,2.57]];
 const sheet=new Zs(),slot=new Gs();
 for(const [shape,inset] of [[sheet,0],[slot,.1]]){
  profile.forEach(([z,y],k)=>shape[k?'lineTo':'moveTo'](z-inset*Math.sign(z),y-inset*Math.sign(y)));
  shape.closePath();
 }
 sheet.holes.push(slot);
 sl(tag,new vs(sheet,{depth:29.3,bevelEnabled:false}),paper,14.65,0,0).rotation.y=-Math.PI/2;
 const print=Js(29.3,9.6,22,p=>{
  p.fillStyle='#f6f7f4';p.fillRect(0,0,29.3,9.6);p.fillStyle='#141e2a';
  p.font='bold 1.63px sans-serif';p.fillText('SUPER MICRO',.8,1.93);
  p.font='bold 2.53px monospace';p.fillText('CBL-SAST-1272-100',.72,4.81,27.8);
  p.font='bold 1.56px monospace';p.fillText('72 cm   100 Ω   Slimline ×4',.8,6.68,27.7);
  // UPC-A on the photographed Supermicro label.
  const digits=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
  const encode=v=>[...v].map(c=>digits[+c]).join('');
  const bars='101'+encode('672042')+'01010'+encode('427208').replace(/[01]/g,v=>v==='0'?'1':'0')+'101';
  for(let j=0;j<bars.length;j++)if(bars[j]==='1')p.fillRect(.8+j*.29,7.28,.29,1.68);
 },.02,.69);
 Wr(tag,print,0,2.871,0,29.3,9.6).rotation.x=-Math.PI/2;
 return tag;
}
function slimHarness(g,h){
 const sections=[];
 const points=ribbonPath(h.points.slice(1,-1),12);
 const rings=jacketRings(points,.023),curve=new Qa(rings);
 curve.getPointAt=curve.getPoint;
 curve.getTangentAt=t=>t===0?new I(0,1,0):t===1?new I(0,0,1):curve.getTangent(t);
 // One braided sleeve. Set U from arclength, independent of local ring density.
 const sides=16,geo=new Zr(curve,rings.length-1,2.73,sides,false),uv=geo.attributes.uv;
 const braid=Js(12,18,20,p=>{
  p.fillStyle='#142130';p.fillRect(0,0,12,18);p.lineCap='round';
  for(let i=-1;i<=13;i++)for(let j=-1;j<=19;j++){
   const d=(i+j)%2?1:-1;
   for(const [w,color] of [[.66,'#0d1622'],[.46,d>0?'#344960':'#273747'],[.11,d>0?'#7391a8':'#44596c']]){
    p.strokeStyle=color;p.lineWidth=w;p.beginPath();p.moveTo(i-.43,j-d*.43);p.lineTo(i+.43,j+d*.43);p.stroke();
   }
  }
 },.12,.54);
 braid.map.wrapS=1000;
 const distance=[0],last=rings.length-1,pos=geo.attributes.position;
 for(let i=1;i<=last;i++)distance.push(distance[i-1]+rings[i].distanceTo(rings[i-1]));
 // The flat heat-shrink boots taper into the same jacket rings, without
 // an overlapping inner cylinder. Both end rings are flush with the moulding.
 for(let i=0;i<=last;i++){
  const tail=distance[last]-distance[i],blend=1-Ze(Math.min(distance[i],tail),0,11);
  const n=geo.tangents[i],wide=tail<distance[i]?new I(0,1,0):new I(1,0,0);
  wide.addScaledVector(n,-n.dot(wide)).normalize();
  const thin=n.clone().cross(wide),delta=new I();
  for(let k=0;k<=sides;k++){
   const index=i*(sides+1)+k;uv.setX(index,distance[i]/12);
   if(!blend)continue;
   delta.fromBufferAttribute(pos,index).sub(rings[i]);
   const a=delta.dot(wide),b=delta.dot(thin);
   delta.addScaledVector(wide,a*blend*.98).addScaledVector(thin,-b*blend*.24).add(rings[i]);
   pos.setXYZ(index,delta.x,delta.y,delta.z);
  }
 }
 geo.computeVertexNormals();
 // Share a boundary ring, but each facet belongs to one material only.
 const from=distance.findIndex(v=>v>=12),to=distance.findIndex(v=>v>=distance[last]-12);
 const indices=geo.index.array;
 function boot(a,b){
  const piece=new Ye(),lo=a*(sides+1),hi=(b+1)*(sides+1);
  for(const key of ['position','normal'])piece.setAttribute(key,new Fe(geo.attributes[key].array.slice(lo*3,hi*3),3));
  piece.setIndex(new Fe(indices.slice(a*sides*6,b*sides*6).map(v=>v-lo),1));
  sections.push([sl(g,piece,kt(0x202534,.06,.72),0,0,0),a]);
 }
 boot(0,from);boot(to,last);
 geo.setIndex(new Fe(indices.slice(from*sides*6,to*sides*6),1));
 sections.push([sl(g,geo,braid,0,0,0),0]);
 slimMovingEnds(g,h,slimLabel(g),sections,rings,distance,sides);
}

function standbyTail(g,rocker){
 const shell=0xf2ead6,shade=0xd7cdb4,metal=kt(0xbdbab0,.69,.33),holes=[];
 const rim=[[-4.8,-4.65],[4.8,-4.65],[4.8,4.65],[-4.8,4.65]];
 for(const x of [-2.1,2.1])for(const y of [-2.1,2.1]){
  holes.push([x,y,3.28,3.28]);
  netSheet(g,shade,0,0,-4.8,standbyKey(x,y,1.69),[[x,y,1.88,1.88]],[],9.6);
  for(const d of xe)C(g,metal,x+d*.61,y,-3.65,.18,1.36,8.1);
  C(g,metal,x,y-.78,-3.65,1.4,.2,8.1);
  C(g,metal,x,y,.96,1.4,1.4,1.12);
  yt(g,metal,x,y,4.06,1.29,5.08,'z',10);
 }
 netSheet(g,shell,0,0,.22,rim,holes.map(([x,y])=>[x,y,1.88,1.88]),[],.44);
 netSheet(g,shell,0,0,4.8,rim,holes,[],8.72);
 netSheet(g,shade,0,0,9.58,rim.map(([x,y])=>[x*1.035,y*1.025]),holes,[],.84);
 for(const d of xe)C(g,shade,d*1.63,5.38,2.1,.7,1.46,1.34);
 // The bridge and release pad pivot together on the two fixed posts.
 if(rocker){
  const arm=Xe(rocker,0,-6.26,-2.1);
  arm.userData.terminal=rocker.userData.control;g=arm;
 }
 for(const d of xe)C(g,shell,d*1.63,6.26,1.59,.7,.76,12.9,.085);
 C(g,shell,0,6.26,-4.41,3.96,.76,.9,.09);
 C(g,shade,0,5.52,-4.18,3.6,.81,.87,.07);
 C(g,shell,0,6.41,6.18,3.98,.8,4.65,.13).rotation.x=-.115;
 for(const z of [5.91,6.9,7.89])C(g,shade,0,6.84+(z-6)*.115,z,3.82,.34,.38,.07);
}
// Take the loose loom out through the gap beside 08. The horizontal
// shell leads the turn, below the storage bundle. Both connector shells,
// the cores and the label travel together until clear of the card cage.
function standbyCarry(owner,h){
 const pivot=new I(-30,48,-119),frame=Xe(owner),offset=new I(),angles=new I();
 frame.userData.joint=true;
 // Translation from the midpoint (mm), then local pitch, yaw and roll.
 const keys=[
  [0,0,0,0,0,0],[7.94,-3.27,8.32,-9.17,-18.56,-7.24],
  [13.21,-0.79,14.11,-3.66,-40.34,1.13],[15.3,4.26,19.04,10.65,-62.97,9.35],
  [13.67,13.36,23.99,31.04,-78.36,10.45],[12.71,29.48,28.02,48.15,-80.17,12.22],
  [11.83,50.16,29.25,56.62,-73.4,12.36],[9.98,74.43,26.12,53.01,-62.06,11.1],
  [7.72,100.54,20.83,43.25,-48.09,8.91],[5.24,127.64,14.37,30.17,-32.66,6.22],
  [2.65,155.23,7.31,15.41,-16.48,3.21],[0,183,0,0,0,0]
 ];
 function path(first,scale){
  const points=keys.map(k=>new I().fromArray(k,first).multiplyScalar(scale));
  return new Qa([points[0],...points,points.at(-1)],false,'catmullrom');
 }
 const slide=path(0,1),turn=path(3,Math.PI/180);
 h.poseStandby=t=>{
  const k=(1+t*(keys.length-1))/(keys.length+1);
  turn.getPoint(k,angles);
  frame.rotation.set(angles.x,angles.y,angles.z,'YXZ');
  slide.getPoint(k,frame.position).add(pivot).sub(offset.copy(pivot).applyQuaternion(frame.quaternion));
  frame.position.y-=183*t;
 };
 return frame;
}
let flexStandby;
function standbyBundle(owner,h){
 const frame=standbyCarry(owner,h);
 const g=joint(frame,h.id+'/lift',0,0,0,(p,t)=>{
  p.position.y=standbyStroke*t;
  joints.get(h.id+'/clipA').apply();
 });
 joint(owner,h.id+'/pull',0,0,0,()=>{});
 joints.get(h.id+'/pull').duration=.8;
 // The shared lift pivot also owns the label and moving conductors.
 // Give the spans a whole-cable hit target. The two moulded shells and
 // spring arms keep their own terminal tags, even after mesh batching.
 g.userData.control=h.id+'/grip';
 const slide=Xe(g),a=standbyFrame(g,0),b=standbyFrame(slide,1);
 slide.userData.joint=true;
 // Only extraction holds a thumb pad down. On return the small ramp on
 // the socket cams the hook over its shoulder just before full seating.
 for(const frame of [a,b]){
  const key=h.id+(frame===a?'/clipA':'/clipB');
  const rocker=joint(frame,key,0,6.26,2.1,(node,t)=>{
   const d=frame===a?g.position.y:slide.position.z;
   // Only 0.195 mm separates the tooth from the square shoulder
   // at rest. Keep the hook above it until it can spring fully home.
   node.rotation.x=Math.max(.16*t,.135*Ze(d,0,.18)*(1-Ze(d,1.38,4.15)));
  },[0,.75,4.8]);
  standbyTail(frame,rocker);
 }
 for(const [part,key] of [[a,'/a'],[b,'/b']]){
  // The lift pivot also carries the label and both wire runs. Keep
  // each connector as a rigid pick target when batching the harness.
  part.userData.joint=true;
  target(part,h.id+key,part===a?-3.85:3.85,5.13,5.7);
 }
 const holder=Xe(g),paper=0xf7f4e8;
 holder.userData.joint=true;
 target(holder,h.id+'/grip',0,2.74,-1.83);
 const loop=[[3.13,-2.6],[3.31,-2.6],[3.31,2.6],[3.13,2.6],[3.13,-2.6]];
 sl(holder,new $r(loop.map(v=>new it(...v)),28),paper,0,0,0).rotation.z=Math.PI/2;
 const flag=Xe(holder,0,2.74,-1.83);
 flag.userData.joint=true;
 flag.rotation.set(.336,.135,-.07,'ZYX');
 C(flag,paper,0,0,-8.15,24.2,.19,16.3,.075);
 const mark=Ks(24,16,14,c=>{
  c.fillStyle='#f7f4e8';c.fillRect(0,0,24,16);
  c.fillStyle='#242420';c.textAlign='center';c.font='bold 1.76px monospace';
  c.fillText('CBL-PWEX-1080-10',12,6.7);
  c.font='1.45px monospace';c.fillText('MINIFIT 2×2',12,9.45);
  c.fillText('16 AWG   10 cm',12,12.12);
  for(let k=0;k<69;k++)if(k%5!==1)c.fillRect(2.4+.279*k,1.37,k%3===1?.22:.12,3.38);
 });
 qs(flag,mark,0,.098,-8.15,24,16);
 const cores=[],rings=9,radius=1.16;
 let last=-1,lastRise=-1;
 flexStandby=(prep,previewPress=0)=>{
  const q=Ze(prep,0,1),rise=g.position.y;
  const latch=joints.get(h.id+'/clipB');
  if(q===last&&rise===lastRise){
   if(latch.pose!==Math.max(latch.t,previewPress))latch.apply(Math.max(latch.t,previewPress));
   return;
  }
  last=q;lastRise=rise;
  // The 9.6 mm noses must clear both the header and the PCB edge
  // 16.13 mm ahead of it before the board can move vertically.
  const d=q*(1+q)/2;
  slide.position.z=28*d;
  slide.position.y=-rise;
  flag.rotation.x=.336-.56*Ze(rise,0,10);
  latch.apply(Math.max(latch.t,previewPress));
  const {points:route,near,far}=standbyRoute(rise/standbyStroke,d);
  for(const point of route)point[1]-=rise;
  const p=ribbonPath(route,10),n=p.length-1,arc=[0],u=[new I(1,0,0)];
  const tangent=(line,k)=>line[Math.min(k+1,n)].clone().sub(line[Math.max(0,k-1)]).normalize();
  const t=p.map((v,k)=>tangent(p,k));
  for(let k=1;k<=n;k++){
   const x=u[k-1].clone(),w=t[k-1].clone().add(t[k]);
   u.push(x.addScaledVector(w,-x.dot(t[k])/(1+t[k-1].dot(t[k]))).normalize());
   arc.push(arc[k-1]+p[k].distanceTo(p[k-1]));
  }
  // Unwrap on the same branch through -pi so no wire jumps sides.
  const end=new I(1,0,0),roll=-Math.PI-Math.atan2(u[n].clone().cross(end).dot(t[n]),-u[n].dot(end));
  for(let k=0;k<=n;k++){
   const s=arc[k];
   u[k].applyAxisAngle(t[k],roll*Ze(s,9,arc[n]-9)
    +near*Ze(s,6,18)*(1-Ze(s,28,57))+far*Ze(s,42,70)*(1-Ze(s,80,100)));
  }
  const mid=p.findIndex(v=>v.x>=-42);
  holder.position.copy(p[mid]);
  holder.rotation.set(0,-Math.atan2(t[mid].z,t[mid].x),Math.asin(t[mid].y),'YXZ');
  let index=0;
  for(const x of xe)for(const y of xe){
   const line=p.map((v,k)=>{
    const s=2.1-.76*Ze(Math.min(arc[k],arc[n]-arc[k]),3.6,17);
    return v.clone().addScaledVector(u[k],x*s).addScaledVector(t[k].clone().cross(u[k]),y*s);
   });
   if(!cores[index]){
    const geo=new Zr(new Qa(line),n,radius,rings,false);
    const mesh=sl(g,geo,kt(x>0?0xedbc24:0x1d2025,.06,.49),0,0,0);
    mesh.userData.joint=true;cores.push(geo);
   }
   const geo=cores[index++],{position,normal}=geo.attributes;
   const U=new I(1,0,0),V=new I(),A=new I();
   for(let k=0;k<=n;k++){
    const T=tangent(line,k);
    V.crossVectors(T,U).normalize();U.crossVectors(V,T);
    for(let m=0;m<=rings;m++){
     const idx=k*(rings+1)+m,angle=-m*2*Math.PI/rings;
     A.copy(U).multiplyScalar(Math.cos(angle)).addScaledVector(V,Math.sin(angle));
     position.setXYZ(idx,line[k].x+radius*A.x,line[k].y+radius*A.y,line[k].z+radius*A.z);
     normal.setXYZ(idx,A.x,A.y,A.z);
    }
   }
   position.needsUpdate=normal.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();
  }
 };
 flexStandby(0);
}
