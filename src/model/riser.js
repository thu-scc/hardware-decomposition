// AS-4125GS-TNRT, WEEE §4 (PDF p.12), MNL-2614 pp.15–16 and
// H13DSG-O-CPU MNL-2560 p.12. AOM-PTG-I2T, photographed Rev.1.03.
// Release the three component-side screws only after the complete module is out.
Nr.splice(Nr.findIndex(v=>v.kind==='ocp'),0,{
 kind:'riser',name:'后置 I/O 转接板',count:1,spec:'AOM-PTG-I2T · JSLOT1 · 双 10GBASE-T',
 description:'这块竖板插在 CPU 主板的 JSLOT1。LAN1、LAN2 是两路万兆以太网口，分别接蓝色、青色双绞线。下排独立的千兆 BMC 管理口用于远程管理，旁边有两个 USB 3.0 口。板上的两组排针通过短线连接机尾的 VGA 和 COM 串口。',
 tip:'先断开两根网线，清空上方空间，再握住插头拔下 COM 排线和 VGA 短线。托住支架两端垂直提板。整板提出后，再卸下固定支架的三颗螺钉。'
},{
 kind:'jumper',name:'机尾 COM / VGA 短线',count:2,spec:'CBL-0010L · CBL-OTHR-1062A-10',
 description:'COM 灰色排线和 VGA 黑色短线各带一只后窗 D-sub 插座。插座背面的模压尾与线身相连，分别通过板端插头接入后置 I/O 转接板。',
 tip:'拆转接板时只需拔下板端插头。如需更换整线，等转接板移开后，托住插座并从机尾卸下两颗六角螺柱。切勿拉扯线身或拆开模压尾。'
});
const jumperIds=['jumper-1','jumper-2'];
const jumperPort=id=>id==='jumper-1'?'COM':'VGA';
for(const id of jumperIds){
 const port=jumperPort(id),grip=id+'/grip';
 const bolt=(i,out)=>{
  const key=id+'/bolt'+i,side=i===1?'左侧':'右侧';
  return act((out?'卸下':'锁紧')+port+' '+side+'六角螺柱',
   '面向机尾，托稳 '+port+' 插座。'+(out?'将六角套筒套住'+side+'螺柱，逆时针旋出，放入零件盘。':
    '对准'+side+'固定孔，用六角套筒将螺柱顺时针旋紧，确认法兰平贴后窗。'),key,{[key]:+out});
 };
 define(id,[bolt(1,true),bolt(2,true),
  act('取出 '+port+' 插座和短线','握住插座外壳，向机箱内侧推离后窗。托起短线和已拔开的板端插头，连同插座一起放到工作台。',grip,{},1)
 ],[
  act('放回 '+port+' 插座和短线','托住整线，从机箱内侧把 D 形插座送入对应开孔。对齐两侧固定孔，整理好板端插头，待转接板装入后再接线。',grip,{},-1),
  bolt(2,false),bolt(1,false)
 ]);
}
// The D-sub rim starts at z=-370.68. Clear the shelf at -350 and,
// for COM, the latch receiver reaching -336.14. After the VGA shell
// leaves its aperture, skirt the leftmost fold of the grey ribbon.
function jumperRelease(id,w,t){
 const video=id==='jumper-2';
 w.z+=(video?23:37)*Ze(t,0,.16);
 if(video)w.x-=3.3*Ze(t,.08,.16);
}
const ptgLan=[[50.45,34.42,-362.41],[35.96,34.42,-362.41]],ptgBanks=[];
function ptgPorts(cage){
 // Recess all five mouths behind the fixed rear shield. They leave with the
 // board. The COM and VGA D-sub shells stay bolted to the chassis.
 const bmc=Xe(cage,0,0,-362.41+.55*(17.06/20.4));
 bmc.scale.z=17.06/20.4;Ua(bmc,31.58,15.58,-1,true);
 const usb=Xe(cage,0,0,-362.41+.58*(13.79/17.16));
 usb.scale.z=13.79/17.16;
 for(const x of [43.76,52.33])ioUSB(usb,x);
 for(const [j,[x,y,z]] of ptgLan.entries()){
  const p=Xe(cage,x,y,z);p.rotation.z=(j?1:-1)*Math.PI/2;
  p.userData.terminal='riser-1/jack'+(j+1);
  for(const d of xe){
   C(p,Qe,d*6.82,0,8.53,.96,11.52,17.06,.15);
   C(p,Qe,0,d*5.61,8.53,12.68,.30,17.06);
   C(p,We,d*4.75,4.32,5.79,3.18,2.26,11.58);
   C(p,d>0?0x7a691b:0x29654e,d*4.73,4.46,.31,2.78,1.58,.48,.12);
   C(p,In,d*6.05,-.5,7.39,.46,8.94,14.78);
  }
  ptgBanks[j]=ptgRJContactBank(p);
  C(p,ps,0,0,15.89,12.67,10.92,2.34);
 }
}
function ptgShortPlug(frame,key,loom,x,y,z){
 // Only the shell, strain relief and last flexible span move. Both panel
 // ends are fixed. Axial retreat clears the header before the board rises.
 let spans;
 return joint(frame,'riser-1/'+key,0,0,0,(g,t)=>{
  const shift=-9.65*t;g.position.x+=shift;
  if(!spans){
   spans=[];
   loom.traverse(m=>{
    if(!m.geometry)return;
    const attr=m.geometry.attributes.position,rest=attr.array.slice(),run=[];
    for(let i=0;i<attr.count;i++){
     const u=rest[3*i],v=rest[3*i+2];
     // Release the jacket from the top edge of the SFP cage.
     if(key==='vga'&&u< -24&&v> -326&&v< -315)
      run.push([i,u,0,rest[3*i+1],.25*Ze(v,-326,-322)*(1-Ze(v,-322,-315))]);
     else if(u>1&&v>-314.8){
      // The VGA elbow takes up the plug's retreat above the AIOM
      // channel. Keep the crimp itself on the header axis.
      const video=key==='vga',rise=video?6*Ze(u,21,32)*(1-Ze(u,32,36.54)):0;
      run.push([i,u,Ze(u,video?14:1,35.8)*Ze(v,-314.8,-310.2),rest[3*i+1],rise]);
     }
    }
    spans.push({attr,run,geo:m.geometry});
   });
  }
  for(const {attr,run,geo} of spans){
   for(const [i,u,d,y,rise] of run)attr.setXY(i,u+shift*d,y+t*rise);
   attr.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();
  }
 },key==='vga'?[x+1.45,y+2.41,z-3.7]:[x+3.41,y+2.99,z+3.7]);
}
let ptgTray;
function riserHardware(frame,parts){
 ptgTray=parts.get("daughter-1");
 const g=makePart(parts,'riser-1');
 const jumpers=jumperIds.map((id,i)=>{
  const node=makePart(parts,id),[x,y]=i?rearIO.vga:rearIO.com;
  Ac(Xe(node,0,0,rearIO.face),!!i);
  target(node,id+'/grip',x,y,rearIO.face-4.9);
  return node;
 });
 ptgAssembly(g);ptgLeads(jumpers,g);
 for(const [j,[x,y,z]] of ptgLan.entries()){
  ptgLanLead(frame,j,ptgBanks[j]);target(g,'riser-1/jack'+(j+1),x,y,z+.01);
 }
 target(g,'riser-1/grip',54.82,41.84,-223.55);
 target(g,'riser-1/edge',56.301,20.32,-148.53);
 target(parts.get('main-1'),'riser-1/seat',55.06,23.71,-159.33);
}
function ptgPose(w,t,f){
 // Pause just over 7 mm above the seated height to expose the key.
 // The exploded layout leaves room for the upper PCIe tray.
 const lift=75*Ze(t,0,.855);
 // Let the upper tray lead the motion in both directions of a preview.
 // During physical removal the tray is already clear of the work area.
 const preview=(ptgPreview.active||f||re.exploded)&&!re.removed.has('riser-1');
 w.y+=preview?Math.min(lift,Math.max(0,ptgTray.position.y)*.93):lift;
}
function ptgVisibility(state,key){
 for(const i of [1,2]){
  const p=joints.get('riser-1/plug'+i);
  p.g.visible=p.pose<.999||looseCordVisible(state)||(!state.exploded&&key==='riser-1/jack'+i);
 }
}
function ptgPreview(t){
 ptgPreview.active=t>0;
 // As in the other cable previews, keep lesson state and preview pose separate.
 for(const name of ['com','vga','tab1','tab2','plug1','plug2']){
  const j=joints.get('riser-1/'+name);
  const q=name.startsWith('tab')?Number(re.exploded)*Ze(t,0,.17)*(1-Ze(t,.78,.98)):Ze(t,.17,1);
  if(j.pose!==Math.max(j.t,q))j.apply(Math.max(j.t,q));
 }
}
function ptgHit(op,item,hit,action,point,parts,ray){
 const key='riser-1/'+op;
 if(op==='bracket')return action===key;
 if(op.startsWith('bolt')){
  if(!re.flags[key]||action===key)return action===key;
  const mark=targets.get(key),g=mark.g;
  if(!ray)return false;
  const r=ray.clone().applyMatrix4(new ae().copy(g.matrixWorld).invert());
  const d=(ptgEdge.x-.8-r.origin.x)/r.direction.x;
  if(!(d>0)||d>g.worldToLocal(point.clone()).distanceTo(r.origin)+.2)return false;
  const hole=r.at(d,new I()).sub(mark.point);
  return Math.hypot(hole.y,hole.z)<1.76;
 }
 if(op==='com'||op==='vga')return action===key||!!re.flags[key]&&action===key+'Socket';
 if(/^(tab|plug)/.test(op))return action===key;
 if(op.startsWith('jack')){
  const j=Number(op.at(-1)),[x,y,z]=ptgLan[j-1];
  if(action==='riser-1/plug'+j||action==='riser-1/tab'+j)return true;
  const q=parts.get('riser-1').worldToLocal(point.clone());
  return item&&Math.abs(q.x-x)<5.83&&Math.abs(q.y-y)<7.35&&q.z>=z-.02&&q.z<z+17.07;
 }
 if(op==='seat'&&hit==='main-1'){
  const q=parts.get('main-1').worldToLocal(point.clone());
  return Math.abs(q.x-ptgEdge.x)<3.65&&Math.abs(q.z+146.9)<32.3&&q.y>=15&&q.y<24;
 }
 if(!item||/^riser-1\/(com|vga)Socket$/.test(action))return false;
 if(op==='edge'){
  const q=parts.get('riser-1').worldToLocal(point.clone());
  return Math.abs(q.z+146.9)<31.7&&q.y<=24.7;
 }
 return op==='seat'||op==='grip';
}
function ptgCamera(key,c,b){
 const op=key.slice(8),focus=(yaw,tilt,w,h,d)=>{
  b.setFromCenterAndSize(c,new I(w,h,d));return {yaw:on(yaw),tilt:on(tilt)};
 };
 if(/^(tab|plug|jack)/.test(op)){
  const line=+op.at(-1),port=targets.get('riser-1/jack'+line);
  c.copy(port.g.localToWorld(port.point.clone()));
  if(op.startsWith('tab')){c.z-=12;return focus(line===1?133:227,29,45,30,42)}
  c.x+=line===1?2:-2;c.y-=18;c.z-=35;
  return focus(line===1?153:207,36,58,65,100);
 }
 if(op==='com'||op==='vga'){
  c.x+=(re.flags[key]?5:-1)+(op==='vga'?1.96:0);c.y+=.8;c.z+=op==='vga'?3.7:-3.7;
  return focus(op==='com'?-52:-54,op==='com'?32:29,46,28,45);
 }
 if(op.startsWith('bolt'))return focus(op==='bolt1'?-81:-89,7,35,28,52);
 if(op==='bracket'){
  const off=!!re.flags[key];c.x+=off?-24:11;c.y+=off?-25:-2;c.z-=off?70:74;
  return focus(-71,32,92,86,253);
 }
 if(op==='grip'){c.y+=12;c.z-=14;return focus(-95,17,67,117,273)}
 if(op==='edge'){c.z-=8;c.y+=8;return focus(-96,9,26,40,105)}
 const down=re.flags[key];c.y+=down?12:43;c.z+=10;
 if(down){c.z-=114;c.y+=8;return focus(-113,34,123,86,287)}
 return focus(-84,23,54,117,132);
}
{
 const id='riser-1',k=id+'/';
 const unplug=i=>[
  act('按下 LAN'+i+' 网线弹片','核对'+(i===1?'蓝色 LAN1':'青色 LAN2')+' 线标。找到机尾上排的万兆电口，向插头内侧压住弹片。下排 IPMI 管理口和 USB 口在本例留空，实机若已连接需先拔除。',k+'tab'+i,{[k+'tab'+i]:1}),
  act('拔出 LAN'+i+' 双绞线','保持弹片压下，握住水晶头护套，沿端口轴线向机尾直拔。等插头完全退出，再松开弹片，把网线移开。',k+'plug'+i,{[k+'plug'+i]:1,[k+'tab'+i]:0})
 ];
 const plug=i=>act('接回 LAN'+i+' 双绞线','将'+(i===1?'蓝色':'青色')+'水晶头对准上排 LAN'+i+'。两只插头的弹片都朝外，平推到弹片回弹，再轻拉护套确认锁止。',k+'jack'+i,{[k+'plug'+i]:0});
 const bolt=(n,out)=>{
  const label=['机尾端','中部','金手指端'][n-1],key=k+'bolt'+n;
  return act((out?'卸下':'装回')+label+'支架螺钉',
    out?'扶住已取出的转接板和支架。用合适的十字起子逆时针旋出'+label+'的螺钉，按孔位收好。':
    '让支架紧贴板背。对准'+label+'的孔位，顺时针装回原螺钉。确认支架贴合，避免压弯电路板。',key,{[key]:+out});
 };
 define('riser-1',[
  ...unplug(1),...unplug(2),
  act('拔下 COM 串口排线','确认机尾外接线缆已移开，上层空间已清空。找到灰色扁排线，握住上方的黑色插头，沿排针方向平直拔出。',k+'com',{[k+'com']:1}),
  act('拔下 VGA 视频短线','在散热片旁找到下方的黑色圆线。捏住插头外壳，沿排针方向退出。机尾的 VGA 和串口插座留在挡板上。',k+'vga',{[k+'vga']:1}),
  act('提起后置 I/O 转接板','复查 IPMI 管理线和 USB 外设均已断开。托住金属支架两端，保持竖板平直，垂直提离主板 JSLOT1。网口和 USB 口随板离开。三颗板侧螺钉留在支架上。',k+'grip',{},1),
  bolt(1,true),bolt(2,true),bolt(3,true),
  act('取下转接板支架','确认三颗螺钉都已收好。一手托住板边，另一手将金属支架从板背移开。避开散热片、排针和金手指。',k+'bracket',{[k+'bracket']:1})
 ],[
  act('核对板型与定位缺口','核对 AOM-PTG-I2T 丝印。观察短、长两段金手指之间的缺口，检查触点是否干净、完好。只拿板边和支架。',k+'edge'),
  act('将支架贴回板背','核对支架长边的朝向。把折边搭在转接板上沿，对齐机尾端、中部和金手指端的三个固定孔。',k+'bracket',{[k+'bracket']:0}),
  bolt(3,false),bolt(2,false),bolt(1,false),
  act('将转接板对准 JSLOT1','让网口和 USB 口朝机尾，短段金手指靠近机尾。把缺口对准 JSLOT1 的定位键，沿竖直方向落到槽口上方。',k+'seat',presentToSlot(id)),
  act('将转接板压入插槽','核对两排后置接口与机尾开孔对齐。双手在支架两端均匀下压，检查金手指两端均已就位，板卡没有倾斜。',k+'seat',pressToStop(id),-1),
  act('接回 VGA 视频短线','先接下方的黑色圆线。核对插头方向，让两排针脚逐一对正，握住插头外壳平直推到底。',k+'vga',{[k+'vga']:0}),
  act('接回 COM 串口排线','将灰色排线的插头对正上方双排针座，平推到底。沿原路径收好折返段，复查两根线都没有压在板边下。',k+'com',{[k+'com']:0}),
  plug(2),plug(1)
 ]);
}
// The field photograph establishes the screw centres, not the hidden
// bracket profile. Its formed return and tapped bosses are illustrative.
function ptgBracket(board){
 const key='riser-1/bracket';
 const support=joint(board,key,0,0,0,(g,t)=>{
  g.position.x+=38*Ze(t,0,.71);g.position.y+=29*Ze(t,.54,1);
 },[50.27,41.84,-146.5]);
 support.name='PTG/support';return support;
}
function ptgBacking(board,support,holes){
 const outline=[[-321.78,15.15],[-320.08,13.45],[-316.39,13.45],[-313.58,16.26],[-313.58,32.61],
  [-228.37,32.61],[-226.16,29.92],[-220.85,29.92],[-218.16,32.61],[-121.25,32.61],
  [-120.13,33.73],[-120.13,40.74],[-316.8,40.74],[-316.8,33.92],[-321.78,29.1]];
 netSheet(support,Ce,58.47,0,0,outline,[],holes.map(([z,y])=>[z,y,1.62]),1.1,'x');
 const rim=[[1.27,0],[2.89,0],[3.05,.1],[3.05,.34],[2.9,.41],[2.59,.41],[2.53,1.1],
            [2.4,1.34],[2.15,1.43],[2.15,.71],[1.74,.71],[1.74,.56],[1.27,.56],[1.27,0]];
 const head=new Zs(),slot=new Gs(),w=.38;
 head.absarc(0,0,2.15,0,2*Math.PI,false);
 const cross=[[-w,-1.68],[w,-1.68],[w,-.59],[.59,-w],[1.68,-w],[1.68,w],[.59,w],[w,.59],
             [w,1.68],[-w,1.68],[-w,.59],[-.59,w],[-1.68,w],[-1.68,-w],[-.59,-w],[-w,-.59]];
 cross.forEach(([x,y],i)=>i?slot.lineTo(x,y):slot.moveTo(x,y));slot.closePath();head.holes.push(slot);
 const crown=new vs(head,{depth:.72,curveSegments:12,bevelEnabled:false});
 const skirt=new $r(rim.map(p=>new it(...p)),24);
 for(const [i,[z,y]] of holes.entries()){
  const key='riser-1/bolt'+(i+1),face=ptgEdge.x-.8;
  const hex=Array.from({length:6},(_,n)=>[2.78*Math.cos(n*Math.PI/3),2.78*Math.sin(n*Math.PI/3)]);
  netSheet(support,Ce,59.88,y,z,hex,[],[[0,0,1.35]],1.72,'x');
  const pivot=joint(board,key,face,y,z,(node,t)=>{
   const turn=Math.min(1,t/.66);
   node.rotation.x=-.6-turn*5*Math.PI;
   node.position.x-=2.13*turn+12.6*Ze(t,.66,1);
   node.visible=t<.999;
  });
  target(board,key,face-.68,y,z);
  const body=Xe(pivot);body.rotation.z=Math.PI/2;
  sl(body,skirt,Ce,0,0,0);
  sl(body,crown,Ln,0,.71,0).rotation.x=-Math.PI/2;
  yt(body,Pe,0,.635,0,1.74,.15,'y',20);
  yt(body,Ce,0,-1.91,0,1.27,4.94,'y',20);
 }
}
// The two RJ45 contact banks pivot independently about their folded roots.
// Coordinates on the loaded leaf measure depth and rise from the bend.
const ptgRJCrown=[[0,0],[3.72,.39],[5.63,.582],[6.03,.612],[6.3,.62],[6.5,.62],[6.75,.61],[7.3,.57],[11.9,.2]];
const ptgRJPin=k=>(k-3.5)*1.02;
function ptgRJContactBank(p){
 const bank=Xe(p,0,-4.72,1.8);bank.userData.joint=true;
 // Return run under the eight open slots. Guide ribs lie between pins.
 C(p,In,0,-5.37,7.25,12.35,.10,14.90);
 C(p,In,0,-4.9325,.39,12.35,.775,1.22);
 for(const d of xe){
  C(p,In,d*4.945,-4.9325,7.85,1.9,.775,13.7);
  // Stop the transparent side walls at full stroke, clear of the blades.
  C(p,In,d*5.0475,0,13.14,1.575,4.84,3.16);
  // Shoulders retain the two broad latch ears but clear the narrow neck.
  C(p,In,d*2.3875,4.765,.6025,1.135,1.31,1.685);
 }
 const back=ptgRJCrown.slice().reverse().map(([z,y])=>[z,y-.25]);
 const fold=[[1.8,-4.72],[1.6,-4.76],[1.46,-4.87],[1.42,-5.01],[1.46,-5.17],
  [1.61,-5.28],[1.8,-5.32],[14.72,-5.32],[14.72,-5.105],[1.8,-5.105],
  [1.71,-5.075],[1.68,-5.02],[1.72,-4.985],[1.8,-4.97]];
 for(let k=0;k<8;k++){
  const u=ptgRJPin(k);
  if(k)C(p,In,u-.51,-4.9325,7.85,.31,.775,13.7);
  netSheet(p,Ns,u,0,0,fold,[],[],.43,'x');
  netSheet(bank,Ns,u,0,0,[...ptgRJCrown,...back],[],[],.43,'x');
 }
 return bank;
}
function ptgRJDeflection(travel){
 // The blade's 45-degree nose is steeper than the leaf. Its lower corner
 // first rides the rising flank, then wipes the horizontal crown.
 const z=11.05-travel-1.8,h=.62;
 if(z>=6.3)return 0;
 if(z<=0)return .132;
 const r=Math.hypot(z,h);
 for(let i=1;i<ptgRJCrown.length;i++){
  const [b,v]=ptgRJCrown[i];
  if(Math.hypot(b,v)<r)continue;
  const [a,u]=ptgRJCrown[i-1],m=(v-u)/(b-a);
  return Math.min(.132,Math.atan2(h,z)-Math.atan(m)-Math.asin((u-m*a)/(r*Math.hypot(1,m))));
 }
 return 0;
}
// The inclined ears ride the lip on insertion. For a given tip angle,
// transform the front lower edge of the catch back into the ear profile.
function ptgRJLatch(travel){
 // The ear rests against the lip until its rear face clears the stop.
 const sliding=Math.asin(1.06/Math.hypot(7.57,.53))-Math.atan2(.53,7.57);
 if(travel<.095)return Ze(travel,.01,.095)*(.188-sliding)/.13;
 const z=travel-.24-9.06,y=4.11-3.05,m=(.33-.53)/6.17;
 const angle=Math.atan2(y,-z)-Math.asin((.53+7.57*m)/(Math.hypot(z,y)*Math.hypot(1,m)))+Math.atan(m);
 return Math.max(0,(.188-Math.max(sliding,angle))/.13);
}
function ptgLanLead(frame,j,bank){
 const [x,y,z]=ptgLan[j],id='riser-1/',line=j+1,side=j?-1:1;
 let held=0;
 const p=joint(frame,id+'plug'+line,x,y,z,(g,t)=>{
  const dz=-26.5*Ze(t,0,.51),drift=Ze(t,.51,1);
  g.position.z+=dz;
  restCord(g,drift,j?30:56,-5.68,-413);
  const leaving=joints.get(id+'plug'+line).target===1;
  bank.rotation.x=-ptgRJDeflection(-dz);
  held=leaving?1-Ze(-dz,12,17.5):ptgRJLatch(-dz);
  if(t===0)held=0;
  joints.get(id+'tab'+line)?.apply();
  let ox=0,oy=0,oz=0;
  for(let k=1;k<=94;k++){
   const [u,v,w,len,weight]=segments[k-1],z=w-dz*weight,scale=len/Math.hypot(u,v,z);
   ox+=u*(scale-1);oy+=v*(scale-1);oz+=z*scale-w;
   for(let l=k*19;l<(k+1)*19;l++){
    const q=3*l;attr.setXYZ(l,rest[q]+ox-side*1.02*drift*Ze(k,16,32),rest[q+1]+oy,rest[q+2]+oz);
   }
  }
  attr.needsUpdate=true;lead.computeBoundingSphere();lead.computeBoundingBox();
 },[0,2.94,-16.52]);
 joints.get(id+'plug'+line).duration=.86;
 p.rotation.z=-side*Math.PI/2;
 const boot=kt(j?0x188b90:0x246eb6,.045,.49),jacket=kt(j?0x1c8d93:0x266db1,.035,.43);
 const rim=kt(0xbdd6dc,.065,.24),edge=kt(0xe0eef0,.065,.24);
 const clear=new Ri({color:0xcde9f4,metalness:.035,roughness:.17,transparent:true,opacity:.285,depthWrite:false});
 // Polycarbonate body, crimp bridge and the contact comb on the underside.
 C(p,clear,0,-.13,-1.43,11.52,5.69,13.06,.36).userData.clearGrip=true;
 C(p,clear,0,-3.49,-3.39,11.51,1.79,8.95,.28).userData.clearGrip=true;
 // An open underside exposes each blade. The clear roof sits above the
 // conductor row and the two thick side walls flank the comb.
 netSheet(p,clear,0,0,8.33,[[-5.76,-2.975],[-5.76,2.42],[-5.465,2.715],[5.465,2.715],
  [5.76,2.42],[5.76,-2.975],[4.28,-2.975],[4.28,-.62],[-4.28,-.62],[-4.28,-2.975]],[],[],6.46).userData.clearGrip=true;
 C(p,boot,0,-.69,-5.77,6.29,5.08,6.95,1.05);
 C(p,rim,0,-3.93,-4.33,8.93,.92,1.54,.16);
 for(const d of xe){
  C(p,rim,d*5.43,-2.69,1.94,.54,.38,18.73,.14);
  C(p,rim,d*5.43,-.13,10.98,.54,5.34,.58,.16);
  C(p,edge,d*5.16,2.58,1.95,.61,.31,18.47,.1);
  C(p,rim,d*4.98,-3.45,8.26,1.4,1.78,6.38,.17);
 }
 const insulation=[0xf4e8d4,0xf98227,0xe5ebdb,0x2169af,0xe4edf1,0x23844c,0xefe7d9,0x805035];
 const gold=kt(0xe0b451,.68,.25);
 const knife=[[6.56,-1.71],[6.56,-3.89],[6.77,-4.10],[11.05,-4.10],[11.36,-3.79],
  [11.36,-1.71],[10.28,-1.71],[10,-1.16],[9.72,-1.71],[8.24,-1.71],[7.96,-1.16],[7.68,-1.71]];
 for(let k=0;k<8;k++){
  const u=ptgRJPin(k),dy=k%2?.36:-.36;
  const path=[[.61*u,-.67+dy,-3.36],[.75*u,-.53+dy,-1.3],[u,-.74,2.43],[u,-1.19,5.29],[u,-1.19,10.87]];
  tube(p,path,insulation[k],.44,13);
  if(k%2===0)tube(p,path.map(([a,b,c])=>[a,b+.389,c]),insulation[k===2?5:k===4?3:k+1],.083,12);
  netSheet(p,gold,u,0,0,knife,[],[],.51,'x');
  C(p,rim,u,-.87,11.21,.86,1.19,.41,.13);
  if(k<7)C(p,rim,u+.51,-3.035,8.33,.27,2.70,6.46,.08);
 }
 // A raised shoulder on the clear spring engages the central recess above the jack.
 const hood=Xe(p,0,3.28,0);hood.userData.joint=true;hood.userData.control=id+'tab'+line;
 const tab=joint(p,id+'tab'+line,0,3.05,9.06,(g,t)=>{
  const angle=.188-.13*Math.max(held,t);g.rotation.x=angle;
  // The flat inside of the guard rests on the tangent of the rounded pad.
  hood.scale.y=(17.365*Math.sin(angle)+.395*Math.cos(angle)-.23)/3.50;
 },[0,1.1,-16.85]);
 C(p,rim,0,2.82,9.56,5.22,1.27,2.27,.31);
 C(tab,rim,0,0,-8.57,3.37,.68,17.84,.24);
 for(const d of xe)netSheet(tab,edge,d*2.21,0,0,
  [[-7.57,-.29],[-7.57,.53],[-1.4,.33],[-1.4,-.29]],[],[],1.05,'x');
 C(tab,edge,0,.035,-16.68,3.89,.72,1.79,.21);
 // Moulded snag guard, with an open front over the moving spring.
 const arch=[[-6.3,3.50],[-6.3,4.24],[-7.55,4.29],[-8.53,4.25],[-9.4,4.06],[-10.17,3.59],[-10.7,3.05],[-11.5,1.72],[-12.18,.44],[-12.25,-.16],[-10.13,-.16],[-9.94,1.28],[-9.66,2.28],[-9.28,3.08],[-8.76,3.50]];
 netSheet(hood,boot,0,0,0,arch,[],[],6.58,'x');
 for(const d of xe){
  netSheet(hood,boot,d*2.94,0,0,[[-6.3,3.72],[-8.5,3.98],[-10.4,2.95],[-11.9,-.06],[-7.95,-.06],[-6.3,1.13]],[],[],.69,'x');
 }
 for(let k=0;k<3;k++)C(hood,boot,0,4.26-k*.056,-6.96-k*.84,5.59,.29,.38,.13);
 C(p,boot,0,-.7,-13.08,11.92,8.02,10.6,.64);
 Nn(p,'LAN'+line,'#fff',0,3.345,-15.18,7.64,3.58,'top').rotation.z=Math.PI;
 // Four relieved collars and alternating webs over a continuous inner sleeve.
 yt(p,boot,0,-.7,-23.05,3.14,10.4,'z',24);
 for(let k=0;k<4;k++){
  const w=11.84-.72*k,h=8.02-.29*k,q=-19.96-2.38*k;
  C(p,boot,0,-.7,q,w,h,1.54,.44);
  C(p,boot,0,-.7,q+1.2,k%2?2.03:w-.38,k%2?h-.22:1.61,1.42,.23);
 }
 // Follow the central I/O corridor until both PSU handles have cleared
 // their travel, including the exploded view. Keep the far ends inside the rear rack posts.
 const r=39+14*j,s=306+30*j;
 const points=[[0,-.7,-27.4],[0,-.7,-33],[0,-1.2,-51],[0,-3.9,-89],
  [0,-7.57,-140],[0,-9.52,-194],[0,-9.9,22-s],[0,-9.97,6-s],[0,-9.97,-s]];
 for(let k=1;k<=10;k++){
  const a=k*Math.PI/20;
  points.push([r*(1-Math.cos(a)),-9.97,-s-r*Math.sin(a)]);
 }
 for(const [u,d] of [[8,.06],[26,.77],[54,2.32],[91,5.8],[138,12.6]])
  points.push([r+u,-9.97,-s-r-d]);
 // Both tails leave the PSU corridor at the far end. Sideways-facing
 // latches rotate in opposite directions, while both cables turn to +X.
 const curve=new Qa(points.map(([a,b,z])=>new I(side*(-b-.7)*.42,-.7+side*a,z)));
 const lead=new Zr(curve,94,2.79,18,false),attr=lead.attributes.position,rest=attr.array.slice();
 const segments=[];
 for(let i=1;i<=94;i++){
  const a=curve.getPointAt((i-1)/94),b=curve.getPointAt(i/94);
  segments.push([b.x-a.x,b.y-a.y,b.z-a.z,a.distanceTo(b),Ze(side*b.y,9,151)-Ze(side*a.y,9,151)]);
 }
 p.userData.stopAt=172;
 externalLead(p,lead,jacket,.7);
}

