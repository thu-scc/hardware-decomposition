// Broadcom 95xx-MR-HBA-Tri-Mode-UG116, fig. 5 and tables 14–15.
// 9560-16i, component side toward -X. J17/C0 is above J18/C1.
// Mating planes in chassis coordinates, also used by the cable assemblies.
const raidPorts=[[22.6,105.9,-206.4],[22.6,76.2,-206.4]];
const raidBack=-363.25,raidSlot=-276-raidBack;
const raidMounts=[[7.1,7.98,1.64],[7.1,-46.32,1.64]];
const raidStuds=[[85.32,-.61],[118.84,-.61],[85.32,-34.14],[118.84,-34.14]];
const raidMemory=[[24.1,.11],[40.77,.11],[24.1,-11.42],[40.77,-11.42],[24.1,-23.1],[40.77,-23.1]];

// Coordinates on the laminate are [distance from the bracket, height above
// the PCIe card datum]. Only the routed outlines receive solder mask.
function raidBoard(g){
 const key=raidSlot+pcieKey,low=pcieTip+1.3;
 const [a,b,c,d]=[key-12.15,key-.95,key+.95,key+39.15];
 const shape=[[0,12.42],[.75,13.17],[154.54,13.17],[155.52,12.19],[155.52,-41.77],
  [154.42,-42.87],[d+1.04,-42.87],[d+.37,-43.14],[d,-43.95],[d,low],[c,low]];
 for(let i=0;i<=10;i++)shape.push([key+.95*Math.cos(i*Math.PI/10),-48.15+.95*Math.sin(i*Math.PI/10)]);
 shape.push([b,low],[a,low],[a,-44.04],[a-.37,-43.24],[a-1.17,-42.87],
  [42.37,-42.87],[41.62,-43.18],[41.18,-43.97],[41.18,-50.12],[40.38,-50.92],
  [34.06,-50.92],[33.1,-49.96],[33.1,-44.05],[32.69,-43.28],[31.82,-42.87],
  [15.6,-42.87],[14.76,-43.27],[14.35,-44.04],[14.35,-50.02],[13.45,-50.92],[.73,-50.92],[0,-50.19]);
 const holes=[...raidMounts,...raidStuds.map(([z,y])=>[z,y,1.47])];
 const face=Ks(160,144,8,p=>{
  p.fillStyle='#bfa36b';p.fillRect(0,0,160,144);
  for(const side of xe){
   const back=side>0,ink='#e3e9d5';
   p.save();p.translate(back?158:2,back?87:15);p.scale(-side,-1);
   function rect(z,y,w,h,color){p.fillStyle=color;p.fillRect(z-w/2,y-h/2,w,h)}
   function frame(z,y,w,h){p.strokeStyle=ink;p.lineWidth=.14;p.strokeRect(z-w/2,y-h/2,w,h)}
   function mark(z,y,t,size=1.09,col=ink,angle=0){
    p.save();p.translate(z,y);p.scale(-side,-1);p.rotate(angle);
    p.fillStyle=col;p.font='bold '+size+'px monospace';p.textAlign='center';p.textBaseline='middle';p.fillText(t,0,0);p.restore();
   }
   function dot(z,y,r,col){p.fillStyle=col;p.beginPath();p.arc(z,y,r,0,Math.PI*2);p.fill()}
   function via(z,y){dot(z,y,.21,'#a68752');dot(z,y,.1,'#0a4136')}
   function trace(pts){
    p.beginPath();for(const [u,v] of pts)p.lineTo(u,v);
    p.lineWidth=.4;p.strokeStyle='#0c4937';p.stroke();
    p.lineWidth=.18;p.strokeStyle=back?'#34765a':'#428358';p.stroke();
   }
   rect(78,-20.6,157,69.8,back?'#105032':'#145e3c');
   for(let i=0;i<16;i++){
    const z=key+2.5+i*2.25,v=1.1*i-23;
    for(const offset of [-.21,.21]){
     const u=z+offset,j=offset+i*.59+77;
     trace([[u,-49.7],[u,-44.44],[j,-44.44+Math.abs(j-u)],[j,v],[j+8,v+8]]);
     const h=-34.5+i*2.14+offset,r=127.9+i*.76;
     trace([[117,h],[r,h],[143,h+143-r]]);
    }
    via(z,-46.6+i%3*.88);
   }
   for(const [u,v,w,h] of [[2,-40,13,42],[47,-37,31,46],[80,-40,43,49],[124,-40,27,50],[16,-31,30,39]]){
    for(let i=0;i<w*h/9;i++)via(u+(i*1.721)%w,v+((i%13)*3.27+i*.91)%h);
   }
   for(const [u,v,r] of holes){
    dot(u,v,r+1.55,'#d1b075');dot(u,v,r+1.1,'#a78155');dot(u,v,r+.35,'#e3c58e');
   }
   for(const [z,y] of [[1.96,9.55],[12.6,-49.57],[151.53,-41.1]]){
    dot(z,y,1.31,'#aaa55d');dot(z,y,.48,'#d5ad6c');
   }
   // Header footprints and reference designators on both sides.
   for(const [u,n,id] of [[57.9,4,'J23'],[68.57,4,'J21'],[79.09,2,''],[100.92,4,'J19']]){
    frame(u+n*1.27-1.27,10.86,n*2.54,2.45);
    for(let j=0;j<n;j++){
     const x=u+j*2.54;dot(x,10.86,.78,'#b2895d');dot(x,10.86,.52,'#d9d8c1');
    }
    mark(u+n*1.27-1.27,8.88,id);
   }
   for(const [u,v,n,m] of [[2.8,3.64,7,3],[3.22,-14.4,6,6],[16,-31.6,4,5],[43,-31.7,7,5],[51,8.35,3,7],
    [64.5,8.1,6,3],[49.9,-10.72,5,6],[60.2,-21.7,7,5],[75.85,7.45,3,8],[96,6.76,7,2],[125,8.45,7,4],
    [124,-31.67,4,3],[46.28,-43.42,4,3],[147,-3.76,3,6],[143.95,-21,5,7]]){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const z=u+i*1.75,y=v-j*1.48;
     if((i+j*3)%6===1){via(z,y);continue}
     rect(z,y,1.16,.54,'#c4bda1');rect(z,y,.58,.55,(i+j)%4?'#94714b':'#212b2b');
    }
   }
   for(const [z,y] of raidMemory)if(!back||z<30)frame(z,y,13.67,9.96);
   if(back){
    // Reverse-side package placement follows xFusion's 9560-16i guide, fig. 1-1.
    for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++){
     if(Math.abs(i)+Math.abs(j)>21)continue;
     const z=102.1+i*1.02,y=-17.38+j*1.02;
     via(z,y);
     if(!(i%2||j%2)){rect(z+.5,y+.51,.66,.37,'#c1b8a6');rect(z+.5,y+.51,.36,.37,'#6a5743')}
    }
    for(const [u,v,t] of [[9.4,-5.3,'J9'],[11,-28.2,'C998'],[80,8.06,'LED6'],[108,7.33,'LED5'],[109,5.96,'FLT'],[82.58,6.37,'ONFI'],[45,10.42,'U81'],[146,6.65,'U4']])mark(u,v,t);
    mark(33.65,-15.52,'BROADCOM',2.54,ink,-Math.PI/2);mark(37,0,'CE',4.6);
    rect(52,-35.1,34.4,8.8,'#105032');
    mark(52,-33.46,'MegaRAID 9560-16i',2.36);mark(52,-36.83,'05-50077-00    PCIe 4.0 x8',1.31);
    frame(52,-35.1,33.5,8.1);
    for(let i=0;i<27;i++)for(const y of [1.4,-26.8])rect(148.6,y-i*.44,2.64,.26,'#bfb697');
   }else{
    for(const [u,v,t] of [[12.3,7.95,'J7'],[30.27,12.37,'J14'],[38.4,6.68,'S-CAP'],[84.69,8.1,'J11'],[90.47,8.1,'J4'],
     [95.87,8.1,'J10'],[116.95,8.1,'J8'],[137.65,-12.36,'J17'],[137.65,-40.83,'J18'],[46.95,-48.34,'J2'],
     [3,-30.56,'JTAG'],[5.43,-38.55,'PSOC PRG'],[51.18,-.2,'FCC'],[58.75,-32.09,'TP24'],[45.52,-40.57,'F2'],
     [135.54,12.17,'LED3 SYS HB'],[135.55,10.46,'LED2 TEMP'],[114.59,-41.76,'ASSEMBLED IN THAILAND']])mark(u,v,t);
    for(let i=0;i<raidMemory.length;i++){
     const [z,y]=raidMemory[i];mark(z+6,y-5.85,['U3','U21','U8','U5','U11','U9'][i]);
    }
    for(let i=0;i<5;i++){const x=2.8+i*2.54;dot(x,-40.9,.78,'#ccb895');dot(x,-40.9,.46,'#553f2c')}
    frame(7.9,-40.9,13.2,2.47);
    // WEEE bin pictogram on the short support tab.
    p.lineWidth=.18;p.strokeStyle=ink;p.beginPath();
    for(const [u,v] of [[35.4,-45.2],[38.84,-45.2],[38.32,-48.68],[35.96,-48.68],[35.4,-45.2]])p.lineTo(u,v);
    p.moveTo(34.73,-44.61);p.lineTo(39.56,-49.24);p.moveTo(39.56,-44.61);p.lineTo(34.73,-49.24);
    p.stroke();rect(37.15,-49.93,3.71,.58,ink);
   }
   rect(key+13.51,-52.1,51.45,5.1,'#385332');
   p.restore();
  }
 });
 // The mask is the board itself. Offsetting it would bury the 15 µm foil
 // behind the face at shallow viewing angles.
 face.polygonOffset=false;
 const pcb=netSheet(g,face,0,0,0,shape,[],holes,pcieBoard*2,'x');
 const {normal,position,uv}=pcb.geometry.attributes;
 for(let j=0;j<position.count;j++){
  const n=normal.getZ(j),u=position.getX(j),v=position.getY(j);
  if(Math.abs(n)<.5)uv.setXY(j,.002,.998);
  else uv.setXY(j,(n>0?2+u:158-u)/160,1-((n>0?15:87)-v)/144);
 }
 // The same slot datum, contact pitch and bevel as the other CEM cards.
 // An x8 card only occupies the first 49 stations of each x16 contact bank.
 for(const [start,end] of [[a,b],[c,d]]){
  const w=pcieBoard-1.3*Math.tan(Math.PI/9);
  netSheet(g,0xb59a5a,0,0,(start+end)/2,[[-pcieBoard,low],[-w,pcieTip],[w,pcieTip],[pcieBoard,low]],[],[],end-start);
 }
 const gold=kt(0xeabb60,.58,.32);
 for(const side of xe)for(let i=0;i<49;i++){
  const short=side>0?i===0:[16,30,47].includes(i),length=short?3.16:4.16;
  C(g,gold,side*(pcieBoard+pcieFoil)/2,-49.67-length/2,raidSlot+pciePinZ[i],pcieFoil-pcieBoard,length,.67);
 }
}

// Anodized pin-fin sink with four sprung retainers, leaving the corner
// pockets clear down to the base. Both ends of each stud go through the PCB.
function raidCooler(g){
 const black=kt(0x242329,.35,.5),brass=kt(0xd6ad60,.59,.34);
 const z=102.08,y=-17.375;
 C(g,In,-1.14,y,z,.74,30.8,30.8);
 C(g,Ce,-1.78,y,z,.54,26,26);
 netSheet(g,black,-3.13,y,z,[[-21,-20.49],[-20.49,-21],[20.49,-21],[21,-20.49],[21,20.49],[20.49,21],[-20.49,21],[-21,20.49]],
   [],raidStuds.map(([u,v])=>[u-z,v-y,1.63]),2.16,'x');
 // A small chamfer keeps the individual tips legible in a face-on view.
 const pin=netSheet(g,black,0,y,z,[[-4.21,-.96],[-15,-.96],[-15.17,-.79],[-15.17,.79],[-15,.96],[-4.21,.96]],[],[],2);
 for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++){
  if(!j&&!k)continue;
  if(Math.abs(j)>2&&Math.abs(k)>2)continue;
  sl(g,pin.geometry,black,0,y+5*j,z+5*k-1);
 }
 for(const [u,v] of raidStuds){
  yt(g,brass,-6.54,v,u,1.13,15.88,'x');
  yt(g,Ce,-4.44,v,u,2.46,.46,'x');yt(g,brass,-14.93,v,u,2.54,1.09,'x',22);
  yt(g,brass,1.27,v,u,1.96,1,'x');
  C(g,0x72502c,1.78,v,u,.03,.32,3.21).rotation.x=.54;
  const spring=Array.from({length:49},(_,i)=>new I(-4.88-i*.193,v+1.71*Math.cos(i*Math.PI/4),u+1.71*Math.sin(i*Math.PI/4)));
  sl(g,new Zr(new Qa(spring),48,.224,5,false),Be,0,0,0);
 }
}

function raidPackages(g){
 const chip=kt(0x29292c,.14,.54),sand=kt(0xbb9765,.14,.54);
 // One print atlas for the DDR packages, marked choke and the two labels.
 const ink=Ks(60,20,15,p=>{
  p.fillStyle='#29292c';p.fillRect(0,0,60,20);
  function text(s,x,y,h,w,col='#b3ab89'){
   p.font='bold '+h+'px monospace';p.fillStyle=col;p.textAlign='center';p.fillText(s,x,y,w);
  }
  text('DDR4',6,4.09,1.38,9.5);text('D9VPP',6,5.52,1.02,9.5);
  p.fillRect(10.28,.91,.53,.53);
  p.fillStyle='#f0efe7';p.fillRect(14.1,.1,14.8,13.8);p.fillRect(31.3,.1,9.74,9.75);
  text('9560-16i',21.6,8.21,1.79,13,'#252729');text('05-50077-00',21.6,10.37,1.23,12,'#252729');
  for(let i=0;i<52;i++)if(i%7!==1)p.fillRect(15.45+i*.235,2.48,.097+(i%3)*.038,3.57);
  for(let i=0;i<23;i++)for(let j=0;j<23;j++)if((i*j+i*11+j*7)%17<8)p.fillRect(32.51+i*.31,1+j*.31,.31,.31);
  text('BROADCOM',36.15,9.16,.98,9,'#292a2c');
  p.fillStyle='#929085';p.fillRect(43,0,7.2,7.21);text('R47',46.6,4.8,3.01,6.7,'#272822');
 });
 function stamp(side,x,y,z,w,h,u,v){
  const geom=new gn(w,h),uv=geom.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,(u+uv.getX(j)*w)/60,1-(v+(1-uv.getY(j))*h)/20);
  sl(g,geom,ink,x,y,z).rotation.y=side*Math.PI/2;
 }
 for(const [z,y] of raidMemory)for(const s of xe){
  if(s>0&&z>30)continue;
  C(g,chip,s*1.39,y,z,1.24,7.94,11.38,.18);
  stamp(s,s*2.022,y,z,10.72,7.33,.65,.36);
 }
 for(const [s,z,y,w,h] of [[-1,12.14,-32.5,6.1,6.7],[-1,38.13,-34.6,3.81,3.8],[-1,5.4,-10.71,4.26,3.28],
  [-1,21.36,-34.92,3.17,3.16],[-1,62.43,-4.73,3.1,3.18],[-1,74.6,-35.11,3.67,3.24],
  [1,62.5,-.64,14,14],[1,130.54,3.32,12.26,17.47],[1,145.51,1.18,5.3,3.2],[1,146.34,-20.19,4.32,3.4]]){
  C(g,chip,s*1.39,y,z,1.24,h,w,.12);
  for(const side of xe)for(let i=0;i<Math.floor(w/.64);i++){
   C(g,an,s*.97,y+side*(h/2+.4),z-w/2+.52+i*.64,.4,.91,.25);
  }
 }
 stamp(1,2.024,-.64,62.5,11.68,10.83,15.64,1.44);
 stamp(1,2.024,6.96,130.54,9.35,9.42,31.48,.22);
 for(const [z,y,w,h,t] of [[32.16,-33.47,7,7,3.53],[65.12,-14.66,10,7.41,4.36]]){
  C(g,In,-1.1,y,z,.66,h+.37,w+.41,.18);
  C(g,0x929085,-1.43-t/2,y,z,t,h,w,.33);
  if(w===7)stamp(-1,-1.44-t,y,z,6.42,6.42,43.39,.39);
 }
 for(const [side,z,y,count] of [[-1,2.48,-18.83,4],[-1,42.76,-32.9,4],[-1,71.72,-9.53,4],[-1,63,-26.79,5],
  [-1,71.76,-39.64,3],[1,12.46,-12.08,3],[1,79.29,-9.96,5],[1,108,-38.54,5],[1,128.4,-13.05,4]]){
  for(let j=0;j<count;j++){
   const u=z+j*1.86;
   C(g,sand,side*1.21,y,u,.88,1.43,.98);
   for(const d of xe)C(g,Ln,side*1.21,y+d*.943,u,.88,.46,.98);
  }
 }
 // J7, J14, the two LED headers, J4 and the four-pin UART. The optional
 // CacheVault module is absent, leaving all nine contacts in J14 visible.
 for(const [z,n] of [[86.1,2],[91.48,2],[96.84,2],[116.81,4]]){
  C(g,In,-1.92,10.84,z,2.3,2.54,n*2.54,.11);
  for(let i=0;i<n;i++)C(g,Ns,-5.68,10.84,z+(i-(n-1)*.5)*2.54,5.22,.57,.57);
 }
 for(const [z,n,w] of [[15.7,2,7.39],[35.55,9,11.36]]){
  const y=9.81;
  C(g,Gr,-1.38,y,z,1.22,4.28,w);
  for(const s of xe){
   C(g,Gr,-3.74,y+s*1.9,z,3.5,.48,w);
   C(g,Gr,-3.74,y,z+s*(w/2-.27),3.5,3.32,.54);
  }
  C(g,Gr,-3.81,y+2.54,z,3.36,.81,w*.4);
  for(let i=0;i<n;i++)C(g,Ns,-3.49,y,z+(i-(n-1)/2)*(n===2?3.9:1),3.01,.42,.42);
 }
 for(const [s,z,y] of [[-1,128.18,12.12],[-1,128.18,10.42],[1,80.13,9.52],[1,107.75,8.64]]){
  C(g,an,s*.94,y,z,.34,.9,1.66);C(g,0xf2e9ce,s*1.28,y,z,.34,.93,1.03);
 }
}

// Full-height bracket. The formed ear and lower tongue use the same rail
// and guide clearances as the S8 filler. Only the PCB area is perforated.
function raidShield(parent){
 const g=Xe(parent,25.36,108,-364),steel=kt(0xd5dadd,.57,.37);
 const plate=new Zs(),a=9.45,top=55.34;
 const outline=[[-a,top],[-a,-48.4],[-8.25,-49.6],[-5.36,-49.6],[-5.36,-60.78],[-4.03,-62.23],
  [4.03,-62.23],[5.36,-60.78],[5.36,-49.6],[8.25,-49.6],[a,-48.4],[a,top]];
 for(const [i,point] of outline.entries())plate[i?'lineTo':'moveTo'](...point);
 plate.closePath();
 for(const col of [-1,0,1])for(let row=0;row<(col?14:15);row++){
  const hole=new Gs(),x=-1.68+col*3.59,y=-42.17+row*4.58+(col?2.29:0);
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3;hole[j?'lineTo':'moveTo'](x+1.98*Math.cos(a),y+1.98*Math.sin(a));
  }
  hole.closePath();plate.holes.push(hole);
 }
 sl(g,new vs(plate,{depth:1.08,bevelEnabled:false}),steel,0,0,-.54);
 const fold=[];
 for(const r of [1.59,.51])for(let k=0;k<=8;k++){
  const u=(r>1?k:8-k)*Math.PI/16;
  fold.push([-1.05+r*Math.cos(u),top+r*Math.sin(u)]);
 }
 netSheet(g,steel,0,0,0,fold,[],[],a*2,'x');
 netSheet(g,steel,0,top+1.05,0,[[-a,-1.05],[a,-1.05],[a,-3.07],[7.28,-3.07],[6.47,-3.9],
  [6.47,-5.1],[7.32,-5.91],[a,-5.91],[a,-7.53],[8.33,-8.65],[-8.37,-8.65],[-a,-7.57]],[],[[0,-3.3,1.72]],1.08,'y');
 // Turned tabs on the back side, screw heads on the component side.
 for(const [z,y] of raidMounts){
  const x=slotsX[7]-25.36,u=raidBack+364+z;
  netSheet(g,steel,x+1.31,y,0,[[.54,-3.44],[u+2.6,-3.44],[u+3.55,-2.49],[u+3.55,2.49],[u+2.6,3.44],[.54,3.44]],
   [],[[u,0,1.37]],1.08,'x');
  yt(g,Ce,x+.62,y,u,1.31,3.27,'x');
  const bolt=Xe(g,x-1.67,y,u);bolt.rotation.z=Math.PI/2;
  ds(bolt,0,0,0,2.29);
 }
}

// Right-angle, 74-contact SlimSAS socket. Local +Y points toward the latch.
// The cable shoulder stops at Z=0, the 0.94 mm paddle enters the sprung slit.
function raidSocket(parent,i){
 const g=Xe(parent,...raidPorts[i]);g.rotation.z=Math.PI/2;registerSocket(g,29.14,10.66);
 const dark=kt(0x21242b,.13,.53),steel=kt(0xc9c9be,.59,.34),fixed=5.65;
 const half=14.57,depth=15.96;
 C(g,dark,0,0,-(depth+fixed)/2,half*2,10.66,depth-fixed);
 C(g,dark,0,-3.0675,-fixed/2,half*2,4.525,fixed);
 for(const s of xe){
  C(g,dark,s*13.31,1.6875,-fixed/2,2.52,4.985,fixed);
  C(g,dark,s*8.525,2.4925,-fixed/2,7.05,3.375,fixed);
  C(g,steel,s*9.785,4.755,-fixed/2,9.57,1.15,fixed);
 }
 C(g,dark,0,1.56,-fixed/2,10,1.51,fixed);
 C(g,steel,0,4.475,-.55,10,1.71,1.1);
 netSheet(g,steel,0,4.755,0,[[-5,-fixed],[5,-fixed],[5,-1.1],[-5,-1.1]],
  [[-3.48,-2.54,1.88,2.21],[3.48,-2.54,1.88,2.21]],[],1.15,'y');
 // Each leaf meets a gold pad on the opposite face of the cable tongue.
 for(const s of xe){
  const section=[[-fixed,.805],[-4.68,.708],[-3.21,.47],[-2.54,.47],[-.76,.66],[-.24,.805],
   [-.68,.805],[-2.61,.596],[-3.19,.596],[-4.57,.805]];
  const leaf=netSheet(g,0xd5ae65,-10.8,0,0,section.map(([z,y])=>[z,y*s]),[],[],.29,'x');
  for(let k=1;k<37;k++){const pin=leaf.clone();pin.position.x+=k*.6;g.add(pin)}
 }
 for(let k=0;k<37;k++)C(g,an,(k-18)*.6,-5.11,-depth-.46,.28,.44,.92);
 C(g,0xf1eee4,0,5.41,-9.61,20.46,.16,7.27,.075);
 Nn(g,'C'+i,'#413e36',0,5.51,-9.61,5.63,3.84,'top');
}

function raidCard(parts,frame){
 const g=makePart(parts,'raid-1'),x=slotsX[7],board=Xe(g,x,108,raidBack);
 raidBoard(board);raidPackages(board);raidCooler(board);raidShield(g);
 for(let i=0;i<raidPorts.length;i++)raidSocket(g,i);
 screw(frame,'raid-1/bolt',25.36,165.83,-367.3,2.5);
 target(g,'raid-1/grip',x,121.17,raidBack+124.1);
 target(g,'raid-1/edge',x,56.45,-276+pcieKey);
 slotTarget(frame,g,'raid-1',[x,slotY+8.88,-276+pcieKey],[x+7,111,raidBack+88]);
 target(g,'raid-1/hole',25.36,164.93,-367.3);
 return g;
}
