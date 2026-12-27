for(let i=1;i<=24;i++)memoryOps(i);
for(let i=1;i<=2;i++)sp5Ops(i);
networkOps();
blankOps();
const An=[];
// Tasks share the same live parts, pivots and prerequisite checks as free exploration.
const lessons=new Map();
function lesson(id,name,part,detail,steps,initial={}){
 lessons.set(id,{id,name,part,detail,steps,initial});
}
function cycle(ids){
 return [...ids.flatMap(id=>splitOps(id)),...ids.slice().reverse().flatMap(id=>splitOps(id,false))];
}
function inside(...ids){return [...safety,...cycle(['cover-1',...ids])]}
function outside(id){return [...safety,...procedures.get(id).ops]}
const bridgeSet=Array.from({length:12},(_,i)=>'bridge-'+(i+1));
function gpuBridges(i){return bridgeSet.slice(3*pairOf(i),3*pairOf(i)+3)}
function missingGpuBridge(s,i){return gpuBridges(i).find(id=>s.removed.has(id)||s.flags[id+'/seat'])}
lesson('gpu','更换 H100','gpu-1','横梁、三片 NVLink 桥与 16 针供电',inside('brace-1',...bridgeSet.slice(0,3),'gpu-1'));
lesson('h100','H100 本体拆装','gpu-1','离机结构演示 · 背板、压架、PCB 与散热器',h100Lesson());
lesson('u2','更换 U.2 SSD','drive-1','00 号盘位 · 免工具侧扣与定位柱',outside('drive-1'));
lesson('paste','更换导热硅脂','sink-1','CPU 1 · 保持 SP5 压框锁紧',inside('sink-1'));
lesson('memory','更换 DDR5 内存','dimm-11','双端锁扣、缺口与插槽复核',inside('dimm-11'));
lesson('fan','更换风扇','fan-1','两侧释放片与底部盲插接口',inside('fan-1'));
lesson('sata','更换 SATA SSD','drive-21','20 号盘位 · 托架底部四颗螺钉',outside('drive-21'));
lesson('front','拆装前进风网罩',intakeIds.at(-1),'左、中、右三片网罩和各自的弹片',[...safety,...cycle(intakeIds)]);
// Backplane replacement withdraws complete carriers. Keep the disks, blanking
// inserts and their fasteners attached throughout the service procedure.
function backplaneLesson(){
 const out=[...safety],back=[];
 function add(id){
  const pr=procedures.get(id),tray=id.startsWith('drive-');
  const last=tray?pr.ops.findIndex(a=>a.key===id+'/bench')+1:pr.split;
  const from=tray?pr.ops.findLastIndex(a=>a.key===id+'/bench'):pr.split;
  out.push(...pr.ops.slice(0,last));
  back.unshift(...pr.ops.slice(from));
 }
 ['cover-1',...frontTrays,...raidService,...sataLeads].forEach(add);
 for(const end of bpEnds.values()){
  out.push(...end.out);back.unshift(...end.back);
 }
 [inletId,frontFrameId,frontBoardId].forEach(add);
 lesson('backplane','更换硬盘背板',frontBoardId,'整架退盘、断开背板端、取出支架并分离背板',[...out,...back]);
}
backplaneLesson();
if(withRaid)lesson('raid','更换阵列卡',raidId,'J17、J18 卡端、S8 固定螺钉和补位挡板',[
 ...safety,...splitOps('cover-1'),...portSteps(hostPorts,true),...procedures.get(raidId).ops,
 ...portSteps(hostPorts,false),...splitOps('cover-1',false)
]);
lesson('nic','更换 ConnectX-7','nic-1','S6 单口网卡与 OSFP 直连铜缆',inside('nic-1'));
lesson('ocp','更换 OCP 光纤网卡','ocp-1','双芯 LC、两只 SFP28 模块与 AIOM 卡',outside('ocp-1'));
lesson('blank','拆装 PCIe 空槽挡板','blank-1','S5 后窗 · 定位舌、折耳与固定螺钉',inside('blank-1'));
lesson('cpu','更换 EPYC 处理器','cpu-1','散热器、压框、载架与 SP5 插座',inside('sink-1','cpu-1'));
lesson('psu','更换电源模块','psu-1','拆下时按住释放片，装回时推入自动锁定',outside('psu-1'));
lesson('lid','拆装机箱上盖','cover-1','侧面螺钉、双按钮和滑动锁舌',inside());
// Only the wiring and complete teardown lessons separate the parked
// cartridges and sockets. The assembly procedure owns the board plugs.
function fanServiceSteps(out=true){
 const groups=[splitOps(fanFrameId,out),...fanFrameModules.map(id=>splitOps(id,out)),
  ...fanLoomIds.map(id=>out?splitOps(id).slice(1):splitOps(id,false).slice(0,-1))];
 return (out?groups:groups.reverse()).flat();
}
// The two S6 leads stay attached until the daughterboard is supported.
// Each card-end operation belongs to the numbered Y lead and updates the GPU's
// existing shared cursor. The two lower 8-pin heads are handled after access.
function cableLesson(){
 const out=[...safety],back=[];
 const pair=(remove,restore)=>{out.push(...remove);back.unshift(...restore)};
 const part=id=>pair(splitOps(id),splitOps(id,false));
 const riser=procedures.get('riser-1').ops,board=procedures.get('daughter-1').ops;
 pair(riser.slice(0,4),riser.slice(20));
 part('cover-1');pair(fanServiceSteps(),fanServiceSteps(false));
 raidLeads.forEach(part);arrayCards.forEach(part);part('brace-1');bridgeSet.forEach(part);
 for(const id of yLeads)pair(splitOps(id).slice(0,2),splitOps(id,false).slice(-2));
 for(const id of yLeads){
  const gpu=harness[+id.slice(5)-1].device;
  pair(splitOps(gpu).slice(2),splitOps(gpu,false).slice(0,-2));
 }
 part('nic-1');upperLeads.forEach(part);
 pair(board.slice(0,6),board.slice(9));
 lowerLeads.forEach(part);
 pair([board[6]],board.slice(7,9));
 aiomLeads.forEach(part);
 pair([riser[4],{...riser[5],nextIndex:18}],riser.slice(18,20));
 for(const id of yLeads)pair(splitOps(id).slice(2),splitOps(id,false).slice(0,-2));
 captiveFanIds.forEach(part);
 sataLeads.forEach(part);
 part(inletId);
 ['wire-42',...bpFeeds.map(h=>h.id)].forEach(part);
 lesson('wiring','拆装机内线缆','wire-19',activeHarness.length+' 根编号线缆及进风传感器引线，含'+(withRaid?'阵列卡分线':'主板直连线')+'和 Y 线',[...out,...back]);
 lessons.get('wiring').split=out.length;
}
cableLesson();
addBoardLessons();
const assembly=['brace-1',...bridgeSet.slice(0,3),'gpu-1','nic-1','ocp-1','dimm-11','sink-1','cpu-1','drive-1','drive-21','psu-1'];
const lanOps=procedures.get('riser-1').ops;
lesson('all','常用部件综合拆装','gpu-1','机尾网线、风扇架、板卡、内存、CPU、硬盘和电源',
 [...safety,...lanOps.slice(0,4),...splitOps('cover-1'),...fanServiceSteps(),...cycle(assembly),
  ...fanServiceSteps(false),...splitOps('cover-1',false),...lanOps.slice(-2)]);
for(const item of lessons.values()){
 const {steps,id,part}=item;
 item.split??=steps.findIndex(a=>
   a.part===(id==='all'?'psu-1':part)&&a.remove===false);
 if(item.split<1)throw Error('Invalid task boundary '+id);
 // Keep the original phase boundary even when a group spans many parts.
 // Some lessons supply a boundary in the original operation list. Split
 // first so skipping optional accessories cannot shift refit into removal.
 const phase=ops=>compactLesson(ops.filter(a=>!a.accessory));
 const out=phase(steps.slice(0,item.split)),back=phase(steps.slice(item.split));
 item.steps=[...out,...back];item.split=out.length;
}
An.push(...lessons.get('all').steps);
function taskTitle(s){
 const name=lessons.get(s.lesson)?.name||'拆装训练';
 return name+({out:' · 拆卸',back:' · 安装'}[s.phase]||'');
}
function lessonState(task,phase,keep){
 const {steps,split,id}=task;
 const start=phase==='back'?split:0,end=phase==='out'?split:steps.length;
 // Check the old sequence before the longer installation replaces it.
 const continuing=keep&&re.lesson===id&&re.phase==='out'&&!Th();
 An.splice(0,An.length,...steps.slice(start,end));
 let x={...Na(),flags:{},cursor:{},removed:new Set(),...task.initial};
 if(continuing){
  x={...x,cursor:re.cursor,flags:re.flags,removed:re.removed,rack:re.rack,extended:re.extended,railStage:re.railStage};
  if(x.rack&&!x.railLab&&lessonUsesTail(An[0]))Object.assign(x,{rack:false,extended:true,railStage:null});
 }
 else for(let i=0;i<start;i++)Object.assign(x,operate(x,steps[i]));
 return {...x,lesson:id,phase,step:0,selected:An[0].part};
}
