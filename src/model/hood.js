// The short sheet stays on the chassis with the lid and the backplane
// removed (AS-4125GS-TNRT WEEE pp. 4, 9, 13). The rounded heads follow
// the top photograph. The internal channels and rivet tails are illustrative.
const hoodY=177,hoodZ=307,hoodLand=-1.15;
const hoodColumns=[-172,-50,90,174],hoodRows=[277.6,328.6];
const hoodSites=hoodRows.flatMap(z=>hoodColumns.map(x=>[x,z]));
// The two broad faces share the same pierced sheet. Revolve both sides of
// each drawn cup, including the cut edge of the clearance hole at its centre.
function buildHood(frame,finish){
 const panel=Xe(frame,0,hoodY,hoodZ),sheet=new Zs();
 const outline=[[-217.5,-61.5],[217.5,-61.5],[218.3,-60.7],[218.3,60.7],
   [217.5,61.5],[-217.5,61.5],[-218.3,60.7],[-218.3,-60.7]];
 outline.forEach(([x,z],i)=>sheet[i?'lineTo':'moveTo'](x,-z));sheet.closePath();
 const cup=new $r([[10.8,1],[10.18,.92],[9.62,.56],[8.3,-.77],[7.56,-1.08],[6.8,hoodLand],
   [2.03,hoodLand],[1.88,-1.30],[1.88,-2.46],[2.02,-2.6],[6.8,-2.6],[7.95,-2.47],
   [9.09,-1.98],[10.43,-.64],[10.8,-.45]].map(p=>new it(...p)),40);
 const rivet=new $r([[.7,-5.25],[1.75,-5.25],[1.75,0],[2.72,0],[2.87,.18],
   [2.76,.55],[2.32,.82],[1.2,.93],[.78,.77],[.7,.55],[.7,-5.25]].map(p=>new it(...p)),32);
 for(const [x,station] of hoodSites){
  const z=station-hoodZ,cut=new Gs();
  cut.absarc(x,-z,10.8,0,2*Math.PI,false);sheet.holes.push(cut);
  sl(panel,cup,kt(0xa4b2ba,.57,.32),x,0,z);
  sl(panel,rivet,Ce,x,hoodLand,z);
  yt(panel,Pe,x,hoodLand+.31,z,.71,.28,'y',16);
 }
 const plate=new vs(sheet,{depth:1.45,bevelEnabled:false,curveSegments:20});
 const {position,uv}=plate.attributes;
 for(let i=0;i<position.count;i++)
  uv.setXY(i,position.getX(i)/436.6+.5,position.getY(i)/123+.5);
 sl(panel,plate,finish,0,-.45,0).rotation.x=-Math.PI/2;
 // Folded edges land on the side skins and the upper edge of the grille.
 for(const d of Li)C(panel,Re,d*217.48,-.82,0,1.42,.74,120,.24);
 C(panel,Re,0,-.72,60.64,432,.54,1.45,.18);
 C(panel,Re,0,-1.43,-60.78,426,1.96,1.26,.22);
 hoodChannels(frame);
}

// WEEE §6 shows the longitudinal ribs and dividers behind the intake.
// Start the shelf in front of the removable backplane's upper and side rails.
function hoodSupports(cage){
 // The shelf is shaded deep behind the black honeycomb. Keep the crowns
 // of its raised ribs a little lighter, as seen through the front mesh.
 const deck=kt(0x313a42,.59,.34),ridge=kt(0x57636c,.59,.34);
 C(cage,deck,0,87.3,302.15,429,3.4,110.3,.38);
 const rib=u2Shape('intake:rib',[[-2.55,0],[-2.02,1.83],[-1.58,2.34],[1.58,2.34],[2.02,1.83],[2.55,0]],98);
 for(let j=0;j<24;j++)sl(cage,rib,ridge,(j-11.5)*Da,89,251.8);
 for(const d of Li){
  const x=d*4*Da;
  netSheet(cage,Re,x,0,0,[[248.5,89],[348.5,89],[348.5,166.6],[347.3,167.8],
    [249.7,167.8],[248.5,166.6]],[],[],1.25,'x');
  C(cage,qn,x+d*2.59,89.6,298.5,4.02,1.2,99.7,.2);
  C(cage,qn,x-d*2.59,167.2,298.5,4.02,1.2,99.7,.2);
 }
}
function hoodChannels(frame){
 const tail=new $r([[.7,170.6],[1.75,170.6],[2.04,170.84],[2.47,171.56],
   [2.5,172.47],[2.26,173.2],[1.75,173.2],[1.75,170.6]].map(p=>new it(...p)),24);
 for(const z of hoodRows){
  netSheet(frame,qn,0,173.8,z,[[-216.25,-8.6],[216.25,-8.6],[216.25,8.6],[-216.25,8.6]],
    [],hoodColumns.map(x=>[x,0,1.9]),1.2,'y');
  // The folded channel clears the 169.4 mm carrier while the cage
  // and bracket separate through the front in the exploded overview.
  for(const d of Li)
   C(frame,Re,0,171.7,z+8*d,426.4,3,1.2,.18);
  for(const x of hoodColumns)sl(frame,tail,Ce,x,0,z);
 }
}
