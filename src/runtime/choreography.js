// Windows are fractions of one mechanical sequence, in removal order.
// They set the tempo only. Which joints actually move, and to what value,
// comes from the same operations as manual service (including brief presses).
// A four-value window describes press/hold/release or two turns of one screw.
const pairedMCIO={ms:1790,travel:[.56,1],at:{
 clipB:[0,.09,.21,.27],pull:[.10,.25],clipA:[.275,.36,.49,.55],lift:[.37,.54]
}};
const twoBranches={ms:1810,travel:[.56,1],at:{
 clipA:[0,.09,.21,.27],lift:[.10,.25],clipB:[.275,.36,.49,.55],pull:[.37,.54],liftB:[.37,.54]
}};
const batchPrograms={
 cover:{ms:1690,travel:[.55,1],at:{'bolt-1':[0,.135],bolt1:[.14,.275],
  release:[.29,.39,.51,.56],release2:[.29,.39,.51,.56],slide:[.4,.54]}},
 trim:{ms:1050,travel:[.31,1]},
 brace:{ms:1560,travel:[.49,1]},
 intake:{ms:1280,travel:[.32,1],at:{left:[0,.15,.56,.67],right:[.15,.30,.56,.67]}},
 drive:{stages:[['drive',.5,1790],['disk',1,1920]],travel:[.13,.5],at:{
  release:[0,.038,.045,.08],handle:[0,.048,.048,.108],slide:[.062,.123],bench:[.365,.492],
  ssd:[.805,.937]},
  u2Disk:{face:[.5,.605],retainer1:[.61,.7],'retainer-1':[.705,.8]},
  sataDisk:{face:[.685,.8]}},
 fan:{ms:1380,travel:[.24,1],at:{release:[0,.16,.4,.51],release2:[0,.16,.4,.51]}},
 fanframe:{ms:1840,travel:[.585,1],at:{guide:[.415,.565]}},
 bridge:{ms:1590,travel:[0,.63],at:{cap1:[.71,.84],cap2:[.85,.99]}},
 // The same two screws secure the replacement shields after the card leaves.
 gpu:{stages:[['gpuFeed',.28,1140],['gpu',.68,1770],['gpuBlank',1,1580]],travel:[.435,.68],at:{
  clip:[0,.075,.202,.263],plug:[.087,.265],
  'bolt-1':[.28,.35,.773,.839],bolt1:[.355,.428,.934,1],
  blankA:[.68,.77],blankB:[.84,.931]}},
 nic:{stages:[['nic',.68,1930],['nicBlank',1,1050]],travel:[.38,.68],at:{
  tab:[0,.055,.144,.18],plug:[.06,.17],bolt:[.18,.274,.886,1],
  lift:[.28,.363],blank:[.68,.88]}},
 ocp:{stages:[['optics',.56,1820],['ocp',1,1430]],travel:[.728,1],at:{
  tab1:[0,.04,.085,.11],tab2:[0,.04,.085,.11],plug1:[.045,.14],plug2:[.045,.14],
  bail1:[.15,.24],bail2:[.15,.24],optic1:[.25,.395],optic2:[.25,.395],
  bolt:[.56,.65],release:[.652,.719]}},
 psu:{ms:1480,travel:[.41,1],at:{handle:[0,.14],release:[.15,.26,.48,.59],engage:[.27,.4]}},
 bpframe:{ms:1940,travel:[.47,1]},backplane:{ms:1590,travel:[.46,1]},cage:{ms:1560,travel:[.46,1]},
 support:{ms:1840,at:{lock:[.43,.63],prelift:[.64,1]}},
 daughter:{ms:1340,travel:[0,1]},
 dimm:{ms:1950,travel:[.4,1],at:{rear:[.01,.166],front:[.18,.345]}},
 riser:{stages:[['riser',.60,1920],['ioPlate',1,1220]],travel:[.31,.60],at:{
  tab1:[0,.035,.085,.12],tab2:[0,.035,.085,.12],plug1:[.04,.118],plug2:[.04,.118],
  com:[.125,.207],vga:[.212,.30],bracket:[.836,1]}},
 cooling:{ms:830,at:{plug:[.08,.93]}},
 sink:{ms:1980,travel:[.607,.89],at:{plug:[0,.111],tim:[.9,1]}},
 cpu:{ms:1940,travel:[.56,1],at:{bolt:[0,.175],force:[.181,.362],rail:[.37,.548]}},
 main:{ms:1990,travel:[.60,1],at:{clear:[.44,.59]}},
 battery:{ms:1410,travel:[.18,.99],at:{clip:[0,.17,.46,.55],tilt:[.02,.16,.17,.26]}},
 blank:{ms:1290,at:{bolt:[0,.24],blank:[.27,.995]}},
 signal:pairedMCIO,under:pairedMCIO,underB:pairedMCIO,aiom:pairedMCIO,power:twoBranches,bp:twoBranches,
 sata:{...pairedMCIO,at:{...pairedMCIO.at,liftB:[.10,.25],liftA:[.37,.54]}},
 panel:{ms:1450,travel:[.45,1],at:{lift:[0,.205],pull:[.22,.43]}},
 standby:{ms:1450,travel:[.45,1],at:{pull:[0,.205],lift:[.22,.43]}},
 loom:{ms:1710,travel:[.59,1],at:{lift:[0,.17],'lock/b':[.18,.375],pull:[.39,.569]}}
};
const stageOwners=new Map();
for(const [group,plan] of Object.entries(batchPrograms))
 for(const [stage] of plan.stages??[])stageOwners.set(stage,group);
function stageOwner(stage){return stageOwners.get(stage)??stage}
function batchMark(w,at,until,key){
 (w.spans??=[]).push({at,until,key});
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
 // Only momentary controls may spring back. A permanent slide, handle,
 // paddle or plate never travels just because it shares a procedure step.
 if(!/\/(?:clip[AB]?|tab[12]?|release2?|left|right|tilt)$/.test(key))return false;
 return path.some(({op})=>op.remove!==install&&(
  op.move?travelling.has(op.part):
  Object.keys(op.flags).some(k=>k!==key&&changed(k))
 ));
}
function batchJoint(w,key,j,a,b,install){
 const name=deskNode(w.id),plan=batchPrograms[name],local=key.slice(key.indexOf('/')+1);
 if(!plan)throw Error('没有对应的拆装动作 '+name);
 let span=plan.at?.[local];
 if(!span&&name==='drive')span=plan[pinFamily(w.id)]?.[local];
 if(name==='ocp'&&install){
  // Close the bails on the mat before carrying either module to its cage.
  if(local.startsWith('bail'))span=[.47,.55];
  if(local.startsWith('optic'))span=[.203,.337];
 }
 if(!span&&local.startsWith('bolt')){
  // The order comes from the particular bracket, including SP5's 6 → 1.
  const pr=procedures.get(w.id==='support-1'?'daughter-1':w.id);
  const keys=pr.ops.slice(0,pr.split).map(op=>op.key).filter(k=>k?.includes('/bolt'));
  const [start,end]=({drive:[.502,.68],riser:[.605,.83],main:[0,.43],support:[0,.416],
   fanframe:[0,.401],sink:[.12,.596]})[name]??[0,plan.travel[0]-.016];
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
  batchMark(w,start,end,local);
  return {start,end,from,value};
 });
 return {j,key,a,b,clock:w,segments,start:segments[0].start,end:segments.at(-1).end};
}
function batchValue(c,smooth){
 let value=c.a;
 for(const s of c.segments){
  const u=c.clock.u;
  if(u<s.start)break;
  if(u<s.end)return fs(s.from,s.value,smooth(u,s.start,s.end));
  value=s.value;
 }
 return value;
}
// The progress line names the action being shown, not an arbitrary slice
// of a bank. Use the same time windows in reverse during installation.
const batchCues={
 support:[[.42,'卸下四颗螺钉','装回四颗螺钉'],[.64,'扳起机尾锁柄','扣紧机尾锁柄'],[1,'保持整板水平，沿四根直柱上提','保持整板水平，对准直柱落板']],
 dimm:[[.17,'打开机尾侧卡扣','锁紧机尾侧卡扣'],[.4,'打开机头侧卡扣','锁紧机头侧卡扣'],[1,'垂直提离插槽','对正缺口并压入插槽']],
 gpuFeed:[[.087,'按下 16 针锁舌','确认锁舌回弹'],[.28,'拔出 16 针供电插头','插回 16 针供电插头']],
 gpu:[[.351,'卸下挡板螺钉 A','锁紧挡板螺钉 A'],[.435,'卸下挡板螺钉 B','锁紧挡板螺钉 B'],[.68,'垂直拔卡并放至工作台','对正金手指并压入插槽']],
 gpuBlank:[[.775,'插入挡板 A','取下挡板 A'],[.84,'用原螺钉 A 固定','卸下螺钉 A'],[.935,'插入挡板 B','取下挡板 B'],[1,'用原螺钉 B 固定','卸下螺钉 B']],
 nic:[[.18,'解锁并拔出 DAC','插回 DAC'],[.28,'卸下固定螺钉','锁紧固定螺钉'],[1,'垂直拔出网卡','对正插槽压入网卡']],
 drive:[[.13,'释放把手并退出连接器','推入托架并扣回把手'],[.365,'沿导轨抽出','沿导轨推入'],[.5,'移到工作台','拿起并对正导轨']],
 u2Disk:[[.61,'翻至标签朝上','复核侧扣后翻至底面'],[.705,'掰开把手端蓝色卡扣','扣回把手端蓝色卡扣'],[.805,'掰开接口端蓝色卡扣','扣回接口端蓝色卡扣'],[1,'抬起左侧，向左移出定位柱','右侧孔套上定位柱，再放平左侧']],
 sataDisk:[[.685,'卸下底部螺钉','装回底部螺钉'],[.805,'托住盘体翻至标签朝上','托稳盘体翻至底面'],[1,'垂直提离托架','对准底部四孔，垂直放入']],
 optics:[[.15,'释放并拔出 LC 接头','接回 LC 光纤'],[.25,'打开拉环','核对模块就位'],[.56,'沿轴线取下光模块','对正并插入光模块']],
 cpu:[[.18,'松开压框螺钉','锁紧压框螺钉'],[.37,'打开压框','合上压框'],[.56,'竖起导轨','放平导轨'],[1,'沿导轨取出载架','沿导轨插入载架']],
 sink:[[.12,'拔出风扇线','接回风扇线'],[.607,'依次松开 6 → 1 号螺钉','依次锁紧 1 → 6 号螺钉'],[.90,'垂直抬离插座','对准固定孔落座'],[1,'清除导热材料','更新导热材料']],
 loom:[[.175,'垂直拔下主板插头','对正并压入主板插头'],[.383,'松开线座压片螺钉','拧紧线座压片螺钉'],[.59,'向下取出盲插座','从下方装回盲插座'],[1,'取出风扇延长线','按原路径放回风扇延长线']],
 fan:[[.24,'捏住双侧释放片','确认锁片回弹'],[1,'沿导向槽提起','沿导向槽压入']],
 intake:[[.32,'按下各自的左右弹片','松开左右弹片'],[1,'分片退出下方插舌','对正各自的插舌']],
 bridge:[[.635,'两端同步取下','两端对正压入'],[1,'盖回保护帽','取下保护帽']],
 cover:[[.28,'卸下两侧螺钉','锁紧两侧螺钉'],[.55,'按住双钮向机尾滑动','前推至双钮复位'],[1,'提起上盖','放回上盖']]
};
function batchCaption(step,install){
 const {stage,peers}=step;
 const controls=step.spans;
 const active=key=>controls.some(s=>s.key===key);
 const id=peers[0].id;
 const disk=stage==='disk'&&pinFamily(id),list=batchCues[disk||stage];
 const row=list?.find(([end])=>peers[0].u<=end);
 const title=disk?pinTitles[disk]:stageName(stage,install);
 const index=id.startsWith('cooling-')?'FAN'+(8+Number(id.slice(8))):step.role==='sample'?pinIndex(id):'';
 const label=step.role==='sample'?'示范 · '+title+' '+index:
  step.role==='rest'?'其余 '+peers.length+(disk?' 块':' 件')+' · '+title:title;
 if(stage==='optics'&&install&&peers[0].u>.47)return label+' · 在工作台合上拉环';
 const moved=active(undefined);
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
