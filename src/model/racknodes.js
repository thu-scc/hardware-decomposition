// Fixed 4U neighbours share a single exterior drawing. None of the meshes
// here register joints, workbench parts or terminals in the training model.
function computeEnclosure(){
 const g=new Oe(),steel=kt(0xafbdc7,.56,.4),lid=kt(0xc4ced4,.56,.4),
  dark=kt(0x252a31,.11,.56),black=kt(0x14191f,.11,.56),trim=kt(0x778693,.56,.4);
 C(g,steel,0,89,-7,437,174,710);
 C(g,trim,0,1.96,-6,437,1.5,715);
 C(g,lid,0,176.35,-70,437,1.5,605);
 C(g,lid,0,176.35,296,435,1.5,125);
 // The hand grips stand proud of the fixed ears, clear of rail fasteners.
 const grip=new Zs();
 grip.moveTo(0,75);grip.lineTo(11,75);grip.quadraticCurveTo(34,75,34,100);
 grip.lineTo(34,140);grip.quadraticCurveTo(34,165,11,165);grip.lineTo(0,165);
 grip.lineTo(0,156);grip.lineTo(9,156);grip.quadraticCurveTo(23,156,23,140);
 grip.lineTo(23,100);grip.quadraticCurveTo(23,84,9,84);grip.lineTo(0,84);grip.closePath();
 const handle=new vs(grip,{depth:11.8,bevelEnabled:false,curveSegments:5});
 for(const d of xe){
  const x=229.9*d;
  C(g,steel,x,89,358,21.2,174,16);
  C(g,trim,x,66.6,366.1,11,5,.44);
  sl(g,handle,trim,x+d*1.26+5.9,0,366.6).rotation.y=-Math.PI/2;
  C(g,trim,d*221,89,-35,5,39,765);
  C(g,steel,d*224,89,-35,2,31,765);
  C(g,trim,d*227,89,-139,5,26.5,552);
  for(const dy of [-13,13])C(g,lid,d*228,89+dy,-139,3,2,552);
  for(const end of [-1,1]){
   const z=end>0?346:-416;
   C(g,steel,d*230,89,z,18,62,6);
   for(const v of [-22.225,22.225])yt(g,trim,d*232.55,89+v,z+end*4.7,4,6,'z',8);
  }
  for(const z of [-334,-218,35,166,252,334])for(const y of [25,150])
   yt(g,trim,d*219,y,z,2.1,1,'x',8);
  for(const z of [-320,-200,-80,40,160]){
   C(g,lid,d*230.04,89,z,1,9,72);
   yt(g,trim,d*230.5,89,z+26,2.45,1,'x',8);
  }
 }
 const badge=hi(48,12,5,c=>{
  c.fillStyle='#c3c9ce';c.fillRect(0,0,48,12);c.fillStyle='#202f65';
  c.font='bold 9px Georgia, serif';c.fillText('SUPERMICRO',1,9.2,46);
 });
 Wr(g,badge,229.9,33,366.42,48,12).rotation.z=-Math.PI/2;
 yt(g,0xc42d2d,-229.9,51.45,366.6,3.1,1.8,'z',12);
 for(let i=0;i<6;i++)C(g,i?dark:0x50efbe,-224.86,35.5-i*4.98,366.3,3,1.6,1);
 C(g,dark,0,45,357.5,435,86,19);
 C(g,dark,0,168,357.5,435,16,19);
 for(const x of [-214,-71,71,214])C(g,dark,x,125,357.5,3.4,74,19);
 const intake=hi(416,70,3,c=>{
  c.fillStyle='#202932';c.fillRect(0,0,416,70);
  for(let i=0;i<4;i++){
   c.save();c.translate(208+(i-1.5)*79,36);
   c.fillStyle='#474943';c.fillRect(-38,-38,76,76);
   c.beginPath();c.arc(0,0,36,0,7);c.fillStyle='#141c25';c.fill();
   for(let j=0;j<7;j++){
    c.rotate(2*Math.PI/7);c.fillStyle='#3a4246';c.beginPath();c.moveTo(-4,0);
    c.quadraticCurveTo(-18,-9,-4,-34);c.lineTo(10,-34);c.quadraticCurveTo(3,-24,4,-3);c.fill();
   }
   for(let j=0;j<5;j++){
    c.beginPath();c.strokeStyle='#63625a';c.lineWidth=1.1;c.arc(0,0,12+5*j,0,7);c.stroke();
   }
   c.restore();
  }
 });
 // Set the fan wall behind the screens so the mesh has real parallax.
 C(g,black,0,125,351.7,430,74,3);
 Le(g,intake,0,125,353.4,416,70,'front');
 const mesh=S_();
 for(const x of [-142,0,142]){
  Wr(g,mesh,x,125,367.55,135.4,68.26);
  for(const d of xe){
   C(g,dark,x+d*69,128,367.9,3,78,2);
   C(g,black,x+d*48,164.4,368.2,12,4,2);
  }
  C(g,dark,x,160.8,367.8,136,3,2);
 }
 const drives=hi(417,85,4,c=>{
  c.fillStyle='#121418';c.fillRect(0,0,417,85);
  for(let i=0;i<24;i++){
   const nv=isNvmeBay(i);c.save();c.translate((i+.5)*Da,0);
   c.fillStyle=nv?'#f4ba5a':'#b4c0c4';c.textAlign='center';
   c.font='bold 4.3px Arial';c.fillText(String(i).padStart(2,'0'),0,4.3);
   c.fillStyle='#383b40';c.fillRect(-7.4,7,14.8,76);
   c.fillStyle='#25282d';c.fillRect(-6.4,8,12.8,74);
   for(const d of xe){
    for(let j=0;j<4;j++){
     c.beginPath();c.roundRect(d*3-1.94,j?14+j*12.4:11,3.88,j?10:13,1.54);
     c.fillStyle=j?'#0c1014':'#181b20';c.fill();
    }
    c.fillStyle=d>0&&driveLoaded(i)?'#5ac098':'#424949';c.fillRect(2.8*d-1.65,78,3,1.4);
   }
   c.restore();
  }
 });
 Le(g,drives,0,46,367.7,417,85,'front');
 for(let i=0;i<24;i++){
  const x=(i-11.5)*Da,nv=isNvmeBay(i);
  C(g,black,x+7.8,42,367.95,1.6,76,1.4);
  C(g,nv?0xe9a02e:0x743640,x,17,368,11,10.9,2.45);
  if(nv)yt(g,trim,x,17,369.3,2,1,'z',10);
  else for(const dy of [-3,-1,1])C(g,0x8c454f,x,17+dy,369.3,10,.62,.69);
 }
 // Metal stamping and cooling apertures are printed once. Individual
 // rails, PSU couplers, I/O sockets, grilles and latches have real depth.
 const rear=hi(436,174,4,c=>{
  c.translate(218,176);c.scale(-1,-1);
  const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x-w/2,y-h/2,w,h)};
  const dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()};
  box(0,89,436,174,'#b8c2ca');box(0,164,436,3,'#85909c');
  box(0,47,436,3,'#788995');
  for(const x of Ia){
   box(x,109,38.5,104,'#a1adb4');box(x-4,111,21,85,'#23272d');
   for(let j=0;j<50;j++)box(x-4,70+1.65*j,20,.43,'#6c7479');
   for(const d of xe)for(const h of [69,153])dot(x-4+d*10,h,1.85,'#4f5960');
  }
  for(let i=0;i<21;i++){
   const x=-208.32+i*20.32;
   box(x,110,4.5,105,'#c8d0d4');
   for(let k=0;k<19;k++)box(x,61+k*5.36,2.9,3.6,'#4e5b65');
   box(x,49,10,2.8,'#798791');
  }
  for(const x of [-45,-4,17,197])for(const y of [89,108,127]){
   c.beginPath();c.roundRect(x-2.4,y-7,4.8,14,2.4);c.fillStyle='#44505a';c.fill();
  }
  for(const x of psuCentres){
   box(x,24,73,40,'#75828a');box(x,24,72,39,'#bfc9cd');
   dot(x+16.7,24,17,'#161b23');dot(x+16.7,24,8,'#abb5bc');
   for(let j=0;j<8;j++){
    c.save();c.translate(x+16.7,24);c.rotate(j*Math.PI/4);box(12,0,10,2,'#bdc5ca');c.restore();
   }
   dot(x-32,37,1.9,'#3baa78');
  }
  box(-8,34,73,13,'#7b8b9b');box(-27,34,18,9,'#173f8b');box(12,34,18,9,'#107586');
  box(45,15,30,14,'#252b30');box(49,15,9,12,'#3158a4');
 });
 C(g,steel,0,89,-363,436,174,2);
 Le(g,rear,0,89,-364.12,436,174,'rear');
 C(g,lid,0,171,-369,433,10,10);
 for(const x of Ia)C(g,steel,x+16,110,-366,3,103,4);
 for(const x of psuCentres){
  C(g,0x6b2834,x-27,8.4,-369,10,5.4,10);
  C(g,lid,x+16.7,9,-369,34,2.5,5);
  for(const d of xe)C(g,lid,x+16.7+d*16,18,-369,2,18,4);
 }
 return g;
}

// Every cable below starts and ends at a measured plug face. Only the
// facility bundles continue past the top of the open frame.
function populateRack(frame,ports,patch){
 const nodes=Xe(frame),wiring=Xe(frame),uplinks=Xe(frame),labels=[];
 nodes.name='Fixed compute nodes';wiring.name='Rack patching';uplinks.name='Facility links';
 const bodies=computeEnclosure(),pitch=4*Mh,stud=kt(0x89959e,.53,.43),
  black=kt(0x1c242e,.07,.56),jacket=0x2a313b,blue=0x2676c7,aqua=0x1ebbb4,
  ib=0x505b42,green=0xa0be39,orange=0xf08a28,feedColor=d=>d<0?0x2468aa:0xcf721e;
 const rows=[36,32,28,24,16,12,8,4];
 const sockets=new Map(patch.items.map(p=>[p.item.id,p.origin.toArray()]));
 // Rounded corners, straight lead-ins and one ring per long straight.
 function cord(parent,points,r,color){
  const path=jacketRings(ribbonPath(points,8),.28),curve=new Qa(path);
  curve.getPointAt=curve.getPoint;curve.getTangentAt=curve.getTangent;
  sl(parent,new Zr(curve,path.length-1,r,r>4?10:8,false),kt(color,.07,.56),0,0,0);
 }
 function boot(parent,point,w,h,len,color,r,dir=-1){
  const [x,y,z]=point;
  C(parent,black,x,y,z+dir*1.15,w+1.4,h+1.4,3.2);
  C(parent,black,x,y,z+dir*len*.33,w,h,len*.66);
  C(parent,color,x,y,z+dir*len*.58,w+.2,h+.2,3.6);
  yt(parent,black,x,y,z+dir*len*.8,r+1.55,len*.4,'z',10);
  yt(parent,color,x,y,z+dir*(len+4),r+.4,8.2,'z',10);
  return [x,y,z+dir*len];
 }
 const ends=new Map();
 for(const {item:{id,type,n}} of patch.items){
  const point=sockets.get(id),[x,y,z]=point;
  if(type==='ac')C(bodies,black,x,y,z+1.65,25,28.8,3.5);
  else if(type==='lc'){
   C(bodies,stud,x,y,z+10,13.8,9.4,22);
   C(bodies,black,x,y,z+.1,12.3,7,1.2);
  }else if(type==='ib')C(bodies,stud,x,y,z+1.71,15.7,26,4.5);
  const plug=type==='ac'?[22,25,49,feedColor(n<=2?-1:1),4.75]:
   type==='ib'?[11.5,22,38,green,3.8]:type==='lc'?[12.2,7.1,29,aqua,2.18]:[9.4,11.8,28,id==='ipmi1'?orange:blue,2.79];
  ends.set(id,boot(bodies,point,...plug));
 }
 Fo(bodies);
 const comb=Xe(wiring);
 // A common ladder supports the two vertical data bundles independently
 // from the AC returns. Short straps leave the jack field accessible.
 for(const d of xe){
  C(comb,Rs,d*236,96,-472,10,1640,9);
  for(let j=0;j<9;j++){
   const h=(j-4)*pitch+130;
   C(comb,Rs,d*249,h,-472,38,12,7);
   C(comb,Rs,d*216,h,-478,47,10,4);
   C(comb,black,d*216,h,-526,49,11,3);
   for(const k of xe)C(comb,black,d*216+k*23,h,-502,3,11,48);
   C(comb,stud,d*231,h,-528,9,7,3);
   if(d<0&&j!==4){
    // A second row of saddles carries the twin-OSFP bundles outboard.
    C(comb,Rs,-242.9,h,-555,1.8,10,104);
    C(comb,black,-220,h,-575,46,10,3);
    C(comb,black,-220,h,-606,46,10,3);
    C(comb,black,-198,h,-590,1.5,10,31);
    C(comb,stud,-201,h,-608,8,6,2);
   }
  }
 }
 // Each level of the IB comb has its own bearing surface. The live
 // node's return loop passes below the rear bar and above the front one.
 for(const z of [-203,315]){
  C(comb,Rs,-275,Yr+49,z,12,34,22);
  C(comb,Rs,-181,1090,z,198,4,22);
  C(comb,black,-84,1098,z,4,16,22);
  C(comb,Rs,-133,1101,z,4,20,22);
  C(comb,Rs,-157,1112,z,54,4,22);
  C(comb,black,-182,1119,z,4,14,22);
  yt(comb,stud,-275,1093,z,3,2,'y',8);
 }
 // Side clips carry the power returns from the front of the switches.
 for(const d of xe)for(const z of [-333,47]){
  for(const [x,y] of [[326,Tn+40*Mh],[349,Tn+41*Mh]]){
   C(comb,Rs,d*(x+223.5)/2,y-8,z,x-223.5,3,14);
   C(comb,black,d*(x+7),y,z,3,17,14);
   C(comb,black,d*x,y+7,z,15,3,14);
   C(comb,black,d*(x-7),y,z,3,17,14);
  }
 }
 // Three blanking plates below the bottom server close the cold-aisle face.
 for(let j=0;j<3;j++){
  const h=Tn+(j+.5)*Mh;
  C(comb,Rs,0,h,352,478,43,4);
  C(comb,yi,0,h+19,354,475,2,2);
  for(const d of xe)yt(comb,stud,d*232.55,h,355,4,3,'z',10);
 }
 Fo(comb);
 // Lower-node bundles turn around both outer PSU bays at U20, then
 // return to the regular spacing before entering the next cable comb.
 const bypass=(i,lane,z)=>{
  if(i<4)return [];
  const x=Math.sign(lane)*(218+6.5*(i%4));
  return [[lane,-40,z],[x,-9,z],[x,57,z],[lane,98,z]];
 };
 for(const [i,u] of rows.entries()){
  const dy=(u-20)*Mh,g=bodies.clone();
  const title='U'+String(u).padStart(2,'0')+'–'+String(u+3).padStart(2,'0');
  nodes.add(g);g.position.y=dy;g.name=title+' / AS-4125GS-TNRT';
  g.userData.u=u;
  function branch(name){
   const group=Xe(wiring);
   group.userData.u=u;group.name=title+' / '+name;
   return group;
  }
  const power=branch('AC'),data=branch('LAN + LC'),fabric=branch('IB'),management=branch('IPMI');
  fabric.userData.overhead=true;
  const tip=id=>{
   const [x,y,z]=ends.get(id);
   return [x,y+dy,z];
  };
  const plate=hi(58,11,6,c=>{
   c.fillStyle='#203340';c.fillRect(0,0,58,11);c.fillStyle='#52bec2';c.fillRect(0,0,3,11);
   c.fillStyle='#edf7f8';c.font='bold 6.3px monospace';c.fillText(title,6,7.8);
   c.font='bold 4.5px monospace';c.fillStyle='#a7d3dd';c.fillText('GPU',46,7.2);
  });
  for(const side of xe)Le(g,plate,side*169,side>0?170.8:171,side>0?368.2:-374.3,58,11,side>0?'front':'rear');
  for(const n of [1,2,3,4]){
   const d=n<3?-1:1,outer=n===1||n===4;
   const slot=(i<4?4+2*i:14+2*(i-4))+(outer?0:1);
   const [x,y,z]=tip('ac'+n),[a,b,c]=boot(power,ports['outlet'+(d<0?'A':'B')+slot],27,21,52,feedColor(d),4.75);
   const back=outer?-671:-703,h=y+(outer?19:-14);
   cord(power,[[x,y,z],[x,y,z-35],[x,y,-560],[x,h,back],[x+d*45,h,back],
    [a-d*35,h,back],[a,b,back],[a,b,c-24],[a,b,c]],4.75,jacket);
  }
  for(const kind of ['lan','lc'])for(const n of [1,2]){
   const fiber=kind==='lc',d=fiber?-1:1;
   const j=Math.floor(i/4)*4+3-i%4,port=(fiber?43-j*2:5+j*2)+n-1;
   const point=ports[kind+'Port'+port],col=fiber?aqua:blue,r=fiber?2.18:2.79;
   const [x,y,z]=tip(kind+n),[a,b,c]=boot(data,point,11.7,fiber?7.1:9.5,29,col,r);
   if(fiber)C(data,stud,a,b,point[2]+7,13.3,8.5,14);
   const lane=d*(204+i%4*8.5),back=-488-10*(2-n)-20*Math.floor(i/4);
   const h=dy+62+(n-1)*15,t=fiber?923+(i%4)*6.5:830+(i%4)*13;
   cord(data,[[x,y,z],[x,y,z-15],[x,h,back],[x+d*40,h,back],[lane-d*42,h,back],
    [lane,h,back],[lane,h+20,back],...bypass(i,lane,back),[lane,t-18,back],[lane,t,back],
    [a,t,back],[a,b,back],[a,b,c-11],[a,b,c]],r,col);
  }
  // The orange BMC runs occupy two layers between storage and IB.
  // Keep the U20 service lead on its own lane, inside both layers.
  {
   const port=27+2*i,lane=-203-9*(i%4),back=i<4?-540:-553;
   const [x,y,z]=tip('ipmi1'),[a,b,c]=boot(management,ports['ipmiPort'+port],11.7,9.5,29,orange,2.79);
   const h=dy+85,t=834+(i%4)*12;
   cord(management,[[x,y,z],[x,y,z-37],[x,h,back],[x-36,h,back],[lane+35,h,back],
    [lane,h,back],[lane,h+14,back],...bypass(i,lane,back),[lane,t-16,back],[lane,t,back],[a,t,back],
    [a,b-7,back],[a,b-6,c-27],[a,b,c-13],[a,b,c]],2.79,orange);
   management.userData.port=port;
  }
  // Two CX-7s terminate on each twin-port OSFP. The two legs share
  // one housing and run through the overhead guides in adjacent lanes.
  const ibSlot=9-2*Math.floor(i/2),[uX,uY,uZ]=ports['ibPort'+ibSlot];
  if(!(i%2)){
   C(fabric,stud,uX,uY,uZ+15,22.3,12.8,31);
   C(fabric,black,uX,uY,uZ+35,21,11,11);
   C(fabric,green,uX,uY+5.2,uZ+41,21,1.3,19);
  }
  const [x,y,z]=tip('ib'),a=uX+(i%2?-4.6:4.6),b=uY-1.25,c=uZ+47;
  yt(fabric,black,a,b,c-4,4.4,10,'z',12);
  const back=-585-13*Math.floor(i/4),roof=i<4?1096:1118;
  const lane=[-202,-221,-230,-239][i%4],top=-215-8.5*(i%4);
  cord(fabric,[[x,y,z],[x,y,z-34],[x,y,back],[x-40,y,back],[lane+36,y,back],
   [lane,y,back],[lane,y+32,back],...bypass(i,lane,back),[lane,854,back],[top,919,back],
   [top,roof-54,back],[top,roof,back],[top,roof,-520],
   [a,roof,-330],[a,roof,-176],[a,roof,412],[a,roof,545],
   [a,(roof+b)/2,572],[a,b,545],[a,b,462],[a,b,c]],3.8,ib);
  for(const group of [power,data,management,fabric])Fo(group);
 }
 // Wraparound tags identify the facility side even with callouts off.
 function tag(id,title,detail,color,point,vertical=false){
  labels.push({id,title,detail,color,point});
  const g=Xe(uplinks,...point);
  if(vertical)g.rotation.z=Math.PI/2;
  const decal=hi(76,19,5,c=>{
   c.fillStyle=color;c.fillRect(0,0,76,19);c.fillStyle='#f4f7f7';c.fillRect(4,1,70,17);
   c.fillStyle='#1d2c37';c.textAlign='center';c.textBaseline='middle';c.font='bold 9px sans-serif';
   c.fillText(title,39,9.8,67);
  });
  C(g,black,0,0,0,77,20,18);
  for(const d of xe)Le(g,decal,0,0,d*9.45,76,19,d<0?'rear':'front');
 }
 for(const d of xe){
  const a=d*272,x=d*388,z=-519,feed=d<0?'A':'B';
  yt(uplinks,black,a,Yr+33.7,z,14.2,3.5,'y',16);
  yt(uplinks,feedColor(d),a,Yr+36.8,z,10.8,3,'y',16);
  cord(uplinks,[[a,1019,z],[a,1084,z],[a,1145,z],[x,1145,z],[d*509,1145,z]],8.46,jacket);
  tag('power-'+feed.toLowerCase(),'PDU '+feed+' 供电',feed+' 路进线 → 机柜配电',d<0?'#2667a2':'#b5611b',[x,1145,z]);
 }
 labels.push({id:'ipmi',title:'IPMI 管理网',detail:'U40 · 25–41 奇数口 · 9 个节点',color:'#d97716',point:[-212,560,-540]});
 for(const [id,title,detail,color,tone] of [
  ['lan','业务网络 · 4 路聚合','U40 · 49/51/53/55 · LACP','#2368bc',blue],
  ['lc','存储网络 · 4 路聚合','U41 · 49/51/53/55 · LACP','#128985',aqua],
  ['ib','节点互联 · 4 路并行','U42 · 25/27/29/31 → IB 核心','#71851b',green],
 ]){
  const front=id==='ib',d=front?1:-1;
  const a=front?135:id==='lan'?108:-108,b=front?1190:1180,c=front?496:id==='lan'?-668:-609;
  const group=Xe(uplinks);
  group.name='U'+(front?42:id==='lan'?40:41)+(front?' / IB':' / LACP');
  for(let i=0;i<4;i++){
   const port=(front?25:49)+2*i,[x,y,z]=ports[id+'Uplink'+port];
   const u=a+(i-1.5)*12*d;
   C(group,stud,x,y,z+d*13,front?22.2:18,front?13:9,27);
   C(group,black,x,y,z+d*29,front?21:16,front?12:8.7,7);
   yt(group,tone,x,y,z+d*38,5,12,'z',12);
   // Fan out over the rise so all four runs preserve their port order.
   cord(group,[[x,y,z+d*44],[x,y,z+d*67],[x,y,c],[x,y+54,c],
    [u,b-85,c],[u,b-40,c],[u,1298,c]],4.4,tone);
  }
  Fo(group);
  tag(id,title,detail,color,[a,b,c],true);
 }
 Fo(uplinks);
 return {nodes,wiring,uplinks,labels};
}
