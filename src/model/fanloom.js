// FAN1…8 are chassis looms. FAN9/10 remain captive on the processor coolers.
const fanLoomIds=harness.filter(h=>h.type==='fan'&&!h.device).map(h=>h.id);
function fanLoomFan(id){return 'fan-'+harness[+id.slice(5)-1].to.split(' ').at(-1)}
// Both motherboard sockets in each column are below the rear opening.
// The blind sockets at the opposite ends still serve different cartridges.
function fanAccessFan(id){return 'fan-'+(8-Math.floor(fanLoomIds.indexOf(id)/2))}
// The blind socket is the mating surface during cartridge insertion.
// Its separate retainer screw and its motherboard plug are not handles.
function fanSeatSurface(id,key,hit,surface){
 return key===id+'/seat'&&fanLoomIds.includes(hit)&&fanLoomFan(hit)===id&&
   (surface===hit+'/b'||surface===hit+'/pull');
}
function fanLoomBlock(state,id){
 if(currentOp(state)?.inspection)return null;
 if(fanLoomIds.includes(id)){
  if(currentOp(state)?.key===id+'/a'){
   if(state.removed.has(fanFrameId))return fanFrameTransferBlock(state,id)||'先把风扇架托回机箱上方，保持微抬，再接回主板端。';
   const fan=fanAccessFan(id);
   if(!state.flags[fanGuide]&&!onMat(state,fan))return '先微抬整架，或取出系统风扇 '+fan.slice(4)+'，露出下方的 '+id.slice(5)+' 号主板端插头。';
   return null;
  }
  if(!state.removed.has(fanFrameId))return '先将风扇架放稳在工作台上，取出对应风扇，再拆线座。';
  const fan=fanLoomFan(id),n=+fan.slice(4);
  if(!state.removed.has(fan)||state.flags[fan+'/seat'])return '先提离系统风扇 '+n+'，让模块底部完全脱开盲插座。';
 }
 if(id.startsWith('fan-')&&state.removed.has(id)){
  const wire=fanLoomIds.find(w=>fanLoomFan(w)===id);
  if(wire&&(state.removed.has(wire)||state.flags[wire+'/pull']||state.flags[wire+'/lock/b']))
   return '先在工作台装回 '+wire.slice(5)+' 号延长线，锁好风扇架内的盲插座。';
  if(!state.removed.has(fanFrameId)){
   const loose=fanLoomIds.find(w=>fanAccessFan(w)===id&&state.flags[w+'/lift']);
   if(loose)return '先接回 '+loose.slice(5)+' 号线的主板端插头，再装回系统风扇 '+id.slice(4)+'。';
  }
 }
 return null;
}
for(const id of fanLoomIds){
 const h=harness[+id.slice(5)-1],n=id.slice(5)+' · ',a=id+'/a',b=id+'/b',grip=id+'/grip';
 const lift=id+'/lift',pull=id+'/pull',lock=id+'/lock/b';
 h.desc='四芯风扇延长线。微抬整架或取出后排系统风扇 '+fanAccessFan(id).slice(4)+'，即可拔插主板端。盲插座和余线随架移出。单拆线座时，在工作台放稳整架，取出系统风扇 '+fanLoomFan(id).slice(4)+'，再松开压片。座号、压片和余线路径为教学示意。';
 define(id,[
  act(n+'拔下 '+h.from,'核对 '+h.to+' 的线签。捏住主板端灰色插壳，沿四根针脚垂直提起。不要拉导线或撬动板上的针座。',a,{[lift]:1}),
  act(n+'松开线座压片','在工作台放稳风扇架，托住'+h.to+'。用十字起子逆时针松开侧面的压片螺钉，螺钉留在压片上。',lock,{[lock]:1}),
  act(n+'取下'+h.to,'压片松开后，握住灰色线座，沿托架导槽向下移出。四根压接端子留在插壳内，切勿逐根抽线。',b,{[pull]:1}),
  act(n+'取出风扇延长线','两端脱开后，顺原穿线孔送出小插头，托住余线和盲插座，一起放到防静电垫上。',grip,{},1)
 ],[
  act(n+'取回风扇延长线','核对 '+h.from+' 和'+h.to+'。沿原路穿回小插头，余线贴在风扇架下方，避开叶轮和导向槽。',grip,{},-1),
  act(n+'装回'+h.to,'让四根插针对准上方开口，托住灰色座体向上推入导槽。确认座肩平贴、出线位置居中，继续托稳座体。',b,{[pull]:0}),
  act(n+'固定线座压片','复位金属压片，确认没有压住导线。对正原孔，顺时针拧紧侧面的十字螺钉，轻拉插壳确认不松脱。',lock,{[lock]:0}),
  act(n+'接回 '+h.from,'托稳风扇架。将偏置导向筋对准主板针座，确认四个孔都与针脚对齐。垂直按下插壳，检查底边贴平。',a,{[lift]:0})
 ]);
}
function fanLoomCamera(id,action,center,box){
 const h=harness[+id.slice(5)-1],k=action.key;
 if(k.endsWith('/grip')){
  // Follow the same part through the lift and its return, including a rack offset.
  const node=h.trayRoot;
  box.setFromObject(node,true).expandByScalar(9);
  return {yaw:on(19),tilt:on(48)};
 }
 const front=h.points.at(-1)[2]>148;
 if(k.endsWith('/lock/b')){
  center.y-=.6;center.z+=(front?1:-1)*(re.flags[k]?-3:1);
  // The front row sits just behind the disk backplane. Keep the eye in
  // the gap even on a tall phone instead of shooting through the board.
  box.setFromCenterAndSize(center,new I(22,19,19));
  return {yaw:on(front?-44:-153),tilt:on(-22),fov:49};
 }
 const near=k.endsWith('/a');
 if(near){
  const half=re.flags[fanGuide]?16.6:5.6;
  center.y+=re.flags[id+'/lift']?-half:half;
  center.z+=1.7;
  box.setFromCenterAndSize(center,new I(40,2*half+25,34));
  return {yaw:on(151),tilt:on(31)};
 }
 center.x+=1.48;
 center.y+=re.flags[id+'/pull']?12:-5;
 box.setFromCenterAndSize(center,new I(38,38,41));
 // On the mat the motherboard can be just behind the last socket.
 // Stay inside the gap instead of looking through the back of its PCB.
 return {yaw:on(front?-67:-113),tilt:on(-25),fov:onMat(re,fanFrameId)?54:undefined};
}
// Round each fold inside its adjacent segments, preserving both entry tangents.
function fanLoomSpine(points){
 const path=points.slice(1,-1).map(p=>new I(...p)),spine=[path[0]];
 const line=p=>{
  const a=spine.at(-1),n=Math.ceil(a.distanceTo(p)/2.1);
  for(let j=1;j<=n;j++)spine.push(a.clone().lerp(p,j/n));
 };
 for(let i=1;i<path.length-1;i++){
  const p=path[i],a=p.clone().sub(path[i-1]),b=path[i+1].clone().sub(p);
  const limit=.493*Math.min(a.length(),b.length());a.normalize();b.normalize();
  const axis=a.clone().cross(b),angle=Math.atan2(axis.length(),a.dot(b));
  if(angle<.001)continue;
  const slope=Math.tan(angle/2),r=Math.min(13,limit/slope),n=Math.ceil(angle/.15);
  const q=p.clone().addScaledVector(a,-r*slope),d=axis.normalize().clone().cross(a).multiplyScalar(r),c=q.clone().add(d);
  line(q);
  for(let j=1;j<=n;j++)spine.push(c.clone().sub(d.clone().applyAxisAngle(axis,angle*j/n)));
 }
 line(path.at(-1));return spine;
}
// Keep the exact four crimps on both moving housings. A transported frame
// stops the bundle from rolling over when its two end axes become parallel.
function fanLoomFlex(g,h,board,socket,tag){
 const base=fanLoomSpine(h.points),n=base.length-1,arc=[0];
 for(let i=1;i<=n;i++)arc.push(arc.at(-1)+base[i].distanceTo(base[i-1]));
 const L=arc[n],R=14.5,len=(L-R*Math.PI)/2,front=141+len/2;
 const cx=h.points.at(-1)[0]+39.8;
 const loose=arc.map(d=>{
  const a=fi.clamp((d-len)/R,0,Math.PI),z=front-Math.min(d,len,L-d)-R*Math.sin(a);
  const y=31.67+.59*(1-Ze(d,6,20))+2.92*(1-Ze(L-d,7,26));
  return new I(cx+R*Math.cos(a),y,z);
 });
 const labelPos=new I(...h.points[5]).lerp(new I(...h.points[6]),.5);
 labelPos.x-=2.65;
 let idx=0;
 for(let i=1;i<n;i++)if(base[i].distanceToSquared(labelPos)<base[idx].distanceToSquared(labelPos))idx=i;
 // Set the sleeve on a straight section on the mat, clear of the return.
 const collarAt=fi.clamp(arc[idx],24,len-19);
 for(let i=0;i<=n;i++)loose[i].y+=.72*(1-Ze(Math.abs(arc[i]-collarAt-2),11,22));
 // These rear leads pass under the front leads. As the plug rises, shorten
 // the straight exit before the first bend, then taper back to the old path.
 const relief=['FAN2','FAN4','FAN6'].includes(h.from)
  ?arc.map(d=>.32*Math.min(d/5.4,1)*(1-Ze(d,15,35))):null;
 // Feed slack into the outside bend of the service loop. This keeps the
 // two entries and the rubber-grommet crossings stationary under the tray.
 const turn=new I(...h.points[6]);
 let bend=0;
 for(let k=1;k<n;k++)if(base[k].distanceToSquared(turn)<base[bend].distanceToSquared(turn))bend=k;
 const weights=arc.map(d=>Ze(d,arc[bend]-27,arc[bend]-4)*(1-Ze(d,arc[bend]+19,arc[bend]+43)));
 const cords=trayColors.map(color=>{
  const mesh=sl(g,new Zr(new Qa([new I(),new I(0,1,0)]),n,.67,7,false),kt(color,.075,.47),0,0,0);
  mesh.userData.joint=true;return mesh;
 });
 const copy=()=>base.map(()=>new I()),line=copy(),tan=copy(),wide=copy(),strands=cords.map(copy);
 const X=new I(1,0,0),Y=new I(0,1,0),Z=new I(0,0,1),T=new I(),U=new I(),V=new I(),W=new I(),B=new I();
 const up=new I(),tail=new I(),axis=new I(),normal=new I();
 // Feed the small plug along the released lead, through the original
 // grommets. The larger socket exits below its own row, then rises outside
 // the sheet metal. The same arc runs backwards when threading a new lead.
 const path=copy(),[sx,,sz]=h.points.at(-1),side=sz>148?1:-1;
 const r1=5,r2=18,straight=39,knee=r1*Math.PI/2+straight,exit=knee+r2*Math.PI/2;
 function runout(p,d){
  const a=Math.min(Math.PI/2,d/r1),b=fi.clamp((d-knee)/r2,0,Math.PI/2);
  const z=r1*(1-Math.cos(a))+fi.clamp(d-r1*Math.PI/2,0,straight)+r2*Math.sin(b);
  const after=Math.max(0,d-exit),turn=fi.clamp((after-len)/R,0,Math.PI);
  const y=r1*Math.sin(a)+r2*(1-Math.cos(b))+Math.min(after,len,L-after)+R*Math.sin(turn);
  p.set(sx+R*(Math.cos(turn)-1),path[n].y+y,sz+side*z);
 }
 function unthread(amount,flat){
  const feed=(L+exit)*amount,angle=flat*Math.PI/2;
  for(let k=0;k<=n;k++)path[k].copy(line[k]);
  for(let k=0,j=1;k<=n;k++){
   const p=line[k],d=arc[k]+feed;
   if(d<L){
    while(j<n&&arc[j]<d)j++;
    p.copy(path[j-1]).lerp(path[j],(d-arc[j-1])/(arc[j]-arc[j-1]));
   }else runout(p,d-L);
   if(flat){
    // Fold onto the mat about the two ends, after clearing the cage.
    const rise=front-loose[k].z;
    p.x=fs(p.x,loose[k].x,flat);
    p.y=fs(path[n].y+r1+r2,loose[k].y,flat)+rise*Math.cos(angle);
    p.z=fs(p.z,front,flat)-rise*Math.sin(angle);
   }
  }
  if(amount<1){
   board.quaternion.setFromUnitVectors(Y,T.subVectors(line[1],line[0]).normalize());
   const d=feed-exit,turn=fi.clamp((d-len)/R,0,Math.PI);
   const tilt=Math.min(Math.PI/2,feed/r1)-fi.clamp((feed-knee)/r2,0,Math.PI/2);
   socket.rotation.set(side*tilt,0,turn);
  }else{
   board.rotation.set(-angle,0,0);
   socket.rotation.set(-angle,0,Math.PI);socket.rotateY(angle);
  }
 }
 // At rest the common fan plug key faces upwards on the mat. The taller
 // blind housing rests on its broad side, with its pins still in the shroud.
 let lastA,lastB,lastT,lastHold;
 return function pose(w,t,dirty){
  // A temporary release in the exploded view shares the service bend
  // without changing which plugs the trainee has actually disconnected.
  const inlet=joints.get(h.id+'/lift'),lift=inlet.pose??inlet.t,pull=joints.get(h.id+'/pull').t;
  // The upper socket follows the tray. Until the header releases, feed
  // the service loop downwards to keep the plug fixed on the board.
  const guide=fanFrameStroke*Ze(joints.get(fanGuide)?.t??0,0,1),hold=guide*(1-Ze(lift,0,1));
  const carrying=lift===1&&pull===1?t:0,flat=Ze(carrying,.56,.88);
  w.y+=216*Ze(carrying,.41,.57);
  if(!dirty&&lastA===lift&&lastB===pull&&lastT===carrying&&lastHold===hold)return;
  lastA=lift;lastB=pull;lastT=carrying;lastHold=hold;
  const a=11.2*Ze(lift,0,1),b=-19.2*Ze(pull,0,1);
  // Use the housing's actual rise. When the cage is supported the
  // working loop rises as well. Clear both outboard NVMe runs just
  // after the pins release, before reaching the data cables.
  const left=h.from==='FAN8',right=!withRaid&&h.from==='FAN1';
  const gather=left||right?Ze(a+guide-hold,7.5,11.2):0;
  board.quaternion.identity();socket.quaternion.identity();
  for(let k=0;k<=n;k++){
   const d=arc[k],e=L-d,p=line[k].copy(base[k]);
   p.y+=(a-hold)*(1-Ze(d,5,40))+b*(1-Ze(e,7,46));
   if(gather){
    const slide=gather*(1-Ze(d,6,31));
    p.x+=(left?11:-3)*slide;
    if(left)p.z+=5*slide;
   }
  }
  // Retain a short straight section inside the insulation supports.
  for(let k=0;k<=n;k++){
   const d=arc[k],e=L-d;
   if(d<8)line[k].lerp(T.copy(line[0]).addScaledVector(Y,d),1-Ze(d,2,8));
   if(e<9)line[k].lerp(T.copy(line[n]).addScaledVector(Y,-e),1-Ze(e,2,9));
   if(relief)line[k].y-=a*relief[k];
  }
  if(a||b||hold)for(let pass=0;pass<3;pass++){
   let span=0,slope=0;
   for(let k=1;k<=n;k++){
    const len=T.subVectors(line[k],line[k-1]).length();
    span+=len;slope+=T.x*(weights[k]-weights[k-1])/len;
   }
   if(Math.abs(span-L)<.001||Math.abs(slope)<.2)break;
   const offset=fi.clamp((L-span)/slope,-6,6);
   for(let k=1;k<n;k++)line[k].x+=weights[k]*offset;
  }
  if(carrying)unthread(Ze(carrying,0,.41),flat);
  up.copy(Y).applyQuaternion(board.quaternion);tail.copy(Y).applyQuaternion(socket.quaternion);
  board.position.copy(line[0]).addScaledVector(up,-4.2);
  socket.position.copy(line[n]).addScaledVector(tail,5.85);
  let at=idx;
  const labelDistance=fs(arc[idx],collarAt,flat);
  while(at>1&&arc[at]>labelDistance)at--;
  const between=(labelDistance-arc[at])/(arc[at+1]-arc[at]);
  tag.position.copy(line[at]).lerp(line[at+1],between);
  tag.quaternion.setFromUnitVectors(Y,T.subVectors(line[at+2],line[at-2]).normalize());
  for(let k=0;k<=n;k++){
   const t=tan[k].subVectors(line[Math.min(n,k+1)],line[Math.max(0,k-1)]).normalize();
   if(k===0){wide[k].copy(X).applyQuaternion(board.quaternion);continue}
   const prev=tan[k-1],v=wide[k].copy(wide[k-1]);
   v.addScaledVector(T.copy(prev).add(t),-v.dot(t)/Math.max(.000001,1+prev.dot(t))).normalize();
  }
  const end=normal.copy(Z).applyQuaternion(socket.quaternion),last=wide[n];
  const roll=Math.atan2(axis.crossVectors(last,end).dot(tan[n]),last.dot(end));
  for(let k=0;k<=n;k++){
   // Gather the four wires by their distance from the moving crimp face.
   const d=arc[k],e=L-d,exit=relief?d-a*relief[k]*(1-flat):d;
   const pack=Ze(Math.min(exit,e),.75,13),step=e<d?2.50:2.54;
   const v=wide[k].applyAxisAngle(tan[k],roll*Ze(d,8,L-8));
   B.crossVectors(tan[k],v);
   for(let j=0;j<4;j++){
    const x=(j-1.5)*step*(1-pack)+(j<2?-.94:.94)*pack,y=(j&1?1:-1)*.94*pack;
    strands[j][k].copy(line[k]).addScaledVector(v,x).addScaledVector(B,y);
   }
  }
  for(let j=0;j<4;j++){
   const mesh=cords[j],geo=mesh.geometry,run=strands[j],{position:pos,normal:nrm}=geo.attributes;
   U.copy(X);
   for(let k=0;k<=n;k++){
    T.subVectors(run[Math.min(n,k+1)],run[Math.max(0,k-1)]).normalize();
    V.crossVectors(T,U);if(V.lengthSq()<1e-8)V.crossVectors(T,Math.abs(T.z)<.8?Z:Y);
    V.normalize();U.crossVectors(V,T).normalize();
    const q=run[k];
    for(let m=0;m<=7;m++){
     const i=k*8+m,angle=-m*2*Math.PI/7;
     W.copy(U).multiplyScalar(Math.cos(angle)).addScaledVector(V,Math.sin(angle));
     pos.setXYZ(i,q.x+.67*W.x,q.y+.67*W.y,q.z+.67*W.z);nrm.setXYZ(i,W.x,W.y,W.z);
    }
   }
   pos.needsUpdate=nrm.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();
  }
 };
}
// The stamped retainer is a chassis part. Only the grey header, four wires,
// crimp housings and sleeve belong to the removable CBL-PWEX-1069.
function trayHarness(g,h,body){
 const {id,points}=h,[x,,z]=points.at(-1);
 h.trayRoot=g;
 // Joint positions are the two housing datums. An instant reset must also
 // reapply the current shape, even when the mechanical flags did not change.
 let dirty=true;
 const reset=()=>{dirty=true},plug=joint(g,id+'/lift',...points[0],reset),
       head=joint(g,id+'/pull',x,62,z,reset),tag=Xe(g);
 plug.userData.control=id+'/a';head.userData.control=id+'/b';
 plug.userData.joint=head.userData.joint=tag.userData.joint=true;tag.userData.control=id+'/grip';
 joints.get(id+'/pull').duration=.47;
 const ivory=0xaaa99e,edge=0x878981,base=0x696e69,resin=0x3f403d,tin=0xc5b487;
 const outline=(a,b)=>[[-a,-b],[a,-b],[a,b],[-a,b]];
 const slots=Array.from({length:4},(_,j)=>[(j-1.5)*2.54,0,1.74,1.8]);
 netSheet(plug,ivory,0,-.78,0,outline(5.31,2.19),slots,[],10.16,'y');
 for(const [a] of slots){
  C(plug,resin,a,1.65,0,1.74,4.9,1.8);
  for(const side of xe)C(plug,tin,a+side*.41,-2.87,0,.21,4.65,1.15);
  C(plug,base,a,.95,-2.21,1.22,3.34,.07);
  C(plug,tin,a,1.64,-2.26,.72,1.25,.05);
  C(plug,edge,a,4.18,0,1.88,.22,1.94);
 }
 for(const a of [-4.8,2.26])C(plug,ivory,a,-.68,2.81,.74,9.96,1.31,.12);
 C(plug,edge,-1.27,2.51,2.74,7.54,1.23,1.12,.13);
 const guide=cutGroup(body,id+'/blind'),holder=Xe(guide,x,0,z),leaves=[];
 // The grey connector exits downward. Its keeper bolt sits outside the
 // slot and remains a separate target even when the connector is absent.
 const seat=Xe(guide,x,56.31,z);
 seat.rotation.x=Math.PI/2;
 registerSocket(seat,9.18,15.22,0,id+'/b');
 C(head,edge,0,-2.35,0,8.6,6.7,14.74,.36);
 C(head,ivory,0,-5.38,0,9.18,.78,15.22,.22);
 C(head,base,0,.89,0,6.64,.29,11.84);
 for(let j=0;j<4;j++){
  const a=(j-1.5)*2.5;
  C(head,resin,0,-5.81,a,1.98,.16,1.86);
  C(head,resin,0,1.07,a,1.83,.13,1.75);
  C(head,tin,0,3.12,a,.66,4.06,.64,.07);
 }
 for(const d of xe){
  C(head,ivory,3.91*d,3.4,0,1.04,5.24,12.73,.17);
  C(head,ivory,0,3.4,6.61*d,8.86,5.24,1.1,.17);
  // CSE-418G2TS cage photographs show an outward-facing Phillips screw
  // and folded keeper. How far the loosened edges relax is illustrative.
  C(holder,Ce,5.69*d,66.23,0,2.16,.74,15.58);
  const tab=Xe(holder,4.98*d,65.88,0);tab.userData.joint=true;tab.userData.control=id+'/keeper';
  leaves.push([tab,d]);
  C(tab,an,0,-4.91,0,.54,9.84,15.55,.09);
  C(tab,Ln,-d*.46,-9.94,0,1.43,.49,15.55,.11);
  C(tab,Ce,-d*.56,-10.17,0,1.25,.11,14.67,.05);
 }
 const side=z>148?1:-1,lock=id+'/lock/b';
 const face=[[-5.29,-3.22],[-3.84,-4.73],[3.84,-4.73],[5.29,-3.22],[5.29,4.81],[-5.29,4.81]];
 netSheet(holder,an,0,60.93,side*8.12,face,[],[[0,-.55,1.33]],.75);
 yt(holder,Ln,0,60.38,side*8.62,2.74,.31,'z',28);
 const bolt=joint(holder,lock,0,60.38,side*9.29,(node,t)=>{
  // The retaining screw stays with its keeper in this service sequence.
  node.position.z+=side*3.45*t;node.rotation.z=side*4.6*Math.PI*t;
  for(const [tab,d] of leaves)tab.rotation.z=.154*d*Ze(t,.62,1);
 },[0,0,side*.66]);
 joints.get(lock).duration=.68;
 yt(bolt,Ce,0,0,0,2.31,1.03,'z',32);
 yt(bolt,Ln,0,0,side*.54,1.97,.18,'z',32);
 yt(bolt,an,0,0,-side*2.53,1.02,4.14,'z',16);
 for(let j=0;j<8;j++)yt(bolt,Ce,0,0,-side*(.82+.48*j),1.13,.19,'z',16);
 for(const angle of [.24,.24+Math.PI/2])C(bolt,Ae,0,0,side*.644,3.06,.62,.062,.03).rotation.z=angle;
 const sleeve=Ks(13.62,14.6,16,c=>{
  c.fillStyle='#eae9df';c.fillRect(0,0,13.62,14.6);c.fillStyle='#383a3b';
  c.font='bold 1.35px sans-serif';c.textAlign='center';
  for(const off of [3.4,10.21]){
   c.save();c.translate(off-.28,7.3);c.rotate(Math.PI/2);c.fillText('CBL-PWEX-1069',0,.06);
   c.font='bold 1.24px sans-serif';c.fillText(off<7?'REV D':h.from,0,1.47);c.restore();
  }
 });
 sl(tag,new ja(2.17,2.17,14.6,20,1,true),sleeve,0,0,0);
 const collar=[[2.03,-1.12],[2.39,-1.12],[2.39,1.12],[2.03,1.12],[2.03,-1.12]];
 sl(tag,new $r(collar.map(p=>new it(...p)),16),In,0,10.65,0);
 C(tag,In,2.47,10.65,0,1.22,2.81,2.42,.19);
 target(plug,id+'/a',0,1.15,-2.24);
 // The two retaining leaves sit outside the shell. Aim at the free
 // underside lip between a crimp exit and the nearest corner.
 target(head,id+'/b',-1.95,-5.77,5.88*side);
 target(tag,id+'/grip',0,0,0);
 const flex=fanLoomFlex(g,h,plug,head,tag);
 h.trayPose=(w,t)=>{
  flex(w,t,dirty);dirty=false;
 };
 h.trayPose(g.position,0);
}
