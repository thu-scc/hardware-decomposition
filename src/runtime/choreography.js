// Windows are fractions of one mechanical sequence, in removal order.
// They set the tempo only. Which joints actually move, and to what value,
// comes from the same operations as manual service (including brief presses).
// A four-value window describes press/hold/release or two turns of one screw.
const diskClear=.937; // drive has cleared the pins, tray stays on the mat
const pairedMCIO={ms:1790,travel:[.56,1],at:{
 clipB:[0,.09,.21,.27],pull:[.10,.25],clipA:[.275,.36,.49,.55],lift:[.37,.54]
}};
const twoBranches={ms:1810,travel:[.56,1],at:{
 clipA:[0,.09,.21,.27],lift:[.10,.25],clipB:[.275,.36,.49,.55],pull:[.37,.54],liftB:[.37,.54]
}};
const patchHosts={lan:'riser',fiber:'ocp',dac:'nic'};
function patchLane(key){
 const m=/^(riser|ocp|nic)-1\/(?:tab|plug)([12]?)$/.exec(key);
 return m&&({riser:'lan',ocp:'fiber',nic:'dac'})[m[1]]+'-'+(m[2]||1);
}
const unplugRear={ms:1290,at:Object.fromEntries(['','1','2'].flatMap(n=>[
 ['tab'+n,[0,.19,.52,.63]],['plug'+n,[.21,.97]]
]))};
const batchPrograms={
 raid:{stages:[['raid',.63,1520],['raidBlank',1,1160]],travel:[.23,.63],at:{
  bolt:[0,.21,.862,1],blank:[.63,.857]}},
 nvme:{ms:1980,travel:[.64,1],at:{clipA:[0,.073,.188,.23],lift:[.08,.22],clipB:[.305,.386,.51,.561],pull:[.39,.54]}},
 sas:{ms:1980,travel:[.73,1],at:{clipA:[0,.06,.15,.19],lift:[.065,.178],clipB:[.25,.316,.4,.448],pull:[.32,.44],
  clipC:[.49,.56,.66,.708],liftB:[.565,.692]}},
 lan:unplugRear,fiber:unplugRear,dac:unplugRear,
 cover:{ms:1690,travel:[.55,1],at:{'bolt-1':[0,.135],bolt1:[.14,.275],
  release:[.29,.39,.51,.56],release2:[.29,.39,.51,.56],slide:[.4,.54]}},
 trim:{ms:1050,travel:[.31,1]},
 brace:{ms:1560,travel:[.49,1]},
 intake:{ms:1280,travel:[.32,1],at:{left:[0,.15,.56,.67],right:[.15,.30,.56,.67]}},
 drive:{stages:[['drive',.5,1790],['disk',1,1920]],travel:[.13,.5],at:{
  release:[0,.038,.045,.08],handle:[0,.048,.048,.108],slide:[.062,.123],bench:[.365,.492],
  ssd:[.805,diskClear]},
  u2Disk:{face:[.5,.605],retainer1:[.61,.7],'retainer-1':[.705,.8]},
  sataDisk:{face:[.685,.8]}},
 fanPlug:{ms:980,at:{lift:[0,1]}},
 stow:{ms:1700,at:{park:[0,1]}},
 unstow:{ms:1700,at:{park:[0,1]}},
 bpRelease:{ms:1340,at:{clipB:[.05,.22,.68,.91],pull:[.12,.63]}},
 prepark:{ms:1700,at:{park:[0,1]}},
 fan:{ms:1380,travel:[.24,1],at:{release:[0,.16,.4,.51],release2:[0,.16,.4,.51]}},
 fanFramePrep:{ms:1690,at:{guide:[.72,1]}},
 fanframe:{ms:1280,travel:[0,1]},
 bridge:{ms:1280,travel:[0,1]},
 // The same two screws secure the replacement shields after the card leaves.
 gpu:{stages:[['gpuFeed',.28,1140],['gpuBolts',.435,990],['gpu',.68,1270],['gpuBlank',.9,1580],['gpuCaps',1,1880]],travel:[.435,.68],at:{
  clip:[0,.075,.202,.263],plug:[.087,.265],
  'bolt-1':[.28,.35,.745,.789],bolt1:[.355,.428,.855,.9],
  blankA:[.68,.742],blankB:[.79,.852]}},
 nic:{stages:[['nic',.68,1930],['nicBlank',1,1050]],travel:[.38,.68],at:{
  bolt:[0,.274,.886,1],
  lift:[.28,.363],blank:[.68,.88]}},
 ocp:{stages:[['optics',.56,1820],['ocp',1,1430]],travel:[.728,1],at:{
  bail1:[.15,.24],bail2:[.15,.24],optic1:[.25,.395],optic2:[.25,.395],
  bolt:[.56,.65],release:[.652,.719]}},
 psu:{ms:1480,travel:[.41,1],at:{handle:[0,.14],release:[.15,.26,.48,.59],engage:[.27,.4]}},
 inlet:{ms:1780,at:{plug:[0,.285],route:[.30,1]}},
 bpframe:{ms:1940,travel:[.47,1]},backplane:{ms:1590,travel:[.46,1]},cage:{ms:1560,travel:[.46,1]},
 support:{ms:1840,at:{lock:[.43,.63],prelift:[.64,1]}},
 daughter:{ms:1340,travel:[0,1]},
 dimm:{ms:1950,travel:[.4,1],at:{rear:[.01,.166],front:[.18,.345]}},
 jumper:{ms:1840,travel:[.5,1]},
 riser:{stages:[['riser',.60,1920],['ioPlate',1,1220]],travel:[.31,.60],at:{
  com:[.125,.207],vga:[.212,.30],bracket:[.836,1]}},
 cooling:{ms:830,at:{plug:[.08,.93]}},
 sink:{ms:1980,travel:[.607,.89],at:{plug:[0,.111],tim:[.9,1]}},
 cpu:{ms:1940,travel:[.56,1],at:{bolt:[0,.175],force:[.181,.362],rail:[.37,.548]}},
 main:{ms:1990,travel:[.60,1],at:{clear:[.44,.59]}},
 battery:{ms:1410,travel:[.18,.99],at:{clip:[0,.17,.46,.55],tilt:[.02,.16,.17,.26]}},
 blank:{ms:1290,at:{bolt:[0,.24],blank:[.27,.995]}},
 signal:pairedMCIO,under:pairedMCIO,aiom:pairedMCIO,power:twoBranches,bp:twoBranches,
 sata:{...pairedMCIO,at:{...pairedMCIO.at,liftB:[.10,.25],liftA:[.37,.54]}},
 panel:{ms:1450,travel:[.45,1],at:{lift:[0,.205],pull:[.22,.43]}},
 standby:pairedMCIO,
 loom:{ms:1840,travel:[.59,1],at:{'lock/b':[0,.31],pull:[.33,.569]}}
};
if(!withRaid)batchPrograms.sas=batchPrograms.nvme;
const stageOwners=new Map();
for(const [group,plan] of Object.entries(batchPrograms))
 for(const [stage] of plan.stages??[])stageOwners.set(stage,group);
function stageOwner(stage){return stageOwners.get(stage)??stage}
function batchMark(w,at,until,key,driverKey){
 (w.spans??=[]).push({at,until,key,driverKey});
 const stages=batchPrograms[deskNode(w.id)]?.stages;
 if(stages)(w.stages??=new Set()).add(stages.find(([,end])=>at<end)[0]);
}
// Resolving a partially completed procedure may cross its end and wrap
// around to the initial cursor. Keep only the mechanical change. A latch
// can return to its starting position while releasing its moving partner.
function batchPulse(key,path,install,changed,travelling){
 if(!path)return false;
 const slot=blankControls.get(key);
 if(slot)return !slot.resident&&key===slot.bolt&&changed(slot.plate);
 // A return may wrap the removal cursor. Never replay a release gesture
 // when seating. The angled entry of the CR2032 is a real two-step motion.
 if(install&&key!==batteryKey+'tilt')return false;
 // Only momentary controls may spring back. A permanent slide, handle,
 // paddle or plate never travels just because it shares a procedure step.
 if(!/\/(?:clip[ABC]?|tab[12]?|release2?|left|right|tilt)$/.test(key))return false;
 return path.some(({op})=>op.remove!==install&&(
  op.move?travelling.has(op.part):
  Object.keys(op.flags).some(k=>k!==key&&changed(k))
 ));
}
function batchJoint(w,key,j,a,b,install){
 const name=deskNode(w.id),plan=batchPrograms[name],cap=nvCapInfo(key);
 const local=cap?'cap'+cap.letter:key.slice(key.indexOf('/')+1);
 if(!plan)throw Error('没有对应的拆装动作 '+name);
 let span=plan.at?.[local];
 if(install&&name==='psu'&&local==='engage')span=[.15,.40];
 // A user can reverse just after separating the PSU's blind-mate plug.
 // Let go of an already-held release before pushing the module home.
 if(install&&name==='psu'&&local==='release'&&b)span=[.41,.49];
 if(cap){
  // Both passes work A to C, even though the install clock runs backwards.
  const start=.916+.028*(install?2-cap.j:cap.j);
  span=[start,start+.026];
 }
 if(!span&&name==='drive')span=plan[pinFamily(w.id)]?.[local];
 if(name==='ocp'&&install){
  // Close the bails on the mat before carrying either module to its cage.
  if(local.startsWith('bail'))span=[.47,.55];
  if(local.startsWith('optic'))span=[.203,.337];
 }
 if(!span&&local.startsWith('bolt')){
  // The order comes from the particular bracket, including SP5's 6 → 1.
  const pr=procedures.get(w.id==='support-1'?'daughter-1':w.id===fanPrepId?fanFrameId:w.id);
  const keys=pr.ops.slice(0,pr.split).map(op=>op.key).filter(k=>k?.includes('/bolt'));
  const [start,end]=({drive:[.502,.68],riser:[.605,.83],main:[0,.43],support:[0,.416],
   fanFramePrep:[0,.70],sink:[.12,.596]})[name]??[0,plan.travel[0]-.016];
  const index=keys.indexOf(key),width=(end-start)/keys.length;
  if(index>=0)span=[start+index*width,start+(index+.97)*width];
 }
 if(!span)throw Error('缺少关节时序 '+key+' / '+name);
 // Canonical time always runs from seated to loose. Clamp the handle's
 // spring-open waypoint to the actual travel left after a manual operation.
 const lever=name==='drive'&&local==='handle',mid=install?.46:.34;
 const values=a===b?[0,1,0]:lever&&a<mid&&mid<b?[a,mid,b]:[a,b];
 const segments=values.slice(1).map((value,index)=>{
  const from=values[index];
  let n=0;
  if(span.length===4)n=(lever?from>=mid:value===0)?2:0;
  const start=span[n],end=span[n+1];
  batchMark(w,start,end,local,j.driver?key:undefined);
  return {start,end,from,value};
 });
 return {j,key,a,b,clock:w,segments,start:segments[0].start,end:segments.at(-1).end};
}
function batchValue(c,smooth){
 let value=c.a;
 for(const s of c.segments){
  const u=c.clock.u;
  if(u<s.start)break;
  // The driver already eases individual approach, thread and pickup
  // strokes. A second ease would squeeze most rotation into a few frames.
  if(u<s.end)return fs(s.from,s.value,c.j.driving?(u-s.start)/(s.end-s.start):smooth(u,s.start,s.end));
  value=s.value;
 }
 return value;
}
// The progress line names the action being shown, not an arbitrary slice
// of a bank. Use the same time windows in reverse during installation.
function directCues(pair){
 return [[.27,'拉紧拉带，拔出主板端','对正主板端垂直压入'],[.61,'拔出 NVMe '+pair,'接回 NVMe '+pair],[1,'取出直连线','按原走向布线']];
}
const batchCues={
 inlet:[[.29,'握住插壳，垂直拔出 JIPMB1','对准外侧 JIPMB1，垂直压入'],[1,'沿左壁收回四芯引线','从支架沿机箱左壁布线']],
 psu:[[.14,'提起拉环','轻拉检查并收回拉环'],[.27,'按住红色释放片','推到底，锁舌自动卡入'],[.41,'拉开盲插接口','推入盲插接口'],[1,'托稳并抽出电源','对准导轨平推入仓']],
 support:[[.42,'卸下四颗螺钉','装回四颗螺钉'],[.64,'扳起机尾锁柄','扣紧机尾锁柄'],[1,'保持整板水平，沿四根直柱上提','保持整板水平，对准直柱落板']],
 dimm:[[.17,'打开机尾侧卡扣','锁紧机尾侧卡扣'],[.4,'打开机头侧卡扣','锁紧机头侧卡扣'],[1,'垂直提离插槽','对正缺口并压入插槽']],
 gpuFeed:[[.087,'按下 16 针锁舌','确认锁舌回弹'],[.28,'拔出 16 针供电插头','推入 16 针插头至自动锁定']],
 standby:[[.27,'按住子板端锁舌并拔出','推入子板端至锁舌回弹'],[.56,'按住主板端锁舌并拔出','压入主板端至锁舌回弹'],[1,'取出待机供电线','按原走向放回待机供电线']],
 gpuBolts:[[.351,'卸下挡板螺钉 A','锁紧挡板螺钉 A'],[.435,'卸下挡板螺钉 B','锁紧挡板螺钉 B']],
 gpu:[[.68,'垂直拔卡并放至工作台','对正金手指并压入插槽']],
 gpuBlank:[[.745,'插入挡板 A','取下挡板 A'],[.79,'用原螺钉 A 固定','卸下螺钉 A'],[.855,'插入挡板 B','取下挡板 B'],[.9,'用原螺钉 B 固定','卸下螺钉 B']],
 raid:[[.23,'卸下 S8 固定螺钉','锁紧 S8 固定螺钉'],[1,'垂直提离插槽','对准 S8 压入']],
 raidBlank:[[.862,'装入 S8 空槽挡板','取下 S8 空槽挡板'],[1,'锁紧 S8 挡板螺钉','卸下 S8 挡板螺钉']],
 nicBlank:[[.886,'装入 S6 空槽挡板','取下 S6 空槽挡板'],[1,'锁紧 S6 挡板螺钉','卸下 S6 挡板螺钉']],
 nvme:!withRaid?directCues('00–01'):[[.27,'解锁并拔出 J17','推入 J17 至锁止'],[.61,'拉带解锁并拔出 MCIO','接回 NVMe 00–01'],[1,'取出线束','按原走向布线']],
 sas:!withRaid?directCues('02–03'):[[.235,'解锁并拔出 J18','推入 J18 至锁止'],[.47,'拔下 上行 A','插回 上行 A'],[.72,'拔下 上行 B','插回 上行 B'],[1,'取出分线','按原走向布线']],
 nic:[[.28,'卸下固定螺钉','锁紧固定螺钉'],[1,'垂直拔出网卡','对正插槽压入网卡']],
 drive:[[.13,'释放把手并退出连接器','推入托架并扣回把手'],[.365,'沿导轨抽出','沿导轨推入'],[.5,'移到工作台','拿起并对正导轨']],
 u2Disk:[[.61,'翻至标签朝上','复核侧扣后翻至底面'],[.705,'掰开把手端蓝色卡扣','扣回把手端蓝色卡扣'],[.805,'掰开接口端蓝色卡扣','扣回接口端蓝色卡扣'],[1,'抬起左侧，向左移出定位柱','右侧孔套上定位柱，再放平左侧']],
 sataDisk:[[.685,'卸下底部螺钉','装回底部螺钉'],[.805,'托住盘体翻至标签朝上','托稳盘体翻至底面'],[1,'垂直提离托架','对准底部四孔，垂直放入']],
 optics:[[.25,'打开拉环','核对模块就位'],[.56,'沿轴线取下光模块','对正并插入光模块']],
 cpu:[[.18,'松开压框螺钉','锁紧压框螺钉'],[.37,'打开压框','合上压框'],[.56,'竖起导轨','放平导轨'],[1,'沿导轨取出载架','沿导轨插入载架']],
 jumper:[[.5,'卸下后窗六角螺柱','锁紧后窗六角螺柱'],[1,'向内退出插座，托起整线','从内侧推入后窗插座']],
 sink:[[.12,'拔出风扇线','接回风扇线'],[.607,'依次松开 6 → 1 号螺钉','依次锁紧 1 → 6 号螺钉'],[.90,'垂直抬离插座','对准固定孔落座'],[1,'清除旧导热材料','更新导热材料']],
 fanPlug:[[1,'握住插壳，垂直拔出','按线签对正，垂直按到底']],
 fanFramePrep:[[.71,'卸下两侧四颗螺钉','装回两侧四颗螺钉'],[1,'托稳两端，微抬整架','确认接好主板端，沿定位销落到底']],
 fanframe:[[1,'托住余线，将整架移至工作台','托回整架，留出接线空间']],
 loom:[[.32,'在工作台松开线座压片螺钉','拧紧线座压片螺钉'],[.59,'向下取出盲插座','从下方装回盲插座'],[1,'取出风扇延长线','按原路径放回风扇延长线']],
 fan:[[.24,'捏住双侧释放片','确认锁片回弹'],[1,'沿导向槽提起','沿导向槽压入至自动锁定']],
 intake:[[.32,'按下各自的左右弹片','确认两侧弹片自动扣紧'],[1,'分片退出下方插舌','对正插舌，平推至自动扣紧']],
 bridge:[[1,'两端同步取下，勿触碰触点','两端对正压入']],
 cover:[[.28,'卸下两侧螺钉','锁紧两侧螺钉'],[.55,'按住双钮向机尾滑动','前推至双扣自动卡入'],[1,'提起上盖','放回上盖']]
};
function batchCaption(step,install){
 const {stage,peers}=step;
 const controls=step.spans;
 const active=key=>controls.some(s=>s.key===key);
 const id=peers[0].id;
 if(stage==='bpRelease')return '临时拔下 39 号背板端 · 托住线束，让出 40 号线的回装通道';
 if(stage==='stow'||stage==='unstow'||stage==='prepark')return ((stage!=='stow')!==install?'沿原路取回 ':'向机头理开 ')+(id.endsWith('44')?'J17':'J18')+' 插头 · 背板端保持连接';
 if(step.bankEnd){
  const number=id.slice(5).padStart(2,'0')+' 号线';
  const title=stageName(stage,install);
  const label=stage==='signal'?signalLabel(step):step.role==='rest'?'其余 '+peers.length+' 路':(step.role==='sample'?'示范 · ':'')+number;
  if(step.bankEnd==='carry'){
   if(stage==='signal')return label+' · '+title+' · '+(install?'按线签成组放回':'成组移至工作台');
   return title+' · '+(install?'按原路径放回':'移至工作台')+' · '+(peers.length===1?number:peers.length+' 根');
  }
  const verb=install?'压入并确认锁止':stage==='under'||stage==='signal'?'拉带解锁，握壳拔出':'按住锁舌，握壳拔出';
  return label+' · '+title+' · '+cableBanks[stage][step.bankEnd]+' · '+verb;
 }
 if(patchHosts[stage]){
  const name=stage==='lan'?'LAN'+id.at(-1)+' · RJ45':stage==='fiber'?'P'+id.at(-1)+' · 双工 LC':'CX-7 · OSFP DAC';
  const action=install?'对正推入，确认自动锁止':peers[0].u<.21?(stage==='dac'?'拉动解锁环':'压下弹片'):'握住插头直拔';
  return (step.role==='sample'?'示范 · ':step.role==='rest'?'其余 '+peers.length+' 路 · ':'')+name+' · '+action;
 }
 const disk=stage==='disk'&&pinFamily(id),list=batchCues[disk||stage];
 const row=list?.find(([end])=>peers[0].u<=end);
 if(stage==='jumper')return (step.role==='sample'?'示范 · ':step.role==='rest'?'其余 '+peers.length+' 根 · ':'')+Dn(id)+' · '+row[install?2:1];
 if(disk&&re.batchMotion&&looseSSD(re.batchMotion.before,id)&&looseSSD(re,id)){
  const clip=controls.some(c=>c.key?.startsWith('retainer')&&peers[0].u>=c.at&&peers[0].u<=c.until);
  return '空托架 · '+(clip?(install?'扣回蓝色卡扣':'打开蓝色卡扣'):'翻转托架，SSD 留在桌面');
 }
 const title=disk?pinTitles[disk]:stageName(stage,install);
 const index=stage==='fanPlug'?harness[+id.split('-')[1]-1].from:id.startsWith('cooling-')?'FAN'+(8+Number(id.slice(8))):step.role==='sample'?pinIndex(id):'';
 const label=step.role==='sample'?'示范 · '+title+' '+index:
  step.role==='rest'?'其余 '+peers.length+(disk?' 块':' 件')+' · '+title:title;
 if(step.clock&&step.frames?.some((f,i)=>i&&f.route&&peers[0].u>step.frames[i-1].time&&peers[0].u<f.time))
  return label+' · 沿线束查看下一处接口';
 if(stage==='gpuCaps'){
  const next=controls.find(s=>s.at<=peers[0].u&&peers[0].u<=s.until);
  return label+' · 工作台 NVLink'+(next?' '+next.key.at(-1)+' 位':'');
 }
 if(stage==='optics'&&install&&peers[0].u>.47)return label+' · 在工作台合上拉环';
 const moved=active(undefined);
 if(stage==='psu'&&install&&!moved&&active('release')&&peers[0].u>=.41)return label+' · 松开已按下的释放片';
 if(stage==='bp'&&!moved&&active('pull')&&!active('lift'))return label+' · '+(install?'插回背板端':'只拔背板端');
 if(stage==='intake'&&!moved){
  const side=active('left')&&active('right')?'两侧':active('left')?'左侧':'右侧';
  return label+' · '+(install?'松开':'压下')+side+'弹片';
 }
 if(stage==='drive'&&!moved&&!active('slide'))return label+' · '+(install?'扣回把手':'释放把手');
 if(stage==='gpuFeed'&&!active('plug'))return label+' · '+(install?'松开供电锁舌':'按下供电锁舌');
 // Skip any instructions for substeps already performed by hand.
 if(row){
  const lo=list[list.indexOf(row)-1]?.[0]??0;
  if(!controls.some(s=>s.at<row[0]&&s.until>lo))return label;
 }
 return row?label+' · '+row[install?2:1]:label;
}
