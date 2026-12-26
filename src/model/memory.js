// H13DSG-O-CPU, MNL-2614 fig. 1-5. A single slot for each of the 12 channels.
const slotNames='FEDCBAGHIJKL'.split('').map(letter=>letter+'1');
const dimmName=i=>'P'+(i<=12?1:2)+'-DIMM'+slotNames[(i-1)%12];
// Micron DDR5 RDIMM Core, fig. 3, Rev. G. Samsung M321R4GA3BB6-CQK front,
// Renesas DDR5 Server DIMM chipset placement on the opposite face.
const rdimmKey=-3.875;
// TE 2355626 sheets 1, 2, 4 and 5. Local Y=0 is the system board.
// 8 and 14.6 dimension the lower edges of the two 3 mm side notches.
const rdimmMark=6,rdimmWall=1.35,rdimmSeat=1.85,rdimmPivot=68.48,rdimmHinge=9.3;
const rdimmPins=Array.from({length:144},(_,i)=>rdimmKey+(i<75?4.30+(74-i)*.85:-1.65-(i-75)*.85));
// Each bank uses a single indexed mesh. One strip per land or stamped beam.
// At full depth the tangent face of each beam sits on the plated land.
function rdimmMetal(socket){
 const positions=[],indices=[];
 for(const d of xe)for(const z of rdimmPins){
  const rise=.5*Math.min(1,Math.max(0,(Math.abs(z)-(z>0?20.825:34.425))/10.2));
  const low=rise+.25;
  const path=socket?[[1.08,0,.17],[.836,.81,.17],[.681,1.16,.165],[.635,1.38,.155],
    [.635,1.74,.155],[.738,2.24,.16],[.96,2.79,.17],[1.08,3.25,.17]]:
    [[.62,low,.215],[.635,low+.02,.215],[.635,low+.20,.215],[.635,low+.26,.30],
     [.635,2.58,.30],[.62,2.60,.30]];
  for(let k=0;k<path.length;k++){
   const [x,y,r]=path[k],u=positions.length/3;
   positions.push(d*x,y,z-r,d*x,y,z+r);
   if(k===0)continue;
   if(socket===(d<0))indices.push(u-2,u,u+1,u-2,u+1,u-1);
   else indices.push(u-2,u+1,u,u-2,u-1,u+1);
  }
 }
 const mesh=new Ye();
 mesh.setAttribute('position',new Fe(new Float32Array(positions),3));
 mesh.setIndex(indices);mesh.computeVertexNormals();return mesh;
}
// Prismatic cross sections for the fork, pivot bore and lock. The same
// profiles are rotated through 180 degrees around Y at the opposite end.
function rdimmProfile(g,mat,x,width,points,bore=false){
 const profile=new Zs();
 points.forEach(([z,y],i)=>i?profile.lineTo(z,y):profile.moveTo(z,y));profile.closePath();
 if(bore){const h=new Gs();h.absarc(0,0,.88,0,2*Math.PI,true);profile.holes.push(h)}
 const geom=new vs(profile,{depth:width,curveSegments:7,bevelEnabled:false});
 geom.translate(0,0,-width/2);geom.rotateY(-Math.PI/2);
 return sl(g,geom,mat,x,0,0);
}
function rdimmSocket(g){
 const resin=kt(0x1c528e,.10,.48),face=kt(0x326ca7,.10,.48);
 C(g,kt(0x112f51,.1,.48),0,rdimmSeat/2,0,5.92,rdimmSeat,140.60);
 const contacts=kt(0xd5ac60,.56,.34);contacts.side=2;
 sl(g,rdimmMetal(true),contacts,0,rdimmSeat,0);
 const key=new Zs();key.moveTo(-.69,0);key.lineTo(.69,0);key.lineTo(.69,2.96);
 key.absarc(0,2.96,.69,0,Math.PI,false);key.closePath();
 const keyBody=new vs(key,{depth:2.16,curveSegments:7,bevelEnabled:false});
 sl(g,keyBody,face,1.08,rdimmSeat,rdimmKey).rotation.y=-Math.PI/2;
 for(const side of xe){
  const rail=new Zs();
  rail.moveTo(1.08,rdimmSeat);rail.lineTo(2.96,rdimmSeat);
  rail.lineTo(2.96,5.19);rail.lineTo(2.73,5.42);rail.lineTo(1.35,5.42);
  rail.lineTo(1.08,5.16);rail.closePath();
  const body=new vs(rail,{depth:128.50,bevelEnabled:false});
  sl(g,body,resin,0,0,-64.25*side).rotation.y=side>0?0:Math.PI;
  for(const z of [-61,-38,-10,2,38,61])C(g,face,side*2.995,3.43,z,.07,2.82,1.76);
  const end=Xe(g,0,rdimmHinge,side*rdimmPivot);
  end.rotation.y=side===1?0:Math.PI;
  const fork=[[-4.23,-7.45],[1.82,-7.45],[1.82,4.72],[1.45,5.09],
    [-3.70,5.09],[-4.23,4.48]];
  for(const d of xe){
   rdimmProfile(end,resin,d*2.16,1.60,fork,true);
   // The thin inside cheeks guide the board. The pivot turns in the
   // unobstructed centre of the fork behind the 133.75 mm card opening.
   C(end,face,d*1.0425,-1.49,-2.9175,.635,11.92,2.625);
  }
  yt(end,Ce,0,0,0,.831,6.02,'x',16);
 }
}
function rdimmLatch(g){
 rdimmProfile(g,Gr,0,2.54,[[-1.33,-.66],[-.92,-1.28],[.87,-1.28],[1.27,-.75],
   [1.27,5.03],[1.82,5.75],[1.82,6.17],[-1.33,6.17]],true);
 // This closed tooth bears on the lower shoulder of the UPPER notch.
 // A raised, ribbed thumb pad protrudes on the outside of the pivot.
 rdimmProfile(g,Gr,0,5.69,[[-1.49,6.17],[2.25,6.17],[2.47,6.39],[2.47,10.79],
   [2.28,10.98],[1.88,10.98],[1.88,10.7],[1.46,10.7],[1.46,10.49],
   [1.04,10.49],[1.04,10.28],[.62,10.28],[.62,10.07],[-1.49,10.07],
   [-1.49,9.34],[-2.92,9.34],[-3.22,9.04],[-3.22,7.65],
   [-2.92,7.35],[-1.49,7.35]]);
}
// The plated surfaces start above a 0.20 x 0.20 lead-in. The two ramps
// are asymmetric about the key and follow the ends of their contact banks.
function rdimmBevel(g,bottom){
 const pos=[],tri=(a,b,c)=>pos.push(...a,...b,...c);
 function quad(a,b,c,d){tri(a,b,c);tri(a,c,d)}
 for(const side of xe){
  const stations=side<0?[[-66.525,.5],[-44.625,.5],[-34.425,0],[rdimmKey-.75,0]]:
    [[rdimmKey+.75,0],[20.825,0],[31.025,.5],[66.525,.5]];
  const sections=stations.map(([z,h],j)=>{
    const y=bottom+h,u=z+(j===0?.2:j===3?-.2:0);
    return [[-.62,y+.2,z],[-.42,y,u],[.42,y,u],[.62,y+.2,z]];
  });
  for(let k=1;k<sections.length;k++){
   const a=sections[k-1],b=sections[k];
   for(let j=0;j<3;j++)quad(a[j],a[j+1],b[j+1],b[j]);
  }
  quad(...sections[0].slice().reverse());quad(...sections[3]);
 }
 const geom=new Ye();geom.setAttribute('position',new Fe(new Float32Array(pos),3));
 geom.computeVertexNormals();sl(g,geom,kt(0xaa905a,.21,.58),0,0,0);
}
function ramModule(g){
 const top=15.9,bottom=top-31.25,edge=66.675,key=rdimmKey;
 const board=new Zs();
 board.moveTo(-edge+1,top);board.lineTo(edge-1,top);
 board.quadraticCurveTo(edge,top,edge,top-1);
 const notch=(d,y,dir)=>{
  board.lineTo(d*edge,y-dir*1.5);board.lineTo(d*(edge-1.45),y-dir*1.5);
  board.quadraticCurveTo(d*(edge-2.10),y-dir*1.5,d*(edge-2.10),y-dir*.85);
  board.lineTo(d*(edge-2.10),y+dir*.85);
  board.quadraticCurveTo(d*(edge-2.10),y+dir*1.5,d*(edge-1.45),y+dir*1.5);
  board.lineTo(d*edge,y+dir*1.5);
 };
 notch(1,bottom+16.1,-1);notch(1,bottom+9.5,-1);
 board.lineTo(edge,bottom+.85);board.lineTo(edge-.15,bottom+.70);
 board.lineTo(31.025,bottom+.70);board.lineTo(20.825,bottom+.20);
 board.lineTo(key+.75,bottom+.20);board.lineTo(key+.75,bottom+3.1);
 board.absarc(key,bottom+3.1,.75,0,Math.PI,false);board.lineTo(key-.75,bottom+.20);
 board.lineTo(-34.425,bottom+.20);board.lineTo(-44.625,bottom+.70);
 board.lineTo(-edge+.15,bottom+.70);board.lineTo(-edge,bottom+.85);
 rdimmBevel(g,bottom);
 notch(-1,bottom+9.5,1);notch(-1,bottom+16.1,1);
 board.lineTo(-edge,top-1);board.quadraticCurveTo(-edge,top,-edge+1,top);board.closePath();
 for(const d of xe){
  const h=new Gs();h.absarc(d*64.925,bottom+3.50,.75,0,2*Math.PI,true);board.holes.push(h);
 }
 const pcb=hi(134,64,12,c=>{
  for(const d of xe){
   c.save();c.translate(67,d===1?16:48);c.scale(-d,1);
   c.fillStyle=d===1?'#215b40':'#1c573e';c.fillRect(-67,-16,134,32);
   const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
   const via=(x,y)=>{dot(x,y,.235,'#61916a');dot(x+.02,y+.02,.155,'#183e30')};
   const trace=(x,y,X,Y)=>{c.strokeStyle='#397757';c.lineWidth=.105;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-.65);c.lineTo(X,Y+.6);c.lineTo(X,Y);c.stroke()};
   for(const sign of xe){
    dot(sign*65.27,sign>0?-3.6:4,.95,'#143928');dot(sign*65.27,sign>0?-3.6:4,.45,'#dbac61');
    for(let j=0;j<5;j++){
     const x=sign*(12.25+j*11.25);
     for(let k=0;k<9;k++){
      const z=x+(k-4)*1.06;
      via(z,-13.8+(k%3)*.13);via(z,-12.6);
      if(k%3!==1){via(z,-9.35);via(z+.55,-6.5)}
      if(j===0||j===4)trace(z,-6.2,z-sign*1.3,-9.5);
     }
     for(let k=0;k<6;k++){
      const z=x+(k-2.5)*1.5;
      via(z,8.6);trace(z,11.65,z+.36,9.6);
      if(k===2)continue;
      c.fillStyle='#113729';c.fillRect(z-.35,9.5,.7,1.45);
      c.fillStyle='#bfc5aa';c.fillRect(z-.25,9.56,.5,1.25);
      c.fillStyle=k%3===0?'#b29864':'#29322d';c.fillRect(z-.26,9.87,.52,.63);
     }
     for(let k=0;k<7;k++){
      const z=x+sign*5.52,y=-2.2+k*1.47;
      c.fillStyle='#b8bbaa';c.fillRect(z-.52,y-.29,1.04,.58);
      c.fillStyle='#b19a71';c.fillRect(z-.28,y-.3,.56,.6);
     }
    }
    for(let k=0;k<14;k++){via(sign*8.83,-14.4+k*.74);via(sign*5.57,-2.7+k*.86)}
    if(d===-1)for(let j=0;j<5;j++)for(let k=0;k<13;k++)via(sign*(.6+j*.86),-2.65+k*.9);
   }
   c.fillStyle='#153e2a';c.fillRect(-67,12.6,134,3.4);
   c.fillStyle='#9b8051';c.fillRect(-67,15.18,134,.82);
   c.fillStyle='#856e42';c.fillRect(-67,12.56,134,.18);
   c.fillStyle='#cca862';c.font='bold .95px monospace';
   c.save();c.scale(-d,1);c.fillText('SAMSUNG    M321R4GA3BB6',11,-10.9);c.restore();
   c.restore();
  }
 });
 pcb.metalness=.14;pcb.roughness=.57;
 const geom=new vs(board,{depth:1.24,bevelEnabled:false,curveSegments:5});
 const {position,normal,uv}=geom.attributes;
 for(let i=0;i<position.count;i++){
  const d=normal.getZ(i)<0?1:-1;
  uv.setXY(i,(67-d*position.getX(i))/134,1-((d===1?16:48)-position.getY(i))/64);
 }
 sl(g,geom,pcb,.620,0,0).rotation.y=-Math.PI/2;
 const pad=kt(0xf0bd58,.49,.33);pad.emissive.setHex(0x462b05);
 sl(g,rdimmMetal(false),pad,0,bottom,0);
 const chipInk=hi(9,11,24,c=>{
  c.fillStyle='#242529';c.fillRect(0,0,9,11);
  c.fillStyle='#696b6c';c.beginPath();c.arc(.64,.67,.29,0,Math.PI*2);c.fill();
  c.translate(6.9,1.1);c.rotate(Math.PI/2);c.font='bold .89px monospace';
  ['SAMSUNG','K4RAH086VB','BCQK'].forEach((s,i)=>c.fillText(s,0,1.18*i));
  for(let i=0;i<10;i++)for(let j=0;j<10;j++)if(((i*17+j*31)^i*j)&4)c.fillRect(6+i*.17,1+j*.17,.165,.165);
 });
 chipInk.metalness=.08;chipInk.roughness=.82;
 const body=kt(0x232428,.08,.82),tin=kt(0xb5b8ac,.45,.44),cap=kt(0xa08560,.22,.53);
 for(const d of xe){
  const face=d===1?'right':'left';
  for(const sign of xe)for(let i=0;i<5;i++){
   const z=sign*(12.25+11.25*i);
   C(g,body,d*1.22,-2.67,z,1.20,11.52,9.6,.13);
   Le(g,chipInk,d*1.831,-2.67,z,9.28,11.2,face);
  }
 }
 C(g,body,1.24,-3.45,0,1.24,13.5,8.95,.13);
 Nn(g,'5RCD0148','#959990',1.875,-2.1,0,6,.95,'right');
 for(const d of xe){
  for(let i=0;i<6;i++){
   const z=d*6.85,y=4.95+1.82*i;
   for(const e of xe)C(g,tin,1.03,y,z+e*.87,.82,1.02,.36);C(g,cap,1.06,y,z,.76,1.00,1.38);
  }
  for(let i=0;i<4;i++){
   const z=d*3.24,y=5.65+2.37*i;
   for(const e of xe)C(g,tin,1.15,y,z+e*.90,1.06,1.43,.35);C(g,cap,1.19,y,z,.98,1.40,1.45);
  }
  for(const y of [6.7,11.5])C(g,kt(0x828277,.22,.55),-1.52,y,d*5.75,1.80,4.32,4.03,.17);
  C(g,body,-.97,5.13,d*59,.7,2.5,2.5);
 }
 C(g,body,-1.20,9.1,0,1.16,5.2,5.2,.1);C(g,body,-1.015,13.71,0,.79,2.4,3.44);
 Nn(g,'PMIC','#959990',-1.79,9.1,0,3,.82,'left');
 const sticker=hi(53,10,20,c=>{
  c.fillStyle='#f1f1ec';c.beginPath();c.roundRect(0,0,53,10,.62);c.fill();
  c.fillStyle='#235399';c.font='bold 1.48px Arial';c.fillText('SAMSUNG',1.1,2.08);
  c.fillStyle='#14181d';c.font='bold 1.28px monospace';c.fillText('DDR5 ECC RDIMM',11,2);
  c.fillText('32GB 2Rx8 PC5-4800B-RE0-1010-XT',1.12,4.18);
  c.font='bold 1.52px monospace';c.fillText('M321R4GA3BB6-CQK',1.12,6.28);c.font='1.19px monospace';c.fillText('1.1V   288 PIN',18,6.28);
  c.font='bold 4.5px Arial';c.fillText('CE',31.2,4.76);c.font='bold 2.05px Arial';c.fillText('UK',38.2,3.06);c.fillText('CA',38.2,4.98);
  for(let i=0;i<210;i++)if(((i*73)^(i*i*3))&16)c.fillRect(1.17+.175*i,7,.175,2.55);
  for(let i=0;i<30;i++)for(let j=0;j<30;j++)if(!i||j===29||((17*i^j*71^i*j*3)&8))c.fillRect(43.26+i*.276,.87+j*.276,.28,.28);
 });
 sticker.alphaTest=.45;sticker.metalness=.03;sticker.roughness=.78;
 Le(g,sticker,1.843,-2.63,32.65,53,10,'right');
}
function dimms(main,parts){
 const template=new Oe();ramModule(template);Fo(template);
 const socket=new Oe(),latch=new Oe();
 rdimmSocket(socket);rdimmLatch(latch);
 for(let index=1;index<=24;index++){
  const j=(index-1)%12,center=index<=12?104:-104;
  const x=center+(j<6?-92+7.6*j:54+7.6*(j-6)),z=-4,id='dimm-'+index;
  const name=slotNames[j],housing=socket.clone();housing.position.set(x,mainY,z);
  housing.userData.terminal=id+'/slot';main.add(housing);
  for(const d of xe){
   const key=id+(d<0?'/rear':'/front');
   const tab=joint(main,key,x,mainY+rdimmHinge,z+d*rdimmPivot,(g,t)=>g.rotation.x=d*.48*t,[0,10.1,0]);
   const arm=latch.clone();arm.rotation.y=d===1?0:Math.PI;tab.add(arm);
   Nn(tab,'P'+(index<=12?1:2)+'-'+name,'#173c58',0,10.085,-d*.42,5.24,1.92,'top').rotation.z=d<0?Math.PI:0;
  }
  const stick=template.clone();stick.position.set(x,mainY+rdimmSeat+15.35,z);parts.set(id,stick);
  Nn(stick,name,'#ffffef',0,15.91,-42,4.75,1.20,'top','#174b3a').rotation.z=Math.PI/2;
  target(stick,id+'/edge',0,15.91,0);target(stick,id+'/key',0,-13.35,rdimmKey);
  target(main,id+'/slot',x-Math.sign(x)*rdimmWall,mainY+5.42,z+rdimmKey+rdimmMark);
 }
}
function memoryOps(i){
 const id='dimm-'+i,near=id+'/front',far=id+'/rear',name=dimmName(i);
 return define(id,[
  actionOp('核对 '+name,'机头朝向自己。找到 '+name+'，确认两端卡扣对应同一根内存。先核对防静电腕带，再握 PCB 上沿。',id+'/edge'),
  actionOp('打开机尾侧卡扣','向机尾外翻这一端白色释放扣。另一端仍锁住时，禁止扭动内存。',far,{[far]:1}),
  actionOp('打开机头侧卡扣','拉开另一端卡扣，确认两端同时解除。实际操作可双手同时打开。',near,{[near]:1}),
  actionOp('垂直取出内存','握住两端板边，垂直提离 '+name+'。不接触金手指，移至防静电垫。',id+'/edge',{},1)
 ],[
  actionOp('核对偏心缺口','找到两端白扣已打开的 '+name+'。将金手指间的偏心缺口对准槽内凸键，两端侧槽对准导向柱。',id+'/key',presentToSlot(id)),
  actionOp('对齐并均匀压入','对准 '+name+' 后，同时垂直按压内存两端，直到卡入槽内。若一端卡住，停下并重新对齐。',id+'/slot',pressToStop(id),-1),
  actionOp('锁定机尾侧卡扣','将机尾侧释放扣压回锁定位，确认扣住侧槽。',far,{[far]:0}),
  actionOp('锁定机头侧卡扣','压回另一端锁扣，确认两端高度一致，金手指均匀入槽。',near,{[near]:0})
 ]);
}
