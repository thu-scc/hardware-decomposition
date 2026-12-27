// A lesson can demonstrate a bank without changing the manual procedures.
// Preserve the actual operations for installation-only starts, reduced motion
// and both passes of the animated example.
const demoNames={
 intake:['前进风网罩','片','按住左右弹片，向机头平直拉出两处下插舌。','对准下插舌，平推边框到位，确认两侧弹片自动扣紧。'],
 bridge:['NVLink 桥','片','握住桥体两端同步拔起，放在防静电垫上。勿触碰板卡触点。','确认两卡已插到底、触点无遮挡，对正同一桥位，平稳压到底。每对卡装齐三片桥后再紧固挡板。'],
 gpuCaps:['NVLink 保护盖','张卡','在防静电垫上扶稳板卡，按 A、B、C 逐一盖好三只保护盖。','先在防静电垫上取下每张卡的 A、B、C 三只保护盖。按卡号收好，全部取下后再插卡。'],
 gpuFeed:['H100 卡端供电','路','按住锁舌，握住 16 针插头朝机头拔出。','按原线签对准防呆键，插到底并复查锁舌。'],
 gpu:['H100 加速卡','张','卸下两颗固定螺钉，垂直拔卡，平放在防静电垫上。','对准槽键压到底。检查插卡深度，暂不锁紧挡板螺钉。'],
 gpuBolts:['H100 挡板螺钉','张卡','','确认每对卡的三片 NVLink 桥已全部就位，再锁紧每张卡的两颗 PCIe 挡板螺钉。'],
 power:['GPU 主板端供电','组','按线签先拔完每组第一支 8 针插头，再拔第二支。按住锁舌，握壳垂直拔出，最后移开 Y 线。','按原路径放回 Y 线，先接好每组第二支 8 针插头，再接第一支，确认锁舌回弹。'],
 signal:['PCIe 信号线','根','每槽 A、B 两根一起操作。拉紧白色拉带，握壳先拔子板端，再拔主板端，两根成组移到工作台。','按线签把同槽 A、B 两根一起放回，先接主板端，再接子板端，确认锁齿扣紧，拉带留在外侧。'],
 drive:['硬盘托架','个','按释放钮，打开把手，沿导轨抽出。盘体和占位件留在架内。','对准原盘位推入，压合把手，检查面板齐平。'],
 u2Disk:['U.2 SSD','块','翻至标签朝上，依次掰开左轨两枚蓝色卡扣。抬起左侧，向左移出右侧定位柱。','先将右侧孔套上定位柱，放平左侧，再依次扣回两枚蓝色卡扣。'],
 sataDisk:['SATA SSD','块','托稳盘体，卸下底部四颗螺钉。翻至标签朝上，垂直提起盘体。','对准底部四个孔位放平盘体，托稳后翻至底面，装回四颗螺钉。'],
 fan:['系统风扇','只','捏住两侧释放片，竖直提离盲插座。','核对风向，对准导向槽压入，确认两侧锁片回弹。'],
 loom:['风扇线座','组','在工作台松开压片螺钉，向下取出盲插座，理出延长线。','按原走向穿好延长线，从下方装回盲插座，锁紧压片螺钉。'],
 bp:['背板供电线','根','先拔两只主板端，再拔两只背板端。按下锁舌，握壳直退，最后理出线束。','按原路径放回线束。先接两只背板端，再接两只主板端，按线签核对键位和锁止情况。'],
};
// Group only interchangeable sockets. The two storage leads have different
// branches and an overlying run, and the fan sockets require a frame move.
const cableBanks={
 under:{b:'子板底面',a:'主板端'},signal:{b:'子板端',a:'主板端'},
 power:{a:'第一支 8 针',branch:'第二支 8 针'},bp:{a:'主板端',b:'背板端'}
};
function bankHead(kind,key){
 if(!key)return 'carry';
 if(['clipA','a','lift'].includes(key))return 'a';
 return kind==='power'?'branch':'b';
}
// Resolve the per-lead dependencies from the outside in (in reverse on
// refit). Playback groups the two x8 leads of each physical slot below.
function signalLayers(rows,install){
 const layers=Array.from({length:8},()=>[]);
 for(const row of rows){
  const id=typeof row==='string'?row:row.id;
  layers[Number(id.slice(5))%10-1].push(row);
 }
 return (install?layers:layers.reverse()).filter(layer=>layer.length);
}
function signalSlot(id){
 return harness[Number(id.slice(5))-1].slot;
}
function signalPasses(rows,install,has){
 const slots=new Map(),passes=[],ends=install?['carry','a','b']:['b','a','carry'];
 // Prefer an exposed pair on removal and a bottom pair on refit. If a
 // user has serviced one end already, demonstrate a complete pair first.
 const ordered=rows.slice().sort((a,b)=>Number(a.id.slice(5))-Number(b.id.slice(5)));
 for(const row of signalLayers(ordered,install).flat()){
  const slot=signalSlot(row.id);
  if(!slots.has(slot))slots.set(slot,[]);
  slots.get(slot).push(row);
 }
 const score=pair=>pair.reduce((n,row)=>n+ends.filter(end=>has(row,end)).length,0);
 const sample=[...slots.values()].reduce((a,b)=>score(b)>score(a)?b:a);
 for(const first of [true,false]){
  const group=ordered.filter(row=>sample.includes(row)===first);
  const role=slots.size===1?undefined:first?'sample':'rest';
  const route=group.filter(row=>has(row,'a')&&has(row,'b')).map(row=>row.id);
  for(const bankEnd of ends){
   const peers=group.filter(row=>has(row,bankEnd));
   if(!peers.length)continue;
   const cross=bankEnd===(install?'b':'a')&&route.length;
   passes.push({bankEnd,peers,role,route:cross?route:undefined});
  }
 }
 return passes;
}
function signalLabel({peers,role}){
 const slots=new Set(peers.map(row=>signalSlot(row.id)));
 if(slots.size>1)return (role==='rest'?'其余 ':'')+slots.size+' 槽 · '+peers.length+' 根同步';
 const ids=peers.map(row=>row.id.slice(5).padStart(2,'0')).join('、');
 return (role==='sample'?'示范 · ':'')+'S'+signalSlot(peers[0].id)+' · '+ids+' 号线';
}
// Lessons and the workbench use the same playback order. Each end has its
// own sample, so a hand-serviced socket can drop out of just that pass.
function cableBankPasses(kind,rows,install,has){
 if(kind==='signal')return signalPasses(rows,install,has);
 const passes=[],ends=[...Object.keys(cableBanks[kind]),'carry'];
 const rank=row=>kind==='under'?lowerLeads.indexOf(row.id):Number(row.id.slice(5));
 const ordered=rows.slice().sort((a,b)=>rank(a)-rank(b));
 if(install)ends.reverse();
 if(install&&kind==='under')ordered.reverse();
 let previous;
 for(const bankEnd of ends){
  const peers=ordered.filter(row=>has(row,bankEnd));
  if(!peers.length)continue;
  if(bankEnd==='carry'){
   // The loose S8 braid travels above S6 A and S6 B. Thread only one
   // through the gap at a time, after all plugs are free in either direction.
   if(kind==='under')for(const peer of peers)passes.push({bankEnd,peers:[peer]});
   else passes.push({bankEnd,peers});
   continue;
  }
  const [first,...rest]=peers;
  const route=previous&&peers.filter(p=>previous.includes(p)).map(p=>p.id);
  passes.push({bankEnd,peers:[first],role:rest.length?'sample':undefined,route:route?.length?route:undefined});
  if(rest.length)passes.push({bankEnd,peers:rest,role:'rest'});
  previous=peers;
 }
 return passes;
}
function cableBankDemo(kind,items,label,text){
 const out=items[0][0].remove;
 const rows=items.map(ops=>({id:ops[0].part,ops}));
 const head=op=>bankHead(kind,op.move?null:op.key.split('/')[1]);
 const plan=cableBankPasses(kind,rows,!out,(row,end)=>row.ops.some(op=>head(op)===end));
 const passes=plan.map(({peers,bankEnd})=>peers.flatMap(row=>row.ops.filter(op=>head(op)===bankEnd)));
 const captions=plan.map(({bankEnd,peers,role})=>{
  const id=peers[0].id.slice(5).padStart(2,'0')+' 号线';
  if(kind==='signal'){
   const action=bankEnd==='carry'?(out?'成组移至工作台':'按线签成组放回'):(out?'断开':'接回')+cableBanks.signal[bankEnd];
   return signalLabel({peers,role})+' · '+action;
  }
  if(bankEnd==='carry')return (out?'移出':'放回')+(kind==='under'?id:'整组线束');
  return (role==='sample'?'示范 · '+id:'其余 '+peers.length+' 路')+' · '+(out?'断开':'接回')+cableBanks[kind][bankEnd];
 });
 if(kind==='signal'){
  const slots=new Set(rows.map(row=>signalSlot(row.id)));
  if(slots.size>1)text='先示范一槽，再同步操作其余 '+(slots.size-1)+' 槽。'+text;
 }else text+='每端先示范一个插头，再同步操作其余插头。';
 return {...passes[0][0],move:0,flags:{},label,title:label,button:label,text,
  demo:{kind,passes,captions,bankPasses:plan.map(({bankEnd,role,route})=>({bankEnd,role,route}))}};
}
// Refit is asymmetric. Seat the cards, use the bridges for alignment,
// then secure the rear ears. Keep the original removal order unchanged.
function bridgeBeforeBolts(rows,kind){
 const bolts=row=>kind(row)==='gpuBolts',bridge=row=>kind(row)==='bridge';
 if(!rows.some(bolts)||!rows.some(bridge))return rows;
 const result=rows.filter(row=>!bridge(row));
 result.splice(result.findIndex(bolts),0,...rows.filter(bridge));
 return result;
}
function demoKind(a){
 const id=a.part;
 if(gpuRefitBolt(a))return 'gpuBolts';
 if(id.startsWith('gpu-')&&nvCapInfo(a.key))return 'gpuCaps';
 if(id.startsWith('gpu-')&&/\/(clip|plug)$/.test(a.key))return 'gpuFeed';
 if(yLeads.includes(id)&&a.key.startsWith('gpu-'))return 'gpuFeed';
 if(id.startsWith('wire-')&&cardLeads.includes(id))return 'signal';
 if(yLeads.includes(id))return 'power';
 if(fanLoomIds.includes(id))return 'loom';
 if(frontLeads.slice(0,2).includes(id))return 'bp';
 if(id.startsWith('drive-')){
  // Only operations between parking and picking up the tray service the SSD.
  // A filler has no such operations, even in the full backplane lesson.
  const {ops}=procedures.get(id),bench=op=>op.key===id+'/bench';
  return a.index>ops.findIndex(bench)&&a.index<ops.findLastIndex(bench)?pinFamily(id):'drive';
 }
 return /^(bridge|gpu|fan|intake)-/.test(id)?id.split('-')[0]:null;
}
function demoStep(kind,items){
 const first=items[0][0],out=first.remove;
 const upperPorts=kind==='signal'&&items.every(ops=>ops.every(op=>!op.move&&bankHead(kind,op.key.split('/')[1])==='b'));
 const [noun,unit,remove,install]=upperPorts?
  ['PCIe 信号线子板端','只','主板端保持连接。同槽 A、B 两只插头一起拉带解锁，握壳向机头拔出。','主板端保持连接。核对槽号与 A、B 线签，两只插头沿板面一起推到底，确认锁齿扣紧。']:first.bpEndOnly?
  ['背板端供电插头','只','按住锁舌，握壳向机尾拔出并避开支架。39、40 号线的主板端留在原位。','核对 39、40 号线的线签，将插头向机头推到底，确认锁舌扣紧。']:demoNames[kind];
 const connector=kind==='gpuFeed'||kind==='signal'||kind==='power'||kind==='bp';
 const verb=kind==='gpuCaps'?(out?'盖回':'取下'):connector?(out?'断开':'接回'):(out?'拆下':'装回');
 const label=verb+(/^[A-Z]/.test(noun)?' ':'')+noun+' × '+(kind==='gpuCaps'||kind==='gpuBolts'?items.flat().length:items.length);
 if(cableBanks[kind])return cableBankDemo(kind,items,label,out?remove:install);
 const sample=Dn(first.part),repeat='其余 '+(items.length-1)+' '+unit+'同步操作';
 let instructions=out?remove:install;
 if(kind==='gpu'&&items.some(ops=>ops.some(op=>op.key.includes('/blank'))))
  instructions=out?instructions+'用原螺钉固定补位挡板。':'先卸补位挡板。'+instructions;
 return {...first,move:0,flags:{},label,title:label,button:'示范并完成本组',
  text:'先示范 '+sample+'。'+instructions+repeat+'。',
  demo:{kind,sample,repeat,passes:[items[0],items.slice(1).flat()]}};
}
function compactLesson(steps){
 // Unplug the cards before moving them. Likewise withdraw the complete
 // carriers together, then handle each type of SSD on the bench.
 for(const [prefix,firstKind] of [['gpu-','gpuFeed'],['drive-','drive']]){
  const bank=steps.filter(a=>a.part.startsWith(prefix));
  if(new Set(bank.map(a=>a.part)).size<2)continue;
  const first=steps.indexOf(bank[0]);
  if(steps.indexOf(bank.at(-1))-first===bank.length-1){
   const before=[],after=[],caps=[],bolts=[];
   for(const op of bank){
    const kind=demoKind(op);
    (kind===firstKind?before:kind==='gpuCaps'?caps:kind==='gpuBolts'?bolts:after).push(op);
   }
   // Finish the whole bank of covers before any card leaves the mat.
   steps.splice(first,bank.length,...(bank[0].remove?[...before,...after,...caps]:[...caps,...after,...bolts,...before]));
  }
 }
 steps=bridgeBeforeBolts(steps,demoKind);
 const result=[];
 for(let i=0;i<steps.length;){
  const a=steps[i],kind=demoKind(a);
  if(a.fanPlugs){
   const ops=fanLoomIds.map(id=>({...a,key:id+'/a',flags:{[id+'/lift']:+a.remove}}));
   result.push({...a,button:a.label,demo:{kind:'fanPlug',sample:'FAN1 主板端',repeat:'其余 7 个主板端同步操作',passes:[[ops[0]],ops.slice(1)]}});
   i++;continue;
  }
  if(!kind){result.push(a);i++;continue}
  const items=[];
  while(i<steps.length&&demoKind(steps[i])===kind&&steps[i].remove===a.remove){
   const op=steps[i++];
   if(items.at(-1)?.[0].part!==op.part)items.push([]);
   items.at(-1).push(op);
  }
  if(items.length===1&&kind==='gpuCaps'){
   result.push(orderedSequence(items[0],(a.remove?'盖回':'取下')+' NVLink 保护盖 × 3',a.text));
  }else if(items.length===1)result.push(...items[0]);
  else result.push(demoStep(kind,items));
 }
 return compactOperations(result);
}
function powerDemo(){
 const isolate=[],unplug=[];
 for(let i=1;i<=4;i++){
  const step=flags=>({part:'cover-1',safety:true,remove:true,flags});
  isolate.push(step({['isolated/'+i]:1,['patch/ac'+i+'/far']:1}));
  unplug.push(step({['ac/'+i]:1}));
 }
 return {...act('断开四路交流电源','先核对并断开四路供电端。握住机尾插头本体，沿轴线拔出 AC 1，再同样拔出 AC 2、3、4。','ac/1'),
  button:'示范并断开四路电源',demo:{kind:'ac',sample:'AC 1',repeat:'AC 2、3、4 同步拔出',
   passes:[[...isolate,unplug[0]],unplug.slice(1)]}};
}
