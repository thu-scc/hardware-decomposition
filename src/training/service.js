// In free service, removing the actual loom requires releasing both ends.
const cardLeads=harness.filter(w=>w.type==='signal'&&!w.below).map(w=>w.id);
const lowerLeads=withRaid?['wire-20','wire-9','wire-10']:['wire-9'],upperLeads=[...cardLeads,'wire-43'];
const standbyPort='wire-43/pull',aiomLeads=['wire-19'];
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
   act(n+'移开线束','确认两端完全脱开，再托住线身放到防静电工作区，按标号分组。',id+'/grip',{},1)
  ],[
   act(n+'取回原线束','对照线标 '+source+' → '+tip+'，握住两端壳体，恢复原来的走向。',id+'/grip',{},-1),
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
// Resolve the physical end from the operation, including its latch. Some
// whole-loom actions share a camera target with the first plug.
function serviceLeadEnd(op){
 if(!op||op.move)return '';
 const name=(typeof op==='string'?op:op.key)?.split('/').at(-1);
 return ['a','clipA','lift'].includes(name)?'lift':['b','clipB','pull'].includes(name)?'pull':'';
}
function cardsOverLead(id,op){
 const end=serviceLeadEnd(op);
 // STBY PWR exits towards the front. Only the vertical JPW_STBY1
 // connection and the loom itself have to pass under the fourth card.
 if(id==='wire-43')return end==='pull'?[]:['gpu-4'];
 if(!cardLeads.includes(id))return [];
 // The motherboard edge is screened by the next folded return. The GPU
 // over the far receptacle is a separate constraint at the other end.
 if(end==='lift')return [];
 const slot=harness[+id.slice(5)-1].slot;
 return slot?['gpu-'+(slot>8?slot-4:slot)]:[];
}
// A tray-side connector, a motherboard plug and carrying the entire
// harness have different clearances. The same facts feed the action DAG
// and the free-service checks in both directions.
function leadAccess(id,op){
 const end=serviceLeadEnd(op),cards=cardsOverLead(id,op);
 if(cardLeads.includes(id)){
  const n=Number(id.slice(5)),rank=n%10;
  const above=end!=='pull'&&rank<8?['wire-'+(n+1)]:[];
  const below=!end&&rank>1?['wire-'+(n-1)+'/lift']:[];
  return {end,board:end==='pull'?'fixed':'',cards,above,below};
 }
 const layer=lowerLeads.indexOf(id),under=layer>=0&&end!=='lift';
 const board=end==='lift'?'':under?'supported':aiomLeads.includes(id)?'away':end==='pull'&&id==='wire-43'?'fixed':'';
 const port=w=>end?w+'/'+end:w;
 const above=under?lowerLeads.slice(0,layer).map(port):[];
 const below=under?lowerLeads.slice(layer+1).reverse().map(port):[];
 const crossing=!end&&aiomLeads.includes(id)?'riser-1':'';
 return {end,board,cards,above,below,crossing};
}
// These paths cross only when the entire loom is lifted. The two
// sockets on 19 and the three plugs of each Y cable move independently.
function crossingBraids(id){
 if(aiomLeads.includes(id))return lowerLeads;
 if(!yLeads.includes(id))return [];
 const n=+id.slice(5);
 return lowerLeads.filter(w=>w==='wire-20'?n>=25:w==='wire-10'?n<=24:n===23||n===24);
}
function leadAccessBlock(s,id,op){
 const {board,cards,above,below,crossing}=leadAccess(id,op);
 const away=s.removed.has('daughter-1');
 if(cardLeads.includes(id)){
  if(op.move&&!away&&!daughterAnchored(s))return '先将扩展子板放平并锁定，或移至工作台，再取放整根排线。';
  const over=above.find(w=>!onMat(s,w));
  if(over)return '先移开上层 '+over.slice(5).padStart(2,'0')+' 号排线。只拔下插头时，折返段仍挡住主板端。';
  if(!op.remove&&below.length){
   const [under]=below[0].split('/');
   if(onMat(s,under)||s.flags[below[0]])return '先放回下层 '+under.slice(5).padStart(2,'0')+' 号排线并接好主板端，再覆盖折返段。';
  }
 }
 if(board==='away'&&!away)return '先移走 PCIe 扩展子板，露出 19 号线的 JMCIO-RA1 端和理线通道。';
 // Routing across JSLOT1 would immediately prevent the riser from
 // seating. The two sockets themselves are independent of the riser.
 if(crossing&&!op.remove&&s.removed.has(crossing))return '先将后置 I/O 转接板压入 JSLOT1，再布回横跨插槽的 19 号 MCIO 线。';
 if(board==='supported'){
  if(away&&!op.move)return '请先取回扩展子板，在机箱上方水平托稳，露出底面插座。';
  if(!away&&!s.flags['daughter-1/prelift'])return '先卸四颗螺钉，扳起机尾中央锁柄，再保持整板水平，沿前缘四根直柱垂直上提。';
  const missing=(op.remove?above:below).find(token=>{
   const [wire,end]=token.split('/');
   const free=s.removed.has(wire)||!!(end&&s.flags[token]);
   return free!==op.remove;
  });
  if(missing){
   const [wire,end]=missing.split('/');
   const verb=op.remove?(end?'先断开':'先移开')+'上层的 ':(end?'先接好':'先放回')+'下层的 ';
   return verb+wire.slice(5).padStart(2,'0')+' 号线'+(end?'的子板端':'')+'，再操作 '+id.slice(5).padStart(2,'0')+' 号线。';
  }
 }
 if(board==='fixed'&&!daughterAnchored(s))return '请先放平并锁定扩展子板。';
 const card=cards.find(k=>!onMat(s,k));
 if(card)return '请先移除上方挡住插头的 H100 '+card.slice(4)+'。';
}
// Restoring a card must leave no unfinished work underneath its slot.
// An unplugged end in another service area remains independently accessible.
function coveredLead(s,id,card){
 if(s.removed.has(id))return cardsOverLead(id).includes(card);
 return cableByPart.get(id).some(e=>(s.flags[e.flag]||s.flags[e.catchKey])&&cardsOverLead(id,e.flag).includes(card));
}
function looseBoardEnd(s,id){
 return s.removed.has(id)||s.flags[id+'/pull']||s.flags[id+'/clipB'];
}
// The underside is reachable only during these two supported strokes.
// Point at the first unfinished socket in the actual layer order, even
// after a lesson exit or a manual change to just one end. A separate
// pick changes the view. It never operates a plug on the user's behalf.
function undersideChoice(s){
 const board='daughter-1',id=s.selected,index=s.cursor[board];
 if(s.step!==null||s.solo||s.exploded||s.patch||s.busy||s.fastKey||
    !s.flags[daughterKey+'prelift']||s.removed.has(board)||
    index!==6&&index!==9||id!==board&&!lowerLeads.includes(id))return;
 const back=index===9;
 const next=(back?lowerLeads.slice().reverse():lowerLeads).find(k=>
   back?looseBoardEnd(s,k):!s.removed.has(k)&&!s.flags[k+'/pull']);
 if(!next)return id===board?null:{id:board,label:back?'回到子板 · 沿直柱落板':'回到子板 · 移至工作台'};
 // Pick an absent loom at its own workbench pocket. The socket is
 // a valid focus target only once that particular loom is routed.
 if(s.removed.has(next))return id===next?null:{id:next,label:'定位桌上的 '+next.slice(5).padStart(2,'0')+' 号线'};
 const flag=next+'/pull';
 if(id===next&&s.cableEnd===flag&&!s.blocked)return;
 return {id:next,flag,label:'查看 '+next.slice(5).padStart(2,'0')+' 号线子板端'};
}
function addBoardLessons(){
 const cards=Array.from({length:8},(_,i)=>'gpu-'+(i+1)),escalation=[...arrayCards,'brace-1',...bridgeSet,...cards,'nic-1'];
 const out=ids=>ids.flatMap(id=>splitOps(id)),back=ids=>ids.slice().reverse().flatMap(id=>splitOps(id,false));
 const board=procedures.get('daughter-1').ops;
 const host=withRaid?hostPorts:[],top=upperLeads.map(w=>socketJobs.get(w+'/pull'));
 // Only riser work removes 19 from below the braids. Save the
 // motherboard plugs and routes during a battery replacement.
 const sockets=lowerLeads.map(w=>socketJobs.get(w+'/pull'));
 const off=full=>[...out(['cover-1']),...portSteps(host,true),...out(escalation),...portSteps(top,true),...portSteps(parkJobs,true),...board.slice(0,6),...(full?out(lowerLeads):portSteps(sockets,true)),board[6]];
 const on=full=>[...board.slice(7,9),...(full?back(lowerLeads):portSteps(sockets,false)),...board.slice(9),...portSteps(parkJobs,false),...portSteps(top,false),...back(escalation),...portSteps(host,false),...back(['cover-1'])];
 const riser=procedures.get('riser-1').ops;
 lesson('battery','更换主板纽扣电池',batteryId,'移开扩展子板，释放 BT1 弹片，换装 CR2032',
   [...safety,...off(false),...procedures.get(batteryId).ops.map(a=>a.key===batteryKey+'pick'?
    {...a,title:'取用新 CR2032',label:'取用新 CR2032',text:'左侧旧电池单独留存，按当地规定回收。取右侧的新 CR2032，核对 3 V 和正极标记。'}:a),...on(false)]);
 lesson('riser','拆装后置 I/O 转接板','riser-1','双绞线、COM、VGA 与 JSLOT1',
   [...safety,...riser.slice(0,4),...off(true),...out(aiomLeads),...riser.slice(4,20),...back(aiomLeads),...on(true),...riser.slice(20)]);
}
function looseMcio(state,w){
 return state.removed.has(w)||state.cursor[w]||['pull','lift','clipA','clipB'].some(k=>state.flags[w+'/'+k]);
}
function isMcioLead(id){return (withRaid||!['wire-10','wire-20'].includes(id))&&/^wire-(?:[1-9]|1[0-9]|20)$/.test(id)}
// Four through-holes are accessible through four different H100 slots.
// The rear latch and the locating posts still hold a partially unbolted
// board. Do not close a particular slot over its own missing screw.
const daughterBoltSlots=['gpu-4','gpu-6','gpu-1','gpu-8'];
function daughterBoltCard(op){
 const key=typeof op==='string'?op:op?.key;
 return /^daughter-1\/bolt[1-4]$/.test(key)?daughterBoltSlots[Number(key.at(-1))-1]:'';
}
function daughterAnchored(s){
 return !s.removed.has('daughter-1')&&!s.flags[daughterKey+'prelift']&&!s.flags[daughterKey+'lock'];
}
function serviceBlock(state,id){
 const off=k=>state.removed.has(k),k=currentOp(state)?.key||'',phase=currentOp(state)?.index??state.cursor[id]??0;
 if(captiveFanIds.includes(id)&&!currentOp(state)?.inspection){
  const host=harness[+id.slice(5)-1].device,step=state.cursor[host]||0;
  if(off(host)||step>1&&step<procedures.get(host).ops.length-1)
   return '风扇线固定在散热器上。先将 '+Dn(host)+' 放平并锁紧六颗弹簧螺钉，再接回主板。';
 }
 if(!currentOp(state)?.inspection){
  // The frame masks the gripping faces of JP1. The motherboard
  // header at the other end has a separate access path.
  if(k==='wire-42/b'&&!off(fanFrameId))return '先移开风扇架，留出握住 TB826 上 JP1 插壳的空间。';
  if(k===panelCarry&&!off(fanFrameId))return '请先移开风扇架，留出 42 号前面板排线整束取放的通道。';
  if(withRaid&&k===panelCarry&&!off('wire-44'))return '先移开 44 号 U.2 线束，给 42 号排线的 JP1 插壳让出转向空间。';
  if(withRaid&&id==='wire-44'&&currentOp(state)?.move===-1&&off('wire-42'))
   return '先把 42 号前面板排线放回理线通道，再铺设上方的 44 号 U.2 线束。';
  if(id===fanFrameId&&off(id)&&off('wire-42'))return '先把 42 号前面板排线放回理线通道，再托回风扇架。';
  if(id===fanFrameId&&off(id)&&state.flags['wire-42/pull'])return '先接回 42 号排线的 JP1 端，再托回风扇架。';
  if(!withRaid&&id==='wire-42'&&k!=='wire-42/b'&&!off('wire-41'))return '请先移开 41 号 SATA 线。它经过 JF1 上方，挡住排线插头的拔出路径。';
  if(id==='wire-41'&&off(id)&&(off('wire-42')||state.flags['wire-42/lift']))return '先接好 42 号前面板排线的主板端，再恢复上方的 SATA 线。';
 }
 const arrayBlock=raidBlock(state,id);if(arrayBlock)return arrayBlock;
 const frameBlock=fanFrameBlock(state,id);if(frameBlock)return frameBlock;
 const fanBlock=fanLoomBlock(state,id);if(fanBlock)return fanBlock;
 const bpBlock=bpServiceBlock(state,id,phase);if(bpBlock)return bpBlock;
 const feedBlock=yServiceBlock(state,id);if(feedBlock)return feedBlock;
 if(currentOp(state)?.move){
  const over=crossingBraids(id).find(w=>!off(w));
  if(over)return '先移开上方的 '+over.slice(5).padStart(2,'0')+' 号线束，再取放 '+id.slice(5)+' 号整线。';
  if(off(id)&&lowerLeads.includes(id)){
   const under=[...aiomLeads,...yLeads].find(w=>off(w)&&crossingBraids(w).includes(id));
   if(under)return '先放回下方的 '+under.slice(5)+' 号线束，再布放 '+id.slice(5).padStart(2,'0')+' 号线。';
  }
 }
 if((isMcioLead(id)||id==='wire-43')&&!currentOp(state)?.inspection){
  const issue=leadAccessBlock(state,id,currentOp(state));if(issue)return issue;
 }
 if(jumperIds.includes(id)&&!onMat(state,'riser-1'))
  return '先拔下板端插头并提走后置 I/O 转接板，再从机尾拆装整根短线。';
 if(id==='riser-1'&&phase>=4&&phase<20){
  const loose=jumperIds.find(j=>off(j)||state.cursor[j]);
  if(k==='riser-1/seat'&&loose)return '先装回 '+jumperPort(loose)+' 插座和短线，锁紧两颗后窗六角螺柱。';
  if(!off('daughter-1'))return '先移走上方的 PCIe 扩展子板，留出竖板上提空间。';
  if(phase>=6&&phase<18&&aiomLeads.some(v=>!off(v)))return '先移开横跨竖板上方的 19 号 MCIO 线。';
 }
 if(isDataLoom(id)&&!currentOp(state)?.inspection){
  const op=currentOp(state),end=cableBySurface.get(op?.key);
  if(end&&op.flags?.[end.flag]&&!state.flags[end.catchKey])
   return pullStrap(id,end.catchKey.split('/')[1])?'先握稳插壳，拉动这个接头上的拉带解锁。':'先握稳插壳，压下这个接头的金属锁片。';
 }
 if(id===batteryId&&!off('daughter-1'))return '先移走 PCIe 扩展子板，露出主板机尾的 BT1 电池座。';
 if(id==='daughter-1'){
  const above=daughterBoltCard(currentOp(state));
  if(above)return onMat(state,above)?null:'先移开正上方的 H100 '+above.slice(4)+'，露出这颗子板螺钉。';
  if(off(batteryId)||state.cursor[batteryId])return '请先装好 BT1 纽扣电池，确认正极朝上且弹片扣牢。';
  if(phase===5&&!state.flags[daughterKey+'lock'])return '先扳起机尾中央锁柄，释放子板。';
  if(!off('brace-1'))return '请先拆除 GPU 固定横梁。';
  if(!off('nic-1'))return '请先拆除 S6 的 ConnectX-7 网卡。';
  for(let i=1;i<=8;i++)if(!off('gpu-'+i))return '请先拆除 H100 '+i+' 及其桥片。';
  for(const w of cardLeads)if(!off(w)&&!state.flags[w+'/pull'])return '先拔下 '+w.slice(5).padStart(2,'0')+' 号 PCIe 排线的子板端，主板端可留在原位。';
  if(!off('wire-43')&&!state.flags[standbyPort])return '先拔下 43 号线的子板 STBY PWR 插头，主板端可留在原位。';
  if((phase===6||phase===8)&&lowerLeads.some(w=>!off(w)&&!state.flags[w+'/pull']))return '托稳子板，先断开底面的 '+(withRaid?'20、09、10':'09')+' 号线的子板端。';
  if(off(id)&&aiomLeads.some(w=>looseBoardEnd(state,w)))return '先接牢 19 号 AIOM 排线的 JMCIO-RA1 端，再装回上方的子板。';
  if(phase===9&&lowerLeads.some(w=>looseBoardEnd(state,w)))return '水平托稳子板，先接牢 '+(withRaid?'10、09、20':'09')+' 号线的子板端，确认底面锁齿回弹后再落板。';
  if(off('riser-1')||state.cursor['riser-1']>=5&&state.cursor['riser-1']<20)return '先装回后置 I/O 转接板并接好两根短线。';
 }
 if(/^(gpu|nic)-/.test(id)&&!daughterAnchored(state))return '先将扩展子板装回并锁定。';
 if(/^(gpu|nic)-/.test(id)&&off(id)){
  const slot=daughterBoltSlots.indexOf(id);
  if(slot>=0&&state.flags[daughterKey+'bolt'+(slot+1)]&&k===id+'/seat')
   return '先装回下方的子板 '+(slot+1)+' 号螺钉，装卡后会挡住螺孔。';
  const loose=upperLeads.find(w=>coveredLead(state,w,id));
  if(loose)return '先接好 '+loose.slice(5).padStart(2,'0')+' 号线在卡下的插头，装卡后会挡住插座。';
 }
 return null;
}
