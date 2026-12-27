// APC AP7553, 0 U, 1619 × 56 × 44 mm. All dimensions are millimetres.
// Viewed from the aisle (-Z), the C13 earth slot is below the other two.
// A common profile keeps the C14 shroud, C13 island and socket well aligned.
function pduProfile(width,height,key,radius,cut=false,x=0,y=0){
 const a=width/2,b=height/2,path=cut?new Gs():new Zs();
 const p=key?[[-a,b],[a,b],[a,-b+key],[a-key,-b],[-a+key,-b],[-a,-b+key]]:
             [[-a,b],[a,b],[a,-b],[-a,-b]];
 if(cut)p.reverse();
 if(!radius){
  path.moveTo(p[0][0]+x,p[0][1]+y);
  for(const [u,v] of p.slice(1))path.lineTo(x+u,y+v);
  path.closePath();return path;
 }
 const corner=(u,v)=>{
   const d=radius/Math.hypot(v[0]-u[0],v[1]-u[1]);
   return [x+u[0]+(v[0]-u[0])*d,y+u[1]+(v[1]-u[1])*d];
 };
 for(let i=0;i<p.length;i++){
   const v=p[i],before=corner(v,p[(i+p.length-1)%p.length]);
   if(i===0)path.moveTo(...before);else path.lineTo(...before);
   path.quadraticCurveTo(x+v[0],y+v[1],...corner(v,p[(i+1)%p.length]));
 }
 path.closePath();return path;
}
function pduPart(g,profile,mat,start,end,bevel=0){
 const geo=new vs(profile,{depth:end-start-2*bevel,curveSegments:2,
  bevelEnabled:!!bevel,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel});
 return sl(g,geo,mat,0,0,start+bevel);
}
function rackPower(parent,dense=false){
 const ports={ac1:null,ac2:null,ac3:null,ac4:null},coat=kt(0x292d33,.38,.49),edge=kt(0x393d43,.38,.49),
  shadow=kt(0x090a0e,.07,.51),resin=kt(0x202329,.07,.51),
  core=kt(0x3a3c40,.07,.51),metal=kt(0x94979c,.63,.38),brass=kt(0x986b39,.63,.38);
 // Prototype sockets are cloned and merged once with the static rail.
 function socket(big){
  const g=new Oe();
  const body=pduProfile(big?32.6:33.8,big?41:24.1,0,2.15);
  const well=()=>pduProfile(big?25.5:29.8,big?34.7:21.75,big?0:6.7,1.95,true);
  body.holes.push(well());
  pduPart(g,body,resin,.03,3.35,.19);
  const liner=pduProfile(big?29:31.2,big?38:23.1,0,1.9);
  liner.holes.push(well());pduPart(g,liner,shadow,3.32,17.03);
  const tongue=pduProfile(big?19.5:22.72,big?27.5:15.58,big?0:5.7,1.14);
  const pins=big?[[2.9,-9],[2.9,9],[-3.1,0]]:[[-7,2],[7,2],[0,-2]];
  for(const [x,y] of pins){
   tongue.holes.push(pduProfile(big?2.8:2.56,big?6.2:4.78,0,0,true,x,y));
   for(const d of xe)C(g,brass,x+d*(big?1.26:1.16),y,10.5,.16,big?5:3.88,10.9);
  }
  pduPart(g,tongue,core,.58,17.04,.17);
  C(g,shadow,0,0,17.65,big?29:31.25,big?38:23.1,1.3);
  return g;
 }
 const outlets=[socket(false),socket(true)];
 // The two banks mirror their spacing around the central nameplate.
 // The sockets themselves keep the same key orientation in both banks.
 const offset=[0,25.5,76,127,152.5,191,216.5,267,317.5,343,380.5,406];
 const upper=offset.map((k,i)=>({y:506-k,big:i===2||i===7}));
 // A populated rack has three switch feeds, nine pairs of compute feeds
 // and three spare C13 positions per side. Keep the training outlets at
 // their original heights. The dense strip is a separate 0U installation.
 const rows=[904,866,828,762,724,584,546,406,368,228,190,100,
   -156,-203,-241,-309,-347,-487,-525,-665,-703,-741,-775,-809];
 const slots=dense?rows.map(y=>({y,big:false})):upper.concat(upper.slice().reverse().map(({y,big})=>({y:-56-y,big})));
 const middle=dense?56:135,halfHeight=944-middle;
 const face=pduProfile(53.6,2*halfHeight-2,0,.85,false,0,middle);
 for(const {y,big} of slots)face.holes.push(pduProfile(big?29.5:31.75,big?39:23.54,0,0,true,0,y));
 const faceGeo=new vs(face,{depth:1.24,curveSegments:2,bevelEnabled:false});
 const screw=(g,x,y,z)=>{
  yt(g,metal,x,y,z,2.23,1,'z',10);
  for(const i of [0,1])C(g,shadow,x,y,z-.51,2.7,.53,.09).rotation.z=i*Math.PI/2+.3;
 };
 // Numbering is one narrow shared print strip per bank. It leaves the front
 // panel perforations open all the way through the powder-coated steel.
 const print=(w,h,s,draw)=>{
   const mat=hi(w,h,s,draw);
   mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-8;
   return mat;
 };
 const stripHeight=[0,1].map(i=>slots[12*i].y-slots[12*i+11].y+38);
 const strip=[0,1].map(bank=>print(8,stripHeight[bank],dense?4:7,c=>{
   c.fillStyle='#34383e';c.fillRect(0,0,8,stripHeight[bank]);
   c.fillStyle='#adb4bb';c.fillRect(.45,1,.25,stripHeight[bank]-2);
   c.font='bold 3.85px sans-serif';c.textAlign='center';c.textBaseline='middle';
   const group=slots.slice(bank*12,bank*12+12);
   group.forEach((slot,i)=>{
    const y=group[0].y-slot.y+19;
    c.fillStyle='#e2e4e6';c.fillText(String(12*bank+i+1),4.3,y,6.3);
    c.fillStyle='#889399';c.fillRect(.7,y-5.1,5.9,.23);
   });
 }));
 const nameplate=dense?print(47,74,7,c=>{
  c.fillStyle='#272f37';c.fillRect(0,0,47,74);c.textAlign='center';
  c.fillStyle='#eef4f6';c.font='bold 12px Arial';c.fillText('PDU',23.5,18);
  c.font='bold 5px Arial';c.fillText('3 PHASE',23.5,30);c.fillText('24 × C13',23.5,39);
  for(let i=0;i<3;i++){
   c.fillStyle='#8ed19e';c.fillRect(7+i*12,50,8,4);c.fillStyle='#d7e0e8';c.fillText('L'+(i+1),11+i*12,63);
  }
 }):print(47,74,7,c=>{
  c.fillStyle='#292c31';c.fillRect(0,0,47,74);
  c.textAlign='center';c.translate(23.5,37);c.rotate(Math.PI/2);
  c.font='900 18px Arial';c.fillStyle='#eb4351';c.fillText('APC',0,-5);
  c.font='4px Arial';c.fillStyle='#d2d5d8';c.fillText('by Schneider Electric',0,1.6);
  c.font='bold 5px Arial';c.fillText('Basic Rack PDU',0,12.3);
 });
 const rating=!dense&&print(42,76,7,c=>{
   c.fillStyle='#292c31';c.fillRect(0,0,42,76);
   c.translate(21,38);c.rotate(Math.PI/2);c.textAlign='left';c.fillStyle='#e4e6e7';
   c.font='bold 6.8px Arial';c.fillText('AP7553',-33,-10);
   c.font='4.3px Arial';c.fillText('230 V~   32 A   50/60 Hz',-33,-2);
   c.fillText('20 × C13        4 × C19',-33,5);
   c.fillText('32 A MAX TOTAL',-33,12);
 });
 const breakers=!dense&&print(46,60,7,c=>{
  c.fillStyle='#22252b';c.fillRect(0,0,46,60);c.fillStyle='#eceded';c.textAlign='center';
  c.font='bold 5px Arial';
  for(const i of [0,1]){c.fillText('I',13+20*i,9);c.fillText('O',13+20*i,47);c.fillText('16 A',13+20*i,55)}
 });
 for(const side of xe){
  const x=side*272,g=Xe(parent,x,0,-544),a=side<0,feed=a?'A':'B';
  const tape=a?'#266394':'#bf651e';
  const wireNums=a?[1,2]:[4,3];
  g.name=(dense?'0U 3P / ':'AP7553 / ')+feed;
  // Folded case, end caps, channel seams and rear mounting buttons.
  sl(g,faceGeo,coat,0,0,3);
  C(g,coat,0,middle,46.25,55.8,2*halfHeight,1.5);
  for(const d of xe){
   C(g,coat,d*27.25,middle,25,1.5,2*halfHeight-1,43.9,.48);
   C(g,edge,d*26.56,middle,3.8,1.15,2*halfHeight-2,1.38,.29);
   C(g,shadow,d*27.98,middle,40,.14,2*halfHeight-4,.89);
   C(g,edge,0,middle+d*(halfHeight-.25),25,55.94,1.5,44,.32);
   for(const y of [middle-halfHeight+29,914])screw(g,d*19,y,2.6);
   for(const y of [-594,-132,76,538])yt(g,shadow,d*14.5,y,2.97,1.62,.2,'z',10);
   const py=middle+(halfHeight-117)*d;
   C(g,edge,side*10,py,47.72,31,48,1.52,.45);
   yt(g,metal,side*10,py,48.84,5.2,4,'z',12);
  }
  // Dedicated C13 outlets for the switch feeds. Take the positions from
  // the actual socket list, leaving slots 12 and 13 for the server.
  for(const [u,number] of (dense?[[42,1],[41,2],[40,3]]:[[42,1],[41,4],[40,6]])){
   const {y,big}=slots[number-1];
   if(big)throw Error('交换机电源线需要 C13 插座');
   ports['pdu'+u+feed]={point:[x,y,-544],number};
  }
  for(const [i,{y,big}] of slots.entries()){
   if(dense)ports['outlet'+feed+(i+1)]=[x,y,-544];
   const block=outlets[+big].clone();block.position.y=y;g.add(block);
   if(i===11||i===12){
    const id=wireNums[i-11];
    ports['ac'+id]=[x,y,-544];
    const yy=y+(i===11?-1:1)*37;
    // Service labels belong to this installation, separate from OEM silk.
    const marker=print(43,16,8,c=>{
      c.fillStyle='#e8ecec';c.fillRect(0,0,43,16);c.fillStyle=tape;c.fillRect(0,0,15,16);
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffffff';
      c.font='bold 11.2px Arial';c.fillText(feed,7.5,8.6);
      c.font='bold 8.2px Arial';c.fillStyle='#202930';c.fillText('AC '+id,29,8.5);
    });
    Le(g,marker,0,yy,2.86,43,16,'rear');
   }
  }
  for(const i of [0,1])Le(g,strip[i],21.35,slots[12*i].y+19-stripHeight[i]/2,2.915,8,stripHeight[i],'rear');
  Le(g,nameplate,0,-28,2.905,47,74,'rear');
  if(!dense){
   Le(g,rating,0,687,2.905,42,76,'rear');
   // The two branch protectors sit on a raised enclosure at the head.
   C(g,coat,0,848,-16.7,55,104,39.5,1.32);
   C(g,edge,0,848,-36.9,54.6,103.6,1.2,.45);
   Le(g,breakers,0,839,-37.62,46,60,'rear');
   for(const d of xe){
    const cx=d*10;
    C(g,shadow,cx,841,-39.1,18.8,28,3.6,.75);
    C(g,resin,cx,841,-41.1,15.65,24,2.5,.65);
    C(g,edge,cx,841,-44.5,13.8,19,7.8,1.1).rotation.x=-.22;
    C(g,metal,cx,844.8,-49.4,7.9,1.32,.38);
    for(const y of [803,893])screw(g,d*19.5,y,-38);
   }
  }
  // The input cord is shown only up to its grommet at the overhead tray.
  yt(g,resin,0,948,25,14.6,7,'y',8);
  yt(g,shadow,0,953,25,11.6,4,'y',16);
  sl(g,new ja(9.3,12.4,14,16),resin,0,961,25);
  yt(g,shadow,0,993,25,8.46,54,'y',16);
  yt(g,resin,0,1020,25,14.75,4.9,'y',16);
 }
 return ports;
}
// C14 male cord connector. At full engagement the stop is at local z=0,
// the 15 mm shroud is inside the PDU and the 9.5 mm jacket starts at z=-52.
function pduPlug(parent){
 if(pduPlug.model){
   const copy=pduPlug.model.clone();parent.add(copy);return copy;
 }
 const g=new Oe(),shell=kt(0x26292e,.07,.51),grip=kt(0x34373d,.07,.51),
  dark=kt(0x15171b,.07,.51),nickel=kt(0xc3bda9,.63,.38);
 const nose=pduProfile(28.76,20.76,6.64,1.69);
 nose.holes.push(pduProfile(24.3,16.32,6.04,1.48,true));
 pduPart(g,nose,shell,-.12,15,.1);
 for(const x of [-7,0,7]){
  const y=x?2:-2,z=x?12:13.45;
  C(g,nickel,x,y,(z-.2)*.5,2,4,z+.2,.22);
 }
 // Moulded shoulder, a rounded taper to the heel, and paired grip ribs.
 const loops=[[0,14.5,11.48,2.4],[1.7,14.5,11.48,2.4],[2.5,14.05,11.14,2.55],
   [4.9,13.85,10.83,2.6],[12.1,13.72,10.72,2.7],[24.8,12.07,9.75,3.55],
   [27.1,11.75,9.5,3.7],[27.6,12.25,9.9,3.9],[29.3,12.25,9.9,3.9],
   [30.4,11.48,9.22,4.2],[32.5,7.6,7.45,6.6]];
 const verts=[],indices=[],n=16;
 for(const [i,[z,w,h,r]] of loops.entries()){
   for(let j=0;j<n;j++){
    const q=Math.floor(j/4),angle=(q+(j%4)/3)*Math.PI/2;
    const k=i*n+j,l=i*n+(j+1)%n;
    verts.push((q===0||q===3?1:-1)*(w-r)+r*Math.cos(angle),
      (q<2?1:-1)*(h-r)+r*Math.sin(angle),-z);
    if(i)indices.push(k-n,k,l,l,l-n,k-n);
   }
 }
 for(let j=1,u=(loops.length-1)*n;j<n-1;j++)indices.push(0,j,j+1,u,u+j+1,u+j);
 const body=new Ye();body.setAttribute('position',new Fe(new Float32Array(verts),3));
 body.setIndex(indices);body.computeVertexNormals();sl(g,body,shell,0,0,0);
 for(const d of xe){
  for(let j=0;j<7;j++){
   const z=14.2+j*1.5;
   yt(g,grip,0,d*(10.74-(z-12.1)*.076),-z,.36,14.6,'x',8);
  }
  C(g,grip,d*13.94,0,-8.53,.4,11.94,6.68,.18);
 }
 function boot(begin,end,r1,r2,material){
  sl(g,new ja(r1,r2,end-begin,18),material,0,0,-(begin+end)*.5).rotation.x=Math.PI/2;
 }
 boot(31.4,52,5.9,4.91,dark);
 for(let j=0;j<5;j++){
  const z=32+j*4.12,r=7.46-j*.49;
  boot(z,z+3.25,r,r-.34,shell);
  if(j!==4)for(const d of xe){
   const v=d*(r-1.24);
   C(g,shell,j%2?v:0,j%2?0:v,-z-3.66,j%2?1.48:3.25,j%2?3.25:1.48,1.16);
  }
 }
 Fo(g);pduPlug.model=g;const result=g.clone();parent.add(result);return result;
}
