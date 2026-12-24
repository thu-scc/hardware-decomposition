// P1010, Comino teardown (vengineer.hatenablog.com/entry/2023/07/17/080000).
// Positions are estimates from the two board views, registered to the edge connectors.
// The die side faces -X. Use (z,y) in the board plane, including on the reverse.
function h100PCB(g){
 const front=12.73,back=14.27,stencil=kt(0x24242a,.15,.56),tin=kt(0xcdcac5,.63,.37),
  nickel=kt(0xb5b4ae,.63,.37),ink=kt(0x16171c,.15,.56),ceramic=kt(0x717268,.15,.56);
 const ears=[-125.4,-67.5,-11.4,44.5];
 const holes=ears.flatMap(z=>[[z,-37.35,1.63],[z,50.83,1.63]]);
 for(const z of [-74.5,-15.5])for(const y of [-28.2,38.2])holes.push([z,y,1.95]);
 const feeds=[52.5,56,59.5,63],caps=[[27.8,31.55],[-118,31.55],[-104,32.05]];
 for(const z of [-125.5,35.4])for(let i=0;i<8;i++)caps.push([z,-29+8.65*i]);
 const chokes=[],packages=[],decouplers=[];
 const polymers=[[-45,-8.6],[-45,18.6],[-55.5,10.7],[-34.5,-.7]];
 for(let i=-4;i<=4;i++)for(let j=-7;j<=7;j++){
  const z=-45+i*3.54,y=5+j*2.17;
  if(Math.hypot(z+45,y-5)>16.3||polymers.some(([a,b])=>Math.abs(a-z)<3.68&&Math.abs(b-y)<4.7))continue;
  decouplers.push([z,y]);
 }
 for(const z of [-107.5,-85.5,-4.5,17.5]){
  const side=Math.sign(z+45),inner=Math.abs(z+45)<50;
  for(let i=0;i<9;i++){
   const y=-32+i*8.1;
   if(!inner&&(side>0?i===0||i===6:i===0||i===2||i===8))continue;
   chokes.push([z,y,i===8?1:0]);
   // Driver packages inboard of the magnetics. Leave the four spring seats clear.
   if(!inner||i>=2&&i<=7)packages.push([z-side*(inner?9.65:11.1),y,inner?4.15:5.35,5.82,false]);
   if(!inner&&i<8)packages.push([z+side*10.45,y,4.42,5.38,false]);
   packages.push([z+(inner ? .44 : -1.72)*side,y,5.1,6.21,true]);
  }
 }
 packages.push([-45,-35.25,11.4,4.45,false],[-40.6,37.25,11.2,5.95,false],[45.4,-29,6,5.8,false],
  [-45,-34.5,9,4.4,true],[-45,38.6,10,4.8,true],[-116,-24,4.5,6.1,true],
  [-116,-13,4.5,6.1,true],[-116,20,4.5,6.1,true],[32,-24,5.5,5.55,true],[33,17,5.5,6,true],
  [45,-24,5.5,5,true],[41.8,20,4.8,4.7,true],[-107.5,-16,6.1,5.35,false],[17.5,16.5,7.9,4.8,false]);
 // The open throat between the two tail ears clears the power cable.
 const board=new Zs();
 board.moveTo(-133,44.98);board.lineTo(-133,-41.25);board.lineTo(-132.08,-42.17);
 for(const [z,y] of [[6.45,-42.17],[8.5,-38.62],[23.9,-38.62],[25.95,-42.17],[64,-42.17],[65,-41.17],[65,-34.8]])board.lineTo(z,y);
 board.quadraticCurveTo(65,-34,64.3,-33.65);
 board.bezierCurveTo(49.5,-26.2,41.25,-14.8,41.25,.8);
 board.bezierCurveTo(41.25,16.45,50.25,27.4,64.34,34.53);
 board.quadraticCurveTo(65,34.88,65,35.68);board.lineTo(65,45.1);board.lineTo(64,46.1);
 // Four plated ears between and beyond the three keyed NVLink banks.
 for(const z of ears.slice().reverse()){
  board.lineTo(z+3.14,46.1);board.lineTo(z+3.14,50.66);
  board.quadraticCurveTo(z+3.14,53.72,z,53.72);
  board.quadraticCurveTo(z-3.14,53.72,z-3.14,50.66);board.lineTo(z-3.14,46.1);
 }
 board.lineTo(-131.88,46.1);board.closePath();
 for(const [z,y,r] of holes){
  const bore=new Gs();
  for(let i=0;i<20;i++){
   const a=Math.PI*i/10;bore[i?'lineTo':'moveTo'](z+r*Math.cos(a),y+r*Math.sin(a));
  }
  bore.closePath();board.holes.push(bore);
 }
 // One UV island per face. Individual via rings, pin lands and the smallest
 // passives are drawn at board scale rather than cloned for every GPU.
 const mask=hi(202,200,9,c=>{
  const rect=(z,y,w,h,col)=>{c.fillStyle=col;c.fillRect(z-w/2,y-h/2,w,h)};
  const dot=(z,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(z,y,r,0,Math.PI*2);c.fill()};
  const via=(z,y)=>{dot(z,y,.245,'#89765e');dot(z,y,.138,'#08090d')};
  const bank=(z,y,n,m,pitch=2.16,gap=1.17)=>{
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const a=z+pitch*i,b=y+gap*j,t=((i*17+j*13+Math.floor(z))%7+7)%7;
    if(t===0){via(a-.42,b);via(a+.42,b);continue}
    const w=pitch*.78,h=gap*.59;
    rect(a,b,w+.22,h+.33,'#0d0e12');rect(a,b,w,h,t<4?'#aea597':'#c9c5bd');
    rect(a,b,w*.6,h+.08,['','#806d56','#473832','#302d2b','#17181c','#747170','#b9a48b'][t]);
    rect(a,b+h*.42,w,.09,'#e2dfd7');
   }
  };
  rect(101,100,202,200,'#24242a');
  for(const rear of [false,true]){
   c.save();c.translate(135,rear?156:56);c.scale(1,-1);
   c.beginPath();c.rect(-134,-43,200,98);c.clip();
   // Narrow staggered bundles fan out from the x16 edge and the three NVLink banks.
   c.strokeStyle='#404047';c.lineWidth=.17;
   for(const [z0,y0,n,d,p] of [[-86,-42.17,82,1,1],...bridgePositions.map(z=>[z-20,46.1,68,-1,.6])]){
    for(let i=0;i<n;i++){
     const z=z0+i*p,y=y0+(2.7+(i%10)*.46)*d,a=z+Math.sign(-45-z)*(4+i%4*.57);
     c.beginPath();c.moveTo(z,y0);c.lineTo(z,y);c.lineTo(a,y+d*Math.abs(a-z));c.lineTo(a,y+14*d);c.stroke();
     via(z,y);
    }
   }
   for(let i=0;i<28;i++){
    const z=-131+i*6.68;
    for(let j=0;j<13;j++){
     const y=-38+6.5*j;
     for(let k=0;k<4;k++)via(z+(k%2)*.82,y+Math.floor(k/2)*.82);
    }
   }
   // Fan out the cable terminations over the two ears without crossing the milled edge.
   for(let j=0;j<9;j++){
    c.beginPath();c.moveTo(62-j*1.17,41.7);c.lineTo(62-j*1.17,38.2);
    c.lineTo(57-j*1.17,33.2);c.lineTo(42,33.2-j*.48);c.lineTo(38,29.2-j*.48);c.stroke();
    via(38,29.2-j*.48);
   }
   for(const d of [-1,1])for(let i=0;i<7;i++){
    const y=d>0?9+4.1*i:-13-4.1*i,n=[1,1,2,3,5,7,10][i];
    bank(40,y,n,3,1.74,1.14);
   }
   if(!rear)for(const z of [-121,-100,-79,1,22,30]){
    for(let i=0;i<9;i++){
     const y=-34+8.15*i;
     bank(z,y,3,4,1.77,1.28);
     for(let k=0;k<5;k++)via(z-1.4,y+k*1.02);
    }
   }
   for(const z of [-65,-56,-35,-27]){
    bank(z,-36.6,4,5,2,1.09);bank(z,37.7,4,4,1.85,1.22);
   }
   if(rear){
    for(const z of [-131,-124,-114,-107,-101,-94,-82,-12,-.5,6,12,22,28,35]){
     for(let j=0;j<9;j++)bank(z,-34+j*8.1,3,6,1.76,1.18);
    }
    for(const z of [-119,-96,-80,2.7,24.5,32.7])bank(z,38,3,4,2.05,1.25);
    for(const z of [-65.2,-58.2,-51.2,-44.2,-37.2,-30.2]){
     bank(z,-30.7,4,5,1.64,1.1);bank(z,30.8,4,5,1.64,1.1);
    }
    // Decoupling matrix inside the spring's centre opening.
    for(let j=-14;j<=14;j++){
     const n=Math.min(10,Math.floor(Math.sqrt(19.5**2-(j*1.27)**2)/1.88));
     bank(-45-(n-.5)*1.88,5+j*1.27,2*n,1,1.88,1.27);
    }
    for(const [z,y] of decouplers)rect(z,y,3.15,1.78,'#19191d');
    for(const [z,y] of polymers)rect(z,y,4.46,8.18,'#141418');
    c.save();c.translate(-45,-26.03);c.scale(-1,-1);
    rect(0,0,5.7,3.76,'#24242a');c.strokeStyle='#b3b4b0';c.strokeRect(-2.43,-1.54,4.86,3.08);
    c.fillStyle='#ddd9cf';c.textAlign='center';c.font='bold 2.45px Arial';c.fillText('HF',0,.92);c.restore();
   }else{
    for(const [z,y] of [[-131,-36],[-131,35],[-116,33],[-111,-36],[-103,34],[-78,34],[-13,35],[8,34],[26,-36],[35,35]]){
     bank(z,y,4,5,1.69,1.18);
    }
    for(const z of [-118,-96.5,-75.8,-14.1,6.6,28]){
     for(let i=0;i<10;i++)bank(z-2.07,-36.18+i*8.1,4,1,1.45,.95);
    }
    for(const [z,y] of chokes){
     rect(z,y,12.84,8.05,'#121317');
     for(const d of [-1,1])rect(z+d*5.31,y,1.4,6.72,'#c6bfae');
    }
    for(const [z,y] of caps)rect(z,y,6.95,6.95,'#17171b');
   }
   for(const [z,y,w,h,reverse] of packages)if(reverse===rear){
    rect(z,y,w+1.8,h+1.05,'#16161a');
    for(const d of [-1,1])for(let i=0;i<8;i++)rect(z+d*w*.51,y+(i-3.5)*h/8,1.07,.31,'#afa798');
    rect(z-w*.56,y+h*.57,.64,.34,'#e6e4dc');
   }
   for(const [z,y,r] of holes){
    dot(z,y,r+1.87,'#24242a');dot(z,y,r+.75,'#b47e54');dot(z,y,r+.37,'#77533f');
    for(let j=0;j<16;j++)dot(z+(r+1.14)*Math.cos(j*Math.PI/8),y+(r+1.14)*Math.sin(j*Math.PI/8),.182,'#cbc6b8');
   }
   for(const z of feeds){
    rect(z,42.4,3.52,6.4,'#24242a');dot(z,42.8,1.72,'#b07d4b');
    dot(z,42.8,1.48,'#e3ba79');dot(z,42.8,1.13,'#7c6b58');
   }
   c.restore();
  }
  rect(.5,.5,.9,.9,'#87745a');
 });
 mask.metalness=.17;mask.roughness=.53;mask.polygonOffset=false;
 const laminate=new vs(board,{depth:1.54,bevelEnabled:false,curveSegments:15});
 const {position,normal,uv}=laminate.attributes;
 for(let i=0;i<uv.count;i++){
  const n=normal.getZ(i);
  if(Math.abs(n)<.5)uv.setXY(i,.5/202,1-.5/200);
  else uv.setXY(i,(135+position.getX(i))/202,1-((n>0?56:156)-position.getY(i))/200);
 }
 sl(g,laminate,mask,back,0,0).rotation.y=-Math.PI/2;
 for(const z of feeds){
  yt(g,tin,14.49,42.8,z,1.22,.44,'x',12);yt(g,nickel,14.79,42.8,z,.86,.16,'x',12);
  yt(g,tin,12.68,42.8,z,1.25,.1,'x',12);
 }
 // The four smaller sense leads land along the inside of the power pads.
 for(let j=0;j<4;j++)C(g,tin,12.66,39.5,61+j*.64,.14,.91,.52);
 // Reuse small slices of one print sheet for the choke codes, capacitor tops
 // and QFN index dots. Only the polished package needs its own surface finish.
 const print=hi(32,25,20,c=>{
  c.fillStyle='#202025';c.fillRect(0,0,32,25);
  for(const [i,code] of ['LR22','LR33','2R2'].entries()){
   const x=i===2?15:0,y=i===1?9:0;
   c.fillStyle=i===2?'#93928b':'#76766b';c.fillRect(x,y,14,9);
   c.fillStyle='#282925';c.textAlign='center';c.font='3.08px Arial';c.fillText(code,x+7,y+5.63);
  }
  c.fillStyle='#d3d1d1';c.fillRect(16,10,8,8);
  c.fillStyle='#b34d85';c.beginPath();c.arc(20,14,3.1,.33,Math.PI-.33);c.fill();
  c.fillStyle='#51525b';
  for(const w of [1.26,.58,-.2])for(const offset of [-.87,-.27,.33])c.fillRect(20+offset,14-w,.42,.38);
  c.fillStyle='#222328';c.fillRect(0,19,8,6);c.fillStyle='#49484b';c.fillRect(1.08,20.4,4.1,.17);
  c.fillRect(1.08,21.1,3.35,.18);c.fillRect(1.08,21.8,2.8,.16);
  c.fillStyle='#aaa8a5';c.beginPath();c.arc(6.5,20.35,.26,0,7);c.fill();
  c.fillStyle='#27262b';c.fillRect(9,19,6,6);c.fillStyle='#913a37';c.fillRect(9.55,19,.79,6);
  c.fillStyle='#d8cdbf';c.fillRect(16,20,7,4);c.fillStyle='#988468';c.fillRect(17.4,20,4.2,4);
 });
 print.metalness=.27;print.roughness=.49;
 const slices=new Map();
 function decal(x,y,z,w,h,u,v,a,b,rear=false){
  const id=[w,h,u,v,a,b].join(',');
  if(!slices.has(id)){
   const geom=new gn(w,h),tex=geom.attributes.uv;
   for(let j=0;j<4;j++)tex.setXY(j,(u+a*tex.getX(j))/32,1-(v+b*(1-tex.getY(j)))/25);
   slices.set(id,geom);
  }
  sl(g,slices.get(id),print,x,y,z).rotation.y=(rear?1:-1)*Math.PI/2;
 }
 const bevel=(w,h,d,cut=false)=>{
  const p=cut?new Gs():new Zs(),a=w/2,b=h/2;
  [[-a+d,b],[a-d,b],[a,b-d],[a,-b+d],[a-d,-b],[-a+d,-b],[-a,-b+d],[-a,b-d]]
   .forEach(([z,y],i)=>p[i?'lineTo':'moveTo'](z,y));p.closePath();return p;
 };
 const choke=new vs(bevel(11.75,7.75,.5),{depth:4.326,bevelEnabled:false});
 for(const [z,y,i] of chokes){
  C(g,ink,12.385,y,z,.69,7.42,11.49);
  for(const d of [-1,1])C(g,nickel,12.3,y,z+d*5.61,.86,6.51,.78);
  sl(g,choke,ceramic,12.04,y,z).rotation.y=-Math.PI/2;
  decal(7.70,y,z,10.79,7.26,1.6,9*i+.88,10.8,7.24);
 }
 C(g,stencil,10.48,-32,-107.5,4.5,6.83,8.52);
 decal(8.21,-32,-107.5,8.52,6.83,16,.66,12,7.68);
 // The printed top is an inset disc, clear of the rolled lip of the can.
 const disc=new gn(5.58,5.58,4,4),{position:pos,uv:tex}=disc.attributes;
 for(let j=0;j<tex.count;j++){
  const u=pos.getX(j),v=pos.getY(j),s=Math.max(Math.abs(u),Math.abs(v))/(Math.hypot(u,v)||1);
  pos.setXY(j,u*s,v*s);tex.setXY(j,(20+u*s)/32,1-(14-v*s)/25);
 }
 for(const [z,y] of caps){
  C(g,ink,12.41,y,z,.64,6.38,6.48);
  yt(g,nickel,9.85,y,z,3.11,4.48,'x',16);
  yt(g,tin,7.54,y,z,3.02,.14,'x',16);
  sl(g,disc,print,7.45,y,z).rotation.y=-Math.PI/2;
 }
 for(const [z,y,w,h,rear] of packages){
  const x=rear?back:front,d=rear?1:-1,t=rear?1.1:1.47;
  C(g,ink,x+d*t/2,y,z,t,h,w);
  decal(x+d*(t+.014),y,z,w,h,.2,19.1,7.6,5.8,rear);
 }
 // Large polymer parts and the taller decouplers are visible through the X-spring.
 for(const [z,y] of polymers){
  C(g,nickel,14.46,y,z,.38,7.57,3.83);
  C(g,ink,15.06,y,z,.83,7,3.84);
  decal(15.49,y,z,3.84,7,9.05,19.11,5.9,5.78,true);
 }
 for(const [z,y] of decouplers){
  C(g,nickel,14.56,y,z,.58,1.29,2.72);
  decal(14.866,y,z,2.72,1.29,16.11,20.14,6.78,3.72,true);
 }
 // Two stacked organic substrates, a nickel stiffener with an open centre
 // and the stepped, reflective GH100 surface. The heat contact is at x=8.4.
 C(g,ink,12.43,5,-45,.6,53.9,53.9);
 C(g,kt(0x194837,.15,.56),11.65,5,-45,.96,55.1,55.1);
 C(g,kt(0x927d57,.63,.37),11.07,5,-45,.2,54.98,54.98);
 C(g,kt(0x24443b,.15,.56),10.78,5,-45,.38,54.98,54.98);
 const frame=bevel(54.57,54.57,.76);frame.holes.push(bevel(48.7,48.7,1.42,true));
 sl(g,new vs(frame,{depth:1.47,bevelThickness:.14,bevelSize:.17,bevelSegments:1}),nickel,10.45,5,-45).rotation.y=-Math.PI/2;
 C(g,ink,9.78,5,-45,1.62,47.72,47.72);
 C(g,nickel,8.70,5,-45,.56,47.1,47.1);
 const die=hi(47,47,14,c=>{
  const polished=c.createLinearGradient(1,2,45,41);
  for(const [q,col] of [[0,'#53565e'],[.32,'#74757a'],[.7,'#454951'],[1,'#4b4d51']])polished.addColorStop(q,col);
  c.fillStyle=polished;c.fillRect(0,0,47,47);c.lineWidth=.19;c.strokeStyle='#41444b';
  for(const y of [.28,35.9])for(let j=0;j<3;j++)c.strokeRect(j*15.51+.29,y,15.34,10.82);
  c.translate(23.5,23.5);c.rotate(-Math.PI/2);c.textAlign='center';c.fillStyle='#a2a2a1';
  c.font='bold 2.55px Arial';c.fillText('NVIDIA',0,-.54);c.font='1.94px monospace';c.fillText('GH100',0,2.39);
 });
 die.metalness=.71;die.roughness=.27;
 sl(g,new gn(47,47),die,8.40,5,-45).rotation.y=-Math.PI/2;
}
