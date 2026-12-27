// AS-4125GS-TNRT WEEE §8, figures on PDF pp.15–16 and 19.
// Fastener order follows the four screwdriver symbols on the AOM.
// The six remaining fasteners retain the bracket throughout this operation.
// MNL-2614, Fig 3-4. One datum for the clearance bore, latch barrel and
// underlying bracket. The same list drives PCB holes and metal seats.
const daughterBore=[.59,-342.99,6.01];
const daughterMounts=[
 [-189.24,-354.81],[-80.74,-354.81,-45],[80.74,-354.81,-45],[194.80,-354.81],
 [-177.04,-205.67,-135],[185.44,-205.67,-45],[-55.10,-176.47],[66.83,-176.47],
 [-198.4,-162],[198.4,-162]
];
const batteryId='battery-1',batteryKey=batteryId+'/',cellTray=[185.5,4.30,754.5];
const daughterKey='daughter-1/',bt1Datum=[37.1,mainY,-225];
function daughterBolt(fixing,n,x,y,z){
 const key=daughterKey+'bolt'+n;
 const bolt=joint(fixing,key,x,y,z,(g,t)=>{
  g.rotation.y=x*.19+6*Math.PI*Math.min(t/.72,1);
  g.position.y+=6*t+13*Ze(t,.52,1);
  g.visible=t<1;
 });
 joints.get(key).duration=.66;
 // Project onto the original bore both with and without the screw.
 target(fixing,key,x,y+.58,z);
 return bolt;
}
// Six support bosses stay with the bracket. The four chassis bosses
// and the tongue below the release pin stay behind on the PSU deck.
function daughterSeat(g,x,z){
 g=Xe(g);g.name='AOM mount';
 const hex=Array.from({length:6},(_,i)=>[3.6*Math.cos(i*Math.PI/3),3.6*Math.sin(i*Math.PI/3)]);
 netSheet(g,Ce,x,46.5,z,hex,[],[[0,0,1.54]],3,'y');
}
function daughterCatch(roof){
 roof=Xe(roof);roof.name='AOM catch';
 const [x,z]=daughterBore;
 // Form the receiver on the fixed shelf. Its bottom edge is the ledge
 // caught by the two feet. The plate directly meets the shelf at z=-350.
 netSheet(roof,Be,x,44.5,z,[[-8.25,-7.01],[8.25,-7.01],[8.25,4.15],[5.55,6.85],[-5.55,6.85],[-8.25,4.15]],[],[[0,0,2.36]],1,'y');
 for(const [r,h,d,m] of [[4.05,45,1.48,Ce],[3.82,46.48,.30,Ln]]){
  const tab=new Zs(),bore=new Gs();
  tab.absarc(0,0,r,0,Math.PI*2,false);bore.absarc(0,0,2.36,0,Math.PI*2,true);tab.holes.push(bore);
  sl(roof,new vs(tab,{depth:d,bevelEnabled:false,curveSegments:16}),m,x,h,z).rotation.x=-Math.PI/2;
 }
}
function daughterLatch(g,y){
 // WEEE §8 shows the long black lever lying diagonally on the board
 // (p.15) and the exposed pale collar with the lever upright (p.16).
 // The concealed cam and split retainer illustrate how the catch releases.
 const foot=Xe(g,daughterBore[0],y,daughterBore[1]),key=daughterKey+'lock';
 foot.rotation.y=.50;foot.name='AOM latch';
 const pivotY=4.97,offset=1.20,camR=1.90,padY=pivotY-offset-camR;
 const grip=kt(0x191b1e,.1,.44),edge=kt(0x303338,.14,.46),steel=kt(0xbec0ba,.65,.35);
 for(const [radius,base,height,finish] of [[5.69,-3.22,3.22,In],[6.31,0,.57,In],[5.54,.57,.62,Ln],[4.59,1.19,.45,In]]){
  const sleeve=new Zs(),throat=new Gs();
  sleeve.absarc(0,0,radius,0,Math.PI*2,false);throat.absarc(0,0,2.28,0,Math.PI*2,true);
  sleeve.holes.push(throat);
  sl(foot,new vs(sleeve,{depth:height,bevelEnabled:false,curveSegments:20}),finish,0,base,0).rotation.x=-Math.PI/2;
 }
 const pin=Xe(foot),arms=[];
 pin.name='AOM pin';pin.userData.joint=true;
 // An eccentric between the two cheeks bears against the follower.
 // When lifted, its taper withdraws and the feet can pass the shelf.
 C(pin,steel,0,padY-.23,0,3.48,.46,2.06,.09);
 yt(pin,steel,0,(padY-.46-3.95)/2,0,1.058,padY-.46+3.95,'y',24);
 sl(pin,new ja(1.058,.16,1.65,24),steel,0,-4.775,0);
 for(const sign of xe){
  const cheek=[[-2.77,-3.76],[-2.77,.12]];
  for(let j=1;j<=16;j++)cheek.push([-2.77*Math.cos(Math.PI*j/16),.12+2.77*Math.sin(Math.PI*j/16)]);
  cheek.push([2.77,-3.76]);
  netSheet(foot,grip,0,pivotY,4.04*sign,cheek,[],[[0,0,1.06]],1.52);
  yt(foot,steel,0,pivotY,3.23*sign,.97,3.86,'z',24);
  yt(foot,Ce,0,pivotY,5.22*sign,1.34,.22,'z',24);
  yt(foot,edge,0,pivotY,5.34*sign,.55,.05,'z',18);
  const arm=Xe(foot,1.52*sign,-2.72,0);
  arm.name='AOM retaining foot';arm.userData.joint=true;
  const path=[[-.36,.33],[.35,.33],[.35,-3.34],[1.38,-3.34],[1.38,-3.71],[.36,-4.69],[-.36,-4.69]];
  netSheet(arm,steel,0,0,0,path.map(([x,h])=>[x*sign,h]),[],[[0,0,.25]],1.42);
  yt(foot,Ce,1.52*sign,-2.72,0,.235,4.32,'z',18);
  arms.push([arm,sign]);
 }
 const handle=joint(foot,key,0,pivotY,0,(v,t)=>{
  const angle=v.rotation.z=Math.PI*.5*t,release=1-Math.cos(angle);
  pin.position.y=offset*release;
  for(const [arm,sign] of arms)arm.rotation.z=-sign*.238*release;
 },[15.85,1.80,0]);
 joints.get(key).duration=.94;
 handle.name='AOM release lever';
 yt(handle,edge,0,-offset,0,camR,2.54,'z',48);
 const drum=new Zs(),bore=new Gs();
 drum.absarc(0,0,3.07,0,Math.PI*2,false);bore.absarc(0,0,1.05,0,Math.PI*2,true);drum.holes.push(bore);
 const barrel=new vs(drum,{depth:2.02,bevelEnabled:false,curveSegments:18});
 for(const sign of xe)sl(handle,barrel,grip,0,0,2.23*sign-1.01);
 // The neck flares into the paddle. A lip underneath gives a fingertip
 // purchase at the free end, away from the captive axle and the PCB.
 C(handle,grip,6.8,0,0,10.03,3.10,6.27,.49);
 C(handle,grip,13.73,0,0,11.81,3.35,8.08,.52);
 C(handle,edge,13.65,1.66,0,10.64,.23,6.79,.10);
 C(handle,grip,18.54,-1.70,0,1.96,1.18,7.73,.40);
 for(let n=0;n<4;n++)C(handle,grip,16.48+n*.60,1.84,0,.34,.25,5.95,.095);
 Nn(handle,'PULL','#a1a2a0',12.17,1.788,0,6.43,2.65,'top');
 joint(g,daughterKey+'prelift',0,0,0,()=>{});
 joints.get(daughterKey+'prelift').duration=1.12;
 joints.get(daughterKey+'prelift').apply();
 // The central front edge remains visible between the two banks
 // of GPU power leads. On return, aim at the lifted board itself.
 target(g,daughterKey+'prelift',40,y,-164);
 target(g,daughterKey+'seat',157,y,-164);
 target(g,daughterKey+'lift',157,y,-164);
}
// H13DSG-O-CPU photo (MNL-2560 fig.1-1) places the metal release on
// the -X side. Local Y=0 is the top of the PCB. All dimensions in mm.
function fitBT1(main,coin){
 const socket=Xe(main,...bt1Datum);
 socket.userData.joint=true;
 socket.name='BT1';
 const resin=kt(0x212224,.13,.55),rim=kt(0x33363a,.10,.5),nickel=kt(0xc8c6ba,.57,.33);
 const key=op=>batteryKey+op;
 yt(socket,resin,0,.43,0,11.65,.86,'y',72);
 yt(socket,rim,0,.93,0,9.94,.14,'y',64);
 // Keep both ends open for the contact spring and the fixed overhang.
 function arc(a,b){
  const shape=new Zs();
  shape.absarc(0,0,11.68,a,b,false);shape.absarc(0,0,10.24,b,a,true);shape.closePath();
  const m=new vs(shape,{depth:3.12,curveSegments:36,bevelEnabled:true,bevelSize:.075,bevelThickness:.075,bevelSegments:2});
  sl(socket,m,resin,0,.93,0).rotation.x=-Math.PI/2;
 }
 for(const d of [0,Math.PI])arc(d+.34,d+Math.PI-.34);
 const leaves=joint(socket,key('spring'),5.8,1.11,0,(g,t)=>g.rotation.z=-.267*t);
 for(const x of [-4.1,4.1])for(const z of [-5.56,5.56])yt(socket,resin,x,1.045,z,1.28,.09,'y',22);
 // The fixed lip on +X catches one rim before the opposite edge is pressed.
 netSheet(socket,resin,0,0,0,[[10.25,.81],[11.84,.81],[11.84,5.29],[11.42,5.71],[9.42,5.71],[8.98,5.32],[8.98,5.21],[10.25,4.82]],[],[],6.63);
 for(const d of xe){
  C(socket,resin,-11.04,2.36,d*3.59,2.35,3.47,1.03,.12);
  C(socket,Ce,-11.69,.17,d*2.46,3.57,.30,.89,.07);
  // Bowed contact fingers beneath the negative terminal.
  netSheet(leaves,nickel,-5.8,-1.11,d*1.41,[[5.8,1.01],[3,1.01],[-2.3,1.3],[-3.43,1.27],[-4.24,1.04],[-4.35,1.17],[-3.52,1.46],[-2.31,1.5],[3,1.21],[5.8,1.21]],[],[],1.42);
 }
 C(socket,nickel,6.03,1.11,0,1.14,.20,5.88,.05);
 C(socket,Ce,-11.21,.88,0,3.63,.26,5.86,.1);
 for(const d of xe)C(socket,Pe,d*7.27,1.21,0,1.72,.44,4.7,.11);
 const clip=joint(socket,key('clip'),-11.62,1.01,0,(g,t)=>{
  g.rotation.z=.49*t;
  // Keep the outside heel on the stationary solder foot while flexing.
  g.position.x+=.26*(Math.cos(g.rotation.z)-1);
  g.position.y+=.26*Math.sin(g.rotation.z);
 },[.13,4.46,0]);
 for(const side of xe)netSheet(clip,nickel,0,0,side*1.74,[[-.26,0],[.08,0],[.73,2.64],[1.03,3.25],[2.47,3.91],[2.5,4.14],[1.42,4.62],[-.15,4.62],[-.15,4.29],[1.34,4.29],[1.77,4.08],[.76,3.58],[.39,2.77]],[],[],1.22);
 C(clip,nickel,.09,1.07,0,.33,2.05,2.29,.04).rotation.z=-.24;
 C(clip,nickel,1.75,3.71,0,1.52,.25,2.29,.04).rotation.z=.43;
 C(clip,nickel,.13,4.46,0,.56,.32,2.29,.045);
 for(const d of xe)C(clip,Ce,.43,4.65,d*1.98,.92,.1,.26,.04);
 Nn(socket,'BT1','#edf7e5',9.61,.09,9.87,6.74,2.99,'top','#096142');
 Nn(socket,'+','#edf7e5',13.04,.09,6.5,2.84,2.84,'top','#096142');
 const shell=kt(0xcdd1ce,.67,.30);
 // Rolled rim, insulating gasket, negative button and printed positive cap.
 const profile=[[0,-1.60],[8.04,-1.60],[8.24,-1.48],[8.5,-1.22],[8.53,-1.10],[9.52,-1.10],[9.78,-.94],[9.96,-.63],[10,-.32],[10,1.11],[9.92,1.34],[9.76,1.50],[9.38,1.6],[0,1.6]];
 const metal=new $r(profile.map(p=>new it(...p)),72);
 // Discard the zero-area triangles at the two lathe poles.
 const stride=(profile.length-1)*6;
 metal.setIndex(Array.from(metal.index.array).filter((_,j)=>j%stride>=3&&j%stride<stride-3));
 const artwork=Ks(20,20,24,c=>{
  const gloss=c.createLinearGradient(0,2,20,16);
  for(const [p,v] of [[0,'#9ba2a8'],[.32,'#d4d6d1'],[.54,'#b4bcbe'],[.84,'#d6d8d2'],[1,'#abb2b5']])gloss.addColorStop(p,v);
  c.fillStyle=gloss;c.fillRect(0,0,20,20);
  c.textAlign='center';c.fillStyle='#41494b';c.strokeStyle='#868f93';c.lineWidth=.11;
  c.beginPath();c.arc(10,10,8.92,0,Math.PI*2);c.stroke();
  c.font='600 1.24px Arial,sans-serif';c.fillText('LITHIUM CELL',10,5.04,11.6);
  c.font='600 2.35px Arial,sans-serif';c.fillText('CR2032',10,8.02,12.6);
  c.font='bold 1.95px Arial,sans-serif';c.fillText('3V',10,10.69);
  c.fillRect(7.75,13.64,4.5,.48);c.fillRect(9.76,11.63,.48,4.5);
 });
 artwork.metalness=.57;artwork.roughness=.32;
 const negative=Ks(20,20,24,c=>{
  c.fillStyle='#8f9395';c.fillRect(0,0,20,20);
  c.strokeStyle='#d8dbd9';c.lineWidth=.12;c.beginPath();c.arc(10,10,8.84,0,2*Math.PI);c.stroke();
  c.translate(10,10);c.rotate(.25);
  for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++){
   const x=i*.56,y=j*.56;if(x*x+y*y>65)continue;
   c.fillStyle='#505659';c.beginPath();c.arc(x,y,.206,0,2*Math.PI);c.fill();
   c.fillStyle='#dfe1dd';c.beginPath();c.arc(x-.063,y-.056,.148,0,2*Math.PI);c.fill();
  }
 });
 negative.metalness=.61;negative.roughness=.33;
 const pos=[0,0,0],uv=[.5,.5],ix=[];
 for(let j=0;j<72;j++){
  const a=-j*Math.PI/36,x=9.32*Math.cos(a),z=9.32*Math.sin(a);
  pos.push(x,0,z);uv.push(.5+x/20,.5-z/20);ix.push(0,j+1,1+(j+1)%72);
 }
 const cap=new Ye();
 cap.setAttribute('position',new Fe(new Float32Array(pos),3));cap.setAttribute('uv',new Fe(new Float32Array(uv),2));
 cap.setIndex(ix);cap.computeVertexNormals();
 function cell(g){
  sl(g,metal,shell,0,0,0);sl(g,cap,artwork,0,1.605,0);
  const bottom=sl(g,cap,negative,0,-1.604,0);
  bottom.rotation.x=Math.PI;bottom.scale.setScalar(.846);
  yt(g,Ae,0,-1.156,0,9.27,.11,'y',60);
 }
 cell(coin);coin.position.y+=3.10;
 for(const op of ['take','pick','insert','press','check'])
  target(coin,key(op),op==='press'?-6.22:op==='pick'?4.6:0,1.605,op==='check'?3.83:op==='pick'?2.55:0);
 joint(socket,key('tilt'),0,0,0,()=>{});
 joints.get(key('clip')).duration=.59;
 joints.get(key('tilt')).duration=.59;
 target(main,daughterKey+'align',190,52.38,postZ);
}
// The holder belongs to the motherboard. Only the cell travels to the tray.
// The used cell stays on the left during the replacement lesson.
function batteryPose(node,t,state,preview){
 const clip=joints.get(batteryKey+'clip'),tilt=joints.get(batteryKey+'tilt'),spring=joints.get(batteryKey+'spring');
 const w=node.position;
 node.rotation.z=0;
 if(state.solo)return;
 if(preview&&state.exploded){w.y+=238*t;w.x+=74*t;return}

 const opening=.64*Ze(clip.t,0,.26)*(1-Ze(clip.t,.62,1))*(1-Ze(t,0,.12));
 const pop=Ze(clip.t,.27,.61);
 const lifted=Ze(t,0,.14),level=1-Ze(t,.51,.69);
 const angle=Math.max(.207*pop*(1-lifted)+.337*lifted,.337*(tilt.target?Ze(tilt.t,0,.42):Ze(tilt.t,0,1)))*level;
 const flex=t<.15?.5*Math.min(angle/.045,1)*(1-Ze(angle,.177,.205)):0;
 // apply() smooths its input. Invert that easing to follow the actual rim.
 const follow=s=>.5-Math.sin(Math.asin(1-2*s)/3);
 clip.apply(follow(Math.max(opening,flex)));
 spring.apply(follow(Math.min(1,angle/.203+Ze(t,.34,.51))));
 // Pivot under the +X retaining lip, clear it before lifting away.
 w.x+=10-10*Math.cos(angle)-1.6*Math.sin(angle)-3.4*Ze(t,.15,.26)-14*Ze(t,.32,.5);
 w.y+=1.60+10*Math.sin(angle)-1.6*Math.cos(angle)+10*Ze(t,.27,.50);
 w.z-=4.46*Ze(t,.35,.5);node.rotation.z=-angle;
 if(t>.5){
  const swap=state.step!==null&&state.lesson==='battery';
  const x=cellTray[0]+(swap?(state.phase==='back'?12.5:-12.5):0);
  const cross=Ze(t,.63,.90);
  // On the way out of rack mode the chassis is still sliding, but the
  // organizer has already returned to the stationary work surface.
  const adjacent=rackWorkbench(state);
  const deskZ=cellTray[2]+(adjacent?serviceDeskZ-node.parent.position.z:state.rack?0:-node.parent.position.z);
  w.x=fs(w.x,x+(adjacent?serviceDeskX:0),cross);w.z=fs(w.z,deskZ,cross);
  w.y=fs(fs(w.y,235,Ze(t,.5,.63)),cellTray[1],Ze(t,.90,1));
 }
}
function batteryCamera(k,center,box){
 const op=k.slice(batteryKey.length),moving=op==='take'||op==='insert';
 if(op==='pick')center.copy(targets.get(k).g.localToWorld(new I(re.phase==='back'&&re.step!==null?-12.5:0,1.6,0)));
 else center.copy(targets.get(batteryKey+'clip').g.parent.localToWorld(new I(moving?-9:0,moving?8.7:3.56,0)));
 const size=op==='pick'?[59,22,42]:moving?[55,25,36]:[37,15,31];
 box.setFromCenterAndSize(center,new I(...size));
 return {yaw:on(op==='pick'?0:-16),tilt:on(op==='press'?42:op==='clip'?54:op==='pick'?69:63)};
}
function batteryOps(){
 const k=batteryKey;
 define(batteryId,[
  act('拨开 BT1 金属弹片','扶住 CR2032，轻轻向外拨开左侧金属弹片，等电池边缘弹起。不要撬动塑料座。',k+'clip',{[k+'clip']:1}),
  act('取出 CR2032','捏住弹起的边缘，向左退出右侧固定唇，再提起电池，单独放到 BT1 格。',k+'take',{[k+'clip']:0},1)
 ],[
  act('从 BT1 格取回电池','捏住电池边缘，核对型号为 CR2032、额定电压为 3 V，标有「+」的一面朝上。',k+'pick',{[k+'seat']:1}),
  act('正极朝上，斜插右缘','保持「+」朝上，先将电池右缘斜插到黑色固定唇下，左缘保持抬起。',k+'insert',{[k+'seat']:0,[k+'tilt']:1},-1),
  act('按下弹片侧边缘','保持右缘在固定唇下，轻压另一侧至电池平放，让金属弹片回扣。',k+'press',{[k+'tilt']:0}),
  act('复核极性和弹片','确认「+」朝上，电池平整，左右边缘分别由弹片和固定唇扣牢。',k+'check')
 ]);
}
batteryOps();
function daughterOps(){
 const id='daughter-1',k=op=>daughterKey+op;
 const underside=withRaid?'20、09、10':'09';
 const fastener=(n,open)=>{
  const where=['机尾左侧','机尾右侧','板中左侧','板中右侧'][n-1];
  return act((open?'卸下':'装回')+where+'螺钉',open?
   '面向机尾，沿白色起子丝印找到对应螺钉。用匹配的十字起子旋出并按孔位收好。保留固定支架的另六颗螺钉。':
   '确认子板与支架平贴，按原孔位顺时针旋入。螺钉应能轻松起牙，遇阻请重新对孔。',k('bolt'+n),{[k('bolt'+n)]:+open});
 };
 const out=[
  ...[1,2,3,4].map(i=>fastener(i,true)),
  act('扳起机尾中央锁柄','确认板面插头均已脱开。将留在机内的排线向机头翻起，避开子板前缘。扶稳子板，勾住机尾中央黑色锁柄的活动端，绕转轴向上扳开，确认锁钩已脱离固定座。',k('lock'),{[k('lock')]:1}),
  act('保持水平，垂直提起整块子板','双手托住两侧板边，前后同时向上提，让套筒沿前缘四根定位销垂直退出。保持子板水平悬空，请同伴理顺底面的 '+underside+' 号线。遇阻即停，不可掀起一边或拉扯线身。',k('prelift'),{[k('prelift')]:1}),
  act('移走扩展子板','确认底面的 '+underside+' 号线均已脱离子板。请同伴把留在机内的插头理到电池两侧。握住两侧板边，连同支架一起向上提离机箱，平放到防静电垫上。',k('lift'),{},1)
 ];
 const back=[
  act('核对四根直柱','对照两侧 GND 和 12V 丝印，检查主板四根直柱和子板套筒。确认没有偏斜、变形或异物。',k('align')),
  act('水平托稳子板，露出底面','双手托住两侧板边，将整块子板水平悬在安装位正上方。请同伴'+(withRaid?'先将 10、09 号线接回 S6，再将 20 号线接回 S8 A':'将 09 号线接回 S6 A')+'，确认锁紧后再落板。',k('seat'),{},-1),
  act('沿四根直柱垂直落板','确认 '+underside+' 号线的子板端已扣牢。一人理顺线束，另一人将前缘四个套筒对准直柱，保持整板水平，前后同步垂直落下，避免夹线。',k('prelift'),{[k('prelift')]:0}),
  act('扳回机尾中央锁柄','确认支架已坐平。握住黑色锁柄的活动端，绕轴向下扳平，确认锁钩扣牢，子板无翘起。',k('lock'),{[k('lock')]:0}),
  ...[4,3,2,1].map(i=>fastener(i,false))
 ];
 return define(id,out,back);
}
daughterOps();

function daughterCamera(k,center,box){
 const op=k.slice(daughterKey.length);
 let size,yaw=0,tilt=69;
 if(op.startsWith('bolt')){
  center.y+=4.4;size=[65,26,49];yaw=center.x<0?9:-9;tilt=76;
 }else if(op==='lock'){
  // Frame both ends of the arc with the same camera for opening and seating.
  center.copy(targets.get(k).g.parent.localToWorld(new I(6.3,11.75,0)));
  size=[42,30,30];yaw=-7;tilt=37;
 }else if(op==='seat'&&targets.get(k).g.userData.parked){
  box.setFromObject(targets.get(k).g,true).expandByScalar(13);
  return {yaw:on(-9),tilt:on(62)};
 }else if(op==='prelift'||op==='lift'||op==='seat'){
  const travel=op!=='prelift';
  center.copy(targets.get(daughterKey+'prelift').g.parent.localToWorld(new I(0,travel?200:141,-213)));
  size=[459,travel?380:270,270];yaw=-26;tilt=travel?23:27;
 }else if(op==='align'){
  center.x-=190;center.z-=24;center.y-=7;
  size=[461,57,133];yaw=-4;tilt=64;
 }else return null;
 box.setFromCenterAndSize(center,new I(...size));
 return {yaw:on(yaw),tilt:on(tilt)};
}
function daughterSurface(key,hit,action,point,mark,flags,ray){
 const op=key.slice(daughterKey.length);
 if(op.startsWith('bolt')){
  if(!flags[key])return action===key;
  // Refitting targets the empty screw hole, not whatever is visible below.
  const local=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
  if(Math.abs(local.direction.y)<1e-6)return false;
  const t=(slotY-local.origin.y)/local.direction.y;
  if(t<=0||t>mark.g.worldToLocal(point.clone()).distanceTo(local.origin)+1.2)return false;
  const q=local.at(t,new I()).sub(mark.point);
  return Math.hypot(q.x,q.z)<3.76;
 }
 if(op==='lock'){
  // Only the moving paddle can be flipped. The axle and socket stay put.
  return hit==='daughter-1'&&action===key&&mark.g.worldToLocal(point.clone()).x>3.1;
 }
 if(op==='seat')return hit==='daughter-1';
 if(op==='align'){
  const q=mark.g.worldToLocal(point.clone());
  return hit==='main-1'&&q.y>16&&Math.abs(q.z-postZ)<4.2&&boardPosts.some(x=>Math.abs(x-q.x)<4.2);
 }
 if(op==='lift'||op==='prelift'){
  const q=mark.g.worldToLocal(point.clone());
  return hit==='daughter-1'&&(Math.abs(q.x)>149||q.z>-180)&&q.y>=slotY-2.4&&q.y<=slotY+.12;
 }
 return false;
}
