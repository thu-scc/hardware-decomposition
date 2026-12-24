// AS-4125GS-TNRT optional CBL-PWCD-0579, C13 end at the PWS-2K08A-1R.
// Only the server-side run is in view. Jacket OD is a 14/3 SJT approximation.
function iecCordHead(hot=false){
 const resin=kt(0x24262a,.045,.52), grip=kt(0x313338,.045,.52);
 const insert=kt(0x191b1f,.045,.52);
 const head=new Oe();
 // The keyed side faces the fan (+X). Use the same three blade centres as N_.
 // The C13 nose remains rigid through the entire stroke. The plug
 // shoulder stops at the bezel, with a little clearance at the floor.
 const face=new Zs();
 face.moveTo(-8.44,-10.74);face.lineTo(3.78,-10.74);face.lineTo(8.44,-6.08);
 face.lineTo(8.44,5.5);face.lineTo(3.78,10.16);face.lineTo(-8.44,10.16);
 // C15 high-temperature coupler. Its notch accepts a C16 inlet's rib
 // opposite the earth blade. A plain C13 cannot pass that key.
 if(hot){
  face.lineTo(-8.44,2.47);face.lineTo(-5.01,2.47);
  face.lineTo(-5.01,-2.47);face.lineTo(-8.44,-2.47);
 }
 face.closePath();
 for(const y of [-7,0,7]){
   const x=y===0?3.1:-2.9,hole=new Gs();
   hole.moveTo(x-2.88,y-1.04);hole.lineTo(x-2.88,y+1.04);
   hole.lineTo(x+2.88,y+1.04);hole.lineTo(x+2.88,y-1.04);hole.closePath();
   face.holes.push(hole);
   C(head,0x090b0f,x,y,-1.65,5.8,2.2,.28);
   // Opposite spring faces inside each blade opening, set back from the mouth.
   for(const d of xe){
    C(head,0xad915c,x,y+d*.737,5.03,4.45,.174,13.18,.068);
    C(head,0xbea06a,x,y+d*.794,11.81,4.39,.163,.53,.045).rotation.x=-d*.21;
   }
 }
 const nose=new vs(face,{depth:15.24,bevelThickness:.13,bevelSize:.13,bevelSegments:2});
 nose.translate(0,0,.13);
 sl(head,nose,insert,0,0,-1.88);
 // Rounded, drafted overmould, with a stop at the mating end and a flared heel.
 const rings=[
   [1.4,10.46,12.2,2],[1.66,10.96,12.7,2.41],[2.1,11.15,12.92,2.5],
   [3.1,11.15,12.92,2.5],[3.64,10.81,12.6,2.32],[4.1,10.55,12.36,2.2],
   [12.8,10.55,12.36,2.2],[14.2,10.53,12.32,2.3],[25.7,9.1,10.05,2.9],
   [26.7,9.03,9.95,2.9],[27.22,9.87,10.68,2.8],[27.65,10,10.76,2.84],
   [29.18,10,10.76,2.84],[29.92,9.45,10.24,2.91],[31.93,7.31,7.42,5.33],
   [32.3,7.13,7.2,5.35]
 ];
 const vertices=[],indices=[],steps=4,count=4*(steps+1);
 for(const [k,[z,w,h,r]] of rings.entries())for(let corner=0;corner<4;corner++){
   const dx=corner===0||corner===3?1:-1,dy=corner<2?1:-1;
   for(let a=0;a<=steps;a++){
     const t=(corner+a/steps)*Math.PI/2,j=k*count+corner*(steps+1)+a;
     vertices.push(dx*(w-r)+r*Math.cos(t),dy*(h-r)+r*Math.sin(t),-z);
     if(k){
       const next=k*count+(j+1)%count;
       indices.push(j-count,j,next,next,next-count,j-count);
     }
   }
 }
 const last=(rings.length-1)*count;
 for(let j=1;j<count-1;j++)indices.push(0,j,j+1,last,last+j+1,last+j);
 const shell=new Ye();shell.setAttribute('position',new Fe(new Float32Array(vertices),3));
 shell.setIndex(indices);shell.computeVertexNormals();sl(head,shell,resin,0,0,0);
 for(const d of [-1,1]){
   // Fine traction ribs on the two broad sloping faces.
   for(let j=-4;j<=4;j++){
     const dep=20.3+j*1.03,w=10.53-(dep-14.2)*1.43/11.5;
     C(head,grip,d*(w+.07),0,-dep,.34,10.9-j*j*.223,.5,.15).rotation.y=d*.124;
   }
 }
 // A continuous flexible boot under the split collars leaves no air gaps.
 const boot=(a,b,ra,rb,mat)=>sl(head,new ja(ra,rb,b-a,20),mat,0,0,-(a+b)/2).rotation.x=Math.PI/2;
 boot(31.4,49.2,5.78,5.02,insert);
 for(let j=0;j<4;j++){
   const z=31.9+j*4.56,r=7.19-.42*j;
   boot(z,z+3.25,r,r-.28,resin);
   if(j<3)for(const d of [-1,1]){
     const v=(r-.98)*d;
     C(head,resin,j%2?v:0,j%2?0:v,-z-3.82,j%2?1.54:3.2,j%2?3.2:1.54,1.9,.34);
   }
 }
 return head;
}
function drawPowerCords(frame){
 const head=iecCordHead(),cord=kt(0x181b20,.025,.43),inletZ=-270-92.4-4.12-.25+1.18;
 // Stagger the two runs on each side. AC 3 clears the two adjacent AIOM leads.
 const paths=[
   [[-3,-1,-86],[-16,-6.7,-112],[-41,-15.2,-136],[-78,-20.9,-159],[-134,-22,-188],[-176,-22,-211]],
   [[-1.1,-.42,-88],[-7,-4.7,-119],[-26,-13,-153],[-56,-20.2,-177],[-95,-21.9,-203],[-146,-22,-224],[-189,-21.87,-253],[-218,-21.86,-285]],
   [[2.2,2.34,-88],[10.5,5.2,-111],[24,1.1,-138],[52,-11.3,-171],[90,-20.4,-200],[143,-22,-226]],
   [[2.7,-.51,-86],[15,-5.4,-114],[37,-14.3,-139],[72,-20.8,-163],[118,-22,-188],[174,-22,-216]]
 ];
 // Smooth the tangent into the bend without kinks at the routing points.
 function route(path){
   const p=[[0,0,-48],[0,0,-60],[0,0,-70],...path].map(v=>new I(...v));
   const q=[p[0],...p,p[p.length-1]],samples=[p[0]];
   for(let j=0;j<q.length-3;j++)for(let k=0;k<6;k++){
     const t=k/6,s=1-t,v=new I();
     [s*s*s,4-6*t*t+3*t*t*t,4-6*s*s+3*s*s*s,t*t*t].forEach((w,m)=>v.addScaledVector(q[j+m],w/6));
     samples.push(v);
   }
   samples.push(p[p.length-1]);return new Qa(samples);
 }
 const wrap=i=>hi(30,13,12,c=>{
   c.fillStyle='#e7e7e2';c.fillRect(0,0,30,13);c.fillStyle='#2d2f31';
   c.font='bold 3.5px sans-serif';c.textAlign='center';c.fillText('AC '+(i+1),15,6.96,10.4);
   for(let j=0;j<30;j++){
     const x=7.9+j*.48;
     c.fillRect(x,.68,j%4===2?.35:.19,2.48);
   }
   c.font='bold 1.82px sans-serif';c.fillText('14 AWG',15,9.27,10.8);
   c.font='1.68px sans-serif';c.fillText('L=183CM',15,11.34,10.8);
 });
 for(const [i,x] of psuCentres.entries()){
   const lead=joint(frame,'ac/'+(i+1),x-16.3,26.8,inletZ,(g,t)=>{
     g.position.z-=44*t;g.visible=t<1;
     if(i===2)g.position.y+=3.2*Ze(44*t,16,40);
   },[-4.6,10.82,-21.3]);
   lead.add(head.clone());
   Nn(lead,'AC '+(i+1),'#e4e7e9',0,12.43,-8.6,12.5,4.7,'top').rotation.z=Math.PI;
   yt(lead,wrap(i),0,0,-57.5,4.9,13,'z',24);
   const curve=route(paths[i]);
   externalLead(lead,new Zr(curve,56,4.75,16,false),cord,.76);
 }
}
