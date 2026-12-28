// A low head fits entirely inside the pressing. A real cross-shaped cutout
// leaves a dark floor below the crown. The rolled thread advances 0.6 mm/turn.
function trimHardware(){
 if(trimHardware.geometry)return trimHardware.geometry;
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
 return trimHardware.geometry={body,crown,thread};
}

// WEEE §13, pp. 17–18. The two lower covers have separate front fasteners.
// The ears, handles and control electronics stay on the chassis. Internal
// guide pins, threaded seats and the clearance notch are illustrative.
for(const [id,side,name] of [['trim-1','左','控制面板盖'],['trim-2','右','标牌盖']]){
 const bolt=id+'/bolt1',grip=id+'/grip',left=side==='左';
 define(id,[
  act('卸下'+side+'侧面盖螺钉','面向机头，扶住'+side+'侧手柄下方的'+name+'。逆时针旋出面盖底端的螺钉，单独收好。',bolt,{[bolt]:1}),
  act('取下'+side+'侧'+name,'捏住面盖两侧边缘，向机头正前方平直拉出。'+
   (left?'让开孔平稳越过按键和六个导光柱，开关板和排线留在机箱上。':'让背面两根定位柱完全退出支架，手柄和支架留在机箱上。'),grip,{},1)
 ],[
  act('装回'+side+'侧'+name,(left?'把电源键孔、复位键孔和六个灯窗分别对正，勿压住按键。':'让标牌朝外，背面两根定位柱对准支架孔。')+
   '托住面盖，沿两侧导边平推到位。',grip,{},-1),
  act('锁回'+side+'侧面盖螺钉','扶稳面盖，对准底端螺孔，顺时针旋紧原螺钉。'+
   (left?'检查灯窗对齐，按键可自由回弹。':'检查标牌平整，边缘无翘起。'),bolt,{[bolt]:0})
 ]);
}

function buildEarTrim(parts,ear,side,silver,lamps,lx){
 const left=side<0,id=left?'trim-1':'trim-2',bolt=id+'/bolt1';
 const panel=makePart(parts,id,side*229.9,30,365.35);
 // Keep the ear drawing's Y and Z datums for the cutouts and lettering.
 const trim=Xe(panel,0,-30,-365.35),seatY=5.75;
 const holes=[[0,seatY,1.84]];
 if(left)holes.push([0,51.45,3.59],[0,44.44,1.34]);
 const face=netSheet(trim,silver,0,0,365.35,
  [[-9,2.96],[-8.25,2.2],[8.25,2.2],[9,2.96],[9,56.97],[8.25,57.72],[-8.25,57.72],[-9,56.97]],
  left?lamps.map(y=>[lx,y,3.52,2.16]):[],holes,1.37);
 for(const d of Li){
  C(trim,Re,d*8.54,29.96,363.4,.72,53.94,2.53,.19);
  C(trim,Re,0,29.96+d*27.17,363.4,16.82,.72,2.53,.19);
 }
 // A metal bridge supports the blind threaded seat, independent of the PCB.
 const top=left?8.91:57.18,locators=[18.87,46.92];
 netSheet(ear,Re,0,0,356.62,[[-9.1,2.35],[9.1,2.35],[9.1,top],[-9.1,top]],
  [],left?[]:locators.map(y=>[0,y,1.86]),1.24);
 const insert=new $r([[0,0],[2.45,0],[2.45,7.21],[2.29,7.42],[1.87,7.42],
  [1.6,7.18],[1.6,1.33],[0,1.33]].map(p=>new it(...p)),28);
 sl(ear,insert,Ce,0,seatY,357.24).rotation.x=Math.PI/2;
 yt(ear,Pe,0,seatY,358.62,1.59,.08,'z',28);
 if(left)trimBoardDetail(ear,lamps);
 else{
  Nn(ear,'R','#dae0e3',0,32.9,357.27,5.3,7.2);
  for(const y of locators){
   C(trim,Re,0,y,363.63,16.4,.76,2.07,.18);
   yt(trim,Re,0,y,361.02,2.65,7.28,'z',24);
   yt(trim,qn,0,y,356.54,1.58,1.74,'z',24);
  }
 }
 // Rotate the shank onto +Z, leaving the moving joint's origin at the bore.
 const screw=joint(panel,bolt,0,seatY-30,.685,(g,u)=>{
  const turn=Math.min(1,u/.76);
  g.rotation.z=.27*side+14*Math.PI*turn;
  g.position.z+=4.2*turn+9.5*Ze(u,.76,1);
  g.visible=u<.997;
 });
 joints.get(bolt).duration=.88;
 const {body,crown,thread}=trimHardware();
 sl(screw,body,Ce,0,0,0).rotation.x=Math.PI/2;
 sl(screw,thread,an,0,0,0).rotation.x=Math.PI/2;
 sl(screw,crown,Ln,0,0,.65);
 yt(screw,Pe,0,0,.66,2.06,.055,'z',24);
 target(panel,bolt,0,seatY-30,.685);
 target(panel,id+'/grip',0,0,.685);
 return {trim,face};
}

// On the fixed card, each indicator has solder lands and a chip resistor.
// Leave a gap around the connector and the bottom fastener clearance.
function trimBoardDetail(ear,lamps){
 const traces=Js(15.8,30.8,22,c=>{
  c.fillStyle='#145340';c.fillRect(0,0,15.8,30.8);
  for(const [i,y] of lamps.entries()){
   const v=39.9-y,x=1.33+(lamps.length-1-i)*.76;
   c.beginPath();c.moveTo(x,.57);c.lineTo(x,v-1.32);c.lineTo(x+1.32,v);
   c.lineTo(7.5,v);c.moveTo(9.06,v);c.lineTo(12.32,v);
   c.strokeStyle='#297059';c.lineWidth=.21;c.stroke();
   c.strokeStyle='#c2d9bd';c.lineWidth=.09;
   c.strokeRect(10.67,v-1.57,4.54,3.14);c.strokeRect(7.03,v-.64,2.43,1.28);
   c.fillStyle='#bc9959';c.beginPath();c.arc(x,.57,.29,0,2*Math.PI);c.fill();
   c.fillStyle='#162c20';c.beginPath();c.arc(x,.57,.14,0,2*Math.PI);c.fill();
  }
 },.15,.49);
 Wr(ear,traces,0,24.5,359.79,15.8,30.8);
 for(const y of lamps){
  for(const d of Li){
   C(ear,qn,.35+d*.82,y,359.89,.53,.91,.21,.05);
   C(ear,qn,5.04+d*2.04,y,359.88,.57,1.24,.18,.05);
  }
  C(ear,ai,.35,y,360.04,1.25,.84,.45,.07);
 }
}

// Print only the outward triangles. The back and the cut edges stay bare
// metal when the detached panel is turned over on the workbench.
function trimLegend(face,material){
 const {position,normal,uv}=face.geometry.attributes,front=new Ye(),indices=[],bare=[];
 for(let i=0;i<position.count;i++){
  if(normal.getZ(i)<.999){bare.push(i);continue}
  uv.setXY(i,position.getX(i)/18+.5,(position.getY(i)-2)/56);
  indices.push(i);
 }
 front.setAttribute('position',position);front.setAttribute('normal',normal);
 front.setAttribute('uv',uv);front.setIndex(indices);
 // The legend replaces the front of the extrusion. A second surface
 // over the same triangles shimmers as the camera moves past the rack.
 face.geometry.clearGroups();
 face.geometry.setIndex(bare);
 sl(face.parent,front,material,0,0,face.position.z);
}

function trimSurface(key,hit,action,point,mark,flags,ray){
 if(key.endsWith('/grip'))return hit===key.split('/')[0];
 if(!flags[key])return action===key;
 // On refit the ray may terminate on the threaded seat behind the face.
 const r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
 if(r.direction.z>=-1e-6)return false;
 const t=(mark.point.z-r.origin.z)/r.direction.z;
 if(t<0||t>mark.g.worldToLocal(point.clone()).distanceTo(r.origin)+.06)return false;
 const q=r.at(t,new I()).sub(mark.point);
 return Math.hypot(q.x,q.y)<=1.84;
}
