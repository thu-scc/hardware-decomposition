// MCX75310AAS-NEAT, full-height shield. Local +Z runs from the port to the tail.
const cxPort=[-.44,-9.15,-91.85],cxBolt=[0,58.2,-92];
function netSheet(g,mat,x,y,z,path,holes,round,d,axis='z'){
 const s=new Zs();
 s.moveTo(...path[0]);for(const p of path.slice(1))s.lineTo(...p);s.closePath();
 for(const [u,v,w,h] of holes){
  const q=new Gs();q.moveTo(u-w/2,v-h/2);q.lineTo(u+w/2,v-h/2);q.lineTo(u+w/2,v+h/2);q.lineTo(u-w/2,v+h/2);q.closePath();s.holes.push(q);
 }
 for(const [u,v,r] of round){
  const q=new Gs();q.absarc(u,v,r,0,2*Math.PI,false);s.holes.push(q);
 }
 const m=sl(g,new vs(s,{depth:d,bevelEnabled:false,curveSegments:8}),mat,x,y,z);
 if(axis==='x'){m.rotation.y=-Math.PI/2;m.position.x+=d/2}
 else if(axis==='y'){m.rotation.x=Math.PI/2;m.position.y+=d/2}
 else m.position.z-=d/2;
 return m;
}
// Two separate solder-mask faces. The atlas is mapped to the actual outline,
// so every milled edge and through hole remains clear even at grazing angles.
function cxCircuit(g){
 const outline=[[-84.55,12.9],[82,12.9],[83.1,11.8],[83.1,-34],[82,-35.1],[75.2,-35.1],[74.1,-35.4],[73.45,-36.1],[73.3,-37],[73.3,-42.65],[72.75,-43.2],[42.91,-43.2],[42.91,-47.18],[-41.39,-47.18],[-41.39,-44.4],[-41.71,-43.62],[-42.1,-43.3],[-43.4,-43.3],[-44.18,-43.62],[-44.5,-44.4],[-44.5,-50.9],[-44.9,-51.3],[-52.1,-51.3],[-52.5,-50.9],[-52.5,-44.2],[-53.3,-43.4],[-70.8,-43.4],[-71.6,-44.2],[-71.6,-50.9],[-72,-51.3],[-84.55,-51.3]];
 const holes=[[-48.4,-45.6,1.68],[79.8,9.55,1.8],[79.8,-30.75,1.8],[-78,7.8,1.45],[-78,-46.3,1.45]];
 const silk=hi(172,138,8,p=>{
  p.fillStyle='#b49354';p.fillRect(0,0,172,138);
  for(const sign of xe){
   const back=sign>0;
   p.save();p.translate(86,back?83:15);p.scale(-sign,-1);
   const dot=(z,y,r,col)=>{p.fillStyle=col;p.beginPath();p.arc(z,y,r,0,Math.PI*2);p.fill()};
   const text=(z,y,t,h=1.12)=>{
    p.save();p.translate(z,y);p.scale(-sign,-1);p.font='bold '+h+'px monospace';p.fillStyle='#e6e1d3';p.textAlign='center';p.fillText(t,0,0);p.restore();
   };
   const block=(z,y,w,h,c)=>{p.fillStyle=c;p.fillRect(z-w/2,y-h/2,w,h)};
   block(0,-19.4,172,67.5,back?'#18171e':'#171821');
   for(let j=0;j<32;j++){
    const z=-25+j*1.91;
    p.strokeStyle=j%2?'#22232a':'#13151b';p.lineWidth=.16;
    p.beginPath();p.moveTo(z,-47.8);p.lineTo(z,-39+j*.22);p.lineTo(z+8,-31+j*.22);p.lineTo(z+8,-17);p.stroke();
   }
   for(const [z,y,r] of holes){dot(z,y,r+(r>1.7?.98:.46),'#d7a043');dot(z,y,r+.14,'#ffda7e')}
   for(const [z,y] of [[70.5,-40],[-69,5.7],[-71.8,-27],[-1,6.9],[66.4,-8.7],[-23,-20.4],[-77.6,-15.2],[26,-44.3]]){
    dot(z,y,.94,'#926530');dot(z,y,.59,'#dba747');dot(z,y,.26,'#e5d9a3');
   }
   // Short banks of paired pads and silkscreen along the connector shoulder.
   for(const [z,y,n,h] of (back?[[39,-44,14,0],[-11,-42.2,8,0],[-32.5,-43.2,3,0],[58,9.6,9,3],[-5,10.5,10,3],[-10,-23.9,10,2],[-57,-36.7,7,2],[77,-6.9,5,4],[68,3,4,3],[8,5,7,0],[-14,-36,7,2]]:[[39,-44,2,0],[8,-44,2,0],[-9,-44,2,0],[-32,-44,4,0],[78,2,3,3],[79,-17,3,4]])){
    for(let i=0;i<n;i++){
     const u=z-i*2.22;
     for(let k=0;k<=h;k++){
      const v=y-k*2.12;
      block(u,v,.77,1.5,'#c9b98f');block(u,v,.72,.74,i%4===1?'#22252b':'#866445');
      dot(u-.8,v+.53,.19,'#c49745');
     }
     if(i%2===0)text(u,y+1.38,(i%4?'C':'R')+(117+i+Math.abs(Math.round(z))),.94);
    }
   }
   if(back){
    // The cage's two rows of press-fit tails, and the pad field behind the ASIC.
    for(const y of [2.6,-20.7])for(let j=0;j<8;j++){
     const z=-72+j*7.9;
     dot(z,y,1.01,'#38373a');dot(z,y,.74,'#bdb9a9');dot(z,y,.39,'#67665f');
    }
    for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){
     if((Math.abs(i)+Math.abs(j)>11)||Math.abs(i)===6)continue;
     const z=32.8+1.46*i,y=-13.8+1.44*j;
     dot(z,y,.39,'#bda265');dot(z,y,.16,'#51483c');
     if(j%2===0)block(z+.73,y+.64,.74,.37,'#8b8b85');
    }
    p.strokeStyle='#e6e1d3';p.lineWidth=.15;
    p.strokeRect(-44.8,-16.5,30.8,14.8);p.strokeRect(56.2,-38.6,12.2,11.9);
    text(-29.4,-10,'LABEL',1.95);text(3.9,-36.7,'PCB003090_00',2.25);
    text(-29,-19.1,'94V-0    PCB    02',1.25);text(6.2,-32.8,'CAN ICES-3 (A) / NMB-3 (A)',1.1);
    text(5.6,-11.2,'CE',4.9);text(2,-20.8,'US',1.38);
    p.lineWidth=.32;p.beginPath();p.moveTo(6,-20);p.lineTo(1.9,-20);p.lineTo(4.6,-15.7);p.lineTo(7.2,-20);p.closePath();p.stroke();
    // Silkscreen registration marks, small test points and local bypass rows.
    for(const [z,y,n,m] of [[61.9,9,5,6],[46.1,3.05,6,2],[28.45,9.3,8,2],[6.1,1.67,4,3],[-6.7,-12,4,5],[-34.4,8.4,5,4],[-67.2,9.45,4,4],[-37.6,-35.6,8,3],[-14.6,-28.3,7,5],[-55.5,-25.9,2,4],[72.7,-16.8,5,7],[78.3,5.8,4,3]]){
     for(let j=0;j<n;j++)for(let k=0;k<m;k++){
      const u=z-j*1.72,v=y-k*1.59;
      if((j+3*k)%5===0){dot(u,v,.29,'#ae925f');dot(u,v,.12,'#352f2c');continue}
      block(u,v,1.14,.52,'#bdb7ad');block(u,v,.6,.53,(j*k)%3?'#594732':'#292a2d');
     }
    }
    for(const [z,y,t] of [[-63.9,-29.8,'C103'],[-49.6,-23.5,'L7'],[-34.9,-34.7,'C279'],[-29,-24.5,'R10'],[-70.1,-36.6,'R217'],[-25.3,-36.8,'12V'],[43,2.4,'U7'],[67.24,-14.4,'K4'],[74.42,-23,'C91'],[78.46,-5.5,'C12'],[-55.4,5.84,'JP1'],[-64.6,6.55,'J107']])text(z,y,t,1.11);
    for(let k=0;k<3;k++)for(let j=0;j<2;j++)dot(-55.4+j*2.1,8.5+k*.96,.29,'#d3ac68');
    for(let i=0;i<14;i++)for(let j=0;j<14;j++)block(59.9+.38*i,-33.9+.38*j,.38,.38,(i*j+i*5+j*7)%11>4?'#eae8d8':'#303336');
   }else{
    text(-36.7,-42.3,'12V',1.28);text(-80.2,9,'D13',1.03);text(72.7,-25.5,'C81');
    text(73,1.8,'L7');text(-14,-42.8,'R92');text(41.1,-42.9,'C84');
   }
   block(.76,-46.73,84.51,.91,'#151821');
   p.restore();
  }
 });
 silk.metalness=.12;silk.roughness=.59;
 const pcb=netSheet(g,silk,7.6,0,0,outline,[],holes,1.54,'x');
 const {position,uv,normal}=pcb.geometry.attributes;
 for(let i=0;i<position.count;i++){
  const nz=normal.getZ(i);
  if(Math.abs(nz)<.5)uv.setXY(i,.5,.006);
  else uv.setXY(i,(86+Math.sign(nz)*position.getX(i))/172,1-((nz>0?15:83)-position.getY(i))/138);
 }
 const ceramic=kt(0xae8045,.29,.48),dark=kt(0x292b31,.19,.52);
 function cap(sign,z,y,w=1.7,h=3.7){
  const t=w>.95?.95:.47,x=7.6+sign*(.77+t*.5);
  C(g,ceramic,x,y,z,t,h*.63,w);
  for(const d of xe)C(g,Qe,x,y+d*h*.407,z,t,h*.186,w);
 }
 function chip(sign,z,y,w,h,n){
  const x=7.6+sign*.77;
  C(g,dark,x+sign*.42,y,z,.84,h,w,.12);
  for(const d of xe)for(let j=0;j<n;j++)C(g,Be,x+sign*.16,y+(j-(n-1)*.5)*h/n,z+d*(w*.5+.18),.32,.44,.62);
 }
 // Low-profile parts are visible through the gap below the folded fins.
 for(const z of [-65.4,-61.5,-28.3,-18.3,-14.9,3.8,7.4,41.1,47,50.35,54.8]){
  cap(-1,z,-37.9,1.68,2.7);cap(-1,z,-34.6,1.68,2.7);
 }
 for(const z of [-50.6,-39.7,-5,15.6,36.9])chip(-1,z,-36.7,5.91,5.45,5);
 // The two accessible VRM banks are on different faces.
 chip(-1,77.1,-12.8,6.1,6.1,7);chip(-1,74.1,-4.6,5.1,6.1,6);
 C(g,Be,5.39,6.3,72.6,2.88,6.06,6.3,.24);
 Nn(g,'1R1','#343437',3.91,6.3,72.6,4.1,2.21,'left');
 for(let j=0;j<3;j++)cap(-1,71.4,-12.3-j*2.66,2.9,1.97);
 for(let j=0;j<2;j++)cap(-1,65.6,6.4-j*2.65,2.9,1.97);
 for(const [z,y,w,h,n] of [[46.4,7.4,7.7,6.5,8],[-38.3,-30.2,5.6,5.9,7],[-31.9,-30.2,3.7,4.9,5],[-24.7,8.1,3.1,3.5,4],[67.9,-11.4,4.7,3.1,4],[-63.2,-32.8,4.4,2.4,4]])chip(1,z,y,w,h,n);
 for(let j=0;j<5;j++)cap(1,-59-j*2.65,-26.4,1.99,4.18);
 for(let j=0;j<3;j++){cap(1,-25,-27.9-j*2.65,3.88,1.97);cap(1,72.75,-8-j*2.45,3.8,1.78);cap(1,78.8,-18.2-j*2.8,3.14,1.73)}
 for(let j=0;j<4;j++)cap(1,68.2+j*2.48,-.9,1.75,3.17);
 C(g,Be,9.35,-29,-51.1,1.96,7.2,7.2,.24);
 Nn(g,'6R8','#343437',10.36,-29,-51.1,4.43,2.21,'right');
 // Pressed spring, four clinched heads and a radiused relief over the BGA.
 const spring=new Zs(),cut=new Gs();
 spring.moveTo(59,-5.2);spring.bezierCurveTo(59,1.5,47,-2.8,29,5.1);
 spring.bezierCurveTo(21.5,8.3,13.6,15.1,12.5,6.7);spring.bezierCurveTo(11.9,-7.8,12.9,-12,7,-21.1);
 spring.bezierCurveTo(3,-28.2,14,-28.7,25.1,-41.5);spring.bezierCurveTo(31,-47.7,56.8,-25,59,-5.2);spring.closePath();
 cut.moveTo(21.5,-7.4);cut.quadraticCurveTo(21.5,-2.7,26.2,-2.7);cut.lineTo(39.3,-2.7);cut.quadraticCurveTo(44,-2.7,44,-7.4);
 cut.lineTo(44,-20.4);cut.quadraticCurveTo(44,-25.1,39.3,-25.1);cut.lineTo(26.2,-25.1);cut.quadraticCurveTo(21.5,-25.1,21.5,-20.4);cut.closePath();spring.holes.push(cut);
 const satin=hi(58,56,7,p=>{
  p.fillStyle='#c5c7c5';p.fillRect(0,0,58,56);
  for(let k=0;k<530;k++){
   p.fillStyle=k%3?'#898b8914':'#ffffff20';p.fillRect((19.77*k)%58,0,.085,56);
  }
  p.save();p.translate(47.2,19.2);p.rotate(1.28);p.fillStyle='#aeb2b2';p.font='2.35px monospace';p.fillText('2023',0,0);p.restore();
 });
 satin.metalness=.62;satin.roughness=.42;
 const plate=sl(g,new vs(spring,{depth:.69,bevelEnabled:false,curveSegments:9}),satin,9.48,0,0);plate.rotation.y=-Math.PI/2;
 const pos=plate.geometry.attributes.position,st=plate.geometry.attributes.uv;
 for(let i=0;i<st.count;i++)st.setXY(i,(61-pos.getX(i))/58,(pos.getY(i)+44)/56);
 for(const [z,y] of [[54.7,-5.6],[16.2,6.95],[9.8,-24.15],[28.9,-38.65]]){
  yt(g,We,8.59,y,z,2.1,.44,'x');yt(g,Be,9.54,y,z,1.52,.17,'x');yt(g,Qe,9.68,y,z,1.22,.25,'x');yt(g,We,9.814,y,z,.46,.04,'x',6);
 }
 for(let j=-4;j<=4;j++)for(let k=-3;k<=3;k++){
  if(Math.abs(j)+Math.abs(k)>5)continue;
  cap(1,32.84+2.88*k,-13.78+2.13*j,.84,1.55);
 }
 const label=hi(32,19,15,p=>{
  p.fillStyle='#11141a';p.fillRect(0,0,32,19);p.fillStyle='#f3efe3';p.lineWidth=.18;p.strokeStyle=p.fillStyle;p.strokeRect(.26,.26,31.48,18.48);
  p.font='bold 1.46px sans-serif';p.fillText('NVIDIA ConnectX-7 400GbE / NDR',1.05,2.35,29);
  p.fillRect(1.02,3,28.2,4.3);p.fillStyle='#1e2024';
  for(let j=0;j<65;j++)p.fillRect(3+j*.368,3,.1+(j*23%7)*.032,4.3);
  p.fillStyle='#f3efe3';p.font='bold 1.47px monospace';
  p.fillText('P/N  MCX75310AAS-NEAT',1,9.62);p.fillText('Model  CX75310AA',1,11.82);
  p.fillText('900-9X766-003N-SQ0',1,14.02);p.font='1.25px monospace';p.fillText('PCIe Gen5 ×16',1,17.22);
  p.fillRect(22.4,8.4,7.8,7.8);p.fillStyle='#1e2024';
  for(let j=0;j<19;j++)for(let k=0;k<19;k++)if(k===0||j===18||(j*k*13+j*7+k*17)%23<10)p.fillRect(22.79+j*.37,8.8+k*.37,.37,.37);
 });
 Le(g,label,8.408,-8.92,-61.35,32,19,'right');
}
function cxCooler(g){
 const fin=kt(0xb4babc,.76,.36),base=kt(0xb6a477,.53,.44);
 // The folded fin field is open at both ends. Metal returns close the two
 // long outer sides and the three cage-side fin stacks have separate straps.
 C(g,base,4.05,-11,24.8,1.48,43.6,87.5,.31);
 C(g,base,3.95,-35.7,-13.3,1.55,11.3,119,.31);
 C(g,In,5.825,-13.8,32.9,2.01,26.4,26.4,.26);
 C(g,base,4.805,-13.8,32.9,.15,25.4,25.4);
 C(g,0x66512e,6.53,-13.8,32.9,.41,26.8,26.8);
 for(const d of xe)for(let i=0;i<22;i++)C(g,Ns,6.77,-13.8+13.25*d,20.75+i*1.15,.12,.28,.46);
 for(const [z,y] of [[54.7,-5.6],[16.2,6.95],[9.8,-24.15],[28.9,-38.65]]){
  yt(g,Be,5.805,y,z,1.54,2.05,'x');yt(g,Qe,5.99,y,z,2.21,.54,'x');
 }
 for(const [a,b] of [[-83,-61.6],[-56.2,-31.8],[-26.6,.1]]){
  const z=(a+b)/2,w=b-a;
  if(a===-83){
   netSheet(g,Qe,-6.85,0,0,[[a,-28.1],[b,-28.1],[b,9.1],[-72.6,9.1],[-72.6,3.47],[a,3.47]],[],[],.86,'x');
  }else C(g,Qe,-6.85,-9.5,z,.86,37.2,w,.22);
  // Below the cap the fins skirt the OSFP cage. Only the portion behind
  // its closed end (Z = -22) can span the full width of the third stack.
  const upper=a===-83?-72.6:a,tail=-21.8;
  C(g,Be,3.05,-25.2,z,.52,5.8,w);
  C(g,Be,3.05,6.85,(upper+b)/2,.52,4.5,b-upper);
  if(b>tail)C(g,Be,3.05,-8.85,(tail+b)/2,.52,26.9,b-tail);
  for(let j=0;j<23;j++){
   const y=-27.66+j*1.64,start=j>18?upper:a;
   C(g,fin,-8.29,y,(start+b)/2,2.02,.66,b-start);
   const deep=j<4||j>=20?start:tail;
   if(b>deep)C(g,fin,-1.815,y,(deep+b)/2,9.21,.42,b-deep);
  }
 }
 for(const d of xe)C(g,Qe,-6.09,-9.15+d*10.2,-52.4,.66,4.6,61.2);
 // Fit one strap in each recess, flush with the fin roots, with the two
 // hooked ends aligned to the outer fins instead of crossing the slots.
 for(const [z,w] of [[-58.9,5.4],[-29.2,5.2]]){
  C(g,fin,-7.01,-9.5,z,.54,36.6,w,.09);
  for(const y of [-27.66,8.42]){
   C(g,Be,-6.26,y,z,2.04,.66,w-.2);
   C(g,We,-7.39,y,z,.22,.54,2.5);
  }
 }
 C(g,Be,2.86,-9.56,37.8,.94,40.2,60.4);
 const fold=(y,a,b,low=false)=>{
  const x=low?3.16:2.42;
  C(g,fin,(x-7.53)/2,y,(a+b)/2,x+7.53,.45,b-a);
  C(g,Qe,-7.56,y+1.04,(a+b)/2,.36,2.38,b-a-.14);
 };
 for(let j=0;j<14;j++){
  const y=-28.36+j*3;
  const runs=j>=7&&j<=9?[[12.15,50.6],[58.8,68.1]]:[[j<3?13.06:12.15,j>10?60.3:68.1]];
  for(const [a,b] of runs)fold(y,a,b);
 }
 for(let j=0;j<4;j++)fold(-40.4+j*3,-81.2,45.1,true);
 C(g,fin,-2.21,-40.73,-18.05,10.35,.39,126.3);
 C(g,Be,-2.32,-41.02,-18.05,.44,.2,125.8);
 for(const z of [-74,-18,28,40]){
  C(g,Be,-2.3,-41.17,z,10.35,.46,1.14);
  C(g,Qe,-2.3,-41.44,z,3.15,.26,1.65);
 }
 for(const z of [-63.6,-29.1,9.6,43.4]){
  yt(g,Be,5.78,-32.61,z,1.32,2.1,'x');
  yt(g,Qe,5.47,-32.61,z,1.61,.43,'x');
 }
 for(const [z,y,h] of [[-74,-35.5,11.7],[-18,-35.5,11.7],[28,-15.3,52.4],[40,-15.3,52.4],[63,-13.5,33.1]]){
  C(g,Be,-7.78,y,z,.4,h,1.47);
  for(let k=0;k<h-1;k+=3)C(g,_e,-8.05,y-h*.5+k+1.1,z,.21,1.42,1.87);
 }
 for(const z of [-46,17])for(let j=0;j<4;j++)C(g,In,-7.805,-39.34+j*3,z,.13,2.18,9.08);
 for(const [z,y] of [[-78,7.8],[-78,-46.3],[9.8,-24.15],[54.7,-5.6]]){
  const offset=z<0?5.46:-5.1;
  if(z>0)yt(g,Be,-.32,y,z,2.26,7.06,'x');
  const s=Xe(g,offset,y,z);s.rotation.z=Math.PI/2;yt(s,We,0,-.82,0,3.08,1.45);ds(s,0,0,0,2.36);
 }
}
// OSFP-RHS, MSA 5.2 figs. 3-21–23, 5-25, 12-8–14. The hidden cage run
// is shortened in this chassis. Both halves use the same mechanical stop.
const cxStop=53.84,cxPaddle=.85,cxCatches=new WeakMap();
const cxPinY=(side,j)=>(j-14.5)*.6-side*.15;
function cxShield(g){
 // NVIDIA ConnectX-7 manual, Single-port OSFP, tall bracket.
 const [x,y,z]=cxPort,flaps=[];
 cxCatches.set(g,flaps);
 const sheet=new Zs(),outline=[[-9.21,56.96],[9.21,56.96],[9.21,-51.2],[5.29,-55.2],[5.29,-61.58],[5.09,-62.18],[4.56,-62.68],[3.93,-62.8],[-3.93,-62.8],[-4.56,-62.68],[-5.09,-62.18],[-5.29,-61.58],[-5.29,-55.2],[-9.21,-51.2]];
 sheet.moveTo(...outline[0]);for(const pt of outline.slice(1))sheet.lineTo(...pt);sheet.closePath();
 function aperture(u,v,w,h,r){
  const l=u-w*.5,b=v-h*.5,a=l+w,t=b+h,q=new Gs();
  q.moveTo(l+r,b);q.lineTo(a-r,b);q.quadraticCurveTo(a,b,a,b+r);q.lineTo(a,t-r);q.quadraticCurveTo(a,t,a-r,t);
  q.lineTo(l+r,t);q.quadraticCurveTo(l,t,l,t-r);q.lineTo(l,b+r);q.quadraticCurveTo(l,b,l+r,b);q.closePath();sheet.holes.push(q);
 }
 aperture(x,y,14.5,26,.18);
 for(const [start,pitch,n] of [[7.85,5.5,8],[-25.81,-4.22,7]])for(let j=0;j<n;j++){
  const v=start+pitch*j,h=n===8?3.76:3.22;
  aperture(-3.83,v,4.91,h,.4);aperture(j===0?1.19:2.1,v,j===0?2.86:4.68,h,.4);
 }
 for(const v of [4.95,7.98,-23.87,-26.87]){
  const q=new Gs();q.absarc(5.42,v,.73,0,Math.PI*2,false);sheet.holes.push(q);
  yt(g,0x2c4035,5.42,v,-87.95,.67,1.23,'z',12);
 }
 sl(g,new vs(sheet,{depth:1.12,curveSegments:4,bevelEnabled:false}),Qe,0,0,-88.56);
 for(const [a,b] of [[-44.23,-22.3],[3.75,50.52]])C(g,_e,-8.82,(a+b)*.5,-85.94,.78,b-a,3.44,.16);
 for(let j=0;j<3;j++){
  const v=y-6.56+j*6.56;
  C(g,Qe,-8.51,v,-89.37,.81,4.8,3.52,.2);
  C(g,Be,-7.93,v,-90.82,1.28,4.8,.64,.14);
 }
 // Bent ears run from the I/O shield onto the solder side of the PCB.
 for(const v of [7.8,-46.3]){
  netSheet(g,Qe,8.81,v,0,[[-87.75,-4.07],[-76.1,-4.07],[-74.75,-3],[-74.75,3],[-76.1,4.07],[-87.75,4.07]],[],[[-78,0,1.51]],.88,'x');
  yt(g,Be,9.39,v,-78,2.24,.24,'x');yt(g,Qe,9.59,v,-78,1.72,.43,'x');yt(g,We,9.82,v,-78,.81,.08,'x',6);
  yt(g,Be,7.73,v,-78,1.4,2.89,'x');
 }
 for(const d of xe){
  C(g,Be,x+(d<0?-5.18:6.51),y,d<0?-57:-65,d<0?.28:1.02,24.98,d<0?70:54,.08);
  C(g,_e,x+d*6.53,y,-90.7,.94,25.08,2.65,.24);
  C(g,Qe,x+.8,y+d*12.18,-57,12.24,.81,70,.29);
  C(g,_e,x,y+d*12.38,-90.7,13.74,.86,2.65,.21);
  if(d<0)C(g,Be,x-5.82,y,-90.7,1.12,24.98,2.65,.1);
  C(g,We,x+(d<0?-5.04:5.83),y,-64,d<0?.14:.58,22.8,47);
  C(g,an,x+d*5.84,y,-90,.35,20.8,3);
  for(let k=0;k<6;k++)C(g,Be,x+d*7.08,y-10+k*4,-90.1,.29,2.8,3.65);
  // The side shoulders bear on the cage. The paddle never bottoms in the socket.
  C(g,Be,x+.38,y+d*11.34,z+cxStop+1,5.6,.9,2);
  const flap=Xe(g,x-.03,y+d*11.8,z+cxStop-53.24);
  flap.userData.joint=true;flaps.push([d,flap]);
  netSheet(flap,Be,0,0,0,[[0,0],[2.74,-d*.44],[2.74,-d*.31],[0,d*.13]],[],[],2.2,'x');
 }
 C(g,Qe,x+.8,y,-22.22,12.24,24.82,.44);
 const s=Xe(g,x+cxPaddle,y,z+cxStop);
 C(s,ps,.875,0,9.99,8.45,21.64,8.96,.19);
 C(s,ps,0,0,4.91,4.3,20.75,1.2);
 for(const d of xe){
  C(s,ps,5.745,d*8.35,10.1,1.29,2.95,8.65);
  C(s,ps,0,d*9.905,2.205,4.3,.94,4.21);
  C(s,ps,d*1.625,0,2.205,1.05,18.87,4.21);
  // 1.20 mm slot, 0.50 mm lead-in and two staggered 30-way spring combs.
  const leaf=[[1.12,.62],[.74,1.05],[.58,1.51],[.535,1.81],[.535,1.89],[.63,2.44],[1.12,4.17],[1.22,4.17],[.73,2.41],[.64,1.85],[.68,1.54],[.83,1.1],[1.22,.62]];
  for(let j=0;j<30;j++){
   const u=cxPinY(d,j);
   netSheet(s,Ns,0,u,0,leaf.map(([a,b])=>[d*a,b]),[],[],.22,'y');
   if(j<29)netSheet(s,ps,0,u+.3,0,[[d*.6,.6],[d*1.1,.1],[d*1.1,4.31],[d*.6,4.31]],[],[],.31,'y');
  }
 }
 const [sx,sy,sz]=cxBolt;
 // Open retention slot and a second relief at the side of the bent flange.
 const lip=[[-8.3,-4.45],[-2,-4.45],[-2,0],[-1.85,.77],[-1.41,1.41],[-.77,1.85],[0,2],[.77,1.85],[1.41,1.41],[1.85,.77],[2,0],[2,-4.45],[8.26,-4.45],[9.21,-3.55],[9.21,-2.55],[5.81,-2.55],[5.28,-2.28],[5.08,-1.76],[5.08,-.3],[5.34,.31],[5.91,.5],[9.21,.5],[9.21,4.56],[-9.21,4.56],[-9.21,-3.55]];
 netSheet(g,_e,sx,sy-1.15,sz,lip,[],[],1.1,'y');
 for(const d of xe)C(g,Be,d*7.75,54.85,sz+3.35,2,4.38,.85);
}
function connectX7(edge,vent){
 const g=new Oe();g.position.set(slotsX[5]-7.6,108,-276);
 cxCircuit(g);xh(g,edge,7.6,0);cxShield(g);cxCooler(g);
 return g;
}
// Paint both faces on the routed laminate itself. Keeping the ports, holes
// and 4C+ keyways in one outline prevents a rectangular decal spanning air.
function aiomLaminate(g,shape,holes){
 const skin=hi(80,240,9,p=>{
  p.fillStyle='#bf9c5f';p.fillRect(0,0,80,240);
  for(const d of xe){
   const top=d>0;
   p.save();p.translate(40,top?60:180);p.scale(d,1);
   const rect=(x,z,w,h,c)=>{p.fillStyle=c;p.fillRect(x-w/2,z-h/2,w,h)};
   const dot=(x,z,r,c)=>{p.fillStyle=c;p.beginPath();p.arc(x,z,r,0,Math.PI*2);p.fill()};
   const line=(x,z,w,h)=>{p.lineWidth=.13;p.strokeStyle='#dae8cd';p.strokeRect(x-w/2,z-h/2,w,h)};
   const mark=(x,z,s,h=1,c='#ebefdf')=>{
    p.save();p.translate(x,z);p.scale(d,1);p.fillStyle=c;
    p.font='bold '+h+'px monospace';p.textAlign='center';p.textBaseline='middle';p.fillText(s,0,0);p.restore();
   };
   const via=(x,z,r=.18)=>{dot(x,z,r+.082,'#4c8867');dot(x,z,r,'#0e412e')};
   rect(0,0,78,117,top?'#105b3f':'#125e43');
   // Short paired fan-outs and via fields. No component or trace in the
   // 7 mm keep-out ahead of the white GF1 line on either side.
   for(let i=0;i<45;i++){
    const x=(i-22)*1.36,a=-15+Math.abs(i-22)*.41,b=19+Math.abs(i-22)*.34;
    for(const s of xe){
     p.strokeStyle=i%3?'#1a674b':'#0e5239';p.lineWidth=.16;
     p.beginPath();p.moveTo(x+s*.18,-33);p.lineTo(x+s*.18,a-6);
     p.lineTo(x*.61+s*.18,a-6+Math.abs(x*.39));p.lineTo(x*.61+s*.18,b);
     p.lineTo(x+s*.18,b+Math.abs(x*.39));p.lineTo(x+s*.18,47.4);p.stroke();
    }
   }
   for(let i=0;i<300;i++){
    const x=-33+(i*13.16+i%5*.09)%66,z=-36+(i*4.29+i%13*.04)%82;
    if((top||Math.abs(x)>14||Math.abs(z)>14)&&!(top&&z>43&&Math.abs(x)<12))via(x,z,.117);
   }
   for(const [x,z,r] of holes){dot(x,z,r+.87,'#b89451');dot(x,z,r+.52,'#d7b874')}
   rect(0,50.2,68.6,.14,'#dbe9d0');
   for(const [a,b,x0,n,first] of aiomBanks){
    for(const k of [0,n-1]){
     const pin=(first?'':'O')+(top?'B':'A')+(first?first+k:k+1);
     mark(x0+.60*k+(k?-.48:.48),49.38,pin,1.13);
    }
   }
   mark(-2.65,48.05,'GF1',1.02);
   if(top){
    line(0,20.5,63.39,50.63);
    mark(0,19.6,'Intel E810-XXVAM2',2.25);
    mark(0,37.46,'SUPER   AOC-A25G-i2SM',2.91);mark(0,40.41,'DESIGNED IN USA    REV 1.00',1.61);
    mark(-27.46,-37.78,'JPAUX1',1.16);line(-27.46,-41.74,5.64,5.59);
    mark(-30.38,48.06,'J1',1.54);mark(26.25,47.52,'E810   REV 1.00',1.12);
    mark(.1,-6.41,'AOC-A25G-i2SM',1.74);
    for(const d of xe){
     for(const [x,z,t] of [[29,-30.1,'L4'],[25,-22,'U5'],[28,-15.98,'U6'],[23,-16.11,'C74'],[31.75,-9.94,'R63'],[24,-39.7,'Q3'],[27.5,-48.75,d>0?'LED1   LED3':'LED2   LED4']]){
      mark(d*x,z,t,.96);
     }
     for(const k of [0,1,2,3]){dot(31.4*d,46.41-k*1.42,.31,'#ddb95e');via(31.4*d,46.41-k*1.42,.136)}
    }
   }else{
    // Back of the controller, representative escape vias and bypass lands.
    for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
     if(Math.abs(i)+Math.abs(j)>13)continue;
     via(1.33*i,20.5+1.33*j,.185);
     if(!(j%2)&&i%2)rect(1.33*i+.64,20.5+1.33*j,.57,.88,'#699477');
    }
    for(const [x,z,n,m] of [[-29,-26,6,5],[-16,-26,7,4],[5,-26,6,4],[21,-26,4,5],[-17,17,7,3],[5,17,5,3],[-28,29,5,3],[14,29,7,2],[19,37,5,4],[-8,36,6,3]]){
     for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const u=x+i*2.13,v=z+1.56*j;
      for(const s of xe)rect(u+.53*s,v,.56,.71,'#adab91');
      if((i+j)%3)rect(u,v,.79,.59,'#644c32');else via(u,v+.55);
     }
    }
    line(-16,-42,25.8,9);mark(-16,-42,'AOC-A25G-i2SM',1.92);
    mark(-16,-38.7,'REV.1.00',1.09);mark(-6,30.9,'94V-0',2.12);
    for(const [x,z,t] of [[-23,-28,'C12'],[-4,-27.6,'C13'],[11,-27.6,'C14'],[-20,20,'C46'],[3,22,'C49'],[14,36,'C68'],[-25,35,'R27']])mark(x,z,t);
   }
   for(const [i,[x]] of sfpPorts.entries()){
    line(x,-35.78,15.16,43.4);mark(x,-11.31,'SFP'+(i+1)+'  J'+(3+i),1.35);
   }
   p.restore();
  }
 });
 skin.polygonOffset=false;skin.metalness=.115;skin.roughness=.57;
 const core=netSheet(g,skin,0,-3,0,shape,[],holes,1.57,'y');
 const {position,normal,uv}=core.geometry.attributes;
 for(let i=0;i<position.count;i++){
  const d=-Math.sign(normal.getZ(i));
  if(Math.abs(normal.getZ(i))<.5)uv.setXY(i,.003,.005);
  else uv.setXY(i,(40+d*position.getX(i))/80,1-((d>0?60:180)+position.getY(i))/240);
 }
}
// The screw sits on a separate ear outboard of the PCB, as on BKT-0166L.
const aiomBoltX=-42.79;
function aiomGuides(frame,g,gold){
 const spring=kt(0xc4bd9d,.62,.36);
 for(const d of xe){
  // Flared entrance, rolled outer flange and separate bearing lands.
  const x=-18+d*38.2;
  for(const s of xe){
   const path=[[-363.50,1.43],[-361.06,.96],[-252.64,.96],[-251.4,1.12],[-251.4,2.25],[-363.50,2.25]];
   netSheet(frame,Ce,x,10.7,0,path.map(([z,h])=>[z,s*h]),[],[],4.8,'x');
   for(const z of [-348,-304,-267]){
    const leaf=[[-5,.975],[-3.6,.975],[-.7,.825],[.7,.825],[3.6,.975],[5,.975],[5,1.09],[3.6,1.09],[.7,.941],[-.7,.941],[-3.6,1.09],[-5,1.09]];
    netSheet(frame,spring,-18+d*36.66,10.7,z,leaf.map(([u,h])=>[u,s*h]),[],[],.91,'x');
   }
   const rail=[[34.62,-56.4],[37.64,-56.4],[37.64,23.75],[35.03,23.75],[35.03,27.75],[37.64,27.75],[37.64,54.38],[36.06,57.1],[34.62,57.1],[34.62,-47.69],[35.47,-48.54],[35.65,-49.75],[35.47,-50.96],[34.62,-51.81]];
   netSheet(g,gold,0,-3+s*.805,0,rail.map(([u,z])=>[u*d,z]),[],[],.04,'y');
   for(let k=0;k<19;k++){
    const z=-54+k*6.05;
    if(z<23.6||z>27.9)yt(g,0x79542c,d*(k%2?35.22:36.95),-3+s*.818,z,.146,.014,'y',8);
   }
  }
  C(frame,Be,-18+d*39.3,12.2,-307.45,1.7,7.6,112.1);
  for(const z of [-353,-309,-261]){
   // Carry the guides to the chassis floor under the three visible fixings.
   const foot=[[-5.1,1.8],[5.1,1.8],[5.1,2.48],[3.65,2.48],[2.14,8.4],[-2.14,8.4],[-3.65,2.48],[-5.1,2.48]];
   netSheet(frame,Be,-18+d*39.3,0,z,foot,[],[],1.62,'x');
   C(frame,Ce,-18+d*39.31,16.05,z,1.62,.18,3.5,.07);
   C(frame,Be,-18+d*39.31,16.16,z,.42,.08,1.96);
  }
 }
}
// AOC-A25G-i2SM, manual rev 1.1 pp.12–16. Coordinates in mm. With the
// components up and rear edge at -Z, J3 / SFP1 is on the +X side.
const sfpPorts=[[12.7,2.795,-63.1],[-12.7,2.795,-63.1]];
const sfpFace=-13.05;
function sfpCage(card,x,y,z,j){
 const g=Xe(card,x,y,z),nickel=kt(0xbfc6c6,.76,.32),tin=kt(0xd9dcd9,.74,.31);
 const top=[[-7.29,-.4],[-6.95,-.74],[6.95,-.74],[7.29,-.4],[7.29,49.1],[-7.29,49.1]];
 const holes=[];
 for(let i=0;i<5;i++)for(let k=-1;k<=1;k++)holes.push([k*4.15,16.75+6*i+(k?1.4:-1.4),1.015]);
 // Pierced lid, sheet return, stamped latch windows and folded seam.
 netSheet(g,nickel,0,4.78,0,top,[[-4.39,6.46,2.8,1.31],[4.39,6.46,2.8,1.31]],holes,.38,'y');
 netSheet(g,nickel,0,-4.795,0,top,[[0,2.43,4.76,5.77]],[],.39,'y');
 for(const d of xe){
  const side=[[-.28,-4.61],[48.87,-4.61],[49.16,-4.36],[49.16,4.62],[-.28,4.62]];
  netSheet(g,nickel,d*7.144,0,0,side,[[17,-1.4,3.42,1.47],[37,1.25,2.72,1.37]],[],.39,'x');
  for(const [v,w] of [[17,-1.4],[37,1.25]]){
   C(g,tin,d*7.39,w-.09,v+.11,.23,.83,2.22).rotation.y=-d*.13;
  }
  C(g,tin,7.16*d,0,-.45,.54,9.1,.32,.075);
  for(const v of [8,15.5,26,35.75,46.7]){
   C(g,nickel,d*7.12,-5.87,v,.36,2.80,1.08);
   yt(g,Ce,d*7.12,-6.78,v,.69,.4,'y',10);
  }
  // Front gasket has individual sprung fingers, with real gaps to the bezel.
  const profile=[[.03,0],[.53,.38],[1.63,.79],[2.44,.94],[3.68,.81],[4.19,.45],[4.43,.06],[4.38,-.04],[4.1,.17],[3.60,.57],[2.45,.7],[1.69,.57],[.61,.17],[.12,-.18]];
  for(let k=-2;k<=2;k++)netSheet(g,tin,2.73*k,d*4.96,0,profile.map(([v,w])=>[v,d*w]),[],[],2.49,'x');
  for(let k=-1;k<=1;k++)netSheet(g,tin,d*7.3,2.87*k,0,profile.map(([v,w])=>[d*w,v]),[],[],2.6,'y');
 }
 // 20-contact receptacle. The SFP paddle enters a real central slot.
 C(g,In,0,0,46.52,13.85,9.1,4.86,.28);
 for(const d of xe){
  C(g,In,0,d*2.65,42.23,13.75,3.89,4.24,.16);
  C(g,Pe,d*6.01,0,42.17,1.6,2.18,4.21,.12);
  for(let i=0;i<10;i++){
   const u=(i-4.5)*.8;
   const leaf=[[40.31,1.13],[41.79,.545],[42.41,.548],[43.35,.81],[44.01,.83],[44.01,1.12],[43.3,1.08],[42.39,.79],[41.82,.79],[40.31,1.32]];
   netSheet(g,Ns,u,0,0,leaf.map(([v,w])=>[v,d*w]),[],[],.355,'x');
   C(g,tin,u,-4.83,48.5+d*1.57,.38,.38,1.9);
  }
 }
 C(g,Be,0,.14,49.16,14.38,8.78,.43,.1);
 // Laser-cut spring tongue, with a pocket for the module's locking tooth.
 netSheet(g,Ce,0,-4.795,0,[[-2.13,.07],[2.13,.07],[2.36,5.42],[-2.36,5.42]],[[0,2.43,3.2,2.55]],[],.26,'y');
 for(const d of xe){
  const u=x+d*4.18;
  C(card,Be,u,-4.16,-55.41,2.56,.94,2.34,.11);
  C(card,kt(d>0?0x677854:0x867c43,.21,.29),u,-4.46,-57.29,1.9,1.40,3.65,.2);
  C(card,kt(d>0?0x95a681:0xb0a56c,.28,.25),u,-4.50,-59.05,1.62,1.11,.35,.14);
 }
 Nn(card,String(j+1),'#142430',x,-4.63,-59.065,2.72,3.04,'rear');
}
function sfpBoard(g,fin,gold,pins){
 const tinned=kt(0xc9c5b5,.64,.35),ceramic=kt(0xa47345,.24,.49);
 // The long aluminium extrusion has two transverse grooves. Corner cutouts
 // in the fins allow all four loaded push-pins to be fitted from above.
 C(g,In,0,-1.57,20.5,21.7,1.29,21.7,.24);
 netSheet(g,kt(0xa4adb0,.71,.4),0,.035,20.5,[[-31.5,-25.1],[31.5,-25.1],[31.5,25.1],[-31.5,25.1]],[],pins.map(([x,z,r])=>[x,z-20.5,r]),1.92,'y');
 for(let i=0;i<28;i++){
  const x=(i-13.5)*2.28;
  for(let [a,b] of [[-4.6,6.7],[7.92,33.17],[34.39,45.6]]){
   if(Math.abs(x)>21.8&&Math.abs(x)<29.6){if(a<0)a=4.71;if(b>35)b=36.29}
   C(g,fin,x,4.25,(a+b)/2,.67,6.51,b-a,.09);
  }
 }
 for(const [x,z] of pins){
  yt(g,Be,x,1.24,z,1.09,10.37);yt(g,Qe,x,1.18,z,2.68,.37);
  const coil=[];
  for(let i=0;i<=48;i++){const a=i*Math.PI/8;coil.push([x+2.01*Math.cos(a),1.48+i*.099,z+2.01*Math.sin(a)])}
  tube(g,coil,0xb7ab92,.237,70);
  yt(g,In,x,6.96,z,2.76,1.29,'y',24);yt(g,Pe,x,7.62,z,2.34,.14,'y',24);
  yt(g,Be,x,-3.98,z,1.66,.39);
  for(const d of xe){
   const barb=[[.145,-5.44],[.84,-5.44],[1.44,-4.36],[1.44,-4.18],[.96,-4.18],[.96,-3.8],[.145,-3.8]];
   netSheet(g,In,x,0,z,barb.map(([u,v])=>[d*u,v]),[],[],1.27);
  }
 }
 // VRMs and EEPROM lie beside the cages, clear of the two guide lands.
 for(const d of xe){
  for(const [x,z,w,h,n] of [[26.2,-24.6,4.21,4.72,7],[27.9,-12.7,3.53,4.08,4],[23.9,-42.2,2.16,2.8,3]]){
   C(g,In,x*d,-1.56,z,w,1.3,h,.12);
   for(let i=0;i<n;i++)for(const u of xe)C(g,tinned,d*x+u*(w/2+.31),-1.97,z+(i-(n-1)/2)*h/n,.73,.48,.28);
   yt(g,Ce,d*x-w*.32,-.89,z-h*.28,.22,.04,'y',8);
  }
  C(g,Be,d*26.35,.033,-32.16,5.72,4.45,5.8,.38);
  Nn(g,'2R2','#ccccbf',d*26.35,2.29,-32.16,4.42,1.8,'top');
  for(const [x,z,n,dx,dz] of [[23.1,-19.91,6,1.51,0],[31.7,-35.45,7,0,1.84],[22.56,-36.58,5,1.7,0],[22.2,-28.8,4,0,1.95],[2.65,-31.6,8,0,2],[23.07,-9.37,6,1.65,0]]){
   for(let j=0;j<n;j++){
    const u=d*(x+j*dx),v=z+j*dz;
    C(g,j%4?ceramic:In,u,-1.79,v,.76,.85,.96);
    for(const s of xe)C(g,tinned,u,-1.79,v+.62*s,.76,.85,.32);
   }
  }
  for(let k=0;k<14;k++)for(const row of [0,1]){
   const u=(k-6.5)*2.35,v=20.5+d*(row?13.3:5.84);
   C(g,ceramic,u,-4.035,v,.96,.5,.58);
   for(const a of xe)C(g,tinned,u+a*.59,-4.035,v,.30,.5,.58);
  }
 }
 // Auxiliary jumper next to J4, as shown in the manufacturer's board view.
 C(g,In,-27.46,-1.27,-41.74,5.16,1.87,5.19,.13);
 for(const u of xe)for(const v of xe){
  C(g,gold,-27.46+u*1.27,.97,-41.74+v*1.27,.56,6.25,.56);
  yt(g,tinned,-27.46+u*1.27,-3.9,-41.74+v*1.27,.62,.23,'y',10);
 }
 C(g,kt(0x293c52,.17,.51),-27.46,1.63,-43.01,5.06,4.56,2.49,.15);
 for(let i=0;i<3;i++){
  const u=25+i*1.95;
  yt(g,gold,u,-2.16,-51.97,.65,.11,'y',10);
  yt(g,Be,u,-2.093,-51.97,.33,.03,'y',10);
 }
}

function rearAIOM(parts,frame){
 const g=makePart(parts,'ocp-1',-18,13.7,-307.5);
 const gold=kt(0xe0af51,.59,.34),fin=kt(0xc6caca,.73,.36);
 // SFP cages sit on the PCB. The full nose bears four LED light pipes.
 const shape=[[-38,-56.5],[-37,-57.5],[37,-57.5],[38,-56.5],[38,24],[35.25,24],[35.25,27.5],[38,27.5],[38,54.5],[36.268,57.5],[34.2375,57.5],[34.2375,51.35],[31.7375,51.35]];
 const fr4=kt(0xd2b777,.07,.52);
 for(let j=3;j>=0;j--){
  const [a,b,x0,n,first]=aiomBanks[j];
  shape.push([b,56.75],[b-.13,56.88],[a+.13,56.88],[a,56.75]);
  if(j){
   const r=(a-aiomBanks[j-1][1])/2;
   for(let k=0;k<=10;k++){const t=k*Math.PI/10;shape.push([a-r+r*Math.cos(t),50.50+r-r*Math.sin(t)])}
  }
  // 0.75 mm clipped corners and a 0.62 mm, 30 degree bevel on each face.
  const tip=netSheet(g,fr4,0,-3,0,[[a+.13,56.88],[a+.75,57.5],[b-.75,57.5],[b-.13,56.88]],[],[],1.57,'y');
  const pos=tip.geometry.attributes.position;
  for(let k=0;k<pos.count;k++)if(pos.getY(k)>57.49)pos.setZ(k,pos.getZ(k)>.785?1.212:.358);
  tip.geometry.computeVertexNormals();
  for(let k=0;k<n;k++)for(const d of xe){
   const early=aiomEarly(first,k,d);
   const len=early?2.12:1.72;
   C(g,gold,x0+.60*k,-3+d*.8075,54.5+len/2,.38,.045,len);
  }
 }
 shape.push([-31.7375,51.35],[-34.2375,51.35],[-34.2375,57.5],[-36.268,57.5],[-38,54.5],[-38,27.5],[-35.25,27.5],[-35.25,24],[-38,24]);
 const pins=xe.flatMap(d=>[0,41].map(z=>[26.19*d,z,1.31]));
 const mount=xe.map(d=>[33.98*d,-49.75,1.21]);
 aiomLaminate(g,shape,[...pins,...mount]);aiomGuides(frame,g,gold);
 sfpBoard(g,fin,gold,pins);
 const holes=[];
 for(const [x,y] of sfpPorts){
  holes.push([x,y,15.22,10.24]);
  for(const d of xe)holes.push([x+d*4.18,-4.46,2.11,1.72]);
 }
 for(const x of [-30.52,-27.09,-23.66,-2,2,23.66,27.09,30.52])for(let k=0;k<4;k++)holes.push([x,5.22-k*3.42,2.24,2.26]);
 netSheet(g,Qe,0,0,-58.25,[[-40,-7.6],[-39.1,-8.5],[39.1,-8.5],[40,-7.6],[40,7.6],[39.1,8.5],[-39.1,8.5],[-40,7.6]],holes,[],1.5);
 // The ear stops at the shield face, 0.2 mm short of the inset panel.
 netSheet(g,Qe,0,0,-58.35,[[-40,-4.73],[-44.42,-4.73],[-45.33,-3.82],[-45.33,3.82],[-44.42,4.73],[-40,4.73]],[],[[aiomBoltX,0,1.81]],1.30);
 // Grounded return flanges, folded ears and captive fasteners. Keep the
 // flanges behind the mouth of the fixed guide when the card is seated.
 for(const d of xe){
  const x=d*33.98;
  C(g,Qe,x,-4.225,-50.84,3.28,.8,13.32,.22);
  yt(g,Ce,x,-3.21,-49.75,1.075,3.33,'y',14);
  ds(g,x,-1.32,-49.75,1.30);
  const ear=d<0?[[31.73,-2.14],[36.27,-2.14],[36.27,4.75],[35.6,5.42],[31.73,5.42]]:[[33.22,-2.14],[35.53,-2.14],[35.53,4.75],[34.84,5.42],[33.22,5.42]];
  netSheet(g,Qe,0,0,-56.87,ear.map(([u,v])=>[u*d,v]),[],[],1.26);
 }
 // Thirteen bowed EMI fingers, with a rolled nose and a narrow slit
 // between neighbours, as seen from the component side of BKT-0166L.
 const shield=[[-58.46,8.22],[-57.66,8.84],[-56.50,9.03],[-54.82,8.96],[-53.33,8.48],[-51.8,7.96],[-50.97,7.84],[-50.54,7.89],[-50.54,7.53],[-51.06,7.475],[-51.92,7.61],[-53.5,8.10],[-54.85,8.54],[-56.50,8.62],[-57.52,8.43],[-58.07,7.93]];
 for(let j=0;j<13;j++){
  const x=(j-6)*5.19;
  netSheet(g,fin,x,0,0,shield.map(([u,v])=>[u,v+.39*(1-Ze(v,7.475,9.03))]),[],[],4.88,'x');
 }
 // Folded pull tab opposite the captive thumb screw.
 C(g,In,39.33,.15,-65.15,1.31,9.27,13.7,.45);
 C(g,Pe,39.3,.15,-71.83,3.45,10.4,1.53,.45);
 for(const d of xe)C(g,Pe,38.63,.15+d*3.91,-65.15,1.4,1.06,12.63,.22);
 for(const [j,[x,y,z]] of sfpPorts.entries())sfpCage(g,x,y,z,j);
}
// Off-machine cable runs continue outside the service area. Keep the full
// diameter at the boot and soften only the remote end of each displayed run.
const deskCordEnds=[];
function externalLead(parent,geom,material,fade=.74){
 const {tubularSegments:n,radialSegments:r}=geom.parameters;
 const rgba=new Float32Array(4*(n+1)*(r+1)).fill(1);
 for(let k=0;k<=n;k++){
  const opacity=1-Ze(k/n,fade,1);
  for(let j=0;j<=r;j++)rgba[4*(k*(r+1)+j)+3]=opacity;
 }
 geom.setAttribute('color',new Fe(rgba,4));
 // The bench shows only the near end of an external lead. In the sorting
 // view end the illustration before the neighbouring parts on the mat.
 const colour=geom.attributes.color,home=rgba.slice(),length=geom.parameters.path.getLength();
 let clipped=false,park=0;
 // Fade the remote run before it would pass through the end of the
 // worktop recess. Keep the ferrule and the entire grip opaque.
 const update=(short,u)=>{
   if(short===clipped&&u===park)return;
   clipped=short;park=u;
   for(let k=0;k<=n;k++){
    const s=k*length/n,i=k*(r+1)*4+3;
    const alpha=short?1-Ze(s,25,78):home[i];
    const throat=parent.userData.stopAt??80;
    const end=1-Ze(s,throat-1,throat);
    for(let j=0;j<=r;j++)colour.array[i+4*j]=fi.lerp(alpha,end,Ze(u,0,.42));
   }
   colour.needsUpdate=true;
 };
 deskCordEnds.push(active=>update(active,park));
 parent.userData.stowTail??=[];
 parent.userData.stowTail.push(u=>update(clipped,u));
 const coat=material.clone();coat.transparent=true;coat.vertexColors=true;coat.depthWrite=false;
 const lead=sl(parent,geom,coat,0,0,0);lead.userData.joint=true;
 // The flexible cable is a separate surface, never a grip or release catch.
 lead.userData.control='';lead.userData.rackTail=true;return lead;
}
function restCord(g,amount,x,y,z){
 g.position.x=fi.lerp(g.position.x,x,amount);
 g.position.y=fi.lerp(g.position.y,y,amount);
 g.position.z=fi.lerp(g.position.z,z,amount);
 for(const update of g.userData.stowTail??[])update(amount);
}
// The workbench owns free patch leads, even when their host leaves.
function looseCordVisible(s){
 return !s.solo&&!s.exploded&&!s.rack&&!s.railLab&&!s.transition;
}
function osfpLead(frame,nic){
 const [x,y,z]=cxPort,pos=nic.position;
 let travel=0,release=0;
 function latch(){
  const open=Ze(travel+release,0,.19)*(1-Ze(travel,5.5,6.15));
  for(const [d,flap] of cxCatches.get(nic)||[])flap.rotation.x=-d*.09*open;
 }
 const p=joint(frame,'nic-1/plug',pos.x+x,pos.y+y,pos.z+z,(g,t)=>{
  const pull=Ze(t,0,.52),aside=Ze(t,.49,.8),lower=Ze(t,.63,1);
  travel=123*pull;latch();
  g.position.z-=travel;g.position.x-=36*aside;
  g.rotation.z=-Math.PI/2*aside;
  restCord(g,lower,-56,-6.34,-491);
  shapeLead(pull,aside);
 },[-4.62,1.35,-21.8]);
 joints.get('nic-1/plug').duration=1.12;
 // 400G flat-top DAC. Keep the hidden shank sized to the training cage and stroke.
 const shell=kt(0xc3c8ca,.63,.37),boot=kt(0x20232a,.08,.54),jacket=kt(0x262b32,.08,.54);
 const sleeve=kt(0x181b21,.08,.54),gold=kt(0xdcb564,.63,.37);
 const blue=kt(0x1085b8,.1,.46),rib=kt(0x2b9ac6,.1,.46);
 blue.userData.dacLoop='frame';rib.userData.dacLoop='rib';
 const B=cxStop;
 C(p,Be,0,0,(B-12.24)/2,.45,22.26,B+12.24);
 for(const d of xe){
  C(p,shell,d*2.405,0,(B-12.24)/2,4.69,22.58,B+12.24,.26);
  C(p,Be,d*2.5,0,-1.58,4.92,22.66,.63,.14);
  C(p,Qe,d*2.55,0,-7.17,5.04,22.64,10.56,.36);
  C(p,Ce,0,d*11.294,1.9,6.28,.09,26.6);
  yt(p,Be,5.09,d*8.35,-6.88,1.49,.12,'x');
  yt(p,_e,5.18,d*8.35,-6.88,1.18,.11,'x');
  for(const u of xe)C(p,Ce,5.25,d*8.35,-6.88,.05,u>0?.32:1.46,u>0?1.46:.32);
 }
 // The broad face bears on the heat sink above the cage.
 for(const d of xe){
  C(p,Be,-4.77,d*9.08,21.67,.09,.19,37.62);
  C(p,Be,-4.77,0,21.67+d*18.72,.09,17.97,.18);
  yt(p,Be,-4.765,9.36*d,43.08,.84,.08,'x',12);
  yt(p,_e,-4.822,9.36*d,43.08,.49,.046,'x',12);
 }
 // RHS guard lips and 1 mm card, 3.9 mm from the lower shell.
 C(p,We,0,0,B-.03,8.47,21.7,.16);
 netSheet(p,shell,-4.25,0,B,[[-.3,-11.24],[4.51,-11.24],[4.91,-10.84],[4.91,10.84],[4.51,11.24],[-.3,11.24]],[],[[2.7,-9.94,.62],[2.7,9.94,.62]],1,'x');
 netSheet(p,shell,4.25,0,B,[[-.3,-8.125],[3.52,-8.125],[3.92,-7.725],[3.92,7.725],[3.52,8.125],[-.3,8.125]],[],[[2.62,-5.6,.75],[2.62,5.6,.75]],1,'x');
 netSheet(p,kt(0x185642,.08,.54),cxPaddle,0,B,[[-.2,-9.385],[3.8,-9.385],[3.8,9.385],[-.2,9.385]],[],[],1,'x');
 const bevel=netSheet(p,kt(0xc2a668,.08,.6),cxPaddle,0,B,[[3.8,-9.385],[3.85,-9.385],[4.10,-9.135],[4.10,9.135],[3.85,9.385],[3.8,9.385]],[],[],1,'x');
 const edge=bevel.geometry.attributes.position;
 for(let i=0;i<edge.count;i++)edge.setZ(i,edge.getZ(i)+(edge.getZ(i)>.5?-1:1)*(edge.getX(i)-3.8));
 bevel.geometry.computeVertexNormals();
 // Each pair of Vcc pins (15/16 and 45/46) wipes one continuous 0.98 mm land.
 for(const d of xe){
  for(let j=0;j<30;j++){
   if(j===15)continue;
   const power=j===14,ground=(j<13&&j%3===0)||(j>16&&j%3===2);
   const a=1.05,b=4.1-(ground?.55:power?.85:1.4);
   C(p,gold,cxPaddle+d*.5175,cxPinY(d,power?14.5:j),B+(a+b)/2,.035,power?.98:.38,b-a);
  }
  C(p,Qe,d*4.745,0,B-1.23,.09,20,.34);
 }
 const label=hi(29,14,12,c=>{
  c.fillStyle='#efefe9';c.fillRect(0,0,29,14);c.fillStyle='#262d32';
  c.font='bold 3.08px sans-serif';c.fillText('OSFP   400G',1.5,4.1);
  c.font='2.1px monospace';c.fillText('PASSIVE DAC  26AWG',1.5,7.21);
  for(let i=0;i<55;i++)c.fillRect(1.6+i*.47,8.73,.13+(i*19%7)*.039,3.87);
 });
 Le(p,label,4.769,0,24.17,29,14,'right');
 // A stamped sliding latch on each edge is folded up to meet the pull loop.
 const q=joint(p,'nic-1/tab',-6.4,0,-13,(g,t)=>{
  // Hold the loop through the axial stroke, then let it return as the lead moves aside.
  release=4.5*(joints.get('nic-1/plug').target?Ze(t,0,.22):t);
  g.position.z-=release;latch();
 },[-1.05,0,-33.7]);
 for(const d of xe){
  netSheet(q,_e,0,d*11.415,0,[[.71,-.91],[8.87,-.91],[8.87,20.9],[8.12,22.4],[4.43,22.4],[3.81,20.9],[3.81,2.63],[.71,2.63]],[[6.37,14.3,2.53,4.5]],[],.23,'y');
  C(q,blue,.42,d*10.42,.53,1.79,2.35,4.98,.48);
  C(q,blue,.22,d*10.07,-1.64,1.53,2.67,4.81,.42);
 }
 const loop=new Zs(),hole=new Gs();
 function rounded(s,l,r,h,a){
  s.moveTo(l+a,-h);s.lineTo(r-a,-h);s.quadraticCurveTo(r,-h,r,-h+a);
  s.lineTo(r,h-a);s.quadraticCurveTo(r,h,r-a,h);s.lineTo(l+a,h);
  s.quadraticCurveTo(l,h,l,h-a);s.lineTo(l,-h+a);s.quadraticCurveTo(l,-h,l+a,-h);
 }
 rounded(loop,-36.8,1.85,11.12,3.94);rounded(hole,-24.55,-1.83,8.21,2.66);
 loop.holes.push(hole);
 const strap=new vs(loop,{depth:1.06,bevelEnabled:true,bevelSize:.2,bevelThickness:.2,bevelSegments:2,curveSegments:5});
 sl(q,strap,blue,.53,0,0).rotation.y=-Math.PI/2;
 for(let i=0;i<6;i++)C(q,rib,-.845,0,-26.9-i*1.58,.38,16.38,1.01,.17);
 // Single continuous moulding, drafted from a rounded rectangle into a round ferrule.
 const profile=[[12.26,4.79,9.21,1.81],[12.66,4.97,9.47,2.04],[15.7,4.97,9.47,2.04],
  [16.2,4.93,9.23,2.26],[19.44,4.81,6.26,3.27],[22.78,4.7,4.81,4.57],
  [27.28,4.53,4.53,4.53],[31.9,4.25,4.25,4.25],[32.48,4.03,4.03,4.03]];
 const v=[],idx=[],count=20;
 for(const [k,[a,w,h,r]] of profile.entries())for(let j=0;j<count;j++){
  const side=Math.floor(j/5),fraction=r===w?(j%5+.5)/5:(j%5)/4;
  const u=(side+fraction)*Math.PI/2,i=k*count+j,b=k*count+(j+1)%count;
  v.push((side===0||side===3?w-r:r-w)+r*Math.cos(u),(side<2?h-r:r-h)+r*Math.sin(u),-a);
  if(k)idx.push(i-count,i,b,b,b-count,i-count);
 }
 const tail=new Ye();tail.setAttribute('position',new Fe(new Float32Array(v),3));tail.setIndex(idx);tail.computeVertexNormals();
 sl(p,tail,boot,0,0,0);
 yt(p,boot,0,0,-32.46,4.04,.11,'z',20);
 yt(p,sleeve,0,0,-37.92,4.56,11.24,'z',20);
 yt(p,boot,0,0,-46.22,4.71,10.92,'z',20);
 for(const z of [-41.17,-51.25])yt(p,sleeve,0,0,z,4.75,.47,'z',20);
 const wrap=hi(23,10,12,c=>{
  c.fillStyle='#e3e4de';c.fillRect(0,0,23,10);c.fillStyle='#242a31';c.textAlign='center';
  for(const u of [5.75,17.25]){
   c.font='bold 3.6px sans-serif';c.fillText('S6',u,4.59);
   c.font='1.87px monospace';c.fillText('400G',u,7.67);
  }
 });
 wrap.userData.dacWrap=true;
 yt(p,wrap,0,0,-58.36,4.56,10,'z',20);
 // 8.9 mm DAC. A straight ferrule, circular bend and tangent form a constant-length
 // run. The loose loop opens beyond the plug as the contact paddle clears the cage.
 const steps=82,sides=16,route=Array.from({length:steps+1},(_,i)=>new I(0,0,-38-5*i));
 const tubeGeo=new Zr(new Qa(route),steps,4.45,sides,false);
 p.userData.stopAt=81;
 externalLead(p,tubeGeo,jacket,.62);
 const posAttr=tubeGeo.attributes.position,norm=tubeGeo.attributes.normal;
 const ring=Array.from({length:sides+1},(_,i)=>[Math.cos(i*2*Math.PI/sides),Math.sin(i*2*Math.PI/sides)]);
 function shapeLead(pull,aside){
  const radius=190-49*pull,angle=1.43+.21*pull,elev=-.12-.056*aside;
  const ex=-Math.cos(elev),ey=Math.sin(elev);
  for(let i=0;i<=steps;i++){
   const d=5*i-30,straight=130,bend=Math.max(0,d-straight),a=Math.min(angle,bend/radius),s=Math.max(0,bend-radius*angle);
   const sn=Math.sin(a),cs=Math.cos(a),run=radius*(1-cs)+s*sn;
   const x=ex*run,y=ey*run,z=-68-Math.min(straight,d)-radius*sn-s*cs;
   for(let j=0;j<=sides;j++){
    const [u,v]=ring[j],l=i*(sides+1)+j;
    const nx=ey*u+ex*cs*v,ny=-ex*u+ey*cs*v,nz=sn*v;
    posAttr.setXYZ(l,x+4.45*nx,y+4.45*ny,z+4.45*nz);
    norm.setXYZ(l,nx,ny,nz);
   }
  }
  posAttr.needsUpdate=norm.needsUpdate=true;tubeGeo.computeBoundingBox();tubeGeo.computeBoundingSphere();
 }
 shapeLead(0,0);
}

// E25GSFP28SR-style SR transceiver. The card, its two cages, both optical
// transceivers and each duplex patch lead are separate mechanical assemblies.
function sfpTransceiver(frame,ocp,j){
 const [x,y,z]=sfpPorts[j],n=j+1,sign=j?-1:1,id='ocp-1/',pos=ocp.position;
 const metal=kt(0xd4d3c9,.71,.35),steel=kt(0xaaaead,.74,.29),brass=kt(0xe0b663,.62,.34);
 const bezel=kt(0x323438,.13,.49),abs=kt(0x191b20,.08,.62);
 const m=joint(frame,id+'optic'+n,pos.x+x,pos.y+y,pos.z+z,(g,t)=>{
  // First disengage the edge completely. Keep the connector on the cage
  // axis until the 43 mm paddle is fully outside the shield.
  g.position.set(pos.x+x,pos.y+y,pos.z+z);
  g.position.z-=62*Ze(t,0,.91);
  g.position.x+=sign*5*Ze(t,.71,1);
  flexLatch();
 },[0,4.295,-5.5]);
 joints.get(id+'optic'+n).duration=.67;
 target(ocp,id+'cage'+n,x,y+4.73,z+.2);
 target(m,id+'jack'+n,0,-.37,sfpFace-.04);
 // Stamped upper and lower half shells leave room for the contact tongue.
 C(m,metal,0,0,19.32,13.45,8.51,39.4,.27);
 C(m,steel,0,0,-1.43,13.53,8.54,2.62,.15);
 for(const d of xe){
  C(m,Be,d*6.736,1.35,19.01,.035,.118,38.91);
  C(m,steel,d*6.11,4.24,20.35,.61,.11,36,.04);
  C(m,metal,0,d*3.96,39.45,12.66,.56,1.07,.13);
  C(m,bezel,0,d*2.02,39.08,12.14,2.99,.18);
  yt(m,steel,d*5.97,4.285,30.51,.58,.13,'y',12);
  for(const a of xe)C(m,Pe,d*5.97,4.36,30.51,.78,.026,.11).rotation.y=a*.785;
  // Ten lands per side, ground fingers touch first. The cap clears the receptacle.
  for(let i=0;i<10;i++){
   const tail=(d>0?[0,4,7,9]:[0,9]).includes(i)?43.61:43.08;
   C(m,brass,(i-4.5)*.8,d*.516,(39.46+tail)/2,.51,.032,tail-39.46);
  }
 }
 netSheet(m,kt(0x145640,.15,.56),0,0,0,[[-4.77,38.97],[-4.77,43.35],[-4.39,43.86],[4.39,43.86],[4.77,43.35],[4.77,38.97]],[],[],1,'y');
 const label=hi(33,10.7,18,c=>{
  c.fillStyle='#fafaf6';c.fillRect(0,0,33,10.7);
  c.fillStyle='#253744';c.font='bold 2.05px sans-serif';c.fillText('25GBASE-SR',1,2.78);
  c.fillStyle='#146176';c.fillText('SFP28',24.26,2.78);
  c.fillStyle='#1d2428';c.font='bold 1.23px monospace';
  c.fillText('850 nm  MMF   LC     CLASS 1 LASER',1,4.64);
  c.font='1.27px monospace';c.fillText('E25GSFP28SR       P'+n+'     DEMO',1,6.41);
  for(let i=0;i<79;i++)c.fillRect(1+i*.39,7.13,.08+((i*37+9*n)%7)*.036,2.52);
 });
 Le(m,label,0,4.279,19.58,33,10.7,'spine');
 // Duplex LC receptacle. The narrow centre post, guide rails, catch
 // windows and optical sleeves are hollow down to the end of each ferrule.
 const f=sfpFace;
 C(m,steel,0,-3.95,(f-2.6)/2,13.46,.69,-f-2.6,.11);
 C(m,metal,0,.23,(f-2.6)/2,.78,7.83,-f-2.6,.11);
 for(const d of xe){
  const u=3.125*d;
  C(m,metal,6.405*d,.24,(f-2.6)/2,.69,7.91,-f-2.6,.085);
  for(const s of xe){
   C(m,metal,u+s*1.975,3.53,(f-2.6)/2,1.43,1.39,-f-2.6,.09);
   C(m,bezel,u+s*2.535,-.46,-7.79,.261,5.9,10.42);
  }
  C(m,abs,u,-.36,-3.10,5.16,6.55,.73);
  const ring=Array.from({length:24},(_,k)=>[1.32*Math.cos(k*Math.PI/12),1.32*Math.sin(k*Math.PI/12)]);
  netSheet(m,steel,u,-.51,-4.57,ring,[],[[0,0,.69]],1.91);
  yt(m,0x212733,u,-.51,-3.59,.64,.152,'z',16);
  // The contact springs wrap the shoulder just outside the retaining cage.
  for(let i=0;i<4;i++){
   C(m,steel,d*6.72,-3.18+i*2.04,-2.69,.38,1.72,3.26,.12);
   const strip=[[-4.27,4.11],[-2.13,4.46],[-.72,4.46],[-.12,4.22],[-.12,4.06],[-2.06,4.20],[-4.19,3.94]];
   netSheet(m,metal,d*(.81+i*1.71),0,0,strip,[],[],1.44,'x');
  }
 }
 // A steel flip-down bale is pinned to the sides of the optical block.
 // Its cam lifts the locking tooth clear of the punched cage window.
 const tooth=Xe(m,0,-4.22,2.35);tooth.userData.joint=true;
 netSheet(tooth,steel,0,0,0,[[-.84,.19],[-.84,-.73],[-.51,-.92],[.97,-.02],[.97,.19]],[],[],2.46,'x');
 function flexLatch(){
  const travel=pos.z+z-m.position.z;
  const snap=Ze(travel,.38,1.47)*(1-Ze(travel,2.89,4.59));
  tooth.position.y=-4.22+.84*Math.max(snap,opening);
 }
 let opening=0;
 const bale=joint(m,id+'bail'+n,0,-2.67,-10.18,(g,t)=>{
  opening=Ze(t,.41,.95);g.rotation.x=-t*1.48;flexLatch();
 },[0,7.41,-2.44]);
 for(const d of xe){
  const path=[[.72,-.55],[1.06,.11],[.76,1.22],[-.68,5.6],[-1.49,7.55],[-3.65,7.55],[-3.75,6.46],[-2.06,1.13],[-1.39,-.26],[-.5,-.71]];
  netSheet(bale,metal,d*6.91,0,0,path,[],[[0,.29,.52]],.4,'x');
  yt(m,steel,d*6.915,-2.38,-10.18,.48,.79,'x',14);
  yt(m,Ce,d*7.31,-2.38,-10.18,.31,.08,'x',12);
  yt(bale,steel,d*6.77,7.18,-2.43,.43,2.38,'z',12);
  // TX and RX arrowheads are stamped into the two ends of the bale.
  netSheet(bale,kt(0xf9edc0,.24,.37),d*3.125,7.615,-2.45,[[-1.2,d*.66],[1.2,d*.66],[0,-d*.88]],[],[],.04,'y');
 }
 C(bale,kt(0xb4b09c,.66,.32),0,7.19,-2.43,13.65,.80,2.58,.18);
 yt(bale,Ce,0,7.61,-2.43,.355,.07,'y',16);
 C(bale,steel,0,7.07,-3.67,12.9,.38,.32,.09);
 // The dust plug protects both bores during transfer. Remove before LC insertion.
 const cap=Xe(m,0,-.17,f);cap.userData.joint=true;cap.userData.control=id+'jack'+n;
 for(const d of xe)C(cap,abs,d*3.125,0,1.27,4.57,5.57,3.06,.33);
 C(cap,abs,0,0,-.48,11.84,5.89,1.23,.39);
 for(const d of xe)C(cap,bezel,4.3*d,0,-1.09,1.59,4.77,.17,.08);
 Nn(cap,'SR  '+n,'#bcc1c0',0,0,-1.13,4.54,1.97,'rear');
 cap.visible=false;
 joints.get(id+'optic'+n).dust=cap;
 sfpDuplex(frame,ocp,j);
}

// 6.25 mm LC duplex spacing. The two ceramic ferrules, individual spring
// latches and keyed bodies come out as a pair under the one release bridge.
function sfpDuplex(frame,ocp,j){
 const [x,y,z]=sfpPorts[j],n=j+1,sign=j?-1:1,id='ocp-1/',pos=ocp.position;
 const module=joints.get(id+'optic'+n).g;
 const aqua=kt(0x1fbcbb,.055,.49),grip=kt(0x1e9e9e,.065,.54);
 const ivory=kt(0xe3d9bb,.08,.54),cream=kt(0xf5efdb,.12,.43),ferrule=kt(0xf5f4ee,.09,.29);
 const tails=[];
 let pressed=0,withdrawal=0,drift=0,lastFlat,lastPull;
 function follow(g){
  // LC is keyed to the moving transceiver, including a loose paddle
  // being carried to the card. Only the last part of the pull belongs
  // to the cable well, which stays with the workstation.
  g.position.copy(module.position);
  g.position.z+=sfpFace-withdrawal;
  const across=Ze(Math.hypot(g.position.x-(j?-32:-5),g.position.z+426),65,180);
  restCord(g,drift,j?-32:-5,-8.33,-426);
  g.position.y+=245*across*Ze(drift,0,.22)*(1-Ze(drift,.78,1));
  // A lead resting beside a loose module cannot sag through the mat.
  // Only re-tessellate when the bend actually changes.
  const flat=Math.max(drift,across*(1-Ze(g.position.y,8,16)));
  if(lastFlat!==flat||lastPull!==withdrawal){
   lastFlat=flat;lastPull=withdrawal;
   for(const tail of tails)tail(withdrawal,flat);
  }
 }
 const p=joint(frame,id+'plug'+n,pos.x+x,pos.y+y,pos.z+z+sfpFace,(g,t)=>{
  withdrawal=27*Ze(t,0,.54);drift=Ze(t,.54,1);
  follow(g);
  const eject=joints.get(id+'plug'+n).target;
  pressed=eject?1-Ze(withdrawal,8.1,13):Ze(withdrawal,.63,1.56)*(1-Ze(withdrawal,6.14,8.31));
  if(!t)pressed=0;
  joints.get(id+'tab'+n)?.apply();
 },[sign*3.1,2.385,-12.45]);
 joints.get(id+'plug'+n).follow=()=>follow(p);
 joints.get(id+'plug'+n).duration=.84;
 const tab=joint(p,id+'tab'+n,0,1.53,5.31,(g,t)=>{
  g.rotation.x=.217-.133*Math.max(t,pressed);
 },[0,.295,-13.8]);
 // Picking the boot selects this lead without actuating its release tab.
 const boots=Xe(p);boots.userData.joint=true;boots.userData.control='lead/'+id+'plug'+n;
 for(const d of xe){
  const u=3.125*d;
  C(p,ivory,u,-.505,.93,4.52,4.42,10.84,.13);
  C(p,cream,u,-.505,5.38,4.61,4.47,1.02,.12);
  C(p,ivory,u,-.51,-6.63,5.16,5.01,8.26,.24);
  for(const a of xe)C(p,cream,u+2.49*a,-.46,-6.92,.36,3.49,5.84,.10);
  yt(p,0x9b9e93,u,-.51,6.45,1.18,.39,'z',16);
  yt(p,ferrule,u,-.51,7.49,.625,2.18,'z',20);
  yt(p,0xb0d4d5,u,-.51,8.587,.16,.021,'z',12);
  // Each cantilever has a square retaining face and a beveled lead-in.
  C(tab,cream,u,0,-5.64,1.98,.53,11.8,.14);
  netSheet(tab,ivory,u,0,0,[[-4.33,.2],[-4.33,.89],[-3.49,.89],[-1.08,.21]],[],[],2.27,'x');
  C(tab,cream,u,-.04,-11.81,2.1,.58,2.16,.16);
  C(p,aqua,u,-.51,-12.5,5.67,5.63,4.14,.47);
  C(p,grip,u,-.51,-14.66,5.7,5.63,.96,.26);
  Nn(p,d>0?'A':'B','#174849',u,2.334,-12.47,2.55,2.36,'top').rotation.z=Math.PI;
  yt(boots,aqua,u,-.51,-16.71,2.58,3.53,'z',20);
  yt(boots,grip,u,-.51,-22.61,1.53,10.7,'z',18);
  for(let k=0;k<6;k++){
   const radius=2.56-k*.188;
   yt(boots,aqua,u,-.51,-18.81-k*1.62,radius,1.07,'z',20);
  }
  yt(boots,aqua,u,-.51,-28.15,1.47,1.71,'z',18);
  const run=sfpFiber(p,j,d);
  tails.push(run);run(0,0);
 }
 C(p,ivory,0,-.51,-6.93,2.45,5.06,7.0,.27);
 C(tab,cream,0,.02,-12.65,8.92,.68,3.15,.22);
 C(tab,cream,0,.03,-14.05,5.38,.67,2.71,.21);
 for(let k=0;k<3;k++)C(tab,ivory,0,.393,-12.83-k*.86,4.51,.16,.32,.079);
 // Duplex zipcord cuff, outside the strain-relief. The two leads remain
 // separate through the bend and share the same selectable lead.
 const marker=Xe(boots,0,-.51,-43.76);
 C(marker,0xe8ebde,0,0,0,8.72,2.68,9.41,.62);
 Nn(marker,'P'+n,'#184253',0,1.361,1.85,6.55,3.91,'top').rotation.z=Math.PI;
 Nn(marker,'OM4','#194d50',0,1.361,-1.74,6.69,2.64,'top').rotation.z=Math.PI;
 for(const s of xe)C(marker,grip,0,0,s*4.13,8.79,2.75,.51,.18);
}
function sfpFiber(parent,j,d){
 // Strip length is parameterised by arc distance. Outside the boot the
 // fibres merge gently to a 2 x 2 mm zipcord, then sweep round the rack.
 const steps=116,sides=10,r=1.0;
 const route=Array.from({length:steps+1},(_,i)=>new I(0,0,-28.58-4*i));
 const geo=new Zr(new Qa(route),steps,r,sides,false);
 parent.userData.stopAt=153;
 externalLead(parent,geo,kt(d===1?0x29bcb9:0x35cdca,.045,.52),.71);
 const pos=geo.attributes.position,norm=geo.attributes.normal;
 const ring=Array.from({length:sides+1},(_,i)=>[Math.cos(i*2*Math.PI/sides),Math.sin(i*2*Math.PI/sides)]);
 return (withdrawal,drift)=>{
  const R=50+14*j+withdrawal*.12,straight=248+26*j-withdrawal*.72;
  for(let i=0;i<=steps;i++){
   const s=i*4,over=Math.max(0,s-straight),a=Math.min(Math.PI/2,over/R),b=Math.max(0,over-R*Math.PI/2);
   const sn=Math.sin(a),cs=Math.cos(a),off=d*(3.125-2.072*Ze(s,22,82));
   const x=R*(1-cs)+b+cs*off,y=-.51-fi.lerp(8.1+2.6*j,1.92,drift)*Ze(s,20,185-36*drift);
   const z=-28.58-Math.min(s,straight)-(R-off)*sn;
   for(let k=0;k<=sides;k++){
    const [u,v]=ring[k],index=i*(sides+1)+k;
    pos.setXYZ(index,x+r*u*cs,y-r*v,z+r*u*sn);
    norm.setXYZ(index,u*cs,-v,u*sn);
   }
  }
  pos.needsUpdate=norm.needsUpdate=true;
  geo.computeBoundingBox();geo.computeBoundingSphere();
 };
}

// The carrier, module and lead have separate pick roots. Resolve them in
// that order after the guides, workbench and transfer paths have moved.
function followSfp(card){
 for(const {optic,plug} of sfpUnits){
  const mod=joints.get(optic),lc=joints.get(plug);
  if(!mod.g.userData.parked)mod.apply();
  if(card.userData.parked&&mod.t<1)mod.g.visible=true;
  lc.follow();
  if(lc.t<1&&mod.g.visible)lc.g.visible=true;
 }
}
function sfpVisibility(state,k,visible){
 for(const n of [1,2]){
  const id='ocp-1/',lc=joints.get(id+'plug'+n),mod=joints.get(id+'optic'+n);
  const active=visible&&!state.solo;
  lc.g.visible=active&&(lc.t<1||!state.exploded&&k===id+'jack'+n)||lc.t===1&&looseCordVisible(state);
  mod.g.visible=active&&(mod.t<1||state.rack&&!rackWorkbench(state)&&!state.exploded&&sfpUnit(state.cableEnd)?.n!==n&&
    (k===id+'cage'+n||k===id+'bail'+n));
  mod.dust.visible=lc.t===1&&k!==id+'jack'+n&&state.cableEnd!==id+'plug'+n&&state.patch!=='lc'+n+'/near';
 }
}
// Map the two staged items and the visible receptacle independently. A
// hit on the other line, a dust cap or the fibre itself cannot advance.
function sfpSurface(key,action,item,point){
 const id='ocp-1/',n=key.at(-1),tip=targets.get(key);
 const q=tip.g.worldToLocal(point.clone()).sub(tip.point);
 const op=key.slice(id.length,-1),plug=id+'plug'+n,optic=id+'optic'+n;
 if(op==='bail'||op==='tab')return action===key;
 if(op==='plug')return action===plug&&q.z>=-3.1&&q.z<=12.6;
 if(op==='optic')return action===optic&&q.z<5.7&&q.z>-7.8;
 if(op==='jack'){
  if(action===plug){const p=joints.get(plug).g.worldToLocal(point.clone());return p.z> -15.21&&p.z<.5}
  return action===optic&&Math.abs(q.x)<6.94&&Math.abs(q.y)<4.75&&q.z>-.53&&q.z<10.73;
 }
 if(op==='cage'){
  if(action===optic)return true;
  return item&&Math.abs(q.x)<8.1&&q.y<1.37&&q.y> -10.68&&q.z> -1.19&&q.z<49.13;
 }
 return false;
}

function networkHardware(frame,parts){
 const nic=parts.get('nic-1'),ocp=parts.get('ocp-1'),u=nic.position;
 osfpLead(frame,nic);
 const [x,y,z]=cxBolt;
 screw(frame,'nic-1/bolt',u.x+x,u.y+y+.30,u.z+z,2.92);
 target(nic,'nic-1/hole',x,y,z);target(nic,'nic-1/port',...cxPort);
 target(nic,'nic-1/grip',6.86,12.82,27);target(nic,'nic-1/edge',7.6,-51.55,pcieKey);
 slotTarget(frame,nic,'nic-1',[slotsX[5],59,-305],[10,-12,19]);
 joint(frame,'nic-1/lift',0,0,0,()=>{});target(nic,'nic-1/lift',6.9,12.8,-23);
 for(let i=0;i<2;i++)sfpTransceiver(frame,ocp,i);
 const bolt=joint(ocp,'ocp-1/bolt',aiomBoltX,0,-62,(g,t)=>{g.position.z-=4.7*t;g.rotation.z=-Math.PI*5*t},[0,0,-2.48]);
 const ring=Array.from({length:28},(_,k)=>[4.22*Math.cos(k*Math.PI/14),4.22*Math.sin(k*Math.PI/14)]);
 netSheet(ocp,Ce,aiomBoltX,0,-59.3225,ring,[],[[0,0,1.81]],.645);
 yt(bolt,Be,0,0,4.5,1.50,10,'z');
 yt(bolt,kt(0x519fd9,.27,.46),0,0,0,3.97,4.71,'z',28);
 for(let i=0;i<24;i++){const a=i*Math.PI/12;yt(bolt,0x4287c2,Math.cos(a)*3.88,Math.sin(a)*3.88,0,.195,4.12,'z',6)}
 yt(bolt,Ce,0,0,-2.33,2.53,.20,'z',24);
 for(const d of xe)C(bolt,Pe,0,0,-2.445,3.48,.71,.07).rotation.z=.29+d*Math.PI/4;
 joint(frame,'ocp-1/release',0,0,0,()=>{});
 joints.get('ocp-1/release').flex=aiomSprings.get(parts.get('main-1'));
 target(ocp,'ocp-1/release',-34,0,-59);
 target(ocp,'ocp-1/grip',39.3,.15,-72.595);target(ocp,'ocp-1/edge',-9.4625,-2.17,55.56);
 target(frame,'ocp-1/seat',-55.18,12.33,-363.50);
}
function networkPose(kind,w,T,P,f,S){
 if(kind==='nic'){
  // Clear the rear opening before raising the card in the exploded view.
  // This motion must be reversible without advancing the service procedure.
  const plug=joints.get('nic-1/plug'),tab=joints.get('nic-1/tab');
  if(!plug.t&&!plug.target&&(T||plug.preview)){
   const pull=Ze(T,0,.28);
   if(plug.preview!==pull){
    plug.preview=pull;
    tab.apply(Math.max(tab.t,Number(re.exploded)*Ze(pull,0,.16)*(1-Ze(pull,.78,1))));
    plug.apply(Ze(pull,.16,1));
   }
   T=Ze(T,.28,1);P=T;
  }else if(plug.t||plug.target)plug.preview=0;
  const t=Ze(joints.get('nic-1/lift').t,0,1);
  w.y+=141*P+13*t*(1-P)+42*(S?Ze(f,.65,1):f);
  w.z+=6*Ze(T,.18,.34)+91*f;
 }else{
  const release=joints.get('ocp-1/release'),t=Ze(release.t,0,1);
  const travel=154*P+12*t*(1-P)+90*f;
  w.z-=travel;release.flex?.(travel);
 }
}
function networkCamera(k,c,box,extension){
 const focus=(yaw,tilt,w,h,d)=>{box.setFromCenterAndSize(c,new I(w,h,d));return {yaw:on(yaw),tilt:on(tilt)}};
 if(k.startsWith('nic-')){
  if(/\/(tab|plug|port)$/.test(k)){
   const port=targets.get('nic-1/port');c.copy(port.g.localToWorld(port.point.clone()));
   if(k.endsWith('/tab')){c.z-=25;return focus(228,17,66,53,83)}
   // Keep the free OSFP nose clear of the adjacent slot silhouettes.
   c.z-=81;c.x-=17;c.y-=45;
   return focus(220,29,101,155,205);
  }
  if(/\/(bolt|hole)$/.test(k))return focus(197,61,69,41,64);
  if(k.endsWith('/edge')){c.y+=7.75;c.z+=24.8;return focus(84,-9,29,46,116)}
  if(k.endsWith('/seat')){c.y+=74;c.z+=2;return focus(78,11,68,191,203)}
  if(k.endsWith('/lift')&&re.flags[k]){c.y-=33;c.z+=15;return focus(84,7,54,92,151)}
  c.z+=k.endsWith('/grip')?-30:21;c.y-=16;return focus(-24,60,103,123,204);
 }
 if(k.endsWith('/edge')){c.x+=9.4625;c.z-=20;return focus(196,65,94,23,81)}
 if(k.endsWith('/seat')){c.x+=37.18;c.y-=1.63;c.z-=68.3;return focus(210,32,123,58,193)}
 if(k.endsWith('/bolt'))return focus(199,14,83,46,51);
 if(k.endsWith('/grip')){c.x-=39.3;c.y+=6;c.z-=54;return focus(213,26,117,66,210)}
 if(k.endsWith('/release')){c.x+=31;c.z+=11;return focus(203,16,126,54,83)}
 const n=k.at(-1),side=n==='1'?1:-1;
 const yaw=a=>180-side*a;
 const cage=targets.get('ocp-1/cage'+n),module=joints.get('ocp-1/optic'+n);
 const op=k.split('/')[1].slice(0,-1);
 if(op==='bail'){
  if(module.t>.5){c.z+=21;c.y-=1;return focus(yaw(53),re.rack&&n==='1'?47:34,37,21,62)}
  c.z+=1;c.y-=3;return focus(yaw(29),22,31,19,24);
 }
 if(op==='tab'||op==='plug'||op==='jack')module.g.getWorldPosition(c);
 else{c.copy(cage.g.localToWorld(cage.point.clone()));c.y-=4.7}
 if(op==='tab'){c.z-=21;c.y+=1;return focus(yaw(26),37,39,21,42)}
 if(op==='plug'||op==='jack'){c.z-=42;c.y-=10;return focus(yaw(30),42,53,49,101)}
 if(op==='optic'||op==='cage'){
  c.z-=36;c.x+=side*2.5;
  return focus(yaw(op==='cage'?55:46),op==='cage'?34:23,43,27,90);
 }
 c.z-=34;c.x+=side*3.8;return focus(yaw(46),32,38,27,75);
}
function networkOps(){
 const n='nic-1/',o='ocp-1/';
 define('nic-1',[
  act('拉动 OSFP 解锁环','确认系统已断电，记录 S6 上的单口 ConnectX-7 线标。本例使用带拉环的一体式线缆。沿插头轴线向机尾轻拉蓝色解锁环，遇阻停手，勿硬拉线身。',n+'tab',{[n+'tab']:1}),
  act('拔出 OSFP 插头','保持解锁，托住插头沿轴线直退。等金属壳完全离开端口，再把线缆放到一侧。不要拉扯线身。',n+'plug',{[n+'plug']:1,[n+'tab']:0}),
  act('卸下 S6 挡板螺钉','一手扶住网卡，另一手用匹配的十字起子逆时针旋出挡板上沿的固定螺钉，单独收好。',n+'bolt',{[n+'bolt']:1}),
  act('垂直拔离 S6 插槽','握住板边和金属挡板，均匀向上提，直到金手指完全退出。',n+'lift',{[n+'lift']:1}),
  act('取出 ConnectX-7','取出网卡无需改变 GPU 固定横梁的当前状态。保持板卡竖直，避开后窗折边和相邻卡。托住两端取出，放在防静电垫上，避免碰触金手指。',n+'grip',{},1)
 ],[
  act('核对 S6 定位缺口','检查 PCIe x16 两段金手指之间的定位缺口。短段靠近机尾挡板，握住板边，避免碰触镀金表面。',n+'edge'),
  act('将网卡移至 S6 正上方','握板边沿原路径放低。将缺口对准 S6 槽键，挡板下舌对准机尾后窗，保持两端等高。',n+'seat',{},-1),
  act('将网卡压入 S6','在靠近插槽两端的位置均匀向下施力，检查两端等高、挡板平贴。遇阻先退出复查，勿用螺钉拉入。',n+'lift',{[n+'lift']:0}),
  act('固定 S6 挡板','保持网卡平直。确认螺孔对正后，顺时针拧紧原来的固定螺钉。',n+'hole',{[n+'bolt']:0}),
  act('接回 OSFP 线缆','核对线标及接口方向。握插头外壳沿轴线推入，确认锁止后松手，让线缆避开排风口。',n+'port',{[n+'plug']:0})
 ]);
 const unplug=j=>[
  act('按下 P'+j+' 双工 LC 弹片','核对 P'+j+' 线标，确认本端和对端光源都已关闭。按住米色双联弹片，让两只 LC 插头同时解锁。不要直视光口或光纤端面。',o+'tab'+j,{[o+'tab'+j]:1}),
  act('拔出 P'+j+' 双芯光纤','握住水绿色双联插头，沿轴线直退。避免牵拉或折弯 OM4 光纤。给两个陶瓷插芯套上防尘帽，保护光模块端口。',o+'plug'+j,{[o+'plug'+j]:1,[o+'tab'+j]:0}),
  act('翻开 P'+j+' 光模块拉环','确认双工 LC 已拔出。用指尖把金属拉环向机尾翻下，带动锁舌退出 SFP28 笼底的卡槽。',o+'bail'+j,{[o+'bail'+j]:1}),
  act('抽出 P'+j+' SFP28 光模块','握住外露的金属壳，保持拉环打开，沿导向槽水平抽出。确认防尘塞已装好，将模块放到防静电垫上。',o+'optic'+j,{[o+'optic'+j]:1})
 ];
 const plug=j=>[
  act('合上 P'+j+' 光模块拉环','拿起原 P'+j+' 的 25GBASE-SR 模块，核对 850 nm 多模规格。将金属拉环翻回锁止位，避开镀金触点。',o+'bail'+j,{[o+'bail'+j]:0}),
  act('推入 P'+j+' SFP28 光模块','标签朝上，把模块对准 '+j+' 号金属笼，沿轴线轻推到锁舌扣入。轻拉金属外壳检查锁止，遇阻退出复查方向。',o+'cage'+j,{[o+'optic'+j]:0}),
  act('接回 P'+j+' 双工 LC 光纤','取下防尘塞，确认端面清洁。按 P'+j+' 线标和原收发极性对齐两个 LC 插芯，弹片朝上，握住双联插头推入至卡紧。',o+'jack'+j,{[o+'plug'+j]:0})
 ];
 define('ocp-1',[
  ...unplug(1),...unplug(2),
  act('松开 AIOM 手拧螺钉','扶住后面板，逆时针旋松右侧蓝色手拧螺钉，直到螺纹脱开。本例螺钉留在面板上。',o+'bolt',{[o+'bolt']:1}),
  act('退出 AIOM 连接器','握住面板两端，水平向机尾拉出一小段，让板边金手指退出机内插座。避免上下撬动。',o+'release',{[o+'release']:1}),
  act('沿导轨抽出 OCP 网卡','握住黑色拉片，另一手扶住面板右端，沿导轨水平抽出。托住板边，把网卡放到防静电垫上。',o+'grip',{},1)
 ],[
  act('检查 OCP 板边与导轨','散热器朝上，金手指朝向机内。检查四段触点和三处定位缺口。先看左右导轨入口，再从机尾沿导轨向内检查有无异物。',o+'edge'),
  act('沿两侧导轨推回网卡','让 PCB 两侧同时进入导轨。保持网卡水平，沿原路平推到连接器前方。',o+'seat',{},-1),
  act('推入 AIOM 插座','双手在面板两端均匀施力，水平推至面板平贴。若一边翘起，退出复查导轨，勿用螺钉强拉。',o+'release',{[o+'release']:0}),
  act('锁紧 AIOM 手拧螺钉','确认面板与机箱齐平。顺时针手拧蓝色螺钉，轻扶面板检查网卡不会滑出。',o+'bolt',{[o+'bolt']:0}),
  ...plug(2),...plug(1)
 ]);
}
