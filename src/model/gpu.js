// PB-11133-001, figures 3–6. Card origin is 134 mm forward of the rear bracket.
const bridgePositions=[-95.55,-39.55,16.45],bridgeKey=['A','B','C'];
// P3651 underside, IT Creations 157932 view 3. Pitch estimated from the 40.64 mm socket span.
// Each row gives first/last board edge, first pad centre and pad count. Both faces share these datums.
const nvPitch=.60,nvBanks=[[-21,-2.74,-20.10,28],[-.86,21,.30,34]],nvHalf=.83;
const pairOf=index=>Math.floor((index-1)/2);
function linkName(index){
 const pair=Math.floor((index-1)/3);
 return 'GPU '+(2*pair+1)+' / '+(2*pair+2)+' · 桥 '+bridgeKey[(index-1)%3];
}
// The small grilles at the inlet and outlet are not the heat exchanger.
// The same open, longitudinal passages are used in the server and on the mat.
function h100Channels(g){
 const graphite=kt(0x29292e,.37,.62);
 for(let j=0;j<69;j++)C(g,graphite,-6.43,-35.7+j*1.19,-35.5,22.50,.24,158.86);
 for(const z of [-114,-82,-18,42.9])C(g,graphite,-17.76,5,z,.16,81.68,1.45);
}
function passiveH100(g,edge,kit=null){
 // NVIDIA P1010, PB-11133 figures 3–6. Cover and bracket from IT Creations 900-21010-0000-000, photos 1–5.
 const gold=kt(0xd8c29e,.59,.34),graphite=kt(0x36363b,.35,.5),fin=kt(0x494a4e,.35,.5),plate=kt(0xb4b0ab,.63,.37);
 const left=-19.2,split=5.8,right=18.35,bottom=-42.35,top=55.55;
 // Recesses are cut into the shell. Hollow rings share the existing metal finishes.
 const circle=(x,y,r,n=12)=>Array.from({length:n},(_,j)=>{
  const a=j*2*Math.PI/n;return [x+r*Math.cos(a),y+r*Math.sin(a)];
 });
 function ring(mat,x,y,z,profile,axis='z',count=12){
  const vertices=[],indices=[],section=circle(0,0,1,count);
  for(const [r,h] of profile)for(const [j,[u,v]] of section.entries()){
   const radius=Array.isArray(r)?r[j]:r;
   vertices.push(radius*u,radius*v,h);
  }
  for(let k=0;k<profile.length-1;k++)for(let j=0;j<count;j++){
   const a=k*count+j,b=k*count+(j+1)%count;
   indices.push(a,a+count,b,b,a+count,b+count);
  }
  const geo=new Ye();geo.setAttribute('position',new he(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  const m=sl(g,geo,mat,x,y,z);m.rotation.y=axis==='x'?Math.PI/2:axis==='rear'?Math.PI:0;
 }
 const path=(pts,cut=false)=>{
  const p=cut?new Gs():new Zs();
  pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p;
 };
 const rect=(x,y,w,h,d=.4)=>path([[x+d,y],[x+w-d,y],[x+w,y+d],[x+w,y+h-d],[x+w-d,y+h],[x+d,y+h],[x,y+h-d],[x,y+d]],true);
 const rounded=(x,y,w,h,r)=>{
  const p=new Gs(),u=x+w,v=y+h;
  p.moveTo(x+r,y);p.lineTo(u-r,y);p.quadraticCurveTo(u,y,u,y+r);
  p.lineTo(u,v-r);p.quadraticCurveTo(u,v,u-r,v);p.lineTo(x+r,v);
  p.quadraticCurveTo(x,v,x,v-r);p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);
  p.closePath();return p;
 };
 const solid=(shape,depth,mat,x=0,y=0,z=0)=>sl(g,new vs(shape,{depth,bevelEnabled:false,curveSegments:4}),mat,x,y,z);
 // UVs in physical millimetres keep the two stamped surfaces aligned across the end cap and lower step.
 const finish=hi(268,196,4,c=>{
  let seed=21010;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const wash=(y,colors)=>{
   const grad=c.createLinearGradient(0,y+26,268,y+90);
   colors.forEach((col,k)=>grad.addColorStop(k/(colors.length-1),col));
   c.fillStyle=grad;c.fillRect(0,y,268,98);
  };
  wash(0,['#d3bc98','#decaab','#e1ceb0','#d7bf9b','#d5bd98']);
  wash(98,['#36363b','#393a3f','#333339','#323238','#36363b']);
  const pixels=c.getImageData(0,0,1072,784),a=pixels.data;
  for(let i=0;i<a.length;i+=4){
   const grain=(rnd()-.5)*(i<a.length/2?8:6);
   for(let j=0;j<3;j++)a[i+j]+=grain;
  }
  c.putImageData(pixels,0,0);
  // Rolled edges and fine directional grain, kept off the unlettered gold field.
  for(const [y,color] of [[.5,'#e6d6bc'],[97.1,'#c9b38f'],[98.4,'#4d4e55'],[195.15,'#25252a']]){
   c.fillStyle=color;c.fillRect(0,y,268,.36);
  }
  for(let j=0;j<74;j++){
   c.fillStyle=j%2?'rgba(98,99,105,.048)':'rgba(13,13,17,.045)';
   c.fillRect(8+rnd()*165,109+rnd()*83,58+rnd()*39,.18);
  }
  for(let i=0;i<320;i++){
   c.fillStyle=rnd()>.5?'rgba(244,224,190,.09)':'rgba(130,111,92,.065)';
   c.fillRect(rnd()*240,rnd()*98,14+rnd()*65,.13);
  }
 });
 finish.metalness=.49;finish.roughness=.39;
 const side=(points,x,thick,mat,band,wells=[])=>{
  const face=path(points);
  for(const [z,y] of wells)face.holes.push(path(circle(z,y,2.59,16),true));
  const mesh=solid(face,thick,band==null?mat:finish,x);
  mesh.rotation.y=-Math.PI/2;
  if(band!=null){
   const {position,normal,uv}=mesh.geometry.attributes;
   for(let k=0;k<position.count;k++){
    // A sidewall cannot sample the decal beside the flat face at a grazing angle.
    if(Math.abs(normal.getZ(k))<.5)uv.setXY(k,.78,1-(band+46)/196);
    else uv.setXY(k,(position.getX(k)+134)/268,1-(band+.62+(top-position.getY(k))*.993)/196);
   }
  }
 };
 const contour=(a,b,lo,hi)=>[[a,hi],[b,hi],[b,lo],[25.95,lo],[23.9,lo+3.55],[8.5,lo+3.55],[6.45,lo],[a,lo]];
 // The side shell is unprinted. A stepped relief below it clears the PCIe retaining hook.
 side(contour(-133.45,133.65,bottom+.18,top-.18),left+1.27,1.27,gold,0);
 if(!kit){
  h100Channels(g);
  // A thin cold plate borders the channel on the PCB side only.
  C(g,fin,5.31,5,-35.5,.98,81.95,159);
 }
 // A single skin wraps the end of the black carrier. The internal web stops
 // before the rear windows so the recessed fins remain visible through them.
 const wells=[-125.4,-67.5,-11.4,44.5,113.4].flatMap(z=>[-37.35,50.83].map(y=>[z,y]));
 if(kit)g=kit.back;
 side(nvWindows(contour(-133.45,133.65,bottom,top),nvPocket.y),right,1.12,graphite,98,wells);
 if(!kit){
 const core=contour(-133.45,65,bottom,top);
 side(nvWindows(core,nvPocket.y),right-1.12,right-1.12-nvPocket.x,graphite);
 side(core,nvPocket.x,nvPocket.x-split,graphite);
 for(const y of [top-.71,bottom+.71])C(g,graphite,11.52,y,128.29,11.44,1.42,10.7);
 for(const y of [top-.71,bottom+.71])C(g,graphite,11.52,y,93.96,11.44,1.42,57.93);
 for(const d of xe)vh(g,ps,1.76,[[10,42+3*d,65],[9.45,40+3*d,83],[10.55,42+3*d,107],[11,42+3*d,123.5]]);
 for(const [a,b,z] of [[-40.75,38.9,133.5],[38.9,45.1,130.25],[45.1,53.75,133.5]])C(g,Ae,6.13,(a+b)/2,(122.9+z)/2,.73,b-a,z-122.9);
 }else g=kit.pcb;
 // Join the 1.54 mm mask to the shared x16 edge, without filling either key.
 // The slot end wall tops out at -48.94, below the bridge to the retaining tab.
 const board=kt(0x15191b,.15,.49);
 const tab=[[-87.39,-42.17],[6.45,-42.17],[6.45,-46.64],[6.56,-47.06],[6.9,-47.34],[7.28,-47.4],[11.93,-47.4],[12.25,-47.69],[12.25,-51.64],[11.04,-53.43],[7.21,-53.43],[6.98,-53.2],[6.98,-50.42],[6.84,-49.99],[6.45,-49.8],[.78,-49.8],[.43,-49.41],[.43,-47.56],[.16,-46.94],[-.43,-46.54],[-1.29,-46.42],[-2.13,-46.54],[-2.78,-46.94],[-3.09,-47.18],[-87.39,-47.18]];
 side(tab,14.27,1.54,board);
 xh(g,edge,13.5,-46);
 // Rounded corrugations terminate at the rolled side edge instead of cutting
 // through the flat cover. One indexed strip per run, with no per-rib objects.
 function flutes(start,stop,y,dir){
  const count=Math.round((stop-start)/2.18),span=stop-start,w=span/count;
  C(g,gold,-6.065,y-dir*.89,(start+stop)/2,23.73,1.42,span);
  const n=count*3,geo=new gn(span,25,n,2),{position:p,normal:v}=geo.attributes;
  const across=dir<0?[left,left+.31,split]:[split,left+.31,left];
  for(let j=0;j<p.count;j++){
   const row=Math.floor(j/(n+1)),col=j%(n+1),u=col%3;
   const roll=across[row]===left,dx=roll?0:[0,-.37,.37][u];
   const px=(Math.floor(col/3)+[0,.29,.71][u])*w-span*.5;
   p.setXYZ(j,px,dir*(across[row]+6.7),roll||!u ? -.18 : .107);
   v.setXYZ(j,dx,roll?-dir*.56:0,Math.sqrt(1-dx*dx-(roll ? .3136 : 0)));
  }
  // Close the scalloped edge at the black carrier. Both ends and every
  // valley land on the sheet at -0.18, including the two step transitions.
  const lip=[],at=dir>0?0:2*(n+1),order=dir>0?[0,1,2,0,2,3]:[2,1,0,3,2,0];
  for(let k=at;k<at+n;k+=3){
   for(const j of order)
    lip.push(p.getX(k+j),p.getY(k+j),p.getZ(k+j));
  }
  const trim=new Ye();trim.setAttribute('position',new he(lip,3));trim.computeVertexNormals();
  for(const sheet of [geo,trim])sl(g,sheet,gold,-6.7,y,(start+stop)/2).rotation.set(-dir*Math.PI/2,0,-dir*Math.PI/2);
 }
 if(kit)g=kit.duct;
 flutes(-133.45,133.65,top,1);
 flutes(-133.45,6.45,bottom,-1);flutes(25.95,133.65,bottom,-1);
 side([[6.45,bottom+.18],[8.5,bottom+3.73],[23.9,bottom+3.73],[25.95,bottom+.18],
       [25.95,bottom+1.60],[23.9,bottom+5.15],[8.5,bottom+5.15],[6.45,bottom+1.60]],split,23.73,gold);
 // The spine is trimmed around all three removable covers.
 const spine=hi(267,12.5,7,c=>{
  c.fillStyle='#34343a';c.fillRect(0,0,267,12.5);
  const print=(s,x,y,h,color)=>{c.fillStyle=color;c.font='bold '+h+'px Arial,sans-serif';c.fillText(s,x,y)};
  print('H100',2.15,7.55,3.25,'#eadbbc');
  for(const z of bridgePositions)print('NVLINK',z+128.7,10.76,2.42,'#92949c');
  c.fillStyle='#eadbbc';c.fillRect(234.3,2.67,5.5,6.02);
  const eye=()=>{
   c.beginPath();c.moveTo(230.97,5.32);c.bezierCurveTo(233.66,2.46,236.64,3.29,238.78,5.3);
   c.bezierCurveTo(236.3,8.36,233.62,8.07,232.72,5.63);c.quadraticCurveTo(234.49,3.76,236.73,5.54);
   c.moveTo(230.97,5.32);c.quadraticCurveTo(234.19,10.66,239.45,6.56);c.stroke();
  };
  c.strokeStyle='#eadbbc';c.lineWidth=.59;eye();c.save();c.beginPath();c.rect(234.3,2.67,5.5,6.02);c.clip();
  c.strokeStyle='#34343a';eye();c.fillStyle='#34343a';c.beginPath();c.moveTo(234.3,5.06);c.lineTo(235.27,6.58);
  c.lineTo(234.3,6.21);c.fill();c.restore();
  print('NVIDIA',240.72,8.22,6.48,'#eadbbc');
 });spine.metalness=.24;
 nvSpine(g,spine,path,kit?17.20:undefined);
 if(kit)g=kit.pcb;
 nvFingers(g,path,solid);
 // ETB 699-21010-0200-600, bottom and angle views. The six-lobed
 // recesses open into the screw heads, with the dark seat visible below.
 function drive(mat,x,y,z,axis,phase,depth){
  // Split the socket wall from the crown so the rim keeps its sharp normal.
  const bit=Array.from({length:24},(_,j)=>[1.10,.83,.83,1.10][(phase+j)%4]);
  ring(mat,x,y,z,[[bit,0],[bit,depth]],axis,24);
  ring(mat,x,y,z,[[bit,depth],[1.64,depth],[1.96,depth-.17],[1.96,0]],axis,24);
 }
 for(const [z,y] of wells){
  if(kit)g=kit.back;
  ring(We,right,y,z,[[1.92,-.61],[2.27,-.52],[2.42,-.16],[2.59,0]],'x',16);
  if(kit)g=kit.screw('rim',right-.45,y,z);
  yt(g,ps,right-.54,y,z,2.27,.18,'x',12);
  drive(graphite,right-.45,y,z,'x',z*y>0?1:3,.32);
 }
 if(kit)g=kit.back;
 // Model and firmware labels on an in-service P1010, with no unit serial number.
 const label=hi(31,19,15,c=>{
  for(const [x,y,w,h] of [[.74,.72,29.34,10.74],[.87,12.64,17.98,5.91]]){
   c.beginPath();c.roundRect(x,y,w,h,.87);c.fillStyle='#2a2b30';c.fill();
   c.lineWidth=.09;c.strokeStyle='#606067';c.stroke();
  }
  c.fillStyle='#7a7a82';c.fillRect(.1,.18,3.4,.15);c.fillRect(.1,.18,.16,3.53);
  c.fillStyle='#a6a9b1';
  let x=1.46;
  for(let j=0;x<29.37;j++){
   const w=.08+(j*j*19+j*13)%7*.035;
   c.fillRect(x,1.11,w,3.27);x+=w+.085+(j%4)*.044;
  }
  c.font='1.51px Arial';c.fillText('MODEL: P1010',1.62,6.41);
  c.fillText('NVIDIA CORP.',1.62,8.44);c.fillText('SANTA CLARA',18.42,8.44);
  c.fillText('900-21010-0000-000',1.62,10.54);c.fillText('MADE IN CHINA',17.82,10.54);
  c.font='1.53px monospace';c.fillText('699-21010-0200-600',2.04,15,15.6);
  c.fillText('Vbios:96.00.30.00.01',2.04,17.29,15.6);
 });
 // Keep the original backplate grain and reflections between the two stickers.
 label.alphaTest=.4;
 const sticker=sl(g,new gn(31,19),label,right+.03,23.02,-122.82);
 sticker.rotation.set(0,Math.PI/2,-Math.PI/2);
 // Certification ink sits upside down when viewed from the gold side.
 const markings=hi(43,21,18,c=>{
  c.fillStyle='#36363b';c.fillRect(0,0,43,12.4);
  c.strokeStyle=c.fillStyle='#8b8b94';c.lineWidth=.24;
  const text=(str,x,y,h,w)=>{c.font='bold '+h+'px Arial';c.fillText(str,x,y,w)};
  const line=(...q)=>{c.beginPath();for(let i=0;i<q.length;i+=2)c.lineTo(q[i],q[i+1]);c.stroke()};
  const arc=(x,y,r,a=0,b=2*Math.PI)=>{c.beginPath();c.arc(x,y,r,a,b);c.stroke()};
  text('UK',.63,2.98,3.06,4.74);text('CA',.63,5.37,3.06,4.74);
  arc(8.75,2.99,2.19);line(7.05,2.44,8.75,4.38,10.47,2.44,8.75,3.21,8.75,1.1);
  c.lineWidth=.68;for(const x of [14.14,18.41])arc(x,2.97,2.11,1.22,5.06);
  line(16.4,2.97,18.82,2.97);c.lineWidth=.24;
  text('KC',20.32,5.43,5.36,3.55);arc(26.4,3.14,1.97);text('R',25.52,4.04,2.75,1.8);
  arc(30.85,2.33,1.75);text('UL',29.67,2.91,1.79,2.4);
  text('LISTED',29.05,5.28,1.28,4.19);text('FCC',34.14,3.66,4.02,5.8);
  c.strokeRect(.86,6.83,6.1,4.09);c.strokeRect(1.28,7.18,5.23,3.36);text('VCCI',1.67,9.66,2.01,4.32);
  arc(10.3,8.88,2.11);arc(10.3,8.88,2.5,.56,3.66);text('10',9.05,9.69,2.27,2.47);
  text('D33088',13.43,9.01,1.43,5.48);text('RoHS',13.84,10.68,1.58,5.04);
  text('CAN ICES-003(B) / NMB-003(B)',19.32,10.77,1.2,15.69);
  text('I.T.E.   ACCESSORY',20.48,7.15,1.38,11.42);
  line(36.33,5.39,39.5,5.39,38.99,9.38,36.9,9.38,36.33,5.39);
  line(35.2,4.61,40.54,9.8);line(40.54,4.61,35.2,9.8);c.fillRect(35.45,10.21,4.89,.85);
  // Unmasked laminate and paired dots just below the long contact bank.
  // Use the free lower band of this atlas, keeping the existing draw count.
  c.fillStyle='#15191b';c.fillRect(0,12.4,43,8.6);
  c.translate(.425,19);c.scale(.5,1);
  c.fillStyle='#59402b';c.fillRect(0,-3,84.3,3);
  c.fillStyle='#c6ac71';c.fillRect(0,0,84.3,1.30);
  c.fillStyle='#705330';c.fillRect(13.1,0,71.2,.61);
  for(let j=0;j<71;j++){
   const u=pciePinZ[11+j]-pcieKey+12.15;
   c.fillStyle='#dfbd70';c.fillRect(u-.28,0,.56,.11);
   if(j%4<2){
    c.fillStyle='#e3bc6e';c.fillRect(u-.39,.07,.78,.49);
    c.fillStyle='#876837';c.fillRect(u-.11,.24,.22,.17);
   }else{
    c.fillStyle='#c8944f';c.fillRect(u-.10,.24,.20,.17);
   }
  }
 });
 markings.metalness=.15;markings.roughness=.49;markings.polygonOffset=false;
 if(kit){
  g=kit.duct;
  C(g,graphite,11.50,bottom+.075,-110.43,11.4,.15,45);
 }
 const underside=sl(g,new gn(43,kit?11.28:12),markings,kit?11.50:12.075,bottom-.025,-110.43);
 underside.rotation.set(Math.PI/2,0,-Math.PI/2);
 const inkUV=underside.geometry.attributes.uv;
 for(let k=0;k<4;k++)inkUV.setY(k,(9+12*inkUV.getY(k))/21);
 // UVs belong to this H100 only. Keep the shared substrate and all
 // contact vertices intact, with no extra surface over the thin plating.
 if(kit)g=kit.pcb;
 const tabFace=g.children.find(m=>m.geometry===pcieShapes.get('notch'));
 tabFace.geometry=tabFace.geometry.clone();tabFace.material=markings;
 const {position,normal,uv}=tabFace.geometry.attributes;
 for(let k=0;k<uv.count;k++){
  if(Math.abs(normal.getX(k))<.5)uv.setXY(k,.5,6.5/21);
  else uv.setXY(k,(.425+(position.getZ(k)-pcieKey+12.15)*.5)/43,(position.getY(k)+55)/21);
 }
 // IT Creations P1010, views 0/1. The folded grille vanes end in
 // open space. There is no sheet across either end of the fin channels.
 if(kit)g=kit.duct;
 for(const d of xe){
  // A folded return angles into the rear duct behind the bracket.
  if(d<0){
   const fold=path([[5.24,-133.35],[5.8,-133.35],[5.8,-121.57],[1.13,-121.57],[1.13,-124.1],[5.24,-129.6]]);
   solid(fold,94.70,We,0,53.95).rotation.x=Math.PI/2;
  }else for(const [lo,hi] of [[-40.75,38.88],[45.12,53.95]])
   C(g,We,5.5025,(hi+lo)/2,127.46,.525,hi-lo,11.78);
  const blade=d<0&&new vs(path([[-17.93,-131.54],[5.24,-131.54],[5.24,-129.6],
   [1.13,-124.1],[1.13,-121.57],[-17.93,-121.57]]),{depth:.27,bevelEnabled:false});
  for(let j=0;j<18;j++){
   const y=-38.2+j*5.27,relief=d>0&&j===15;
   const clipped=d<0&&j===16,lo=clipped?-13.68:-17.93,x=clipped?1.1:relief?3.02:5.24;
   if(d<0&&!clipped)sl(g,blade,We,0,y+.135,0).rotation.x=Math.PI/2;
   else C(g,We,(x+lo)/2,y,d*126.555,x-lo,.27,9.97);
   C(g,fin,(x+lo)/2,y,d*131.62,x-lo,.27,.16);
   if(relief)C(g,We,4.3925,y,125.91,2.745,.27,8.68);
  }
 }
 // The clip straddles a small cut-out in the end cap. The main openings are 6.60 deep.
 const end=path([[5.8,bottom],[right,bottom],[right,top],[5.8,top],[5.8,45.1],[6.62,45.1],[6.62,52.18],[17.15,52.18],[17.15,31.83],[6.62,31.83],[6.62,38.9],[5.8,38.9]]);
 for(const [y,h] of [[-40.15,3.35],[-33.45,24.3],[-5.40,34.15]])end.holes.push(rounded(7.35,y,9.5,h,.73));
 // Two tapped holes between the vents, recessed below the end face.
 for(const y of [-35.13,-7.26]){
  const x=9.32;
  end.holes.push(path(circle(x,y,1.46,16),true));
  const thread=[];
  for(let j=0;j<5;j++)thread.push([1.19,-2.96+.52*j],[1.05,-2.7+.52*j]);
  thread.push([1.1,-.28],[1.46,.008]);
  ring(fin,x,y,133.76,thread,'z',16);
  yt(g,ps,x,y,130.72,1.34,.2,'z',16);
 }
 if(kit){
  // Leave an open saddle so the captive socket lifts with the board.
  const sill=path([[5.8,bottom],[17.23,bottom],[17.23,31.74],[5.8,31.74]]);
  sill.holes.push(...end.holes);solid(sill,1.32,graphite,0,0,132.44);
 }else solid(end,1.32,graphite,0,0,132.44);
 for(let j=0;j<14;j++){
  const y=-32.92+4.73*j;
  if(y>-9.2&&y<-5.6)continue;
  C(g,We,11.96,y,126.95,9.53,.31,7.58);
 }
 if(kit)g=kit.pcb;
 C(g,ps,11.92,42,125.84,10.2,20.04,4.68);
 const socket=path([[6.82,31.98],[17.02,31.98],[17.02,52.02],[6.82,52.02]]);
 for(let j=0;j<6;j++)for(const d of xe){
  const x=10.82+1.5*d,y=34.5+j*3,q=hpwrKey(d,j);
  socket.holes.push(path([[x-1.27,y-1.27*q],[x+1.27,y-1.27*q],[x+1.27,y+.62*q],[x+.62,y+1.27*q],[x-1.27,y+1.27*q]],true));
  C(g,Ns,x,y,130.28,.64,.64,4.2);
 }
 socket.holes.push(rect(13.98,37.3,1.98,9.4,.16));
 C(g,ps,14.97,42,129.255,1.95,9.13,2.15);
 for(let j=0;j<4;j++)C(g,Ns,14.77,39+j*2,132.33,.30,.30,4);
 solid(socket,6.6,kt(0x45454b,.35,.5),0,0,128.18);
 // Ramp and vertical catch face, in the seated plug's coordinates.
 hpwrProfile(Xe(g,12,42,146),[[-5.16,-14.17],[-6.38,-14.17],[-6.38,-13.77],[-5.16,-12]],0,3.15,We);
 // One formed steel bracket. The drawn rim wraps around four corner screws.
 if(kit)g=kit.bracket;
 const outlet=()=>{
  const p=new Gs();
  p.moveTo(-17.58,-31.67);p.lineTo(-17.58,43.45);
  p.quadraticCurveTo(-17.58,44.35,-16.65,44.35);p.lineTo(-15.94,44.35);
  p.quadraticCurveTo(-13.04,44.35,-13.04,47.23);p.lineTo(-13.04,48.5);
  p.quadraticCurveTo(-13.04,49.37,-12.14,49.37);p.lineTo(.3,49.37);
  p.quadraticCurveTo(1.17,49.37,1.17,48.5);p.lineTo(1.17,47.23);
  p.quadraticCurveTo(1.17,44.35,4.02,44.35);p.lineTo(5.08,44.35);
  p.quadraticCurveTo(5.91,44.35,5.91,43.45);p.lineTo(5.91,-31.67);
  p.quadraticCurveTo(5.91,-32.54,5.08,-32.54);p.lineTo(4.02,-32.54);
  p.quadraticCurveTo(1.17,-32.54,1.17,-35.41);p.lineTo(1.17,-36.54);
  p.quadraticCurveTo(1.17,-37.41,.3,-37.41);p.lineTo(-12.14,-37.41);
  p.quadraticCurveTo(-13.04,-37.41,-13.04,-36.54);p.lineTo(-13.04,-35.41);
  p.quadraticCurveTo(-13.04,-32.54,-15.94,-32.54);p.lineTo(-16.65,-32.54);
  p.quadraticCurveTo(-17.58,-32.54,-17.58,-31.67);p.closePath();return p;
 };
 const bracket=path([[-19.75,55.34],[19.75,55.34],[19.75,-44.56],[18.06,-46.25],[16.8,-46.25],[16.8,-54.18],[16.63,-54.87],[16.01,-55.49],[15.28,-55.65],[6.59,-55.65],[5.83,-55.48],[5.25,-54.91],[5.1,-54.18],[5.1,-48.36],[.98,-44.02],[.47,-43.72],[-.47,-43.72],[-.98,-44.02],[-5.1,-48.36],[-5.1,-54.18],[-5.25,-54.91],[-5.83,-55.48],[-6.59,-55.65],[-15.28,-55.65],[-16.01,-55.49],[-16.63,-54.87],[-16.8,-54.18],[-16.8,-46.25],[-18.06,-46.25],[-19.75,-44.56]]);
 bracket.holes.push(rounded(-18.33,-38.17,24.85,88.52,2.67));
 const ears=[-15.95,4.02].flatMap(x=>[-35.41,47.22].map(y=>[x,y]));
 solid(bracket,1.08,plate,0,0,-134.53);
 const surround=rounded(-18.66,-38.39,25.44,88.99,2.89);
 const frame=path(surround.getPoints(3).slice(0,-1));frame.holes.push(outlet());
 // The fasteners go through the pressed surround, inside the large
 // opening of the backing sheet. Nested holes on the backing would close it.
 if(kit)for(const [x,y] of ears)frame.holes.push(path(circle(x,y,1.45),true));
 const stamp=new vs(frame,{depth:.76,bevelEnabled:true,bevelSegments:1,bevelThickness:.15,bevelSize:.18,curveSegments:3});
 sl(g,stamp,plate,0,0,-134.69);
 for(const [x,y] of ears){
  if(kit)g=kit.screw('ear',x,y,-134.96);
  yt(g,Be,x,y,-134.89,2.29,.14,'z',16);
  C(g,je,x,y,-134.97,2.35,2.35,.02);
  drive(plate,x,y,-134.96,'rear',x*y>0?2:1,.23);
 }
 // The two open slots align with the existing case screws at x ±10, z −137.3.
 if(kit)g=kit.bracket;
 const bend=[];
 for(const r of [1.59,.51])for(let k=0;k<=6;k++){
  const a=Math.PI*(r>1?k:6-k)/12;
  bend.push([135.04-r*Math.cos(a),55.34+r*Math.sin(a)]);
 }
 // IT Creations P1010, top and exhaust views. The backplate-side corner
 // is relieved at the bend and the oblong hole sits toward the gold shell.
 const shoulder=14.48;
 solid(path(bend),shoulder+19.75,plate,-19.75).rotation.y=Math.PI/2;
 const flange=path([[-19.75,135.04],[shoulder,135.04],[shoulder,138.39],
  [14.62,139.08],[15.02,139.68],[15.62,140.08],[16.31,140.22],
  [19.16,140.22],[19.58,140.39],[19.75,140.81],[19.75,143.58],[19.13,144.2],[12.63,144.2],[12.05,143.62],[12.05,137.3],[11.89,136.52],[11.45,135.85],[10.78,135.41],[10,135.25],[9.22,135.41],[8.55,135.85],[8.11,136.52],[7.95,137.3],[7.95,143.62],[7.37,144.2],[-7.37,144.2],[-7.95,143.62],[-7.95,137.3],[-8.11,136.52],[-8.55,135.85],[-9.22,135.41],[-10,135.25],[-10.78,135.41],[-11.45,135.85],[-11.89,136.52],[-12.05,137.3],[-12.05,143.62],[-12.63,144.2],[-19.13,144.2],[-19.75,143.58]]);
 flange.holes.push(rounded(-6.15,136.99,5.9,4.12,2.04));
 solid(flange,1.08,plate,0,55.85,0).rotation.x=-Math.PI/2;
}
function buildLinks(parts){
 // H100 PB-11133-001 p. 9, 900-53651-0000-000. Cover and sockets from IT Creations 157932, views 1–3.
 const lid=kt(0x383639,.38,.49),socket=kt(0x29292e,.14,.62),rim=kt(0xe0b873,.62,.36),dark=kt(0x121216,.14,.62);
 const template=new Oe(),plateNV=kt(0xc8c6c2,.62,.36);
 // A shallow folded lid over the exposed gold-coloured board edge.
 const slab=(w,h,y,depth,cut,mat,bevel)=>{
  const a=w/2,b=h/2,p=new Zs();
  [[-a+cut,-b],[a-cut,-b],[a,-b+cut],[a,b-cut],[a-cut,b],[-a+cut,b],[-a,b-cut],[-a,-b+cut]]
   .forEach(([x,z],i)=>i?p.lineTo(x,z):p.moveTo(x,z));p.closePath();
  const geo=new vs(p,{depth,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});
  sl(template,geo,mat,0,y,0).rotation.x=-Math.PI/2;
 };
 slab(46.9,48.4,4.75,.85,1.04,rim,0);
 // Turned-down edges on the two short sides of the cover.
 for(const s of xe)C(template,lid,s*23.53,5.37,0,.22,1.16,46.36);
 slab(47.1,48.6,5.60,.22,1.1,dark,0);
 slab(47.25,48.75,5.94,.95,1.12,lid,.12);
 const eye=hi(7,5,38,c=>{
  c.fillStyle='#383639';c.fillRect(0,0,7,5);
  c.fillStyle='#232225';c.fillRect(2.75,.35,4,4.3);
  const draw=()=>{
   c.beginPath();c.moveTo(.22,2.33);c.bezierCurveTo(2.2,.04,4.78,.97,6.14,2.31);
   c.bezierCurveTo(4.38,4.16,2.86,4.08,1.67,2.44);c.quadraticCurveTo(2.91,1.21,4.43,2.49);
   c.moveTo(.22,2.33);c.quadraticCurveTo(2.62,5.32,6.28,3.1);c.stroke();
  };
  c.lineWidth=.45;c.strokeStyle='#232225';draw();
  c.beginPath();c.rect(2.75,.35,4,4.3);c.clip();c.strokeStyle='#383639';draw();
  c.fillStyle='#383639';c.beginPath();c.moveTo(2.75,2.08);c.lineTo(3.62,3.06);c.lineTo(2.75,2.8);c.fill();
 });
 eye.metalness=.38;eye.roughness=.49;
 Le(template,eye,18.43,7.026,18.7,7,5,'spine');
 const back=hi(48,46,16,c=>{
  c.fillStyle='#454349';c.fillRect(0,0,48,46);
  c.fillStyle='#727175';c.font='bold 1.65px Arial';c.fillText('NVIDIA',2,12);
  c.font='bold 5.3px Arial';c.fillText('CE',1.8,17.4);
  c.font='bold 2.96px Arial';c.fillText('UK',12.9,14.33);c.fillText('CA',12.9,17.05);
  c.lineWidth=.28;c.strokeStyle='#58565b';c.strokeRect(17.95,11.45,6.35,4.18);c.font='bold 2.01px Arial';c.fillText('VCCI',18.7,14.37);
  c.font='bold 3.8px Arial';c.fillText('FCC',18.05,19.58);
  c.textAlign='right';c.font='1.29px Arial';
  ['MODEL P3651     MADE IN CHINA','NVIDIA CORP.      SANTA CLARA','CAN ICES-003(B)/NMB-003(B)','900-53651-0000-000','699-53651-0500-201'].forEach((s,i)=>c.fillText(s,45.5,12+i*1.55,19.5));
  c.fillStyle='#555459';c.textAlign='left';c.font='bold 2.3px Arial';c.fillText('KC     RoHS',13.7,23.85);
  c.lineWidth=.36;c.beginPath();c.arc(10.24,21.58,2.55,0,Math.PI*2);c.stroke();c.fillText('10',8.92,22.34);
  c.beginPath();c.moveTo(2.4,19.2);c.lineTo(6.5,24.3);c.moveTo(2.4,24.3);c.lineTo(6.5,19.2);c.stroke();c.strokeRect(3.1,19.5,2.73,3.82);c.fillRect(2.5,24.67,3.92,.72);
  c.font='1.4px Arial';c.fillText('R-R-NVA-P3651',9.7,26.15);c.textAlign='right';
  c.fillStyle='#1f1e21';c.fillRect(1.8,27.2,14.1,4.45);
  c.fillStyle='#e6e3df';c.fillRect(22.8,26.8,23.9,12);
  c.fillStyle='#262629';c.font='bold 1.42px monospace';c.fillText('CN-0RWJ7Y',45.9,29.8);c.fillText('P3651',45.9,31.88);
  c.font='bold 1.5px monospace';c.fillText('Made In China',45.9,34.3);c.fillText('DP/N 0RWJ7Y',45.9,36.9);
  for(let i=0;i<21;i++)for(let j=0;j<21;j++)if(!i||j===20||(i*31+j*23+i*j*7)%13<6)c.fillRect(23.7+i*.46,28+j*.46,.47,.47);
  for(const [x,y] of [[3.7,8.2],[44.3,8.2],[3.7,37.6]]){
   c.fillStyle='#956642';c.beginPath();c.arc(x,y,1.07,0,Math.PI*2);c.fill();
   c.fillStyle='#111115';c.beginPath();c.arc(x,y,.91,0,Math.PI*2);c.fill();
  }
 });
 sl(template,new gn(47.8,46.1),back,0,4.71,0).rotation.set(Math.PI/2,0,-Math.PI/2);
 // The lead-in tapers into two independent slots. The middle rib fits the notch in the card.
 const mould=new Zs();
 mould.moveTo(-2.58,-22.24);mould.lineTo(2.58,-22.24);mould.lineTo(2.58,22.24);mould.lineTo(-2.58,22.24);mould.closePath();
 for(const [lo,hiZ] of nvBanks){
  const slot=new Gs(),a=-lo+.72,b=-hiZ-.72;
  slot.moveTo(-1.50,a);slot.lineTo(1.50,a);slot.lineTo(1.50,b);slot.lineTo(-1.50,b);slot.closePath();
  mould.holes.push(slot);
 }
 const housing=new vs(mould,{depth:5.77,bevelThickness:.38,bevelSize:.40,bevelSegments:1});
 const side=hi(44,12,18,c=>{
  for(const sign of xe){
  c.fillStyle='#29292e';c.fillRect(0,0,44,6);
  for(const [,,first,n] of nvBanks)for(let i=0;i<n;i++){
   const u=22-sign*(first+i*nvPitch);
   c.fillStyle='#424146';c.fillRect(u-.16,3.68,.32,1.48);
   c.fillStyle='#111113';c.fillRect(u-.15,3.67,.28,1.39);
  }
  c.fillStyle='#101014';for(const u of [4.2,14.3,28.2,38.3])c.fillRect(u,.07,1.42,1.12);
  c.fillStyle='#766e65';c.font='1.14px monospace';c.fillText('210907',sign<0?3:35,3.22);
   c.translate(0,6);
  }
 });
 side.metalness=.14;side.roughness=.62;
 const pins=hi(1,6,32,c=>{
  c.fillStyle='#111115';c.fillRect(0,0,1,5);
  c.fillStyle='#955a22';c.fillRect(.28,0,.44,5);
  c.fillStyle='#e5a543';c.fillRect(.31,0,.33,5);
  c.fillStyle='#ffd88a';c.fillRect(.35,0,.12,5);
  c.translate(0,5);
  c.fillStyle='#242326';c.fillRect(0,0,1,1);
  c.fillStyle='#999a99';c.fillRect(.21,0,.58,1);
  c.fillStyle='#e2e2db';c.fillRect(.25,.09,.24,.87);
  c.fillStyle='#d4d2c8';c.fillRect(.23,.29,.53,.24);
 });
 pins.metalness=.45;pins.roughness=.37;
 pins.emissiveMap=pins.map;pins.emissive.setHex(0xffe6ae);pins.emissiveIntensity=.22;
 // One bent strip per bank shares a repeated finish. Both spring crests meet the plated faces.
 const section=[[3.94,1.09],[-.41,1.07],[-.85,nvHalf],[-1.12,nvHalf],[-1.60,1.09]];
 for(const d of xe){
  const x=d*20.32;
  sl(template,housing,socket,x,-1.62,0).rotation.x=-Math.PI/2;
  C(template,dark,x,4.425,0,5.16,.60,44.5);
  for(const s of xe){
   const flank=sl(template,new gn(44,5.74),side,x+s*2.992,1.25,0);
   flank.rotation.y=s*Math.PI/2;
   const faceUV=flank.geometry.attributes.uv;
   for(let i=0;i<faceUV.count;i++)faceUV.setY(i,(faceUV.getY(i)+(s<0?1:0))*.5);
   for(const [,,first,n] of nvBanks){
    const z=first+(n-1)*nvPitch/2,w=n*nvPitch;
    const geo=new gn(w,1,1,section.length-1),{position,uv}=geo.attributes;
    section.forEach(([y,r],i)=>{
     for(let j=2*i;j<2*i+2;j++){
      position.setY(j,y);position.setZ(j,1.1-r);uv.setXY(j,uv.getX(j)*n,(1.02+4.96*uv.getY(j))/6);
     }
    });
    geo.computeVertexNormals();
    sl(template,geo,pins,x+s*1.1,0,z).rotation.y=-s*Math.PI/2;
    // Fold each row of gull-wing terminals around the base. Keep both heels on the PCB.
    const heel=s===d?3.12:3.48;
    const foot=new gn(w,1,1,2),footPos=foot.attributes.position,footUV=foot.attributes.uv;
    for(let i=0;i<6;i++){
     footPos.setY(i,i<4?4.695:4.08);footPos.setZ(i,i<2?heel-2.989:0);
     footUV.setXY(i,footUV.getX(i)*n,(.02+.96*footUV.getY(i))/6);
    }
    foot.computeVertexNormals();
    sl(template,foot,pins,x+s*2.989,0,z).rotation.y=s*Math.PI/2;
   }
   // End anchor clips wrap over the moulding and land on the underside of the bridge PCB.
   C(template,socket,x,2.99,s*22.94,4.14,3.46,.68);
   C(template,plateNV,x,1.20,s*22.98,3.31,.22,.90);
   C(template,dark,x,2.98,s*23.36,3.62,3.33,.19);
   C(template,plateNV,x,4.29,s*23.50,2.34,.76,.17);
   C(template,plateNV,x,4.625,s*23.59,2.34,.21,.58);
   yt(template,plateNV,x,-.10,s*22.67,.43,.08,'z',10);
  }
 }
 for(let k=0;k<4;k++)for(let j=0;j<3;j++){
  const x=(Ia[2*k]+Ia[2*k+1])/2+13.5;
  const g=makePart(parts,'bridge-'+(k*3+j+1),x,159.5,-230+bridgePositions[j]);
  g.add(template.clone());
 }
}
function vh(n, t, e, i) {
  const s = new Qa(i.map(([r, o, a]) => new I(r, o, a)));
  n.add(new Kt(new Zr(s, i.length * 2, e, 6), t));
}
