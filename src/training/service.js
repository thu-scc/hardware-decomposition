// In free service, removing the actual loom requires releasing both ends.
const cardLeads=harness.slice(0,18).filter(w=>!w.to.includes('S6 ·')).map(w=>w.id);
const lowerLeads=withRaid?['wire-20','wire-9','wire-10']:['wire-9'],upperLeads=[...cardLeads,'wire-43'];
const aiomLeads=['wire-19'];
for(const id of [...upperLeads,...lowerLeads,...aiomLeads]){
 const h=harness[Number(id.slice(5))-1],standby=h.type==='standby',low=lowerLeads.includes(id);
 const n=String(Number(id.slice(5))).padStart(2,'0')+' · ',source=h.from,tip=standby?'STBY PWR':h.to;
 const lift=id+'/lift',pull=id+'/pull',a=id+'/a',b=id+'/b';
 const ca=id+'/clipA',cb=id+'/clipB';
 if(standby){
  define(id,[
   act(n+'按住 '+tip+' 锁舌','扶稳子板端白色插壳，压下锁舌使卡钩离开挡边。',cb,{[cb]:1}),
   act(n+'拔下 '+tip,'保持按压，握壳向机头水平退出，插头完全让开板边后松手。',b,{[pull]:1,[cb]:0}),
   act(n+'按住 '+source+' 锁舌','按住主板侧白色插头的锁舌。',ca,{[ca]:1}),
   act(n+'拔下 '+source,'捏住壳体垂直拔出，离座后松开锁舌。',a,{[lift]:1,[ca]:0}),
   act(n+'移开线束','确认两端完全脱开，再托住线身放到防静电工作区，按标号分组。',a,{},1)
  ],[
   act(n+'取回原线束','对照线标 '+source+' → '+tip+'，握住两端壳体，恢复原来的走向。',a,{},-1),
   act(n+'接回 '+source,'对正主板防呆筋，按入至锁扣回弹。',a,{[lift]:0}),
   act(n+'接回 '+tip,'对正原插座，沿板面推至止挡，确认插头平贴、锁舌回弹。',b,{[pull]:0})
  ]);
  continue;
 }
 const folded=cardLeads.includes(id);
 const color=folded?'白色':'蓝色',care=low?'请同伴水平托稳子板。':'';
 const exit=low?'垂直于底面向外':'沿板面向机头';
 const steps=define(id,[
  act(n+'拉带解锁 · '+tip,care+'核对 '+source+' 的线号，握稳插壳。捏住'+color+'拉带，'+exit+'拉到锁齿释放，保持拉力。切勿拉线身。',cb,{[cb]:1}),
  act(n+'拔下 '+tip,care+'保持拉带拉紧，捏住插壳，'+exit+'直退。插壳离座后松开拉带。',b,{[pull]:1,[cb]:0}),
  act(n+'拉带解锁 · '+source,'扶稳主板端插壳，抓住'+color+'拉带向上拉，直到卡齿退出。保持拉带张紧，勿提拉线身。',ca,{[ca]:1}),
  act(n+'拔下 '+source,'保持拉带拉紧，抓住插壳沿插座轴线垂直拔出，离座后松开拉带。',a,{[lift]:1,[ca]:0}),
  act(n+'移开线束',folded?'握住两端插壳，沿原来的弯折方向理出排线，避开邻线并保留 A、B 叠放顺序。':'确认两端完全脱开，再托住线身放到防静电工作区，按标号分组。',a,{},1)
 ],[
  act(n+'取回原线束',care+'对照线标 '+source+' → '+tip+(folded?'，按 A、B 叠放顺序理回折返段。':'，握住两端壳体，恢复原来的走向，保持弯曲半径。'),a,{},-1),
  act(n+'接回 '+source,'对正主板防呆筋，握住插壳垂直推入至锁齿回弹。拉带留在外侧，保持松弛。',a,{[lift]:0}),
  act(n+'接回 '+tip,care+(low?'子板仍须悬空。对准底面插座键位，垂直于板面推入插壳，确认两侧卡齿扣住，再理顺拉带。':'对正插座，沿板面推入插壳至止挡，确认锁齿回弹，拉带未被夹住。'),b,{[pull]:0})
 ]);
 for(const step of steps)if(step.key===ca||step.key===cb)step.button=n+'拉带解锁';
}
// WEEE §8. The S6 pair and S8 lead move with the tray.
// The AIOM lead stays on the motherboard until the tray is away.
// The standby lead runs below S4 as well as the S6 adapter. Use the
// same access rule in both directions and in the batch dependency graph.
function cardsOverLead(id){
 if(id==='wire-43')return ['nic-1','gpu-4'];
 const slot=Number(harness[+id.slice(5)-1].to.match(/S(\d+)/)?.[1]);
 return slot?['gpu-'+(slot>8?slot-4:slot)]:[];
}
function addBoardLessons(){
 const cards=Array.from({length:8},(_,i)=>'gpu-'+(i+1)),escalation=['cover-1',...(withRaid?raidService:[]),...arrayCards,'brace-1',...bridgeSet,...cards,'nic-1',...upperLeads];
 const out=ids=>ids.flatMap(id=>splitOps(id)),back=ids=>ids.slice().reverse().flatMap(id=>splitOps(id,false));
 const board=procedures.get('daughter-1').ops;
 const off=[...out(escalation),...board.slice(0,6),...out(lowerLeads),board[6]];
 const on=[...board.slice(7,9),...back(lowerLeads),...board.slice(9),...back(escalation)];
 const riser=procedures.get('riser-1').ops;
 lesson('battery','更换主板纽扣电池',batteryId,'移开扩展子板，释放 BT1 弹片，换装 CR2032',
   [...safety,...off,...procedures.get(batteryId).ops.map(a=>a.key===batteryKey+'pick'?
    {...a,title:'取用新 CR2032',label:'取用新 CR2032',text:'左侧旧电池单独留存，按当地规定回收。取右侧的新 CR2032，核对 3 V 和正极标记。'}:a),...on]);
 lesson('riser','拆装后置 I/O 转接板','riser-1','双绞线、COM、VGA 与 JSLOT1',
   [...safety,...riser.slice(0,4),...off,...out(aiomLeads),...riser.slice(4,20),...back(aiomLeads),...on,...riser.slice(20)]);
}
function looseMcio(state,w){
 return state.removed.has(w)||state.cursor[w]||['pull','lift','clipA','clipB'].some(k=>state.flags[w+'/'+k]);
}
function isMcioLead(id){return (withRaid||!['wire-10','wire-20'].includes(id))&&/^wire-(?:[1-9]|1[0-9]|20)$/.test(id)}
function serviceBlock(state,id){
 const off=k=>state.removed.has(k),k=currentOp(state)?.key||'',phase=currentOp(state)?.index??state.cursor[id]??0;
 if(captiveFanIds.includes(id)&&!currentOp(state)?.inspection){
  const host=harness[+id.slice(5)-1].device,step=state.cursor[host]||0;
  if(off(host)||step>1&&step<procedures.get(host).ops.length-1)
   return '风扇线固定在散热器上。先将 '+Dn(host)+' 放平并锁紧六颗弹簧螺钉，再接回主板。';
 }
 if(!currentOp(state)?.inspection){
  if(!withRaid&&id==='wire-42'&&k!=='wire-42/b'&&!off('wire-41'))return '请先移开 41 号 SATA 线。它经过 JF1 上方，挡住排线插头的拔出路径。';
  if(id==='wire-41'&&off(id)&&(off('wire-42')||state.flags['wire-42/lift']))return '先接好 42 号前面板排线的主板端，再恢复上方的 SATA 线。';
 }
 const arrayBlock=raidBlock(state,id);if(arrayBlock)return arrayBlock;
 const frameBlock=fanFrameBlock(state,id);if(frameBlock)return frameBlock;
 const fanBlock=fanLoomBlock(state,id);if(fanBlock)return fanBlock;
 const bpBlock=bpServiceBlock(state,id,phase);if(bpBlock)return bpBlock;
 const feedBlock=yServiceBlock(state,id,phase);if(feedBlock)return feedBlock;
 if(aiomLeads.includes(id)&&!off('daughter-1'))return '请先移走 PCIe 扩展子板。19 号 AIOM 排线接在下方的主板上，托起子板时仍不能拔插。';
 if(id==='riser-1'&&phase>=4&&phase<20){
  if(!off('daughter-1'))return '先移走上方的 PCIe 扩展子板，留出竖板上提空间。';
  if(aiomLeads.some(v=>!off(v)))return '先移开横跨竖板上方的 19 号 MCIO 线。';
 }
 if(isDataLoom(id)&&!currentOp(state)?.inspection){
  const op=currentOp(state),end=cableBySurface.get(op?.key);
  if(end&&op.flags?.[end.flag]&&!state.flags[end.catchKey])
   return pullStrap(id,end.catchKey.split('/')[1])?'先握稳插壳，拉动这个接头上的拉带解锁。':'先握稳插壳，压下这个接头的金属锁片。';
 }
 if(id===batteryId&&!off('daughter-1'))return '先移走 PCIe 扩展子板，露出主板机尾的 BT1 电池座。';
 if(id==='daughter-1'){
  if(off(batteryId)||state.cursor[batteryId])return '请先装好 BT1 纽扣电池，确认正极朝上且弹片扣牢。';
  if(phase===5&&!state.flags[daughterKey+'lock'])return '先扳起机尾中央锁柄，释放子板。';
  if(!off('brace-1'))return '请先拆除 GPU 固定横梁。';
  if(!off('nic-1'))return '请先拆除 S6 的 ConnectX-7 网卡。';
  for(let i=1;i<=8;i++)if(!off('gpu-'+i))return '请先拆除 H100 '+i+' 及其桥片。';
  for(const w of upperLeads)if(!off(w))return '请先拆下 '+w.slice(5).padStart(2,'0')+' 号线束，复核板面全部插头。';
  if((phase===6||phase===8)&&lowerLeads.some(w=>!off(w)))return '托稳子板，先断开并移走底面的 '+(withRaid?'20、09、10':'09')+' 号线。';
  if(off(id)&&aiomLeads.some(w=>looseMcio(state,w)))return '先接牢主板上的 19 号 AIOM 排线，确认两端均已锁紧，再装回上方的子板。';
  if(phase===9&&lowerLeads.some(w=>looseMcio(state,w)))return '水平托稳子板，先接牢 '+(withRaid?'10、09、20':'09')+' 号线的两端，确认底面锁齿回弹后再落板。';
  if(off('riser-1')||state.cursor['riser-1']>=5&&state.cursor['riser-1']<20)return '先装回后置 I/O 转接板并接好两根短线。';
 }
 if(/^(gpu|nic)-/.test(id)&&(off('daughter-1')||state.cursor['daughter-1']))return '先将扩展子板装回并锁定。';
 if(/^(gpu|nic)-/.test(id)&&off(id)){
   const needed=upperLeads.filter(w=>cardsOverLead(w).includes(id));
   const loose=needed.find(w=>off(w)||state.cursor[w]||state.flags[w+'/lift']||state.flags[w+'/pull']);
   if(loose)return '先接好 '+loose.slice(5).padStart(2,'0')+' 号线束的两端，装卡后会挡住插座。';
 }
 if(lowerLeads.includes(id)&&!currentOp(state)?.inspection){
  if(off('daughter-1'))return '请先取回扩展子板，在机箱上方水平托稳，露出底面插座。';
  if(!state.flags['daughter-1/prelift'])return '先卸四颗螺钉，扳起机尾中央锁柄，再保持整板水平，沿前缘四根直柱垂直上提。';

  // Free service can follow the same end-by-end order as a lesson. Only
  // carrying a braid requires the overlying braid to be wholly out of the way.
  const index=lowerLeads.indexOf(id),op=currentOp(state);
  const socket=op?.move?'':/\/(?:clipB|b)$/.test(k)?'/pull':'/lift';
  const side=socket==='/pull'?'的子板端':socket?'的主板端':'';
  if(op?.remove){
   const above=lowerLeads.slice(0,index).find(w=>!off(w)&&(!socket||!state.flags[w+socket]));
   if(above)return (socket?'先断开':'先移开')+'上层的 '+above.slice(5).padStart(2,'0')+' 号线'+side+'，再操作 '+id.slice(5).padStart(2,'0')+' 号线。';
  }else{
   const below=lowerLeads.slice(index+1).reverse().find(w=>off(w)||socket&&state.flags[w+socket]);
   if(below)return (socket?'先接好':'先放回')+'下层的 '+below.slice(5).padStart(2,'0')+' 号线'+side+'，再恢复 '+id.slice(5).padStart(2,'0')+' 号线。';
  }
 }
 if(upperLeads.includes(id)&&!currentOp(state)?.inspection){
   if(off('daughter-1')||state.cursor['daughter-1']||state.flags['daughter-1/prelift'])return '请先放平并锁定扩展子板。';
   for(const card of cardsOverLead(id))if(!onMat(state,card))
    return card==='nic-1'?'请先移走 S6 网卡，留出待机电源插头的操作空间。':'请先移除上方挡住插头的 H100 '+card.slice(4)+'。';
 }
 return null;
}
