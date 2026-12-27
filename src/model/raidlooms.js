// SlimSAS ×8 at J17/J18. The branched topology follows Broadcom's 95xx
// user guide, cable 05-60004-00. The routing, labels and lengths match this
// training chassis. All shoulders use local +Z out of the port and +Y at the latch.
function raidSlim8(g,leaf,pad){
 const dark=kt(0x181c24,.09,.54),edge=kt(0x333945,.08,.44),alloy=kt(0xc1cad1,.69,.28);
 C(g,0x486949,0,0,-2.6,22.6,.84,5.2,.08);
 for(const d of xe)for(let j=0;j<37;j++){
  const length=j%3===0?4.95:4.16;
  C(g,0xddb662,.6*(j-18),.445*d,-.08-length/2,.36,.05,length);
 }
 // The middle of the moulding is recessed for the two moving tangs.
 C(g,dark,0,-.36,5.95,25.86,5.68,11.9,.34);
 C(g,edge,0,-.33,.27,26.52,5.92,.54,.14);
 C(g,dark,0,0,11.41,22.76,5.43,1.18,.15);
 for(const d of xe){
  C(g,dark,9.2*d,2.71,5.3,7.41,1.16,10.59,.24);
  C(g,edge,5.44*d,3.34,3.43,.81,1.14,6.42,.16);
  C(g,edge,12.97*d,-.16,5.83,.49,4.55,8.81,.13);
  for(const z of [2.1,8.5]){
   yt(g,0x0b1016,10.79*d,3.31,z,.76,.06,'y',16);
   yt(g,edge,10.79*d,3.36,z,.43,.06,'y',12);
  }
  C(leaf,alloy,d*3.48,3.64,-2.03,1.45,.68,.86,.07);
  C(leaf,alloy,d*3.48,3.26,-.49,1.55,.25,4.02);
 }
 netSheet(leaf,alloy,0,3.26,0,[[-4.25,1.49],[4.25,1.49],[4.25,3.3],[3.78,3.84],[-3.78,3.84],[-4.25,3.3]],[],[],.25,'y');
 netSheet(pad,alloy,0,0,0,[[3.8,3.13],[5.51,4.43],[9.55,4.43],[10.16,4.27],[10.24,4.53],[9.61,4.71],[5.43,4.71],[3.8,3.39]],[],[],7.56,'x');
 for(const z of [6.54,7.76,8.98])C(pad,0xe1e6ea,0,4.86,z,5.94,.32,.61,.14);
}
// The board header accepts a single PCB between opposed springs.
// The backplane has a tongue of its own and takes two contact carriers.
function raidMcio8(g,leaf,tab,pair='00/01',vertical=false){
 const resin=kt(0x212831,.1,.58),edge=kt(0x39414d,.13,.49),alloy=kt(0xc0c9d0,.67,.29);
 if(vertical){
  C(g,0x345c47,0,0,-4.47,22.42,1.54,5.03,.1);
  C(g,resin,0,-.13,-1.07,24.36,5.07,2.76,.25);
  for(const d of xe)for(let j=0;j<37;j++){
   const length=j%3===0?3.76:3.16;
   C(g,0xc8a354,(j-18)*.6,d*.78,-2.79-length/2,.35,.02,length);
  }
 }else for(const d of xe){
  C(g,resin,0,1.62*d,-3.11,23.62,.89,6.22,.08);
  if(d>0)C(g,alloy,0,-2.22,-3.12,24.18,.31,6.24,.06);
  C(g,alloy,d*11.97,.09,-3.06,.27,4.72,6.12,.065);
  for(let j=0;j<37;j++){
   const length=j%3===0?5.97:5.22;
   C(g,0xd9ae57,(j-18)*.6,1.13*d,-.04-length/2,.35,.09,length);
  }
 }
 C(g,resin,0,-.13,5.82,25.37,5.49,11.64,.32);
 C(g,edge,0,-.04,.43,25.88,5.58,.86,.12);
 C(g,edge,0,0,11.73,22.6,5.29,.54,.18);
 for(const d of xe){
  if(!vertical)C(g,alloy,d*8.84,2.32,-3,5.9,.35,6);
  C(g,resin,d*9.32,2.79,5.63,6.6,.78,9.8,.17);
  yt(g,0x141920,d*10.44,3.21,7.83,.68,.07,'y',16);
  if(vertical){
   C(leaf,alloy,d*2.42,2.95,-2.45,1.4,.2,5.5);
   C(leaf,alloy,d*2.42,2.81,.56,1.4,.2,.89).rotation.x=.36;
   C(leaf,alloy,d*2.42,3.18,-4.45,1.13,.55,1.11,.1);
  }else{
   C(leaf,alloy,d*3.43,2.59,-1.79,1.55,.25,4.91);
   C(leaf,alloy,d*3.43,2.86,-3.46,1.32,.49,1.2,.105);
  }
  C(g,alloy,d*3.28,3.44,3.56,1.21,1.98,.49);
 }
 C(leaf,alloy,0,2.68,.97,8.42,.27,.77);
 C(g,alloy,0,4.36,3.55,7.58,.4,.94,.11);
 C(g,0x1767ae,0,3.56,2.99,4.76,.25,2.23).rotation.x=-.27;
 const tape=0x217dc4;
 C(tab,tape,0,0,0,10.42,.43,6.3,.21);
 for(const d of xe)C(tab,0x529cdb,d*4.68,.22,0,.24,.05,4.77);
 Nn(tab,pair,'#132c40',0,.235,0,7.22,3.7,'top','#f5f7f2');
 const strap=C(g,tape,0,0,0,4.76,.24,1);strap.userData.joint=true;
 strap.userData.control=tab.userData.control;
 return t=>{
  const len=6.85+2.29*t;
  strap.position.set(0,3.82+.42*t,3.86+len/2);
  strap.rotation.x=-Math.atan2(.84*t,len);
  strap.scale.z=Math.hypot(len,.84*t);
  tab.position.set(0,3.82+.84*t,6.99+len);
 };
}
function raidTerminal(g,h,index){
 const card=!index,vertical=card&&h.direct,mcio=vertical||index===1&&!h.branch,origin=card?h.points[0]:index===1?h.points.at(-1):h.branch;
 const axis=h.id+['/lift','/pull','/liftB'][index],key=h.id+['/a','/b','/branch'][index],lock=h.id+'/clip'+'ABC'[index];
 const carrier=Xe(g);carrier.userData.joint=true;
 const head=joint(carrier,axis,...origin,(node,t)=>{
  if(vertical)node.position.y+=8.5*t;else node.position.z+=(card?8:mcio?-8.5:-6.4)*t;
  joints.get(lock).apply();
 });
 head.userData.control=key;
 const frame=slimFrame(head,[0,0,0],true);
 if(vertical)frame.rotation.set(-Math.PI/2,0,-Math.PI/2);
 else if(card)frame.rotation.set(0,0,Math.PI/2);
 frame.userData.terminal=key;
 const stroke=()=>Math.abs(vertical?head.position.y-origin[1]:head.position.z-origin[2]);
 if(mcio){
  const leaf=Xe(frame);leaf.userData.joint=true;leaf.userData.control=lock;
  const tab=joint(frame,lock,0,0,0,(_,t)=>{
   const d=stroke(),cam=Ze(d,0,.42)*(1-Ze(d,3.91,5.14));
   leaf.position.y=-.31*Math.max(t,cam);draw(t);
  },[0,.26,0]);
  const draw=raidMcio8(frame,leaf,tab,h.pair?.replace('–','/'),vertical);draw(0);
 }else{
  const leaf=joint(frame,lock,0,0,0,(node,t)=>{
   const d=stroke(),cam=Ze(d,0,card?.29:.11)*(1-Ze(d,card?2.56:1.66,card?3.5:2.74));
   const press=Math.max(t,cam);
   node.position.y=-(card?.59:.15)*press;
   hinge.rotation.x=(card?.115:.135)*press;
  });
  const y=card?3.13:3.06,z=card?3.8:2.85;
  const hinge=Xe(leaf,0,y,z),pad=Xe(hinge,0,-y,-z);
  hinge.userData.joint=pad.userData.joint=true;
  (card?raidSlim8:slimTail)(frame,leaf,pad);
  target(pad,lock,0,card?5.02:4.63,card?7.76:5.15);
 }
 target(frame,key,card||mcio?8.6:5.24,card?3.29:mcio?3.18:2.97,card?6.4:7.54);
 const inverse=frame.quaternion.clone().invert(),tail=card||mcio?12:9.5;
 return {stroke,tail,origin,preview(travel,press){
  const slide=joints.get(axis),clip=joints.get(lock);
  if(slide.pose!==Math.max(slide.t,travel))slide.apply(Math.max(slide.t,travel));
  if(clip.pose!==Math.max(clip.t,press))clip.apply(Math.max(clip.t,press));
 },align(p,tangent,wide){
  const axis=tangent.clone().multiplyScalar(card?1:-1),up=axis.clone().cross(wide);
  carrier.quaternion.setFromRotationMatrix(new ae().makeBasis(wide,up,axis)).multiply(inverse);
  carrier.position.copy(p).addScaledVector(axis,-tail).sub(head.position.clone().applyQuaternion(carrier.quaternion));
 }};
}
// Affix the white sleeve to a straight length of braid. Local X runs along
// the cord. The folded label wraps underneath both curved sides.
function raidBand(root,h,leg){
 const tag=Xe(root),sas=!!h.branch,r=leg?2.54:4.22,w=leg?16.6:31.5,d=leg?7.1:11.7;
 tag.userData.joint=true;tag.userData.control=h.id+'/carry';
 const profile=[[-d/2,r],[d/2,r],[d/2,.58],[r*.85,-.75*r],[r*.53,-r],[-r*.53,-r],[-r*.85,-.75*r],[-d/2,.58]];
 const paper=new Zs(),cut=new Gs();
 for(const [shape,scale] of [[paper,1],[cut,.974]]){
  for(const [j,[z,y]] of profile.entries())shape[j?'lineTo':'moveTo'](scale*z,scale*y);
  shape.closePath();
 }
 paper.holes.push(cut);
 sl(tag,new vs(paper,{depth:w,bevelEnabled:false}),0xeff1ea,w/2,0,0).rotation.y=-Math.PI/2;
 const ink=Js(w,d,20,c=>{
  c.fillStyle='#f7f6f0';c.fillRect(0,0,w,d);
  c.fillStyle=sas?'#e09a40':'#3980b8';c.fillRect(0,0,leg?3.48:6.29,d);
  c.fillStyle=sas?'#191f28':'#ffffff';
  c.font='bold '+(leg?2.16:3.87)+'px monospace';c.textAlign='center';
  c.fillText(leg?'P'+(leg-1):h.id.slice(5),leg?1.74:3.15,leg?4.3:6.01);
  c.fillStyle='#1b2027';
  if(leg){
   c.font='bold 2.32px monospace';c.fillText(leg===1?'EXP A':'EXP B',10,3.36);
   c.font='bold 1.32px monospace';c.fillText('SLIMSAS ×4',10,5.46);return;
  }
  c.fillStyle=sas?'#191f28':'#ffffff';c.font='bold 1.74px monospace';c.fillText(h.direct?'CPU':sas?'C1':'C0',3.15,9.15);
  c.fillStyle='#1b2027';c.textAlign='left';
  c.font='bold 2.38px monospace';c.fillText(h.direct?h.from:sas?'J18   SAS EXP':'J17   U.2 ENABLER',7.21,3.11,23.54);
  c.font='bold 1.79px monospace';c.fillText(sas?'SFF-8654   8i → 2×4i':'MCIO ×8   NVMe '+(h.pair??'00/01'),7.21,5.92,23.5);
  for(let j=0;j<73;j++)if((j%5)!==1)c.fillRect(7.28+j*.313,7.05,j%3?.17:.3,3.53);
 },.01,.66);
 qs(tag,ink,0,r+.02,0,w,d);
 return tag;
}
function raidBraid(sas){
 const mat=hi(10,12,16,c=>{
  c.fillStyle='#121820';c.fillRect(0,0,10,12);c.lineCap='round';
  for(let x=-1;x<=11;x++)for(let y=-1;y<=13;y++){
   const k=(x+y)%2?1:-1;
   c.save();c.translate(x,y);c.rotate(k*.76);
   c.fillStyle=k>0?sas?'#3e4248':'#304256':sas?'#2b3038':'#273344';
   c.fillRect(-.73,-.45,1.46,.9);
   c.fillStyle=k>0?sas?'#626870':'#586f84':sas?'#454952':'#3e5066';
   for(const v of [-.32,-.09,.14])c.fillRect(-.62,v,1.24,.08);
   c.restore();
  }
 });
 mat.metalness=.11;mat.roughness=.62;mat.polygonOffset=false;
 return mat;
}
// The two 4-lane exits are offset either side of the stamped divider.
function raidFork(g,id){
 const split=Xe(g),black=kt(0x191d24,.065,.62);
 split.userData.joint=true;split.userData.control=id+'/carry';
 C(split,black,0,0,0,11.56,8.61,16,1.15);
 for(const z of [-6,5.92])C(split,0x3d4249,0,0,z,11.84,8.87,.79,.36);
 for(const d of xe)yt(split,black,2.68*d,0,7.42,2.8,1.21,'z',18);
 Nn(split,'SAS  ×8','#eee9dc',0,4.32,.11,9.3,2.89,'top');
 return split;
}
// A clamped spline gives each moulded boot a tangent lead-in. Sample once
// in millimetres so the texture, labels and branching point retain their
// position on the cord even when the released ends have gathered slack.
function raidRun(g,h,route,leg,start,end,braid){
 const pts=ribbonPath(route,14),arc=[0];
 for(let k=1;k<pts.length;k++)arc.push(arc[k-1]+pts[k].distanceTo(pts[k-1]));
 const L=arc.at(-1),N=Math.ceil(L/1.49),step=L/N,sides=18;
 if(h.direct)h.straightLength=L+start.tail+end.tail;
 const base=[],line=[],tan=[],span=[],uv=[],indices=[],ring=[];
 const geo=new Ye(),R=leg?2.38:4.01;
 let cursor=1;
 for(let i=0;i<=N;i++){
  const s=i*step;
  while(cursor<arc.length-1&&arc[cursor]<s)cursor++;
  const p=pts[cursor-1].clone().lerp(pts[cursor],(s-arc[cursor-1])/(arc[cursor]-arc[cursor-1]));
  base.push(p);line.push(new I());tan.push(new I());
  const edge=Math.min(start?s:Infinity,end?L-s:Infinity),wide=leg?5.24:9.77,thin=leg?2.08:2.19;
  const blend=1-Ze(edge,0,leg?10:end&&L-s<s?7.5:12.8);
  span.push([R+(wide-R)*blend,R+(thin-R)*blend]);
  for(let j=0;j<=sides;j++){
   const v=i*(sides+1)+j;
   if(i&&j)indices.push(v-sides-2,v-sides-1,v,v-sides-2,v,v-1);
   uv.push(s/10,(leg?1:2)*j/sides);
  }
 }
 for(let j=0;j<=sides;j++)ring.push([Math.cos(j*Math.PI*2/sides),Math.sin(j*Math.PI*2/sides)]);
 const pos=new he(new Float32Array(3*(N+1)*(sides+1)),3);
 geo.setAttribute('position',pos);geo.setAttribute('uv',new he(uv,2));geo.setIndex(indices);
 const n=sides*6,first=start?10:0,last=end?N-(leg?8:9):N;
 if(first)geo.addGroup(0,first*n,1);
 geo.addGroup(first*n,(last-first)*n,0);
 if(last<N)geo.addGroup(last*n,(N-last)*n,1);
 const mesh=sl(g,geo,[braid,kt(0x1e232a,.07,.65)],0,0,0);
 mesh.userData.joint=true;mesh.userData.control=h.id+'/carry';
 const tag=raidBand(g,h,leg),at=Math.round((leg?L*(leg===1?.41:.25):h.direct?L*(h.id==='wire-44'?.57:.61):64)/step);
 if(!leg)target(tag,h.id+'/carry',0,4.24,0);
 const delta=new I(),wide=new I(),thin=new I(),axis=new I(),basis=new ae();
 const half=Math.PI/2,turns=[],slack=[],fold=[];
 const shoulder=h.direct&&h.id==='wire-44'?[]:null,crown=shoulder&&[];
 for(let k=0;k<=N;k++){
  // The bare corridor between the coolers is free to take the extra
  // length from J17/J18. The branches bow independently above the tray.
  const s=k*step;
  slack.push(h.direct?Ze(s,16,L*.45)*(1-Ze(s,L*.45,L-22)):leg?Ze(s,10,L*.48)*(1-Ze(s,L*.48,L-21)):Ze(s,30,99)*(1-Ze(s,99,174)));
  if(shoulder)shoulder.push(Ze(s,8,26)*(1-Ze(s,26,48)));
  if(crown)crown.push(Ze(s,10,35)*(1-Ze(s,35,74)));
  fold.push(Ze(s,161,246)*(1-Ze(s,246,353)));
  turns.push(new I());
 }
 // Solve the height of a bow against the actual jacket length. The shape
 // weights vanish at both ferrules and on the splitter.
 function takeUp(weights,dy,dz,share=1,lengthGoal=L){
  if(!share)return;
  let lo=0,hi=53;
  for(let pass=0;pass<12;pass++){
   const bend=(lo+hi)/2;
   let length=0;
   for(let k=1;k<=N;k++){
    delta.subVectors(line[k],line[k-1]);
    const rise=bend*(weights[k]-weights[k-1]);
    delta.y+=dy*rise;delta.z+=dz*rise;
    length+=delta.length();
   }
   if(length<lengthGoal)lo=bend;else hi=bend;
  }
  lo*=share;
  for(let k=1;k<N;k++){line[k].y+=dy*lo*weights[k];line[k].z+=dz*lo*weights[k]}
 }
 function relax(a,b){
  // With the front MCIO still in its socket the direct 44 lead runs
  // beneath a fan rail. Keep slack at the outboard shoulder until the
  // front end clears, then transfer it into the free vertical span.
  const exit=h.direct?Math.min(1,b/8.5):1,free=shoulder?exit:1;
  const reach=fs(shoulder?35:54,61,exit);
  // The opposite rail has a folded lip over the right-hand bend.
  // Draw it toward the rear as the motherboard plug rises.
  const tuck=shoulder?0:.65*a*(1-exit);
  for(let k=0;k<=N;k++){
   const s=k*step,t=L-s,p=line[k].copy(base[k]);
   const lift=a*(1-Ze(s,7,reach));
   if(h.direct)p.y+=lift;else p.z+=lift;
   if(tuck)p.z-=tuck*Ze(s,8,27)*(1-Ze(s,27,54));
   p.z-=b*(1-Ze(t,5,leg?49:46));
  }
  if(!(a||b))return;
  // Redistribute slack by solving for one smooth bow with fixed shoulders.
  // Keep the lower SAS branch away from the upper one when only P0 is free.
  // A shallow bow can have two solutions at the installed length.
  // Ease into the working one as the plug leaves its shroud.
  const out=Ze(a+b,0,2.6);
  takeUp(slack,leg===1?0:1,leg===1?-1:0,free*out);
  if(free<1)takeUp(shoulder,0,-1);
 }
 // Interpolate tangents, then integrate segment lengths. A pointwise blend
 // would collapse the long hairpin and turn the two SAS exits inside out.
 function straighten(flat,anchor){
  if(!flat)return;
  const side=leg?(leg===1?1:-1):0;
  for(let k=1;k<=N;k++){
   const s=(k-.5)*step,from=line[k-1],t=delta.subVectors(line[k],from),u=s/L;
   const yaw=Math.atan2(t.x,t.z),pitch=Math.atan2(t.y,Math.hypot(t.x,t.z));
   const spread=side*.38*Math.sin(Math.PI*u)**2;
   const level=leg?-.097*Ze(s,2,10)*(1-Ze(s,22,31))+.032*Ze(s,L-32,L-19)*(1-Ze(s,L-14,L-3)):0;
   const a=yaw+(half-spread-yaw)*flat,b=pitch+(level-pitch)*flat;
   const length=t.length()*(1-flat)+step*flat;
   const dir=turns[k].set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b));
   if(h.direct&&s<36){
    // At the vertical header yaw is undefined. Swing the whole
    // strain relief with the ferrule before blending into the braid.
    const cos=Math.cos(half*flat),sin=Math.sin(half*flat);
    t.normalize().lerp(axis.set(0,1,0),flat).normalize();
    axis.set(cos*t.x+sin*t.y,cos*t.y-sin*t.x,t.z);
    dir.lerp(axis,1-Ze(s,8,36)).normalize();
   }
   dir.multiplyScalar(length);
  }
  // Keep the middle of the lead in the operator's hands while unfolding.
  const middle=Math.round(N/2);
  const centre=line[middle].clone().lerp(axis.set((h.branch?-427:-L/2)+step*middle,4.38,0),flat);
  if(leg)line[0].copy(anchor);
  else line[0].lerp(axis.set(h.branch?-427:-L/2,4.38,0),flat);
  for(let k=1;k<=N;k++)line[k].copy(line[k-1]).add(turns[k]);
  if(!leg){
   centre.sub(line[middle]);
   for(const p of line)p.add(centre);
  }
 }
 // A card swap only needs the 8 mm withdrawal. For tray service, turn
 // the loose end back over the front support, keeping the connector
 // square to its ferrule and every segment at its current arc length.
 const turnEnd=Math.round((h.branch?246:237)/step);
 function foldForward(u){
  const side=h.branch?1:-1,radius=h.branch?47:40.35;
  for(let k=turnEnd-1;k>=0;k--){
   const v=turns[k].subVectors(line[k],line[k+1]),len=v.length();
   const arc=(turnEnd-k-.5)*step;
   const x=fi.lerp(v.x/len,side*.156*Math.sin(Math.PI*Math.min(1,arc/174)),u);
   const angle=fi.lerp(Math.atan2(v.y,-v.z),Math.min(Math.PI,arc/radius),u);
   const rest=len*Math.sqrt(Math.max(0,1-x*x));
   v.set(len*x,rest*Math.sin(angle),-rest*Math.cos(angle));
  }
  for(let k=turnEnd-1;k>=0;k--)line[k].copy(line[k+1]).add(turns[k]);
 }
 // Ease the tight bends created by shortening the run between two
 // rigid ends. Bound the sagitta over each pair of spans, alternating
 // directions so that neither end walks. Keep the crimp axes fixed.
 function easeBends(amount){
  if(!amount||leg)return;
  const diameter=2*fs(R,8,amount);
  for(let pass=0;pass<36;pass++){
   let changed=false;
   for(let i=2;i<N-1;i++){
    const k=pass%2?N-i:i,p=line[k],a=line[k-1],b=line[k+1];
    const height=axis.lerpVectors(a,b,.5).distanceTo(p);
    const limit=p.distanceTo(a)*p.distanceTo(b)/diameter;
    if(height>limit+.0001){
     p.lerp(axis,.8*(1-limit/height));changed=true;
    }
   }
   if(!changed)break;
  }
 }
 // Parallel transport a cross-section from the vertical boot. A fixed
 // world up vector flips whenever the elbow turns past vertical. Reuse
 // the span scratch after straighten, and spread the remaining turn
 // between the two crimp collars rather than twisting either one.
 function bootRoll(flat){
  turns[0].set(0,0,1);
  for(let k=1;k<=N;k++){
   const a=tan[k-1],b=tan[k],prev=turns[k-1];
   turns[k].copy(prev).addScaledVector(axis.addVectors(a,b),-prev.dot(b)/(1+a.dot(b))).normalize();
  }
  const end=tan[N],last=turns[N];
  wide.set(0,1,0).applyAxisAngle(end,half*flat);
  const roll=Math.atan2(end.dot(delta.crossVectors(last,wide)),last.dot(wide));
  // Follow the installed half turn back to zero as the run straightens.
  return roll-2*Math.PI*Math.round((roll+Math.PI*(1-flat))/(2*Math.PI));
 }
 let installedLength;
 function pose(flat,carry,anchor,park=0){
  const pull=end?.stroke()||0;
  relax(start?.stroke()||0,pull);
  // Feed the loose card end forward from under the crossbar. Keep the
  // original side turn in place until the near end is past the apron.
  if(h.direct&&carry&&flat<1){
   // Retract past the folded front lip before lifting the loose harness.
   const withdraw=47*Ze(carry,0,.155);
   for(let k=0;k<=N;k++)line[k].z-=withdraw*Ze(k/N,h.id==='wire-45'?.19:.45,h.id==='wire-45'?.64:.88);
   takeUp(slack,1,0);
  }else if(carry&&flat<1){
   const feed=107*Ze(carry,0,.112);
   const draw=!h.branch?45*Ze(carry,.104,.203):6*Ze(carry,0,.054)+40*Ze(carry,.103,.203);
   for(let k=0;k<=N;k++){
    const p=line[k],s=step*k,e=L-s;
    if(leg){p.z-=draw;continue}
    p.z+=feed*(1-Ze(s,220,401));
    p.z-=draw*(1-Ze(e,end?48:93,end?131:242));
    if(end)p.x+=41*Ze(carry,.104,.203)*(1-Ze(e,52,129));
   }
   if(!leg)takeUp(fold,.67,.74);
  }
  straighten(flat,anchor);
  // The paper is stiffer than the jacket inside it. Keep the short section
  // beneath the printed face straight while the loose spans take the bow.
  const land=leg?7:12;
  axis.subVectors(line[at+land],line[at-land]).normalize();
  for(let k=at-land-7;k<=at+land+7;k++){
   const along=delta.subVectors(line[k],line[at]).dot(axis);
   delta.copy(line[at]).addScaledVector(axis,along);
   line[k].lerp(delta,1-Ze(Math.abs(k-at),land,land+7));
  }
  if(park)foldForward(park);
  easeBends(Math.max(Ze(pull,0,3),Ze(carry,0,.15)));
  // The short direct lead can keep the recovered length above
  // its board shoulder once the outer rail no longer covers it.
  if(crown){
   installedLength??=line.reduce((d,p,i)=>i?d+p.distanceTo(line[i-1]):0,0);
   if(pull&&flat<1)takeUp(crown,1,0,Ze(pull,0,.7),fs(installedLength,L,flat));
  }
  for(let k=0;k<=N;k++){
   const t=tan[k].subVectors(line[Math.min(N,k+1)],line[Math.max(0,k-1)]).normalize();
   // Force the first and last ring square to the ferrules. The two branch
   // roots share the centreline of the rigid splitter, even in transit.
   if(k===0||k===N){
    const yaw=(!k&&!start||k===N&&!end)?-half+Math.PI*flat:half*flat;
    if(park&&!k)t.set(0,-Math.sin(park*Math.PI),Math.cos(park*Math.PI));
    else if(h.direct&&!k)t.set(Math.sin(half*flat),Math.cos(half*flat),0);
    else t.set(Math.sin(yaw),0,Math.cos(yaw));
   }
  }
  const roll=h.direct?bootRoll(flat):0;
  for(let k=0;k<=N;k++){
   const p=line[k],t=tan[k];
   if(h.direct){
    wide.copy(turns[k]).applyAxisAngle(t,roll*Ze(k*step,13,L-8));
   }else if(park&&k<turnEnd){
    wide.set(0,t.z,-t.y).normalize();
   }else{
    wide.set(0,1,0).addScaledVector(t,-t.y).normalize();
    wide.applyAxisAngle(t,half*flat*(2*Ze(k/N,.08,.92)-1));
   }
   thin.crossVectors(t,wide);
   if(!k&&start)start.align(p,t,wide);
   if(k===N&&end)end.align(p,t,wide);
   const [a,b]=span[k];
   for(let j=0;j<=sides;j++){
    const [c,s]=ring[j];
    delta.copy(p).addScaledVector(wide,a*c).addScaledVector(thin,b*s);
    pos.setXYZ(k*(sides+1)+j,delta.x,delta.y,delta.z);
   }
  }
  const t=tan[at];
  if(park)wide.set(0,t.z,-t.y).normalize();
  else wide.set(0,1,0).addScaledVector(t,-t.y).normalize();
  thin.crossVectors(t,wide);
  tag.position.copy(line[at]);tag.quaternion.setFromRotationMatrix(basis.makeBasis(t,wide,thin));
  finishWireShape(mesh);
  return line[N];
 }
 return pose;
}
function directNvmePath(from,to){
 const [x,y,z]=from,[bx,by]=to;
 const rise=[from,[x,y+7,z],[x,53,z]];
 // Run around the outer cutouts of the fan wall. Keep the two looms
 // apart across the front bay and approach each MCIO socket axially.
 if(x<0)return [...rise,[-185,61,93],[-199,57,98],[-202,51,107],[-203,49,118],
   ...fanBypass,[bx,45,208],[bx,by,213],to];
 return [...rise,[183,60,96],[199,53,99],[203,46,104],[203,43,114],[203,41,141],
   [202,49,175],[193,50,193],[168,52,199],[120,52,201],[30,52,201],[-55,52,201],
   [-117,52,201],[bx,48,202],[bx,by,213],to];
}
// Pass inside TB826, then outside the front fan socket. The changing
// radius keeps both the stamped end and the vertical lift path clear.
const fanBypass=[[-200,47.2,126],[-192.1,46.5,133],[-193.4,43,140],[-196.6,42,150],[-202,42,165],[-203,43,180],
 [-202,47,186],[-195,55,194],[-192.1,58.5,202]];
function raidHarness(g,h){
 h.raidRoot=g;
 const sas=!!h.branch,braid=raidBraid(sas);
 const A=raidTerminal(g,h,0),B=raidTerminal(g,h,1);
 const [x,y,z]=A.origin,[bx,by,bz]=B.origin;
 const from=h.direct?[x,y+A.tail,z]:[x,y,z+A.tail],to=[bx,by,bz-B.tail];
 // Cross in front of the two motherboard MCIO banks, then skirt the
 // ±190 mm ends of the central fan plate below its 49 mm folded ledge.
 // On the left the cable passes inside TB826 and over the 41 sleeve.
 const path=h.direct?directNvmePath(from,to):sas?[from,[x,y,-172],[18,80,-133],[3,85,-88],[2.8,86,-30],[2.8,86,17],
  [2.8,86,55],[4,85,68],[22,83,76],[39,82,76],[77,74,72],[113,68,73],[139,58,79],[152,55,94],[171,54,95],
  [193,51,95],[203,46,104],[203,43,114],[203,41,141],[202,49,175],[193,50,193],
  [168,52,199],[120,52,201],[101,51,201],[90,51,201]]:
  [from,[x,y,-172],[19,105.9,-144],[-2.8,103,-96],[-2.8,101,-38],[-2.8,100,16],[-2.8,99,55],[-4,98,68],[-20,92,76],
   [-35,86,76],[-71,78,72],[-104,70,73],[-125,58,79],[-139,53,96],[-159,52,99],
   [-180,51,98],[-197.8,49.7,97],[-202.3,46.7,106],[-203,46.6,118],
   ...fanBypass,[bx,45,208],[bx,by,213],to];
 const main=raidRun(g,h,path,0,A,sas?null:B,braid);
 let branch,split,left,right;
 if(sas){
  branch=raidTerminal(g,h,2);split=raidFork(g,h.id);
  const [cx,cy,cz]=branch.origin;
  left=raidRun(g,h,[[74,48.32,201],[62,48.32,201],[40,47,201],[-25,46,201],[-79,46,201],
   [-97,54.4,202],[bx,65,207],[bx,by,219],to],1,null,B,braid);
  right=raidRun(g,h,[[74,53.68,201],[62,53.68,201],[48,55,198],[3,55,197],[-19,55,198],
   [cx,66,209],[cx,cy,220],[cx,cy,cz-branch.tail]],2,null,branch,braid);
 }
 let prev,previousPrep=0,opening=false;
 const plugs=branch?[A,B,branch]:[A,B];
 const key=h.id+'/park';
 if(!h.direct){
  joint(g,key,0,0,0,()=>{});
  joints.get(key).duration=1.48;
  targets.set(key,targets.get(h.id+'/a'));
 }
 h.poseRaid=(w,t,prep,blend)=>{
  // The exploded view disconnects both ends before either board moves.
  // Preview poses must never advance the service flags or joint clocks.
  if(prep||previousPrep){
   if(prep!==previousPrep)opening=prep>previousPrep;
   const draw=Ze(prep,.23,1),hold=opening?Ze(prep,0,.21)*(1-Ze(prep,.56,.94)):0;
   for(const plug of plugs)plug.preview(draw,hold);
   previousPrep=prep;
  }
  const carry=prep?0:t,flat=prep?0:blend??Ze(carry,.43,1);
  // The exploded view retains the routed shape between the bare fan
  // shelf and the removed fans. Lift only after the plugs have cleared.
  w.y+=prep?150*Ze(t,0,1):196*Ze(carry,0,.43);
  const park=h.direct?0:(joints.get(key).pose||0)*(1-Ze(prep,0,.18))*(1-Ze(carry,0,.15));
  const state=[flat,Math.min(carry,.205),A.stroke(),B.stroke(),branch?.stroke(),park].join();
  if(prev===state)return;prev=state;
  const end=main(flat,carry,null,park);
  if(sas){
   const yaw=Math.PI*(flat-.5),z=new I(Math.sin(yaw),0,Math.cos(yaw));
   const x=new I(0,1,0).applyAxisAngle(z,-flat*Math.PI/2);
   split.quaternion.setFromRotationMatrix(new ae().makeBasis(x,z.clone().cross(x),z));
   split.position.copy(end).addScaledVector(z,8);
   const exit=end.clone().addScaledVector(z,16);
   left(flat,carry,exit.clone().addScaledVector(x,-2.68));
   right(flat,carry,exit.clone().addScaledVector(x,2.68));
  }
 };
 h.poseRaid(new I(),0,0);
}
