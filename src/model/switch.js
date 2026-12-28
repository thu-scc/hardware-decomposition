// The two Aristas face the rear. U42 is an MQM9700-NS2R with C2P
// airflow. Rotate the complete unit, rails, cages and power bay together.
// https://networking-docs.nvidia.com/qm97x0hw
function switchStack(parent,dense=false){
 const rack=Xe(parent),ports={},dies=new Map(),pitch=44.45;
 rack.name='U40–42 • Network switches';
 const zinc=kt(0xb9c1c4,.58,.39),nickel=kt(0x878e94,.58,.39),bright=kt(0xdee2e1,.58,.39);
 const paint=kt(0x333943,.26,.54),inner=kt(0x242a32,.26,.54),voidMat=kt(0x090c11,.26,.54);
 const brass=kt(0xcd9c4b,.58,.39),handle=kt(0x367496,.26,.54),amber=kt(0xd5a63b,.26,.54);
 const faceH=43.6,width=438;
 // Triangulate the rear-facing cap only. The same outlines drive sight lines,
 // ray picking and the socket liners, with no invisible sheet over a port.
 function panel(g,z,mat,holes){
  const shape=new Zs();
  shape.moveTo(-219,-21.8);shape.lineTo(-219,21.8);
  shape.lineTo(219,21.8);shape.lineTo(219,-21.8);shape.closePath();
  for(const [x,y,poly,s] of holes){
   const loop=new Gs(),path=s>0?poly:poly.slice().reverse();
   for(let i=0;i<path.length;i++){
    const a=x+path[i][0],b=y+s*path[i][1];
    if(i)loop.lineTo(a,b);else loop.moveTo(a,b);
   }
   loop.closePath();shape.holes.push(loop);
  }
  const source=new vs(shape,{depth:.25,bevelEnabled:false});
  const count=source.groups[0].count/2,xyz=source.attributes.position.array.slice(0,count*3);
  const geom=new Ye(),uv=new Float32Array(count*2);
  for(let i=0;i<count;i++){
   uv[2*i]=.5-xyz[3*i]/width;uv[2*i+1]=.5+xyz[3*i+1]/faceH;
  }
  geom.setAttribute('position',new Fe(xyz,3));geom.setAttribute('uv',new Fe(uv,2));
  geom.computeVertexNormals();source.dispose();sl(g,geom,mat,0,0,z);
 }
 const rect=(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
 const rj=[[-6.1,-4.48],[6.1,-4.48],[6.1,4.15],[3.65,4.15],[3.65,5.16],[2.65,5.16],[2.65,6.48],[-2.65,6.48],[-2.65,5.16],[-3.65,5.16],[-3.65,4.15],[-6.1,4.15]];
 const sfp=rect(13.75,9.35),qsfp=rect(18.4,9.7),osfp=rect(22.9,13.8);
 // Inward-facing, reusable sheet metal throat. Each aperture is physically
 // open, including the keyed step in the jacks and both LC ferrule centres.
 function sleeve(g,poly,d,mat,x,y,z,sign=1){
  const key=poly.join('/')+'@'+d;
  let geo=dies.get(key);
  if(!geo){
   const a=[];
   for(let j=0;j<poly.length;j++){
    const p=poly[j],q=poly[(j+1)%poly.length];
    a.push(...p,0,...p,d,...q,d,...p,0,...q,d,...q,0);
   }
   geo=new Ye();geo.setAttribute('position',new Fe(new Float32Array(a),3));geo.computeVertexNormals();
   dies.set(key,geo);
  }
  sl(g,geo,mat,x,y,z).scale.y=sign;
 }
 function hardware(g,x,y,z,d){
  yt(g,nickel,x,y,z+d*.43,4.5,.83,'z',12);
  yt(g,bright,x,y,z+d*1.74,3.45,1.9,'z',12);
  for(const a of [-.27,1.3])C(g,paint,x,y,z+d*2.72,4.1,.86,.12).rotation.z=a;
 }
 function mount(g,nv,end){
  const lid=nv?paint:zinc,depth=end+3.2;
  // Folded side walls, an unobstructed socket bay and a closed service bay.
  for(const d of xe){
   C(g,lid,0,d*21.32,end-depth/2,438,.96,depth);
   C(g,lid,d*218.4,0,end-depth/2,1.2,41.68,depth);
   C(g,nickel,d*221.3,0,450,4.6,26,640);
   C(g,nickel,d*221,0,270.5,4,34,541);
   for(const dy of [-11.55,11.55])C(g,zinc,d*223.6,dy,450,.4,1.55,640);
   for(const face of [-1,1]){
    const z=face<0?0:770;
    C(g,nickel,d*227.81,0,z+face*1.04,20.72,41.85,2.08);
    for(const k of xe)C(g,nickel,d*240.04,k*14.98,z+face*1.04,3.74,11.89,2.08);
    C(g,zinc,d*221,0,z-face*28,4.6,38,56);
    for(const y of [-15.875,15.875])hardware(g,d*232.55,y,z+face*2.08,face);
   }
   for(const z of [10,end*.37,end*.69,end-12])yt(g,nv?nickel:bright,d*205.8,21.8,z,2.1,.15,'y',8);
  }
  C(g,inner,0,0,(end-15+68)/2,435.6,41.68,end-15-68);
  for(const d of xe)C(g,inner,d*217.4,0,34,.4,41.7,72);
 }
 // A common fan/PSU atlas is used by both 7050s. The grilles and legends
 // are screen printed here, the fan carriers, latches and sockets are solid.
 const serviceSkins=[];
 function service(g,nv,end,u){
  const count=nv?7:4,step=nv?44.8:55.25,ps=nv?184.8:173.2;
  const tint=nv?amber:handle;
  const mat=serviceSkins[+nv]??=hi(436,42,4,c=>{
   c.translate(218,21);
   function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(x-w/2,y-h/2,w,h)}
   function dot(x,y,r,k){c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
   function mark(t,x,y,h,col){c.fillStyle=col;c.textAlign='center';c.font='bold '+h+'px sans-serif';c.fillText(t,x,y)}
   box(0,0,436,42,'#242a32');
   for(let j=0;j<count;j++){
    const x=(j-(count-1)/2)*step;
    box(x,0,step-1.4,40,nv?'#454950':'#979fa3');dot(x,-1,18.4,'#141a20');
    for(let k=0;k<7;k++){
     c.save();c.translate(x,-1);c.rotate(k*.8976);
     c.fillStyle='#333941';c.beginPath();c.moveTo(-2,0);c.quadraticCurveTo(-7,-6,-3,-17);
     c.lineTo(3,-16);c.quadraticCurveTo(-2,-6,2,0);c.fill();c.restore();
    }
    dot(x,-1,6,'#11171e');
    for(let k=-5;k<=5;k++)box(x,-1+k*3.15,Math.sqrt(343-k*k*9.93)*2,1.11,nv?'#55595f':'#a7b1b7');
    for(const d of xe)box(x+d*10,-1,1.12,31,nv?'#55595f':'#a7b1b7');
    box(x+step/2-4,14,6,7,'#242830');mark(j+1,x+step/2-4,15.3,3.7,'#e7f0f4');
    dot(x-step/2+4,15,1.24,'#56996e');
   }
   for(const d of xe){
    const x=d*ps;
    box(x,0,nv?54:79,40,nv?'#55585b':'#bac1c4');
    for(let j=0;j<10;j++)for(let k=0;k<(nv?14:20);k++)
     dot(x+(k-(nv?6.5:9.5))*3.67+(j%2)*1.63,-16.4+j*3.65,1.52,'#1c242a');
    box(x,14,23,5.5,'#262b32');mark('PSU '+(d<0?'1':'2'),x,15.4,3.5,'#e0e5e8');
    c.clearRect(x-11.42,-10.79,22.84,18.18);
    dot(x-d*17,14,1.75,nv?'#df362d':'#568fba');
   }
   if(!nv){
    for(const d of xe){
     const x=d*121.5;
     box(x,0,19.8,40,'#b4bcc3');
     box(x,-7,14.4,11.4,'#141c25');box(x,-12.8,5.9,3.5,'#141c25');
     for(let k=0;k<8;k++)box(x-3.5+k,-2.9,.53,1.61,'#d4b26c');
     mark(d<0?'CONSOLE':'MGMT',x,3.5,3.16,'#17283c');
     box(x,11,13.3,5.6,'#151e27');box(x,12,11.7,1.4,'#46769b');
    }
   }
  });
  mat.alphaTest=.5;
  Le(g,mat,0,0,end+.1,436,42,'front');
  for(let i=0;i<count;i++){
   const x=(i-(count-1)/2)*step;
   for(const d of xe)C(g,tint,x+d*16,0,end+4,2.6,6.8,8);
   C(g,tint,x,0,end+8.7,34.6,7.1,1.8);
   C(g,nv?paint:nickel,x,0,end+9.72,22,2.4,.39);
  }
  for(const d of xe){
   const x=d*ps;
   // The QM9700 uses keyed C16 inlets, the 7050s use C14.
   const inlet=Xe(g,x,1.7,end),bezel=pduProfile(29.4,22.4,0,1.73);
   inlet.rotation.z=Math.PI;
   bezel.holes.push(pduProfile(22.85,18.2,4.62,.54,true));
   pduPart(inlet,bezel,paint,-13.5,3.4,.13);
   C(inlet,voidMat,0,0,-13.99,28,20,.96);
   if(nv)C(inlet,paint,0,7.48,-5.21,4.12,3.37,16.21,.21);
   for(const k of [-1,0,1])C(inlet,bright,k*7,k?2.9:-3.1,k?-7.42:-6.55,1.85,4.4,k?12.4:14.1,.14);
   const point=g.localToWorld(new I(x,1.7,end+2));
   const feed=point.x<0?'A':'B';
   ports['switch'+u+feed]={point:point.toArray(),direction:nv?-1:1,psu:d<0?1:2};
   for(const k of xe)C(g,tint,x+d*20,k*11,end+5.5,2.2,2.3,11);
   C(g,tint,x+d*20,0,end+11.1,2.2,24,2.25);
  }
 }
 // SFP-25G-SR, matching the server's 6.25 mm duplex LC pitch and ferrule
 // offset. The bail stays parked above the two fully open keyed bores.
 function optics(g,x,y){
  const p=Xe(g,x,y,-18);
  // The LC face stands 14 mm proud of the U41 panel. Continue the
  // module to its edge connector at the back of the 45 mm cage.
  C(p,nickel,0,0,31.4,13.48,8.45,43.2);
  C(p,handle,0,0,55.43,9.54,1,4.86);
  C(p,paint,0,0,58.5,13.45,8.4,1);
  for(const d of xe){
   C(p,inner,0,d*2.67,55.78,13.45,3.72,4.44);
   C(p,inner,d*5.8,0,55.78,1.85,1.62,4.44);
   const leaf=[[53.89,.81],[55.42,.532],[56.1,.532],[58,.69],[58,.8],[56.1,.65],[55.42,.65],[53.89,.92]];
   for(let k=0;k<10;k++){
    const u=(k-4.5)*.8;
    C(p,brass,u,d*.516,55.27,.51,.032,3.62);
    netSheet(p,brass,u,0,0,leaf.map(([z,h])=>[z,h*d]),[],[],.32,'x');
   }
  }
  C(p,bright,0,-3.85,4.95,13.47,.75,9.9);
  C(p,zinc,0,.25,4.95,.72,7.64,9.9);
  for(const d of xe){
   const u=d*3.125;
   C(p,zinc,d*6.39,.24,4.95,.72,8,9.9);
   for(const s of xe){
    C(p,bright,u+s*1.97,3.55,4.95,1.5,1.31,9.9);
    C(p,inner,u+s*2.535,-.37,5.6,.21,6.1,8.43);
   }
   C(p,voidMat,u,-.47,9.59,5.52,6.21,.4);
   const ring=Array.from({length:12},(_,i)=>[1.37*Math.cos(i*Math.PI/6),1.37*Math.sin(i*Math.PI/6)]);
   netSheet(p,zinc,u,-.51,8.25,ring,[],[[0,0,.71]],1.73);
   yt(p,voidMat,u,-.51,9.25,.69,.27,'z',12);
   C(p,nickel,d*6.86,1.1,2.53,.38,7.55,1.1).rotation.x=-.29;
   for(const s of xe)C(p,nickel,u+s*2.47,-.4,.66,.27,5.82,1.46);
   C(p,inner,u,-3.42,5.48,4.87,.12,8.24);
   C(p,bright,u,-3.57,.09,4.86,.41,.23);
   yt(p,bright,d*6.86,-2.18,3.51,.66,.64,'x',10);
   for(let k=0;k<4;k++)C(p,bright,d*(.91+k*1.55),4.23,12.15,1.09,.43,3.26);
  }
  C(p,handle,0,4.72,1.15,14,.84,2.32);
  C(p,bright,0,4.73,-.07,12.9,.56,.21);
  for(const d of xe){
   const x=d*3.125;
   netSheet(p,bright,x,5.16,1.12,[[-.87,.57*d],[.87,.57*d],[0,-.59*d]],[],[],.065,'y');
  }
 }
 // The finned plug's paddle is 2.6 mm below the cage centre. Its guard
 // lips pass above and below this socket, outside the two contact rows.
 const osfpSeat=new Oe();
 {
  C(osfpSeat,paint,0,0,64.76,20.64,4.9,2.48);
  const row=Xe(osfpSeat);
  C(row,inner,0,1.75,60.65,20.64,1.4,5.74);
  C(row,inner,9.91,0,60.65,.82,2.1,5.74);
  const leaf=[[58.54,1.05],[60.29,.535],[60.74,.535],[63.52,.92],
    [63.52,1.04],[60.74,.65],[60.29,.65],[58.54,1.17]];
  for(let j=0;j<30;j++)netSheet(row,brass,(j-14.5)*.6-.15,0,0,leaf,[],[],.23,'x');
  const lower=row.clone();lower.rotation.z=Math.PI;osfpSeat.add(lower);
 }
 function unit(kind,u,depth){
  const nv=kind==='ib',lan=kind==='lan',cy=-844.45+pitch*(u-.5),front=nv?-5:-4,end=depth+front;
  const g=Xe(rack,0,cy,nv?350:-420),name=nv?'QM9700':lan?'7050TX3-48C8':'7050SX3-48YC8';
  if(nv)g.rotation.y=Math.PI;
  g.name='U'+u+' '+(nv?'MQM9700-NS2R':name);
  mount(g,nv,end);service(g,nv,end,u);
  if(nv){
   const legend=hi(142,36,6,c=>{
    c.fillStyle='#e5e9ec';c.fillRect(0,0,142,36);
    c.fillStyle='#243136';c.font='bold 7px Arial';c.fillText('MQM9700-NS2R',7,11);
    c.font='4px Arial';c.fillText('U42    •    OSFP  /  NDR    •    32 × 2',7,19);
    c.fillStyle='#176995';c.font='bold 5px Arial';c.fillText('COLD   /   IN',7,29);
    c.fillStyle='#ab371f';c.fillText('HOT   /   OUT',103,29);
    c.fillStyle='#303a42';c.fillText('C2P     →',60,29);
   });
   qs(g,legend,0,21.84,101,142,36).rotation.z=Math.PI;
  }
  function locate(name,x,y,z){
   ports[name]=g.localToWorld(new I(x,y,z)).toArray().map(v=>Math.round(v*1000)/1000);
  }
  const holes=[];
  const face=hi(width,44,7,c=>{
   // Canvas axes face the observer. All dimensions below stay in rack axes.
   c.translate(219,22);c.scale(1,44/faceH);
   const text=(x,y,t,h,col,limit=100)=>{
    c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';
    c.font='bold '+h+'px Arial, sans-serif';c.fillText(t,-x,-y,limit);
   };
   const bar=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(-x-w*.5,-y-h*.5,w,h)};
   const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(-x,-y,r,0,7);c.fill()};
   const slot=(x,y,poly,sign=1,stroke='#d6dcde')=>{
    c.beginPath();
    for(let j=0;j<poly.length;j++){
     const a=-x-poly[j][0],b=-y-sign*poly[j][1];
     if(j)c.lineTo(a,b);else c.moveTo(a,b);
    }
    c.closePath();c.lineWidth=.7;c.strokeStyle=stroke;c.stroke();
    holes.push([x,y,poly,sign]);
   };
   const cut=(x,y,w,h)=>{
    bar(x,y,w,h,'#707881');bar(x-.13,y+.08,w-.35,h-.38,'#10161b');
    bar(x,y+h*.5-.3,w-.26,.45,'#22292e');
    bar(x,y-h*.5,w,.24,'#f4f5f6');
   };
   function jack(x,y,s,fitted=false){
    bar(x,y,13.4,9.6,'#24262a');
    slot(x,y,rj,s,'#171b20');
    sleeve(g,rj,1.25,inner,x,y,front,s);
    sleeve(g,rj,13.75,voidMat,x,y,front+1.25,s);
    C(g,voidMat,x,y+1.03*s,front+15.3,12.54,11.03,.6);
    for(let j=0;j<8;j++){
     // The two patched jacks have loaded springs under the exposed blades.
     if(fitted){
      const leaf=[[6.55,-4.27],[8.1,-4.1],[8.3,-4.1],[15,-4.23],
        [15,-4.43],[8.3,-4.3],[8.1,-4.3],[6.55,-4.47]];
      netSheet(g,brass,x+ptgRJPin(j),y,front,leaf,[],[],.43,'x');continue;
     }
     const a=x+(j-3.5)*1.016;
     const b=C(g,brass,a,y-3.34*s,front+10.55,.43,.29,7.62);
     b.rotation.x=-.158*s;
    }
    for(const d of xe){
     const a=x+d*4.96,b=y+s*5.49;
     bar(a,b,2.1,1.54,'#323638');bar(a,b,1.33,.93,'#838973');
     bar(a+.11,b+.26,.94,.19,'#bbc49e');
    }
   }
   function bay(x,y,poly,s,fitted=false){
    const big=poly===osfp,fiber=poly===sfp,w=poly[1][0]*2,h=poly[2][1]*2;
    const length=big?66:fiber?45:55;
    bar(x,y,w+.87,h+.96,big?'#87939e':'#aab4bb');
    slot(x,y,poly,s,big?'#9ea9b0':'#d0d5d3');
    sleeve(g,poly,1.5,nickel,x,y,front,s);
    sleeve(g,poly,6.1,paint,x,y,front+1.5,s);
    sleeve(g,poly,length-7.6,voidMat,x,y,front+7.6,s);
    C(g,voidMat,x,y,front+length+.2,w,h,.4);
    if(big){
     const seat=osfpSeat.clone();seat.position.set(x,y-2.6*s,front);
     if(s<0)seat.rotation.z=Math.PI;
     g.add(seat);
    }else if(!fitted){
     C(g,paint,x,y,front+length-.53,w-2.46,h*.42,.94);
     C(g,voidMat,x,y,front+length-1.08,w-3.3,1.23,.37);
    }
    // Flat spring fingers and stamped shield relief sit flush with the cage.
    if(big){
     for(const d of xe){
      C(g,nickel,x+d*8.23,y-6.88*s,front+5.18,2.83,.04,6.77);
      C(g,inner,x+d*8.23,y-6.83*s,front+5.18,2.31,.035,5.82);
      C(g,nickel,x+d*8.23,y-6.79*s,front+6.94,1.65,.03,1.54);
      C(g,nickel,x+d*11.41,y-2.64*s,front+5.1,.05,1.25,5.12);
     }
    }
    for(const d of xe){
     bar(x+d*(w/2-.48),y+s*(h/2+.46),.67,.46,'#222831');
     if(big)for(let i=0;i<2;i++){
      const f=x+d*(3.8+i*3.72);
      bar(f,y-s*7.32,2.34,.47,'#b9c0c2');bar(f,y-s*7.52,1.86,.26,'#606d78');
     }
     if(big){
      for(let j=0;j<4;j++)bar(x+d*(1.35+j*2.66),y+s*7.35,1.25,.44,'#d0d6db');
      C(g,nickel,x+d*(w/2-.05),y+s*2.1,front+4.6,.075,1.21,4.25);
     }
    }
   }
   const panelBase=c.createLinearGradient(0,-22,0,22);
   for(const [a,tone] of (nv?[[0,'#242b31'],[.18,'#171c20'],[.76,'#101317'],[1,'#20252b']]:
     [[0,'#e2e6e6'],[.24,'#bdc2c4'],[.58,'#ced2d2'],[.91,'#b3babc'],[1,'#d8dbdc']]))panelBase.addColorStop(a,tone);
   bar(0,0,438,43.6,panelBase);
   for(const d of xe)bar(0,d*21.48,438,.48,nv?'#2b3034':'#a1a8ac');
   if(!nv){
    const navy='#192f4d';
    for(let j=0;j<104;j++){
     const x=213.57-j*4.14;
     if(Math.abs(x)<192&&Math.abs(x)>43)cut(x,16.53,3.03,2.82);
     if(Math.abs(x)<192)cut(x,20.08,3.03,2.42);
     if(Math.abs(x)>41.8)cut(x,-20.1,3.27,2.1);
    }
    text(205.45,19.62,'ARISTA',4.36,navy,24.85);
    text(205.45,16.05,name,2.64,navy,25.1);
    for(let j=0;j<4;j++){
     const x=-195.98-j*5.93;
     text(x,19.56,['SYS','FAN','P1','P2'][j],2.08,navy,5.44);
     dot(x,16.7,1.12,'#21292a');dot(x,16.7,.74,j>1?'#475848':'#698675');
    }
    for(const d of xe){
     for(let b=0;b<2;b++){
      const x=d*(169.2-b*86.4);
      bar(x,0,86.25,29.55,'#484f56');bar(x,0,85.53,28.72,lan?'#aeb3b2':'#899396');
      if(!lan)bar(x,0,85.62,4.43,'#56c5c4');
     }
    }
    const arrow=(x,y,n,up)=>{
     text(x+1.42,y,n,2.65,'#101c29',3.82);
     c.fillStyle='#20324a';c.beginPath();c.moveTo(-x+1.17,-y-.91*up);
     c.lineTo(-x+.2,-y+.77*up);c.lineTo(-x+2.14,-y+.77*up);c.fill();
    };
    for(let j=0;j<24;j++){
     const x=+(j<12?205.2-14.4*j:-46.8-14.4*(j-12)).toFixed(2);
     for(const s of xe){
      const y=s*7.8,n=2*j+(s>0?1:2);
      if(lan){
       const fitted=dense&&j>=2&&j<=9;
       const management=s===1&&j>=12&&j<=20;
       jack(x,y,s,s===1&&j<2||fitted||management);
       if(management)locate(j===12?'ipmi1':'ipmiPort'+n,x,y,front);
       if(fitted)locate('lanPort'+n,x,y,front);
       if(s===1&&j<2)locate(j?'lan2':'lan1',x,y,front);
      }else{
       const fitted=dense&&j>=14&&j<=21;
       bay(x,y,sfp,s,s===1&&j>=22||fitted);
       if(fitted)locate('lcPort'+n,x,y,-18);
       if(s===1&&j>=22){optics(g,x,y);locate(j===22?'lc1':'lc2',x,y,-18)}
       for(let a=-3;a<=3;a++)bar(x+1.75*a,y+s*5.32,1.1,.67,'#626e76');
      }
      arrow(x+s*3.42,lan?-16.58:0,n,s);
     }
    }
    bar(0,0,79.55,28.66,'#434a52');bar(0,lan?-16.58:0,79.63,4.06,'#8985bd');
    for(let j=0;j<4;j++){
     const x=(1.5-j)*19.56;
     for(const s of xe){
      const uplink=dense&&s===1;
      bay(x,7.8*s,qsfp,s,uplink);
      if(uplink)locate(kind+'Uplink'+(49+j*2),x,7.8*s,front);
      arrow(x+s*4.33,lan?16.15:0,49+j*2+(s<0?1:0),s);
      for(let k=0;k<4;k++){
       const a=x+(k-1.5)*3.27,b=lan?-16.55:s*15.96;
       dot(a,b,.99,'#373e48');dot(a,b,.51,'#171f24');
      }
     }
    }
    if(lan)for(let j=0;j<43;j++)for(let k=0;k<3;k++)dot((j-21)*1.8+(k%2)*.9,(k-1)*1.36,.68,'#161c22');
    for(const x of [129.6,-129.6,40.2,-40.2]){
     const y=18.1;
     dot(x,y,2.14,'#90989c');dot(x,y,1.47,'#e0e3e3');bar(x,y,2.06,.4,'#626971');bar(x,y,.42,2.1,'#626971');
    }
   }else{
    const pale='#d6dcde';
    for(let i=0;i<16;i++){
     const x=+(192.6-23.65*i-2.2*Math.floor(i/4)).toFixed(2);
     for(const s of xe){
      bay(x,10*s,osfp,s);
      if(i===0&&s===1)locate('ib',x,10,front);
      if(dense&&s===1){
       if(i>=1&&i<=4)locate('ibPort'+(2*i+1),x,10,front);
       if(i>=12)locate('ibUplink'+(2*i+1),x,10,front);
      }
      text(x+4.97*s,.05,2*i+(s>0?1:2),2.96,pale);
      text(x+1.41*s,.05,s>0?'▲':'▼',2.39,pale);
      for(const d of xe){
       const a=x+2.28*d;
       dot(a,s*18.99,.81,'#697883');dot(a,s*18.99,.47,'#99a7a9');
       bar(x+6.82*d,s*19.18,5.67,.96,'#3b4245');
      }
     }
    }
    for(let j=0;j<7;j++)for(let k=0;k<2;k++)bar(209.2+5.76*k,6.15+j*2.22,4.41,1.19,'#51595b');
    for(let j=0;j<6;j++)for(let k=0;k<3;k++)bar(-182.8-5.9*k,-7.52-j*2.37,4.61,1.26,'#4c5559');
    dot(210,-6.2,1.87,'#6a7378');dot(210,.36,.76,'#708f35');text(210,-2.62,'UID',1.6,pale);
    for(let j=0;j<4;j++){
     const y=16-j*3.74;
     dot(-183.92,y,.87,'#83948c');text(-186.64,y,['!','↻','F','T'][j],2.13,pale);
    }
    bar(-192.08,10.25,5.64,13.2,'#87929a');bar(-192.08,10.25,4.33,12.1,'#10161d');
    bar(-193.12,10.25,1.33,10.73,'#677681');text(-192.15,1.45,'USB',1.83,pale);
    for(const s of xe)jack(-206.47,8.58+6.24*s,s);
    text(-206.44,-5.97,'MGMT   CON',2.13,pale);
    bar(-206.58,-14.85,17.89,9.77,'#282b2d');
    text(-206.58,-13.16,'NVIDIA',3.51,'#99c93d',15.94);text(-206.58,-17.06,name,2.47,pale,15.87);
   }
  });
  face.metalness=.29;face.roughness=.54;
  panel(g,front,face,holes);
  // Close the narrow exposed return of the faceplate outside the port field.
  for(const d of xe){
   C(g,nv?paint:nickel,d*218.45,0,(front-3.2)/2,1.1,43.6,-3.2-front);
   C(g,nv?paint:nickel,0,d*21.4,(front-3.2)/2,436,.8,-3.2-front);
  }
 }
 unit('lan',40,467);unit('lc',41,468);unit('ib',42,660);
 Fo(rack);
 return ports;
}
