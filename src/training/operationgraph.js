// A dependency can end at a socket, a latch or a carrier. Keep the
// original operation objects so a manual stroke, a lesson and a batch
// all drive the same joints. The opposite end is never implied.
const socketJobs=new Map();
const traySupportKey='daughter-1/prelift';
const panelCarry='wire-42/carry';
const routeJobs=new Map(['wire-42',...bpEnds.keys()].map(id=>[id+'/carry',id]));
function socketJob(id,flag,release){
 const pr=procedures.get(id),key=id+'/'+flag,catchKey=release&&id+'/'+release;
 const steps=out=>pr.ops.filter(op=>op.remove===out&&(
   op.flags[key]===+out||out&&catchKey&&op.flags[catchKey]===1
 )).map(op=>({...op,cableDirect:true,portOnly:key}));
 const job={id,flag:key,catchKey,out:steps(true),back:steps(false)};
 if(!job.out.length||!job.back.length)throw Error('缺少插头操作 '+key);
 socketJobs.set(key,job);
 return job;
}
for(const [id,job] of bpEnds)socketJobs.set(job.flag,{id,catchKey:id+'/clipB',...job});
const hostPorts=raidLeads.map(id=>socketJob(id,'lift','clipA'));
const storagePorts=raidLeads.map(id=>socketJob(id,'pull','clipB'));
if(withRaid)storagePorts.push(socketJob('wire-45','liftB','clipC'));
else storagePorts.push(socketJob('wire-41','liftB','clipB'));
const frontSockets=[...storagePorts,...Array.from(bpEnds.values(),e=>socketJobs.get(e.flag))];
for(const id of [...upperLeads,...lowerLeads,...aiomLeads]){
 socketJob(id,'lift','clipA');
 socketJob(id,'pull','clipB');
}
for(const id of yLeads){
 socketJob(id,'lift','clipA');
 socketJob(id,'liftB','clipB');
}
for(const id of bpEnds.keys())socketJob(id,'lift','clipA');
if(!withRaid)socketJob('wire-41','liftA','clipA');
socketJob('wire-42','lift');
socketJob('wire-42','pull');
function portSteps(ports,out){
 return (out?ports:ports.slice().reverse()).flatMap(p=>out?p.out:p.back);
}
function portComplete(s,job){
 return !!s.flags[job.flag]||onMat(s,job.id);
}
function runPort(s,job,install,log){
 if(s.removed.has(job.id)||!!s.flags[job.flag]!==install)return;
 for(const op of install?job.back:job.out){
  if(op.key===job.catchKey&&s.flags[op.key])continue;
  applyBatchAction(s,op,log);
 }
}
// Resolve only the required portion of a loom. If a second task later
// requests the entire cable, that task supersedes the socket-only work.
function serviceOwner(token){
 if(routeJobs.has(token))return routeJobs.get(token);
 if(token===inletKey||token===inletRouteKey)return inletId;
 return socketJobs.get(token)?.id??parkJob(token)?.id??token;
}
function socketOnly(s,id){
 if(s.removed.has(id))return false;
 const ends=cableByPart.get(id);
 return !!ends?.some(e=>s.flags[e.flag])&&ends.every(e=>
  (!s.flags[e.flag]||socketJobs.has(e.flag))&&!s.flags[e.catchKey]);
}
function requestedPorts(s,id,targets,install,log){
 const jobs=[...socketJobs.values()].filter(job=>job.id===id&&targets.has(job.flag));
 // Feed just the backplane sockets if they would be covered by the
 // carrier. The S8 ends may still have no card to plug into.
 if(install&&s.removed.has(id)&&(jobs.some(job=>storagePorts.includes(job))||
    targets.has(id+'/carry')))
  applyBatchAction(s,procedures.get(id).ops.find(op=>op.move===-1),log);
 for(const job of install?jobs.reverse():jobs)runPort(s,job,install,log);
}

// A step is identified by its procedure index, not the surface name.
// The same handle, screw or shell can be used several times in one job.
function operationStage(op){
 const {part:id,key,index,remove}=op,k=key.split('/')[1],group=deskNode(id);
 const external=patchLane(key.replace('/jack','/plug').replace('/port','/plug'));
 if(external)return external.split('-')[0];
 if(id===fanFrameId)return k==='grip'?'fanframe':'fanFramePrep';
 if(fanLoomIds.includes(id)&&k==='a')return 'fanPlug';
 if(id==='daughter-1')return /^(align|lift|seat)$/.test(k)?'daughter':'support';
 if(group==='drive'){
  const split=procedures.get(id).ops.find(a=>a.remove===remove&&a.key===id+'/bench');
  return split&&(remove?index>split.index:index<split.index)?'disk':'drive';
 }
 if(group==='gpu'){
  if(nvCapInfo(key))return 'gpuCaps';
  if(k.startsWith('bolt'))return 'gpuBolts';
  if(k==='clip'||k==='plug')return 'gpuFeed';
 }
 if(group==='sink'&&k==='plug')return 'cooling';
 if(group==='ocp'&&/^(optic|bail|cage)/.test(k))return 'optics';
 if(group==='riser'&&/^(bracket|bolt|edge)/.test(k))return 'ioPlate';
 if(['gpu','nic','raid'].includes(group)&&k.startsWith('blank'))return group+'Blank';
 return group;
}
const operationGraphs=new Map();
function operationGraph(install,state){
 // Four independent rear bays determine which header strokes can
 // follow the guide. A returned 39B may also need a temporary release.
 const exposed=install&&state?fanLoomIds.filter(w=>fanHeaderAccessible(state,w)):[];
 const onBench=exposed.length&&state.removed.has(fanFrameId);
 const source=state?.batchMotion?.before??state;
 const borrow=install&&source?.removed.has(lowerFeedId)&&holdsLowerFeed(source);
 const freeLower=install&&!state?.batchMotion&&state?.removed.has(lowerFeedId);
 const release=borrow&&(state.batchMotion?'bpRelease':'bp');
 const cacheKey=(exposed.length?exposed.join()+':'+onBench:install)+':'+(release||(freeLower?'free':''));
 if(operationGraphs.has(cacheKey))return operationGraphs.get(cacheKey);
 const groups=deskGroups(),nodes=new Map(),owners=new Map(),stages=new Map(),ports=new Map();
 const graph={nodes,owners,stages,ports,install};
 const add=(map,key,value)=>{
  if(!map.has(key))map.set(key,[]);
  map.get(key).push(value);
 };
 const edge=(a,b)=>{
  if(!a||!b||a===b)return;
  a.next.add(b);b.prev.add(a);
 };
 const chain=xs=>xs.slice(1).forEach((n,i)=>edge(xs[i],n));
 // Runs describe the real fastener set, including hole targets on refit.
 // Independent screws fork after the prior action and join before lifting.
 // A filler must be in place before its own screw, not its neighbour's.
 function mechanicalPath(id,list){
  const hardware=fastHardware.parts.get(id);
  let prior=[];
  for(let i=0;i<list.length;){
   const n=list[i],turn=hardware?.runs.get(n.op.index);
   const parallel=turn&&!id.startsWith('sink-')&&!id.startsWith('cpu-');
   let pass=[n];i++;
   if(parallel)while(i<list.length&&hardware.runs.get(list[i].op.index)===turn)pass.push(list[i++]);
   else if(n.stage==='gpuCaps')while(list[i]?.stage==='gpuCaps')pass.push(list[i++]);
   const branches=new Map();
   for(const member of pass){
    const side=turn?.spare?member.op.key.match(/[AB]$/)?.[0]??'single':member.key;
    add(branches,side,member);
   }
   const ends=[];
   for(const row of branches.values()){
    for(const before of prior)edge(before,row[0]);
    chain(row);ends.push(row.at(-1));
   }
   prior=ends;
  }
 }
 const first=id=>owners.get(id)?.[0];
 const step=(id,key)=>owners.get(id)?.find(n=>n.op.key===id+'/'+key);
 const carry=id=>owners.get(id)?.find(n=>n.op.move);
 const board='daughter-1';
 const nodeOf=op=>{
  if(!op)return;
  if(op.park)return nodes.get(op.part+'@park');
  if(captiveFanIds.includes(op.part)||yLeads.includes(op.part)&&op.key.startsWith('gpu-')){
   const host=op.key.split('/')[0];
   return owners.get(host)?.find(n=>n.op.key===op.key);
  }
  return nodes.get(op.part+'@'+op.index);
 };
 graph.lookup=op=>op?.fanPlugs?Object.keys(op.flags).flatMap(k=>ports.get(k)??[]):[nodeOf(op)].filter(Boolean);
 for(const id of [...groups[0].ids,inletId]){
  for(const op of procedures.get(id).ops){
   if(op.remove===install||op.fanPlugs||yLeads.includes(id)&&op.key.startsWith('gpu-'))continue;
   const key=id+'@'+op.index,stage=operationStage(op);
   const n={key,id,op,stage,prev:new Set(),next:new Set(),requires:new Set()};
   nodes.set(key,n);add(owners,id,n);add(stages,stage,n);
  }
 }
 // Split the connector and its latch from the other ends on this lead.
 // An extension retained by the fan carrier has a separate service port.
 for(const [id,ends] of cableByPart){
  const list=owners.get(id);
  if(!list)continue;
  for(const e of ends){
   const port=(install?[e.insert,e.lock]:[e.release,e.pull]).filter(Boolean)
    .map(nodeOf).filter(Boolean);
   // On a Slimline plug the last stroke is a visual check of the
   // spring. It has no joint delta, but closes that end's procedure.
   if(install&&id==='wire-41')port.push(step(id,e.catchKey.split('/')[1]));
   if(port.length)ports.set(e.flag,port);
  }
 }
 for(const [id,list] of owners){
  if(id===fanFrameId){
   const lift=step(id,'guide'),grip=carry(id);
   for(const bolt of list.filter(n=>n.op.key.includes('/bolt')))if(install)edge(lift,bolt);else edge(bolt,lift);
   for(const wire of fanLoomIds){
    const head=step(wire,'a');
    head.accessViaFan=carry(fanAccessFan(wire));
    if(exposed.includes(wire)){
     edge(grip,head);edge(grip,lift);
     // A cartridge can still be installed on the mat. In the chassis
     // its first alignment closes the opening to both headers.
     if(!onBench)edge(head,step(fanAccessFan(wire),'seat'));
    }else chain(install?[grip,head,lift]:[lift,head,grip]);
   }
   continue;
  }
  if(id.startsWith('wire-')){
   const body=carry(id);
   for(const e of cableByPart.get(id)??[]){
    const port=ports.get(e.flag);
    if(!port)continue;
    if(fanLoomIds.includes(id)&&e.flag===id+'/lift')continue;
    chain(install?[body,...port]:[...port,body]);
   }
   continue;
  }
  if(id==='riser-1'||id==='ocp-1'){
   const inside=list.filter(n=>!['lan','fiber','optics'].includes(n.stage)&&!/\/(com|vga)$/.test(n.op.key));
   mechanicalPath(id,inside);
   const join=install?inside.at(-1):inside[0];
   for(const e of cableByPart.get(id)){
    const port=ports.get(e.flag);
    if(!port)continue;
    const optic=id==='ocp-1'?list.filter(n=>n.stage==='optics'&&n.op.key.endsWith(e.flag.at(-1))):[];
    // The cage travels with its card. Only opening a bail depends on
    // unplugging LC. Insertion can also use a preconnected module.
    if(optic.length){
     if(install){chain(optic);chain(port);edge(optic[0],port[0])}
     else chain([...port,...optic]);
    }else chain(install?[join,...port]:[...port,join]);
   }
   continue;
  }
  const extra=list.filter(n=>n.op.accessory);
  if(!extra.length){mechanicalPath(id,list);continue}
  // The empty rear window and each cap are separate endpoints of a lift.
  // Neither belongs on the path from card removal to tray access.
  const body=list.filter(n=>!n.op.accessory);
  mechanicalPath(id,body);
  for(const n of extra){
   const pair=blankControls.get(n.op.key);
   if(pair&&n.op.key===pair.fasten)continue;
   const branch=pair?extra.filter(k=>blankControls.get(k.op.key)===pair):[n];
   chain(install?[...branch,body[0]]:[carry(id),...branch]);
  }
 }
 // These heads stay connected at the front. Include this branch
 // in tray access only, never as a prerequisite for removing a loom.
 const held=parkJobs.map(job=>{
  const key=job.id+'@park',op=(install?job.back:job.out)[0];
  const n={key,id:job.id,op,stage:'stow',prev:new Set(),next:new Set(),requires:new Set()};
  nodes.set(key,n);add(stages,n.stage,n);ports.set(job.flag,[n]);
  for(const pre of [raidId,'brace-1']){
   const piece=carry(pre);
   if(install)edge(n,piece);else edge(piece,n);
   (install?piece:n).requires.add(install?job.flag:pre);
  }
  return n;
 });
 chain(install?held.reverse():held);
 // The user can reconnect 39 while 40 is away. Show the two explicit
 // socket actions needed to re-open the gap, without taking out 39.
 if(release){
  const steps=socketJobs.get(upperFeedPort).out.map(op=>{
   const id=op.part,key=id+'@'+op.index;
   const n={key,id,op,stage:release,prev:new Set(),next:new Set(),requires:new Set()};
   nodes.set(key,n);add(stages,release,n);
   return n;
  });
  chain([...steps,carry(lowerFeedId)]);
 }
 // Cross-part edges start/end at the physical clearance milestone.
 // E.g. a drive can stay in a tray and a sensor stays on the bracket.
 const boundary=(token,begin)=>{
  const id=serviceOwner(token),ls=owners.get(id);
  if(token===inletRouteKey)return [step(inletId,'route')];
  if(token===inletKey)return [step(inletId,'plug')];
  if(ports.has(token))return [begin?ports.get(token)[0]:ports.get(token).at(-1)];
  if(!ls)return [];
  return ls.filter(n=>!n.op.accessory&&![...(begin?n.prev:n.next)].some(k=>k.id===id&&!k.op.accessory));
 };
 const connect=(a,b)=>{for(const x of a)for(const y of b)edge(x,y)};
 const deps=deskLinks(groups);
 for(const [target,prereq] of deps){
  let task=boundary(target,!install),clear=boundary(prereq,install);
  const t=serviceOwner(target),p=serviceOwner(prereq);
  if(t===frontFrameId&&p!=='cover-1'){
   // The side holes are accessible from outside. Only the feet share
   // a tool path with the fan cage. Unplug before moving the frame.
   task=owners.get(t).filter(n=>frontBoltOwners(n.op)?.includes(p)||n.op.move);
  }
  if(t===mainId&&p!=='cover-1'){
   // Only require clearance of a screwdriver above its own bore.
   // All retained leads must be clear before the first board shift.
   task=owners.get(t).filter(n=>mainBoltOwners(n.op)?.includes(p)||n.op.key===t+'/clear');
   // The riser bracket, LC cords and SFPs travel with their carriers.
   // Nothing on those separate branches obstructs the motherboard.
   if(p==='riser-1'||p==='ocp-1')clear=[install?step(p,'seat'):carry(p)];
  }
  // The rear leads need the board out of JSLOT1. Its bench bracket
  // and its three screws are independent of both D-sub flanges.
  if(jumperIds.includes(t)&&p==='riser-1')clear=[install?step(p,'seat'):carry(p)];
  if(t===board&&lowerLeads.includes(p)){
   // On installation, support precedes routing. Only the inaccessible
   // underside end has to be seated before lowering the tray.
   task=[carry(board)];
   if(install)edge(ports.get(p+'/pull').at(-1),step(board,'prelift'));
  }
  if(t===fanFrameId)task=owners.get(t).filter(n=>n.op.key.includes('/bolt'));
  if(p===fanFrameId)clear=[carry(p)];
  if(raidLeads.includes(t)&&p===fanFrameId){
   task=storagePorts.filter(e=>e.id===t).map(e=>boundary(e.flag,!install)[0]);
   if(install)task.push(carry(t));
  }
  const feedCrossing=t===lowerFeedId&&prereq===upperFeedPort;
  // An empty lower channel never prevents reconnecting 39 by hand.
  // The full assembly order, and a batch fitting both, seat 40 first.
  if(feedCrossing&&freeLower)continue;
  if(feedCrossing)task=[carry(t)];
  else if(t==='wire-45'&&p==='wire-44'||t==='wire-41'&&p==='wire-45'||bpEnds.has(t)&&p!=='cover-1'){
   task=[carry(t)];clear=[carry(p)];
  }
  if(t==='wire-41'&&p===fanFrameId)task=boundary(t+'/liftB',!install);
  if(t==='wire-42'&&p==='wire-41')task=[step(t,'a')];
  const panelPath=t==='wire-42'&&(p===fanFrameId||p==='wire-44');
  if(panelPath){task=[p===fanFrameId?step(t,'b'):carry(t)];clear=[carry(p)]}
  if(yLeads.includes(t)&&p===board)task=[carry(t)];
  if(lowerLeads.includes(t)&&lowerLeads.includes(p)){
   const a=ports.get(t+'/pull'),b=ports.get(p+'/pull');
   if(install)edge(a.at(-1),b[0]);else edge(b.at(-1),a[0]);
   clear=[carry(p)];
  }
  if(fanLoomIds.includes(t)){
   const line=owners.get(t).filter(n=>n.stage==='loom');
   task=[install?line.at(-1):line[0]];
  }
  if(t.startsWith('gpu-')&&p==='brace-1')
   task=owners.get(t).filter(n=>n.stage==='gpuBolts');
  if(t.startsWith('gpu-')&&p.startsWith('bridge-')){
   const bolts=owners.get(t).filter(n=>n.stage==='gpuBolts');
   task=bolts;
   if(install){
    const start=first(p);
    edge(owners.get(t).findLast(n=>n.stage==='gpu'),start);
    start.requires.add(t);
    connect(boundary(p,false),bolts);
    continue;
   }
  }
  if(p.startsWith('drive-'))clear=[step(p,install?'bay':'bench')??carry(p)];
  if(t==='riser-1'&&p===board)task=[step(t,'com'),step(t,'vga')];
  if(t==='riser-1'&&p!==board&&p!=='cover-1')task=[carry(t)];
  if(t==='riser-1'&&p==='cover-1')task=[step(t,'com'),step(t,'vga')];
  if(t==='nic-1'&&p==='cover-1')task=[step(t,install?'hole':'bolt')];
  if(fanLoomIds.includes(p))clear=[carry(p)];
  if(t===board&&!lowerLeads.includes(p)&&p!=='cover-1'){
   task=[step(board,'lock')];
   if(p.startsWith('gpu-')){
    clear=[install?step(p,'seat'):carry(p)];
    task.push(...owners.get(board).filter(n=>daughterBoltCard(n.op)===p));
   }
  }
  if(t.startsWith('wire-')&&(isMcioLead(t)||t==='wire-43')){
   if(p.startsWith('gpu-'))clear=[install?step(p,'seat'):carry(p)];
   const matches=owners.get(t).filter(n=>{
    const access=leadAccess(t,n.op);
    return p==='cover-1'||p===board&&access.board==='away'||access.cards.includes(p)||
     access.above.concat(access.below).some(token=>token.split('/')[0]===p);
   });
   task=matches.filter(n=>![...(install?n.next:n.prev)].some(k=>matches.includes(k)));
  }
  if(lowerLeads.includes(t)&&lowerLeads.includes(p))task=[carry(t)];
  if(crossingBraids(t).includes(p)){task=[carry(t)];clear=[carry(p)]}
  // Step-scoped prerequisites drive batch expansion. Carrying a cable
  // includes its sockets; requesting one socket never requests its body.
  for(const n of install?clear:task)if(n){
   if(install&&p===fanFrameId&&storagePorts.some(end=>end.id===t)){
    for(const end of storagePorts)if(end.id===t)n.requires.add(end.flag);
   }else if(install&&t==='wire-42'&&(panelPath||p==='wire-41')){
    // Each crossing covers one plug. The RAID run only crosses
    // the routing path, so a board-end-only job stays independent.
    n.requires.add(panelCarry);
    if(p===fanFrameId)n.requires.add('wire-42/pull');
    if(p==='wire-41')n.requires.add('wire-42/lift');
   }
   // Returning 39B by itself does not fetch 40 from the bench.
   else if(!install||!feedCrossing)n.requires.add(install?target:prereq);
  }
  if(install)connect(task,clear);else connect(clear,task);
 }
 for(const id of yLeads)for(const end of ['lift','liftB']){
  const row=ports.get(id+'/'+end),n=install?row.at(-1):row[0];
  const {cards,routes}=yAccess(id,n.op);
  if(routes.length>1)n.alternatives=routes;
  for(const card of cards){
   if(install)edge(n,step(card,'seat'));else edge(carry(card),n);
  }
 }
 for(const id of lowerLeads){
  const port=ports.get(id+'/pull');
  if(!install)edge(step(board,'prelift'),port[0]);
 }
 // A stored backplane feed needs both ends free. A port-only job
 // follows just the pin and its latch, without absorbing nearby tasks.
 function goals(token){
  if(token===traySupportKey)return owners.get(board).filter(n=>n.stage==='support');
  if(routeJobs.has(token))return [carry(routeJobs.get(token))];
  if(token===inletKey||token===inletRouteKey)return boundary(token,true);
  return ports.get(token)??owners.get(token)?.filter(n=>!n.op.accessory)??[];
 }
 graph.expand=(ids,state)=>{
  const request=token=>{
   const id=serviceOwner(token);
   // A closed support interval cannot be an excuse to restore every
   // loose cable on the other side of an already secured tray.
   if(install&&state&&id.startsWith('gpu-')&&cardReady(state,id)&&!ids.has('cover-1'))return;
   if(install&&state&&id===board&&!state.removed.has(board)&&!state.cursor[board]&&!state.flags[board+'/prelift'])return;
   // A lead already on the mat has no parked card plug in the chassis.
   // Returning a crossbar must not reinstall that entire cable.
   if(install&&state?.removed.has(id)&&parkJob(token))return;
   if(routeJobs.has(token)){
    if(!state||state.removed.has(id))ids.add(token);
    return;
   }
   // A crossing lead requires the feed beneath it to be routed, not
   // its far plug or the bracket. An explicit wiring job still has both ends.
   if(install&&state&&bpEnds.has(token)&&!ids.has(token)&&!ids.has('cover-1')){
    if(state.removed.has(token))ids.add(token+'/carry');
    return;
   }
   const storageEnd=install&&(token==='wire-42/lift'||token==='wire-42/pull'||storagePorts.some(p=>p.flag===token));
   if(install&&token===inletRouteKey){
    if(state?.flags[inletRouteKey])ids.add(token);
    return;
   }
   ids.add(id===inletId||state?.removed.has(id)&&!storageEnd?id:token);
  };
  // Sets visit newly added goals. The support stand remains engaged
  // for the entire service interval of the underside leads.
  for(const id of ids){
   // A held tray needs its own plugs, not the motherboard plugs or
   // entire looms. Restore a complete lead only if it is on the mat.
   if(install&&id===board)for(const w of lowerLeads)request(w+'/pull');
   // Reaching an underside plug needs the screw, latch and lift phase.
   // Do not inherit the later movement or the other underside sockets.
   if(!install&&lowerLeads.includes(id)&&!ids.has(board))ids.add(traySupportKey);
   const steps=goals(id);
   const owner=serviceOwner(id);
   if(install&&state?.removed.has(owner)&&storagePorts.some(p=>p.flag===id))
    for(const t of carry(owner).requires){
     // A returning frame covers the lower runs' backplane ends.
     // A loose motherboard or card end stays accessible behind the rail.
     const lower=storagePorts.filter(p=>p.id===t);
     if(lower.length)for(const p of lower)request(p.flag);
     else request(t);
    }
   for(const n of steps)for(const t of n.requires)request(t);
  }
  if(ids.has(traySupportKey)){
   if(ids.has(board))ids.delete(traySupportKey);
   else ids.add(board); // The partial lift borrows the same physical tray.
  }
  return ids;
 };
 const pending=new Map([...nodes.values()].map(n=>[n,n.prev.size]));
 const order=[...nodes.values()].filter(n=>!pending.get(n));
 for(const n of order)for(const end of n.next){
  pending.set(end,pending.get(end)-1);
  if(!pending.get(end))order.push(end);
 }
 if(order.length!==nodes.size)throw Error('操作前置成环 '+[...nodes.values()].filter(n=>pending.get(n)).slice(0,6).map(n=>n.key).join('、'));
 graph.order=order;operationGraphs.set(cacheKey,graph);
 return graph;
}
