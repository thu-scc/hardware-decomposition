function Na() {
  return {
    cursor:{},flags:{...disconnected},
    fastRails:null,fastKey:null,cableEnd:null,batchMotion:null,table:false,autoOverhead:false,nearWork:false,autoParts:new Set(),tailsOut:false,batchKind:"all",solo:false,busy:false,transition:false,lesson:null,phase:null,railLab:false,
    selected: null,playing:null,
    removed: new Set(),
    rack: !1,
    extended: !0,
    exploded: !1,
    railStage:null,patch:null,
    labels: !0,
    view: "iso",
    step: null,
    blocked: null,
  };
}
let re = Na();
function Th() {
  return re.step === null ? void 0 : An[re.step];
}
function disconnectedDevice(state,id){
 if(!id?.startsWith('wire-'))return null;
 const device=harness[Number(id.split('-')[1])-1].device;
 if(!device||(yLeads.includes(id)||captiveFanIds.includes(id))&&!currentOp(state)?.inspection)return null;
 return state.removed.has(device)||state.flags[device+'/plug']?device:null;
}
function partsOutOfPlace(state){
 // Read mechanical state, so a visual check alone cannot lock the cover.
 if([...state.removed].some(id=>! /^(cover|trim|intake|drive|psu|ocp)-/.test(id)))return true;
 return Object.entries(state.flags).some(([k,value])=>value&&!/^(ac|isolated|lid)\/|^(drive|psu|ocp|trim|intake)-|^riser-1\/(plug|tab)[12]$|^nic-1\/(plug|tab)$|^patch\//.test(k));
}
function ov() {
  if(re.fastRails)return fastRailBlock(re);
  const { selected: n, removed: t, rack: e, extended: i } = re;
  if (!n) return null;
  if(rackItem(re))return rackBlock(re);
  const s = Th();
  if (re.step !== null && !s) return "训练已完成，退出训练后可自由拆装。";
  if (s && n !== s.part)
    return `本步请先选择${Dn(s.part)}。点击空白处可重新选中。`;
  const { kind: r } = es(n);

  const key=currentOp(re)?.key||'';
  // Rear jacks are reachable from the outside with the lid closed.
  const rearPort=r==='riser'&&/\/(tab|plug|jack)[12]$/.test(key)||
    r==='nic'&&/\/(tab|plug|port)$/.test(key);
  if (e && !i && !s?.safety && !rearPort && !["drive","psu","ocp","trim","intake"].includes(r)) return "请先沿滑轨拉出机箱，再操作上盖或内部部件。";
  if (!s?.safety && Object.keys(disconnected).some(k=>re.flags[k]!==1))return '请先从训练开头完成四路断电，或重置至已断电工作台。';
  const boardIssue=mainBlock(re,n);if(boardIssue)return boardIssue;
  const wireIssue=cableBlock(re,n);if(wireIssue)return wireIssue;
  if(rearPort)return null;
  if(!s?.safety){
    const frontIssue=frontBlock(re,n);if(frontIssue)return frontIssue;
  }
  if (r === "ocp" || r === "drive" || r === "psu" || r === "trim" || r === "intake") return null;
  if (r === "cover"){
   if(t.has(n)&&partsOutOfPlace(re))return '请先复原机内部件，检查所有桥接和接线后再合盖。';
   return null;
  }
  if (!t.has("cover-1")) return "请先拆下机箱上盖。";
  const conflict=serviceBlock(re,n);if(conflict)return conflict;
  const off=disconnectedDevice(re,n);
  if(off)return Dn(off)+' 的插头已断开。请先将部件装好并接回原线，再复查线缆。';
  const o = Number(n.split("-")[1]);
  if(r==='brace'&&t.has(n)&&Array.from(procedures.keys()).some(id=>id.startsWith('gpu-')&&re.cursor[id]))return '请先将 GPU 与辅助供电恢复到位。';
  if(r==='gpu'&&!t.has('brace-1'))return '请先拆下 GPU 固定横梁，留出向上取卡的空间。';
  if(r==="gpu"&&!t.has(n)&&currentOp(re)?.remove!==false){
    const k=pairOf(o)*3;
    for(let j=1;j<=3;j++)if(!t.has('bridge-'+(k+j))||re.cursor['bridge-'+(k+j)]!==procedures.get('bridge-'+(k+j)).split)return '请先取下 '+linkName(k+j)+'，盖回两张卡上的保护盖。';
  }
  if(r==="bridge"&&t.has(n)){
    const k=Math.floor((o-1)/3)*2;
    // The numbered Y lead can be disconnected while the card remains
    // bolted in. Its shared plug cursor is not a mechanical obstruction.
    if(!cardReady(re,'gpu-'+(k+1))||!cardReady(re,'gpu-'+(k+2)))return '请先装好并固定这一对 H100。';
  }
  return r === "cpu" && (!t.has(`sink-${o}`)||!re.flags[`sink-${o}/tim`])
    ? `请先拆下 CPU 散热器 ${o} 并清理旧导热材料。`
    : r === "sink" && (t.has(`cpu-${o}`)||re.cursor[`cpu-${o}`])
      ? `请先装回并锁紧 CPU ${o}。`
      : null;
}
function rn(n, t = !1,reset=false) {
  // At every partially extended stop the server-side heads are parked.
  // Leaving a lesson there must not reconnect the network behind the tray.
  if((n.step===undefined?re.step:n.step)===null&&(n.rack??re.rack)&&
    ((n.extended??re.extended)||(n.railStage===undefined?re.railStage:n.railStage))){
    const flags=n.flags??re.flags;
    const parked={};
    for(const {type,nearKey} of rackLinks){
      if(!flags[nearKey])parked[nearKey]=1;
      if(type!=='ac'){
        const tab=nearKey.replace('/plug','/tab');
        if(flags[tab])parked[tab]=0;
      }
    }
    if(Object.keys(parked).length)n={...n,flags:{...flags,...parked}};
  }
  const before=re;
  ((re = { ...re, ...n }),
    releaseMcioGrip(before,re),
    (re.blocked = ov()),
    t && re.selected && (re.view = re.blocked&&!re.solo&&!re.exploded&&!re.removed.has('cover-1')&&re.step===null&&!re.patch&&!re.railLab?'iso':'free'),
    rs.render(re,reset),
    we.render(re),
    t && re.selected && (re.view==='iso'?rs.view('iso'):rs.focus(re.selected)));
}
// Wait for the last rendered joint/part pose before showing the next target.
// A reset or a mode change cancels the continuation without leaving a timer behind.
let pending=null,lastPress=-Infinity;
// A single click runs all passes within the current syllabus row. Native
// operations retain the original camera and cutaway for each connector.
// Multi-part banks use the workbench timeline for each example and repeat.
function playExample(){
 const {demo}=pending,pass=pending.pass++;
 const ops=demo.passes[pass],native=demo.kind==='sequence',log=native?null:new Map();
 const q={...re,batchMotion:null};
 for(const op of ops)applyBatchAction(q,op,log);
 const heading=document.querySelector('.course-step h3');
 if(heading)heading.textContent=demo.captions?.[pass]??(pass?demo.repeat:'先示范 · '+demo.sample);
 const button=document.getElementById('toggle');
 if(button)button.disabled=true;
 document.getElementById('hotspot').hidden=true;
 if(native){
  q.playing=ops[0];q.selected=q.playing.part;
 }else if(demo.kind!=='ac')q.batchMotion={example:demo.kind,lessonRole:pass?'rest':'sample',before:{...re,batchMotion:null,selected:null},install:!ops[0].remove,log};
 re={...q,busy:true,exploded:false};
 rs.render(re);
}
function finishMove(wide=false){
 if(pending?.demo){
  if(pending.pass<pending.demo.passes.length)return playExample();
  re={...re,batchMotion:null,playing:null};
 }
 if(re.batchMotion){
  const {table,result}=re.batchMotion;
  rn({busy:false,batchMotion:null,table,nearWork:table&&!wide},false,true);
  we.notify(result);return;
 }
 if(re.transition){
  const back=!re.exploded;
  rn({transition:false,busy:false},back&&!!re.selected);
  if(back&&!re.selected)rs.view(re.view==='free'?'iso':re.view);
  return;
 }
 if(!pending)return;
 const {next,step,id}=pending; pending=null;
 if(step===null){rn({...next,busy:false},true);return}
 const upcoming=An[step+1];
 rn({...next,busy:false,step:step+1,selected:upcoming?.part??id},!!upcoming);
 if(!upcoming)we.notify('已完成「'+taskTitle(re)+'」，保持断电。');
}
const Ah = {
    patch(code){
      if(re.busy||re.railLab||re.step!==null||!re.rack||re.exploded)return;
      const item=rackLinkById(code.split('/')[0]);if(!item)return;
      we.notify('');
      rn({patch:code,fastKey:null,cableEnd:null,selected:item.owner,solo:false,table:false},true);
    },
    tableView(){
      if(re.busy||re.rack||re.step!==null)return;
      const table=!re.table||re.nearWork;
      rn({table,autoOverhead:false,nearWork:false,fastKey:null,cableEnd:null,selected:null,solo:false,exploded:false,view:table?'top':'iso'},false,true);rs.view(re.view);
    },
    inspect(){
      if(re.busy)return;
      if(re.step!==null||!re.selected||re.patch)return;
      we.notify('');
      rn({solo:!re.solo,exploded:false},true);
    },
    select(n, t = !1) {
      if(re.busy||re.table&&!n)return;
      if(re.fastRails){if(!n)fastRailExit();else if(t&&n===re.selected)rn({},true);return}
      if(n!==re.selected)we.notify('');
      if(re.railLab&&n&&n!==re.selected)return;
      if(!n&&re.selected&&!Th()&&re.step===null){rn({patch:null,selected:null,fastKey:null,cableEnd:null,solo:false,view:'iso',batchKind:'all'});rs.view('iso');return}
      if(!n&&Th())t=true;

      (rn({ patch:null,fastKey:n===re.selected&&t?re.fastKey:null,cableEnd:n===re.selected?re.cableEnd:null,table:false,selected: n ?? Th()?.part ?? null }, t),
        re.blocked && we.notify(re.blocked));
    },
    togglePart(event) {
      if(re.busy)return;
      if(re.exploded)return we.notify("请先合并视图，待部件复位后再操作。");
      if(event?.isTrusted){
       const now=performance.now();
       if(now-lastPress<290)return;
       lastPress=now;
      }
      const { selected: n, step: t, blocked: e } = re;
      if (re.solo)return Ah.inspect();
      if (!n) return we.notify("请先选择要拆装的部件。");
      if (e) return we.notify(e);
      const a=currentOp(re)??{part:n,remove:!re.removed.has(n)};
      const next=operate(re,a);next.fastKey=null;
      if(captiveFanIds.includes(n)||n.startsWith('sink-'))next.tailsOut=false;
      freeRackAdvance(re,next,n);
      // Once handled individually, a previously automatic part belongs
      // to the user and must not be returned by an unrelated group.
      if (re.autoParts.has(n)&&!a.inspection) {
        next.autoParts=new Set(re.autoParts);next.autoParts.delete(n);
      }
      pending={next,step:t,id:n};
      if(a.demo){
       if(matchMedia('(prefers-reduced-motion: reduce)').matches||we.stage.dataset.webgl==='unavailable')return finishMove();
       pending.demo=a.demo;pending.pass=0;
       return playExample();
      }
      const moving=a.move||Object.keys(a.flags??{}).some(key=>(joints.has(key)||key.endsWith('/seat'))&&re.flags[key]!==a.flags[key]);
      if(!moving||matchMedia('(prefers-reduced-motion: reduce)').matches||we.stage.dataset.webgl==='unavailable'){
       finishMove();return;
      }
      re={...re,removed:next.removed,flags:next.flags,busy:true,exploded:false};
      const button=document.getElementById('toggle');
      if(button)button.disabled=true;
      document.getElementById('hotspot').hidden=true;
      rs.render(re);
    },
    toggleRack() {
      if(re.busy||re.railLab)return;
      const n = !re.rack,
        t = !n || re.removed.has("cover-1") || !!re.cursor["cover-1"];
      const flags={...re.flags};
      if(re.step===null){
       for(const item of rackLinks)if(!n&&item.type==='ac')flags[item.nearKey]=1;
      }
      // Enter the rack with a chassis view when leaving the parts mat.
      (rn({ flags,patch:null,view:re.table?'iso':re.view,selected:re.patch?null:re.selected,solo:false,table:false,rack:n,railStage:t?2:0,extended:t,exploded:!1 },!!re.selected&&!re.patch),
        we.notify(
          n
            ? t
              ? "已上架，机箱保持拉出"
              : "已上架，可沿滑轨拉出机箱"
            : "已返回工作台",
        ));
    },
    toggleExtended() {
      if(re.busy||re.railLab)return;
      if (!re.rack) return we.notify("请先切换到机架模式。");
      if (!re.extended && Object.keys(disconnected).some(k=>re.flags[k]!==1)){
        if(re.step===null)Ah.patch(rackLinks.find(x=>x.type==='ac'&&!re.flags[x.nearKey]).id+'/near');
        return we.notify('请先在机尾断开四路交流线，再按滑轨说明拉出机箱。');
      }
      if(!re.extended&&re.step===null&&(re.railStage??0)===0){
       const live=rackLinks.find(x=>!re.flags[x.nearKey]);
       if(live){Ah.patch(live.id+'/near');return we.notify('请先拔下 '+live.name+' 服务器端，再拉出机箱。')}
      }
      if (re.extended && (re.removed.has("cover-1")||re.cursor["cover-1"]))
        return we.notify("请先装回机箱上盖，再推入机架。");
      const stage=((re.railStage??(re.extended?2:0))+1)%5;
      const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches&&we.stage.dataset.webgl!=='unavailable';
      rn({patch:null,solo:false,railStage:stage,extended:stage===2,exploded:false,busy:animate,transition:animate,selected:re.step===null?null:re.selected,view:re.step===null?'iso':re.view});
      if(!animate){if(re.selected)rs.focus(re.selected);else rs.view('iso')}
      we.notify(['已推入机架','中轨伸出，继续拉出内轨。','已到检修止挡。','两侧释放杆已下压，保持托稳。','已越过止挡，继续向内推。'][stage]);
    },
    toggleExploded() {
      if(re.busy||re.railLab)return;
      const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches&&we.stage.dataset.webgl!=='unavailable';
      const expand=!re.exploded,selected=re.patch?null:re.selected;
      // The toolbar and the camera share the same preset when leaving the mat.
      const view=expand||(!selected&&re.view==='free')?'iso':re.view;
      (rn({ patch:null,selected,view,table:false,solo:false,exploded:expand,busy:animate,transition:animate },!animate&&!expand&&!!selected),
        we.notify(
          re.exploded
            ? "分解视图仅展示位置关系，不改变拆装状态。"
            : "已退出分解视图",
        ));
    },
    toggleLabels() {
      if(re.busy&&!re.batchMotion)return;
      rn({ labels: !re.labels });
    },
    view(n) {
      if(re.busy&&!re.batchMotion)return;
      (rn({ view: n,autoOverhead:false,nearWork:false }), rs.view(n));
    },
    zoom(n) {
      if(re.busy&&!re.batchMotion)return;
      rs.zoom(n);
    },
    reset() {
      pending=null;lastPress=-Infinity;
      (rn(Na(),false,true), rs.view("iso"), we.notify("已重置，全部部件已装回"));
    },
    training(n,id='all',phase='both',keep=false) {
      if(!n&&re.fastRails)return fastRailExit();
      const task=lessons.get(id);
      if(n&&!task)return;
      if(!n&&re.railLab){
       pending=null;lastPress=-Infinity;
       const mounted=re.lesson==='rack-in'&&!Th();
       rn({...Na(),rack:mounted,extended:!mounted,railStage:mounted?0:null,...(mounted?{removed:new Set(),cursor:{},flags:{...disconnected,...Object.fromEntries(rackLinks.map(d=>[d.nearKey,1]))}}:{})},false,true);
       rs.view('iso');we.notify(mounted?'机箱已就位，保持断电。':'已退出导轨操作。');return;
      }
      if(pending&&!n&&re.step!==null&&!Th()?.safety){
       const {next}=pending;pending=null;
       rn({...next,busy:false,batchMotion:null,playing:null,step:null},true,true);
       we.notify("已退出训练，保留当前拆装状态。");return;
      }
      pending=null;lastPress=-Infinity;
      n
        ? (rn(
            lessonState(task,phase,keep),
            true,true,
          ),
          we.notify(we.stage.clientHeight<410?"":phase==="back"?"已断电，部件已拆出。按原孔位和线标装回。":task.name+" · 请按本步指引操作。"))
        : Th()?.safety ? (rn(Na(),false,true),rs.view("iso"),we.notify("已退出安全准备，返回断电工作台。")) : (rn({ step: null }), we.notify("已退出训练，保留当前拆装状态。"));
    },
  },
  we = rv(Ah),
  rs = X_(we.stage, {
    patch: Ah.patch, select: Ah.select,
    perform: Ah.togglePart,
    settled: finishMove,
    project: (n) => we.project(n),
    hover: (n) => we.hover(n),
    pin:(x,y)=>we.pin(x,y),
    orbit() {
      (!re.busy||re.batchMotion) && re.view !== "free" && rn({ view: "free",autoOverhead:false });
    },
  });
document.getElementById("hotspot").onclick=Ah.togglePart;
rn({});
rs.view("iso");
