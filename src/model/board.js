// Millimetres. The front drive carriers face +Z. MNL-2614, figs. 1-5 and 3-4.
const mainY=15, slotY=50;
const makePart=(parts,id,x=0,y=0,z=0)=>{
 const g=new Oe();g.name=id;g.position.set(x,y,z);parts.set(id,g);return g;
};
function pcbPlane(group,x,y,z,w,d,color){
 C(group,kt(color,.16,.55),x,y-1.25,z,w,2.5,d,.45);
 const mat=Ks(w,d,3,ctx=>{
  ctx.fillStyle=color;ctx.fillRect(0,0,w,d);
  ctx.strokeStyle='#c4dcca99';ctx.lineWidth=.35;ctx.strokeRect(1.5,1.5,w-3,d-3);
  for(let k=0;k<w-26;k+=26){
   for(let m=0;m<13;m++){
    const a=k+4+m*.8;
    ctx.strokeStyle=m%3?'#97d7b226':'#001c253b';ctx.beginPath();ctx.moveTo(a,3);
    for(let j=0;j<3;j++){
     const b=(j+.1)*d/3+(k%19)+m*.4;
     ctx.lineTo(a,b);ctx.lineTo(a+8,b+8);ctx.lineTo(a+8,b+18);ctx.lineTo(a,b+26);
    }
    ctx.lineTo(a,d-3);ctx.stroke();
   }
   for(let j=10;j<d-12;j+=31){
    ctx.fillStyle='#cfdbc8';ctx.font='2px monospace';ctx.fillText('C'+(k+j),k+7,j-2);
    for(let m=0;m<6;m++){
     ctx.fillStyle='#d5cda9';ctx.fillRect(k+3+m*2.7,j,1.25,3.4);
     ctx.fillStyle='#6a624e';ctx.fillRect(k+3+m*2.7,j+.65,1.25,2);
    }
   }
  }
 });
 qs(group,mat,x,y+.02,z,w,d);
}
function header(g,x,y,z,cols,rows,color,pitch=3.5,emptyRow=-1){
 C(g,color,x,y+3,z,cols*pitch+1,6,rows*pitch+1,.45);
 for(let a=0;a<cols;a++)for(let b=0;b<rows;b++){
  if(b===emptyRow)continue;
  const u=x+(a-(cols-1)/2)*pitch,v=z+(b-(rows-1)/2)*pitch;
  C(g,Ae,u,y+6.04,v,pitch*.72,.16,pitch*.72);
  C(g,Ns,u,y+6.3,v,.65,.65,.65);
 }
}
// MNL-2614, pp.15–16. These five A connectors carry the VPP suffix.
function mcioName(cpu,pair,leg){
 const suffix=!leg&&(pair===5||(cpu===2?pair===1:pair===3||pair===4));
 return 'P'+cpu+'-PCIe'+pair+'AB'[leg]+(suffix?'_VPP':'');
}
const cpuLanes=[[-146,-129,-112,-95,-78,-61,-44,-27],[60,77,94,111,128,145,162,179]];
const frontLanes=[[-175,-159,-143,-127],[143,159,175,191]];
const gpuFeeds=Array.from({length:20},(_,i)=>[(i>=10?74:-154)+Math.floor(i%10/2)*20,i%2?-119:-132]);
const fanHeaders=[184,154,104,43,-18,-77,-137,-195];
// MNL-2614 p.15 and AS-4125GS-TNRT WEEE PDF p.19. The two white
// shrouds sit side by side just aft of SATA0~1. Register the footprints
// to PWR4. Heights and the internal moulding are estimates.
const inletSeat=[-209.53,15,-124.42],ipmbPitch=6.09;
function ipmbSockets(parent){
 const [left,y,z]=inletSeat,resin=0xeee8d5,metal=kt(0xc2ab78,.62,.36);
 for(let i=0;i<2;i++){
  const x=left+ipmbPitch*i,g=Xe(parent,x,y,z),id='JIPMB'+(i+1);
  g.userData.terminal=id;
  // The mating row runs along Z. The 4.16 x 11.4 opening ends at the
  // 1.8 mm floor. Neither guide projects into the travel of the plug.
  C(g,0xdcd5bc,0,.90,0,5.33,1.8,12.83,.08);
  C(g,resin,2.3725,5.1,0,.585,6.6,12.83,.07);
  netSheet(g,resin,-2.3725,0,0,[[-6.415,1.8],[6.415,1.8],[6.415,8.4],
   [4.79,8.4],[4.46,8.07],[4.46,6.58],[-4.46,6.58],[-4.46,8.07],
   [-4.79,8.4],[-6.415,8.4]],[],[],.585,'x');
  for(const d of xe){
   netSheet(g,resin,0,0,d*6.0575,[[-2.08,1.8],[2.08,1.8],[2.08,8.4],
    [1.35,8.4],[1.04,8.09],[1.04,6.31],[-.63,6.31],[-.63,8.09],[-.94,8.4],[-2.08,8.4]],[],[],.715);
   C(g,resin,-2.775,4.43,d*5.42,.22,7.12,.71,.05);
  }
  // The solder tails alternate between two columns. Pin 1 has the
  // square pad on the +X, +Z corner of each footprint.
  for(let j=0;j<4;j++){
   const u=j%2?-.72:1.78,v=3.75-2.5*j;
   C(g,metal,0,4.4,v,.64,5.2,.64,.09);
   if(j)yt(g,an,u,-2.65,v,.80,.30,'y',12);
   else C(g,an,u,-2.65,v,1.60,.30,1.60,.06);
   C(g,Ln,u,-3.01,v,.61,.42,.61,.04);
  }
  Nn(g,id,'#f0f7dd',i?8.18:-4.87,.13,i?3.36:1.14,9.13,2.05,'top').rotation.z=i?0:-Math.PI/2;
 }
}
const slotsX=[0,2,4,6,7,8,9,10,12,14,16,18,19].map(k=>-174.5+k*20.32);
const daughterPort=(slot,leg)=>slot>=5&&slot<=8?[-15.5+(slot-6)*20.32,leg?-288:-254]:[slotsX[slot-1]-20,leg?-223:-270];
function mountPCB(g,x,y,z){
 yt(g,Ns,x,y+.24,z,4.3,.4,'y',18);ds(g,x,y+1.2,z,2.8);
}
// OCP NIC 3.0 R1.0 figs 67–69 and R1.6 table 8. Viewed from the component side,
// +X runs from the thumb screw to the pull tab. Each row is [left, right, first pad, count, first pin].
const aiomBanks=[
 [-31.7375,-21.7825,-30.6575,14,0],
 [-19.5325, -1.1825,-18.4625,28,1],
 [   .6675, 10.6275,  1.7475,14,29],
 [ 13.3775, 31.7375, 14.4575,28,43]
];
// SFF 4C+ spring carriers. One shared profile per face and mating sequence,
// keeping the two rows tied to the same axial datum through insertion.
const aiomSprings=new WeakMap();
function aiomEarly(first,k,d){
 const pin=first+k;
 return !first?k===9||k===12:pin<13?d<0&&pin<=6:pin<=28?pin%3===1:pin<=42?pin%3===2:pin<70&&pin%3===1;
}
function aiomSocket(main){
 // The rear saddle adapts the training board height. The mouth and keys
 // follow the SFF 4C+ envelope, with a separate +Y and -Y spring comb.
 const g=Xe(main,-18,10.7,-250),body=kt(0x242628,.11,.52),lip=kt(0x393d40,.16,.47);
 const span=67.52,contact=kt(0xd4a458,.66,.31);
 const profile=[[2.58,.699],[2.64,.704],[2.72,.722],[2.95,.794],[3.48,.955],[4.47,1.09]];
 const blade=[[-.46,1.165],[.28,1.165],[1.68,1.02],[2.11,.846],[2.44,.722],[2.52,.704],...profile];
 const tracks=[];
 for(const d of xe)for(const early of [false,true]){
  const carrier=Xe(g);carrier.userData.joint=true;
  tracks.push({d,early,carrier});
 }
 // The 30-degree PCB chamfer is steeper than the leaf flank. The limiting
 // section is the full-thickness shoulder or the leading edge of the pad.
 function height(u){
  if(u<=2.58)return .699;
  for(let i=1;i<profile.length;i++){
   const [z,h]=profile[i], [a,b]=profile[i-1];
   if(u<=z)return b+(h-b)*(u-a)/(z-a);
  }
  return 1.09;
 }
 aiomSprings.set(main,travel=>{
  const shoulder=.785-height(travel+.62);
  for(const {carrier,early,d} of tracks)
   carrier.position.y=d*Math.max(0,shoulder,.83-height(travel+(early?.88:1.28)));
 });
 aiomSprings.get(main)(0);
 // Open chamfered entry. Narrow webs between the stamped leaves keep
 // neighbouring contacts isolated, with clearance behind each crown.
 netSheet(g,body,0,0,0,[[-5.55,1.88],[-4.93,1.37],[.32,1.37],[.32,1.80],[-1,1.80],[-1,4.25],[-1.14,4.39],[-5.33,4.39],[-5.55,4.17]],[],[],span,'x');
 netSheet(g,body,0,0,0,[[-5.55,-1.88],[-4.93,-1.37],[.32,-1.37],[.32,1.37],[6.86,1.37],[7,1.23],[7,-2.91],[6.79,-3.12],[-5.34,-3.12],[-5.55,-2.91]],[],[],span,'x');
 for(const d of xe){
  C(g,body,32.89*d,0,-2.60,1.74,2.74,5.84);
  C(g,lip,34.45*d,1.26,3.70,4.10,1.08,6.58);
  C(g,body,34.45*d,5.01,3.70,4.10,1.42,6.58,.14);
  yt(g,Ce,34.45*d,5.77,4,1.14,.24,'y',14);
  yt(g,Ae,34.45*d,5.91,4,.61,.08,'y',8);
 }
 C(g,body,0,4.86,-.50,span,1.12,1.06);
 for(const [j,[a,b,x0,n,first]] of aiomBanks.entries()){
  if(j){
   const prev=aiomBanks[j-1][1],x=(a+prev)/2,w=a-prev-.52;
   netSheet(g,lip,x,0,0,[[-w/2,.32],[w/2,.32],[w/2,-4.94],[w/2-.25,-5.38],[-w/2+.25,-5.38],[-w/2,-4.94]],[],[],2.74,'y');
   C(g,lip,x,4.78,2.47,w,.96,4.88);
  }
  for(const d of xe){
   const outline=[...blade,...blade.slice().reverse().map(([u,h])=>[u,h+.106])];
   const row=tracks.filter(t=>t.d===d);
   const firstLeaf=netSheet(g,contact,0,0,0,outline.map(([u,h])=>[-u,h*d]),[],[],.28,'x');
   const web=netSheet(g,lip,0,0,0,[[-5.15,1.54],[-4.74,1.02],[-.13,1.02],[.32,1.37],[-4.93,1.37]],[],[],.20,'x');
   for(let k=0;k<n;k++){
    const x=x0+.60*k,early=aiomEarly(first,k,d);
    const leaf=k?firstLeaf.clone():firstLeaf;
    leaf.position.x=x+.14;row[+early].carrier.add(leaf);
    const rib=k?web.clone():web;rib.position.x=x-.20;rib.scale.y=d;if(k)g.add(rib);
    const h=d>0?4.30:1.80;
    C(g,an,x,h+d*.055,2.13,.35,.11,4.22);
    C(g,Ce,x,h+d*.195,1.34,.26,.17,2.97);
   }
   const last=web.clone();last.position.x=x0+.60*n-.20;g.add(last);
  }
 }
}
// AS-4125GS-TNRT WEEE pp. 13, 15, 16, 19. The mouth and the mating plug
// share a frame: +Z = cable exit, +Y = latch side. Dimensions in mm.
function mcioSocket(parent,x,y,z,style){
 const g=Xe(parent,x,y,z),vertical=style==='cpu'||style==='below';
 if(style==='cpu')g.rotation.set(-Math.PI/2,0,-Math.PI/2);
 if(style==='below')g.rotation.set(Math.PI/2,0,Math.PI/2);
 if(style==='side')g.rotation.set(0,-Math.PI/2,Math.PI);
 registerSocket(g,25.3,style==='side'?6.8:6.94);
 const body=0x1c2025,lining=0x32373f,metal=kt(0xccc7b8,.57,.33);
 // The side-facing S13 pair fits under the board above the right PSU.
 // Keep the mating slot and the 74 springs at full size. The thinner
 // outer moulding and cover heights are estimates from assembly clearance.
 const outer=v=>Math.sign(v)*(1.16+(Math.abs(v)-1.16)*2.24/2.94);
 const trim=v=>style==='side'&&Math.abs(v)>1.16?outer(v):v;
 const stamp=(mat,u,v,w,a,b,c,r)=>{
  const lo=trim(v-b/2),hi=trim(v+b/2);
  C(g,mat,u,(lo+hi)/2,w,a,hi-lo,c,r);
 };
 // Recessed contact channel. The 1.54 mm card seats between two banks.
 stamp(body,0,-.06,vertical?-8.15:-11.25,25.3,6.94,vertical?1.7:7.9,.16);
 if(!vertical){
  stamp(lining,0,-3.77,-9.02,25.4,.66,12.36,.11);
  for(const d of xe){
   stamp(metal,d*6.02,3.46,-11.61,2.93,.38,2.64);
   stamp(body,d*6.02,3.67,-11.69,1.18,.07,.95);
  }
  stamp(metal,0,3.51,-10.17,24.16,.36,.73);
 }else stamp(body,0,0,-8.64,25.55,7.52,.72,.13);
 for(const d of xe){
  stamp(body,0,d*1.83,-4.92,23.15,1.38,4.84);
  stamp(lining,0,d*1.55,-2.605,22.93,.82,.29);
  stamp(body,d*12,0,-4.9,1.24,5.87,4.88);
  stamp(metal,d*12.7,.01,-5.145,.2,6.87,5.4);
  stamp(metal,d*12.16,3.4,-4.93,1.16,.31,4.97);
  stamp(metal,d*12.13,-3.39,-4.93,1.22,.29,4.97);
  for(let k=0;k<37;k++)stamp(0xc69d56,(k-18)*.6,d*.975,-4.97,.27,.37,3.64);
 }
 // The two stamped windows receive the paired spring catches. Leave
 // the space below the cover open for the blade and folded leaf.
 stamp(body,0,-2.91,-4.96,23.1,.78,4.89);
 stamp(metal,0,3.4,vertical?-6.78:-8.12,23.15,.34,vertical?2.8:5.48);
 stamp(metal,0,3.4,-3.05,23.15,.34,1.1);
 stamp(metal,0,3.4,-4.49,2.92,.34,1.78);
 for(const d of xe){
  stamp(metal,d*7.55,3.4,-4.49,8.05,.34,1.78);
  for(const z0 of [-6.36,-4.06])stamp(metal,d*7.83,3.62,z0,6.18,.19,.53,.08);
 }
}
// MNL-2560 fig. 1-1, MNL-2614 p.15 and CBL-PWEX-0962Y-30, IT Creations 153980.
// +Y is the latch face, +Z is the cable exit. The bottom row has two paired
// shrouds, each with only its OUTSIDE corners trimmed. Both halves share the die.
let gpuFeedDie;
function gpuFeedShapes(){
 if(gpuFeedDie)return gpuFeedDie;
 function loop(path,points){
  points.forEach(([x,y],j)=>j?path.lineTo(x,y):path.moveTo(x,y));path.closePath();return path;
 }
 const rect=(x,y,a,b)=>[[x-a,y-b],[x+a,y-b],[x+a,y+b],[x-a,y+b]];
 function keys(s){
  const paths=[];
  for(const d of xe){
   const step=d>0?1:2;
   for(let j=0;j<4;j+=step){
    const a=(j-1.5)*3-s,b=a+2*s+3*(step-1),v=d*(1.5+s),w=d*(1.5-s);
    paths.push([[a,w],[b,w],[b,v-d*.57],[b-.57,v],[a+.57,v],[a,v-d*.57]]);
   }
  }
  return paths;
 }
 const bore=[],exit=[],pins=[];
 for(const d of xe)for(let j=0;j<4;j++){
  const x=3*(j-1.5),y=d*1.5;
  bore.push(rect(x,y,.86,.86));exit.push(rect(x,y,1.16,1.16));pins.push([x,y,d,j]);
 }
 function section(outline,holes,length){
  const p=loop(new Zs(),outline);
  p.holes=holes.map(h=>loop(new Gs(),h));return new vs(p,{depth:length,bevelEnabled:false});
 }
 const socket=section(rect(0,0,6.66,3.79),keys(1.38),5.24);
 const spigots=keys(1.245).map((key,i)=>section(key,i<2?bore.slice(2*i,2*i+2):[bore[i+2]],4.79));
 const housing=section(rect(0,0,6.32,3.14),exit,4.07);
 const lip=section(rect(0,0,6.67,3.43),exit,.59);
 return gpuFeedDie={pins,socket,spigots,housing,lip};
}
function gpuFeedSocket(parent,x,z,i){
 const g=harnessFrame(parent,false,[x,mainY+9,z]);
 if(i%2)g.rotation.z=Math.PI;
 registerSocket(g,16.03,7.58);
 const {socket,pins}=gpuFeedShapes(),resin=0x21252a,rim=0x363a3f,metal=kt(0xc9bea1,.69,.32);
 C(g,resin,0,0,-7.13,16.03,7.58,3.74,.13);
 sl(g,socket,0x2b3036,0,0,-5.26);
 for(const d of xe){
  C(g,resin,d*7.36,0,-3.02,1.4,7.58,4.48);
  C(g,rim,d*7.41,0,-.4,1.5,7.62,.76);
  C(g,0x14171c,d*7.42,0,-.01,.79,2.95,.04);
 }
 for(const [u,v] of pins)C(g,metal,u,v,-3.24,.62,.62,4.12,.05);
 // Catch face at -2.06, ramp toward the opening. The metal posts stop recessed.
 C(g,rim,0,4.09,-1.67,2.95,.68,.78);
 C(g,rim,0,3.93,-.79,2.95,.46,1.21).rotation.x=.41;
}
// Board-mounted PSU receptacles. The photographed PWS-2K08A-1R tongue has
// seven narrow fingers and two wide lands. Three spring bays share each land.
// Contact deflection and the hidden end of the shroud are illustrative.
const supplySignals=Array.from({length:7},(_,j)=>-28.27+2.43*j);
const supplyLands=[-.57,19.51];
function supplyDock(g,x,index){
 const socket=Xe(g,x,14.5,0),plastic=kt(0x24272b,.09,.51),rim=kt(0x373a3e,.13,.43);
 const blade=kt(0xd4b573,.64,.33),steel=kt(0xbeb8a0,.55,.35);
 // Flared throat in front of the board edge, centred on the removable PCB.
 C(socket,plastic,0,5.56,-164.41,65.96,7.84,16.78,.24);
 C(socket,plastic,0,-4.12,-164.99,65.96,4.96,15.62,.18);
 C(socket,In,0,0,-161.98,61.12,3.28,9.52);
 for(const s of xe){
  C(socket,plastic,s*31.76,0,-164.99,2.44,3.28,15.62,.12);
  C(socket,rim,s*32.04,1.27,-172.66,1.74,5.8,.79,.1);
  C(socket,rim,0,s*2.08,-172.84,63.28,.68,.51,.08);
 }
 const beams=(u,w)=>{
  for(const d of xe){
   C(socket,blade,u,d*1.162,-169.74,w,.22,2.24,.055);
   C(socket,steel,u,d*1.437,-171.69,w,.22,1.93,.055).rotation.x=d*.281;
   C(socket,blade,u,d*1.513,-167.87,w,.22,1.84,.055).rotation.x=-d*.39;
  }
 };
 for(const u of supplySignals){
  beams(u,.91);
  C(socket,steel,u,1.06,-155.75,1.16,.86,1.88,.11);
  C(socket,an,u,.73,-154.89,1.46,.45,.81,.12);
 }
 for(const center of supplyLands)for(let j=-1;j<=1;j++){
  const u=center+6.37*j;
  C(socket,Pe,u-3.12,9.64,-163.86,1.32,.52,13.11,.11);
  C(socket,Ae,u,9.56,-158.44,5.8,.21,4.4,.08);
  C(socket,steel,u,9.75,-158.43,5.28,.25,3.96,.09);
  C(socket,an,u,8.53,-155.64,5.27,2.56,1.89,.15);
  C(socket,steel,u,4.29,-155.64,5.27,6.72,.45,.14);
  C(socket,an,u,1.01,-155.21,5.83,.85,1.37,.13);
  for(const side of xe)beams(u+side*1.23,1.65);
 }
 Nn(socket,'PSU'+(index+1),'#d9e7d7',-20.41,9.53,-160.56,11,3.03,'top');
}
// CBL-PWEX-1080-10. Mini-Fit Jr. 5557 / 5566 / 5569 family geometry.
// +Z is the cable exit, +Y is the latch, z=0 is the mating shoulder.
const standbyEnds=[[-57.7,27.8,-120.6],[0,54.8,-154.4]];
function standbyFrame(parent,side){
 const g=Xe(parent,...standbyEnds[side]);
 tagTerminal(g);
 if(!side){g.rotation.x=-Math.PI/2;g.rotation.z=Math.PI}
 return g;
}
function standbyKey(x,y,s){
 const path=x*y>0?[[-s,-s+.82],[-s+.82,-s],[s-.82,-s],[s,-s+.82],[s,s],[-s,s]]:[[-s,-s],[s,-s],[s,s],[-s,s]];
 return path.map(([a,b])=>[x+a,y+b]);
}
function standbySocket(parent,side){
 const g=standbyFrame(parent,side),resin=0xe4dcc6,metal=kt(0xbdbcb4,.72,.33);
 registerSocket(g,9.9,9.6);
 const depth=side?14.3:12.8,front=new Zs();
 front.moveTo(-4.95,-4.8);front.lineTo(4.95,-4.8);front.lineTo(4.95,4.8);front.lineTo(-4.95,4.8);front.closePath();
 C(g,resin,0,0,-(depth+9.95)/2,9.9,9.6,depth-9.95);
 for(const x of [-2.1,2.1])for(const y of [-2.1,2.1]){
  const path=new Gs();
  standbyKey(x,y,1.87).forEach(([a,b],i)=>path[i?'lineTo':'moveTo'](a,b));
  path.closePath();front.holes.push(path);
  C(g,metal,x,y,-5.95,1.04,1.04,8,.085);
  if(side){
   // The two staggered solder rows are visible on the underside of the AOM.
   const z=y>0?-22.2:-16.7;
   C(g,metal,x,y,(z-depth)/2,1.04,1.04,-z-depth);
   C(g,metal,x,(y-4.8)/2,z,1.04,y+4.8,1.04);
   yt(g,metal,x,-4.71,z,1.05,.18);
   yt(g,metal,x,-6.95,z,1.05,.3);C(g,metal,x,-7.24,z,1.04,.28,1.04);
  }else{
   yt(g,metal,x,y,-15.46,1.03,.32,'z');C(g,metal,x,y,-15.82,1.04,1.04,.4);
  }
 }
 sl(g,new vs(front,{depth:9.95,bevelEnabled:false}),0xeee7d4,0,0,-9.95);
 // Ramp up to a square stop inside the window of the spring latch.
 const catchFace=[[0,-3.55],[1.02,-3.55],[1.02,-2.76],[0,-.35]];
 netSheet(g,resin,0,4.8,0,catchFace.map(([v,w])=>[w,v]),[],[],3.04,'x');
}
// MNL-2614 p.15, MNL-2560 figs. 1-1 and 2-1, AS-4125GS-TNRT WEEE pp.18–19.
// The empty M-key socket and the two bores share a datum. The trainer's
// fixed P2-F1 and JF1 locations constrain the lateral width of the fastener.
const m2Axis=-200.85,m2Z=-82;
function m2H2(g){
 const x=m2Axis,z=m2Z,y=mainY,clip=0xe5e4d4,body=0x292a2e,edge=0x414449;
 C(g,body,x,y+1.14,z,19.94,2.28,6,.1);
 C(g,body,x,y+4.28,z-.45,19.94,1.44,5.1,.12);
 C(g,Ae,x,y+2.92,z-2.4,19.12,1.28,1.2);
 for(const d of xe){
  C(g,body,x+d*9.765,y+2.92,z,.41,1.28,6);
  C(g,an,x+d*9.77,y+.24,z-3.46,.34,.48,1.12,.06);
 }
 // Position 1 is on the long bank. 59–66 are the key, leaving 34 + 33 springs.
 C(g,edge,x+6.125,y+2.92,z+.6,1.59,1.28,4.8,.04);
 for(const d of xe){
  const profile=[[-1.8,.56],[-.9,.51],[1.18,.41],[2.14,.46],[2.72,.55]];
  const section=[...profile,...profile.slice().reverse().map(([u,v])=>[u,v+.09])];
  const pin=netSheet(g,0xcfa55c,0,y+2.92,z,section.map(([u,v])=>[u,d*v]),[],[],.24,'x');
  for(let p=d>0?2:1;p<=75;p+=2){
   if(p>=59&&p<=66)continue;
   const a=x+(p-38)*.25,leaf=p<=2?pin:pin.clone();
   leaf.position.x=a+.12;if(leaf!==pin)g.add(leaf);
   C(g,an,a,y+.105,z+d*3.39,.24,.21,.88);
  }
 }
 Nn(g,'M.2-H2','#eafada',x-4.1,y+.15,z+6.25,9.72,2.34,'top');
 // The snap post is installed at MH18. Its tethered pin rests next to
 // the vacant MH17 bore, as in the WEEE photo. Split barbs retain the post.
 const at=z+80;
 for(const d of xe){
  C(g,clip,x+d*.51,y-1.46,at,.7,2.92,1.13);
  C(g,clip,x+d*.71,y-2.79,at,1,.54,1.13,.1);
 }
 yt(g,clip,x,y+1.19,at,1.49,2.38,'y',8);
 yt(g,clip,x,y+2.93,at,1.01,1.1);
 C(g,clip,x,y+3.77,at-.59,2.8,.62,3.14,.19);
 for(let j=-1;j<=1;j++)C(g,clip,x,y+4.13,at-.62+j*.63,2.54,.1,.24);
 yt(g,clip,x,y+.99,at+24.25,1.49,1.98,'y',10);
 yt(g,clip,x,y+2.52,at+24.25,.86,1.08);
 C(g,clip,x,y+1.53,at+12.12,.88,.65,21.7,.13);
 C(g,clip,x-1.53,y+1.51,at+25.57,2.96,.61,.89,.12).rotation.y=.74;
}
// WEEE pp.15–16, 19. Both plated holes, the straight post and the
// swaged upper eyelet have one common axis in the assembled machine.
const boardPosts=[-207,-190,190,207],postZ=-148.74;
function fitBoardPosts(g){
 const pins=cutGroup(g,'boardPosts');
 // Machine the pilot, flange, stem and rounded tip as one continuous solid.
 const profile=[[0,12.5],[1.72,12.5],[1.72,15],[3.44,15],[3.6,15.16],
   [3.6,15.88],[3.37,16.1],[2.86,16.1],[2.86,16.92],[2.58,17.2],
   [2.58,44.56],[2.49,44.91],[2.49,51.65],[2.38,51.97],
   [2.06,52.22],[1.61,52.35],[0,52.38]];
 const pin=new $r(profile.map(v=>new it(...v)),32),stride=(profile.length-1)*6;
 pin.setIndex(Array.from(pin.index.array).filter((_,j)=>j%stride>=3&&j%stride<stride-3));
 for(const x of boardPosts)sl(pins,pin,Ln,x,0,postZ);
}
function cpuBoard(g,pan){
 const outline=[[-215.9,106],[-215.9,-155],[-213.9,-157],[-60,-157],[-60,-249],[-58,-251],[50,-251],[52,-249],[52,-191],[59,-191],[61,-189],[61,-157],[213.9,-157],[215.9,-155],[215.9,106],[213.9,108],[-213.9,108]];
 const shape=new Zs();
 outline.forEach(([x,z],i)=>shape[i?'lineTo':'moveTo'](x,-z));shape.closePath();
 // Ten chassis screws (MNL-2560 fig. 2-1), four plated bores
 // under the PSU sockets and two smaller retention holes beside P2-F1.
 const mounts=mainHoles;
 const eyelets=boardPosts.map(x=>[x,postZ,2.03]);
 const retention=[80,110].map(length=>[m2Axis,m2Z+length,1.13]);
 const bosses=xe.flatMap(d=>[[d*33.2,-50.75],[d*33.2,49.5],[d*41.1,0]]);
 const clamps=xe.flatMap(d=>bosses.map(([u,v])=>[104*d+u,v-4,1.71]));
 for(const [x,z,r=1.85] of [...mounts,...eyelets,...retention,...clamps]){
  const hole=new Gs();hole.absarc(x,-z,r,0,2*Math.PI,true);shape.holes.push(hole);
 }
 const board=new vs(shape,{depth:2.5,bevelEnabled:false,curveSegments:8});
 const {position,uv,normal}=board.attributes;
 // Keep the original 4 px/mm component side. Allocate the remaining 152
 // rows to the underside in the same atlas, with a solid colour on cuts.
 for(let i=0;i<position.count;i++){
  const nz=normal.getZ(i),v=251-position.getY(i);
  if(Math.abs(nz)<.5)uv.setXY(i,.005,.993);
  else uv.setXY(i,(position.getX(i)+215.9)/431.8,1-(nz>0?v:360+v*152/359)/512);
 }
 const mask=Ks(431.8,512,4,c=>{
  c.fillStyle='#096142';c.fillRect(0,0,431.8,512);c.translate(215.9,251);
  c.lineWidth=.26;
  for(let k=-202;k<=200;k+=17){
   for(let i=0;i<11;i++){
    let x=k+i*.68,z=-144+(k+206)%23-i*.25;
    c.strokeStyle=i%3?'#45a87869':'#064e36';c.beginPath();c.moveTo(x,-248);
    for(let j=0;j<6;j++){
     c.lineTo(x,z);x+=j%2?-9:9;z+=9;c.lineTo(x,z);z+=29;
    }
    c.lineTo(x,106);c.stroke();
   }
  }
  // Soldered terminations, vias and silkscreen footprints.
  let seed=13;
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<440;i++){
   const z=rng()*332-245,x=(rng()-.5)*(z<-157?96:401);
   if(z>-61&&z<59&&Math.abs(x)>7&&Math.abs(x)<199||x< -186&&z> -93)continue;
   c.save();c.translate(x,z);if(i%3===0)c.rotate(Math.PI/2);
   const n=2+Math.floor(rng()*5);
   for(let j=0;j<n;j++){
    const u=j*1.55;
    c.fillStyle='#c0c7af';c.fillRect(u,0,.92,2.45);
    c.fillStyle=i%5?'#806e51':'#20322c';c.fillRect(u,.51,.92,1.4);
    c.fillStyle='#b3ac72';c.fillRect(u,3.4,.66,.66);c.fillStyle='#0a3928';c.fillRect(u+.1,3.5,.4,.4);
   }
   c.strokeStyle='#e0f0d197';c.strokeRect(-.5,-.5,n*1.55,3.5);c.restore();
  }
  c.strokeStyle='#cde6cd';c.lineWidth=.35;
  for(const [i,[x,z]] of gpuFeeds.entries()){
   const d=i%2?-1:1;
   c.save();c.translate(x,z);c.scale(d,d);
   c.strokeStyle='#d5ebd0';c.lineWidth=.24;
   c.beginPath();c.moveTo(-8.36,4);c.lineTo(-8.36,-4);c.lineTo(-2.38,-4);
   c.lineTo(-2.38,-5.46);c.lineTo(-1.19,-5.46);c.lineTo(-1.19,-6.02);
   c.lineTo(1.19,-6.02);c.lineTo(1.19,-5.46);c.lineTo(2.38,-5.46);
   c.lineTo(2.38,-4);c.lineTo(8.36,-4);c.lineTo(8.36,4);c.closePath();c.stroke();
   c.lineWidth=.47;c.beginPath();c.moveTo(4.57,4.43);c.lineTo(8.83,4.43);c.lineTo(8.83,1.04);c.stroke();
   c.restore();
  }
  for(const [x,z] of mounts){
   c.beginPath();c.arc(x,z,4.7,0,Math.PI*2);c.stroke();
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4;c.fillStyle='#c3cfad';c.fillRect(x+4.5*Math.cos(a)-.36,z+4.5*Math.sin(a)-.36,.72,.72);
   }
  }
  for(const d of xe){
   c.strokeRect(d*104-46,-63,92,118);
   for(const x of [12,158])for(let j=0;j<6;j++)c.strokeRect(d*(x+j*7.6)-3.35,-73.7,6.7,139.4);
  }
  // Fine board markings share the mask atlas to avoid separate draw calls.
  c.fillStyle='#daedcf';c.font='bold 3.5px monospace';c.textAlign='center';
  c.fillText('H13DSG-O-CPU',122,-140,36);c.font='2px monospace';c.fillText('REV:1.01',122,-137.5);
  for(const [x,z,w] of [[-165,-140,23],[-118,-140,24],[-206,-51,21]]){
   c.save();c.translate(x,z);if(x===-206)c.rotate(-Math.PI/2);
   c.fillStyle='#eeeedd';c.fillRect(-w/2,-2.5,w,5);c.fillStyle='#43534d';
   for(let k=-w/2+1;k<w/2-1;k+=.55)if(rng()>.26)c.fillRect(k,-1.9,.32,3.7);
   c.restore();
  }
  const dot=(x,z,r,col)=>{
   c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fillStyle=col;c.fill();
  };
  function rims(){
   for(const [x,z] of eyelets){
    dot(x,z,4.92,'#e0e4c8');dot(x,z,4.7,'#ce8151');dot(x,z,2.3,'#f2bf77');
    for(let n=0;n<8;n++){
     const a=n*Math.PI/4;
     dot(x+4.04*Math.cos(a),z+4.04*Math.sin(a),.36,'#83452b');
    }
   }
   for(const [x,z] of retention){
    c.fillStyle='#d89e61';c.fillRect(x-1.62,z-1.62,3.24,3.24);dot(x,z,1.28,'#f3c67c');
   }
  }
  rims();
  // Component outlines and pin-one flags beside the two IPMB headers.
  c.strokeStyle='#e6f3d9';c.lineWidth=.23;
  for(const x of [inletSeat[0],inletSeat[0]+ipmbPitch]){
   const z=inletSeat[2];c.strokeRect(x-2.88,z-6.64,5.76,13.28);
   c.lineWidth=.52;c.beginPath();c.moveTo(x+.72,z+6.97);
   c.lineTo(x+3.02,z+6.97);c.lineTo(x+3.02,z+3.87);c.stroke();c.lineWidth=.23;
  }
  c.font='bold 1.7px monospace';c.fillStyle='#daedcf';
  // Main-board silkscreen, WEEE p.18. The paired holes are labelled on
  // opposite edges of the two banks. Clear the solder tabs and screw rims.
  for(const [x,z] of eyelets){
   c.font='bold 1.55px monospace';
   c.fillText(Math.abs(x)>200?'GND':'12V',x+(x>0?-5.15:1.25),z+(x>0?-4.46:5.94),3.84);
  }
  c.font='bold 1.7px monospace';
  for(const [s,x,z] of [['MH18',-205,-2],['MH17',-202,31.9],['LED4',-201,-89],['LED1',-201.8,37.38],['LED6',-202,47.7],['JL1',-202,75.7]])c.fillText(s,x,z);
  // Separate solder side. Via fan-outs are illustrative, with pads and
  // pin patterns registered to the headers and slots on the component side.
  c.setTransform(4,0,0,4*152/359,863.6,4*(360+251*152/359));
  c.fillStyle='#075338';c.fillRect(-215.9,-251,431.8,359);
  for(const d of xe){
   for(const k of [12,158])for(let j=0;j<6;j++){
    const x=d*(k+7.6*j);
    for(const a of xe){
     c.strokeStyle='#27785a';c.lineWidth=.29;
     for(let n=0;n<21;n++){
      const z=-66+n*6.12,u=x+2.94*a;
      c.beginPath();c.moveTo(u,z);c.lineTo(u-a*1.36,z+1.36);c.lineTo(u-a*1.36,z+4.31);c.stroke();
      for(let m=0;m<3;m++)dot(u,z+1.69*m,.36,'#91b583');
     }
    }
   }
   for(let j=0;j<42;j++){
    const x=d*(61.5+j*2.01);
    for(const a of xe){
     const z=a*61.7-4;
     c.lineWidth=.35;c.strokeStyle='#318465';c.beginPath();c.moveTo(x,z);
     c.lineTo(x,z+a*7);c.lineTo(x+6.5*d,z+13.5*a);c.lineTo(x+6.5*d,z+20*a);c.stroke();
     dot(x,z,.49,'#9db592');
    }
   }
  }
  for(let i=0;i<420;i++){
   const z=rng()*334-239,x=(rng()-.5)*(z<-157?95:395);
   if(z>-76&&z<65)continue;
   for(let k=0;k<4;k++){
    c.fillStyle='#9fbea2';c.fillRect(x+k*1.84,z,.94,2.38);
    c.fillStyle=k%3?'#876e4e':'#243031';c.fillRect(x+k*1.84,z+.45,.94,1.39);
   }
  }
  for(const [x,z] of gpuFeeds)for(const d of xe)for(let k=0;k<4;k++){
   dot(x+3*(k-1.5),z+d*1.5,.93,'#acb195');dot(x+3*(k-1.5),z+d*1.5,.46,'#e4dfc8');
  }
  for(const x of psuCentres){
   for(const u of supplySignals)dot(x+u,-155.52,.78,'#c0cbb9');
   for(const u of supplyLands)for(let j=-1;j<=1;j++){
    c.fillStyle='#b0baa4';c.fillRect(x+u+6.37*j-2.55,-156.6,5.1,2.11);
   }
  }
  for(const x of [-104,104])for(let k=-4;k<=4;k++)for(let j=-5;j<=5;j++){
   const a=x+2.92*k,b=-4+2.43*j;
   c.fillStyle='#b5c3a3';c.fillRect(a-1.06,b-.59,2.12,1.18);
   c.fillStyle=(j+k)%4?'#8c6f4a':'#222a29';c.fillRect(a-.53,b-.59,1.06,1.18);
  }
  for(const [x,z] of mounts)dot(x,z,4.16,'#c0b180');
  rims();
 });
 sl(g,board,mask,0,mainY-2.5,0).rotation.x=-Math.PI/2;
 mainFixings(g,pan);
 // Foxconn WNMAP06-02AN0-EH (2.5 mm). The four clamp axes and two
 // centre studs are registered to the SP5 assembly in buildSP5().
 const half=[[0,-44],[20.6,-44],[22.2,-45.6],[22.2,-55.9],[24.1,-57.8],[41.7,-57.8],[43.45,-56.05],[43.45,-9.1],[45.4,-6.5],[45.4,6.5],[43.45,9.1],[43.45,55.2],[41.6,57.05],[24.1,57.05],[22.2,55.15],[22.2,45.6],[20.6,44],[0,44]];
 const plate=[...half,...half.slice(1,-1).reverse().map(([x,z])=>[-x,z])];
 for(const x of [-104,104]){
  netSheet(g,Ce,x,12.41,-4,plate,[[0,0,29,31]],[],.18,'y');
  netSheet(g,an,x,11.07,-4,plate,[[0,0,29,31]],[],2.5,'y');
  for(const [u,v] of bosses){
   yt(g,an,x+u,13.66,v-4,1.48,2.68);
   yt(g,Ce,x+u,9.79,v-4,2.87,.06);
   yt(g,an,x+u,9.74,v-4,2.64,.04);
  }
  const mark=Nn(g,'BACKPLATE   SP5','#62696a',x,9.78,-34,32,3.64,'top');
  mark.rotation.z=Math.PI;mark.rotation.x=Math.PI/2;
 }
 // Exposed solder fillets and clipped tails below the populated headers.
 function solder(x,z){
  yt(g,an,x,12.32,z,.83,.36,'y',8);C(g,Ln,x,11.93,z,.57,.42,.57);
 }
 for(let j=0;j<10;j++)if(j!==8)for(const d of xe)solder(-207+d*1.27,24+(j-4.5)*2.54);
 for(let j=0;j<4;j++){
  for(const x of fanHeaders)solder(x+(j-1.5)*2.54,103.2);
  for(const d of xe)solder(207*d,(d<0?60:74)+(j-1.5)*2.5);
 }
 for(const d of xe)solder(-207,75+d*1.27);
 // Unlit indicator packages, including the M.2 activity LED.
 for(const [x,z] of [[-205.8,-89.6],[-201.6,34.3],[-205.4,47.1]]){
  C(g,an,x,15.21,z,1.7,.42,2.63);
  C(g,0xe3e0c7,x,15.54,z,1.7,.62,1.83,.08);
  C(g,0xa6b898,x,15.89,z,1.18,.14,1.15);
 }
 const capBlue=kt(0x3994c7,.3,.4),enamel=kt(0xa44c21,.64,.34);
 function cap(x,z,r=3.5){
  yt(g,In,x,15.6,z,r+.32,1.2);
  yt(g,an,x,19.8,z,r,8.1);yt(g,Ln,x,23.93,z,r-.14,.23);
  C(g,capBlue,x-r*.53,24.08,z,r*.46,.14,r*1.34);
  C(g,Ce,x+r*.18,24.08,z,r*.64,.1,.29);
 }
 function ic(x,z,w,d){
  C(g,0x203e32,x,15.38,z,w+1.3,.7,d+1.3);
  C(g,In,x,16.37,z,w,1.4,d,.27);
  yt(g,an,x-w*.37,17.12,z-d*.37,.43,.12,'y',8);
  for(const side of xe)for(let j=1;j<d-1;j+=1.2)C(g,an,x+side*(w*.5+.57),15.74,z+j-d*.5,1.16,.26,.49);
 }
 function choke(x,z,w){
  C(g,In,x,17,z,w,4,w,.48);
  for(const d of xe)C(g,Pe,x+d*w*.405,19.9,z,w*.19,2.1,w);
  for(let j=-2;j<=2;j++)yt(g,enamel,x+j*w*.115,19.55,z,w*.28,w*.085,'x',10);
 }
 function mcio(x,z){
  mcioSocket(g,x,mainY+9,z,'cpu');
 }
 for(const [i,x] of psuCentres.entries())supplyDock(g,x,i);
 fitBoardPosts(g);
 for(const d of xe){
  for(const x of [170,160,88,99])cap(d*x,-138.75,2.32);
  for(const z of [-68,60.2]){
   for(let j=-3;j<=3;j++)choke(d*104+j*8.55,z,7.62);
   const v=z+(z<0?-8.35:8.35),mid=z>0&&d<0?-95:104*d,half=z<0?31:26;
   C(g,an,mid,16.4,v,2*half,2.8,7.4,.42);
   for(let j=-half+2;j<=half-2;j+=2.26)C(g,Ln,mid+j,21.2,v,.77,7.1,7.2);
   for(const side of xe)ds(g,mid+side*(half-1.2),18.35,v,1.43);
  }
  for(const x of [20,29,38,47,159,168,177,186])if(d>0?x!==168:x!==186)choke(d*x,-79.7,6.15);
  for(const x of [19,27,35,43])choke(d*x,70.5,6);
  for(const x of [70,138])ic(x*d,60,6.5,6.7);
 }
 // H13DSG-O-CPU S1, between P1-PCIe4 and the DIMM bank, WEEE p.19.
 // Six fixed rocker caps represent the photographed switch bank.
 {
  const x=168,z=-79.7;
  C(g,In,x,16.16,z,8.56,2.32,5.88,.26);
  for(const d of xe)C(g,In,x,17.63,z+d*1.86,8.56,.65,2.14,.09);
  for(let j=0;j<6;j++){
   const u=x+(j-2.5)*1.27;
   C(g,0xe4dfd2,u,17.75,z-.34,.79,.9,.82,.081);
   for(const d of xe){
    C(g,Ce,u,15.17,z+d*3.39,.54,.29,1.08);
    C(g,an,u,15.63,z+d*2.98,.54,.92,.24);
   }
  }
  for(let j=-3;j<=3;j++)C(g,In,x+j*1.27,17.54,z,.29,.7,1.63);
  Nn(g,'S1','#effae5',168,mainY+.11,-74.74,2.61,1.53,'top','#096142');
 }
 for(const z of [-119,-109,-99])cap(192,z,2.75);
 gpuFeeds.forEach(([x,z],i)=>{
  gpuFeedSocket(g,x,z,i);
  // Print the board designation beside the key. Leave the capacitors and board IDs clear.
  const vertical=[0,4,6,12,16].includes(i),u=vertical?-9.94:i%2?5.96:-5.96,v=vertical?0:i%2?5.09:-5.09;
  const mark=Nn(g,'GPU_PWR'+(i+1),'#e2f6da',x+u,mainY+.13,z+v,6.88,1.56,'top','#096142');
  if(vertical)mark.rotation.z=-Math.PI/2;
 });
 for(const [side,bank] of cpuLanes.entries())bank.forEach((x,j)=>{
  mcio(x,-100);
  const pair=1+Math.floor(j/2);
  Nn(g,mcioName(2-side,pair,j%2),'#eaffef',x,mainY+.15,-84,15.35,2.38,'top');
 });
 for(const sign of xe){
  frontLanes[+(sign>0)].forEach((u,k)=>{
   mcio(u,86.6);
   const pair=(sign>0)===(k<2)?6:5;
   Nn(g,mcioName(sign>0?1:2,pair,1-k%2),'#fff',u,15.18,71.5,14.8,2.2,'top');
  });
 }
 for(let i=0;i<3;i++){
  const z=-87-19*i;
  bpSocket(harnessFrame(g,true,[204,mainY+9,z]));
  Nn(g,'BP_PWR'+(i+1),'#ecf9e3',i===2?193.2:203.3,mainY+.16,z-9.5,13.4,2.51,'top');
 }
 // The off-centre key fits between two guide ribs on the grey fan plug.
 fanHeaders.forEach((x,i)=>{
  const z=103.2,header=harnessFrame(g,false,[x,mainY+9,z]);
  registerSocket(header,11.18,5.74,-.8);
  C(header,Gr,0,0,-7.43,11.18,5.74,3.14,.15);
  C(header,Gr,-1.27,-2.89,-3.78,6.1,.85,10.44,.13);
  for(let j=0;j<4;j++)C(header,0xd1b775,(j-1.5)*2.54,0,-3.33,.61,.61,5.06);
  Nn(g,'FAN'+(i+1),'#fff',x+[-11.7,-11.7,11.7,-11.7,11.7,-11.7,11.7,11.7][i],mainY+.2,z,9,2.4,'top');
 });
 // H13DSG-O-CPU, MNL-2614 fig. 4-1. The two exposed posts beyond the
 // unpopulated 17/18 position are 19 and 20. JF1 is an unshrouded header.
 const jf1=Xe(g);
 jf1.userData.terminal=registerSocket(harnessFrame(g,false,panelLead.points[0]),5.05,20.32,-.78);
 for(let row=0;row<10;row++){
  const z=24+(row-4.5)*2.54,pins=row<8?jf1:g;
  C(pins,0x25272a,-207,mainY+1.25,z,5.05,2.5,2.54,.14);
  if(row===8)continue;
  for(const d of xe){
   const x=-207+d*1.27;
   C(pins,0xd1b36e,x,mainY+5.27,z,.60,5.54,.60,.052);
   C(pins,0xe5ca87,x,mainY+8.12,z,.52,.20,.52,.07);
  }
 }
 Nn(g,'JF1','#f6f9e8',-206.8,15.2,40.6,6.5,2.8,'top');
 Nn(g,'1','#f6f9e8',-208.27,15.2,9.02,2.2,2.6,'top');
 netSheet(g,0xfff2d2,-208.27,15.14,10.62,[[-.66,-.51],[.66,-.51],[0,.53]],[],[],.08,'y');
 // FAN9/FAN10: blades go inside the crimp pockets. The offset guide
 // sits on the +X side between the two raised keys of the PWM plug.
 for(const [x,z] of [[-207,60],[207,74]]){
  const header=Xe(g);
  header.userData.terminal=registerSocket(harnessFrame(g,false,[x,mainY+9,z]),4.69,10.84,-1.53);
  C(header,Gr,x,mainY+2.97,z,4.69,5.94,10.84,.13);
  C(header,Gr,x+2.86,mainY+4.12,z+1.18,.64,8.24,6.13,.09);
  for(let j=0;j<4;j++){
   const v=z+(j-1.5)*2.5;
   C(header,Ae,x,mainY+5.951,v,1.55,.034,1.72);
   C(header,0xd2b875,x,mainY+6.69,v,.63,1.56,.65,.052);
  }
 }
 for(const x of [-207,207])Nn(g,x<0?'FAN10':'FAN9','#ffffff',x,15.12,x<0?69:64,7.65,2.24,'top');
 slimSocket(slimFrame(g,[-195,25,-100],false),10);
 Nn(g,'SATA0~1','#edfcee',-195,15.21,-93.92,14,2.51,'top');
 m2H2(g);
 for(let j=0;j<2;j++){
  const x=-33+26*j;
  mcioSocket(g,x,mainY+4.1,-207,'ra');
  Nn(g,'JMCIO-RA'+(1+j),'#fff',x,15.25,-205,20,3,'top');
 }

 aiomSocket(g);

 // Rear extension, control logic and I/O riser socket.
 ic(-6,-164,19.5,19.5);ic(-28,-164,7,16);ic(35,-163,7,15);
 ic(-4,-120,15,14);ic(26,-129,10,11);ic(-45.15,-128,12,11);ic(42,-243,10,9);
 Nn(g,'ASPEED','#a7a996',-6,17.16,-165,15,3.6,'top');
 for(const x of [40,46])header(g,x,15,-142,1,6,In,2);
 header(g,-18,15,-132,2,4,In,2.15);
 standbySocket(g,0);
 Nn(g,'JPW_STBY1','#e2f6da',-57.7,15.13,-128,11.44,1.97,'top','#096142');
 header(g,-52,15,84,2,5,In,2.26);
 ipmbSockets(cutGroup(g,'ipmbSockets'));
 C(g,In,-207,16.24,75,2.53,2.48,5.08,.12);
 for(const d of xe)C(g,Ns,-207,20.15,75+d*1.27,.63,5.34,.63,.05);
 ptgSocket(g);
 // The small PCIe 2.0 x1 header is a 19 + 19 footprint, not a CEM slot
 // (MNL-2614 p.15). Reuse the 0.6 mm contact insert along the board edge.
 const aux=slimFrame(g,[-51,22.7,-188],false);
 aux.rotation.z=-Math.PI/2;slimSocket(aux,7.7);
 // Occupied white IC carrier between MH1 and the 38-way header.
 const holder=Xe(g,-52,15,-205.6);
 C(holder,Gr,0,.7,0,11.74,1.4,11.9,.22);
 C(holder,In,0,2.04,0,9.42,1.28,6.82,.19);
 C(holder,0x353536,0,2.74,0,8.94,.19,4.56);
 yt(holder,Ce,-3.78,2.87,-1.62,.42,.09,'y',8);
 for(const d of xe){
  C(holder,Gr,d*5.42,2.08,0,.92,1.36,7.08,.12);
  C(holder,Gr,0,1.62,d*4.75,10.19,.44,2.31);
  for(let k=0;k<8;k++){
   const u=1.24*(k-3.5);
   C(holder,an,u,2,d*3.79,.51,.34,1.45);
   C(holder,Ae,u,1.86,d*4.97,.75,.06,.95);
   C(holder,Ns,u,1.91,d*4.97,.39,.12,.70);
  }
 }
}
function expansionBoard(g){
 // AOM-PCIE5-418N-1-P. MNL-2614 fig. 3-4 and both faces on p.16 of the AS-4125GS-TNRT WEEE instructions.
 const w=431.8,edge=postZ+10.47,d=363+edge,y=slotY,base=y-2,left=-w/2;
 const mounts=daughterMounts;
 const studs=boardPosts,upper=[],lower=[];
 for(const slot of [1,2,3,4,9,10,11,12])for(let leg=0;leg<2;leg++)upper.push([...daughterPort(slot,leg),slot,leg?'B':'A']);
 for(const slot of [5,6,7,8,13])for(const leg of ['A','B']){
  const port=slot===13?[202.5,leg==='A'?-254:-288]:daughterPort(slot,leg==='B');
  lower.push([...port,slot,leg]);
 }
 const shape=new Zs(),corner=2.3;
 for(const [i,[x,z]] of [[left+corner,-363],[-left-corner,-363],[-left,-363+corner],[-left,edge-corner],[-left-corner,edge],[left+corner,edge],[left,edge-corner],[left,-363+corner]].entries())shape[i?'lineTo':'moveTo'](x,-z);
 shape.closePath();
 for(const [x,z,r] of [...mounts.map(([x,z])=>[x,z,2.1]),...studs.map(x=>[x,postZ,3.5]),daughterBore]){
  const hole=new Gs();hole.absarc(x,-z,r,0,Math.PI*2,true);shape.holes.push(hole);
 }
 const geom=new vs(shape,{depth:2,bevelEnabled:false,curveSegments:10});
 const {position,normal,uv}=geom.attributes;
 for(let i=0;i<position.count;i++){
  const nz=normal.getZ(i);
  uv.setXY(i,Math.abs(nz)>.5?(position.getX(i)-left)/w:.002,(position.getY(i)+edge+(nz>.5?d:0))/(2*d));
 }
 const fanX=[-208,-168,-148,158,178],caps=[];
 for(const [j,x] of slotsX.entries()){
  const cx=x+(j===8?10:-10);
  for(const z of [-318,-310.5])caps.push([cx,z]);
 }
 caps.push([40,-306],[47.5,-306],[46,-342]);
 const mask=Ks(w,d*2,4,c=>{
  for(const back of [false,true]){
   c.save();c.translate(-left,363+(back?d:0));c.lineWidth=.24;
   const green=back?'#116c38':'#0a5632',ink='#eff4dd';
   c.fillStyle=green;c.fillRect(left,-363,w,d);
   function label(s,x,z,h=2.7,a=0,align='center',max=99){
    c.save();c.translate(x,z);if(back)c.scale(-1,1);c.rotate(a);
    c.fillStyle=ink;c.font='600 '+h+'px Menlo,Consolas,monospace';c.textAlign=align;c.fillText(s,0,0,max);c.restore();
   }
   function poly(points,fill){
    c.beginPath();for(const [x,z] of points)c.lineTo(x,z);c.closePath();
    c.fillStyle=fill;c.fill();c.strokeStyle='#174e2b';c.stroke();
   }
   function dot(x,z,r,fill){
    c.fillStyle=fill;c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fill();
   }
   // Keep planes and via fields separate. The underside has only the
   // solder posts of the upper sockets, not a second set of SMT pads.
   function field(a,b,u,v){
    c.fillStyle=back?'#7ac4804b':'#9aca8661';
    for(let z=b;z<v;z+=1.65)for(let x=a;x<u;x+=1.65){
     if(Math.hypot(x-daughterBore[0],z-daughterBore[1])>8.31)c.fillRect(x,z,.48,.48);
    }
   }
   field(-211,-359,-148,-332);field(-95,-359,-62,-344);
   field(-18,-359,212,-342);field(58,-342,212,-326);
   field(-18,-342,23,-337);field(-11,-337,-5,-334);
   // Unplated circular clearance, green keepout and the small white
   // registration mark beside the black latch (WEEE PDF p.16).
   const [lx,lz,lr]=daughterBore;
   dot(lx,lz,lr+.72,back?'#105b35':'#07472b');
   dot(lx,lz,lr+.35,back?'#2b7546':'#327b48');
   if(!back)dot(lx+lr+.75,lz,.62,ink);
   field(-212,-216,212,edge-2.8);
   for(const [x,z,,leg] of upper){
    if(leg==='A'){field(x-11,z+7.6,x+11,z+33.5);field(x-10,z-29,x+10,z-14)}
   }
   poly([[-214,-214],[-203,-210],[9,-210],[14,-205],[14,-174],[-27,-174],[-44,-190],[-84,-190],[-95,-180],[-187,-180],[-214,-207]],back?'#377c36':'#326b31');
   if(back){
    poly([[-214,-361],[-103,-361],[-97,-355],[-97,-334],[-108,-334],[-108,-347],[-132,-347],[-140,-339],[-182,-339],[-195,-326],[-214,-326]],'#296b31');
    poly([[-190,-324],[-166,-324],[-163,-327],[-76,-327],[-72,-323],[45,-323],[49,-327],[214,-327],[214,-305],[75,-305],[72,-301],[-38,-301],[-41,-305],[-186,-305]],'#347433');
   }else{
    poly([[-213,-350],[-188,-350],[-188,-362],[-98,-362],[-94,-358],[-94,-332],[-103,-332],[-103,-347],[-134,-347],[-146,-333],[-213,-333]],'#316e31');
    poly([[-203,-318],[209,-318],[209,-312],[155,-312],[152,-308],[-141,-308],[-145,-312],[-203,-312]],'#28703a');
   }
   c.lineWidth=.18;
   for(const [j,x] of slotsX.entries()){
    const dir=j===8?1:-1;
    for(let k=0;k<12;k++){
     const z=-297+k*4.6;
     for(let a=0;a<2;a++){
      c.strokeStyle=a?'#063e2880':'#65a75756';c.beginPath();
      c.moveTo(x+dir*3,z+a*.47);c.lineTo(x+dir*7,z+a*.47);c.lineTo(x+dir*10,z-3+a*.47);
      c.lineTo(x+dir*(j>=4&&j<8?13:16),z-3+a*.47);c.stroke();
     }
    }
    if(back){
     for(const side of xe)for(const z of [-319,-306]){
      c.fillStyle='#d4ddbd';c.fillRect(x+side*3.1-.81,z,1.62,.89);
     }
     continue;
    }
    c.strokeStyle=ink;c.lineWidth=.22;c.strokeRect(x-4.55,-321,9.1,91.1);
    for(const side of xe){
     for(let k=0;k<83;k++){
      if(k===11||k===12)continue;
      c.fillStyle='#d0d9bc';c.fillRect(x+side*4.22-.63,-317+k,1.26,.54);
     }
    }
    label('JPCIE'+(j+1),x,-322.3,1.35);
    const offset=j===0?3.8:j===11?5.7:j===12?-5.2:0;
    label('SLOT'+(j+1)+' PCIe5.0x16',x+offset,-214.65,3.35,Math.PI/2,'left',27.65);
   }
   // The holes and solder fillets of each through-pin pair can be seen
   // on the face opposite its MCIO socket. The contact rows are SMT.
   for(const [x,z] of (back?upper:lower)){
    for(const side of xe)for(const row of xe){
     const u=x+side*(back?11.85:2.8),v=z+row*(back?3:12.15);
     dot(u,v,.64,back?'#cbd7b1':'#c6ab63');dot(u,v,.35,'#193620');
    }
   }
   for(const [x,z,s,leg] of (back?lower:upper)){
    const id='S'+s+'_PCIe'+leg+(!back&&leg==='A'&&[2,3,9,10].includes(s)?'_I2C':'');
    c.strokeStyle=ink;c.lineWidth=.26;
    if(back){
     const half=s===13?6.8:4.45;
     c.strokeRect(x-half,z-13.55,half*2,27.1);
     if(s===13)label(id,x-30.4,z-10,5.1,0,'center',24);
     else{
      label(id,x+10.1,z,5.08,Math.PI/2,'center',22.8);
      label('J'+s+leg,x+5.86,z,1.22,Math.PI/2);
      for(const side of xe){
       const bank=side<0?'A':'B';
       label(bank+'37',x+side*5.25+.42,z-11.12,1.21,Math.PI/2);
       label(bank+'1',x+side*5.25+.42,z+11.62,1.21,Math.PI/2);
      }
     }
    }else{
     c.fillStyle='#083e2b8c';c.fillRect(x-12.8,z-11.16,25.6,5.2);
     c.strokeRect(x-13.7,z-6.55,27.4,13.3);
     label('J'+s+leg,x-3.1,z-7.43,1.32);
     label('B1',x-13.4,z-5.55,1.07);label('A1',x-13.4,z-.7,1.07);
     // Both rows read left to right. The legends sit slightly to the
     // right of the socket axis, as in the component-side photograph.
     label(id,x+(leg==='B'?2.8:1.7),z-10.45,3.32,0,'center',id.endsWith('I2C')?24.4:s>=10?16.8:14.9);
    }
   }
   for(const [x,z,angle] of mounts){
    dot(x,z,4.56,'#073c26');
    c.strokeStyle=ink;c.lineWidth=.22;
    if(!back){c.beginPath();c.arc(x,z,4.55,0,Math.PI*2);c.stroke()}
    for(let j=0;j<8;j++){
     const a=j*Math.PI/4;
     dot(x+3.35*Math.cos(a),z+3.35*Math.sin(a),back?.44:.71,'#e2dda6');
    }
    if(!back&&angle!==undefined){
     // White screwdriver outlines identify the four open fixing points.
     c.save();c.translate(x,z);if(z>-330)c.translate(x>0?-4.1:0,x>0?4.25:1.95);
     c.rotate(angle*Math.PI/180);c.translate(6.9,angle===-45?6.9:-6.9);
     c.lineWidth=.31;c.lineJoin='round';c.beginPath();
     c.moveTo(-6.8,0);c.lineTo(-5.9,-.62);c.lineTo(-1.45,-.62);c.lineTo(-1.45,-1.98);
     c.lineTo(-.75,-1.98);c.bezierCurveTo(.51,-.47,1.26,-2.16,4.08,-2.16);
     c.bezierCurveTo(7.58,-2.16,7.58,2.16,4.08,2.16);c.bezierCurveTo(1.26,2.16,.51,.47,-.75,1.98);
     c.lineTo(-1.45,1.98);c.lineTo(-1.45,.62);c.lineTo(-5.9,.62);
     c.closePath();c.stroke();c.beginPath();c.moveTo(-1.45,-1.78);c.lineTo(-1.45,1.78);c.stroke();c.restore();
    }
   }
   for(const [x,z] of [[-206,-356],[-59.19,-352.29],[-36,-330],[210.04,-356.99],[-181.12,-160.75],[185.04,-160.49]]){
    dot(x,z,1.06,'#d9b462');dot(x,z,.44,'#ffda7e');
   }
   // Populate the two faces independently, using the original atlas.
   function bank(x,z,count,rows){
    for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
     const u=x+1.34*i,v=z+3.35*j;
     c.fillStyle='#c9d9bf';c.fillRect(u,v,.86,2.19);
     c.fillStyle=(i+j)%3?'#423b2c':'#15261a';c.fillRect(u,v+.46,.86,1.26);
    }
   }
   if(back){
    for(const [x,z,n,r] of [[-122,-343,3,1],[-109,-343,2,1],[-54,-347,2,3],[-49,-344,3,2],[-44,-343,3,2],[-39,-347,2,3],[39,-343,2,2],[52,-343,2,2]])bank(x,z,n,r);
    c.fillStyle='#d8dcc7';c.fillRect(-117.8,-343.6,7.9,4.22);
    c.fillStyle='#182123';c.fillRect(-116.7,-343.48,5.71,4);
    label('C1',-114,-338,1.2);
    for(let k=0;k<8;k++)dot(-82,-343.49+2.14*k,.63,'#d8dac4');
    for(const x of fanX)for(let k=0;k<4;k++)dot(x+(k-1.5)*2.53,-335.6,.62,'#ced4b3');
    for(const [i,x] of studs.entries())label('PB'+[2,1,3,4][i],x,-164.1,1.26);
    label('CF   2242',147,-188.4,1.91);label('94V-0 E171522',147,-185.7,1.94);
   }else{
    for(const b of [[-209,-320,5,1],[-201,-320,2,1],[-179,-329,3,1],[-158,-328,4,1],[-147,-327,2,1],[-119,-346,3,1],[-111,-343,4,3],[-89,-339,3,1],[-74,-337,2,1],[-38,-343,4,2],[26,-340,2,5],[33,-337,3,1],[45,-337,4,1],[54,-336,3,3],[167,-331,3,1]])bank(...b);
    c.fillStyle=ink;c.font='bold 6.6px Georgia,serif';c.fillText('SUPER',-183,-356.8,17.9);
    dot(-163.2,-358.86,1.91,ink);label('®',-160.95,-360.14,1.72);
    c.strokeStyle='#65876793';c.lineWidth=.14;c.beginPath();
    c.ellipse(-163.2,-358.86,1,1.88,0,0,2*Math.PI);c.moveTo(-165.02,-358.86);c.lineTo(-161.38,-358.86);c.stroke();
    label('AOM-PCIE5-418N-1',-183,-351.75,4.94,0,'left',44.5);
    label('REV:1.01',-183,-349.42,2.14,0,'left');label('DESIGNED IN USA',-183,-346.88,2.39,0,'left');
    c.save();c.lineWidth=1.05;c.lineCap='round';c.strokeStyle=ink;
    for(const [x,r,end] of [[-123.4,3.35,.75],[-123.4,1.68,.75],[-110.4,3.35,1.57],[-103.7,3.35,1.57]]){
     c.beginPath();c.arc(x,-356.7,r,end,2*Math.PI-end);c.stroke();
    }
    c.beginPath();c.moveTo(-125.9,-360.1);c.lineTo(-130.8,-360.1);c.lineTo(-130.8,-353.3);
    c.moveTo(-130.8,-357);c.lineTo(-126.7,-357);c.moveTo(-107,-356.7);c.lineTo(-103.7,-356.7);c.stroke();c.restore();
    for(const [x,z] of [[-214,-357],[214,-204]]){
     c.strokeStyle=ink;c.lineWidth=.2;c.strokeRect(x-1,z-.1,2,6.3);
     for(let k=0;k<3;k++)dot(x,z+1+k*2,.42,'#e8db9e');
    }
    for(const [i,x] of fanX.entries())label('FAN '+'ABCDE'[i],x+(i===3?-9.3:7.1),-338.8,3.08,Math.PI/2);
    for(const [x,z] of caps){
     c.strokeStyle=ink;c.beginPath();c.arc(x,z,3.55,0,Math.PI*2);c.stroke();
    }
    for(const sign of xe){label('GND',sign*207,postZ-10.6,3.1);label('12V',sign*190,postZ-10.6,3.1)}
    label('STBY PWR',-8,-169,2.2,Math.PI/2);
    c.fillStyle='#efefdf';c.fillRect(115,-175,26,6.5);c.fillRect(115,-168.23,26,3.04);c.fillRect(109,-162,40,5.7);
    c.fillStyle='#536153';c.font='1.66px Menlo,monospace';c.fillText('AOM-PCIE5-418N-1-P',116,-170.64);
    c.fillText('WARRANTY VOID IF REMOVED',116,-169.02);
    for(let k=0;k<48;k++)if(k%7!==1)for(const dz of [-174.42,-167.8])c.fillRect(116+k*.49,dz,.13+(k%3)*.09,1.93);
    c.fillStyle='#777e76';c.font='3.7px Menlo,monospace';c.fillText('MAR  17',110,-157.55);
    c.strokeStyle='#8296a577';c.beginPath();c.ellipse(143,-158.4,2.6,1.65,-.31,0,Math.PI*2);c.stroke();
   }
   c.restore();
  }
 });
 sl(g,geom,mask,0,base,0).rotation.x=-Math.PI/2;
 for(const x of slotsX)Oo(g,x);
 // WEEE §8 steps 2 and 4. The four marked screws are removed before
 // lifting the assembly. The six bracket screws remain on the lifted board.
 // Use a low-profile cross recess to clear the S12 B plug at x=185.
 const fixing=cutGroup(g,'daughterScrews'),head=new Zs(),drive=new Gs();
 head.absarc(0,0,2.87,0,Math.PI*2,false);
 for(const [j,[a,b]] of [[-2,-.44],[-.44,-.44],[-.44,-2],[.44,-2],[.44,-.44],[2,-.44],
   [2,.44],[.44,.44],[.44,2],[-.44,2],[-.44,.44],[-2,.44]].entries())drive[j?'lineTo':'moveTo'](a,b);
 drive.closePath();head.holes.push(drive);
 const crown=new vs(head,{depth:.51,curveSegments:10,bevelEnabled:false});
 let fastener=0;
 for(const [x,z,angle] of mounts)if(angle===undefined){
  daughterSeat(g,x,z);
  yt(g,Ce,x,y+.23,z,3.51,.44,'y',18);ds(g,x,y+1.18,z,2.73);
  yt(g,Ce,x,y-2.29,z,1.44,4.6,'y',14);
 }else{
  const bolt=daughterBolt(fixing,++fastener,x,y,z);
  yt(bolt,Ce,0,-2.3,0,1.44,4.6);
  yt(bolt,an,0,.21,0,3.47,.42,'y',24);
  yt(bolt,Pe,0,.48,0,2.84,.12,'y',20);
  sl(bolt,crown,Ln,0,.54,0).rotation.x=-Math.PI/2;
 }
 // One turned cross-section for all four hollow 12 V / GND eyelets.
 // The larger swaged flange faces the underside of the board.
 function eyelet(section){
  const pos=[],indices=[],n=24;
  for(let k=1;k<section.length;k++){
   const i=pos.length/3;
   for(let j=0;j<=n;j++){
    const a=j*2*Math.PI/n,u=i+2*j;
    for(const [r,h] of [section[k-1],section[k]])pos.push(r*Math.cos(a),h,r*Math.sin(a));
    if(j<n)indices.push(u,u+1,u+2,u+1,u+3,u+2);
   }
  }
  const mesh=new Ye();mesh.setAttribute('position',new Fe(new Float32Array(pos),3));
  mesh.setIndex(indices);mesh.computeVertexNormals();return mesh;
 }
 const collar=eyelet([[2.78,-3.99],[3.22,-4.34],[4.85,-4.34],[5.15,-4.12],[6.81,-4.12],[7.11,-3.82],[7.11,-2.23],[6.88,-2],[3.44,-2],[3.44,0],[5.77,0],[5.77,1.32],[5.5,1.55],[5.05,1.55],[5.05,2.07],[4.77,2.35],[3.28,2.35],[2.78,1.88]]);
 const barrel=eyelet([[2.78,1.88],[2.78,1.23],[2.52,.58],[2.52,-2.64],[2.78,-3.46],[2.78,-3.99]]);
 for(const x of studs){
  sl(g,collar,Ln,x,y,postZ);sl(g,barrel,0x705039,x,y,postZ);
 }

 for(const [x,z] of upper)mcioSocket(g,x,y+4.1,z+9,'ra');
 for(const [x,z,s] of lower){
  if(s===13)mcioSocket(g,x-9,base-3.4,z,'side');
  else mcioSocket(g,x,base-9,z,'below');
 }
 // One small atlas covers the capacitor lids and the package markings.
 // Keep unreadable lot codes on the blue lids as short ink strokes.
 const stamps=Ks(40,16,12,c=>{
  c.fillStyle='#e5e7de';c.fillRect(0,0,8,8);
  c.fillStyle='#2787b7';c.beginPath();c.arc(4,4,2.84,.46,Math.PI-.46);c.fill();
  for(let j=0;j<2;j++)for(let k=0;k<8;k++){
   const x=2.46+k*.4,z=2.3+j*1.37;
   c.fillRect(x,z,.19,.64+(k+j)%3*.17);
   if(k%3)c.fillRect(x,z+.54,.39,.14);
  }
  function stamp(u,v,n,fill,ink,lines,h){
   c.fillStyle=fill;c.fillRect(u-n/2,v-n/2,n,n);
   c.fillStyle=ink;c.font='600 '+h+'px Menlo,monospace';c.textAlign='center';
   lines.forEach((s,j)=>c.fillText(s,u,v+(j-(lines.length-1)/2)*h+h*.33,n*.82));
  }
  stamp(15.5,7.5,14,'#847970','#322e2c',['1R3','246','3HC'],3.12);
  stamp(31.5,8,15.5,'#1d2024','#b7b5a9',['LATTICE'],1.86);
  stamp(4,12,7.7,'#857b72','#312d2c',['2R2','023','033'],1.78);
 });
 function stampedFace(u,v,size,sides=4){
  const pos=[0,0,0],uv=[u/40,1-v/16],idx=[];
  const radius=sides===4?size/Math.SQRT2:size/2;
  for(let j=0;j<sides;j++){
   const a=(j+(sides===4?.5:0))*Math.PI*2/sides,x=Math.cos(a)*radius,z=Math.sin(a)*radius;
   pos.push(x,0,z);uv.push((u+x)/40,1-(v+z)/16);idx.push(0,1+(j+1)%sides,1+j);
  }
  const mesh=new Ye();mesh.setAttribute('position',new Fe(new Float32Array(pos),3));mesh.setAttribute('uv',new Fe(new Float32Array(uv),2));
  mesh.setIndex(idx);mesh.computeVertexNormals();return mesh;
 }
 const lid=stampedFace(4,4,6.07,16),choke=stampedFace(15.5,7.5,10.73);
 for(const [x,z] of caps){
  yt(g,In,x,y+.54,z,3.42,1.08);yt(g,an,x,y+3.82,z,3.16,5.7);
  yt(g,Ln,x,y+6.74,z,3.11,.26);sl(g,lid,stamps,x,y+6.89,z);
 }
 for(const x of fanX){
  C(g,Gr,x,y+1.46,-335,10.8,2.9,8.2,.41);
  C(g,Gr,x,y+4.58,-332,11.7,6.1,1.8,.23);
  for(let k=0;k<4;k++)C(g,an,x+(k-1.5)*2.53,y+5.38,-335.6,.69,5.65,.64);
  for(const sign of xe)C(g,Gr,x+sign*4.88,y+4.75,-335,1.05,5.5,7.25,.19);
 }
 for(const [x,z,w,h] of [[-47,-341,14.6,14.6],[36,-331,6.9,7.1],[49,-331,6.9,7.1],[-115,-340,5.2,4.6],[-207,-311,6,5]]){
  C(g,In,x,y+1.23,z,w,2.45,h,.3);yt(g,Ce,x-w*.36,y+2.49,z-h*.36,.45,.13);
  for(const sign of xe)for(let k=1;k<h-1;k+=1.23)C(g,an,x+sign*(w/2+.52),y+.46,z+k-h/2,1.1,.47,.4);
 }
 sl(g,stampedFace(31.5,8,9.18),stamps,-49.14,y+2.49,-341).rotation.y=Math.PI/2;
 for(const x of [38,51.4]){
  C(g,In,x,y+.78,-318,12.7,1.55,12.7,.47);C(g,0x847970,x,y+4.4,-318,12.47,6.35,12.4,.76);
  sl(g,choke,stamps,x,y+7.61,-318).rotation.y=-Math.PI/2;
 }
 header(g,-82,y,-336,1,8,In,2.14);
 // The small central header is a packaged device in a cream carrier.
 C(g,Gr,-66,y+1.31,-338,10.4,2.62,9.32,.24);
 C(g,In,-66,y+2.82,-338,5.1,.45,6.36);
 for(const sign of xe){
  C(g,Gr,-66+sign*3.72,y+3.41,-338,2.07,1.6,8.6,.19);
  for(let j=0;j<5;j++)C(g,an,-66+sign*2.71,y+3.04,-341+1.5*j,1.26,.49,.53);
 }
 C(g,0xe1b02b,-66,y+3.13,-334.51,2.7,.22,4.75);
 C(g,0xbb8c31,-66,y+1.9,-332.28,2.7,2.47,.23);
 C(g,0x847970,-123.5,y+2.07,-341,6.8,4.14,7.46,.37);
 sl(g,stampedFace(4,12,5.93),stamps,-123.5,y+4.16,-341);
 standbySocket(g,1);
 daughterLatch(g,y);
}
