function yh(kind,id=''){
 let key=kind==='backplane'&&withRaid?'raidBackplane':kind;
 if(kind==='jumper')key=id==='jumper-2'?'vga':'com';
 if(kind==='wire'&&id){
  const h=harness[+id.split('-')[1]-1];
  key=({array:h.branch?'raidSas':'raidNvme',storage:'storage',standby:'standby',control:'panel',power:'power',fan:'cooling'})[h.type]??'wire';
  if(h.direct)key='direct'+id.slice(5);
  if(h.type==='fan'&&!h.device)key='fanLoom';
  if(h.type==='power'&&!h.device)key='bpFeed';
  if(h.type==='aiom'||h.below)key='longMcio';
 }
 if(kind==='drive'&&id){
  const slot=+id.split('-')[1]-1;
  key=isNvmeBay(slot)?'drive':'sata';
  if(!driveLoaded(slot))key+='Empty';
 }
 return '<img class="hardware" alt="" draggable="false" width="320" height="224" src="'+modelThumbs[key]+'">';
}
const $_ = {
  compass:
    '<circle cx="12" cy="12" r="9.3"/><path d="m16.8 7.2-3 6.6-6.6 3 3-6.6z"/>',
  course: '<path d="m2 9 10-5 10 5-10 5zm4 2.2V17q6 5 12 0v-5.8M22 9v7"/>',
  reset: '<path d="M3.5 10a8.5 8.5 0 1 1 2 8M3.5 4.5V10H9"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  contract: '<path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/>',
  help: '<circle cx="12" cy="12" r="9.3"/><path d="M9.5 9a2.6 2.6 0 1 1 4.3 2c-1.2 1-1.8 1-1.8 2.5m0 3v.1"/>',
  server:
    '<path d="M3 11.5 5.6 6A2 2 0 0 1 7.4 5h9.2a2 2 0 0 1 1.8 1L21 11.5M6.5 15h.1m3 0h.1m5 0h3"/><rect x="2.5" y="11" width="19" height="8" rx="2"/>',
  rack: '<rect x="5" y="2.5" width="14" height="19" rx="1.5"/><path d="M5 9h14M5 15h14M8.5 6h.1m-.1 6h.1m-.1 6h.1"/>',
  cube: '<path d="m12 2.2 8.6 4.9V17L12 21.8 3.4 17V7.1zM3.7 7.3 12 12l8.3-4.7M12 12v9.6"/>',
  front:
    '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6 12h12m-8-4-4 4 4 4"/>',
  rear: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6 12h12m-4-4 4 4-4 4"/>',
  top: '<path d="M4 4v16h16V4H4Zm8 3v10m-4-4 4 4 4-4"/>',
  layers:
    '<path d="m2.5 7.5 9.5-5 9.5 5-9.5 5zM2.5 12l9.5 5 9.5-5m-19 4.5 9.5 5 9.5-5"/>',
  label:
    '<path d="M5.5 12.5V5.6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5.8a2 2 0 0 1-2 2h-9L5 18.5"/><path d="M10 8.5h7"/><circle cx="4.5" cy="19.5" r="1.9"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  fit: '<path d="M3 9V5a2 2 0 0 1 2-2h4m6 0h4a2 2 0 0 1 2 2v4m0 6v4a2 2 0 0 1-2 2h-4m-6 0H5a2 2 0 0 1-2-2v-4"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
  focus:
    '<circle cx="12" cy="12" r="7.75"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v4m10 6h-4m-6 10v-4M2 12h4"/>',
  drag: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 2v9H5v-1q0-7 7-8" fill="currentColor"/>',
  pan: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 2v9h7v-1q0-7-7-8" fill="currentColor"/>',
  scroll:
    '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4" stroke-width="2.8"/>',
  keyboard:
    '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M9 15h6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m5 12 4.6 4.8L19 7.2"/>',
  right: '<path d="m9.5 6 6 6-6 6"/>',
  back: '<path d="m14.5 6-6 6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  remove:
    '<path d="M12 15V3M7 8l5-5 5 5M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  install:
    '<path d="M12 3v12m-5-5 5 5 5-5M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  tip: '<path d="M9.5 20.5h5M9 16.5c0-3-3.7-3.5-3.7-8a6.7 6.7 0 0 1 13.4 0c0 4.5-3.7 5-3.7 8Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 8v.1m0 3.8V16"/>',
};
function Te(n) {
  return `<svg aria-hidden="true" class="icon icon-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${$_[n]}</svg>`;
}
const Z_ = Nr.reduce((n, t) => n + t.count, 0),
  Sh = (n) => String(n).padStart(2, "0");
function Eh(n) {
  if(n.ids)return n.ids;
  return Array.from({ length: n.count }, (t, e) => `${n.kind}-${e + 1}`);
}
function j_(n) {
  const display=n.batchMotion?.before||n,overview=n.table&&!n.nearWork&&!n.batchMotion;
  const t = Nr.map((e) => {
    const n=display;
    const i = Eh(e).filter(r=>onMat(n,r)),align=Eh(e).find(r=>n.removed.has(r)&&!onMat(n,r)||!n.removed.has(r)&&pendingMount(n,r)),
      stored=i.length===1?partStatus(n,i[0]):i.length+' 件'+(i.some(id=>remainingPieceWork(n,id))?'已取出':'已拆下'),
      s =
        i.length === 0
          ? (align?`<small class="removed">${partStatus(n,align)}</small>`:"")
          : `<small class="removed">${stored.replace(/^已取出，/,'')}</small>`;
    return `<button class="part-row" data-part="${i[0] ?? align ?? e.kind + "-1"}"
      aria-label="${e.name}，共 ${e.count} 件${i.length ? "，"+stored : align?"，"+partStatus(n,align):""}"
      title="查看${e.name}（共 ${e.count} 件）">
      ${yh(e.kind,i[0])}
      <span class="part-caption">
        <strong>${e.name}${s}</strong>
        <span class="spec">${e.spec}</span>
      </span>
      <span class="quantity">× ${e.count}</span>${Te("right")}
    </button>`;
  }).join("");
  return `<div class="panel-head">
      <h2>部件清单</h2><div class="table-head"><button id="table-view" ${n.rack&&!rackWorkbench(n)?'hidden':''} aria-pressed="${!!overview}">${overview?'机箱近景':'桌面总览'}</button><span class="summary" title="含两条随散热器移动的固定引线">${Nr.length} 类 · ${Z_} 件</span></div>
    </div>
    <div class="part-list">${n.rack&&!n.exploded?'<button class="rack-patch" data-plug="lan1/far">'+Te('layers')+'机柜线缆<span>9 路 · 两端插拔</span>'+Te('right')+'</button>':''}${n.rack?fastRailEntry(n):batchBar(n)}${t}</div>
    <div class="lesson-invite">
      <div>
        <h3>拆装训练</h3>
        <p>${lessons.size} 项维修任务，按需练习</p>
        <button class="primary" id="start">选择任务${Te("arrow")}</button>
      </div>
    </div>`;
}
function actionIcon(a,back){
 const label=a?.label||'';
 if(a?.check||/^(确认|检查|复核|核对|查看|识别|清除)/.test(label))return 'check';
 if(/^(取下|拆|卸|拔|抽|松开|取出|移开|拉出|提起|旋出|抬起)/.test(label))return 'remove';
 if(/^(装|插|接|推|拧紧|锁紧|扣回|盖|压入|放回|放入|压紧|合上|复位|将.*(?:装回|放回|压入|推入))/.test(label))return 'install';
 return (a?.move?a.move<0:a?.remove!==undefined?!a.remove:back)?'install':'remove';
}
function bh(n) {
  if(n.batchMotion?.single)return `<div class="actions">
    <div class="batch-range"><strong>正在${n.batchMotion.finish?.label??(n.batchMotion.install?'装回':'拆下')} · ${Dn(n.selected)}</strong></div>
    <progress id="batch-progress" aria-label="当前部件拆装进度" max="1" value="0"></progress>
    <div id="batch-names" role="status">准备操作</div>
  </div>`;
  if(n.solo)return `<div class="actions"><div><button class="secondary" id="focus">${Te("focus")}居中</button><button class="primary" id="isolate">${Te("back")}${n.benchChoice?"返回桌面":"返回装配位置"}</button></div></div>`;
  if(es(n.selected)?.fixed && es(n.selected).kind!=="wire" && n.step===null)return `<div class="actions"><div><button class="secondary" id="focus">${Te("focus")}定位</button><button id="separate" class="primary">${Te("layers")}${n.exploded?"合并视图":"分解视图"}</button></div></div>`;
  const t = n.selected,
    e = n.step === null ? null : An[n.step],
    i = n.removed.has(t),
    s = i ? "装回" : "拆下",
    o =
      e && e.part !== t
        ? `<button class="primary" data-part="${e.part}">${Te("focus")}${e.returnLabel??"选择"+Dn(e.part)}</button>`
        : `<button id="toggle" class="primary" ${n.blocked||n.busy||n.exploded ? "disabled" : ""}>
        ${Te(actionIcon(currentOp(n),i))}${currentOp(n)?.button ?? currentOp(n)?.label ?? s+(e ? Dn(t) : "部件")}
      </button>`;
  const plan=piecePlan(n),{install,finish,reason}=plan??{};
  const warning=(text,scope='')=>text?`<p class="warning">${Te("info")}${scope}${text}</p>`:'';
  const shared=reason===n.blocked;
  const mainWarning=plan?warning(reason,shared?'':'整件操作 · '):warning(n.blocked);
  const stepWarning=plan&&!shared?warning(n.blocked,'逐步操作 · '):'';
  const title=finish?.label?finish.label+' · '+selectedPartName(n,t):'只'+(install?'装回':'拆下')+Dn(t)+'，按顺序完成本件操作';
  const single=plan?`<button id="single-part" class="primary" ${reason||n.busy?"disabled":""}
    title="${title}">${Te(finish?.icon??(install?'install':'remove'))}${finish?.label??(install?'装回原位':'拆下此件')}</button>`:'';
  return `<div class="actions">${mainWarning}
    <div>
      <button id="focus" class="secondary" title="定位所选部件 (F)">${Te("focus")}定位</button>
      ${single||o}
    </div>
    ${single?stepWarning+`<div class="piece-step"><span>逐步操作</span>${o}</div>`:''}
  </div>`;
}
function pendingMount(n,id){
 const f=n.flags;
 if(id==='cover-1'){
  if(f['lid/slide'])return '待就位';
  if(f['lid/release']||f['lid/release2'])return '按钮已按下';
  if(f['lid/bolt-1']||f['lid/bolt1'])return '待固定';
 }
 if(id.startsWith('psu-')&&f[id+'/engage'])return '待就位';
 if(/^(fan|psu)-/.test(id)&&f[id+'/release'])return '释放片已按下';
 if(id.startsWith('psu-')&&f[id+'/handle'])return '拉环打开';
 if(id.startsWith('drive-')&&(n.flags[id+'/handle']||n.flags[id+'/slide']))return '待锁定';
 if(intakeIds.includes(id)&&(f[id+'/left']||f[id+'/right']))return '弹片已按下';
 if(id.startsWith('dimm-')&&(n.flags[id+'/rear']||n.flags[id+'/front']))return '待锁定';
 if(n.flags[id+'/prelift'])return '已托起';
 if(n.flags[id+'/clear']||n.flags[id+'/guide'])return '待就位';
 if(id===batteryId&&n.flags[id+'/clip'])return '电池已弹起';
 if(id===batteryId&&n.flags[id+'/tilt'])return '待压平';
 if(id===batteryId&&n.cursor[id]===5)return '待复核';
 if(n.flags[id+'/lock']&&id==='daughter-1')return '待锁定';
 if(id.startsWith('gpu-')&&n.cursor[id]>=procedures.get(id).split&&
    (f[id+'/bolt-1']||f[id+'/bolt1'])&&missingGpuBridge(n,+id.slice(4)))return '待装桥';
 if(n.cursor[id]&&Object.keys(n.flags).some(k=>n.flags[k]&&k.startsWith(id+'/bolt')))return '待固定';
 if(id===inletId&&f[inletKey])return f[inletRouteKey]?'已收线':'主板端已拔';
 if(id.startsWith('wire-')){
  if(isDataLoom(id)&&(f[id+'/clipA']||f[id+'/clipB']||f[id+'/clipC']))return '已解锁';
  const host=harness[+id.slice(5)-1].device;
  if(f[id+'/lift']||f[id+'/pull']||f[id+'/liftA']||f[id+'/liftB']||host&&f[host+'/plug'])return '已断开';
  if(f[id+'/lock/b'])return '待固定';
  if(f[id+'/clipA']||f[id+'/clipB']||host&&f[host+'/clip'])return '已解锁';
 }
 if(/^(sink|gpu)-/.test(id)&&f[id+'/plug'])return '待接线';
 if(f[id+'/clip']||f[id+'/tab']||f[id+'/tab1']||f[id+'/tab2'])return '已解锁';
 if(id==='ocp-1'&&(f[id+'/optic1']||f[id+'/optic2']))return '待装光模块';
 if(/^(riser|nic|ocp)-/.test(id)&&(f[id+'/plug']||f[id+'/plug1']||f[id+'/plug2']||f[id+'/com']||f[id+'/vga']))return '待接线';
 return '';
}
function partStatus(n,id){
 if(looseSSD(n,id))return onMat(n,id)?'盘架分离':n.flags[id+'/handle']?'空架待锁定':'空架在位';
 if(fanOnFrame(n,id))return '随架取出';
 if(id===frontBoardId&&n.removed.has(frontFrameId)&&!n.removed.has(id))return '随架取出';
 if(n.removed.has(id))return onMat(n,id)?remainingPieceWork(n,id)?.status??'已拆下':'待就位';
 const mount=pendingMount(n,id);if(mount)return mount;
 if(disconnectedDevice(n,id))return '已断开';
 return '已安装';
}
function operationText(op,state){
 // Grouped lessons copy the first action but supply their own instructions.
 return op.demo?op.text:op.liveText?.(state)??op.text;
}
function choiceButtons(s){
 return partChoices(s).map(a=>'<button type="button" class="secondary" data-part-choice="'+a.code+'">'+a.label+'</button>').join('');
}
function choicePanel(s){
 const html=choiceButtons(s);
 return html?'<section class="part-choices" aria-label="其他可选操作">'+html+'</section>':'';
}
function selectedPartName(s,id){
 if(id==='riser-1'&&s.benchChoice===id&&s.benchMember===id+'/bracket'&&s.flags[s.benchMember])return '后置 I/O 转接板支架';
 return driveName(s,id);
}
function K_(n, t) {
  if(n.batchMotion?.single)n={...n.batchMotion.before,batchMotion:n.batchMotion,busy:true};
  if(n.fastRails)return fastRailPanel(n);
  if(rackItem(n))return rackLinksPanel(n);
  const cord=activeCord(n);
  if(cord)return cordPanel(n,cord);
  const e = es(t),
    unplugged=disconnectedDevice(n,t),op=currentOp(n),status=partStatus(n,t),
    i = n.removed.has(t),
    s = Eh(e)
      .map((r, o) => {
        const a=partStatus(n,r);
        return `${e.kind==="dimm"&&o%12===0?'<b class="bank">CPU '+(o/12+1)+'</b>':""}<button data-part="${r}" title="${Dn(r)}" aria-pressed="${t === r}" aria-label="${Dn(r)}，${a}"
      class="${a==="已安装"?"":"vacant"}">${e.kind==="jumper"?jumperPort(r):e.kind==="intake"?intakeNames[o][0]:e.kind==="dimm"?slotNames[o%12]:e.kind==="blank"?"S"+blankHomes[o][2]:e.kind==="bridge"?((1+Math.floor(o/3))+"·"+bridgeKey[o%3]):Sh(e.kind==="drive"?o:+r.split("-")[1])+(e.kind==="drive"&&(!driveLoaded(o)||looseSSD(n,r))?" 空":"")}</button>`;
      })
      .join("");
  return `<div class="panel-head">
      <button id="back">${Te("back")}部件清单</button>
      <span class="status ${status==="已安装"?"":"out"}${status.length>4?" long":""}">${status}</span>
    </div>
    <div class="panel-scroll">
      <div class="detail-heading">
        <button class="part-art" id="inspect-model" title="单独旋转查看部件" aria-pressed="${n.solo}">${yh(e.kind,t)}<span>${n.solo?"返回整机":"单件细看"}${Te("right")}</span></button>
        <div><h2>${selectedPartName(n,t)}</h2><span class="spec">${e.kind==='jumper'?(t==='jumper-1'?'CBL-0010L · DE-9':'CBL-OTHR-1062A-10 · VGA'):e.spec}</span></div>
      </div>
      ${e.kind==='gpu'?'<button class="card-lab-entry" id="h100-lab"'+(n.busy?' disabled':'')+'>H100 本体拆装'+Te('right')+'</button>':''}
      ${choicePanel(n)}
      ${detailBatch(n,e.kind)}
      ${cablePanel(n,t)}
      ${fastPanel(n,t)}
      ${
        e.count > 1
          ? `<div class="selection">
        <h3>${e.kind==="jumper"?"选择接口":e.kind==="intake"?"面向机头选择位置":e.kind==="wire"?"选择线号":e.kind==="dimm"?"按主板丝印选槽":e.kind==="bridge"?"选择卡对与桥位":"选择编号"}</h3><div class="numbers ${e.kind}">${s}</div>
      </div>`
          : ""
      }
      ${!n.batchMotion&&!n.solo&&!unplugged&&op?.label?`<section class="live-op"><h3>${op.label}</h3><p>${operationText(op,n)}</p></section>`:""}
      <div class="description">${e.kind==="drive"?'<div class="pathlabel">'+diskDescription(+t.split('-')[1]-1,n)+'</div>':''}${e.kind==="wire"?wireInfo(+t.split("-")[1]):e.description}</div>
      <div class="tips"><h3>${Te("tip")}拆装要点</h3><p>${e.tip}</p></div>
    </div>
    ${bh(n)}`;
}
function pickLesson(actions){
 if(re.busy)return;
 let dialog=document.getElementById('lesson-dialog');
 if(!dialog){
  dialog=document.createElement('dialog');
  dialog.id='lesson-dialog';dialog.setAttribute('aria-labelledby','task-title');
  document.body.append(dialog);
  dialog.addEventListener('click',event=>{
   const row=event.target.closest('[data-task]');
   if(row){dialog.close();actions.training(true,row.dataset.task,row.dataset.phase)}
   else if(event.target===dialog||event.target.closest('[data-dismiss]'))dialog.close();
  });
 }
 dialog.innerHTML=`<div class="task-picker">
    <div class="task-heading"><div><h2 id="task-title">选择维修任务</h2>
     <p>可从拆卸开始，也可直接练安装。重新选择任务会重置部件状态，从所选阶段的第一步开始。</p></div>
     <button data-dismiss aria-label="关闭任务列表">×</button></div>
    <div class="task-list">${[...lessons.values()].map(task=>{
     const row=(phase,name,count)=>`<button data-task="${task.id}" data-phase="${phase}" aria-label="${task.name} · ${name}，${count} 步"><strong>${name}</strong><b>${count} 步</b></button>`;
     return `<section class="task-option">
       <span class="task-art">${task.initial.railLab?Te('rack'):yh(task.part.split('-')[0],task.part)}</span>
       <span class="task-info"><strong>${task.name}</strong><small>${task.detail}</small></span>
       <div class="task-actions">${task.split?row('out','拆卸',task.split)+row('back','安装',task.steps.length-task.split):row('both',task.id==='rack-in'?'上架':'下架',task.steps.length)}</div>
       </section>`}).join('')}</div></div>`;
 dialog.showModal();
}
function J_(n, t) {
  const e = An[t];
  if (!e)
    return `<div class="complete">
      <div class="success">${Te("check")}</div>
      <h2>${taskTitle(n)}完成</h2><p>已完成 ${An.length} 步。设备仍处于断电状态。</p>
      ${n.phase==='out'?'<button id="next-phase" class="primary">继续安装</button>':''}
      <button id="other-task" class="${n.phase==='out'?'':'primary'}">选择其他任务</button>
      <button id="start">${Te("reset")}再练一次</button>
      <button id="exit">返回自由探索</button>
    </div>`;
  const i = An.map(
    (s, r) => `<li class="${r === t ? "current" : r < t ? "done" : ""}">
      <span>${r < t ? Te("check") : Sh(r + 1)}</span>${s.title??s.label}
    </li>`,
  ).join("");
  return `<div class="panel-head">
      <h2 class="task-name">${taskTitle(n)}</h2><button id="exit" title="退出后再次选课，将从所选阶段的第一步开始">退出训练</button>
    </div>
    <div class="course-step">
      <div class="progress"><span>第 ${t + 1} 步</span> / ${An.length}
        <progress value="${t + 1}" max="${An.length}" aria-label="当前步骤"></progress>
      </div>
      <h3 aria-live="polite">${e.title??e.label}</h3><p>${operationText(e,n)}</p>
    </div>
    <ol class="syllabus">${i}</ol>
    ${bh(n)}`;
}
function patchLesson(panel,state,step) {
 const syllabus=panel.querySelector('.syllabus'),index=Number(panel.dataset.lessonStep),op=An[step];
 if(!syllabus||!op||syllabus.children.length!==An.length||!Number.isInteger(index)||Math.abs(index-step)>1)return false;
 if(index!==step){
  for(const k of [index,step]){
   const row=syllabus.children[k];
   row.className=k===step?'current':k<step?'done':'';
   row.firstElementChild.innerHTML=k<step?Te('check'):Sh(k+1);
  }
  panel.querySelector('.progress span').textContent='第 '+(step+1)+' 步';
  panel.querySelector('progress').value=step+1;
  panel.querySelector('.course-step h3').textContent=op.title??op.label;
 }
 if(index!==step||op.liveText)panel.querySelector('.course-step p').textContent=operationText(op,state);
 panel.querySelector('.actions').outerHTML=bh(state);
 return true;
}
function Q_(n, t) {
  const e = document.getElementById("inspector"),
    i = e.contains(document.activeElement) ? document.activeElement : null,
    s = e.dataset.detailPart===n.selected ? e.querySelector(".panel-scroll")?.scrollTop : 0,
    { selected: r, step: o } = n;
  ((e.className = o !== null ? "training" : r ? "detail" : "inventory"),
    (o===null||e.dataset.lessonId!==n.lesson+n.phase||!patchLesson(e,n,o)) && (e.innerHTML = o !== null ? J_(n, o) : r ? K_(n, r) : j_(n)),
    (e.dataset.detailPart=activeCord(n)?.id||(o===null&&r)||''),
    (e.dataset.lessonId=n.lesson+n.phase),
    (e.dataset.lessonStep=o??''),
    (e.setAttribute('aria-busy',String(!!n.busy))),
    e.querySelectorAll("[data-part]").forEach((c) => {
      c.onclick = () => t.select(c.dataset.part, !0);
    }),
    fastBind(e),cableBind(e),
    e.querySelectorAll('[data-plug]').forEach(btn=>btn.onclick=()=>t.patch(btn.dataset.plug)),
    e.querySelector('#desk-all')?.addEventListener('click',()=>rn({batchKind:'all'})),
    e.querySelectorAll('[data-stop]').forEach(btn=>btn.onclick=()=>jumpToStop(+btn.dataset.stop)),
    e.querySelector('[data-dag]')?.addEventListener('click',()=>openFlow(n)),
    e.querySelectorAll('[data-desk]').forEach(btn=>btn.onclick=()=>deskBatch(btn.dataset.desk,btn.dataset.scope)),
    e.querySelector("#table-view")?.addEventListener("click",t.tableView),
    e.querySelector("#back")?.addEventListener("click", () => t.select(null)),
    e.querySelector("#focus")?.addEventListener("click", () => n.patch?t.patch(n.patch):t.select(r, !0)),
    e.querySelector("#isolate")?.addEventListener("click",t.inspect),
    e.querySelector("#inspect-model")?.addEventListener("click",t.inspect),
    e.querySelector("#h100-lab")?.addEventListener("click",()=>t.training(true,'h100','out')),
    e.querySelector("#separate")?.addEventListener("click",t.toggleExploded),
    e.querySelector("#toggle")?.addEventListener("click", t.togglePart),
    e.querySelector("#single-part")?.addEventListener("click", t.singlePart),
    e.querySelector("#start")?.addEventListener("click", () => n.step===null?pickLesson(t):t.training(true,n.lesson,n.phase)),
    e.querySelector("#next-phase")?.addEventListener("click",()=>t.training(true,n.lesson,"back",true)),
    e.querySelector("#other-task")?.addEventListener("click", () => pickLesson(t)),
    (()=>{const exit=e.querySelector("#exit");if(exit)exit.onclick=()=>t.training(!1)})());
  if(n.batchMotion&&!n.batchMotion.example){
    for(const b of e.querySelectorAll('button:not([data-stop],[data-dag])'))b.disabled=true;
  }
  const a = e.querySelector(".current");
  (a && (a.parentElement.scrollTop = a.offsetTop - 44),
    s && r && o === null && (e.querySelector(".panel-scroll").scrollTop = s),
    // Single-part actions return to their own inventory row on completion.
    // Focusing the first button here would cancel that pending restoration.
    i && !(i.id==='single-part'&&(n.busy||!r)) &&
      (
        (i.id
          ? (e.querySelector(`#${i.id}:not(:disabled)`) ??
             (i.dataset.desk?e.querySelector('[data-desk]:enabled'):null))
          : e.querySelector(`[data-part="${i.dataset.part}"]`)) ??
        e.querySelector("button")
      )?.focus({ preventScroll: !0 }));
}
const iv = `Copyright 2018 The Manrope Project Authors (https://github.com/googlefonts/manrope)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
`,
  sv = `Copyright 2014-2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source'

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
`,
  Cc = {
    iso: ["cube", "立体视角"],
    front: ["front", "正面视角"],
    rear: ["rear", "背面视角"],
    top: ["top", "俯视视角"],
    free: ["cube", "自由视角"],
  },
  Bo = ["iso", "front", "rear", "top"];
const speedChoices = [.25, .5, 1, 2];
// Mechanical timelines retain their authored offsets. The normal teaching
// pace now takes twice as long, independently of orbit and selection gestures.
let playbackRate = 1;
try{
 const remembered=Number(sessionStorage.getItem('racklab.nextSpeed'));
 if(speedChoices.includes(remembered))playbackRate=remembered;
 sessionStorage.removeItem('racklab.nextSpeed');
}catch{}
function animationRate(){return playbackRate*.5}
function setPlayRate(value) {
  if (!speedChoices.includes(value)) return;
  playbackRate = value;
  document.getElementById("speed-value").textContent = value + "×";
  document.getElementById("speed").setAttribute("aria-label", `拆装动画速度，当前 ${value} 倍`);
  document.querySelectorAll("#speed-menu [data-rate]").forEach(option =>
    option.setAttribute("aria-checked", String(+option.dataset.rate === value)));
}
function bindSpeedMenu() {
  const trigger = document.getElementById("speed"), menu = document.getElementById("speed-menu");
  menu.innerHTML = speedChoices.map(rate =>
    `<button type="button" role="menuitemradio" tabindex="-1" data-rate="${rate}">${rate}×${Te("check")}</button>`
  ).join("");
  setPlayRate(playbackRate);
  function toggle(open, index = speedChoices.indexOf(playbackRate)) {
    menu.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
    if (open) menu.children[index].focus();
  }
  function dismissOutside(event) {
    if (!menu.hidden && !trigger.parentElement.contains(event.target)) toggle(false);
  }
  document.addEventListener("pointerdown", dismissOutside);
  document.addEventListener("focusin", dismissOutside);
  trigger.onclick = () => toggle(menu.hidden);
  trigger.onkeydown = event => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    toggle(true, event.key === "ArrowUp" ? speedChoices.length - 1 : 0);
  };
  for (const option of menu.children) {
    option.onclick = () => {
      setPlayRate(+option.dataset.rate);
      toggle(false);
      trigger.focus();
    };
  }
  menu.onkeydown = event => {
    const index = speedChoices.indexOf(+event.target.dataset.rate), count = speedChoices.length;
    if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape") event.preventDefault();
      toggle(false);
      trigger.focus();
      return;
    }
    const next = { ArrowUp: (index + count - 1) % count, ArrowDown: (index + 1) % count,
      Home: 0, End: count - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    menu.children[next].focus();
  };
}
function shortcutsBlocked(event) {
  return event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
    event.target?.isContentEditable || event.target?.matches?.("input, textarea, select, #speed-menu button") ||
    document.querySelector("dialog[open]");
}
// The viewport must remain usable when the inspector is off screen.
// Read the same safe full-piece plan and individual stroke as the inspector.
function workCommands(s){
 const box=document.getElementById('work-action'),step=document.getElementById('work-step'),piece=document.getElementById('work-piece');
 // Power-down and ESD checks have no physical hit target. Keep the
 // same explicit confirmation in the stage, even with labels hidden.
 const choices=document.getElementById('work-choices');
 choices.innerHTML=choiceButtons(s);
 const check=s.step!==null&&An[s.step];
 if(check?.safety&&!check.key){
  const resume=check.part!==s.selected;
  box.hidden=s.busy||s.solo||s.exploded||!resume&&!!s.blocked;
  box.removeAttribute('data-blocked');
  box.firstElementChild.textContent='安全检查';
  piece.hidden=document.getElementById('work-member').hidden=true;
  step.hidden=false;
  step.textContent=resume?check.returnLabel:check.button??check.label;
  return;
 }
 box.hidden=!s.selected||s.busy||s.solo||s.rack&&(!rackWorkbench(s)&&s.selected!=='ocp-1'||s.patch)||s.exploded||s.step!==null||!!s.fastRails;
 if(box.hidden)return;
 const op=currentOp(s),plan=s.fastKey||s.cableEnd?null:piecePlan(s);
 const whole=plan&&!plan.reason;
 piece.hidden=!whole;
 if(whole)piece.innerHTML=Te(plan.finish?.icon??(plan.install?'install':'remove'))+
  (plan.finish?.label??(plan.install?'装回原位':'拆下此件'));
 step.hidden=!op||!!s.blocked||whole&&op.label===piece.textContent;
 if(!step.hidden)step.textContent=op.button??op.label;
 const member=document.getElementById('work-member');
 const wire=!!s.cableEnd&&s.selected.startsWith('wire-')&&!captiveFanIds.includes(s.selected);
 const inlet=s.selected===inletId&&s.flags[inletKey]&&!s.flags[inletRouteKey];
 const stow=parkingChoice(s),under=undersideChoice(s);
 member.hidden=!stow&&!under&&!inlet&&!wire&&(!browsingMat(s)||!s.benchMember||deskOwner(s,s.benchMember)!==s.selected);
 if(!member.hidden)member.textContent=under?under.label:stow?(s.flags[stow.flag]?'取回 ':'理开 ')+stow.port+' 插头':inlet?(op.key===inletRouteKey?'切到主板插头':'切到沿侧壁收线'):wire?'整线操作':'单独操作'+Dn(s.benchMember);
 const warning=!whole&&step.hidden&&member.hidden&&!choices.childElementCount&&(s.blocked||plan?.reason);
 box.toggleAttribute('data-blocked',!!warning);
 const optic=sfpUnit(s.cableEnd),plate=blankControls.get(op?.key);
 const grip=browsingMat(s)&&s.benchMember?.startsWith('plug/')&&cableByCode.get(s.benchMember.slice(5));
 box.firstElementChild.textContent=warning||s.blocked||activeCord(s)?.name||
  (grip&&grip.id===s.selected?'已选插头 · '+grip.name:'')||
  (plate&&op.key.startsWith(s.selected+'/blank')?slotName(plate):optic?'P'+optic.n+' SFP28 光模块':selectedPartName(s,s.selected));
 box.hidden=piece.hidden&&step.hidden&&member.hidden&&!warning&&!choices.childElementCount;
 if(whole)piece.title=browsingMat(s)?'再次点击桌面上的'+selectedPartName(s,s.selected)+'也可执行此操作':'按顺序完成本件操作';
}
function rv(n) {
  const t = (_) => document.getElementById(_),
    e = t("stage"),
    i = t("help"),
    s = t("views"),
    r = t("view"),
    o = t("slide"),
    a = t("notice"),
    c = nv(e, n.hitPiece);
  let l, h;
  bindSpeedMenu();
  (document.querySelectorAll("[data-icon]").forEach((_) => {
      _.outerHTML = Te(_.dataset.icon);
    }),
    i
      .querySelector("form")
      .insertAdjacentHTML(
        "beforeend",
        "<details><summary>字体许可</summary><pre></pre></details>",
      ),
    (i.querySelector("pre").textContent = `${iv}
${sv}`));
  function u(_) {
    ((s.hidden = !_), r.setAttribute("aria-expanded", String(_)));
  }
  function p(_) {
    (u(!1), n.view(_));
  }
  const overview=document.createElement('button');
  overview.type='button';overview.id='scene-overview';
  overview.innerHTML=Te('fit')+'桌面总览';
  overview.onclick=()=>{u(false);n.tableView();r.focus()};
  if (
    (Bo.forEach((_, m) => {
      const f = document.createElement("button"),
        [S, E] = Cc[_];
      ((f.innerHTML = `${Te(S)}${E}<kbd>${m + 1}</kbd>`),
        (f.onclick = () => {
          (p(_), r.focus());
        }),
        s.append(f));
    }),
    s.append(overview),
    (r.onclick = () => u(s.hidden)),
    document.addEventListener("pointerdown", (_) => {
      !s.hidden && !r.parentElement.contains(_.target) && u(!1);
    }),
    r.parentElement.addEventListener("focusout", (_) => {
      r.parentElement.contains(_.relatedTarget) || u(!1);
    }),
    (t("explore").onclick = () => {
      l.step !== null && n.training(!1);
    }),
    (t("train").onclick = () => {
      if(!l.busy)pickLesson(n);
    }),
    (t("guide").onclick = () => i.showModal()),
    (i.onclick = (_) => {
      _.target === i && i.close();
    }),
    document.fullscreenEnabled)
  ) {
    const _ = t("fullscreen");
    ((_.hidden = !1),
      (_.onclick = () => {
        (document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen()
        ).catch(() => g("浏览器未能切换全屏模式。"));
      }),
      document.addEventListener("fullscreenchange", () => {
        const m = !!document.fullscreenElement;
        ((_.title = m ? "退出全屏" : "进入全屏"),
          _.setAttribute("aria-label", _.title),
          (_.innerHTML = Te(m ? "contract" : "expand")));
      }));
  }
  ((t("reset").onclick = n.reset),
    (t("context-view").onclick=()=>l.solo?n.inspect():n.select(null)),
    (t("bench").onclick = () => {
      l.rack && n.toggleRack();
    }),
    (t("rack").onclick = () => {
      l.rack || n.toggleRack();
    }),
    (o.onclick = n.toggleExtended),
    (t("explode").onclick = n.toggleExploded),
    (t("label-switch").onclick = n.toggleLabels),
    (t("zoom-out").onclick = () => n.zoom(-1)),
    (t("zoom-in").onclick = () => n.zoom(1)),
    (t("fit").onclick = () => p("iso")),
    document.addEventListener("keydown", (_) => {
      // A held Enter key must not activate the next step or its completion action.
      if (_.repeat && (_.key === "Enter" || _.key === " ") &&
          _.target.matches?.("#hotspot, #single-part, #work-action button, #inspector #toggle, #inspector.training .complete button")) _.preventDefault();
      if (_.repeat || shortcutsBlocked(_)) return;
      if (_.key === "Escape") {
        if(!s.hidden){u(!1);r.focus();return}
        if(document.fullscreenElement||!l.selected||l.busy||l.step!==null&&!Th())return;
        if(l.solo)n.inspect();
        else n.select(l.patch?l.selected:null);
        return;
      }
      const m = _.key.toLowerCase();
      (/^[1-4]$/.test(m) && p(Bo[Number(m) - 1]),
        m === "l" && n.toggleLabels(),
        m === "x" && !t("explode").disabled && n.toggleExploded(),
        m === "f" && l.selected && (l.patch?n.patch(l.patch):n.select(l.selected, !0)));
    }));
  // Demo passes keep the current row and its live caption mounted.
  // Publish control state without rebuilding the syllabus between passes.
  function syncBusy(state){
    const busy=!!state.busy,locked=busy||state.railLab||isH100Lab(state);
    t('inspector').setAttribute('aria-busy',String(busy));
    t('bench').disabled=locked;
    t('rack').disabled=locked||trainingRackBlocked(state);
    t('explode').disabled=locked||state.step!==null;
    o.disabled=busy||state.step!==null;
    t('train').disabled=busy;
  }
  function d(_) {
    const m = l;
    l = _;
    // A label toggle also hides the action rings. Update just the instruction
    // without replacing the focused button or moving the scroll position.
    if(m&&m.labels!==l.labels&&l.step===null){
      const op=currentOp(l),copy=document.querySelector('#inspector .live-op p');
      if(op?.liveText&&copy)copy.textContent=operationText(op,l);
    }
    if(m?.batchMotion&&!l.batchMotion)document.getElementById('flow-dialog')?.updateFlow?.(0,true);
    if(l.table&&!m?.table){clearTimeout(h);a.classList.remove('shown')}
    e.classList.toggle('close-table',!!l.batchMotion||!l.rack&&l.removed.size>1&&(!l.table||l.nearWork||l.view==='free'));
    document.querySelector(".mount-options").hidden=isH100Lab(l);
    const cue=t("context-view"), section=cutaway(l);
    overview.hidden=l.rack&&!rackWorkbench(l)||l.step!==null||!!l.fastRails;
    overview.innerHTML=Te('fit')+(l.table&&!l.nearWork?'机箱近景':'桌面总览');
    workCommands(l);
    cue.hidden=!l.solo&&!section;
    cue.disabled=!!section&&!l.solo;
    cue.innerHTML=l.solo?Te("back")+"返回整机":section==="underside"?"托稳子板 · 外壳已淡化":section==="wire"?"走线剖视 · 外壳已淡化":section?"局部剖视 · 隐去遮挡件":"";
    const f = (S, E) => t(S).setAttribute("aria-pressed", String(E));
    if (
      (f("explore", l.step === null),
      f("train", l.step !== null),
      f("bench", !l.rack),
      f("rack", l.rack),
      f("explode", l.exploded),
      f("label-switch", l.labels),
      (o.hidden = !l.rack||l.railLab),
      syncBusy(l),
      l.rack &&
        (!m?.rack || m.extended !== l.extended||m.railStage!==l.railStage) &&
        (o.innerHTML=Te(l.railStage===1||!l.extended?'remove':'install')+['拉出中轨','拉至检修位','按下两侧释放杆','推过止挡','收回中轨'][l.railStage??(l.extended?2:0)]),
      m?.view !== l.view)
    ) {
      const [S, E] = Cc[l.view];
      ((r.innerHTML = `${Te(S)}<span>${E}</span>${Te("down")}`),
        (r.title = `${E} · 切换视角`),
        Bo.forEach((v, T) =>
          s.children[T].setAttribute("aria-pressed", String(v === l.view)),
        ));
    }
    ((!m ||
      m.batchMotion!==l.batchMotion||m.fastKey!==l.fastKey||m.leadFocus!==l.leadFocus||m.cableEnd!==l.cableEnd||m.patch!==l.patch||m.flags!==l.flags||m.table!==l.table||m.nearWork!==l.nearWork||m.batchKind!==l.batchKind||m.rack!==l.rack||m.step !== l.step || m.lesson!==l.lesson || m.phase!==l.phase || m.transition!==l.transition ||
      m.selected !== l.selected || m.benchMember!==l.benchMember || m.benchChoice!==l.benchChoice ||
      m.removed !== l.removed || m.cursor!==l.cursor ||
      m.solo!==l.solo || m.exploded !== l.exploded || m.blocked !== l.blocked) &&
      Q_(l, n),
      c.render(l));
  }
  // The next projected target can arrive after the notice, or move while
  // the camera settles. Keep both hands of a paired action clear.
  const hotspot=t('hotspot'),followTarget=new MutationObserver(placeNotice);
  function placeNotice(){
    if(hotspot.hidden)return;
    const rings=[hotspot,...hotspot.querySelectorAll('.lid-pair:not([hidden])')].map(el=>el.getBoundingClientRect());
    const stage=e.getBoundingClientRect(),w=a.offsetWidth,h=a.offsetHeight;
    const x=stage.left+(stage.width-w)/2,y=a.parentElement.getBoundingClientRect().top+a.offsetTop;
    const clear=dx=>rings.every(b=>x+dx+w+24<b.left||x+dx>b.right+24||y+h+24<b.top||y>b.bottom+24);
    // The control dock can move sideways to avoid the selected part.
    // Translate from its real centre, keeping both edges inside the canvas.
    const dock=a.parentElement.getBoundingClientRect();
    const origin=stage.left+stage.width/2-(dock.left+a.offsetLeft);
    const side=Math.max(0,(stage.width-w)/2-16);
    const dx=[0,side,-side].find(clear);
    const top=Math.max(stage.top+8,Math.min(...rings.map(b=>b.top))-h-32);
    a.style.translate=dx===undefined?origin+'px '+(top-y)+'px':(origin+dx)+'px 0';
  }
  function g(_,inView=false) {
    followTarget.disconnect();
    // Keep feedback with its controls. A toast over the mat obscures
    // loose screws and the two longest harnesses on compact displays.
    const feedback=l?.table&&!inView&&t('desk-result');
    if(feedback){
     clearTimeout(h);a.classList.remove('shown');
     feedback.textContent=_||'';feedback.hidden=!_;return;
    }
    if(!_){clearTimeout(h);a.classList.remove("shown");return}
    clearTimeout(h);
    a.textContent=_;
    a.style.translate='';
    a.classList.add("shown");
    followTarget.observe(hotspot,{subtree:true,attributeFilter:['hidden','style']});
    followTarget.observe(s,{attributeFilter:['hidden']});
    placeNotice();
    h=window.setTimeout(()=>{followTarget.disconnect();a.classList.remove("shown")},2800);
  }
  return { stage: e, render: d, syncBusy, project: c.project, pin:c.pin, hover: c.hover, notify: g };
}
