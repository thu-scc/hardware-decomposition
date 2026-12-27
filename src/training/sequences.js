// Adjacent operations in ONE phase of a guided lesson. Keep the actual
// procedure objects for native pivots, reverse starts and exit mid-example.
// A pass is simultaneous. Consecutive passes wait for mechanical settlement.
function sequenceStep(passes,label,text,captions,button=label){
 const first=passes[0][0];
 return {...first,label,title:label,button,text,
  demo:{kind:'sequence',passes,captions:captions??passes.map(([a])=>a.label)}};
}

const fastenerZones={
 cover:'上盖两侧',brace:'GPU 横梁',gpu:'H100 挡板',drive:'SATA 托架底部',
 fanframe:'风扇架',daughter:'PCIe 子板',riser:'转接板支架',backplane:'背板',
 side:'背板支架侧面',foot:'背板支架底部',sink:'散热器'
};
function screwZone(op){
 if(!op||op.demo||!op.key?.includes('/bolt'))return;
 const kind=op.part.split('-')[0];
 if(kind==='bpframe')return /bolt[12]$/.test(op.key)?'side':'foot';
 if(fastenerZones[kind])return kind;
}
function screwSequence(zone,ops){
 const first=ops[0],out=first.remove,n=ops.length;
 if(zone==='sink'){
  const numbers=ops.map(a=>a.key.slice(-1)).join(' → ');
  const label=(out?'松开':'锁紧')+'散热器螺钉 × '+n;
  const text='按顶面编号 '+numbers+' 逐颗操作。'+first.text.slice(first.text.indexOf('。')+1);
  return sequenceStep(ops.map(a=>[a]),label,text,undefined,'按编号依次'+(out?'松开':'锁紧'));
 }
 const name=fastenerZones[zone],verb=out?'卸下':'装回';
 const label=verb+(/^[A-Z]/.test(name)?' ':'')+name+'螺钉 × '+n;
 const sample='示范 · '+first.label;
 // Finish the near face before moving around the case. The frame
 // admits two tools on one side. The beam holes are only 6.7 mm apart.
 if(n===4&&(zone==='brace'||zone==='fanframe')){
  const beam=zone==='brace';
  const passes=beam?ops.map(op=>[op]):[[first],[ops[1]],ops.slice(2)];
  const captions=passes.map(([op],i)=>i?op.label:sample);
  if(!beam)captions[2]='对侧上下两颗同步'+(out?'旋出':'旋入');
  return sequenceStep(passes,label,first.text+'先完成同侧另一颗，再转到对侧。',captions,
   '示范并'+verb+' 4 颗螺钉');
 }
 const rest=n===2?ops[1].label:'其余 '+(n-1)+' 颗同步'+(out?'旋出':'旋入');
 const notice=zone==='drive'&&!out?'复查螺头没有高出导轨。':'';
 return sequenceStep([[first],ops.slice(1)],label,first.text+'随后自动'+verb+'其余 '+(n-1)+' 颗。'+notice,
  [sample,rest],'示范并'+verb+' '+n+' 颗螺钉');
}

// Match exact runs of joint keys, not translated labels or numeric procedure
// indices. Never group across another component, a task split or a bank demo.
const lessonRuns={
 cover:[
  ['release track','按住双钮，向机尾滑开','同时按住两个按钮，平推上盖。锁舌滑出固定边后松手，遇阻先检查两侧螺钉和按钮。']
 ],
 gpu:[
  ['clip plug','解锁并拔出 H100 供电线'],
  ['plug clip','插回 H100 供电线并检查锁舌'],
  ['blankInA blankBoltA blankInB blankBoltB','装好两块补位挡板','先示范后窗 A。定位舌入槽，压平折耳，用原螺钉固定。后窗 B 同理，确认两块都不松动。'],
  ['blankBoltB blankB blankBoltA blankA','拆下两块补位挡板','先扶住 B 挡板，卸下原螺钉，再向上提离导槽。随后同样取下 A 挡板，按孔位保留螺钉。'],
  ['seat depth','垂直插回 H100 并检查深度']
 ],
 dimm:[
  ['rear front','打开内存两端卡扣','先向外翻开机尾侧白扣，再打开机头侧。确认两端完全释放后才能拔出内存。','锁定内存两端卡扣','依次扣住两端侧槽。确认卡扣等高，金手指均匀入槽。']
 ],
 drive:[
  ['release handle','释放并打开托架把手'],
  ['retainer1 retainer-1','掰开 U.2 托架的两枚蓝色卡扣','托住盘体，先操作左轨把手端，再操作接口端。捏住蓝色卡扣的斜纹端向外掰，让锁销退出侧孔。不要掰金属导轨。'],
  ['retainer-1 retainer1','扣回 U.2 托架的两枚蓝色卡扣','托稳盘体，先对准接口端侧孔，再对准把手端。逐个向内按回卡扣，检查两枚蓝色拨片贴合导轨。']
 ],
 fan:[['release grip','捏住释放片，提离风扇座']],
 raid:[['blankIn blankBolt','装入并固定 S8 空槽挡板'],['blankBolt blank','卸下 S8 空槽挡板']],
 nic:[['tab plug','拉环解锁并拔出 OSFP 插头'],
  ['blankIn blankBolt','装入并固定 S6 空槽挡板'],['blankBolt blank','卸下 S6 空槽挡板']],
 ocp:[
  ['tab1 plug1 bail1 optic1 tab2 plug2 bail2 optic2','拔下两路光纤和光模块','确认本端和对端光源都已关闭，勿直视光口或光纤端面。先按住 P1 双工 LC 弹片，握壳直拔，套上防尘帽。再翻开拉环抽出 SFP28 模块。P2 同理。'],
  ['bail2 cage2 jack2 bail1 cage1 jack1','装回两路光模块和光纤','核对原端口与 850 nm 多模规格。先将 P2 拉环合上，标签朝上推入光模块至锁紧。确认端面清洁，按原极性接回双工 LC。P1 同理。']
 ],
 riser:[
  ['tab1 plug1 tab2 plug2','断开 LAN1、LAN2 网线','按下 LAN1 插头弹片，握住插头直拔，勿拉线身。再用同样方法拔下 LAN2，按原端口标记。'],
  ['jack2 jack1','接回 LAN2、LAN1 网线','核对线签，先接回 LAN2，再接回 LAN1。让弹片对准缺口，推至卡住，轻拉确认。'],
  ['com vga','断开 COM 和 VGA 短线'],['vga com','接回 VGA 和 COM 短线']
 ],
 psu:[['handle release','提起拉环并按住电源释放片']],
 battery:[['press check','按下弹片侧边缘并复核极性']]
};
function orderedSequence(ops,label,text){
 const passes=[];
 for(const op of ops){
  // A final visual check shares the movement's caption and camera. Do not
  // advance the operator to a separate frame with no physical action.
  if(passes.length&&!op.move&&!Object.keys(op.flags).length)passes.at(-1).push(op);
  else passes.push([op]);
 }
 return sequenceStep(passes,label,text??ops.map(op=>op.text).join(''));
}

function cableRun(a){
 if(!a||a.demo)return;
 if(lowerLeads.includes(a.part))return 'under';
 if(aiomLeads.includes(a.part))return 'aiom';
 if(captiveFanIds.includes(a.part))return 'tails';
 if(['wire-41','wire-42','wire-43',...raidLeads].includes(a.part))return a.part;
}
function cableSequence(run,ops){
 const out=ops[0].remove,verb=out?'断开':'接回';
 if(ops.every(op=>op.portOnly)){
  if(run==='under'){
   const ids=[...new Set(ops.map(op=>op.part))];
   const label=verb+'子板底面线 '+ids.map(w=>w.slice(5).padStart(2,'0')).join('、');
   const ports='09 对应 P2-PCIe5A_VPP 与 S6 A'+(withRaid?'，10 对应 P2-PCIe5B 与 S6 B，20 对应 P1-PCIe5B 与 S8 A':'');
   const text='请同伴水平托稳子板。'+ports+'。主板端保持连接。'+(out?'拉紧拉带，握住插壳垂直拔出，理开插头，避开 BT1 电池。':(withRaid?'按 10、09、20 的顺序':'对准原插座，')+'从板底垂直插入，确认锁齿扣牢。');
   return ids.length===1?orderedSequence(ops,label,text):cableBankDemo(run,ids.map(id=>ops.filter(op=>op.part===id)),label,text);
  }
  if(run==='wire-43')return orderedSequence(ops,verb+' 43 号线的子板 STBY PWR 插头',
   ops.map(op=>op.text).join('')+'主板侧 JPW_STBY1 保持连接。');
  const header=ops.at(-1).label.replace(/^(\d+ · )?拔下 /,'');
  return orderedSequence(ops,verb+' '+header,ops.map(op=>op.text).join(''));
 }
 if(!withRaid&&raidLeads.includes(run)){
  const h=harness[+run.slice(5)-1];
  return orderedSequence(ops,verb+' '+run.slice(5)+' 号 NVMe 直连线',
   h.from+' → '+h.to+'。'+(out?'两端分别拉紧拉带，主板端垂直向上拔出，背板端向机尾平移退出。':'沿原路径布放，先插背板端，再垂直压入主板端。'));
 }
 const [name,text]={
  under:!withRaid?['子板底面线 09','保持子板水平悬空。09 号线连接 P2-PCIe5A_VPP 和 S6 A。'+(out?'拉紧拉带，先拔子板端，再拔主板端。':'先接回主板端，再对正底面插座，垂直压入。')]:['子板底面线 '+(out?'20、09、10':'10、09、20'),
   '请同伴始终水平托稳子板。09 对应 P2-PCIe5A_VPP 与 S6 A，10 对应 P2-PCIe5B 与 S6 B，20 对应 P1-PCIe5B 与 S8 A。'+
   (out?'先拔完三只子板底面插头，再拔三只主板插头。各端拉紧拉带，握壳直退。全部脱开后按 20、09、10 依次理出。':'按 10、09、20 依次布线。先接好三只主板插头，再从板底垂直插紧三只子板插头。拉带留在外侧，全部锁定后再落板。')],
  aiom:['AIOM 信号线 19',
   '19 号线连接 P1-PCIe5A_VPP 与 JMCIO-RA1。移走 PCIe 子板，露出 JMCIO-RA1 和理线通道。'+
   (out?'各端先拉紧拉带，再握壳拔出。先拔 RA 端，再拔 P1 端。':'理顺排线，依次接回 P1 端和 RA 端，确认卡齿扣住。')],
  tails:['FAN9 和 FAN10 引线',out?'确认风扇停转，分别握住插壳垂直拔出。引线另一端留在散热器上。':'核对 FAN10、FAN9 的导向筋，分别垂直压入，检查线缆避开叶轮。'],
  'wire-41':['41 号 SATA 线',out?'从背板端开始，再到主板端。每端按住锁片、握壳拔出，最后移走线束。':'按原路径放回线束。先插主板端，再插背板端，两端都要确认锁片回弹。'],
  'wire-42':['42 号前面板排线',ops.map(op=>op.text).join('')],
  'wire-44':['44 号 U.2 数据线',out?'在 J17 压下锁片并握壳拔出，再拉紧背板 MCIO 拉带，拔下 00–01 端插头。':'沿原路径布线，先接背板 NVMe 00–01，再接阵列卡上层 J17。检查锁片回弹。'],
  'wire-45':['45 号 SAS 上行线',out?'逐端压下锁片，握壳拔出 J18 和扩展器上行 A、B 两支。按线签区分两端。':'先按线签接回扩展器上行 B、A 两支，再插入阵列卡下层 J18。检查三处锁片回弹。'],
  'wire-43':['43 号待机供电线',ops.map(op=>op.text).join('')]
 }[run];
 const label=verb+(run==='under'?'':' ')+name;
 if(run==='under'&&withRaid){
  const items=[...new Set(ops.map(op=>op.part))].map(id=>ops.filter(op=>op.part===id));
  return cableBankDemo(run,items,label,text);
 }
 return orderedSequence(ops,label,text);
}
function compactOperations(steps){
 const result=[];
 for(let i=0;i<steps.length;){
  const first=steps[i],zone=screwZone(first),cable=cableRun(first);
  if(zone||cable){
   let j=i+1;
   while(j<steps.length&&steps[j].remove===first.remove&&
    (zone?steps[j].part===first.part&&screwZone(steps[j])===zone:cableRun(steps[j])===cable))j++;
   const ops=steps.slice(i,j);
   result.push(ops.length===1?first:zone?screwSequence(zone,ops):cableSequence(cable,ops));i=j;continue;
  }
  let match;
  if(!first.demo)for(const [pattern,label,text,back,backText] of lessonRuns[first.part.split('-')[0]]??[]){
   const keys=pattern.split(' '),ops=steps.slice(i,i+keys.length);
   if(keys.every((key,n)=>ops[n]?.part===first.part&&!ops[n].demo&&ops[n].remove===first.remove&&ops[n].key?.endsWith('/'+key))){
    match=orderedSequence(ops,first.remove?label:back??label,first.remove?text:backText??text);
    i+=keys.length;break;
   }
  }
  if(match)result.push(match);
  else{result.push(first);i++}
 }
 return result;
}
