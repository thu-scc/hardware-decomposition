// MCP7Y00-N003 P1, twin 400G, finned OSFP. Coordinates are millimetres
// from the QM9700 cage mouth. Move the supplied parent along local -Z to withdraw.
// Slide tab.position.z from 0 to -4.5 before the axial stroke.
function rackIbPlug(parent){
 const body=Xe(parent),tab=Xe(parent);
 body.name='MCP7Y00-N003 · P1 · 2 × NDR';
 tab.name='OSFP · 800G release';
 tab.userData.joint=true; // Fo must preserve the independent slide.
 const metal=c=>kt(c,.63,.37),poly=c=>kt(c,.08,.54);
 const shell=metal(0xbac1c5),lip=metal(0xdde1e2),edge=metal(0x8a949d);
 const slide=metal(0x777f89),dark=metal(0x434b56),gold=metal(0xe4b75b);
 const boot=poly(0x24292e),rubber=poly(0x14181e),pcb=poly(0x155844);
 const amber=poly(0xeeb329),rib=poly(0xffcf54);
 const ends=[[-4.61,-1.25,-48],[4.61,-1.25,-48]];
 // A rounded loop in XZ. Extrusion runs downwards from the upper surface.
 function outline(s,w,a,b,r,x=0){
  s.moveTo(x-w+r,a);s.lineTo(x+w-r,a);s.quadraticCurveTo(x+w,a,x+w,a+r);
  s.lineTo(x+w,b-r);s.quadraticCurveTo(x+w,b,x+w-r,b);s.lineTo(x-w+r,b);
  s.quadraticCurveTo(x-w,b,x-w,b-r);s.lineTo(x-w,a+r);s.quadraticCurveTo(x-w,a,x-w+r,a);s.closePath();
 }
 function flat(g,s,m,y,t,b=0){
  const geom=new vs(s,{depth:t,curveSegments:5,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:2});
  sl(g,geom,m,0,y,0).rotation.x=Math.PI/2;
 }
 // Split die-cast halves. The edge channels are recessed for the moving
 // stamped latch strips. The lower case and fin crowns span 13.00 mm.
 C(body,shell,0,-2.44,10.15,21.94,7.96,92.7,.3);
 C(body,edge,0,-1.79,33.1,22.49,.25,48.72);
 C(body,shell,0,-4.16,33.1,22.58,4.68,48.72,.19);
 C(body,shell,0,.08,33.1,22.58,3.47,48.72,.16);
 C(body,lip,0,-5.55,-13.73,22.58,1.9,44.94,.18);
 C(body,shell,0,1.835,18.98,22.58,.41,76.06,.11);
 C(body,shell,0,1.57,-5.21,21.94,.24,27.84);
 C(body,edge,0,2.065,17.49,21.65,.08,72.86);
 for(let j=0;j<8;j++){
  const x=(j-3.5)*2.985;
  netSheet(body,lip,x,0,0,[[-19.05,1.86],[-18.74,2.79],[-16.16,5.95],[-15.28,6.5],
    [51.34,6.5],[52.58,6.19],[54.16,4.36],[55.56,3.34],[56.2,1.86]],[],[],1.04,'x');
 }
 // The end guard has four pierced air slots. Its sloped leading edge
 // shields the card without hiding the contact faces from the end view.
 const guard=new Zs();
 outline(guard,11.28,53.54,63.8,.52);
 for(const x of [-7.68,-3.2,3.2,7.68]){
  const cut=new Gs();outline(cut,1.49,54.81,62.37,1.45,x);
  guard.holes.push(cut);
 }
 const roof=new vs(guard,{depth:3.97,curveSegments:5,bevelEnabled:false});
 const v=roof.attributes.position;
 for(let i=0;i<v.count;i++)v.setZ(i,v.getZ(i)*(1-.48*(v.getY(i)-53.54)/10.26));
 roof.computeVertexNormals();
 const cover=sl(body,roof,shell,0,2.01,0);
 cover.rotation.x=-Math.PI/2;cover.scale.y=-1;
 C(body,boot,0,-1.9,57.22,21.9,7.68,.55);
 netSheet(body,lip,0,-6.01,0,[[-8.14,56.8],[8.14,56.8],[8.14,62.48],[7.4,63.21],
   [-7.4,63.21],[-8.14,62.48]],[],[[-5.5,61.42,.72],[5.5,61.42,.72]],.92,'y');
 // 1 mm paddle, 0.60 mm pitch, staggered rows and shared Vcc lands.
 const py=-2.6;
 netSheet(body,pcb,0,py,0,[[-9.385,57.32],[9.385,57.32],[9.385,62.64],[-9.385,62.64]],[],[],1,'y');
 const bevel=netSheet(body,poly(0xc2a668),0,py,0,[[-9.385,62.64],[9.385,62.64],[9.1,62.96],[-9.1,62.96]],[],[],1,'y');
 const p=bevel.geometry.attributes.position;
 for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+(p.getZ(i)>.5?-1:1)*(p.getY(i)-62.64)*.8);
 bevel.geometry.computeVertexNormals();
 for(const d of xe){
  for(let j=0;j<30;j++){
   if(j===15)continue;
   const power=j===14,ground=j<13&&j%3===0||j>16&&j%3===2;
   const x=((power?14.5:j)-14.5)*.6-d*.15,a=58.68,b=62.96-(ground?.55:power?.85:1.4);
   C(body,gold,x,py+d*.5175,(a+b)/2,power?.98:.38,.035,b-a);
  }
  // Two fixed guide shoes and the formed return at the end of the slide.
  C(body,edge,d*10.965,-.89,-4.11,.075,5.22,5.7);
  C(body,edge,d*10.965,-.89,-16.2,.075,5.22,3.15);
  netSheet(tab,slide,d*11.145,0,0,[[-36.06,-2.93],[-33.17,-2.93],[-32.42,-4.53],
    [7.23,-4.53],[8.38,-3.49],[8.38,.68],[7.02,1.47],[-23.74,1.47],
    [-25.54,2.1],[-26.68,3.84],[-26.68,5.38],[-35.97,5.38]],
    [[-11.5,-1.4,7.15,2.55]],[],.24,'x');
  C(body,lip,d*11.065,-1.4,-13.75,.31,1.65,1.72,.1);
  C(tab,dark,d*11.26,-1.49,3.8,.042,5.76,.19);
  yt(body,edge,d*8.98,3.84,-20.62,1.51,.42,'y',16);
  yt(body,lip,d*8.98,4.04,-20.62,1.21,.26,'y',16);
  yt(body,dark,d*8.98,4.18,-20.62,.76,.06,'y',6);
  yt(body,edge,d*9.14,-6.51,-23.32,1.5,.13,'y',16);
  yt(body,dark,d*9.14,-6.6,-23.32,.79,.07,'y',6);
 }
 // End cap, latch bridge and short twin strain relief (drawing option 2).
 C(body,shell,0,1.88,-27.42,21.76,4.16,17.56,.48);
 C(body,edge,0,4.12,-31.08,21.28,.36,9.62,.13);
 C(body,dark,0,3.43,-23.98,21.85,1.89,.87,.23);
 C(body,lip,0,3.29,-22.78,21.87,1.69,1.42,.27);
 C(body,boot,0,-1.15,-38.84,20.77,10.46,5.53,1.5);
 C(body,rubber,0,-1.25,-41.25,19.65,9.47,2.84,1.25);
 for(const [x,y,z] of ends){
  yt(body,boot,x,y,-44.17,4.55,6.92,'z',24);
  for(const at of [-42.92,-44.22,-45.52])yt(body,rubber,x,y,at,4.58,.5,'z',24);
  yt(body,rubber,x,y,z+.55,4.54,.96,'z',24);
  yt(body,boot,x,y,z+.16,4.49,.32,'z',24);
 }
 // Moulded pull loop with a through opening, ribbed flanks and 800G legend.
 C(tab,lip,0,5,-30.88,22.48,1.13,10.4,.34);
 C(tab,amber,0,5.51,-34.32,22.47,1.36,3.34,.31);
 const loop=new Zs(),window=new Gs();
 outline(loop,11.19,-74.4,-34.32,5.12);outline(window,8.31,-61.98,-38.16,2.49);
 loop.holes.push(window);flat(tab,loop,amber,6.01,1.09,.2);
 for(const d of xe)for(let j=0;j<6;j++)C(tab,rib,d*9.81,6.21,-43.2-2.39*j,2.69,.28,.92,.13);
 for(const z of [-63.66,-72.04])C(tab,rib,0,6.21,z,14.65,.24,.52,.11);
 const mark=hi(16,6,16,c=>{
  c.fillStyle='#eeb329';c.fillRect(0,0,16,6);c.fillStyle='#523b12';c.textAlign='center';
  c.font='bold 5.12px Arial, sans-serif';c.fillText('800G',8,4.85,15);
 });
 mark.metalness=.08;mark.roughness=.54;
 const stamp=sl(tab,new gn(16,6),mark,0,6.235,-67.83);
 stamp.rotation.set(-Math.PI/2,0,Math.PI);
 // Underside identification is readable when the plug is out of its cage.
 const plate=hi(29,15,12,c=>{
  c.fillStyle='#e1e2de';c.fillRect(0,0,29,15);c.fillStyle='#293038';
  c.font='bold 2.8px sans-serif';c.fillText('NVIDIA',1.35,3.42);
  c.font='bold 2.13px monospace';c.fillText('MCP7Y00-N003',1.35,6.25);
  c.font='1.81px monospace';c.fillText('3.0 m   26 AWG   800G',1.35,8.72);
  for(let i=0;i<61;i++)c.fillRect(1.43+.421*i,10.18,.1+((i*7+2)%11)*.021,3.39);
 });
 const tag=sl(body,new gn(29,15),plate,0,-6.52,26.9);
 tag.rotation.set(Math.PI/2,0,Math.PI/2);
 Fo(body);Fo(tab);
 return {ends,tab};
}
