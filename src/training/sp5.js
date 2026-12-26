// MNL-2614 rev. 1.0c, pp. 29–36. The +Z (fan) edge faces the drives.
// Dimensions and contact fields are illustrative. This is the single-screw SP5 frame.
function buildSP5(main,parts,fanTemplate){
 const carrier=kt(0xe67420,.11,.46),blue=kt(0x2383d1,.13,.42);
 const bolts=[[-41.1,0],[41.1,0],[-25,-52],[25,53],[25,-52],[-25,53]];
 // Same visual grid on both halves of the joint. The +Z edge carries the grip.
 // Row staggering, perimeter gaps and centre relief follow Genoa photographs.
 // Approximate dimensions for the trainer, not an electrical pinout.
 const contactY=3.24;
 function landPattern(visit){
  for(const dx of xe)for(const dz of xe){
   for(let r=0;r<44;r++)for(let j=0;j<36;j++){
    if(r<6&&j<9-r%2)continue;
    if(r===42&&j===35||r===43&&(j>33||j%6===0))continue;
    visit(dx*.86*(1+j+.5*(r%2)),dz*.81*(1+r),dx,dz);
   }
  }
 }
 function centreParts(visit){
  for(let r=-2;r<=2;r++)for(let j=-3;j<=3;j++)
   visit(j*1.9,r*1.64,j*r===6);
 }
 function markCorner(c){
  c.fillStyle='#edd287';c.beginPath();c.moveTo(32.31,36.83);
  c.lineTo(30.41,36.83);c.lineTo(32.31,34.93);c.fill();
 }
 const cpuLands=Ks(65,74,16,c=>{
  c.fillStyle='#102d38';c.fillRect(0,0,65,74);
  c.translate(32.5,37);c.scale(1,-1); // +X rotation of the underside plane
  landPattern((x,z)=>{
   c.fillStyle='#b99755';c.fillRect(x-.288,z-.358,.576,.716);
   c.fillStyle='#f3d89d';c.fillRect(x-.262,z-.324,.524,.648);
   c.fillStyle='#fff1c4';c.fillRect(x-.262,z+.247,.524,.078);
  });
  centreParts((x,z,ring)=>{
   if(!ring){c.fillStyle='#061d27';c.fillRect(x-.72,z-.38,1.44,.76);return}
   c.lineWidth=x>0?.16:.20;c.strokeStyle='#d2bd88';c.beginPath();
   c.arc(x,z,x>0?.29:.42,0,Math.PI*2);c.stroke();
  });
  markCorner(c);
 });
 cpuLands.metalness=.42;cpuLands.roughness=.34;
 // A single indexed strip collection, shared by both sockets. Every formed
 // contact bends up from its pocket to the matching land, then turns down.
 const beams=new Ye(),beamHits=[],beamMetal=new Ri({vertexColors:true,metalness:.66,roughness:.32});
 {
  const pos=[],colors=[],indices=[];
  landPattern((x,z,dx,dz)=>{
   const i=pos.length/3;
   function edge(t,y,w,v){
    const X=x-t*.24*dx,Z=z+t*dz,b=.24*w*dx*dz;
    pos.push(X-w,y,Z-b,X+w,y,Z+b);
    for(let k=0;k<2;k++)colors.push(v,v*.88,v*.66);
   }
   edge(.45,2.92,.168,.41);edge(0,contactY,.109,.99);edge(-.116,3.16,.074,.71);
   for(let n=i;n<i+4;n+=2){
    if(dz>0)indices.push(n,n+1,n+3,n,n+3,n+2);
    else indices.push(n,n+3,n+1,n,n+2,n+3);
   }
  });
  beams.setAttribute('position',new Fe(new Float32Array(pos),3));
  beams.setAttribute('color',new Fe(new Float32Array(colors),3));
  beams.setIndex(indices);beams.computeVertexNormals();
  // Skip distant strips in the viewer’s existing ray/box test.
  const all=beams.attributes.position.array;
  for(let k=0;k<all.length;k+=18*48){
   const strip=all.subarray(k,k+18*48);
   beamHits.push({box:new ln().setFromArray(strip),start:k/18*12,count:strip.length/18*12});
  }
 }
 const lands=Ks(74,82,12,c=>{
  c.fillStyle='#373940';c.fillRect(0,0,74,82);c.translate(37,41);
  c.strokeStyle='#191a21';c.lineWidth=.22;c.strokeRect(-32.84,-37.43,65.68,74.86);
  c.strokeStyle='#616169';c.lineWidth=.15;c.strokeRect(-32.59,-37.19,65.18,74.38);
  landPattern((x,z,dx,dz)=>{
   c.fillStyle='#191a1d';c.fillRect(x-.09*dx-.25,z+.33*dz-.263,.5,.526);
   c.fillStyle='#665543';c.fillRect(x-.09*dx-.17,z+.35*dz-.14,.34,.28);
  });
  markCorner(c);
 });
 lands.metalness=.12;lands.roughness=.58;lands.polygonOffset=false;
 const opening=(x,z,w,h)=>[[x-w/2,z-h/2],[x+w/2,z-h/2],[x+w/2,z+h/2],[x-w/2,z+h/2]];
 const relief=[opening(0,0,13.72,8.08)];
 for(const d of xe){
  for(let k=0;k<5;k++)relief.push(opening(d*(9.04+5.33*k),0,2.64,1.62));
  for(let k=0;k<11;k++)relief.push(opening(0,d*(5.64+2.91*k),.60,k%2?.78:1.14));
 }
 const bedCorner=[[21.1,39.21],[21.1,40.7],[25.7,40.7],[25.7,39.21],
  [35.41,39.21],[36.69,37.93],[36.69,2.94],[35.52,2.94]];
 const bedRight=[...bedCorner,...bedCorner.slice().reverse().map(([x,z])=>[x,-z])];
 const bedOutline=[...bedRight,...bedRight.slice().reverse().map(([x,z])=>[-x,z])];
 const bores=[];
 for(const a of xe)for(const b of xe)bores.push([a*23.4,b*39,.8]);
 const bed=stamp(bedOutline,.76,.055,relief,bores);
 const bedPos=bed.attributes.position,bedUV=bed.attributes.uv;
 for(let n=0;n<bedPos.count;n++)bedUV.setXY(n,.5+bedPos.getX(n)/74,.5+bedPos.getY(n)/82);
 const collar=stamp(opening(0,0,15.24,9.58),.21,.05,[relief[0]]);
 function passive(g,x,y,z,vertical=false,chip=false){
  const a=chip?1.23:1.05,b=chip?.56:.59,t=chip?-.16:.16;
  C(g,Ln,x,y+t,z,vertical?b:a,.25,vertical?a:b);
  C(g,chip?0x66564b:0xab9a82,x,y+t,z,vertical?b+.03:a*.57,.32,vertical?a*.57:b+.03);
 }
 function pinBed(g){
  // The shoulders sit on the base plate, with a real opening to the PCB.
  C(g,0x102631,0,2.118,0,66,.045,75);
  flat(g,bed,lands,0,2.145,0);
  flat(g,collar,Pe,0,2.94,0);
  sl(g,beams,beamMetal,0,0,0).userData.pickRanges=beamHits;
  for(const [x,z] of bores)yt(g,Ae,x,2.12,z,.93,.05,'y',14);
  for(const d of xe){
   for(let k=0;k<8;k++)passive(g,d*5.68,2.14,(k-3.5)*.85);
   for(let k=0;k<10;k++)passive(g,(k-4.5)*.885,2.14,d*2.76,true);
   for(let k=0;k<4;k++){
    C(g,Pe,d*(11.7+5.33*k),2.995,0,2.5,.12,1.24);
    C(g,In,d*(11.7+5.33*k),3.056,0,2.46,.07,.19);
   }
   for(const k of xe){
    // Lower the rim under the three carrier tabs along each side.
    C(g,In,d*33.19,3.036,k*16.8,.52,.22,30.84);
    C(g,Pe,d*34.6,3.036,k*19.1,1.87,.22,24.47);
    C(g,In,d*35.1,3.105,k*19.1,.51,.14,21.3);
    C(g,Pe,d*33.46,3.03,k*36.05,1.24,.21,2.48);
    C(g,In,d*16.5,3.036,k*37.84,31.82,.22,.48);
    C(g,Pe,d*9.51,3.041,k*38.36,15.27,.22,.76);
   }
  }
  for(let x=-3.3;x<=3.31;x+=2.2)for(const z of [-.95,0,.95])passive(g,x,2.14,z);
 }
 // The top face is brushed nickel. Labelling intentionally omits traceability codes.
 const lid=Ks(58,68,12,c=>{
  const satin=c.createLinearGradient(0,0,58,68);
  ['#d1d0c8','#e1e1db','#c9caca','#d9dad7','#c6c8c7'].forEach((v,i)=>satin.addColorStop(i*.25,v));
  c.fillStyle=satin;c.fillRect(0,0,58,68);
  for(let j=0;j<696;j++){
   c.fillStyle='rgba(80,76,72,'+(.013+.011*Math.sin(42.5*j))+')';
   c.fillRect(j/12,0,.078,68);
  }
  c.translate(29,34);c.rotate(-Math.PI/2);c.translate(-34,-29);
  c.fillStyle='#41454a';c.font='900 5.35px Arial,sans-serif';c.fillText('AMD',15.8,15.45);
  function mark(points){
   c.beginPath();for(const [i,[u,v]] of points.entries())c[i?'lineTo':'moveTo'](u,v);c.closePath();c.fill();
  }
  mark([[28.6,11.5],[32.8,11.5],[32.8,15.7],[31.6,14.5],[31.6,12.7],[29.8,12.7]]);
  mark([[28.6,15.7],[28.6,14.1],[29.8,12.9],[29.8,14.5],[31.4,14.5],[30.2,15.7]]);
  c.fillRect(16,17.5,8.1,1.58);
  mark([[16,20.62],[24.1,20.62],[24.1,22.2],[17.72,22.2],[17.72,23.76],[24.1,23.76],[24.1,25.4],[16,25.4]]);
  mark([[26.1,17.5],[32.98,17.5],[34,18.5],[34,21.26],[33,22.25],[27.8,22.25],[27.8,25.4],[26.1,25.4],[26.1,20.6],[32.3,20.6],[32.3,19.08],[26.1,19.08]]);
  mark([[35,17.5],[37.27,17.5],[39.42,20.34],[41.63,17.5],[43.8,17.5],[40.31,22.05],[40.31,25.4],[38.56,25.4],[38.56,22.05]]);
  mark([[53,17.5],[53,19.08],[46.6,19.08],[46.6,23.76],[53,23.76],[53,25.4],[45.96,25.4],[44.93,24.36],[44.93,18.53],[45.96,17.5]]);
  c.font='2.4px monospace';c.fillText('9 0 0 4',16,31);
  c.font='1.55px monospace';c.fillText('AMD EPYC™',16,38.9);c.fillText('SOCKET SP5',30.8,38.9);
 });
 lid.metalness=.45;lid.roughness=.39;
 function packagePlate(outline,depth,r=.12,hole){
  const shape=new Zs();
  for(const [i,[u,v]] of outline.entries())shape[i?'lineTo':'moveTo'](u,-v);
  shape.closePath();
  if(hole){
   const slot=new Gs();slot.absellipse(0,-41.39,2.67,1.91,0,Math.PI*2,true);shape.holes.push(slot);
  }
  return new vs(shape,{depth,bevelEnabled:true,bevelSegments:2,bevelThickness:r,bevelSize:r,curveSegments:12});
 }
 // The keyed shoulders remain below the lid's contact plane.
 const ihs=packagePlate([[-27.96,-34.05],[-27.2,-34.42],[-13.6,-34.42],[-13.05,-35.12],[13.05,-35.12],[13.6,-34.42],[27.2,-34.42],[27.96,-34.05],[28.86,-33.12],[28.86,33.12],[27.96,34.05],[27.2,34.42],[13.6,34.42],[13.05,35.12],[-13.05,35.12],[-13.6,34.42],[-27.2,34.42],[-27.96,34.05],[-28.86,33.12],[-28.86,-33.12]],2.26,.22);
 // Project the same grain over the contact face and across its bevels.
 const coords=ihs.attributes.position,uv=ihs.attributes.uv;
 for(let n=0;n<coords.count;n++)uv.setXY(n,.5+coords.getX(n)/58,.5+coords.getY(n)/68);
 const grip=packagePlate([[-20,37.64],[20,37.64],[20,38.8],[14.3,40.05],[14.3,42.95],[17.4,42.95],[17.4,44.25],[-17.4,44.25],[-17.4,42.95],[-14.3,42.95],[-14.3,40.05],[-20,38.8]],1.68,.13,true);
 const rim=packagePlate([[33.2,-38.9],[34.12,-38.9],[34.12,-32.9],[35.63,-32.9],[35.63,-2.95],[34.52,-2.95],[33.81,-2.25],[33.47,-1.24],[33.47,1.24],[33.81,2.25],[34.52,2.95],[35.63,2.95],[35.63,39.39],[35.13,39.89],[32.75,39.89],[32.75,37.23],[33.2,36.38]],1.86);
 const order=Ks(34,29,12,c=>{
  c.fillStyle='#e5e6df';c.fillRect(0,0,34,29);
  c.strokeStyle='#30383c';c.lineWidth=.27;c.strokeRect(.4,.4,33.2,28.2);
  c.textAlign='center';c.fillStyle='#1f2529';c.font='bold 2.65px sans-serif';
  c.fillText('TORX  T20',17,4.3);c.font='bold 1.93px sans-serif';
  c.fillText('12.5–15 kgf·cm',17,7.3);c.fillText('10.8–13 in·lbf',17,9.8);
  c.fillText('IN   1 2 3 4 5 6',17,15.1);c.fillText('OUT   6 5 4 3 2 1',17,18.3);
  c.font='bold 3.7px sans-serif';
  for(const [i,[x,z]] of bolts.entries())c.fillText(String(i+1),17+Math.sign(x)*13.4,16.1+Math.sign(z)*10.9);
  c.fillStyle='#3d535b';c.fillText('↑',17,23.7);c.font='bold 1.9px sans-serif';c.fillText('AIR FLOW',17,26.4);
 });
 // A recessed, six-lobed drive remains readable when viewed along the tool axis.
 const head=new Zs(),drive=new Gs();
 head.absarc(0,0,3.02,0,2*Math.PI,false);
 for(let j=0;j<36;j++){
  const a=j*Math.PI/18,r=1.61+.32*Math.cos(6*a);
  drive[j?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);
 }
 drive.closePath();head.holes.push(drive);
 const torx=new vs(head,{depth:.82,bevelEnabled:false,curveSegments:10});
 function spindle(g,length){
  yt(g,Ce,0,-length/2,0,1.63,length,'y',12);
  yt(g,Ce,0,-.21,0,3.46,.5,'y',20);
  yt(g,In,0,.05,0,2.41,.12,'y',14);
  sl(g,torx,Ln,0,.08,0).rotation.x=-Math.PI/2;
  C(g,Ce,2.46,.918,0,.83,.055,.38);
  Fo(g);
 }
 // Stamped SP5 retention frame. The four inward lands bear on the low
 // shoulders of the package. The IHS and the middle heatsink studs stay clear.
 function outlinePath(path,points){
  for(const [i,[x,z]] of points.entries())path[i?'lineTo':'moveTo'](x,-z);
  path.closePath();return path;
 }
 function stamp(outline,depth,r,windows=[],bores=[]){
  const s=outlinePath(new Zs(),outline);
  for(const w of windows)s.holes.push(outlinePath(new Gs(),w));
  for(const [x,z,radius] of bores){
   const h=new Gs();h.absarc(x,-z,radius,0,Math.PI*2,true);s.holes.push(h);
  }
  return new vs(s,{depth,bevelEnabled:!!r,bevelSegments:1,bevelSize:r,bevelThickness:r,curveSegments:10});
 }
 function flat(parent,geo,mat,x,y,z,side=1){
  const mesh=sl(parent,geo,mat,x,y,z);mesh.rotation.x=-Math.PI/2;mesh.scale.x=side;return mesh;
 }
 function sleeve(outer,inner,length){
  const s=new Zs(),bore=new Gs();s.absarc(0,0,outer,0,Math.PI*2,false);
  bore.absarc(0,0,inner,0,Math.PI*2,true);s.holes.push(bore);
  return new vs(s,{depth:length,bevelEnabled:false,curveSegments:10});
 }
 const symmetric=half=>[...half,...half.slice().reverse().map(([x,z])=>[-x,z])];
 const frameShape=stamp(symmetric([[3.72,-44.86],[3.72,-48.23],[7.51,-48.23],[7.51,-45.93],[8.89,-44.55],
  [40.8,-44.55],[41.92,-43.43],[41.92,-4.63],[41.34,-4.05],[40.18,-4.05],[38.35,-3.56],[36.89,-2.1],[36.45,-.68],[36.45,.68],[36.89,2.1],[38.35,3.56],[40.18,4.05],[41.34,4.05],[41.92,4.63],
  [41.92,41.58],[40.84,42.66],[22.18,42.66],[20.38,43.53],[13.8,52.58],[11.62,53.72]]),1.32,.13,
  [symmetric([[14.8,-35.84],[16.3,-36.78],[29.7,-36.78],[30.65,-35.83],[30.65,-29.6],[29.56,-28.54],[29.56,-12.06],[30.65,-11],[30.65,11],[29.56,12.06],[29.56,28.54],[30.65,29.6],[30.65,35.83],[29.7,36.78],[16.3,36.78],[14.8,35.84]])],
  [[0,49,2.18]]);
 const frameFoot=stamp([[29.44,-7.65],[30.29,-7.65],[30.57,-7.24],[30.57,7.24],[30.29,7.65],[29.44,7.65]],.31,.055);
 // Stamped ribs follow the window corners, with a shorter rib at each stud.
 const cornerRib=stamp([[31.19,16.25],[31.84,15.6],[32.85,15.6],[33.57,16.32],[33.57,37.61],
  [32.36,38.82],[22.18,38.82],[21.46,38.1],[21.46,37.49],[29.94,37.49],[31.19,36.24]],.14,.09,
  [[[31.78,16.85],[32.14,16.49],[32.48,16.49],[32.9,16.91],[32.9,37.21],
  [31.94,38.17],[30.6,38.17],[31.78,37.03]]]);
 const centerRib=stamp([[31.34,-8.16],[32.84,-8.16],[33.53,-7.47],[33.53,7.47],[32.84,8.16],[31.34,8.16]],.14,.09,
  [[[31.95,-7.54],[32.55,-7.54],[32.91,-7.18],[32.91,7.18],[32.55,7.54],[31.95,7.54]]]);
 const boss=sleeve(4.2,2.02,2.76),washer=sleeve(4.05,2.01,.19),retainer=sleeve(3.22,1.93,.54);
 const hinge=sleeve(2.1,1.3,3.84),guideHinge=sleeve(1.22,.82,5.9);
 const spring=new Zr(new Qa(Array.from({length:105},(_,n)=>{
  const a=n*Math.PI/8;return new I(-3.09+6.18*n/104,1.8*Math.cos(a),1.8*Math.sin(a));
 })),104,.39,6,false);
 const ear=stamp([[35.94,85.38],[37.54,85.38],[41.85,89.02],[43.18,90.74],[43.18,95.89],[38.72,95.89],[38.72,92.11],[35.94,90.33]],.95,.095);
 const pull=stamp([[38.47,95.57],[39.08,94.96],[42.92,94.96],[43.53,95.57],[43.53,100.02],[42.97,100.58],[39.03,100.58],[38.47,100.02]],1.71,.24);
 // MNL-2614 pp. 30–33 show the lift tabs and the separate projections
 // under the rails. This snap profile and its deflection are illustrative.
 const snap=stamp([[-.18,-.15],[.41,-.15],[.41,2.48],[.13,2.72],
  [-.25,2.58],[-.30,2.56],[-.30,2.49],[.04,2.38],[.04,.23],[-.18,.23]],3.16,.025);
 // A second return spring surrounds the rail spindle. Both axles lie on
 // their joint origins, so neither pin sweeps an arc as its frame opens.
 const railCoil=new Zr(new Qa(Array.from({length:81},(_,n)=>{
  const a=n*Math.PI/8;return new I(-2.24+4.48*n/80,.99*Math.cos(a),.99*Math.sin(a));
 })),80,.19,6,false);
 const thread=new Zr(new Qa(Array.from({length:49},(_,n)=>{
  const a=n*Math.PI/8;return new I(1.64*Math.cos(a),-6.28+n*3.42/48,-1.64*Math.sin(a));
 })),48,.13,6,false);
 // MNL-2614 pp. 29, 34–35 show fixed, male studs with a reduced pilot.
 // The captive T20 barrel has the mating thread. Heights below are measured
 // from the board, with both ends of the 4 mm stroke on the same screw lead.
 const nickel=kt(0xd7cbb6,.61,.32),polished=kt(0xede6d5,.65,.25),
  steel=kt(0xa4a196,.61,.32),insulator=kt(0xe4e2da,.11,.48);
 const turned=points=>{
  const g=new $r(points.map(p=>new it(...p)),20),idx=[];
  // At a cap the latitude collapses to one point. Keep one triangle per face.
  for(let i=0;i<g.index.count;i+=3){
   const face=g.index.array.subarray(i,i+3);
   if(face.filter(v=>points[v%points.length][0]===0).length<2)idx.push(...face);
  }
  g.setIndex(idx);return g;
 };
 const studFoot=turned([[0,2.095],[3.31,2.095],[3.47,2.25],[3.47,2.57],
  [3.27,2.75],[2.34,2.75],[2.22,2.89],[2.22,3.15],[1.38,3.15]]);
 const pilot=turned([[1.38,9.14],[1.13,9.34],[1.13,10.04],[.98,10.19],[0,10.19]]);
 const lift=4,turns=3.25,headY=23.19,lip=6.34;
 // Two starts give a finer visible pitch without altering the prescribed
 // rotation. The crest and root run out to full clearance at the ends.
 function helix(low,high,female){
  const pos=[],idx=[],n=20,pitch=lift/(2*turns),first=Math.floor(4*low/pitch)-8;
  for(let k=first;k<=Math.ceil(4*high/pitch);k++){
   for(let i=0;i<=n;i++){
    const a=i*2*Math.PI/n,h=Math.min(high,Math.max(low,pitch*(k/4+2*i/n)));
    const fade=Math.min(1,(h-low)/.32,(high-h)/.32),crest=(k&2)!==0;
    const r=female?1.82-(crest?0:.30*fade):1.38+(crest?.30*fade:0);
    const v=pos.length/3;
    pos.push(r*Math.sin(a),h-(female?headY:0),r*Math.cos(a));
    if(k===first||!i)continue;
    const b=v-n-2;
    if(pos[3*(b+1)+1]!==pos[3*v+1])idx.push(...(female?[b,v,b+1]:[b,b+1,v]));
    if(pos[3*b+1]!==pos[3*(v-1)+1])idx.push(...(female?[b,v-1,v]:[b,v,v-1]));
   }
  }
  const geo=new Ye();
  geo.setAttribute('position',new Fe(new Float32Array(pos),3));
  geo.setIndex(idx);geo.computeVertexNormals();return geo;
 }
 const male=helix(3.15,9.14,false),female=helix(lip,10.49,true);
 // The lower flange retains the barrel against the underside of the shoe
 // when released. Its upper face rises from 6.88 to 10.88 mm.
 const barrel=turned([[1.82,lip],[2.84,lip],[3.02,6.52],[3.02,6.81],
  [2.95,6.88],[2.22,6.88],[2.22,22.73],[3.66,22.73],[3.77,22.84],
  [3.77,23.10],[3.63,23.22],[0,23.22],[0,10.49],[1.82,10.49]]
  .map(([r,h])=>[r,h-headY]));
 const driveCap=new vs(head,{depth:.71,bevelEnabled:true,bevelSegments:1,
  bevelSize:.105,bevelThickness:.105,curveSegments:12});
 const risingSeat=turned([[2.49,12.875],[3.96,12.875],[4.07,12.985],
  [4.07,13.82],[3.96,13.93],[2.49,13.93],[2.49,12.875]]);
 const sole=stamp(symmetric([[17.64,-41.5],[19.28,-43.14],[19.28,-55.86],
  [20.89,-57.47],[30.24,-57.47],[32.08,-55.63],[32.08,-41.5],
  [34.17,-39.41],[34.17,-7.55],[35.62,-6.1],[43.98,-6.1],[45.24,-4.84],
  [45.24,4.84],[43.98,6.1],[35.62,6.1],[34.17,7.55],[34.17,39.41],
  [32.08,41.5],[32.08,56.22],[30.24,58.06]]),1.755,.12,[],
  bolts.map(([x,z])=>[x,z,2.60]));
 // The wire keeps its diameter as the pitch opens. A slightly closer winding
 // at either end bears against the washer below and the screw head above.
 const rings=100,sides=8,wire=[],rise=[],faces=[];
 for(let j=0;j<=rings;j++){
  const a=j*Math.PI/10,t=j/rings,h=t*(.65+.35*t*(3-2*t));
  for(let k=0;k<sides;k++){
   const b=k*Math.PI/4,r=3.09+.45*Math.cos(b);
   wire.push(r*Math.sin(a),.45*(1+Math.sin(b))+7.9*h,r*Math.cos(a));
   rise.push(h);
   if(j){
    const v=(j-1)*sides+k,w=(j-1)*sides+(k+1)%sides;
    faces.push(v,v+sides,w,w,v+sides,w+sides);
   }
  }
 }
 for(let k=1,end=rings*sides;k<sides-1;k++)faces.push(0,k,k+1,end,end+k+1,end+k);
 function wind(parent,x,z){
  const geo=new Ye(),pos=new Fe(new Float32Array(wire),3);
  geo.setAttribute('position',pos);geo.setIndex(faces);
  const spring=sl(parent,geo,polished,x,13.93-56,z);
  spring.userData.joint=true;
  let last;
  function adjust(t){
   if(t===last)return;
   last=t;
   for(let n=0;n<pos.count;n++)pos.setY(n,wire[n*3+1]+lift*t*rise[n]);
   pos.needsUpdate=true;geo.computeVertexNormals();
   geo.computeBoundingBox();geo.computeBoundingSphere();
  }
  adjust(0);return adjust;
 }
 const driveFloor=new vs(new Zs(drive.getPoints()),{depth:.008,bevelEnabled:false});
 function captive(g){
  sl(g,barrel,nickel,0,0,0);
  sl(g,female,steel,0,0,0);
  flat(g,driveFloor,In,0,.03,0);
  flat(g,driveCap,polished,0,.135,0);
  Fo(g);
 }
 for(const [index,x] of [104,-104].entries()){
  const i=index+1,cpu='cpu-'+i,sink='sink-'+i;
  const socket=Xe(main,x,mainY,-4),chip=makePart(parts,cpu,x,mainY+6.25,-4);
  socket.userData.terminal=cpu+'/socket';
  C(socket,Ce,0,.85,0,90.2,1.7,116.8,1.14);
  C(socket,an,0,1.82,0,89.1,.55,115.6);
  pinBed(socket);
  for(const [u,v] of bolts){
   sl(socket,studFoot,steel,u,0,v);
   sl(socket,male,polished,u,0,v);
   sl(socket,pilot,nickel,u,0,v);
  }
  for(const d of xe){
   for(const z of [-50.75,49.5])ds(socket,33.2*d,3.2,z,2.18,'torx');
   // Two fixed clevises for each rail hinge and a separate force-frame axle.
   C(socket,Ce,d*9.41,4.34,-50,3.14,4.57,5.25,.54);
   yt(socket,an,d*9.41,6.25,-50,2.26,3.14,'x',16);
   yt(socket,Ln,d*11.1,6.25,-50,1.49,.47,'x',16);
   C(socket,an,d*14.13,2.66,-50,6.91,1.14,9.28,.46);
   ds(socket,d*14.35,3.64,-50,1.3,'torx');
   for(const w of [26.35,34.15]){
    C(socket,Ce,d*w,4.19,-46,1.54,4.19,2.68,.38);
    yt(socket,an,d*w,6.25,-46,1.27,1.54,'x',14);
   }
   yt(socket,Ce,d*23.31,6.25,-46,.74,23.6,'x',16);
   C(socket,Ce,d*12.62,4.19,-46,1.54,4.19,2.27,.38);
   yt(socket,an,d*12.62,6.25,-46,1.12,1.54,'x',14);
   sl(socket,railCoil,an,d*17.7,6.25,-46);
   C(socket,Ce,d*19.93,4.15,-46.99,.38,4.18,.39,.12);
   // The raised shoulder is on the socket housing, inboard of the grip.
   C(socket,Pe,d*36.86,2.81,26,.48,.32,4.54,.05);
  }
  yt(socket,Ln,0,6.25,-50,1.16,22,'x',16);
  sl(socket,spring,Ce,0,6.25,-50);
  for(const d of xe)C(socket,Ce,d*3.05,4.7,-51.94,.7,4.97,.72,.2);
  flat(socket,boss,Ce,0,2.11,49);
  yt(socket,Ae,0,2.14,49,2,.1,'y',16);
  const force=joint(main,cpu+'/force',x,mainY+6.25,-54,(g,t)=>g.rotation.x=-1.74*t,[0,1.8,93]);
  flat(force,frameShape,Ln,0,.41,50);
  for(const d of xe){
   for(const v of [-20.3,20.3]){
    flat(force,frameFoot,an,0,.065,50+v,d);
    for(const y of [.185,1.84])flat(force,cornerRib,an,0,y,50,d).scale.y=Math.sign(v);
   }
   for(const y of [.185,1.84])flat(force,centerRib,an,0,y,50,d);
   // The hinge rolls turn with the plate, concentric with the fixed pin.
   sl(force,hinge,Ln,d*5.63-1.92,0,0).rotation.y=Math.PI/2;
   C(force,Ln,d*5.63,.84,2.38,3.8,1.72,2.03,.31);
   C(force,an,d*8.63,1.89,94.3,16.79,.26,.84,.12);
  }
  Nn(force,'SP5   •   CPU '+i,'#354550',0,1.91,9,24,4,'top');
  Nn(force,'T20','#243a44',8.6,1.91,99,6.7,3.15,'top');
  flat(force,washer,Ce,0,1.86,99);
  flat(force,retainer,an,0,-.23,99);
  const lock=joint(force,cpu+'/bolt',0,2.51,99,(g,t)=>{g.rotation.y=6.5*Math.PI*t;g.position.y+=3.7*t},[0,1.1,0]);
  sl(lock,thread,Ln,0,0,0);
  spindle(lock,6.47);Fo(force);
  const catches=[];
  const rail=joint(main,cpu+'/rail',x,mainY+6.25,-50,(g,t)=>{
   g.rotation.x=-Math.PI*.5*t;
   // The two short arms spring clear as the toes climb over the rim.
   const rise=-72*Math.sin(g.rotation.x);
   const flex=.118*Math.max(0,Math.min(1,rise/.17,(.92-rise)/.34));
   for(const arm of catches)arm.rotation.z=arm.scale.x*flex;
  },[41,0,97]);
  C(rail,an,0,-1.33,2.82,74.05,2.04,2.51,.43);
  for(const d of xe){
   sl(rail,guideHinge,Ln,d*30.25-2.95,0,0).rotation.y=Math.PI/2;
   C(rail,Ln,d*30.25,-.62,1.84,5.82,1.6,1.86,.24);
   // Open U-channels guide both edges of the carrier. Their lower lip is
   // below the carrier rim, and the upper lip stops short of the CPU clips.
   C(rail,an,d*36.64,-1.41,46.19,1.26,3.2,89.02,.27);
   C(rail,Ce,d*35.16,-2.83,46.19,3.02,.42,86.5,.11);
   for(const [a,b] of [[3,16],[19,42],[50,73],[76,89.5]]){
    C(rail,Ln,d*35.27,-.006,(a+b)/2,2.78,.4,b-a,.12);
   }
   flat(rail,ear,Ln,0,-1.92,0,d);
   C(rail,Ce,d*40.95,-.81,92.04,3.3,.47,5.89,.19);
   flat(rail,pull,blue,0,-1.79,0,d);
   for(const v of [-1.46,0,1.46])C(rail,0x519bda,d*41,.28,97.75+v,4.05,.39,.59,.17);
   const arm=sl(rail,snap,Pe,d*37.19,-1.26,70.42);
   arm.scale.x=d;arm.userData.joint=true;catches.push(arm);
  }
  target(rail,cpu+'/guide',39,-.69,92.1);Fo(rail);
  // Grip, carrier and CPU move as one shipping assembly in the two rail channels.
  C(chip,0x123844,0,-2.1,0,66.5,1.8,75.4,.32);
  qs(chip,cpuLands,0,contactY-6.25,0,65,74).rotation.x=Math.PI/2;
  centreParts((x,z,ring)=>{if(!ring)passive(chip,x,contactY-6.25,z,false,true)});
  for(const d of xe)for(const z of [-33.5,0,33.5]){
   C(chip,carrier,d*32.86,-3.105,z,1.45,.19,1.75,.04);
   C(chip,carrier,d*33.43,-2.745,z,.32,.87,1.75,.05);
  }
  C(chip,0x343638,0,-1.08,0,60.1,.31,70.1,.13);
  C(chip,Ce,0,-.55,0,57.2,.81,70.6,.34);
  for(const d of xe)for(const k of xe)
   C(chip,Ln,29.24*d,-.58,k*20.95,2.48,1.18,27.2,.29);
  sl(chip,ihs,lid,0,.1,0).rotation.x=-Math.PI/2;
  for(const d of xe){
   const side=sl(chip,rim,carrier,0,-2.41,0);
   side.rotation.x=-Math.PI/2;side.scale.x=d;
   C(chip,carrier,0,-1.39,d*38.45,67.1,2.27,2.26,.3);
   C(chip,carrier,d*32.39,-.59,0,2.8,1.08,10.2,.22);
   C(chip,carrier,d*22.2,-1.43,-40.6,3.6,1.58,2.56,.25);
   for(const k of xe){
    C(chip,carrier,d*32.14,-.57,k*32.2,2.95,1.24,5.35,.26);
    C(chip,carrier,d*34.87,-.41,k*17.38,1.36,.28,25.12,.1);
   }
   const arrow=Nn(chip,'➜','#853913',d*34.3,-.195,27.7,3.27,1.99,'top');
   arrow.rotation.z=-Math.PI/2;
  }
  sl(chip,grip,carrier,0,-2.26,0).rotation.x=-Math.PI/2;
  C(chip,carrier,0,-1.17,43.79,34.95,2.71,1.22,.27);
  Nn(chip,'DO NOT REMOVE','#9e481a',0,-.224,38.41,16.4,1.41,'top');
  Nn(chip,'CARRIER FRAME SP5','#9e481a',0,-.224,-38.41,19.3,1.45,'top');
  target(chip,cpu+'/handle',0,-1.12,43.91);
  const paste=joint(chip,sink+'/tim',0,2.6525,0,(g,t)=>{
   g.visible=t<.995;g.scale.z=1-t;g.position.z=-30.4*t;
  });
  C(paste,kt(0x909799,.13,.72),0,0,0,52,.145,60.8);
  // Scaled fin pack leaves an unobstructed vertical path to each of the six drivers.
  const cooler=makePart(parts,sink,x,mainY+56,-4),pack=Xe(cooler);
  m_(pack,fanTemplate);pack.scale.set(.816,1,.78);
  C(cooler,nickel,0,-45.9175,0,57.6,1.595,67.8,.44);
  flat(cooler,sole,nickel,0,-45,0);
  C(cooler,Ln,0,42.84,11.02,34.5,.76,29.5,.25);qs(cooler,order,0,43.26,11.02,34,29);
  for(const [j,[u,v]] of bolts.entries()){
   const key=sink+'/bolt'+(j+1);
   sl(cooler,risingSeat,insulator,u,-56,v);
   const adjust=wind(cooler,u,v);
   const fastener=joint(cooler,key,u,headY-56,v,(g,t)=>{
    g.position.y+=lift*t;g.rotation.y=2*Math.PI*turns*t;
    adjust(t);
   },[0,1,0]);
   captive(fastener);
  }
  target(cooler,sink+'/body',0,44,0);targets.set(sink+'/seat',{get g(){return re.flags[sink+'/seat']?cooler:main},
    get point(){return re.flags[sink+'/seat']?new I(0,43.32,10.64):new I(x,mainY+9,-4)}});
 }
}
function moveSP5(node,home,travel,explode,index){
 // The carrier pivots about the rail hinge, then exits along the upright guides.
 const angle=joints.get('cpu-'+index+'/rail').g.rotation.x;
 node.rotation.x=angle*(1-explode);
 node.position.y=home.y-46*Math.sin(angle)*(1-explode)+146*Ze(travel,0,1)+106*explode;
 node.position.z=home.z+46*(Math.cos(angle)-1)*(1-explode);
}
function sp5Ops(i){
 const cpu='cpu-'+i,sink='sink-'+i,plug=sink+'/plug',tim=sink+'/tim';
 const lock=cpu+'/bolt',frame=cpu+'/force',rail=cpu+'/rail',handle=cpu+'/handle';
 const torque='12.5–15 kgf·cm（10.8–13 in·lbf）';
 const turn=(n,out)=>{
  const key=sink+'/bolt'+n,location=['左中','右中','左后','右前','右后','左前'][n-1];
  return actionOp((out?'松开':'锁紧')+'散热器螺钉 '+n,
   '机头朝向自己，找到'+location+'方的 '+n+' 号螺钉。'+(out?
    'T20 批头垂直插到底，逆时针完全松开这一颗。螺钉留在弹簧座内。':
    '用 T20 扭力起子顺时针锁至 '+torque+'。按顶面编号对角锁紧，避免单侧受力。'),key,{[key]:+out});
 };
 define(sink,[
  actionOp('拔下 CPU '+i+' 风扇线','确认电源线已全部断开、风扇停转、散热器冷却。记录插座位置，握住插头外壳拔出，勿拉导线。',plug,{[plug]:1}),
  ...[6,5,4,3,2,1].map(n=>turn(n,true)),
  actionOp('提起 CPU '+i+' 散热器','确认六颗螺钉都已松脱。双手托住散热器两侧，水平持稳后垂直提起，避开内存和线束。勿按压风扇中心。',sink+'/body',{},1),
  actionOp('清除旧导热材料','插座保持锁紧。用合适的无绒清洁材料清理 CPU 顶盖和散热器底面，防止残留物落入插座。待表面干燥。',tim,{[tim]:1})
 ],[
  actionOp('检查并更新导热材料','确认压框已锁好、接触面清洁干燥。本例按散热器说明使用新的导热材料。若底面已预涂，则勿重复添加。',tim,{[tim]:0}),
  actionOp('对齐六个固定点','风扇朝机头，气流箭头指向机尾。核对两侧各三个固定点，留出风扇线，勿让线缆压在底座下。',sink+'/seat',presentToSlot(sink)),
  actionOp('放下 CPU '+i+' 散热器','握住两侧，对正六个固定点垂直放平。确认底面贴合，不要靠螺钉拉正。按顶面标记从 1 到 6 依次锁紧。',sink+'/seat',pressToStop(sink),-1),
  ...[1,2,3,4,5,6].map(n=>turn(n,false)),
  actionOp('接回 CPU '+i+' 风扇线','确认六颗螺钉均已锁紧。将插头对准原插座的导向键并插到底，检查线缆避开叶轮和盖板。',plug,{[plug]:0})
 ]);
 define(cpu,[
  actionOp('松开 SP5 压框螺钉','轻扶弹簧压框。用 T20 起子逆时针松开机头侧中央的 1 号螺钉。本例为单螺钉 SP5 压框。',lock,{[lock]:1}),
  actionOp('扶稳并打开压框','控制弹簧回弹，让外侧金属压框缓慢翻起至止挡。内层导轨框暂时保持水平。',frame,{[frame]:1}),
  actionOp('握住两个蓝色提片','两手握住导轨框前端的蓝色提片，缓慢抬起至直立。保持握稳，不要让弹簧带动导轨框突然弹起。',rail,{[rail]:1}),
  actionOp('沿导轨抽出 CPU '+i,'握住橙色载架提手，沿两侧导轨向上抽出整套载架和处理器，放回原包装托盘。切勿触碰插座触点或处理器焊盘。',handle,{},1)
 ],[
  actionOp('核对载架方向','本例随即装回原处理器。握住载架提手，核对 Pin 1 三角标记与插座方向。提手朝上，两侧凸缘对准导轨，合框后触点面应朝下。',handle),
  actionOp('沿双轨放入 CPU '+i,'保持载架两侧都在导轨内，平稳向下滑至止挡。勿拆开处理器和载架，遇阻时退出重新对准。',cpu+'/guide',{},-1),
  actionOp('合下导轨框','目检 SP5 插座触点，发现弯针或异物立即停止，勿碰触针脚。握住两个蓝色提片，缓慢合下导轨框直至两侧卡扣咬合。不能平稳闭合时切勿强压。',rail,{[rail]:0}),
  actionOp('压住弹簧压框','将外侧压框缓慢放回水平，确认中央螺钉与螺孔对正。按住压框，保持到螺钉锁紧。',frame,{[frame]:0}),
  actionOp('锁紧 SP5 压框螺钉','用 T20 扭力起子顺时针锁紧中央 1 号螺钉，扭矩为 '+torque+'。复查压框四周贴合。',lock,{[lock]:0})
 ]);
}
