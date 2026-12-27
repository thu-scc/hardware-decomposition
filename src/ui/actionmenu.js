// In viewport CSS pixels, shared with the part-label layout. The camera never
// pans to make room for this menu. Its connector follows the live service point
// or the triangle picked on a loose object, even with part labels turned off.
let workRect=null;
const workMenu=document.getElementById('work-action');
const workLine=document.getElementById('work-line');
let workLayout=null,workTargets=[];
function clearWorkAnchor(){
 workRect=null;
 workLine.setAttribute('hidden','');
}
function menuTarget(s,camera,w,h,picker,ring,pins,contact){
 if(ring)return ring;
 const id=s.selected;
 if(!id||s.step!==null&&!currentOp(s)?.key)return;
 function screen(point){
  point.project(camera);
  const x=(1+point.x)*w/2,y=(1-point.y)*h/2;
  if(Math.abs(point.z)<=1&&x>=0&&x<=w&&y>=0&&y<=h)return {x,y};
 }
 // A click on a child, e.g. the disk in a carrier, has higher precision
 // than the single visibility pin for that whole assembly.
 const fitting=s.fastKey||s.cableEnd||s.patch||chosenCap(s);
 const touches=contact?.key&&[s.fastKey,s.cableEnd,s.benchMember,currentOp(s)?.key].includes(contact.key);
 if(contact?.mesh&&(touches||!fitting&&(contact.id===id||s.benchMember&&contact.id===s.benchMember))){
  const picked=screen(contact.local.clone().applyMatrix4(contact.mesh.matrixWorld));
  if(picked)return picked;
 }
 const pin=pins.find(p=>p.id===(s.benchMember??id))??pins.find(p=>p.id===id);
 if(pin&&!fitting)return pin;
 // No sight line through a closed cover. Offer the prerequisite without
 // drawing a leader through the sheet metal to an invisible socket.
 if(s.blocked&&!browsingMat(s)&&!looseFiberPort(s))return;
 const mark=actionMarker(s,currentOp(s));
 if(mark&&(!browsingMat(s)||benchOptic(s)||fitting)){
  const at=mark.g.localToWorld(mark.point.clone()),depth=at.distanceTo(camera.position);
  const q=screen(at);
  if(q){
   picker.pick(q.x,q.y,w,h);
   if(depth-picker.hitDistance()<5)return q;
  }
 }
 if(pin)return pin;
 const body=picker.visibleBounds(id);
 if(!body||body.isEmpty())return;
 const center=screen(body.getCenter(new I()));
 if(center&&picker.pick(center.x,center.y,w,h)===id)return center;
}
function measureWorkMenu(w,h,bar){
 const box=workMenu,iw=box.offsetWidth,ih=box.offsetHeight;
 const exclude=[];
 for(const node of [document.querySelector('.mount-controls'),document.getElementById('context-view')]){
  if(node.offsetWidth)exclude.push([node.offsetLeft-8,node.offsetTop-8,node.offsetLeft+node.offsetWidth+8,node.offsetTop+node.offsetHeight+8]);
 }
 if(bar)exclude.push([bar.x-8,bar.y-10,w-bar.x+8,h]);
 return {iw,ih,w,h,exclude,side:null};
}
function workPosition(layout,anchor,pins,avoid,subject){
 const {w,h,iw,ih,exclude}=layout,pad=10;
 const clamp=(v,max)=>Math.max(pad,Math.min(max-pad,v));
 const area=(x,y,[l,t,r,b])=>Math.max(0,Math.min(x+iw,r)-Math.max(x,l))*Math.max(0,Math.min(y+ih,b)-Math.max(y,t));
 const point=anchor??{x:pad,y:pad},cx=point.x,cy=point.y;
 let best;
 // Prefer a short horizontal callout pointing at the action row. Try the
 // opposing side, then the vertical gaps. Keep some hysteresis on orbit.
 function offer(x,y,side){
  const left=Math.round(clamp(x,w-iw)),top=Math.round(clamp(y,h-ih));
  let score=Math.abs(x-left)+Math.abs(y-top)+(side>1?26:.18*Math.abs(top+Math.min(ih/2,55)-cy))+
   (side===layout.side?-22:0);
  const near=(q,r)=>area(left,top,[q.x-r,q.y-r,q.x+r,q.y+r]);
  if(anchor){
   score+=.35*Math.max(0,left-cx,cx-left-iw);
   if(subject)score+=280*area(left,top,subject)/(iw*ih);
   for(const q of avoid)if(near(q,q.radius))score+=1400;
   score+=Math.max(0,Math.abs(top+ih*.5-cy)-ih*.5)*.8;
   if(near(anchor,34))score+=10000+near(anchor,34);
   if(anchor.second&&near(anchor.second,30))score+=10000+near(anchor.second,30);
   // Prefer the side with fewer neighbouring controls and less hardware.
   for(const p of pins)if(p.x>left-8&&p.x<left+iw+8&&p.y>top-8&&p.y<top+ih+8)score+=8;
  }
  for(const rect of exclude)if(area(left,top,rect))score+=50000+area(left,top,rect);
  if(!best||score<best.score)best={left,top,score,side};
 }
 if(anchor){
  const gap=Math.max(58,Math.min(96,w*.084)),offset=Math.min(ih/2,55);
  for(const side of [0,1]){
   const x=side?cx-iw-gap:cx+gap;
   offer(x,cy-offset,side);
   offer(x,cy-ih+30,side);
   offer(x,cy-24,side);
   for(const rect of exclude){
    if(x+iw>rect[0]&&x<rect[2]){
     if(cy-offset+ih>rect[1]&&cy-offset<rect[3]){
      offer(x,rect[1]-ih-2,side);
      offer(x,rect[3]+2,side);
     }
    }
   }
  }
  offer(cx-iw/2,cy-gap-ih,2);
  offer(cx-iw/2,cy+gap,3);
  // When a near callout covers the selected part, try the visible edges
  // of its silhouette as well. Keep the line tied to the picked fitting.
  if(subject&&area(best.left,best.top,subject)){
   const [l,t,r,b]=subject;
   if(r+iw+pad<w)offer(Math.max(r,cx+gap),cy-offset,0);
   if(l-iw>pad)offer(Math.min(l-iw,cx-gap-iw),cy-offset,1);
   if(t-ih>pad)offer(cx-iw/2,Math.min(t,cy-gap)-ih,2);
   if(b+ih+pad<h)offer(cx-iw/2,Math.max(b,cy+gap),3);
  }
  if(best.score>=1400){
   // A reserved control can span the entire bottom edge on short screens.
   // Slide along it instead of covering the toolbar or a neighbouring plug.
   for(const x of [pad,w-pad-iw,clamp(cx-iw/2,w-iw)]){
    offer(x,pad,2);
    for(const rect of exclude){
     offer(x,rect[1]-ih-2,2);
     offer(x,rect[3]+2,3);
    }
   }
  }
 }else{
  offer(pad,pad,0);
  if(exclude.length)offer(pad,Math.max(...exclude.filter(b=>b[0]<iw+pad&&b[1]<90).map(b=>b[3]+2),pad),1);
 }
 layout.side=best.side;
 return best;
}
// Use the moving module's own envelope. Its parent may be metres
// away after extraction. The other components reuse the picker's bounds.
function workSubject(s,camera,w,h,picker,pins){
 if(currentOp(s)?.safety)return;
 const id=s.selected;
 const unit=sfpUnit(s.cableEnd)??sfpUnits.find(e=>e.plug===s.cableEnd);
 const pin=pins.find(p=>p.id===(s.benchMember??id));
 if(pin&&pin.left!==undefined&&!unit)return [pin.left-6,pin.top-6,pin.right+6,pin.bottom+6];
 const box=picker.visibleBounds(id);
 if(!unit&&(!box||box.isEmpty()))return;
 const q=new I(),min=unit?new I(-7,-5,-14):box.min,max=unit?new I(7,5,46):box.max;
 let l=w,r=0,t=h,b=0;
 for(let i=0;i<8;i++){
  q.set(i&1?max.x:min.x,i&2?max.y:min.y,i&4?max.z:min.z);
  if(unit)q.applyMatrix4(joints.get(unit.optic).g.matrixWorld);
  q.project(camera);
  if(q.z>1||q.z< -1)return;
  const x=(1+q.x)*w/2,y=(1-q.y)*h/2;
  l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
 }
 return [l-9,t-9,r+9,b+9];
}
function placeWorkMenu(s,camera,w,h,picker,bar,ring,pins,contact){
 const box=workMenu;
 if(box.hidden||s.busy)return clearWorkAnchor();
 const at=menuTarget(s,camera,w,h,picker,ring,pins,contact);
 const avoid=[];
 const keepClear=(point,radius)=>{
  const q=point.project(camera);
  if(Math.abs(q.z)<1)avoid.push({x:(1+q.x)*w/2,y:(1-q.y)*h/2,radius});
 };
 for(const key of workTargets){
  // Once unplugged, the plug and its mating header are at different
  // points. Both must remain available to the pointer.
  const seat=harnessSockets.get(key);
  if(seat){
   const {owner,local,depth}=seat;
   keepClear(owner.localToWorld(new I(0,0,depth).applyMatrix4(local.clone().invert())),34);
  }
  const mark=targets.get(key);
  if(!mark)continue;
  keepClear(mark.g.localToWorld(mark.point.clone()),key.startsWith('ac/')?44:18);
 }
 if(!workLayout||workLayout.w!==w||workLayout.h!==h)workLayout=measureWorkMenu(w,h,bar);
 const {iw,ih}=workLayout;
 const {left,top}=workPosition(workLayout,at,pins,avoid,at&&workSubject(s,camera,w,h,picker,pins));
 box.style.transform='translate('+left+'px,'+top+'px)';
 box.removeAttribute('data-pending');
 workRect=[left-5,top-5,left+iw+5,top+ih+5];
 if(!at){
  workLine.setAttribute('hidden','');
  return;
 }
 const {x,y}=at;
 const horizontal=x<left||x>left+iw;
 const endX=horizontal?(x<left?left:left+iw):fi.clamp(x,left+14,left+iw-14);
 const endY=horizontal?fi.clamp(y,top+16,top+ih-16):(y<top?top:top+ih);
 const gap=ring?20:4;
 const dirX=Math.sign(endX-x),dirY=Math.sign(endY-y);
 const bendX=endX-(horizontal?dirX*14:0),bendY=endY-(horizontal?0:dirY*14);
 const length=Math.hypot(bendX-x,bendY-y)||1;
 const startX=x+(bendX-x)*gap/length,startY=y+(bendY-y)*gap/length;
 const dot=workLine.lastElementChild;
 workLine.removeAttribute('hidden');
 workLine.firstElementChild.setAttribute('d','M'+startX+' '+startY+'L'+bendX+' '+bendY+'L'+endX+' '+endY);
 dot.setAttribute('cx',x);dot.setAttribute('cy',y);
 dot.style.display=ring?'none':'';
}

function capTitle(cap){
 return 'GPU '+cap.gpu+' · NVLink '+cap.letter+' 位保护盖';
}
// Build the display from the same live operation, whole-part plan and
// alternatives as the inspector. A physical port on a group selects that
// one plug. Its separate group row always says how many plugs will move.
function workCommands(s){
 const el=id=>document.getElementById('work-'+id);
 const box=workMenu,step=el('step'),piece=el('piece'),member=el('member'),choices=el('choices');
 const lesson=s.step!==null,check=lesson&&An[s.step],id=s.selected;
 const resume=check&&check.part!==id;
 const warning=el('warning'),entering=box.hidden;
 workLayout=presentedActions=null;
 clearWorkAnchor();
 box.hidden=s.busy||s.solo||s.exploded||!id&&!lesson;
 box.toggleAttribute('data-lesson',lesson);
 if(box.hidden)return;
 if(entering)box.setAttribute('data-pending','');
 const finish=el('finish');
 const done=lesson&&!check;
 finish.hidden=!done;
 if(done){
  el('name').textContent=taskTitle(s)+'完成';
  for(const child of [step,piece,member,choices,warning,el('focus'),el('dismiss'),el('port'),el('fast')])child.hidden=true;
  workTargets=[];
  box.removeAttribute('data-blocked');
  el('next').hidden=s.phase!=='out';
  return;
 }
 choices.hidden=false;
 const {op,plan,related,items,piece:wholeLabel}=presentedActions=partActions(s);
 const patch=rackItem(s);
 const whole=!!wholeLabel;
 const optic=sfpUnit(s.cableEnd),plate=blankControls.get(s.fastKey),cap=chosenCap(s);
 const grip=browsingMat(s)&&s.benchMember?.startsWith('plug/')&&cableByCode.get(s.benchMember.slice(5));
 const name=lesson?(Sh(s.step+1)+' / '+An.length+' · '+(check.safety?(check.key?'交流电源':'安全检查'):Dn(check.part))):
  patch?patch.item.name+' · '+(patch.near?'服务器端':patch.item.type==='ac'?'PDU 端':'交换机端'):
  s.fastRails?'内轨螺钉':activeCord(s)?.name||cableByCode.get(s.cableEnd)?.lead?.name||
  (grip&&grip.id===id?'已选插头 · '+grip.name:'')||
  (cap?capTitle(cap):plate&&op?.key.startsWith(id+'/blank')?slotName(plate):optic?'P'+optic.n+' SFP28 光模块':selectedPartName(s,id));
 if(entering||el('name').textContent!==name)box.scrollTop=0;
 el('name').textContent=name;
 el('focus').hidden=!!(resume||check?.safety&&!check.key);
 el('dismiss').hidden=lesson;
 piece.hidden=!whole;
 if(whole){
  piece.innerHTML=Te(plan.finish?.icon??(plan.install?'install':'remove'))+wholeLabel;
  piece.title='按顺序完成本件操作';
 }
 const port=op&&fanFramePort(s,op);
 const label=resume?check.returnLabel??'返回'+Dn(check.part):op?.button??op?.label;
 const selectPort=el('port');
 selectPort.hidden=!port||!!s.blocked;
 if(port)selectPort.innerHTML=Te('focus')+'选择 '+cableByCode.get(port).name+' 主板端';
 step.hidden=!label||!!s.blocked&&!resume;
 if(!step.hidden){
  step.innerHTML=Te(resume?'focus':actionIcon(op))+label;
  if(whole&&step.textContent===piece.textContent)piece.hidden=true;
 }
 member.hidden=!related;
 if(related)member.innerHTML=Te('focus')+related.label;
 workTargets=workFasteners(s,el('fast'));
 // Keep the whole demonstration visible, including the other three
 // power inlets. A training step can use the lid as a logical owner.
 if(check?.demo){
  const keys=check.demo.passes.flatMap(pass=>pass.flatMap(a=>[a.key,...Object.keys(a.flags??{})]));
  workTargets=[...new Set(keys.filter(key=>targets.has(key)))];
 }else if(id==='ocp-1'){
  // Both channels stay independently selectable when one is in use.
  for(const e of sfpUnits)workTargets.push(e.bail,e.plug,e.optic,id+'/jack'+e.n,id+'/cage'+e.n);
 }else if(id?.startsWith('dimm-')){
  workTargets.push(id+'/slot',id+'/front',id+'/rear');
 }else if(id?.startsWith('cpu-')){
  workTargets.push(id+'/force',id+'/rail');
 }else if(id?.startsWith('wire-')){
  workTargets.push(id+'/a',id+'/b',id+'/branch');
  for(const end of cableByPart.get(id)??[]){
   if(end.insert?.key)workTargets.push(end.insert.key);
   if(end.pull?.key)workTargets.push(end.pull.key);
  }
  workTargets=[...new Set(workTargets)];
 }
 const html=items.map(({code,label})=>{
  const icon=/^(查看|定位|操作|切到|选择)/.test(label)?'focus':
    actionIcon({label:label.replace(/^P\d+ · /,'')});
  return '<button type="button" class="secondary" data-part-choice="'+code+'">'+Te(icon)+label+'</button>';
 }).join('');
 if(choices.workSignature!==html){
  choices.innerHTML=html;
  choices.workSignature=html;
 }
 const reason=!resume&&(s.blocked||op?.orderNote||(!whole&&step.hidden&&plan?.reason));
 warning.hidden=!reason;
 warning.textContent=reason||'';
 box.hidden=piece.hidden&&step.hidden&&member.hidden&&!reason&&!items.length&&el('fast').hidden;
 box.toggleAttribute('data-blocked',!!s.blocked);
}

// The numbered buttons choose a fastener. Only a labelled operation turns it.
// Use the same availability, captive status and order hints as the inspector.
function workFasteners(s,holder){
 const {items,resume}=partActions(s).fast;
 const enabled=items.filter(r=>!r.disabled);
 const show=enabled.length>1||enabled.length===1&&!enabled[0].active;
 holder.hidden=!show&&!resume;
 if(holder.hidden)return [];
 const label=s.selected?.startsWith('jumper-')?'螺柱':'螺钉';
 const caption=enabled.length===1?'选择':'选择'+label;
 const html=(!show?'':'<span>'+caption+'</span>'+enabled.map(r=>
  '<button type="button" data-work-screw="'+r.key+'" aria-pressed="'+r.active+
  '" aria-label="选择'+r.name+'，'+r.state+'" title="'+r.name+' · '+r.state+'">'+(enabled.length===1?r.name.split(' · ').at(-1):r.label)+'</button>').join(''))+
  (resume?'<button type="button" data-work-resume>继续原步骤</button>':'');
 if(holder.innerHTML!==html)holder.innerHTML=html;
 return enabled.map(r=>r.key);
}
document.getElementById('work-fast').onclick=event=>{
 const key=event.target.closest('[data-work-screw]')?.dataset.workScrew;
 if(key)fastSelect(key);
 if(event.target.closest('[data-work-resume]'))fastResume();
};

// Keep multi-part and session-wide commands out of the local pick list.
// There is no second set of grouping, interlock or restore rules here.
function workToolsAvailable(s){
 const b=s.batchMotion;
 return !s.busy||!!(b&&!b.single&&!b.example&&s.step===null&&!s.rack);
}
function workToolsContent(s){
 const row=(code,name,icon)=>'<button type="button" data-work-tool="'+code+'">'+Te(icon)+name+'</button>';
 if(s.step!==null)return row('restart','再练一次','reset')+row('tasks','选择其他任务','course')+row('exit','返回自由探索','back');
 if(s.fastRails)return row('rails-back','结束内轨单练','back');
 if(s.solo)return row('inspect','返回装配位置','back');
 if(s.exploded)return row('combine','合并视图','layers');
 const selected=!s.busy&&s.selected&&!s.cableEnd&&!s.fastKey&&!s.patch&&!chosenCap(s);
 const id=s.selected;
 let html=selected?'<section>'+row('inspect','单件细看','focus')+
  (id.startsWith('gpu-')?row('card','H100 本体拆装','course'):'')+
  (id==='cover-1'&&!s.table?row('rails','单练内轨螺钉','tools'):'')+'</section>':'';
 if(s.rack){
  const links=rackLinks.map(item=>{
   const button=(side,label,key)=>'<button type="button" data-work-jack="'+item.id+'/'+side+
    '" aria-pressed="'+(s.patch===item.id+'/'+side)+'" title="'+(s.flags[key]?'已拔下':'已接入')+'">'+label+'</button>';
   return '<div><span>'+item.name+'</span>'+button('near',item.port,item.nearKey)+button('far',item.far,item.farKey)+'</div>';
  });
  if(!id&&!s.table&&!s.patch)html+=row('rails','单练内轨螺钉','tools');
  return html+'<section class="work-links"><strong>选择机柜接头</strong>'+links.join('')+'</section>';
 }
 const groups=deskGroups();
 function group(g){
  const state=batchState(s,g),name=g.kind==='all'?'整机':g.kind==='ocp'?'网卡、光模块及光纤':g.name;
  const action=(mode,icon,label,disabled)=>'<button type="button" data-work-batch="'+mode+'" data-kind="'+g.kind+
   '" aria-label="'+name+' · '+label+'"'+(disabled?' disabled':'')+'>'+Te(icon)+label+'</button>';
  return '<section><strong>'+name+'</strong><div>'+action('out','remove','全部拆下',state.out)+
    action('back','install','全部装回',state.back)+'</div></section>';
 }
 if(!s.busy){
  const kind=id?es(id)?.kind:s.batchKind;
  const peers=groups.find(g=>g.kind!=='all'&&g.kind===kind);
  if(peers)html+=group(peers);
  html+=group(groups[0]);
 }
 const key=!s.busy&&deskSignature(s);
 const stops=stopStates().map(({name,signature},i)=>'<button type="button" data-work-stop="'+i+
  '" aria-pressed="'+(signature===key)+'">'+name+'</button>').join('');
 return html+'<section><strong>直接切换拆装状态</strong><div class="work-stops">'+stops+
  '</div></section>'+row('dag','查看拆装依赖图','layers');
}
function bindWorkTools(actions){
 const root=document.getElementById('work-tools'),toggle=root.firstElementChild,panel=root.lastElementChild;
 function close(focus=false){
  if(panel.hidden)return false;
  panel.hidden=true;toggle.setAttribute('aria-expanded','false');
  if(focus)toggle.focus({preventScroll:true});
  return true;
 }
 toggle.onclick=()=>{
  if(close())return;
  if(!workToolsAvailable(re))return;
  panel.innerHTML=workToolsContent(re);
  panel.hidden=false;toggle.setAttribute('aria-expanded','true');
  panel.scrollTop=0;
 };
 panel.onclick=event=>{
  const btn=event.target.closest('button');
  if(!btn||!workToolsAvailable(re)||btn.disabled)return;
  const {workBatch,kind,workStop,workTool,workJack}=btn.dataset;
  if(re.busy&&workStop===undefined&&workTool!=='dag')return;
  close(true);
  if(workBatch)return deskBatch(workBatch,kind);
  if(workStop!==undefined)return jumpToStop(+workStop);
  if(workJack)return actions.patch(workJack);
  const commands={
   inspect:actions.inspect,combine:actions.toggleExploded,dag:()=>openFlow(re),
   rails:fastRailStart,'rails-back':fastRailExit,card:()=>actions.training(true,'h100','out'),
   restart:()=>actions.training(true,re.lesson,re.phase),tasks:()=>pickLesson(actions),exit:()=>actions.training(false)
  };
  commands[workTool]?.();
 };
 const outside=event=>{if(!panel.hidden&&!root.contains(event.target))close()};
 document.addEventListener('pointerdown',outside);
 document.addEventListener('focusin',outside);
 return {dismiss:()=>close(true),sync(s){toggle.disabled=!workToolsAvailable(s);close()}};
}
