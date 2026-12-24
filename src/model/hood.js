// MNL-2614 fig. 3-1 and AS-4125GS-TNRT WEEE pp. 1, 7 show the short
// front sheet and its eight pressings. The concealed fixings, crossmembers
// and service sequence are illustrative. +Z faces the front of the server.
const hoodId='hood-1',hoodY=177,hoodZ=307,hoodLand=-1.15,hoodLift=154;
const hoodColumns=[-172,-50,90,174],hoodRows=[277.6,328.6];
const hoodSites=hoodRows.flatMap(z=>hoodColumns.map(x=>[x,z]));
const hoodKey=i=>hoodId+'/bolt'+(i+1);
const hoodSiteName=i=>(i<4?'后排':'前排')+'左起第 '+(1+i%4)+' 孔';
function hoodOps(){
 const screws=hoodSites.map((_,i)=>i),grip=hoodId+'/grip';
 function bolt(i,out){
  const key=hoodKey(i),name=hoodSiteName(i);
  return act((out?'卸下':'装回')+'前罩螺钉 '+(i+1),
   (out&&i===0?'本例按八处沉座演示，拆装前请核对实机的固定方式。':'')+
   '面向机头，在'+name+'操作。'+(out?
    '扶稳罩板，十字批头垂直对准螺钉，逆时针旋出，按孔位收好。':
    '确认沉座贴合横梁，放回原螺钉，轻轻顺时针起扣。均匀拧紧，避免压弯薄板。'),
   key,{[key]:+out});
 }
 define(hoodId,[
  ...screws.map(i=>bolt(i,true)),
  act('提起机头短罩板','确认两排共八颗螺钉均已取出。握住罩板左右两边，水平托稳，垂直抬离进风口。主上盖的锁舌座留在机箱上。',grip,{},1)
 ],[
  act('对齐前罩的两排沉座','确认进风通道内没有工具和散落的螺钉。面向机头，凹面朝上，间距较小的两列孔在右侧。对准两道横梁上的八个孔，平稳放下罩板。',grip,{},-1),
  ...screws.reverse().map(i=>bolt(i,false))
 ]);
}
hoodOps();

// The two broad faces share the same pierced sheet. Revolve both sides of
// each drawn cup, including the cut edge of the clearance hole at its centre.
function buildHood(parts,finish){
 const panel=makePart(parts,hoodId,0,hoodY,hoodZ),sheet=new Zs();
 const outline=[[-217.5,-61.5],[217.5,-61.5],[218.3,-60.7],[218.3,60.7],
   [217.5,61.5],[-217.5,61.5],[-218.3,60.7],[-218.3,-60.7]];
 outline.forEach(([x,z],i)=>sheet[i?'lineTo':'moveTo'](x,-z));sheet.closePath();
 const cup=new $r([[10.8,1],[10.18,.92],[9.62,.56],[8.3,-.77],[7.56,-1.08],[6.8,hoodLand],
   [2.03,hoodLand],[1.88,-1.30],[1.88,-2.46],[2.02,-2.6],[6.8,-2.6],[7.95,-2.47],
   [9.09,-1.98],[10.43,-.64],[10.8,-.45]].map(p=>new it(...p)),40);
 const hardware=hoodHardware();
 for(const [i,[x,station]] of hoodSites.entries()){
  const z=station-hoodZ,cut=new Gs();
  cut.absarc(x,-z,10.8,0,2*Math.PI,false);sheet.holes.push(cut);
  sl(panel,cup,kt(0xa4b2ba,.57,.32),x,0,z);
  const key=hoodKey(i);
  const bolt=joint(panel,key,x,hoodLand,z,(g,t)=>{
   const turn=Math.min(1,t/.76);
   g.rotation.y=.37+i*.82+13*Math.PI*turn;
   g.position.y+=3.9*turn+9.5*Ze(t,.76,1);
   g.visible=t<.997;
  });
  joints.get(key).duration=.88;
  target(panel,key,x,hoodLand+.73,z);
  sl(bolt,hardware.body,Ce,0,0,0);
  sl(bolt,hardware.crown,Ln,0,.65,0).rotation.x=-Math.PI/2;
  yt(bolt,Pe,0,.66,0,2.06,.055,'y',24);
  sl(bolt,hardware.thread,an,0,0,0);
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
 target(panel,hoodId+'/grip',0,1,0);
}

// A low head fits entirely inside the pressing. A real cross-shaped cutout
// leaves a dark floor below the crown. The rolled thread advances 0.6 mm/turn.
function hoodHardware(){
 if(hoodHardware.geometry)return hoodHardware.geometry;
 const cap=new Zs(),drive=new Gs(),w=.39;
 cap.absarc(0,0,2.37,0,2*Math.PI,false);
 const quarter=[[1.81,-w],[1.81,w],[.86,w],[.57,.57],[w,.86]];
 for(let j=0;j<4;j++){
  const a=j*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
  quarter.forEach(([x,y],i)=>drive[i||j?'lineTo':'moveTo'](c*x-s*y,s*x+c*y));
 }
 drive.closePath();cap.holes.push(drive);
 const crown=new vs(cap,{depth:.83,bevelEnabled:false,curveSegments:12});
 const body=new $r([[0,-5.45],[1.18,-5.45],[1.32,-5.20],[1.32,0],[3.04,0],[3.20,.12],
  [3.20,.29],[3.10,.39],[2.84,.39],[2.81,1.02],[2.62,1.31],[2.37,1.48],
  [2.37,.65],[0,.65]].map(p=>new it(...p)),32);
 const points=[],indices=[];
 for(let k=0;k<=164;k++){
  const a=k*Math.PI/10;
  for(const [r,h] of [[1.31,-.15],[1.55,0],[1.31,.15]])
   points.push(r*Math.cos(a),-5.09+k*.03+h,-r*Math.sin(a));
  if(k<164)for(let i=3*k;i<3*k+2;i++)indices.push(i,i+3,i+1,i+3,i+4,i+1);
 }
 const thread=new Ye();thread.setAttribute('position',new he(points,3));
 thread.setIndex(indices);thread.computeVertexNormals();
 return hoodHardware.geometry={body,crown,thread};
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
 // The two channels and all eight clinched bushes stay on the drive cage.
 // The top lands are level with the underside of the pressed sheet.
 const insert=new $r([[1.60,170.55],[2.84,170.55],[3.13,170.82],[3.13,172.75],
   [3.52,172.92],[3.52,173.2],[2.55,173.2],[2.55,174.4],[1.86,174.4],[1.60,174.14],
   [1.60,170.55]].map(p=>new it(...p)),32);
 for(const z of hoodRows){
  netSheet(cage,qn,0,173.8,z,[[-216.25,-8.6],[216.25,-8.6],[216.25,8.6],[-216.25,8.6]],
    [],hoodColumns.map(x=>[x,0,2.58]),1.2,'y');
  for(const d of Li)
   C(cage,Re,0,170.5,z+8*d,426.4,5.4,1.2,.18);
  for(const x of hoodColumns)sl(cage,insert,Ce,x,0,z);
 }
}
function hoodPose(w,t,f,prep){
 // Lift only after the screws have cleared the threads, including the
 // temporary exploded preview. Never write preview progress to service flags.
 for(let i=0;i<hoodSites.length;i++){
  const bolt=joints.get(hoodKey(i)),pose=Math.max(bolt.t,prep);
  if(pose!==bolt.pose)bolt.apply(pose);
 }
 const travel=Ze(t,0,1);
 w.y+=(hoodLift+115*f)*travel;
 w.z+=146*f*travel;
}
function hoodCamera(key,center,box){
 if(key.startsWith(hoodId+'/bolt')){
  center.y+=1.3;
  box.setFromCenterAndSize(center,new I(36,24,36));
  return {yaw:on(0),tilt:on(69)};
 }
 center.y+=re.removed.has(hoodId)?-hoodLift/2:hoodLift/2;
 box.setFromCenterAndSize(center,new I(458,hoodLift+52,151));
 return {yaw:on(13),tilt:on(39)};
}
function hoodSurface(key,hit,action,point,mark,flags,ray){
 if(key===hoodId+'/grip')return hit===hoodId;
 if(!flags[key])return action===key;
 // The first visible mesh through a vacant bore may belong to the cage.
 const r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
 if(r.direction.y>=-1e-6)return false;
 const t=(hoodLand-r.origin.y)/r.direction.y;
 if(t<0||t>mark.g.worldToLocal(point.clone()).distanceTo(r.origin)+.06)return false;
 const q=r.at(t,new I()).sub(mark.point);
 return Math.hypot(q.x,q.z)<=1.88;
}
