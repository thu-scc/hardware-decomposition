// Use the scheduler's actual waves, including the separate lift and
// underside access steps. Hidden intermediate nodes still carry order.
function dagButton(){
 return '<button type="button" data-dag aria-haspopup="dialog" aria-label="查看拆装依赖图" title="查看拆装依赖图（DAG）"><svg class="icon" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="7" y="1.5" width="6" height="5" rx="1.2"/><path d="M10 7v3M4 13v-3h12v3"/><rect x="1" y="13" width="6" height="5" rx="1.2"/><rect x="13" y="13" width="6" height="5" rx="1.2"/></svg>依赖图</button>';
}
function stageName(n,install){
 if(n==='gpuCaps'&&install)return '取下保护盖';
 return install&&n==='daughter'?'水平托板':install&&n==='support'?'落板并锁紧':batchNames[n];
}
function flowData(motion,install,includeBlanks=false){
 const groups=deskGroups(),order=serviceGraph(groups,deskLinks(groups));
 const levels=motion?.levels||batchSchedule([...groups[0].ids.filter(id=>includeBlanks||servicePart(id)),inletId,'support-1','fanPlug-29','lan-1','fiber-1','dac-1'].map(id=>({id})),install);
 // On refit the bridge is an intermediate step between inserting and
 // fastening the cards. A bridge-only job keeps its own prerequisites.
 const sequence=levels.flat(),align=install&&sequence.includes('gpuBolts');
 const owner=k=>align&&k==='bridge'?'gpu':stageOwner(k);
 const present=new Set(sequence.map(owner)),parents=new Map(),edges=[];
 const stages=name=>sequence.filter(k=>owner(k)===name);
 const link=(from,to)=>edges.push(install?[to,from]:[from,to]);
 for(const {name,needs} of order){
  const ancestors=new Set();
  for(const pre of needs){
   if(present.has(pre))ancestors.add(pre);
   for(const k of parents.get(pre))ancestors.add(k);
  }
  parents.set(name,ancestors);
  if(!present.has(name))continue;
  const row=stages(name);
  // A card on the mat can be capped independently of the rear blanks.
  for(let i=1;i<row.length;i++)link(row[i]==='gpuCaps'&&row.includes('gpu')?'gpu':row[i-1],row[i]);
  // Omit transitive shortcuts, keeping the same reachability.
  for(const from of ancestors)if(![...ancestors].some(v=>parents.get(v).has(from)))
   link(from==='drive'?stages(from)[0]:stages(from).filter(k=>k!=='gpuCaps').at(-1)??stages(from)[0],row[0]);
 }
 return {rows:install?levels.slice().reverse():levels,edges};
}
function openFlow(s){
 let motion=s.batchMotion;
 const op=currentOp(s);
 const fixing=s.selected?.startsWith('gpu-')&&op?.key?.startsWith(s.selected+'/bolt'),inlet=op?.key===inletKey;
 let install=motion?.install??(fixing||inlet?!op.remove:s.selected?onMat(s,s.selected):s.removed.size>0);
 let focus=motion?null:fixing?'gpuBolts':inlet?'inlet':s.selected?deskNode(s.selected):s.batchKind!=='all'&&s.batchKind!=='wire'?s.batchKind:null;
 const dialog=document.createElement('dialog');
 dialog.id='flow-dialog';dialog.setAttribute('aria-labelledby','flow-title');
 dialog.innerHTML='<div class="flow-top"><h2 id="flow-title">拆装依赖图 <small>DAG</small></h2>'+
  (motion?'<strong id="flow-phase" role="status"></strong>':'')+
  '<div class="flow-toggle" role="group" aria-label="查看顺序"'+(motion?' hidden':'')+'><button>拆下</button><button>装回</button></div>'+
  '<button class="square" aria-label="关闭依赖图" autofocus>'+Te('close')+'</button></div>'+
  '<div class="flow-help">箭头指向后续操作，同类部件同步操作。点选节点查看关联。<span class="flow-pan" hidden>可左右滚动查看其他分支</span>'+
  (motion?'<span><i></i>已完成<i></i>进行中</span>':'')+'</div>'+
  '<div class="flow-scroll" tabindex="0" aria-label="依赖图，可滚动查看"><div class="flow-plot"></div></div>'+
  '<div class="flow-info" aria-live="polite"></div>';
 document.body.append(dialog);
 const plot=dialog.querySelector('.flow-plot'),info=dialog.querySelector('.flow-info'),scroll=plot.parentNode;
 const toggles=dialog.querySelectorAll('.flow-toggle button');
 const close=dialog.querySelector('.square');
 close.onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 dialog.onclose=()=>{dialog.remove();if(!document.activeElement||document.activeElement===document.body)document.querySelector('[data-dag]')?.focus({preventScroll:true})};
 const lane={lan:2,dac:4,fiber:9,raid:2,raidBlank:2,nvme:2,sas:2,gpuCaps:6,gpuFeed:5,gpuBlank:5,nicBlank:5,disk:8,optics:9,ioPlate:5,trim:0,intake:8,cage:8,bpframe:7,backplane:7,psu:0,fanPlug:1,fan:1,loom:1,fanframe:1,dimm:2,sink:3,cpu:3,brace:4,nic:4,standby:4,
  cover:4.5,support:4.5,under:4.5,daughter:4.5,main:4.5,battery:6,power:4,bridge:5,gpu:5,gpuBolts:5,signal:5,riser:5,
  aiom:6,bp:7,sata:7,inlet:6,panel:8,drive:8,blank:8,cooling:9,ocp:9};
 const label=n=>stageName(n,install);
 function draw(){
  toggles.forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===install)));
  const {rows,edges}=flowData(motion,install,s.selected?.startsWith('blank-')||s.batchKind==='blank');
  // Keep chains in the same lane when a partially assembled machine
  // omits rows. Only independent leaves can share a preferred column.
  const used=new Set(rows.flat().map(n=>lane[n]));
  if(used.has(4.5)&&used.has(4)&&used.has(5))used.delete(4.5);
  const columns=[...used].sort((a,b)=>a-b);
  const lanes=new Map();
  let count=columns.length;
  for(const row of rows){
   const occupied=[];
   for(const n of [...row].sort((a,b)=>+['drive','blank','cooling'].includes(a)-+['drive','blank','cooling'].includes(b))){
    const original=columns.indexOf(lane[n]);
    let i=original===-1?columns.indexOf(4)+.5:original;
    while(occupied.some(k=>Math.abs(k-i)<1))i=Math.floor(i)+1;
    occupied.push(i);lanes.set(n,i);count=Math.max(count,Math.ceil(i+1));
   }
  }
  const height=rows.length*64,pos=new Map();
  let nodes='';
  rows.forEach((row,i)=>{
   const y=i*64+32;
   nodes+='<span class="flow-num" style="top:'+y+'px">'+Sh(i+1)+'</span>';
   [...row].sort((a,b)=>lane[a]-lane[b]).forEach((n,j)=>{
    const x=84+100*lanes.get(n);
    pos.set(n,{x,y});
    const txt=label(n);
    nodes+='<button data-node="'+n+'" data-row="'+i+'" style="left:'+x+'px;top:'+y+'px" title="'+label(n)+'">'+txt+'</button>';
   });
  });
  // Each scheduled operation occupies its own row. Keep incoming and
  // outgoing bends on opposite sides of the gap between adjacent rows.
  const trunks=[],turns=[],routes=[];
  const gaps=Array.from({length:count+1},(_,j)=>34+100*j);
  for(const [from,to] of edges){
   const a=pos.get(from),b=pos.get(to),y=a.y+16,z=b.y-19;
   const source=install?to:from,target=install?from:to;
   // Give adjacent fork/join pairs individual sockets. A shared line
   // between them would suggest an extra dependency in the reverse view.
   let dx=0,ex=0;
   if(source==='brace'&&target==='gpu'){dx=18;ex=-18}
   if(source==='aiom'&&target==='bp'){dx=18;ex=-18}
   if(source==='sata'&&target==='panel'){dx=18;ex=-12}
   const x=a.x+(install?ex:dx),end=b.x+(install?dx:ex);
   const route={from,to,d:'M'+x+' '+y};
   routes.push(route);
   if(b.y-a.y<=64){
    const mid=a.y+32;
    if(x!==end){
     turns.push({y:mid,x,end});
     route.d+='V'+mid+'H'+end;
    }
   }else{
    const top=a.y+26,bottom=b.y-26;
    const obstacles=[...pos.values()].filter(p=>p.y>a.y&&p.y<b.y);
    // Only a genuine fork or join may share a vertical run. Reserve the
    // full interval, including bends near the neighbouring rows.
    const clear=k=>obstacles.every(p=>Math.abs(p.x-k)>=49)&&trunks.every(t=>
     Math.abs(k-t.x)>=8||top>t.bottom||bottom<t.top||from===t.from||to===t.to);
    const center=install?end:x;
    const candidates=[center,install?x:end,...gaps.slice().sort((p,q)=>Math.abs(p-center)-Math.abs(q-center))];
    let trunk=candidates.find(clear);
    if(trunk===undefined){
     trunk=gaps.at(-1)+10;gaps.push(trunk);
    }
    trunks.push({x:trunk,top,bottom,from,to});
    turns.push({y:top,x,end:trunk},{y:bottom,x:trunk,end});
    route.run={x:trunk,top,bottom,offset:top-y+Math.abs(trunk-x)};
    route.d+='V'+top+'H'+trunk+'V'+bottom+'H'+end;
   }
   route.d+='V'+z;
  }
  const width=gaps.at(-1)+4;
  dialog.style.width=Math.max(670,width+48)+'px';
  plot.style.width=width+'px';plot.style.height=height+'px';
  // Break the vertical stroke only at true crossings. A T junction
  // remains continuous, and edge highlighting cannot erase the gaps.
  const paths=routes.map(({from,to,d,run})=>{
   let dash='';
   if(run){
    const {x,top,bottom,offset}=run;
    const cuts=new Set(turns.filter(t=>top<t.y&&t.y<bottom&&
     Math.min(t.x,t.end)<x&&x<Math.max(t.x,t.end)).map(t=>t.y));
    if(cuts.size){
     let prev=top-offset;
     for(const y of [...cuts].sort((a,b)=>a-b)){
      dash+=(y-prev-3)+' 6 ';prev=y+3;
     }
     dash=' stroke-dasharray="'+dash+(width+height)+' 0"';
    }
   }
   return '<path data-from="'+from+'" data-to="'+to+'" d="'+d+'"'+dash+'/>';
  }).join('');
  plot.innerHTML='<svg width="'+width+'" height="'+height+'" aria-hidden="true"><defs>'+
   ['#8a9db9','#205aea'].map((color,i)=>'<marker id="flow-tip'+i+'" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 8 4 0 8Z" fill="'+color+'"/></marker>').join('')+
   '</defs>'+paths+'</svg>'+nodes;
  const buttons=plot.querySelectorAll('button'),pathsEl=plot.querySelectorAll('path[data-from]');
  function mark(n){
   focus=n;
   const prev=edges.filter(e=>e[1]===n).map(e=>e[0]),next=edges.filter(e=>e[0]===n).map(e=>e[1]);
   for(const b of buttons){
    const k=b.dataset.node;
    b.setAttribute('aria-pressed',String(n===k));b.classList.toggle('linked',prev.includes(k)||next.includes(k));
   }
   const lit=[];
   for(const p of pathsEl){
    const hot=p.dataset.from===n||p.dataset.to===n;
    p.classList.toggle('lit',hot);if(hot)lit.push(p);
   }
   for(const p of lit)p.parentNode.append(p);
   info.innerHTML=n?'<strong>'+label(n)+'</strong><span>前置　'+(prev.map(label).join('、')||'无')+'</span><span>后续　'+(next.map(label).join('、')||'无')+'</span>':
    '<span>'+(motion?'本次操作':'完整流程')+'共 '+rows.length+' 批，包含 '+pos.size+' 个节点。'+(!motion?'仅显示直接依赖，已完成的操作会在实际播放时跳过。':'')+'</span>';
  }
  for(const b of buttons)b.onclick=()=>mark(focus===b.dataset.node?null:b.dataset.node);
  mark(focus);
  dialog.updateFlow=(phase,finished=false)=>{
   if(!motion)return;
   if(finished){
    motion=null;
    dialog.querySelector('#flow-phase').remove();
    dialog.querySelector('.flow-toggle').hidden=false;
    dialog.querySelector('.flow-help i')?.parentNode.remove();
    draw();
    return;
   }
   if(!focus){
    const y=phase*64;
    if(y<scroll.scrollTop||y+64>scroll.scrollTop+scroll.clientHeight)scroll.scrollTop=y+32-scroll.clientHeight/2;
   }
   const name=install?'装回':'拆下';
   dialog.querySelector('#flow-phase').textContent=name+' · 第 '+(phase+1)+' / '+rows.length+' 批';
   for(const b of buttons){
    b.classList.toggle('passed',+b.dataset.row<phase);
    const active=+b.dataset.row===phase;
    b.classList.toggle('playing',active);
    if(active)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
   }
  };
  dialog.updateFlow(motion?.phase??0);
  dialog.querySelector('.flow-pan').hidden=width<=scroll.clientWidth;
  const center=pos.get(focus);
  scroll.scrollLeft=Math.max(0,(center?.x??width/2)-scroll.clientWidth/2);
  scroll.scrollTop=Math.max(0,(center?.y??(motion?.phase??0)*64+32)-scroll.clientHeight/2);
 }
 toggles.forEach((b,i)=>b.onclick=()=>{install=!!i;draw()});
 dialog.showModal();draw();
}
