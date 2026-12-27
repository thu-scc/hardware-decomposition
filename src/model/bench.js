// World millimetres. Slots on the left hold plates and cards. Drives
// and cables return to their own numbered places on the right.
const deskW=2520,deskD=2560,serviceDeskX=1604,serviceDeskZ=740;
// In free rack service the loose parts belong to that example, not
// to the suspended workbench session. Stand the mat beside the rails.
function rackWorkbench(s){
 return !!s?.rack&&s.step===null&&!s.railLab&&!s.fastRails&&!s.exploded&&!s.solo&&
  !!(s.extended||s.table||s.removed.size>0||s.batchMotion?.single||s.playing?.move||
    s.flags['ocp-1/optic1']||s.flags['ocp-1/optic2']||occupiedBays.some(i=>s.flags['drive-'+(i+1)+'/ssd']));
}
const driveCartSpec={x:-258,z:1635,w:1152,d:596};
function fixtureBoard(root,parts){
 const table=Xe(root),top=Xe(table),tray=Xe(table),trayBody=Xe(tray),hardware=Xe(tray),loose=Xe(table);
 const edge=kt(0x54737b,.39,.54),al=kt(0xbac7cb,.51,.37),feet=kt(0x353e45,.08,.59);
 const W=deskW,D=deskD;
 const opticX=n=>-287-(n-1)*22;
 const m=Ks(W,D,1,c=>{
  c.translate(W/2,D/2);
  c.fillStyle='#b2cbcb';c.fillRect(-W/2,-D/2,W,D);
  for(let i=-24;i<=24;i++){
   c.fillStyle=i%2?'#ffffff14':'#ffffff22';
   c.fillRect(i*50,-D/2,.7,D);c.fillRect(-W/2,i*50,W,.7);
  }
  c.lineWidth=1.5;
  const rule=(x,z,w,d,name)=>{
   c.beginPath();c.roundRect(x,z,w,d,13);c.fillStyle='#123d4310';c.fill();
   c.strokeStyle='#f4fffdb3';c.stroke();c.fillStyle='#234d53';
   c.font='600 16px sans-serif';c.textAlign='left';c.fillText(name,x+15,z+22,w-28);
  };
  rule(-1218,-818,526,247,'01    PCIe  /  后窗挡板');
  rule(-1218,-552,526,678,'02    H100  /  加速卡');
  rule(-1218,146,526,300,'03    FAN  /  风扇');
  rule(-1218,467,526,270,'04    PSU  /  供电与网卡');
  rule(-674,-817,416,280,'05    NIC  /  接口与板卡');
  c.font='bold 11px sans-serif';c.textAlign='center';
  for(const n of [1,2]){
   c.fillText('P'+n,opticX(n),-742);
   c.strokeRect(opticX(n)-10,-733,20,86);
  }
  rule(-687,-517,450,962,'06    LID  /  上盖');
  rule(-1218,753,526,267,'07    AOM  /  扩展子板');
  rule(-674,465,500,555,'19    H13DSG-O-CPU  /  CPU 主板');
  rule(-158,863,462,167,'20    FAN  /  双排风扇架');
  rule(-1218,1040,484,206,'21    FRAME  /  背板支架');
  rule(-719,1040,458,206,'22    BPN  /  硬盘背板');
  rule(-245,1040,463,206,'23    CAGE  /  前置硬盘笼');
  rule(235,1040,470,206,'24    INTAKE  /  前进风网罩');
  c.save();c.textAlign='center';c.font='bold 13px sans-serif';c.strokeStyle='#d7f3f094';
  for(const [i,name] of intakeNames.entries()){
   const x=intakeSlot(i);
   c.strokeRect(x-73,1086,146,135);
   c.fillText(name,x,1106);
  }
  c.restore();
  rule(-1218,-1242,226,201,'25    L  /  R   前面板盖');
  rule(-971,-1242,958,201,withRaid?'26    J17  /  U.2    44':'26    MCIO  /  NVMe 00–01    44');
  rule(2,-1242,957,201,withRaid?'27    J18  /  SAS    45':'27    MCIO  /  NVMe 02–03    45');
  if(withRaid)rule(974,-1242,238,201,'28    S8  /  RAID');
  rule(-238,-817,476,206,'08    NVLink  /  桥片、护盖与 GPU 固定横梁');
  rule(-224,-590,134,173,'30    COM');
  rule(90,-590,134,173,'31    VGA');
  rule(-153,497,393,354,'09    FASTENERS  /  分类紧固件');
  rule(260,-817,450,487,'10    MCIO  /  信号排线');
  rule(260,-312,450,475,'11    CPU  /  散热器与处理器');
  rule(260,182,450,633,'12    DDR5  /  内存条');
  rule(728,-817,484,1048,withRaid?'13    SSD  /  U.2 00–01 · SATA 02–11 · 托架 00–23':
    '13    SSD  /  U.2 00–03 · SATA 20–21 · 托架 00–23');
  rule(728,248,484,567,'14    MCIO  /  STBY PWR');
  rule(-1218,-1018,1220,183,'15    GPU PWR  /  H100 供电线');
  rule(320,837,892,withRaid?106:183,withRaid?'18    JF1  /  前面板排线':'18    SATA  /  前面板排线');
  if(withRaid)rule(728,961,484,285,'29    SATA  /  SSD 12–23');
  for(let i=0;i<(withRaid?1:2);i++){
   c.strokeStyle='#d7f3f094';c.strokeRect(333,868+78*i,865,66);
   c.fillStyle='#47696b';c.font='bold 11px sans-serif';c.fillText(String((withRaid?42:41)+i),341,894+i*78);
  }
  rule(746,-1018,466,183,'17    FAN1–8  /  风扇延长线');
  rule(24,-1018,700,183,'16    BP PWR  /  背板供电线');
  for(let i=0;i<2;i++){
   c.strokeStyle='#d7f3f094';c.strokeRect(40,-983+70*i,668,65);
   c.fillStyle='#47696b';c.font='bold 11px sans-serif';c.fillText(String(39+i),46,-969+70*i);
  }
  for(let i=0;i<8;i++){
   const x=-1206+i%4*299,z=-983+Math.floor(i/4)*70;
   c.strokeStyle='#d7f3f094';c.strokeRect(x,z,293,65);
   c.fillStyle='#47696b';c.font='bold 11px sans-serif';c.fillText(String(i+21),x+4,z+13);
  }
  c.lineWidth=2;c.strokeStyle='#e1faf2b3';c.strokeRect(16-W/2,16-D/2,W-32,D-32);
  c.fillStyle='#567a7e';c.font='bold 13px sans-serif';
  c.fillText('ESD    /    防静电工作区',-232,464);
  c.lineWidth=1.4;c.strokeStyle='#598f8c';c.strokeRect(-78,-609,156,226);
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
   c.strokeStyle='#d7f3f094';c.strokeRect(-1208+i*128,-503+j*302,118,296);
   if(j<2){c.fillStyle='#e6faf3a3';c.fillText(String(i+j*4+1).padStart(2,'0'),-1199+i*128,-484+j*302)}
  }
 });
 m.metalness=.02;m.roughness=.94;m.polygonOffset=false;
 // A recessed cable well keeps the five loose ends below the lowest
 // OCP guide. Each lead remains in chassis coordinates when a host moves.
 const rim=[[-W/2,-D/2],[W/2,-D/2],[W/2,D/2],[-W/2,D/2]];
 // Print directly on the perforated mat. A second, nearly coplanar
 // rectangle fights for depth at the far edge in the overview camera.
 const surface=netSheet(top,m,0,-3.16,0,rim,[[0,-496,152,222]],[],6,'y');
 const {position:points,uv}=surface.geometry.attributes;
 for(let i=0;i<points.count;i++)uv.setXY(i,.5+points.getX(i)/W,.5-points.getY(i)/D);
 surface.receiveShadow=true;
 netSheet(top,al,0,-9.34,0,rim,[[0,-496,152,222]],[],6.36,'y');
 C(top,al,0,-24.25,0,W+6,23.5,D+6,4);
 const well=Ks(152,222,6,c=>{
  c.fillStyle='#59817f';c.fillRect(0,0,152,222);
  c.fillStyle='#80a3a0';for(const x of [33,56,87,120])c.fillRect(x,5,.6,212);
  c.font='bold 5px sans-serif';c.textAlign='center';c.fillStyle='#edf8f7';
  for(const [name,x] of [['IB',19],['P2',44],['P1',70],['LAN2',106],['LAN1',133]]){
   c.save();c.translate(x,216);c.fillText(name,0,0);c.restore();
  }
 });
 qs(top,well,0,-11.76,-496,152,222);
 C(top,0x4d7574,0,-12.16,-496,152,.68,222);
 // A comb at the back of the recess guides the runs below the worktop.
 const comb=kt(0x354647,.05,.68);
 const mouths=[[-56,-6.34,5],[-32,-10.23,2.4],[-5,-10.23,2.4],[30.7,-7.9,3.46],[55.3,-7.9,3.46]];
 C(top,comb,0,-5.95,-605.2,151.8,11.56,3.4,.45);
 for(const [x,y,r] of mouths){
  const cy=Math.max(r-11.69,y);
  yt(top,0x142728,x,cy,-603.37,r,.4,'z',24);
 }
 for(const d of xe){
  C(top,edge,0,-66,d*(D/2-73),W-99,64,37,2);
  C(top,edge,d*1182,-66,0,38,64,D-178,2);
  for(const z of [124-D/2,D/2-124]){
   C(top,al,d*1182,-393,z,63,718,63,3);
   C(top,edge,d*1182,-730,z,68,55,68,4);
   yt(top,feet,d*1182,-772,z,32,32,'y',12);
   for(const y of [-58,-86])yt(top,feet,d*1182,y,z+Math.sign(z)*75,5,3,'z',6);
  }
  C(top,al,d*1182,-597,0,38,55,D-290,1.5);
  for(const z of [37-D/2,D/2-37]){
   yt(top,edge,1225*d,.05,z,10,.85,'y',20);yt(top,al,1225*d,.55,z,6.8,.75,'y',20);
   yt(top,feet,1225*d,.97,z,2.7,.15,'y',16);
  }
 }
 // One pocket per physical screw, in the same order as the service controls.
 // Cards reuse their two holes when a blank is fitted. Captive screws stay put.
 const sites=new Map(),fast=[],covers=[];
 const screws=id=>fastHardware.parts.get(id).list;
 const board=screws(mainId);
 // Two labelled rows per compartment. Keep BT1 at the same physical
 // address even in the six-drive machine.
 const sataSlots=occupiedBays.filter(i=>!isNvmeBay(i));
 const driveBays=Array.from({length:11},(_,i)=>{
  const pair=sataSlots.slice(2*i,2*i+2);
  return [pair.length?'SATA '+pair.map(n=>String(n).padStart(2,'0')).join(' / '):'',
   pair.flatMap(n=>screws('drive-'+(n+1))),[1,2,3,4,1,2,3,4]];
 });
 const bays=[
  ['上盖',screws('cover-1'),['左','右']],['横梁',screws('brace-1')],
  ['风扇架',screws(fanFrameId)],['竖板',screws('riser-1')],['扩展子板',screws('daughter-1')],['主板 1–5',board.slice(0,5)],
  ...[1,3,5,7].map(i=>['GPU '+i+'–'+(i+1),[...screws('gpu-'+i),...screws('gpu-'+(i+1))],[i+'A',i+'B',(i+1)+'A',(i+1)+'B']]),
  ['扩展卡',[...screws('nic-1'),...arrayCards.flatMap(screws)],['S6','S8']],['主板 6–10',board.slice(5),[6,7,8,9,10]],
  ...driveBays.slice(0,5),['空槽挡板',blankHomes.flatMap((_,i)=>screws('blank-'+(i+1))),blankHomes.map(b=>'S'+b[2])],
  ...driveBays.slice(5,10),['BT1',[]],driveBays[10],
  ['背板支架',screws(frontFrameId),['左','右','底1','底2','底3','底4']],
  ['硬盘背板',screws(frontBoardId)],['盘笼',screws(cageId),['左后','左前','右后','右前']],
  ['面板盖',[...screws('trim-1'),...screws('trim-2')],['左','右']],
  ['COM / VGA',jumperIds.flatMap(screws),['C1','C2','V1','V2']]
 ];
 // Print the dividers, hole numbers and socket guides on a single liner.
 const bins=kt(0x2c515d,.12,.58);
 const rows=Math.ceil(bays.length/6),depth=rows*61,trayZ=541+depth/2;
 C(trayBody,bins,38,1.3,trayZ,358,2.56,depth+4,2);
 const liner=Ks(354,depth,4,c=>{
  c.fillStyle='#203f4c';c.fillRect(0,0,354,depth);
  c.textAlign='center';c.textBaseline='middle';
  for(const [slot,[title,rows,labels]] of bays.entries()){
   const x=29.5+59*(slot%6),z=30.5+61*Math.floor(slot/6);
   if(!title)continue;
   c.fillStyle=rows.length?'#375e6a':'#726548';
   c.fillRect(x-28,z-29,56,15);
   c.fillStyle='#effffb';c.font='bold 7.6px sans-serif';c.fillText(title,x,z-20.6,47);
   if(!rows.length){
    c.strokeStyle='#e4c484';c.lineWidth=.5;c.beginPath();c.roundRect(x-24,z-11.7,48,23.4,10);c.stroke();
    c.fillStyle='#ffe8bb';c.font='bold 5.6px sans-serif';c.fillText('CR2032',x,z+19);
    continue;
   }
   for(const [n,{key}] of rows.entries()){
    const cols=rows.length===8?4:rows.length===4?2:3,r=Math.floor(n/cols),width=Math.min(cols,rows.length-r*cols);
    const u=x+(n%cols-(width-1)/2)*(width===4?12.5:width===2?22:15),v=z+(rows.length<=3?3:r*20-5);
    sites.set(key,[u-139,v+541]);
    c.strokeStyle='#638d90';c.lineWidth=.52;c.beginPath();c.arc(u,v,4.95,0,2*Math.PI);c.stroke();
    c.fillStyle='#c0dedb';c.font='bold 5.2px sans-serif';c.fillText(labels?.[n]??n+1,u,v+8.3);
   }
  }
 });
 liner.metalness=.02;liner.roughness=.86;
 qs(trayBody,liner,38,2.62,trayZ,354,depth);
 // Short sockets keep each screw upright. Even the shallow SATA heads
 // clear the rim so its cross recess stays visible from an angle.
 const sleeve=new $r([[2.72,0],[2.61,1.53],[2.46,1.72],[1.98,1.72],[1.8,1.53],[1.8,0]]
   .map(p=>new it(...p)),16);
 for(const [x,z] of sites.values())sl(trayBody,sleeve,bins,x,2.6,z);
 // Low retaining lips leave the row labels and short SATA heads in view.
 for(let j=0;j<=rows;j++)C(trayBody,edge,38,4.7,541+61*j,358,6.6,3,.8);
 for(let i=0;i<=6;i++)C(trayBody,edge,-139+59*i,4.7,trayZ,3,6.6,depth+4,.8);
 Fo(top);
 top.traverse(v=>{v.userData.workSurface=true;v.receiveShadow=true});
 // The same numbered organizer rests on a compact stand in front of the
 // extended rack, preserving the BT1 pocket when changing work environments.
 const stand=Xe(tray),footTop=rackFloor+15;
 C(stand,al,38,-6,trayZ,378,12,depth+25,3);
 for(const d of xe)for(const z of [556,526+depth]){
  C(stand,edge,38+d*162,(footTop-12)/2,z,24,-12-footTop,24,2);
  yt(stand,feet,38+d*162,rackFloor+7.5,z,16,15,'y',16);
 }
 C(stand,al,38,-683,trayZ,350,12,depth-2,2);
 // A removed backplane uses the same two resting places in rack service.
 // Its support follows the extended chassis coordinates, as does the BT1 tray.
 function cart(parent,x,z,width,depth){
  const g=Xe(parent,x,0,z),leg=width/2-44;
  C(g,al,0,-13,0,width,21,depth,4);
  C(g,0x9bbdbb,0,-1.34,0,width-6,2.4,depth-6,1.1);
  C(g,edge,-1,-.06,0,1.2,.12,depth-42);
  for(const side of xe)for(const end of xe){
   const at=end*(depth/2-38);
   C(g,edge,side*leg,(footTop-23.5)/2,at,28,-23.5-footTop,28,2);
   yt(g,feet,side*leg,rackFloor+7.5,at,19,15,'y',16);
  }
  C(g,al,0,-685,0,width-74,12,depth-63,2);
  Fo(g);g.visible=false;return g;
 }
 const sideCart=cart(parts.get(frontFrameId).parent,-734,1156,1000,356);
 // This cart stays on the floor when the chassis slides or a lesson ends.
 // Leave a full latch width per bay, and two separate rows for removed SSDs.
 const driveCart=cart(root,driveCartSpec.x,driveCartSpec.z,driveCartSpec.w,driveCartSpec.d);
 Fo(stand);Fo(trayBody);stand.visible=false;
 // The plates park aft of the chassis, separate from the card trolley.
 const plateCart=sideCart.clone();
 plateCart.position.set(-929,0,-651);plateCart.scale.set(.56,1,.62);
 sideCart.parent.add(plateCart);
 for(const g of [stand,trayBody,sideCart,plateCart,driveCart])g.traverse(v=>{v.userData.workSurface=true;v.receiveShadow=true});
 function copy(src,parent){
  const mesh=src.clone(true);mesh.traverse(v=>{v.userData={deskLoose:true};v.castShadow=v.receiveShadow=true});
  mesh.visible=true;mesh.position.set(0,0,0);mesh.rotation.set(0,0,0);parent.add(mesh);return mesh;
 }
 const capSample=nvCapMesh();Fo(capSample);
 for(const [key,j] of joints){
  const cap=nvCapInfo(key);
  if(cap){
    const q=copy(capSample,loose),i=(cap.i-1)*2+cap.side-1;
    q.traverse(n=>{n.userData.control=key;n.userData.coverSlot=true});
    q.position.set(117+9.5*(i%12),.1,-753+59*Math.floor(i/12));covers.push({q,key});continue;
  }
  const site=sites.get(key);
  if(!site)continue;
  const q=copy(j.g,hardware);
  // Side-mounted screws face opposite ways on the left and right walls.
  // The SATA pivot itself carried the rotation, already cleared by copy().
  if(key.startsWith('riser-'))q.rotation.z=-Math.PI/2;
  else if(key.startsWith('jumper-'))q.rotation.x=Math.PI/2;
  else if(key.startsWith('backplane-')||key.startsWith('trim-'))q.rotation.x=-Math.PI/2;
  else if(/^(lid|brace-1|fanframe-1|cage-1)\//.test(key)||/^bpframe-1\/bolt[12]$/.test(key))q.rotation.z=Math.sign(j.g.position.x)*Math.PI/2;
  const b=new ln().setFromObject(q),c=b.getCenter(new I());
  q.position.set(site[0]-c.x,2.7-b.min.y,site[1]-c.z);
  q.traverse(v=>{v.userData.control=key;v.userData.binScrew=true});
  fast.push({key,q});
 }
 
 trayScrewKeys=fast.map(row=>row.key);
 for(const group of [hardware,loose])group.traverse(v=>v.userData.deskLoose=true);
 // The two optical modules have their own keyed slots on the mat.
 // Their hinged bails and dust plugs are the actual parts on the card.
 // A selection lifts the existing model slightly above its own footprint.
 // Project the offset from an absolute base, including interrupted changes.
 const optics=[],raised=new Map();
 function height(id){return (id===batteryId||sfpUnit(id)||nvCapInfo(id)||sparePlate(id)?5:12)*Ze(raised.get(id)?.t??0,0,1)}
 function place(id,r){
  const rise=height(id);
  for(const [node,y] of r.items)node.position.y=y+rise;
  // An SSD and a detached I/O support still use their parent joint for
  // assembly. On the mat they have separate absolute resting heights.
  const loose=r.loose;
  if(loose)loose.g.position.copy(loose.home).addScaledVector(loose.up,12*Ze(loose.t,0,1)-(loose.independent?0:rise));
 }
 function tick(dt){
  let moved=false;
  for(const [id,r] of raised){
   const changed=Rr(r,r.target,dt/.17);
   if(!(r.loose&&Rr(r.loose,r.loose.target,dt/.17))&&!changed)continue;
   place(id,r);
   if(!r.t&&!r.loose?.t)raised.delete(id);
   moved=true;
  }
  return moved;
 }
 function lift(s,choice){
  if(choice&&!raised.has(choice))raised.set(choice,{t:0});
  for(const [id,r] of raised){
   const unit=sfpUnit(id),cap=nvCapInfo(id),plate=sparePlate(id);
   const node=plate?plate.g:unit?joints.get(unit.optic).g:cap?covers.find(row=>row.key===id).q:parts.get(id);
   const diskOnly=looseSSD(s,id)&&!node?.userData.parked;
   const loose=unit?s.flags[unit.optic]:cap||plate?!s.flags[id]:onMat(s,id);
   if(!visible||!diskOnly&&(!loose||!node?.visible||!(cap||plate||node.userData.parked||id.startsWith('blank-')))){
    raised.delete(id);continue;
   }
   const key=id==='riser-1'?id+'/bracket':id.startsWith('drive-')?id+'/ssd':null;
   const detached=key&&s.flags[key]&&joints.get(key)?.t===1;
   const individual=detached&&s.benchMember===key;
   if(detached){
    const g=joints.get(key).g;
    const up=g.parent.getWorldPosition(new I());up.y++;
    r.loose={g,home:g.position.clone(),up:g.parent.worldToLocal(up),independent:g.parent===table||g.parent===driveCart,
     t:r.loose?.t??0,target:+(id===choice&&individual)};
   }else r.loose=null;
   r.target=+(id===choice&&!individual);
   const nodes=diskOnly?[]:[node];
   if(id===fanFrameId)for(const child of fanFrameContents)if(fanOnFrame(s,child))nodes.push(parts.get(child));
   if(id===frontFrameId&&!s.removed.has(frontBoardId))nodes.push(parts.get(frontBoardId));
   if(id.startsWith('sink-'))nodes.push(parts.get('wire-'+(36+Number(id.slice(5)))));
   r.items=nodes.map(n=>[n,n.position.y]);
   if(id===frontFrameId)r.items.push([parts.get(inletId),node.position.y]);
   place(id,r);
  }
 }
 let visible=true;
 // For underside views keep the supports in the scene, but let the
 // operator see through the mat to the plug. Never tint shared paint.
 let below=false;
 const surfaces=[];
 for(const group of [top,sideCart,trayBody,driveCart])group.traverse(mesh=>{
  if(mesh.isMesh)surfaces.push({mesh,solid:mesh.material,shadow:mesh.castShadow});
 });
 function display(camera){
  const low=camera.position.y<=0;
  if(below===low)return;
  below=low;
  for(const item of surfaces){
   const {mesh,solid,shadow}=item;
   if(low&&!item.faded){
    const mat=item.faded=solid.clone();
    mat.transparent=true;mat.depthWrite=false;mat.opacity*=.14;mat.forceSinglePass=true;
   }
   mesh.material=low?item.faded:solid;
   mesh.castShadow=!low&&shadow;
  }
 }
 const moved=[],drives=[];
 function restore(){
  for(const p of moved){
   p.node.userData.parked=false;p.node.rotation.copy(p.onLift);
   if(p.kind==='riser')joints.get(p.id+'/bracket').apply();
  }
  for(const j of optics){j.g.userData.parked=false;j.apply()}
  optics.length=0;
  for(const j of drives){
   j.carrier.add(j.g);
   j.g.rotation.set(0,0,0);
   j.g.userData.parked=false;
   j.apply();
  }
  drives.length=0;
  moved.length=0;
 }
 function landing(kind,i){
  const ix=i-1;
  switch(kind){
   case 'cover':return [-462,-32];
   case 'gpu':return [-1149+128*(ix%4),-354+Math.floor(ix/4)*302,Math.PI/2];
   case 'fan':return [-1149+128*(ix%4),362-Math.floor(ix/4)*122,0,Math.PI/2];
   case 'raid':return [1092,-1129,Math.PI/2,0];
   case 'nic':return [-572,-662,Math.PI/2];
   // Keep the PTG upright. Its three screws exit toward −X and the support toward +X.
   case 'riser':return [-374,-670];
   case 'jumper':return [i===1?-157:157,-493];
   case 'psu':return [-1160+96*ix,615];
   case 'ocp':return [-773,615];
   case 'daughter':return [-955,901];
   case 'main':return [-424,769];
   case 'cage':return [-14,1157];
   case 'intake':return [intakeSlot(ix),1157,0,-Math.PI/2];
   case 'trim':return [-1148+ix*85,-1134,0,-Math.PI/2];
   case 'bridge':return [-194+55*(ix%6),-753+59*Math.floor(ix/6)];
   case 'brace':return [0,-641];
   case 'cpu':return [377+214*ix,83];
   case 'sink':return [377+214*ix,-156];
   case 'dimm':return [297+(ix%8)*53,300+Math.floor(ix/8)*196,Math.PI/2];
   // Leave space for the open levers in row five above the loose SSDs.
   case 'drive':return [781+(ix%5)*94,-734+Math.floor(ix/5)*161];
   case 'wire':{
    if(i>=21&&i<=28)return [-1058+299*((i-21)%4),-950+70*Math.floor((i-21)/4)];
    if(i>=29&&i<=36)return [793+(i-29)*53,-914];
    if(i===39||i===40)return [374,-950+70*(i-39)];
    if(i===41||i===42)return [770,withRaid||i===41?905:985];
    if(i>=44)return [i===44?-492:481,-1128];
    if(i===43)return [1106,318];
    if(i===9||i===10||i===19||i===20)return [793+[9,10,19,20].indexOf(i)*119,550];
    const j=ix-(i>10?2:0);return [296+j%8*54,-676+Math.floor(j/8)*222,Math.PI/2];
   }
  }
 }
 // Parked leads and drives can be visited for every frame of a neighbouring
 // operation. Reuse precise vertex bounds while both pose and shape match.
 const placedBounds=new WeakMap(),scratchBounds=new ln();
 function preciseBounds(root,out){
  root.traverseVisible(m=>{
   if(!m.isMesh)return;
   const geo=m.geometry,attr=geo.attributes.position;
   let old=placedBounds.get(m);
   if(!old){old={box:new ln(),pose:new ae()};placedBounds.set(m,old)}
   if(old.attr!==attr||old.version!==attr.version||!old.pose.equals(m.matrixWorld)){
    old.attr=attr;old.version=attr.version;old.pose.copy(m.matrixWorld);
    old.box.makeEmpty().expandByObject(m,true);
   }
   out.union(old.box);
  });
  return out;
 }
 function storePart(part,x,z,rz=0,rx=0,world=false){
  const node=part.node;
  (part.onLift??=node.rotation.clone()).copy(node.rotation);
  moved.push(part);node.userData.parked=true;node.visible=true;
  if(rx||rz||part.kind==='cpu')node.rotation.set(rx,0,rz);
  node.position.set(0,0,0);node.updateWorldMatrix(true,true);
  const bounds=new ln().makeEmpty();
  if(part.kind==='wire'||part.kind==='drive')preciseBounds(node,bounds);
  else node.traverseVisible(m=>{
   if(!m.isMesh)return;
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
   bounds.union(scratchBounds.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld));
  });
  if(bounds.isEmpty())return;
  const c=bounds.getCenter(new I());
  if(part.kind==='riser'){
   // The board remains upright. Once the support has cleared the board,
   // lower its own bottom edge onto the same mat, without tilting the PCB.
   const j=joints.get(part.id+'/bracket');
   // Register the vertical board by its card edge. Recentring the
   // combined bounds makes the PCB slide as the bracket moves away.
   c.x=ptgEdge.x;
   if(j.t>.71){
    const dy=preciseBounds(j.g,new ln()).min.y-bounds.min.y;
    j.g.position.y-=dy*Ze(j.t,.71,1);
   }
  }
  node.position.set(x-c.x,.26-bounds.min.y,z-c.z);
  if(!world)node.position.add(table.position);
 }
 function parkCarrier(part,x,z,cartSlot){
  const disk=joints.get(part.id+'/ssd'),g=disk?.g;
  const free=disk&&(disk.t===1||part.separating);
  if(free)g.visible=false;
  storePart(part,x,z,0,0,!!cartSlot);
  if(!free)return;
  g.visible=true;
  if(part.separating)disk.apply();
 }
 // A detached SSD belongs to the mat, including while the empty carrier
 // rolls, travels to the chassis or is clicked again inside the bay.
 function parkDisk(part){
  const disk=joints.get(part.id+'/ssd');
  if(!disk||disk.t!==1||part.separating)return;
  const g=disk.g,slot=+part.id.slice(6)-1,cart=driveCart.visible;
  disk.carrier=g.parent;
  (cart?driveCart:table).add(g);
  g.visible=g.userData.parked=true;
  g.rotation.set(0,0,Math.PI/2);
  if(!disk.matOffset){
   g.position.set(0,0,0);g.updateWorldMatrix(true,true);
   const d=preciseBounds(g,new ln()),c=d.getCenter(new I());
   disk.matOffset=g.getWorldPosition(new I()).sub(new I(c.x,d.min.y-.28,c.z));
  }
  const order=occupiedBays.indexOf(slot);
  if(cart)g.position.set((slot%12-5.5)*96,0,slot<12?111:225);
  else g.position.set(772+(order%6)*79,0,(order<12?70:1060)+Math.floor(order%12/6)*106);
  g.position.add(disk.matOffset);
  drives.push(disk);
 }
 function parkGpu(part,x,z){
  // A cover clearing the pocket must not shift the stationary board's
  // bounding box, even in a partially completed manual pass.
  const caps=gpuCapKeys(Number(part.id.slice(4))).map(k=>joints.get(k).g).filter(g=>g.visible);
  for(const cap of caps)cap.visible=false;
  storePart(part,x,z,Math.PI/2);
  for(const cap of caps)cap.visible=true;
 }
 const set=(state,layer,all,choice)=>{
  const adjacent=rackWorkbench(state);
  // A filler keeps its socket as parent even when it lies on the mat.
  if(!state.rack||adjacent)for(const b of blankPieces)if(b.travel){
   b.g.position.x=b.baseX+table.position.x*b.travel;
   b.g.position.y=b.baseY+table.position.y*b.travel;
   b.g.position.z=b.baseZ+(table.position.z-b.g.parent.parent.position.z)*b.travel;
  }
  // A cut through the server may expose a plug, but cannot move or
  // hide the hardware that is already laid out on the worktop.
  visible=!state.solo&&(!state.rack||adjacent)&&!state.exploded&&!state.transition;
  table.visible=visible;
  // The fan cage stays upright on its feet. Its own guide solver parks the
  // whole assembly, independent of which modules are still in the bays.
  parts.get(fanFrameId).userData.parked=visible&&state.removed.has(fanFrameId);
  const rackBin=state.rack&&!adjacent&&!state.solo&&!state.railLab&&!state.exploded&&
    (state.selected===batteryId||!state.selected&&state.removed.has(batteryId));
  const base=rackBin?parts.get(batteryId).parent:table;
  if(tray.parent!==base)base.add(tray);
  stand.visible=!!rackBin;
  plateCart.visible=showRackPlates(state);
  const rackCards=state.rack&&(state.rackCards||currentOp(state)?.demo?.kind==='gpuCaps');
  const benchGpu=state.selected?.startsWith('gpu-')&&onMat(state,state.selected)&&!layer;
  const benchFan=(state.rackLooms||state.selected===fanFrameId||fanFrameContents.includes(state.selected))&&
    (state.removed.has(fanFrameId)||all.find(p=>p.id===fanFrameId).t>0);
  // Use the same two rows for the static example, the first carrier
  // and the remaining 23. Keep each handle over the cart on both passes.
  const resumeCart=state.rack&&state.step===null?state.benchPass:null;
  const carriers=state.rack&&(state.driveCart||state.rackDrives||currentOp(state)?.demo?.kind==='drive'||
    state.selected?.startsWith('drive-')&&state.flags[state.selected+'/bench']);
  const bridges=state.rack&&(resumeCart?.startsWith('bridge-')||state.rackBridges||currentOp(state)?.demo?.kind==='bridge'||
    state.selected?.startsWith('bridge-')&&onMat(state,state.selected));
  driveCart.visible=!!(carriers&&(!adjacent||state.driveCart)&&!state.solo&&!state.railLab&&!state.exploded);
  sideCart.position.set(benchFan?73:-734,0,benchFan?956:bridges?-90:1156);
  sideCart.visible=state.rack&&!driveCart.visible&&(!adjacent||!!resumeCart)&&!state.solo&&!state.railLab&&!state.exploded&&
   (bridges||rackCards||benchFan||benchGpu||state.rackFront||(state.selected===frontFrameId||state.selected===frontBoardId)&&
    (state.removed.has(frontFrameId)||all.find(p=>p.id===frontFrameId).t>0));
  // Use the two free strips beside the cage. Keep the same socket order
  // through the crossover from the side close-up to the overhead view.
  if(driveCart.visible){
   for(const part of all){
    if(part.kind!=='drive'||part.t!==1||!state.removed.has(part.id)||!state.flags[part.id+'/bench'])continue;
    const i=Number(part.id.slice(6))-1;
    const x=(i%12-5.5)*96;
    const center=driveCart.localToWorld(new I(x,0,i<12?-205:-35));
    parkCarrier(part,center.x,center.z,true);
   }
  }else if(sideCart.visible&&bridges){
   // Twelve bridges in GPU-pair order. The next group can start from
   // its real home even when the active camera was on a single bridge.
   for(const part of all){
    if(part.kind!=='bridge'||part.t!==1||!onMat(state,part.id))continue;
    const i=Number(part.id.slice(7))-1;
    const center=sideCart.localToWorld(new I(237+62*Math.floor(i/3),0,(i%3-1)*61));
    storePart(part,center.x,center.z,0,0,true);
   }
  }else if(sideCart.visible&&benchFan){
   // The socket bank is already fitted when we bring in the cartridges.
   // Share the two strips beside the frame, clear of the blind connectors.
   if(state.rackFans||currentOp(state)?.demo?.kind==='fan')for(const part of all){
    if(part.kind!=='fan'||part.t!==1||!state.removed.has(part.id))continue;
    const i=Number(part.id.slice(4))-1;
    const center=sideCart.localToWorld(new I([-420,-290,290,420][i%4],0,i<4?95:-95));
    storePart(part,center.x,center.z,0,Math.PI/2);
   }
   for(const lead of all){
    const i=fanLoomIds.indexOf(lead.id);
    if(i<0||lead.t!==1||!state.removed.has(lead.id))continue;
    const x=i<4?456-60*i:-276-60*(i-4);
    const center=sideCart.localToWorld(new I(x,0,0));
    storePart(lead,center.x,center.z);
   }
  }else if(sideCart.visible&&(rackCards||benchGpu)){
   // A single close-up and the eight-card example share physical slots.
   // Changing the lesson selection must never re-centre a parked card.
   for(const card of all){
    if(card.kind!=='gpu'||card.t!==1||!state.removed.has(card.id))continue;
    const slot=Number(card.id.slice(4))-4.5;
    const center=sideCart.localToWorld(new I(slot*123,0,0));
    parkGpu(card,center.x,center.z);
   }
  }
  const short=visible&&(state.table||state.removed.size>1&&bridgeSet.some(id=>state.removed.has(id)));
  for(const update of deskCordEnds)update(short);

  // During a transfer the cable shape and the travelling pivot share one
  // continuous parameter. Ordinary service still uses the exact two poses.
  const lay=h=>{
   const p=all.find(p=>p.id===h.id);
   return p.wireBlend??+(visible&&state.removed.has(h.id)&&p.t===1&&(state.selected!==h.id||state.table));
  };
  for(const id of yLeads){const h=harness[+id.slice(5)-1];h.poseY(lay(h))}
  for(const h of harness)if(h.parkLong)h.parkLong(lay(h));
  for(const h of bpFeeds)h.parkBP(lay(h));
  if(!withRaid)harness[40].poseSlim(lay(harness[40]));
  panelLead.parkPanel(lay(panelLead));
  flexTail();
  // Keep the removed cell with the tray when the user inspects a different
  // part. The socket and the two contacts still belong to the motherboard.
  const cell=all.find(p=>p.id===batteryId);
  if(cell.t===1&&state.removed.has(batteryId)&&!state.solo&&!state.exploded&&!state.transition){
   const node=cell.node;
   node.visible=visible||!!rackBin;
   if(node.visible){
    if(visible){
     node.position.x+=table.position.x-(adjacent?serviceDeskX:0);
     node.position.y+=table.position.y;
     node.position.z+=table.position.z-(adjacent?serviceDeskZ:0);
    }
    (cell.onLift??=node.rotation.clone()).copy(node.rotation);
    moved.push(cell);node.userData.parked=true;
   }
  }
  if(visible)for(const p of all){
   if(p.t<1||!state.removed.has(p.id)||p.kind==='blank'||p.id===batteryId)continue;
   if(p.node.userData.parked&&(p.kind==='drive'&&driveCart.visible||p.kind==='bridge'&&sideCart.visible))continue;
   // Once the tray is upright it is in the operator's hands, in front
   // of its bay. The overview must not lay it back on the bench.
   if(p.kind==='drive'&&p.id===state.selected&&state.benchPass===p.id&&!state.flags[p.id+'/bench'])continue;
   if(p.kind!=='cover'&&p.id===state.selected&&!state.table&&!benchGpu)continue;
   const slot=landing(p.kind,Number(p.id.split('-')[1]));
   if(!slot)continue;
   if(p.kind==='gpu'){parkGpu(p,...slot);continue}
   if(p.kind==='drive')parkCarrier(p,...slot);
   else storePart(p,...slot);
  }
  for(const p of all)if(p.kind==='wire'&&p.id.match(/^wire-(37|38)$/)){
   const lead=harness[Number(p.id.slice(5))-1],device=lead.device,host=parts.get(device);
   const base=all.find(a=>a.id===device);
   if(!base.movingTail)lead.restCooler(visible&&(!state.selected||host.userData.parked)?Ze(base.t,.81,1):0,
    base.t>0&&base.t<.5?p.node.position.y-p.home.y:0);
   if(host.userData.parked){
    p.node.position.copy(host.position).sub(base.home).add(p.home);p.node.userData.parked=true;p.node.visible=true;
   }else p.node.userData.parked=false;
  }
  // While bolted together the bracket and PCB share one footprint.
  for(const id of [frontFrameId,frontBoardId]){
   const node=parts.get(id),attached=id===frontBoardId&&!state.removed.has(id);
   const owner=attached?frontFrameId:id;
   node.userData.parked=visible&&state.removed.has(owner)&&
    state.selected!==frontBoardId&&state.selected!==frontFrameId;
  }
  if(visible)for(const n of [1,2]){
   const key='ocp-1/optic'+n,j=joints.get(key),g=j.g;
   if(j.t<1||!state.flags[key]||g.visible)continue;
   g.visible=true;g.userData.parked=true;
   g.position.set(0,0,0);g.updateWorldMatrix(true,true);
   const b=new ln().setFromObject(g,true),c=b.getCenter(new I());
   g.position.set(opticX(n)-c.x,.28-b.min.y,-690-c.z).add(table.position);
   optics.push(j);
  }
  if(visible||driveCart.visible)for(const part of all)if(part.kind==='drive')parkDisk(part);
  hardware.visible=visible||!!rackBin;loose.visible=visible;
  // Each fastener has its own release travel. Keep either the screw in its
  // bore or its tray copy visible, including the first frame of reinsertion.
  for(const {key,q} of fast){
   const joint=joints.get(key);
   q.visible=hardware.visible&&joint.t>0&&!joint.g.visible;
  }
  for(const {key,q} of covers){q.position.y=.1;q.visible=!state.flags[key]&&joints.get(key).t===0}
  lift(state,choice);
 };
 return {set,table,sideCart,tray,fast,covers,plateCart,driveCart,restore,tick,height,clear:()=>raised.clear(),display};
}
