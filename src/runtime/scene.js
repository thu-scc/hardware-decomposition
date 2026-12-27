const Fs = 42,
  Mh = 44.45,
  si = Fs * Mh,
  Tn = 89 - si / 2,
  rackFloor = Tn - 54 - 2.5,
  Yr = Tn + si,
  Rs = kt(3159613, 0.55, 0.42),
  yi = kt(4541524, 0.55, 0.36),
  Gn = kt(1646115, 0.42, 0.56),
  zo = kt(10201008, 0.6, 0.38);
function z_() {
  const n = new Zs();
  (n.moveTo(-13, Tn),
    n.lineTo(-13, Yr),
    n.lineTo(13, Yr),
    n.lineTo(13, Tn),
    n.closePath());
  for (let t = 0; t < Fs; t++)
    for (const e of [6.35, 22.225, 38.1]) {
      const i = Tn + t * Mh + e,
        s = new Gs();
      (s.moveTo(-10.2, i - 4.75),
        s.lineTo(-0.7, i - 4.75),
        s.lineTo(-0.7, i + 4.75),
        s.lineTo(-10.2, i + 4.75),
        s.closePath(),
        n.holes.push(s));
    }
  return new vs(n, { depth: 2.5, bevelEnabled: !1 });
}
function B_() {
  const n = document.createElement("canvas");
  ((n.width = 36), (n.height = 96 * Fs));
  const t = n.getContext("2d");
  t.scale(.75,.6);
  ((t.fillStyle = "#e1e6e8"),
    (t.font = "bold 25px sans-serif"),
    (t.textBaseline = "middle"),
    (t.textAlign = "center"));
  for (let i = 0; i < Fs; i++)
    (t.fillRect(1, i * 160, 46, 4),
      t.fillText(String(Fs - i), 24, i * 160 + 80),
      t.fillRect(15, i * 160 + 23, 18, 2),
      t.fillRect(15, i * 160 + 137, 18, 2));
  const e = new _s(n);
  return (
    (e.colorSpace = be),
    (e.anisotropy = 4),
    new Ui({ map: e, transparent: !0, depthWrite: !1 })
  );
}
// 19-inch, 42 U open frame. Mounting planes are 770 mm apart. Three
// EIA square holes to a unit, with the central 4 U reserved for the chassis.
function k_() {
 const n=new Oe(),posts=z_(),legend=B_(),ruler=new gn(11.4,si);
 const mid=Tn+si/2,front=350,rear=-420;
 for(const side of xe){
  for(const sign of xe){
   const face=sign>0?front:rear;
   const post=new Kt(posts,yi);
   post.rotation.y=side===1?0:Math.PI;
   post.position.set(side*238,0,face-(sign+side)*1.25);
   n.add(post);
   const numbers=new Kt(ruler,legend);
   numbers.position.set(side*244.2,mid,face+sign*.18);
   numbers.rotation.y=sign>0?0:Math.PI;
   n.add(numbers);
   C(n,Rs,side*258,mid,face-sign*24.5,14,si,49,1.2);
   C(n,yi,side*268,mid,face-sign*47.5,15,si,3);
   C(n,Gn,side*265.5,mid,face-sign*14,1,si,6);
   for(const y of [Tn+17,Yr-17]){
     C(n,yi,side*275,y,face+sign*6,25,34,76,1.3);
     for(const dy of [-8,8])yt(n,Gn,side*288,y+dy,face+sign*4,4,2,'x',8);
   }
   const foot=side*260;
   yt(n,zo,foot,Tn-38,face,7,22,'y',16);
   yt(n,Gn,foot,Tn-33,face,13,7,'y',6);
   yt(n,Rs,foot,Tn-49,face,24,6,'y',20);
   yt(n,Gn,foot,rackFloor+2.5,face,24.5,5,'y',20);
  }
  for(const y of [Tn-16,Yr+16]){
   C(n,Rs,side*278,y,-35,44,32,1000,2);
   C(n,Gn,side*300,y,-35,1.2,13,970);
   const z=-35+side*474;
   C(n,Rs,0,y,z,512,32,52,2);
   C(n,yi,0,y-4,z+side*26,478,2.8,1);
   for(const x of [-231,-205,205,231])yt(n,Gn,x,y,z+side*26.5,4.5,2,'z',8);
  }
  for(const z of [-476,406]){
   C(n,Rs,side*284,mid,z,32,si,39,1.2);
   C(n,Gn,side*291,mid,z+20,6,si,1);
  }
 }
 return n;
}
const { smoothstep: Ze } = fi,
  wc = {
    inlet:.58,trim:.45,cage:.98,intake:.62,backplane:.94,bpframe:1.39,battery:1.36,fanframe:.84,blank:.82,jumper:.91,riser:.86,brace:.48,wire:.5,dimm:.56, main: .94,daughter: .55,cover: 0.62,
    drive: 0.4,
    psu: 0.52,
    fan: 0.55,
    gpu: 0.5,bridge:.44,
    raid:.6,nic: 0.46,ocp:.52,
    sink: 0.62,
    cpu: 0.62,
  };
function Rr(n, t, e) {
  const i = n.t;
  return ((n.t = i < t ? Math.min(i + e, t) : Math.max(i - e, t)), n.t !== i);
}
function V_() {
  const n = new Oe(),
    original = Xe(n),
    t = Xe(original),
    e = Xe(t),
    i = new Map();
  (T_(e, i), g_(e, i), O_(e, i),drawHarness(i,e),buildFanFrame(e,i),gpuBar(e,i),serviceHardware(e,i),riserHardware(e,i),withRaid&&raidCard(i,e),installBlanks(e,i), Fo(e));
  const s = Array.from(i, ([f, S]) => {
      (Fo(S), (S.userData.partId = f), t.add(S));
      const E = f.split("-")[0];
      // AC plugs share a carrier. Each LC lead has its own removable
      // transceiver and follows that assembly after both poses are solved.
      let leads;
      if(E==='psu'){
        leads=Xe(e);
        leads.add(joints.get('ac/'+f.slice(4)).g);
      }
      return {
        id: f,leads,
        kind: E,
        internal: E !== "intake" && E !== "trim" && E !== "ocp" && E !== "drive" && E !== "psu" && E !== "cover",
        node: S,
        home: S.position.clone(),
        entry: E==='raid'?.166:E==='battery'?.5:E==='riser' ? .162 : E==='gpu' ? .18 : E==='bridge' ? .23 : E==='dimm' ? .26 : E==='sink' ? .142 : E==='drive' ? .58 :
          E==='fan' ? (S.position.z>148 ? .425 : .59) : undefined,
        t: 0,
        target: 0,
      };
    }),
    r = s.find((f) => f.kind === "cover"),
    o = new Oe(),rackFrame=k_();
  // Keep the steel upright separate when batching the switches and PDUs.
  // Only the upright can be in front of a partly withdrawn power supply.
  rackFrame.userData.joint=true;o.add(rackFrame);
  // An installed bracket in isolation still needs its mating socket as
  // context. Reuse the actual board meshes, never a second live terminal.
  const inletRef=cutGroups.get('ipmbSockets').clone(true);
  inletRef.traverse(m=>m.userData={workSurface:true});
  inletRef.visible=false;t.add(inletRef);
  const ports={...rackPower(o),...switchStack(o)};
  const rackVisual=Xe(original);(Fo(o),rackVisual.add(o));
  const patchwork=cableHarness(o,t,ports);
  const workbench=fixtureBoard(original,i),lever={t:0,target:0};
  const usedCell=i.get(batteryId).clone(true);
  usedCell.position.set(cellTray[0]-12.5,cellTray[1],cellTray[2]);
  usedCell.traverse(m=>m.userData={workSurface:true});
  workbench.tray.add(usedCell);
  const slides=mountingKit(original,t,o,e),
    c = { t: 0, target: 0 },
    l = { t: 0 };
  let h = !1,
    u = !1,
    p = !1,
    d = !1;
  // Preview poses do not advance the procedure. Release tabs are pulled
  // only when opening the view, never while pushing the plugs back in.
  const prep={t:0},fasteners=[],cords=[],clips=[];
  for(const [key,j] of joints){
    if(/^(?:gpu-\d+\/bolt-?1|(?:nic|raid|ocp)-1\/bolt|(?:bpframe|backplane)-1\/bolt\d+)$/.test(key))fasteners.push(j);
    if(/^(?:gpu|sink)-\d+\/plug$/.test(key))cords.push(j);
    if(/^gpu-\d+\/clip$/.test(key))clips.push(j);
  }
  const frontPair=s.find(part=>part.id===frontFrameId),cage=s.find(part=>part.id===cageId);
  const fades=panelFades(e),cables=finishFades(s.filter(p=>p.kind==='wire')),cutWires=new Set();
  const steel=[rackFrame,...xe.map(side=>slides.outer.nodes[side].base)];
  const supports=finishFades(steel.map(node=>({node,id:'steel'})),.034);
  const translucentRack=new Set(['steel']),solidRack=new Set();
  const fanTray=s.find(part=>part.id===fanFrameId),trayOffset=new I();
  const daughterPart=s.find(part=>part.kind==='daughter');
  const flatLeads=harness.filter(w=>w.follow);
  const trayReleases=[...fanFrameScrews.map((_,i)=>joints.get(fanFrameKey(i))),
    ...fanLoomIds.map(id=>joints.get(id+'/lift'))];
  let prepared=false;
  function previewRelease(){
    if(!prep.t&&!prepared)return;
    prepared=prep.t>0;
    const present=(items,value)=>{
      for(const j of items){
        const pose=Math.max(j.t,value);
        if(j.pose!==pose)j.apply(pose);
      }
    };
    present(fasteners,Ze(prep.t,.08,1));
    present(cords,Ze(prep.t,.18,1));
    // Free the fan headers before lifting the tray. FAN8 tucks inward
    // under the NVMe lead. Put the tray back before spreading the stack.
    present(trayReleases,Ze(prep.t,0,.23)*(1-Ze(prep.t,.88,1)));
    present([joints.get(inletKey)],Ze(prep.t,0,.28));
    present([joints.get(inletRouteKey)],Ze(prep.t,.28,1));
    present(clips,u?Ze(prep.t,0,.18)*(1-Ze(prep.t,.66,.87)):0);
    for(const h of flatLeads){
      if(h.long)continue;
      const j=joints.get(h.id+'/lift');
      const strap=joints.get(h.id+'/clipA');
      const release=u?Ze(prep.t,0,.22)*(1-Ze(prep.t,.56,1)):0;
      strap.apply(Math.max(strap.t,release));
      j.apply(Math.max(j.t,Ze(prep.t,.24,1)));
    }
    ptgPreview(prep.t);
  }
  let inspectState,choice;
  function occlusion(state=inspectState){
    const op=currentOp(state);
    if(op?.fanPlugs&&!state.blocked&&!state.solo){
      state={...state,selected:op.key.split('/')[0],busy:true,playing:op};
    }
    const solo=state.solo,layer=cutaway(state);
    inletRef.visible=solo&&state.selected===inletId&&!state.flags[inletRouteKey];
    const k=op?.key??'',isWire=layer==='wire';
    const showModule=layer==='memory'&&/\/(key|slot)$/.test(k);
    e.visible=!solo&&layer!=='underside'&&!(layer==='riser'&&!/\/(com|vga)$/.test(k)&&!(k==='riser-1/seat'&&state.flags[k]))&&layer!=='bridgeSeat'&&layer!=='pins'&&layer!=='edge'&&!showModule;
    rackVisual.visible=e.visible&&layer!=='fanFrameGuide'&&!isWire&&layer!=='riser'&&!['cpuPlug','powerPlug','cardSeat','fanSeat'].includes(layer);
    supports.sync(layer==='supplyAccess'?translucentRack:solidRack,solo||!state.rack);
    ptgVisibility(state,k);
    const shownWire=isWire?harness[+state.selected.split('-')[1]-1]:null;
    // A and B are separate x8 looms. Leave the paired loom in place
    // for comparison, including when looking up at the underside of S6.
    const pairedWire=(shownWire?.type==='signal'||shownWire?.type==='aiom')?harness[(Number(state.selected.slice(5))-1)^1].id:null;
    cutWires.clear();
    // Keep physical visibility (solo, stored parts and carried leads) separate
    // from the temporary cut. The paired loom and any active bank stay solid.
    function exposeCable(id){
      if(layer==='underside'||shownWire?.below||layer==='support'||layer==='daughter')return lowerLeads.includes(id);
      if(layer==='inlet')return id!=='wire-9';
      if(isWire)return id===state.selected||id===pairedWire||op?.fanPlugs&&fanLoomIds.includes(id)||op?.bank?.includes(id);
      const h=harness[Number(id.slice(5))-1];
      if(layer==='powerPlug'||layer==='cpuPlug')return h.device===state.selected;
      if(layer==='fanSeat')return h.to==='风扇座 '+state.selected.slice(4);
      return !['riser','bridgeSeat','pins','cardSeat','edge','memory','frame','main'].includes(layer);
    }
    const fanBay=shownWire?.to.startsWith('风扇座')&&k.endsWith('/b');
    cutGroups.get('ears').visible=layer!=='fanSeat'&&(!isWire||shownWire?.type==='control');
    cutGroups.get('fanShelf').visible=(!isWire||fanBay)&&layer!=='cpuPlug';
    cutGroups.get('fanFramePins').visible=layer!=='cpuPlug'&&!isWire&&layer!=='fanSeat';
    cutGroups.get('shell').visible=layer!=='fanFrameGuide'&&!isWire&&!['inlet','cpuPlug','cardSeat','fanSeat','powerPlug'].includes(layer);
    cutGroups.get('fanDividers').visible=!fanBay;
    // Peel back the near partitions only. Retain the far guide and its latch slot.
    const fanCut=layer==='fanSeat',fanWall=fanCut?gh[(+state.selected.slice(4)-1)%4]:-Infinity;
    for(const x of [-207,-103.5,0,103.5,207])cutGroups.get('fanWall/'+x).visible=x>fanWall;
    cutGroups.get('fanChannel').visible=!fanCut;
    cutGroups.get('braceMounts').visible=!isWire&&layer!=='cardSeat'&&layer!=='cpuPlug'&&layer!=='fanSeat';
    for(const h of harness)if(h.to.startsWith('风扇座'))cutGroups.get(h.id+'/blind').visible=layer!=='cpuPlug'&&(!isWire||fanBay&&h.id===state.selected);
    cutGroups.get('driveRails').visible=!isWire;
    cutGroups.get('rearShelf').visible=!isWire&&layer!=='main'&&layer!=='riser';
    fades.sync(solo);
    cutGroups.get('boardPosts').visible=!solo||state.selected===mainId;
    // Show the loose cell only while aiming it at the socket.
    cutGroups.get('daughterScrews').visible=!solo&&i.get('daughter-1').position.y===0;
    const dac=joints.get('nic-1/plug');
    dac.g.visible=dac.t<1||looseCordVisible(state)||(!state.exploded&&k==='nic-1/port');
    for(const part of s){
     const {id,node,kind}=part;
     if(solo){
      node.visible=id===state.selected;
      if(node.visible&&(kind==='cover'||bayAccess.has(id))){
       node.position.copy(part.home);
       if(id===frontFrameId||id===frontBoardId)node.quaternion.identity();
      }
      continue;
     }
     node.visible=kind!=='cover'||part.t<1;
     if(state.rack&&!state.exploded&&kind==='wire'){
      const host=harness[Number(id.slice(5))-1]?.device;
      if(host?.startsWith('sink-')&&state.removed.has(host)&&state.selected!==host){node.visible=false;continue}
     }
     // A neighbouring carrier left in its guides can screen the selected release or handle.
     const otherGuide=kind==='drive'&&state.selected?.startsWith('drive-')&&state.flags[id+'/seat'];
     const onTray=fanOnFrame(state,id);
     const benchPair=state.rackFront&&(id===frontFrameId||id===frontBoardId)||
       (id===frontFrameId&&state.selected===frontBoardId||id===frontBoardId&&state.selected===frontFrameId)&&state.removed.has(frontFrameId)||
       (id===fanFrameId||onTray)&&(state.rackLooms||state.selected===fanFrameId||fanFrameContents.includes(state.selected));
     const carried=id===frontBoardId&&state.removed.has(frontFrameId)&&!state.removed.has(frontBoardId);
     const setAside=onTray?fanTray.t===1:carried?frontPair.t===1:state.removed.has(id)&&(part.t===1||otherGuide);
     if(!benchPair&&!state.exploded&&setAside&&id!==state.selected&&(state.rack&&!rackWorkbench(state)||state.selected)){node.visible=false;continue}
     if(!layer)continue;
     if(kind==='wire'){
       if(!exposeCable(id))cutWires.add(id);
       continue;
     }
     // The S6 / S8 sockets face the chassis floor. At a shallow angle the eye
     // can be outside a side panel or inside the PSU bay on narrow screens.
     if(layer==='underside'||shownWire?.below){
       // Keep the tray aligned over its posts as the view passes the
       // chassis edge. Include the motherboard at the vertical plug.
       node.visible=kind==='daughter'||isWire&&kind==='main';continue;
     }
     if(layer==='support'){
       if(['fanframe','fan','sink','dimm','brace'].includes(kind))node.visible=false;
       continue;
     }
     // Cut through the front bay only in the fan wiring and guide close-ups.
     if((isWire||fanCut)&&['intake','cage','trim'].includes(kind))node.visible=false;
     if((fanCut||shownWire?.to.startsWith('风扇座'))&&(id===frontFrameId||id===frontBoardId))node.visible=false;
     if(layer==='riser'){
       node.visible=kind==='riser'||kind==='jumper'&&/\/(com|vga)$/.test(k)||kind==='main'&&!/\/(edge|bracket|bolt[123])$/.test(k);continue;
     }
     if(layer==='bridgeSeat'){
      const pair=Math.floor((Number(state.selected.slice(7))-1)/3);
      node.visible=kind==='gpu'&&pairOf(Number(id.slice(4)))===pair||id===state.selected;
      continue;
     }
     if(layer==='pins'){node.visible=id===state.selected;continue}
     if(layer==='powerPlug'){
      if(kind==='gpu'||kind==='bridge'||kind==='nic'||kind==='raid')node.visible=id===state.selected;
      continue;
     }
     if(layer==='cardSeat'){if(kind==='gpu'||kind==='bridge'||kind==='nic'||kind==='raid')node.visible=id===state.selected;continue}
     if(layer==='fanSeat'){if(kind==='fan'&&id!==state.selected)node.visible=false;continue}
     if(layer==='edge'){node.visible=id===state.selected||kind==='daughter';continue}
     if(layer==='memory'){if(kind==='gpu'||kind==='bridge'||/\/(key|slot)$/.test(k)&&id!==state.selected&&['dimm','sink','fan'].includes(kind))node.visible=false;continue}
     if(layer==='cpuPlug'||layer==='frame'){if(kind==='fan')node.visible=false;continue}
     if(layer==='latch'){if(id===state.selected)node.visible=false;continue}
     if(layer==='wire'){
       if(shownWire?.type==='array'){
        node.visible=id===state.selected||id===frontBoardId||(shownWire.direct?id===mainId:id===raidId||id==='daughter-1');continue;
       }
       if(kind==='raid'){node.visible=false;continue}
       if(fanBay&&['main','cpu','daughter','psu','drive','ocp'].includes(kind))node.visible=false;
       const h=harness[+state.selected.split('-')[1]-1];
       if(['gpu','bridge','nic','sink','dimm','fan','brace'].includes(kind))node.visible=id===h.device&&(k===h.id+'/b'||k.startsWith(h.device+'/'));
       if(h.type==='control'||h.type==='storage'||h.from.startsWith('BP_PWR'))if(kind==='drive')node.visible=false;
       if((h.type==='aiom'||h.device?.startsWith('gpu-')&&!k.endsWith('/b'))&&
          (kind==='daughter'||kind==='fanframe'))node.visible=false;
     }else if(layer==='main'&&['gpu','bridge','nic','raid','sink','cpu','dimm','daughter','brace','fanframe','fan'].includes(kind))node.visible=false;
     else if(layer==='daughter'){
       if(['gpu','bridge','nic','raid','brace'].includes(kind))node.visible=false;
     }
    }
    if(!(dac.t===1&&looseCordVisible(state))&&(!i.get('nic-1').visible||k.startsWith('ocp-1/')&&!state.exploded))dac.g.visible=false;
    blankVisibility(state,layer);
    sfpVisibility(state,k,i.get('ocp-1').visible);
    // In an individual CPU view expose the etched lid without changing the paste state.
    for(let index=1;index<=2;index++){
     const paste=joints.get('sink-'+index+'/tim');
     paste.g.visible=paste.t<.995&&!(solo&&state.selected==='cpu-'+index);
    }
  }
  const cards=s.filter(part=>part.kind==='gpu').sort((a,b)=>Number(a.id.slice(4))-Number(b.id.slice(4)));
  // Each horizontal carrier needs a full tray width. Spread multiple loose
  // trays only where they are visible together in the overview.
  const parked=[],deskLane={t:0,target:0};
  function spaceTrays(){
    const state=inspectState;
    if(state.solo||state.rackDrives||state.selected&&!state.exploded||state.removed.size<2)return;
    parked.length=0;
    for(const part of s)if(part.kind==='drive'&&state.removed.has(part.id)&&joints.get(part.id+'/bench').t===1)parked.push(part);
    if(parked.length<2)return;
    const centre=part=>part.node.position.x+joints.get(part.id+'/bench').g.position.x;
    for(let first=0;first<parked.length;first+=5){
      const count=Math.min(5,parked.length-first),span=(count-1)*96;
      let sum=0,crowded=false;
      for(let j=0;j<count;j++){
        const x=centre(parked[first+j]);
        sum+=x;
        if(j&&x-centre(parked[first+j-1])<96)crowded=true;
      }
      const left=fi.clamp(sum/count-span/2,-204,204-span);
      for(let j=0;j<count;j++){
        const part=parked[first+j];
        if(crowded)part.node.position.x+=left+j*96-centre(part);
        part.node.position.z+=196*(first/5);
      }
    }
  }
  function syncOptics(){
    followSfp(i.get('ocp-1'));
    patchwork.set(inspectState,cutaway(inspectState),!!flight);
  }
  function g(detail,batch) {
    workbench.restore();slides.pose(inspectState,Ze(c.t,0,1),Ze(lever.t,0,1));
    const f = Ze(l.t, 0, 1),
      S = o.visible && c.t === 0;
    previewRelease();
    fanFramePose(trayOffset,fanTray.t,prep.t,inspectState.removed.has(fanFrameId));
    // The mat belongs to the room. The carriers still live under the
    // sliding chassis, so express this frame's mat origin in chassis space.
    const desk=workbench.table.position,phase=deskLane.t;
    // Lower the loaded mat before crossing the chassis footprint, then
    // raise it at the opposite dock. The tallest parked piece is <200 mm.
    const lane=Ze(phase,.18,.82),dip=Ze(phase,0,.18)-Ze(phase,.82,1);
    desk.set(serviceDeskX*lane,-215*dip,serviceDeskZ*lane);
    const onBench=!inspectState.rack||rackWorkbench(inspectState);
    if(onBench){
      const u=Ze(fanTray.t,.32,.84);
      trayOffset.x+=desk.x*u;trayOffset.y+=desk.y*u;
      trayOffset.z+=(desk.z-t.position.z)*u;
    }
    // Spread the tray on its guides before the probe crosses the return.
    // The real service sequence has already removed the whole fan tray.
    if(prep.t&&!inspectState.removed.has(fanFrameId))
      trayOffset.y=Math.max(trayOffset.y,fanFrameStroke*Ze(prep.t,.23,.54)*(1-Ze(prep.t,.71,.88)));
    // In the exploded overview the drives first withdraw along their slots.
    // Keep both the carriers and the grille ahead of the moving guide rails,
    // including on the return stroke when the smaller parts finish first.
    const frontT=Ze(frontPair.t,0,1),clearance=Ze(frontT,0,.68);
    const guideShift=172*Math.max(Ze(cage.t,0,1),clearance*Ze(prep.t,0,1));
    const followGuide=guideShift*Ze(prep.t,0,1);
    // A detached tray still belongs above the riser in the exploded
    // stack. Its loose support and the open CPU frames need extra height.
    const trayLift=(inspectState.removed.has('daughter-1')?112:58)*Ze(daughterPart.t,0,1)*Ze(prep.t,0,.1);
    flexStandby(Math.max(Ze(prep.t,.18,1),joints.get('wire-43/pull').t),
      u?Ze(prep.t,0,.18)*(1-Ze(prep.t,.48,.68)):0);
    for (const { kind: E, node: v, t: T, home: A, leads, wireCarry, wireBlend } of s) {
      const w = v.position.copy(A),
        P = Ze(T, 0, 1);
      switch (E) {
        case "wire": {
          const lead=harness[Number(v.userData.partId.split('-')[1])-1],device=lead?.device;
          const carry=wireCarry??(prep.t?0:P);
          if(lead.long&&lead.follow)lead.follow(carry,daughterPart.t);
          if(lead.follow&&!lead.long){
            lead.follow(prep.t?0:carry);
            if(prep.t)w.y+=trayLift;
            else moveFoldedLead(lead.id,w,carry);
            break;
          }
          if(lead.trayPose){w.add(trayOffset);lead.trayPose(w,T,prep.t);break}
          if(lead.poseRaid){lead.poseRaid(w,T,prep.t,wireBlend);break}
          if(lead.moveSlim){lead.moveSlim(w,T,prep.t);break}
          if(lead.posePanel){lead.posePanel(w,prep.t?0:T);break}
          if(lead.poseBP){lead.poseBP(w,prep.t?0:P,prep.t?0:Ze(frontPair.t,0,1));break}
          if(lead.poseY&&!prep.t&&T>0){moveYLead(lead,w,P);break}
          if(lead.poseStandby)lead.poseStandby(carry);
          if((lead.follow||lead.poseStandby)&&!prep.t&&T>0){
            w.y+=lowerLeads.includes(lead.id)?lowerCarryRise(carry):183*carry;
            break;
          }
          if(device?.startsWith('sink-')){
           const value= s.find(part=>part.id===device).t;
           w.y+=153*Ze(value,0,.64)+50*f;w.x+=(device==='sink-1'?1:-1)*218*Ze(value,.54,1);
          }else if(device?.startsWith('gpu-'))w.y+=trayLift+13*f;
          break;
        }
        case "dimm": w.y+=(61+98*f)*P+42*f;break;
        case "riser": ptgPose(w,T,f);break;
        case "jumper":
          if(!prep.t||inspectState.removed.has(v.userData.partId)){
            jumperRelease(v.userData.partId,w,T);w.y+=98*Ze(T,.16,.86);
          }
          break;
        case "daughter": {
          // Both edges clear the four straight posts at the same height.
          const pre=joints.get(daughterKey+'prelift').pose||0;
          v.quaternion.identity();
          w.y+=pre>0&&!prep.t?aomServiceRise(pre)+152*P:trayLift;
          break;
        }
        case "battery": batteryPose(v,T,inspectState,prep.t);break;
        case "main": mainPose(w,T,prep.t);break;
        case "cover": {
          if (((v.visible = T < 1), !v.visible)) break;
          const rail=joints.get('lid/slide'),slide=rail.t;
          const travel=Math.max(Ze(slide,.055,.945),Ze(T,.1,.26));
          // Hold the noses below the apron until clear. On return the bevel cams
          // them down first, then the pair springs back in the aligned windows.
          for(const side of xe){
            const bolt=joints.get('lid/bolt'+side),button=joints.get(side<0?'lid/release':'lid/release2');
            bolt.apply(Math.max(bolt.t,slide>0?1:T/.1));
            const unloading=rail.target===1||T>0&&r.target===1;
            button.apply(unloading?(slide>0||travel>0?1-Ze(travel,.57,.86):Math.max(button.t,Ze(T,.03,.10))):button.t);
            if(!unloading)button.cam((1-Ze(travel,.5,.72))*Ze(travel,0,.082));
          }
          w.z-=lidStroke*travel;
          if(d){
            w.y+=9*Ze(T,.28,.5);
            w.z-=(880+t.position.z)*Ze(T,.46,1);
          }else{
            // A separately released lid is ready to lift at the first frame.
            const lift=slide===1 ? .26+.74*T : T;
            w.y+=195*Ze(lift,.26,.65)+480*Ze(lift,.6,1);
            // After the vertical lift, clear the front rack crossbar and its bolt heads.
            if(o.visible)w.z+=7*Ze(lift,.35,.48);
            w.z-=820*Ze(lift,.64,1);
          }
          break;
        }
        case "drive":
          ((w.z += 164 * P + followGuide + 160 * f), (w.x *= 1 + 0.53 * f));
          if(!f)joints.get(v.userData.partId+'/handle')?.apply();
          break;
        case "raid":w.y+=163*P+48*f;break;
        case "ocp": case "nic":networkPose(E,w,T,P,f,S);break;
        case "psu":
          ((w.z -= 236 * P + 54 * f),
            o.visible
              ? (w.x += Math.sign(A.x) * (Math.abs(A.x) > 150 ? 4 : -15) * f)
              : (w.x *= 1 + 0.38 * f));
          break;
        case "brace": {
          // The cards slow down over the last part of their return stroke.
          // Keep the bar above the highest card until every pad is seated.
          let travel=P;
          if(P<1)for(const part of s)if(part.kind==='gpu'&&part.t>0)travel=Math.max(travel,Ze(part.t,0,1));
          for(const d of xe)for(const k of xe){
            const bolt=joints.get(braceBolt(d,k));
            bolt.apply(Math.max(bolt.t,travel>0?1:u?Ze(r.t,.6,.96):0));
          }
          w.y+=224*travel+165*f;w.z+=76*Ze(travel,.53,1)+35*f;break;
        }
        case "bridge": {
          // Loose links stay above the higher card when the overview shows
          // removed parts again, including after leaving a lesson midway.
          const first=2*Math.floor((Number(v.userData.partId.slice(7))-1)/3);
          const rise=Math.max(cards[first].t,cards[first+1].t);
          const lift=Ze(rise,0,1);
          w.y+=62*Math.max(P,lift)+141*lift*(1-f)+304*f;
          w.x*=1+(o.visible?.13:.56)*f;w.z-=63*f;break;
        }
        case "gpu": {
          const y = (Math.abs(A.x) - 68) / 42;
          // Preserve the centre aisle for S6 and S8. In the rack the
          // outside brackets must also stay inside both pairs of posts.
          w.y+=141*P+(S?0:46+12*y)*f;
          w.x*=1+(o.visible?.072:.66)*f;
          w.z+=6*Ze(T,.49,.66);
          if(c.t===0)w.z-=(36+14*y)*f;
          break;
        }
        case "bpframe":case "backplane":
          carrierPose(v,P,frontT,E==='backplane',f,Ze(prep.t,0,1),clearance);
          if(onBench){
           const u=Ze(frontT,.42,.89);
           w.x+=desk.x*u;w.y+=desk.y*u;w.z+=(desk.z-t.position.z)*u;
          }
          break;
        case "trim":w.z+=44*P+124*f;w.x+=Math.sign(A.x)*118*f;break;
        case "intake":
          w.z+=102*P+followGuide+343*f;w.y+=116*f;
          refreshTabs(E,v.userData.partId);break;
        case "cage":w.z+=guideShift+160*f;break;
        case "fanframe":w.copy(trayOffset);break;
        case "fan": {
          const y = A.z > 148;
          w.add(trayOffset);v.userData.trayHeight=trayOffset.y;
          ((w.y += 133 * Ze(T, 0, y ? 0.72 : 1) + (y ? 4 : 53) * f),
            (w.z += y ? 70 * Ze(T, 0.64, 1) + 97 * f : 95 * f),
            (w.x += A.x * (S ? 0.1 : 0.3) * f));
          refreshTabs(E,v.userData.partId);
          break;
        }
        case "sink":
          ((w.y += 153 * Ze(T, 0, 0.64) + 50 * f),
            (w.x += Math.sign(A.x) * 218 * Ze(T, 0.54, 1)));
          break;
        case "cpu":
          moveSP5(v,A,P,f,Number(v.userData.partId.split('-')[1]));
          break;
      }
      if(leads)leads.position.copy(w).sub(A);
    }
    usedCell.visible=inspectState.step!==null&&inspectState.lesson==='battery'&&inspectState.phase==='back';
    spaceTrays();
    // Reuse the same cutaway as the corresponding manual plug or screw.
    // The actual cursor and parked hardware remain untouched.
    if(detail){
      occlusion({...inspectState,selected:detail.part,busy:true,playing:detail});
      if(detail.bank)for(const id of detail.bank){
        cutGroups.get(id+'/blind').visible=detail.key.endsWith('/b');
      }
    }else occlusion();
    // Change the surrounding rack at the side dock. Its uprights reach
    // the floor, so even a lowered mat cannot pass through them.
    if(phase>0&&phase<.82)rackVisual.visible=false;
    workbench.set(inspectState,cutaway(inspectState),s,choice);
    syncOptics();
    // A separate pick root keeps probe, cable and white housing out of
    // the bracket's bounds. They share the same mounting datum.
    const sensor=i.get(inletId),rail=i.get(frontFrameId);
    if(inspectState.solo){
      sensor.position.set(0,0,0);sensor.quaternion.identity();
      sensor.visible=[frontFrameId,inletId].includes(inspectState.selected);
    }else{
      sensor.position.copy(rail.position);sensor.quaternion.copy(rail.quaternion);
      sensor.visible=rail.visible||inspectState.selected===inletId;
    }
    sensor.userData.parked=rail.userData.parked;
    if(batch?.stage==='power'||batch?.stage==='signal'||batch?.stage==='bp'){
      for(const peer of batch.peers){
        cutWires.delete(peer.id);
        // Frame every lead before the lift. A follower at t=1 would
        // otherwise appear only once it leaves its storage position.
        if(batch.bankEnd==='carry')i.get(peer.id).visible=true;
      }
    }else if(batch?.section&&batch.stage!=='gpuFeed'){
      // Standing Y leads also screen sockets in the wider batch shots.
      for(const id of yLeads)cutWires.add(id);
    }
    cables.sync(cutWires,inspectState.solo||!batch&&!inspectState.table&&!inspectState.removed.size);
  }
  const drivers=makeDrivers(n,workbench,slides);
  let flight=null,cardLab=null;
  function _(f,reset=false) {
    if(flight){flight.restore();flight=null}
    drivers.clear();
    const inLab=isH100Lab(f);
    if(inLab&&!cardLab){cardLab=h100Station(n);drivers.bind()}
    if(cardLab)cardLab.visible=inLab;
    original.visible=!inLab;
    if(inLab){
      // The complete chassis remains dormant while the bench joints move.
      inspectState=f;setJoints(f,reset);drivers.start(f);return;
    }
    if(f.batchMotion){
      flight=makeBatchMotion(f,s,state=>_(state,true),g,workbench,drivers,syncOptics);
      return;
    }
    // A reset replaces the assembly. Interpolating every independent joint
    // back at once would turn still-horizontal drives inside occupied bays.
    if(reset)p=false;
    if(reset)workbench.clear();
    // A finished removal stays flat on the mat. Only free exploration
    // raises a selected part above its pocket.
    const browsing=browsingMat(f),stored=benchStroke(f)||browsing;
    const cap=chosenCap(f),plate=!f.busy&&plateSelection(f);
    choice=plate&&!f.flags[plate.plate]?plate.plate:cap?(f.flags[cap.key]?null:cap.key):benchOptic(f)?.optic??(browsing&&f.step===null?f.selected:null);
    inspectState=stored?{...f,selected:null}:f;
    setJoints(f,!p);drivers.start(f);
    // Only a shared free-service session travels between the two docks.
    // A fresh example or a restored session already owns its destination.
    const dock=Number(rackWorkbench(inspectState));
    if(!p||f.step!==null||h===f.rack&&deskLane.target!==dock)deskLane.t=dock;
    deskLane.target=dock;
    ((h = f.rack), (lever.target=Number(h&&f.railStage===3)),(c.target = h&&!f.railLab?([0,.5,1,1,.5][f.railStage]??Number(f.extended)):0), (u = f.exploded));
    for(const part of s){
      if(u||!f.removed.has(part.id)){part.target=Number(u);continue}
      // Leave the guides engaged between aligning and pressing down. A removed part
      // remains out of service until the last few millimetres of travel finish.
      part.target=f.flags[part.id+'/seat']&&part.entry!==undefined?part.entry:1;
    }
    if (!p) {
      ((p = !0), (o.visible = h), (lever.t=lever.target),(c.t = c.target), (l.t = prep.t = Number(u)));
      for (const S of s) S.t = S.target;
      g();
    }else g();
  }
  function tickFades(dt){
    const metal=fades.tick(dt),uprights=supports.tick(dt);
    return cables.tick(dt)||metal||uprights;
  }
  function m(f,gestureDt=f,hold=false) {
    // A connector waits for the camera. The sheet-metal cutaway should
    // already be opening while the lens is moving towards the socket.
    if(hold){tickFades(f);return true}
    if(flight){const moving=flight.tick();return tickFades(f)||moving}
    if(cardLab?.visible){const moved=tickJoints(f);drivers.draw();return moved}
    const S = c.t === c.target && o.visible === h,
      E = u && S && s.every((T) => T.t === 1);
    let v = Rr(l, Number(E), f / 0.46);
    if(Rr(deskLane,deskLane.target,f/.88))v=true;
    if (l.t === 0) {
      const T = s.some((A) => A.internal && A.t !== A.target);
      const clear=!T&&s.every(part=>part.kind!=='ocp'||part.t===part.target);
      if(u?r.t===1:clear)if(Rr(prep,Number(u),f/.34))v=true;
      if (
        ((r.t === 0 || r.t === 1) &&
          (d = (o.visible && c.t < 1) || s.some((A) => A.internal && A.t > 0)),
        Rr(r, T||prep.t ? 1 : r.target, f / (joints.get('lid/slide').t===1 ? .88 : wc.cover)) && (v = !0),
        r.t === 0 || r.t === 1)
      ) {
        Rr(c, c.target, f / 0.88) && (v = !0);
        const A = h || c.t > 0;
        o.visible !== A && ((o.visible = A), (v = !0));
      }
      for (const A of s)
        A === r ||
          (A.internal && r.t < 1) ||
          (u && prep.t<1 && (A.internal||A.kind==='ocp')) ||
          (Rr(A,A.target,f/(A.entry&&A.t<=A.entry&&A.target===0 ? .39/A.entry :
            !u&&inspectState.rack&&/^wire-4[12]$/.test(A.id)?1.08:wc[A.kind]))&&(v=!0));
    }
    v=Rr(lever,lever.target,f/.36)||v;v=tickJoints(f)||v;if(v){g();drivers.draw()}
    const fading=tickFades(f),lifted=workbench.tick(gestureDt);
    if(lifted)syncOptics();
    return lifted||fading||v;
  }
  return { root: n, rackVisual, chassis:t, parts: i, update: _, tick: m,workbench,patchwork,drivers,
    docking:()=>deskLane.t!==deskLane.target };
}
function G_(n) {
  const t = new Jc();
  t.background = new Qt(5265766);
  function e(r, o, a, c, l, h, u, p = u) {
    const d = new gn(c, l),
      g = [];
    for (const m of [u, p, u, p])
      g.push(...new Qt(h).multiplyScalar(m).toArray());
    d.setAttribute("color", new he(g, 3));
    const _ = new Kt(d, new Ui({ vertexColors: !0 }));
    (_.position.set(r, o, a), _.lookAt(0, 0, 0), t.add(_));
  }
  (e(0, -7, 0, 22, 22, 15265270, 0.45),
    e(-3.7, 4.4, -3.1, 5.7, 4, 16776438, 0.42, 2.2),
    e(-4.8, 1, 1.8, 1, 7, 16252159, 4.2),
    e(-1.5, 4.6, 3.7, 5.8, 3.4, 16775923, 2.55, 1.5),
    e(2.7, 3.4, -4.2, 1.4, 6, 14018815, 4.6),
    e(4, 0.8, 2.5, 3.2, 5.4, 15726591, 1.6, 0.36),
    e(3.5, -3.4, -3, 5, 4.1, 15923199, 1.55, 0.18),
    e(-3.2, -3.3, 3.9, 5, 3.5, 16776439, 0.3, 1.1),
    e(-0.6, 0.4, -5, 6.6, 0.6, 16777215, 3.1));
  const i = new Ca(n),
    s = i.fromScene(t, 0.035, 0.1, 30, { size: 128 });
  return (
    i.dispose(),
    t.traverse((r) => {
      r instanceof Kt && (r.geometry.dispose(), r.material.dispose());
    }),
    s.texture
  );
}
function Rc(n) {
  const t = new ln(),
    e = document.createElement("canvas"),
    i = (e.width = 900),
    s = (e.height = 1152),
    r = e.getContext("2d");
  (r.translate(i / 2 - i * 2, s / 2), (r.shadowOffsetX = i * 2));
  function o(l, h, u, p, d, g) {
    const _ = d * 0.3;
    (t.expandByPoint(new I(l - u / 2 - _, 0, h - p / 2 - _)),
      t.expandByPoint(new I(l + u / 2 + _, 0, h + p / 2 + _)),
      (r.shadowBlur = d),
      (r.shadowColor = `rgba(20, 32, 52, ${g})`),
      r.fillRect(l - u / 2, h - p / 2, u, p));
  }
  if (n) {
    o(26, -15, 490, 658, 126, 0.16);
    for (const l of [-247, 247])
      for (const h of [-309, 319])
        (o(l, h, 55, 55, 32, 0.34), o(l, h, 36, 36, 10, 0.56));
  } else
    (o(25, -23, 458, 769, 98, 0.23),
      o(10, -8, 438, 732, 43, 0.26),
      o(1, -1, 431, 729, 13, 0.5));
  const a = new _s(e);
  a.colorSpace = be;
  const c = new Kt(
    new gn(i, s),
    new Ui({ map: a, transparent: !0, depthWrite: !1, toneMapped: !1 }),
  );
  return ((c.rotation.x = -Math.PI / 2), { plane: c, contact: t });
}
function W_(n, t) {
  ((t.toneMapping = Ic),
    (t.toneMappingExposure = 0.98),
    (t.shadowMap.enabled = !0),
    (t.shadowMap.type = Lc),
    (t.shadowMap.autoUpdate = !1));
  const e =
    t.extensions.has("EXT_color_buffer_float") ||
    t.extensions.has("EXT_color_buffer_half_float");
  (e && (n.environment = G_(t)), (n.environmentIntensity = 0.88));
  const i = new Ro(16775921, 2.35);
  ((i.castShadow = !0),
    i.shadow.mapSize.set(1536, 1536),
    (i.shadow.bias = -12e-5),
    (i.shadow.normalBias = 0.58));
  const s = new Ro(13887231, 1.52);
  s.position.set(0.5, 0.62, -1);
  const r = new Ro(15398143, 0.94);
  r.position.set(1, 0.28, 0.82);
  const o = Rc(!1),
    a = Rc(!0);
  return (
    n.add(
      i,
      i.target,
      s,
      r,
      new Yf(16054271, 12174546, e ? 0.68 : 2.5),
      o.plane,
      a.plane,
    ),
    (c) => {
      const l = new ln();
      for (const g of c) l.union(g);
      const ground=!isH100Lab(re)&&!re.solo&&!re.batchMotion?.underside&&!/wire-(29|3[0-6])\/(?:lock\/)?b/.test(currentOp(re)?.key??'')&&!['pins','underside'].includes(cutaway(re));
      ((a.plane.visible = ground&&l.min.y < -1), (o.plane.visible = ground&&!a.plane.visible));
      const { plane: h, contact: u } = a.plane.visible ? a : o;
      ((h.position.y = !re.rack&&!re.solo&&!re.exploded?-.047:l.min.y - 0.5),
        (u.min.y = u.max.y = h.position.y),
        l.getCenter(i.target.position));
      const p = l.getSize(new I()).length() / 2 + 12;
      i.position.set(-745, 1490, 810).add(i.target.position);
      const d = i.shadow.camera;
      return (
        (d.left = d.bottom = -p),
        (d.right = d.top = p),
        (d.near = 10),
        (d.far = 3800),
        d.updateProjectionMatrix(),
        (t.shadowMap.needsUpdate = !0),
        u
      );
    }
  );
}
function X_(n, t) {
  const e = document.createElement("canvas"),
    i = e.getContext("webgl2", {
      // jg already resolves a multisampled color + depth target before
      // drawing the final screen quad. The canvas needs neither buffer.
      antialias: false,
      depth: false,
      alpha: !0,
      powerPreference: "high-performance",
    });
  if (!i)
    return (
      (n.dataset.webgl = "unavailable"),
      (n.title = "当前浏览器无法使用 WebGL 2，请开启硬件加速后重新加载。"),
      n.setAttribute("aria-label", n.title),
      { render() {}, view() {}, zoom() {}, focus() {} }
    );
  const s = new Ug({ canvas: e, context: i, alpha: !0 });
  (s.setClearColor(0, 0),
    Object.assign(e.style, {
      position: "absolute",
      inset: "0",
      width: "100%",
      height: "100%",
      cursor: "grab",
    }),
    n.prepend(e));
  const r = new Jc(),
    o = new mn(25, 1, 10, 15e3);
  o.position.set(900, 1100, 1200);
  const a = new Fg(o, e),
    c = matchMedia("(prefers-reduced-motion: reduce)");
  ((a.enableDamping = !c.matches),
    (a.dampingFactor = 0.21),
    (a.rotateSpeed = 0.62),
    (a.zoomSpeed = 1.25),
    (a.zoomToCursor = !0),
    (a.touches.TWO = Ti.DOLLY_PAN),
    (a.minDistance = 10),
    (a.maxDistance = 25e3));
  const l = V_(),handoff=lessonTransition(l);
  r.add(l.root);
  // Budget multisample storage before reducing display resolution. A sample
  // of the HDR color and depth pair costs up to 12 bytes per pixel.
  const compactGPU = navigator.deviceMemory <= 4 || matchMedia("(pointer: coarse)").matches,
    maxPixels = (compactGPU ? 12 : 24) * 1024 ** 2,
    maxBufferSize = Math.min(i.getParameter(i.MAX_TEXTURE_SIZE),
      i.getParameter(i.MAX_RENDERBUFFER_SIZE), ...i.getParameter(i.MAX_VIEWPORT_DIMS));
  const outlines=new Map(l.parts);
  for(const lead of deskCords.values())outlines.set(lead.id,joints.get(lead.flag).g);
  const h = W_(r, s),
    u = jg(s, r, o, outlines, maxPixels),
    p = n_(l.root, l.parts, o, s, l.rackVisual);
  // Keep the light set stable across the unlit selection mask and the
  // main pass, so Three.js can reuse the main materials' light uniforms.
  for(const obj of r.children)if(obj.isLight)obj.layers.enable(1);
  let d,
    g,
    _ = 0,
    m = 0,
    f = !1,
    S = !0,
    E = !0,
    v = !0,
    T = !0,
    A = !0,
    w = "iso",
    P = null,
    y = !1,
    M = 0,
    L = 0,
    U = null,
    z = null;
  const V = new Set();
  let contextLost=false,dockAction=null;
  const deskSelection=()=>browsingMat(d)||!!d.selected&&d.benchPass===d.selected&&onMat(d,d.selected);
  const stageLabel=n.getAttribute('aria-label');
  e.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    contextLost=true;
    dockAction=null;
    stopWalk();
    if(M)cancelAnimationFrame(M);
    M=L=0;
    n.dataset.webgl='unavailable';
    n.title='三维画面暂时中断，正在等待浏览器恢复。可用右侧操作区继续，当前进度会保留。';
    n.setAttribute('aria-label',n.title);
    t.project([]);
    document.getElementById('hotspot').hidden=true;
    // Commit the already accepted action once, like reduced motion.
    // This leaves the text controls usable even if the GPU never returns.
    if(d?.busy)t.interrupted();
  });
  e.addEventListener('webglcontextrestored',()=>{
    // Three recreates its internal GL state first. The lighting map was
    // rendered on the previous context and cannot be uploaded from disk.
    if(r.environment){r.environment.dispose();r.environment=G_(s)}
    s.shadowMap.needsUpdate=true;
    contextLost=false;delete n.dataset.webgl;
    n.removeAttribute('title');n.setAttribute('aria-label',stageLabel);
    S=E=v=T=A=true;L=0;
    gt();
    k();
  });
  function k() {
    if(!contextLost&&!M)M=requestAnimationFrame(St);
  }
  function W() {
    return {
      center: a.target.clone(),fov:o.fov,
      distance: a.getDistance(),
      yaw: a.getAzimuthalAngle(),
      tilt: Math.PI / 2 - a.getPolarAngle(),
    };
  }
  function Z(ut) {
    // Follow the same cabinet clearance on a manually chosen component
    // as on a lesson step. Stay clear of the U40 switch during carries.
    if(d?.rack&&!d.railLab&&(P||w)&&(d.step!==null||d.batchMotion?.single||
       d.selected&&d.view==='free'&&!d.patch&&!d.solo&&!d.exploded&&
       (l.rackVisual.visible||!browsingMat(d))))ut=rackClearance(ut);
    if(P&&d?.rack&&d.step===null&&d.flags['daughter-1/prelift']&&!d.table&&!d.solo&&
       (d.selected==='daughter-1'||lowerLeads.includes(d.selected)))ut=trayClearance(ut);
    ((y = !0),
      a.target.copy(ut.center),o.fov=ut.fov,
      // Leave room to frame a 268 mm card after rotating an end view.
      a.maxDistance=25000*Math.max(1,1.8/o.fov),
      o.position
        .setFromSphericalCoords(ut.distance, Math.PI / 2 - ut.tilt, ut.yaw)
        .add(ut.center),
      a.update(),
      (y = !1),
      (v = A = !0));
  }
  function G() {
    ((z = null),
      t.hover(null),
      U && ((U = null), (T = !0), k()),
      (e.style.cursor = V.size ? "grabbing" : "grab"));
  }
  function st(ut, H) {
    (G(),
      (w = ut),
      (E = !0),
      (P =
        f && !c.matches
          ? {
              from: W(),
              zoom: H,
              start: performance.now(),
              duration: H ? 215 : 590,
            }
          : null),
      !P && H && Z(H),
      k());
  }
  // Wheel and reduced-motion drags can change the camera synchronously,
  // without a subsequent damping frame. Render once more after the burst.
  let gestureTimer = 0, revealDesk = false, refineAnchors = false;
  function cameraGesture() {
    clearTimeout(gestureTimer);
    gestureTimer = setTimeout(() => { gestureTimer = 0; k() }, 90);
  }
  a.addEventListener("change", () => {
    y ||
      (cameraGesture(), (revealDesk = false), (P = w = null),
      G(),
      (v = A = !0),
      d && d.view !== "free" && t.orbit(),
      k());
  });
  const walkKeys = new Set(), stride = new I(), forward = new I();
  let pendingWalk = false, slowWalk = false, aimWalk = false;
  function stopWalk() {
    walkKeys.clear();
    pendingWalk = slowWalk = aimWalk = false;
  }
  function walkCamera(seconds) {
    pendingWalk = false;
    if (!walkKeys.size || !_ || !m) return false;
    // The three camera axes stay independent even when looking straight down.
    stride.set(walkKeys.has("d") - walkKeys.has("a"),
      walkKeys.has("e") - walkKeys.has("q"), walkKeys.has("s") - walkKeys.has("w"));
    if (!stride.lengthSq()) return false;
    stride.normalize();
    const z = stride.z;
    let distance = a.getDistance();
    if (aimWalk && z < 0) {
      // Start the approach at the surface in the centre of the view.
      // One pick per approach keeps both speed and the mouse pivot local.
      aimWalk = false;
      p.pick(_ / 2, m / 2, _, m);
      distance = fi.clamp(p.hitDistance(), a.minDistance, distance);
    }
    // Integrate speed proportional to depth. Once we pass the pivot,
    // carry it along at a steady 30 mm/s (6 mm/s with Shift).
    const dt = seconds * (slowWalk ? 0.12 : 0.6);
    let travel = (distance + 40) * (z ? Math.expm1(z * dt) / z : dt);
    if (z < 0 && distance + z * travel < a.minDistance) {
      const toLimit = Math.log((a.minDistance + 40) / (distance + 40)) / z;
      travel = (a.minDistance - distance) / z + (dt - toLimit) * (a.minDistance + 40);
    }
    // Reaching the rear limit must not block lateral or vertical movement.
    const depth = Math.min(z * travel, Math.max(0, a.maxDistance - distance));
    // Lateral speed follows field width in the axial inspection views.
    stride.multiplyScalar(travel*(o.fov<6?Math.tan(on(o.fov)/2)/Math.tan(on(25)/2):1));
    stride.z = depth;
    if (!stride.lengthSq()) return false;
    o.getWorldDirection(forward);
    o.position.add(stride.applyQuaternion(o.quaternion));
    // Recede or approach without changing the lens or looking back after
    // passing the old orbit centre. Sideways movement carries the pivot too.
    a.target.copy(o.position).addScaledVector(forward, Math.max(a.minDistance, distance + depth));
    return true;
  }
  document.addEventListener("keydown", event => {
    if (event.repeat) return;
    if (d?.busy||shortcutsBlocked(event)) return stopWalk();
    slowWalk = event.shiftKey;
    const key = event.key.toLowerCase();
    if (!/^[wasdqe]$/.test(key)) return;
    event.preventDefault();
    if (key === "w") aimWalk = true;
    walkKeys.add(key);
    pendingWalk = true;
    k();
  });
  document.addEventListener("keyup", event => {
    const key = event.key.toLowerCase();
    if (key === "shift") slowWalk = false;
    if (!walkKeys.has(key)) return;
    // A quick tap can begin and end between two animation frames.
    if (pendingWalk && walkCamera(1 / 60)) a.update();
    walkKeys.delete(key);
    if (walkKeys.size) k();
  });
  document.addEventListener("focusin", event => {
    if (walkKeys.size && shortcutsBlocked(event)) stopWalk();
  });
  document.addEventListener("visibilitychange", stopWalk);
  window.addEventListener("blur", stopWalk);
  window.addEventListener('contextmenu',stopWalk,true);
  let toolbarClearance=0,barBounds;
  // The last row of carriers and the rear supplies sit below the frame
  // when separated. Measure the toolbar once per resize, outside the draw loop.
  function gt() {
    // Keep fractional CSS pixels until the backing store is sized.
    const { width: ut, height: H } = n.getBoundingClientRect();
    if (!ut || !H) return;
    if (ut === _ && H === m) return k();
    const bar=document.querySelector('.toolbar');
    // Use layout offsets so the dock's entrance animation does not affect the hit area.
    barBounds={x:(ut-bar.offsetWidth)/2,y:bar.closest('.dock').offsetTop+bar.offsetTop};
    toolbarClearance=Math.max(0,H-barBounds.y+10);
    const j = o.aspect;
    if (((_ = ut), (m = H), (o.aspect = ut / H), !w && !P && j !== o.aspect)) {
      const pt = W();
      ((pt.distance *= Math.min(1, j) / Math.min(1, o.aspect)), Z(pt));
    }
    if(w?.service)w.pose=null;
    ((E = v = A = !0), k());
  }
  // The CSS size need not change when a window moves between displays.
  function trackPixelRatio() {
    matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`).addEventListener(
      "change", () => { trackPixelRatio(); k() }, { once: true });
  }
  trackPixelRatio();
  (new ResizeObserver(gt).observe(n),
    window.addEventListener("resize", gt),
    window.visualViewport?.addEventListener("resize", k),
    gt());
  // Fit the chassis and the vertical lift, independent of where the moving
  // parts land. A preset started just before the last frame keeps this fit.
  const serviceBounds=[new ln(new I(-242,0,-413),new I(242,246,413))];
  // The default overview follows the current working area. Free orbit,
  // zoom or a named view immediately hands framing back to the operator.
  const shots=new Map();
  function shot(names,yaw,tilt,low,high){
    const frame={local:true,yaw:on(yaw),tilt:on(tilt),bounds:[new ln(new I(...low),new I(...high))]};
    for(const name of names.split(' '))shots.set(name,frame);
  }
  shot('trim intake drive',14,26,[-252,0,225],[252,238,451]);
  shot('disk',-81,71,[730,-5,-803],[1207,109,218]);
  shot('fanPlug fan loom fanframe',20,49,[-224,14,8],[224,233,246]);
  shot('brace bridge gpuFeed',15,54,[-214,65,-363],[214,215,-26]);
  shot('gpuCaps',-80,68,[-1223,-5,-513],[-692,96,107]);
  shot('gpu gpuBolts gpuBlank nic nicBlank raid raidBlank blank',155,47,[-225,45,-398],[225,260,-90]);
  shot('optics ocp psu',170,19,[-229,-12,-534],[229,165,-294]);
  shot('standby signal aiom sata nvme sas panel bp',58,58,[-228,0,-359],[228,192,251]);
  shot('inlet',-67,36,[-230,10,-145],[-190,49,-104]);
  shot('bpframe',159,61,[-231,0,125],[231,207,279]);
  shot('cage',28,46,[-231,0,114],[231,238,395]);
  shot('backplane',10,66,[-1211,0,1047],[-709,176,1260]);
  shot('jumper',174,18,[-66,0,-373],[25,67,-270]);
  shot('support under daughter power riser',124,46,[-230,0,-374],[230,264,-36]);
  shot('ioPlate',27,45,[-460,0,-778],[-249,134,-562]);
  shot('dimm cooling sink cpu',9,61,[-220,4,-119],[220,168,115]);
  shot('battery main',35,55,[-218,0,-378],[218,177,125]);
  function serviceView(view,follow=false) {
    const {yaw,tilt}=view==="free"?W():yc(view,o.aspect);
    return {yaw,tilt,service:true,follow};
  }
  let framedStep=null,workView=null,nextPan=null;
  // Keep the path between the two actual plugs in view, including the
  // suspended part of a loom. Use a shallow side view below the PCIe tray.
  function cablePan(ids,from,to,u){
    const link=rackItem(d)?.item;
    // A rack patch is owned by the card, but its route is on the rack
    // frame. Fit the active run and both heads, excluding the capped leg.
    const bounds=link?l.patchwork.rack.children
      .filter(m=>m.userData.control==='patch/'+link.id+'/near'||m.userData.control===link.farKey&&!m.userData.route)
      .map(m=>new ln().setFromObject(m)):ids.map(id=>p.visibleBounds(id)).filter(b=>b&&!b.isEmpty());
    if(!bounds.length)return t_(from,to,u);
    const low=lowerLeads.includes(ids[0]);
    let angle={shot:true,yaw:low?on(ids[0]==='wire-20'?-78:-50):t_(from,to,.5).yaw,tilt:on(low?5:57)};
    if(link){
      const side=link.type==='lc'||link.type==='ac'&&link.n<3?-1:1;
      angle={shot:true,yaw:on(link.type==='ib'?-70:side*154),tilt:on(link.type==='ib'?19:8)};
    }
    const overview=Qg(angle,o,_,m,bounds,g,p.partBounds,toolbarClearance);
    overview.distance=Math.max(overview.distance*(link?.type==='ib'?1.32:1.1),from.distance,to.distance);
    const pose=u<.5?t_(from,overview,Math.min(1,u/.44)):t_(overview,to,Math.max(0,(u-.56)/.44));
    // Level the lens before dollying back from the underside. Otherwise
    // it dips below the desk and looks through the parked cover.
    const near=u<.5?from:to;
    if(low&&near.tilt<0)pose.tilt=fs(near.tilt,overview.tilt,fi.smoothstep(Math.min(u,1-u),0,.2));
    return pose;
  }
  function changingEnds(before,after){
    const id=after?.part;
    if(before?.patch&&after?.patch&&before.key!==after.key&&
       before.key.split('/')[1]===after.key.split('/')[1])return id;
    if(!id?.startsWith('wire-')||before?.part!==id||after.move||before.move)return;
    const old=cableBySurface.get(before.key),next=cableBySurface.get(after.key);
    if(old&&next&&old!==next)return id;
  }
  // Slot fillers are hinged to their own joints, independent of the
  // card's travel. Keep the guide in frame until the lower tongue clears.
  function followBlanks(start,plates,manual=false){
    const first=plates[0],t=Ze(joints.get(first.plate).pose,0,1);
    const loose=first.resident?t:1-t;
    const bounds=plates.map(b=>new ln().setFromObject(b.g));
    const shot={shot:true,yaw:on(166),tilt:on(49)};
    const follow=Qg(shot,o,_,m,bounds,g,p.partBounds,toolbarClearance);
    if(manual){
      const sweep=Ze(loose,.12,.56)*(1-Ze(loose,.79,1));
      follow.tilt=on(16+46*Ze(loose,.2,.85));
      follow.yaw=on(173-7*Ze(loose,.2,.85));
      follow.distance=fs(420,365,loose)+sweep*1700;
      return follow;
    }
    const travel=start.center.distanceTo(follow.center);
    // Show the strip crossing the rear lip in context. The old tight
    // crop followed a metre of side travel through a 220 mm viewport.
    const sweep=fi.smoothstep(loose,.20,.53)*(1-fi.smoothstep(loose,.83,1));
    follow.distance=Math.max(545,follow.distance*1.2,travel*.80)+sweep*1630;
    return t_(start,follow,loose/.29);
  }
  function followInlet(){
    const box=new ln(),frame=inletCamera(box);
    return Qg({...frame,shot:true},o,_,m,[box],g,p.partBounds,toolbarClearance);
  }
  function followService(batch){
    const {step,entry}=batch;
    // Orbit and WASD are available during a shot. At the next operation
    // resume the guided framing unless the operator is still dragging.
    if(step!==framedStep){
      if(V.size||walkKeys.size)return;
      framedStep=step;
      P=null;
      w={service:true,follow:true,shot:true,from:W()};
    }
    if(!w?.follow)return;
    const frames=step.frames??[shots.get(step.stage)];
    if(!frames[0])return;
    if(w.width!==_||w.height!==m||!w.poses){
      w.width=_;w.height=m;
      // The detached backplane lies beside its carrier on the service
      // table. In a rack the table has an independent horizontal offset.
      const basis=step.stage==='backplane'&&rackWorkbench(d)?l.workbench.table:l.chassis;
      basis.updateWorldMatrix(true,false);
      w.poses=frames.map(frame=>{
        const boxes=frame.local?frame.bounds.map(b=>b.clone().applyMatrix4(basis.matrixWorld)):frame.bounds;
        return Qg({...frame,shot:true},o,_,m,boxes,g,p.partBounds,toolbarClearance);
      });
    }
    const time=step.peers[0].u;
    let dest=w.poses[0];
    for(let q=1;q<frames.length;q++){
      const start=frames[q-1].time,end=frames[q].time;
      if(time<=start)break;
      const previous=w.poses[q-1],next=w.poses[q],mix=(time-start)/(end-start);
      if(time<end&&frames[q].route){
        dest=cablePan(batch.activeIds,previous,next,mix);break;
      }
      if(step.paddle&&time<end){
        // Keep the loose transceiver and its receiving cage on the same
        // trajectory as the camera, including the arc above the mat.
        const u=fi.smoothstep(mix,0,1),arc=Math.sin(Math.PI*u);
        dest=t_(previous,next,mix);
        if(step.offset)dest.center.add(step.offset);
        dest.distance+=previous.center.distanceTo(next.center)*1.15*arc;
      }else dest=time>=end?next:frameGlide(previous,next,mix);
      if(time<end)break;
    }
    // Stay on the connector until the transfer starts. Refit the actual
    // moving bank as it spreads into rows on the mat, including the cover
    // and the cables whose shape changes during the lift. The same clock
    // brings the camera back to the guide on insertion.
    if(step.stage==='inlet')dest=followInlet();
    if(step.stage==='disk'&&time>diskClear&&step.spans.some(s=>s.key==='ssd')){
      const u=fi.clamp((time-diskClear)/(1-diskClear),0,1);
      const boxes=step.peers.map(({id})=>joints.get(id+'/ssd'))
        .filter(Boolean).map(j=>new ln().setFromObject(j.g,true));
      if(boxes.length){
        const carry=Qg({shot:true,yaw:dest.yaw,tilt:on(57)},o,_,m,boxes,g,p.partBounds,toolbarClearance);
        // Keep the camera near the drive on long rows, widening briefly
        // as the label passes the other trays. Do not follow the empty bay.
        carry.distance=Math.max(carry.distance,350+470*Math.sin(Math.PI*u)**2);
        dest=t_(dest,carry,u/(step.role==='rest'?.34:.21));
      }
    }
    const lift=step.spans.find(s=>!s.key);
    if(lift&&time>lift.at&&(time<=lift.until||step.stage==='sink'||!step.spans.some(s=>s.key&&s.at>=lift.until))){
      const u=Math.min(1,(time-lift.at)/(lift.until-lift.at));
      const bounds=batch.activeIds.map(id=>p.visibleBounds(id)).filter(b=>b&&!b.isEmpty());
      if(bounds.length){
        // See the travelling part against a stable stretch of worktop.
        // Ease the camera between the two solved ends instead of chasing
        // its pivot through the quick part of the lift and turn.
        const frame={shot:true,yaw:dest.yaw,tilt:on(53)};
        const carry=Qg(frame,o,_,m,bounds,g,p.partBounds,toolbarClearance);
        const paths=step.peers.map(p=>p.path).filter(Boolean);
        const length=Math.max(0,...paths.map(path=>path.length));
        const range=({battery:245,bridge:415,trim:475,dimm:640}[step.name]??785);
        const size=Math.max(range,length*(.72+1.32*Math.sin(Math.PI*u)**2));
        carry.distance=Math.max(carry.distance*1.12,size/Math.min(1,o.aspect));
        if(paths.length){
         const target=new I(),offset=new I();
         for(const path of paths)target.add(offset.lerpVectors(path.start,path.end,fi.smoothstep(u,.16,.97)));
         target.multiplyScalar(1/paths.length);
         target.y=carry.center.y;
         const shift=target.sub(carry.center).multiplyScalar(.73);
         const slack=Math.max(0,(carry.distance-range)*.106);
         carry.center.add(shift.clampLength(0,slack));
        }
        const near=['sata','bp','panel'].includes(step.stage)?.16:step.stage==='battery'?.36:.30;
        // The compound stays on the processor. Hold the socket in
        // view while the heatsink moves sideways to the bench.
        const paste=step.stage==='sink'&&step.spans.some(s=>s.key==='tim');
        dest=paste?t_(dest,carry,Ze(u,0,.25)*(1-Ze(u,.28,.68))):t_(dest,carry,u/near);
      }
    }
    const plate=step.spans.find(s=>/^blank[AB]?$/.test(s.key)&&(s.panFrom??s.at)<=time&&time<=s.until);
    if(plate){
      const plates=step.peers.map(({id})=>blankControls.get(id+'/'+plate.key)).filter(Boolean);
      if(plates.length){
       const guide=followBlanks(dest,plates);
       dest=time<plate.at?frameGlide(dest,guide,(time-plate.panFrom)/(plate.at-plate.panFrom)):guide;
      }
    }
    const now=fi.clamp(batch.playhead,step.begin,step.finish);
    const screw=step.turns?.find(t=>t.close&&now>=t.lead&&now<=t.tail);
    const next=step.turns?.findIndex(t=>t.close&&now<t.begin);
    const previous=next>0&&step.turns[next-1];
    if(previous?.close&&now>previous.end&&previous.j.driver.axis.x&&step.turns[next].j.driver.axis.x){
      const poses=[previous,step.turns[next]].map(turn=>{
        const frame=driverShot(turn.j);
        return Qg(frame,o,_,m,frame.bounds,g,p.partBounds,toolbarClearance);
      });
      const mix=(now-previous.end)/(step.turns[next].begin-previous.end);
      const travel=poses[0].center.distanceTo(poses[1].center);
      dest=t_(poses[0],poses[1],mix);
      // Clear the chassis wall when passing from left to right.
      if(travel>200){
        const arc=Math.sin(mix*Math.PI)**2;
        dest.distance+=travel*1.85*arc;dest.tilt+=on(39)*arc;
      }
    }else if(screw){
      const frame=driverShot(screw.j);
      if(frame){
        // Change magnification with the bit parked, never during a turn.
        const {lead,begin,end,tail}=screw;
        const mix=now<begin?(now-lead)/(begin-lead):now>end?(tail-now)/(tail-end):1;
        const close=Qg(frame,o,_,m,frame.bounds,g,p.partBounds,toolbarClearance);
        const travel=close.center.distanceTo(dest.center);
        dest=t_(dest,close,mix);
        if(travel>75&&mix<1)dest.distance+=(travel-75)*1.3*Math.sin(mix*Math.PI)**2;
      }
    }
    if(entry<1&&w.from){
      const origin=w.from;
      // Travel over the intervening hardware even when the next operation
      // is on a distant mat. Never cut on the first frame of a new group.
      const acrossTray=origin.tilt*dest.tilt<0&&(lowerLeads.includes(step.peers[0].id)||step.stage==='support'||step.stage==='daughter');
      if(step.route||acrossTray){
        dest=cablePan(step.route??batch.activeIds,origin,dest,entry);
      }else dest=frameGlide(origin,dest,entry);
    }
    w.pose=dest;E=true;
  }
  function St(ut) {
    if (((M = 0), !d || !_ || !m)) return;
    const H = L ? Math.min((ut - L) / 1e3, 0.1) : 1 / 60;
    // Match the motion clock's 50 ms cap. A late frame must not skip
    // the approach to the next socket or its cutaway crossfade. The
    // first frame starts at the input event, even after a long idle.
    if(P){
      // The renderer resets L after context loss. Keep this glide's
      // own timestamp so its elapsed portion survives restoration.
      const previous=Math.max(P.last??L,P.start);
      P.start+=Math.max(0,ut-previous-50);
      P.last=ut;
    }
    L = ut;
    // An automated lesson must reach the far connector before its latch
    // starts to move. A manual camera gesture cancels the pending pan.
    let j=l.tick(H*animationRate(),H,P?.hold); if(c.matches && j){for(let iter=0;iter<8 && l.tick(2);iter++){} }
    if (j || S) {
      p.update();
      const Jt = h(p.bodies);
      (g !== Jt && f && !P && w && !w.service && st(w), (g = Jt), (S = !1), (E = v = A = !0));
    }
    if(j&&d.batchMotion?.step&&!d.batchMotion.finish?.cap)followService(d.batchMotion);
    if(j&&d.busy&&w?.inlet){w.pose=followInlet();E=true}
    if(j&&d.busy&&w?.plate){
      w.pose=followBlanks(w.from,[w.plate],true);E=true;
    }
    const pt = (walkCamera(H) || !P && !w) && a.update(H);
    if (P || (E && w)) {
      // Returning the last part changes the contact shadow and desk bounds.
      // Keep the chosen framing until the viewport or the preset changes.
      const Jt = P?.zoom ?? (w?.service
        ? (w.pose ??= Qg(w, o, _, m, w.bounds??serviceBounds, g, p.partBounds, toolbarClearance))
        : Qg(w, o, _, m, p.bodies, g, p.partBounds, toolbarClearance));
      if(P&&!P.route&&!P.measured){
       P.measured=true;
       P.duration=Math.max(P.duration,glideTime(P.from,Jt));
      }
      if(P&&ut<P.start+P.duration){
       const progress=fi.clamp((ut-P.start)/P.duration,0,1);
       const pose=P.route?cablePan([P.route],P.from,Jt,progress):frameGlide(P.from,Jt,progress);
       Z(pose);
      }else{if(P?.hold&&!P.retain)w=null;P=null;Z(Jt)}
    }
    if (
      ((E = !1),
      v &&
        ((o.near = Math.max(.3,a.getDistance()*.025,o.fov<6?a.getDistance()-800:0)),
        (o.far = a.getDistance() + 6e3),
        o.updateProjectionMatrix(),
        o.updateMatrixWorld(),l.workbench.display(o),
        n.classList.toggle("inside", !w && !P && a.getDistance() < 700)),
      z && !d.batchMotion && !P && !j && !pt)
    ) {
      const { x: Jt, y: D } = z;
      z = null;
      const pin=t.pin(Jt,D),hit=p.pick(Jt,D,_,m);
      const tag=labelHit(pin,hit);
      const end=!tag&&emptyHarnessEnd(hit);
      const seat=!tag&&!end&&d.step===null&&openFastSeat(d,currentOp(d),p,hit,l.parts);
      const et=tag??end?.id??fastHardware.controls.get(seat)?.id??surfaceOwner(hit);
      const title=end?.name||seat&&fastTitle(d,seat)||(!tag&&!d.busy&&!d.solo&&!d.exploded&&d.step===null&&contactTitle());
      (et !== U && (T = !0),
        (U = et),
        (e.style.cursor = et||title ? "pointer" : "grab"),
        t.hover(et||title ? { id: et, title, x: Jt, y: D } : null));
    }
    // Motion keeps native pixels. Only low-density displays need an extra
    // supersampled pass at rest, and only when the additional pixels fit.
    const Et = j || pt || !!P,
      moving = Et || gestureTimer !== 0 || d.busy,
      // Page zoom changes devicePixelRatio, pinch zoom changes viewport scale.
      displayScale = (window.devicePixelRatio || 1) * (window.visualViewport?.scale || 1),
      extra = !moving && displayScale < 2
        ? Math.min(displayScale < 1.4 ? 2 * displayScale : 2, Math.sqrt(maxPixels / (3 * _ * m)))
        : 0,
      ratio = Math.min(Math.max(displayScale, extra), Math.sqrt(maxPixels / (_ * m)),
        maxBufferSize / Math.max(_, m));
    if (e.width !== Math.floor(_ * ratio) || e.height !== Math.floor(m * ratio)) {
      s.setDrawingBufferSize(_, m, ratio);
      // Three floors the drawing buffer but rounds the viewport. Match them
      // exactly so a fractional browser zoom cannot stretch the final pass.
      s.setViewport(0, 0, e.width / ratio, e.height / ratio);
      v = true;
    }
    if(v||T){
      const outline=d.solo||d.step!==null||cutaway(d)==="latch"||currentOp(d)&&!browsingMat(d)&&!d.blocked&&!d.exploded?null:d.selected;
      handoff.draw(P?(ut-P.start)/P.duration:1,()=>u(outline,d.solo?null:U,v));
      v=T=false;f=true;
    }
    if(A || refineAnchors && !moving){
      const hide=!d.batchMotion&&!browsingMat(d)&&currentOp(d)?.key&&!d.blocked&&!d.exploded;
      const pins=hide?[]:p.anchors(d,_,m,moving);
      // Lay out the choices before the labels so both share a single set
      // of exclusions. A live menu never changes the camera's framing.
      const ring=projectAction(d,o,_,m,p,barBounds,d.step!==null&&!!P&&!P.zoom);
      placeWorkMenu(d,o,_,m,p,barBounds,ring,pins,workContact);
      t.project(pins);
      refineAnchors=moving&&!hide;
      A=false;
    }
    Et && k();
    M || (L = 0);
    if(d.busy&&!j)t.settled(revealDesk);
    if(dockAction&&!P&&!l.docking()){
      const run=dockAction;
      dockAction=null;
      run();
    }
  }
  // The detachable cable shells are chassis children. Resolve their owning
  // cards for browsing only, after physical service hits have been evaluated.
  // The fixed socket is still motherboard geometry. While the board
  // is installed its outer white housing also addresses the sensor lead.
  function inletSocket(id){
    return id===mainId&&p.surfaceKey()==='JIPMB1'&&d.step===null&&!d.railLab&&
      !d.solo&&!d.exploded&&!d.patch&&!d.removed.has(mainId);
  }
  // The socket mouldings, latches and SP5 guides are physically part
  // of the motherboard. Address the corresponding FRU when servicing it.
  function socketOwner(id){
    if(id!==mainId||d.step!==null||d.railLab||d.solo||d.exploded||d.patch)return;
    const key=p.surfaceKey();
    if(/^(?:dimm-\d+\/(?:rear|front|slot)|cpu-[12]\/(?:force|rail|socket|bolt))$/.test(key))
      return key.split('/')[0];
    // A ray down the middle can hit the PCB between the spring beams.
    // Only accept the physical throat of an empty socket from above.
    if(!key&&p.hitRay().direction.y<-.25){
      const q=l.parts.get(mainId).worldToLocal(p.hitPoint());
      if(q.y<mainY-.2||q.y>mainY+5.5)return;
      for(const part of d.removed){
        if(!part.startsWith('dimm-'))continue;
        const slot=targets.get(part+'/slot').point;
        if(Math.abs(q.x-slot.x-Math.sign(slot.x)*rdimmWall)<1.1&&
           Math.abs(q.z-slot.z+rdimmKey+rdimmMark)<64.25)return part;
      }
    }
  }
  function chooseSocket(owner,op,event){
    const surface=p.surfaceKey()||owner+'/slot';
    if(!onMat(d,owner))return t.hitPiece(owner,false,owner);
    // One motherboard socket has several distinct handles. Changing
    // from a DIMM to a latch (or from one latch to the other) is a new
    // selection, not permission to finish every remaining operation.
    const member='socket/'+surface;
    if(!browsingMat(d)||d.selected!==owner||d.benchMember!==member)
      return t.select(owner,false,member);
    if(!d.blocked&&op&&fittingSurface(owner,op.key,mainId,surface,p.hitPoint(),l.parts,d.flags,p.hitRay()))
      return t.perform(event);
    we.notify(d.blocked||(op?'请先'+op.label+'。':'请先取回桌面上的部件。'),true);
  }
  function emptyHarnessEnd(hit){
    return fixedHarnessEnd(d,p,hit,l.parts,o.near);
  }
  function chooseHarnessEnd(end,op,event){
    if(onMat(d,end.id)){
      // A click on a jack is never a second click on the entire cable.
      // Distinguish both branches even when their shared loom is parked.
      if(fanLoomIds.includes(end.id)&&end.flag===end.id+'/lift'){
        we.notify('先将延长线固定到风扇架，再托回整架接主板端。',true);
        return;
      }
      if(browsingMat(d)&&d.selected===end.id&&d.benchMember===end.flag){
        if(op?.move===-1&&!op.remove)t.perform(event);
        else we.notify(d.blocked||'请先取回这根线缆，再接这个端口。');
      }else t.hitPiece(end.id,false,end.flag);
      return;
    }
    if(!d.blocked&&op?.key===end.insert.key&&!op.remove&&!op.fanPlugs)t.perform(event);
    else cablePick(end.flag,true);
  }
  // A numbered badge can extend a few pixels onto an adjacent connector.
  // Resolve hover and click identically. The actual control wins over a
  // family label, even when its id is the containing board or null.
  function labelHit(pin,hit){
    if(!pin||hit===pin&&onMat(d,pin)||d.selected&&openFastSeat(d,currentOp(d),p,hit,l.parts))return null;
    const key=p.surfaceKey();
    if(key&&(key.startsWith('patch/')||key.startsWith('lead/')||fastPhysical(key)||
      sfpUnit(key)||nvCapInfo(key)||blankControls.has(key)||cableBySurface.has(key)||
      key==='JIPMB1'||/\/(front|rear|slot|force|rail|socket|release2?|handle|tab[12]?)$/.test(key)))return null;
    return pin;
  }
  function contactTitle(){
    const key=p.surfaceKey();
    if(d.rack){
      const outlet=key.startsWith('patch/')?key.slice(6):null;
      const mouth=!outlet&&openOutlet(d,p);
      const jack=outlet||(mouth?mouth.end.link.id+'/near':rackSocket(d,p));
      if(jack){
        const [id,side]=jack.split('/'),link=rackLinkById(id);
        if(link)return link.name+' · '+(side==='near'?link.port:link.far);
      }
    }
    const plate=sparePlate(key);
    if(plate)return slotName(plate);
    const cap=nvCapInfo(key);
    if(cap)return capTitle(cap);
    const screw=fastTitle(d,key);
    if(screw)return screw;
    const end=cableBySurface.get(key);
    if(end?.id.startsWith('wire-'))return Sh(end.id.slice(5))+' 号线 · '+end.name;
    if(end?.link)return end.link.name+' · '+end.link.port;
    if(end)return end.name;
    if(key==='JIPMB1')return '进风温度传感器 · JIPMB1';
    const module=sfpUnit(key);
    if(module)return 'P'+module.n+' SFP28 光模块'+(key===module.bail?'拉环':'');
  }
  function surfaceOwner(id){
    if(jumperIds.includes(id)&&d.removed.has('riser-1'))return id;
    if(inletSocket(id))return inletId;
    if(d.step===null&&!d.exploded&&!d.solo){
      const key=p.surfaceKey(),port=cableBySurface.get(key);
      if(port?.id.startsWith('wire-'))return port.id;
      const fastener=fastHardware.controls.get(fastPhysical(key));
      if(fastener)return fastener.id;
    }
    const socket=socketOwner(id);
    if(socket)return socket;
    const lead=d.step===null&&!d.exploded&&!d.rack&&!d.solo&&(lineSurface(p.surfaceKey())??openOutlet(d,p));
    if(lead)return lead.id;
    const cap=nvCapInfo(p.surfaceKey());
    if(d.step===null&&!d.solo&&cap)return cap.id;
    if(id||d.step!==null)return id;
    const key=p.surfaceKey();
    if(key.startsWith('fanframe-1/bolt'))return fanFrameId;
    if(blankControls.has(key))return blankControls.get(key).id;
    if(/^riser-1\/(plug|tab|com|vga)[12]?$/.test(key))return 'riser-1';
    return /^(nic-1|ocp-1)\/(plug|tab|bail|optic)[12]?$/.test(key)?key.split('/')[0]:id;
  }
  function Ot(ut) {
    const H = e.getBoundingClientRect();
    return new it(ut.clientX - H.left, ut.clientY - H.top);
  }
  // A finger can hit a neighbouring handle inside the projected ring.
  // Check the physical point, including the original touch before click snapping.
  function pickRackLead(jack){
    // Do not drop the current port when a neighbour lacks its module.
    const link=rackLinkById(jack.split('/')[0]);
    const wait=link?.type==='lc'&&jack.endsWith('/near')&&d.flags[link.nearKey]&&outletBlock(d,link);
    if(wait)we.notify(wait);
    else t.patch(jack);
  }
  // A projected ring can cover both SFP cages. Give the neighbouring
  // socket, patch lead or bail the same priority it has on bare canvas.
  function otherRearPort(ev,active){
    const key=p.surfaceKey(),mouth=openOutlet(d,p);
    const jack=key.startsWith('patch/')?key.slice(6):d.rack&&rackSocket(d,p);
    const lead=mouth||lineSurface(key);
    const module=sfpUnit(key);
    const target=jack?jack.split('/')[0]:lead?.end.link?.id??(module?'lc'+module.n:null);
    if(!target||target===active)return false;
    ev.stopImmediatePropagation();
    if(d.step===null){
      if(jack)pickRackLead(jack);
      else if(lead)cablePick(lead.flag,true);
      else if(joints.get(module.optic).g.userData.parked)t.hitOptic(key);
      else cablePick(key,true);
    }
    return true;
  }
  const ring=document.getElementById('hotspot');
  let pressed=null,matContact=null,workContact=null;
  ring.addEventListener('pointerdown',ev=>{pressed=ev});
  ring.addEventListener('pointercancel',()=>{pressed=null});
  ring.addEventListener('click',ev=>{
    const source=pressed??ev;pressed=null;
    if(ev.detail&&d?.patch){
      // A neighboring plug can lie inside the selected ring on a small screen.
      const q=Ot(source);p.pick(q.x,q.y,_,m);
      const [id]=d.patch.split('/');
      if(otherRearPort(ev,id))return;
      const key=p.surfaceKey();
      if(key.startsWith('patch/')&&key!=='patch/'+d.patch)ev.stopImmediatePropagation();
      return;
    }
    if(!ev.detail||!d?.selected)return;
    const op=currentOp(d),key=op?.key,slot=blankControls.get(key);
    const fanPort=fanFramePort(d,op);
    if(fanPort){
      const q=Ot(source);p.pick(q.x,q.y,_,m);
      const port=cableBySurface.get(p.surfaceKey());
      if(port&&port.flag!==fanPort&&fanLoomIds.includes(port.id)){
        ev.stopImmediatePropagation();cablePick(port.flag,true);
      }
      return;
    }
    const screw=/\/bolt/.test(key);
    const frame=/^cpu-[12]\/(rail|force)$/.test(key);
    const lead=d.selected.startsWith('wire-')?d.selected:null;
    const ac=key?.startsWith('ac/')?key.at(-1):null;
    if(!slot&&!screw&&!frame&&!lead&&!ac&&!/^(?:intake|battery|drive|fan|dimm|bridge|psu|gpu|nic|raid|ocp|sink|riser)-/.test(d.selected))return;
    const q=Ot(source),hit=p.pick(q.x,q.y,_,m);
    // At low zoom the ring can cover a different rear screw, link or cap.
    const surface=p.surfaceKey(),other=blankControls.get(surface),cap=nvCapInfo(key);
    const end=emptyHarnessEnd(hit);
    if(end&&end.insert.key!==key){
      ev.stopImmediatePropagation();chooseHarnessEnd(end,op,ev);return;
    }
    // Two sockets can fit in a single ring. The frontmost plug (or the
    // mouth of an open jack) determines which port the user actually hit.
    const selectedEnd=cableBySurface.get(key);
    const port=selectedEnd?.link?.id??(sfpUnit(key)?'lc'+key.at(-1):null);
    if(port&&otherRearPort(ev,port))return;
    if(selectedEnd?.lead){
      const otherEnd=lineSurface(surface)??openOutlet(d,p);
      if(otherEnd&&otherEnd.flag!==selectedEnd.flag){
        ev.stopImmediatePropagation();
        if(d.step===null)cablePick(otherEnd.flag,true);
        return;
      }
    }
    if(intakeIds.includes(d.selected)){
      if(hit?.startsWith('intake-')&&hit!==d.selected||
         /\/(left|right)$/.test(surface)&&surface!==key)ev.stopImmediatePropagation();
      return;
    }
    // The old and new cells share one pocket. A large touch ring must
    // never turn a tap on the used cell into a pickup of the new one.
    if(d.selected===batteryId){
      const pick=key===batteryKey+'pick',press=key===batteryKey+'press';
      if(pick&&hit!==batteryId||press&&hit===batteryId&&l.parts.get(batteryId).worldToLocal(p.hitPoint().clone()).x>0||
         key===batteryKey+'clip'&&hit===batteryId)ev.stopImmediatePropagation();
      return;
    }
    if(cableHit(d,surface,hit)){ev.stopImmediatePropagation();return}
    // A line tag, its inlet and its housing belong to one numbered feed.
    if(ac&&(surface.startsWith('ac/')&&surface.at(-1)!==ac||hit?.startsWith('psu-')&&hit!=='psu-'+ac)){
      ev.stopImmediatePropagation();return;
    }
    if(lead&&(hit?.startsWith('wire-')&&hit!==lead||surface.startsWith('wire-')&&!surface.startsWith(lead+'/'))){
      ev.stopImmediatePropagation();return;
    }
    // A power lead shares its card's action. A different harness, the next
    // accelerator or a separate rear blank must not advance this card.
    if(/^(gpu|sink)-/.test(d.selected)&&hit?.startsWith('wire-')&&
        harness[+hit.slice(5)-1]?.device!==d.selected||
        /^(nic|raid|ocp)-/.test(d.selected)&&hit?.startsWith('blank-')){
      ev.stopImmediatePropagation();return;
    }
    // A hole can expose the PSU underneath. Parts of the same SP5
    // assembly also project inside a single ring. Only reject a different
    // socket here. Adjacent fasteners are checked separately below.
    if(frame&&/^cpu-[12]\//.test(surface)&&!surface.startsWith(d.selected+'/')){
      ev.stopImmediatePropagation();return;
    }
    // On a zoomed-out six-point heatsink the next screw fits inside
    // the same touch target. Keep empty refit holes tappable.
    if(screw&&/\/bolt/.test(surface)&&surface!==key.replace('/hole','')&&(!slot||slot!==other)){
      ev.stopImmediatePropagation();return;
    }
    if(slot&&other&&slot!==other||d.selected.startsWith('bridge-')&&hit?.startsWith('bridge-')&&hit!==d.selected||
       cap&&(nvCapInfo(surface)&&surface!==key||hit?.startsWith('gpu-')&&hit!==cap.id)){
      ev.stopImmediatePropagation();return;
    }
    if(d.selected.startsWith('dimm-')&&key?.endsWith('/slot')&&surface&&hit==='main-1'&&
       !fittingSurface(d.selected,key,hit,p.surfaceKey(),p.hitPoint(),l.parts,d.flags,p.hitRay())){
      ev.stopImmediatePropagation();return;
    }
    // Adjacent DIMM levers are all owned by the same motherboard mesh.
    if(d.selected.startsWith('dimm-') && /^dimm-\d+\/(front|rear)$/.test(p.surfaceKey()) && p.surfaceKey()!==key){
      ev.stopImmediatePropagation();return;
    }
    const tab=d.selected.startsWith('fan-')&&key?.endsWith('/release');
    if(foreignPart(hit)||tab&&p.surfaceKey()!==key&&p.surfaceKey()!==key+'2')ev.stopImmediatePropagation();
  },true);
  function foreignPart(hit){
    const id=d.selected;
    return !!hit&&hit!==id&&((id?.startsWith('drive-')&&hit.startsWith('drive-'))||
      (id?.startsWith('gpu-')&&hit.startsWith('gpu-'))||
      (id?.startsWith('sink-')&&hit.startsWith('sink-'))||
      (id?.startsWith('psu-')&&hit.startsWith('psu-'))||
      (id?.startsWith('fan-')&&hit.startsWith('fan-'))||
      (id?.startsWith('dimm-')&&hit.startsWith('dimm-')));
  }
  // A canvas tap is handled at pointerup. A compatibility click sent after
  // the panel reflows could activate a newly exposed callout at the same pixel.
  e.addEventListener('touchend',ev=>{if(ev.cancelable)ev.preventDefault()},{passive:false});
  let Nt = null,
    $t = null;
  return (
    e.addEventListener("pointerdown", (ut) => {
      (V.add(ut.pointerId),
        (Nt = !d?.batchMotion && ut.button === 0 && V.size === 1 ? Ot(ut) : null),
        G());
    }),
    e.addEventListener(
      "pointermove",
      (ut) => {
        const H = Ot(ut);
        V.size
          ? Nt && Nt.distanceTo(H) < 4
            ? ut.stopImmediatePropagation()
            : (Nt = $t = null)
          : !d?.batchMotion && ut.pointerType !== "touch" && ((z = H), k());
      },
      !0,
    ),
    e.addEventListener("pointerup", (ut) => {
      if (
        (V.delete(ut.pointerId),
        (e.style.cursor = V.size ? "grabbing" : "grab"),
        !Nt || !f)
      )
        return;
      const H = Ot(ut),
        j = Nt.distanceTo(H);
      if (((Nt = null), j >= 4)) return;
      // A small badge may extend past its underlying cable or socket.
      // Resolve taps only after orbit/pan has rejected a drag.
      const pin=t.pin(H.x,H.y),pt=p.pick(H.x,H.y,_,m);
      // Keep a local-space pick, not the old screen pixel. The selected
      // object can rise off the mat, travel with its parent or be orbited.
      workContact={id:pt,key:p.surfaceKey(),...p.contact()};
      // A badge above its own parked cable must preserve the plug below.
      // The marker can move away as the selected part rises on the mat.
      if(labelHit(pin,pt)&&!d.busy&&d.step===null&&!d.railLab&&!d.fastRails){
        const owner=deskOwner(d,pin);$t=null;t.hitPiece(owner,!onMat(d,owner),pin);return;
      }
      const Et = ut.timeStamp;
      // Use the first visible surface. A plug belongs to its cable in the
      // model, but operating it must keep the device selected for this step.
      const op=currentOp(d),key=op?.key;
      if(op?.rails&&!d.solo&&!d.busy&&!d.blocked&&!d.exploded&&openRailSeat(d,op,p)){
        $t=null;t.perform(ut);return;
      }
      const end=emptyHarnessEnd(pt);
      if(end){
        $t=null;chooseHarnessEnd(end,op,ut);return;
      }
      // An empty threaded seat has no triangles. Intersect its mounting
      // plane before dispatching a click to a lead or mat visible behind
      // the bore. Each seat also checks the first actual surface depth.
      const seat=openFastSeat(d,op,p,pt,l.parts);
      if(seat){
        $t=null;
        if(seat===fastPhysical(key))t.perform(ut);
        else fastSelect(seat);
        return;
      }
      if(d.rack&&d.step===null&&!d.busy&&!d.exploded&&!d.solo&&p.surfaceKey().startsWith('patch/')){
       const jack=p.surfaceKey().slice(6);
       const link=rackLinkById(jack.split('/')[0]);
       // The board and the rack share a physical plug. Match its actual
       // operation (including the unnumbered OSFP loop) before switching
       // panels, or the switch would release a latch still held down.
       const end=cableBySurface.get(key);
       if(!d.patch&&!d.blocked&&link?.owner===d.selected&&jack.endsWith('/near')&&end?.link){
         const surface=p.panelKey();
         if(link!==end.link)pickRackLead(jack);
         else if(surface===key||key===end.insert.key&&surface===end.flag)t.perform(ut);
         $t=null;return;
       }
       if(d.patch===jack&&!d.blocked&&p.hitPoint().distanceTo(targets.get('patch/'+jack).g.localToWorld(targets.get('patch/'+jack).point.clone()))<29)t.perform(ut);
       else pickRackLead(jack);
       $t=null;return;
      }
      // When the mat is visible, picking a loose piece must not activate
      // the next chassis-side socket, fastener or switch under the cursor.
      // In a rack, choosing the empty RJ45, LC or OSFP receptacle is
      // equivalent to choosing that cable's near plug, never its far end.
      const near=d.rack&&openOutlet(d,p);
      const jack=near?near.end.link.id+'/near':rackSocket(d,p);
      if(jack){
       $t=null;
       if(!d.blocked&&(d.patch===jack||near&&near.host===d.selected&&key===near.end.insert.key))t.perform(ut);
       else pickRackLead(jack);
       return;
      }
      // Optical modules remain serviceable with the chassis latched in
      // the rack. Its patch selection must yield to a hit on the bail.
      if(!d.busy&&d.step===null&&!d.exploded&&!d.solo&&!d.fastRails&&!d.railLab){
       const surface=p.surfaceKey(),module=sfpUnit(surface);
       // An empty metal cage is part of the carrier mesh. Pick the
       // actual P1/P2 opening before a mat click can collect the card.
       if(pt==='ocp-1'){
        const cage=sfpUnits.find(u=>d.flags[u.optic]&&sfpSurface(u.insert.key,surface,true,p.hitPoint()));
        if(cage){
         $t=null;
         if(key===cage.insert.key&&!d.blocked)t.perform(ut);
         else cablePick(cage.optic,true);
         return;
        }
       }
       if(module){
        const carrier=joints.get(module.optic).g;
        const mouth=openOutlet(d,p);
        if(mouth?.flag===module.plug){
          $t=null;
          if(key===mouth.end.insert.key&&!d.blocked)t.perform(ut);
          else cablePick(mouth.flag,true);
          return;
        }
        if(carrier.userData.parked){
          if(d.selected===module.id&&!d.cableEnd&&!d.blocked&&key===module.bail&&surface===key){
            $t=null;t.perform(ut);return;
          }
          const point=p.hitPoint();
          $t=null;t.hitOptic(surface);
          if(benchOptic(d)===module)matContact={id:module.id,point,module};
          return;
        }
        // The receptacle was tested above. The rest of the shell
        // selects this port even when the cable stroke happens to be
        // next. Only the actual bail is a lever, not the module body.
        $t=null;
        if(key===module.bail&&surface===key&&d.cableEnd&&!d.blocked)t.perform(ut);
        else if(d.cableEnd!==surface)cablePick(surface,true);
        return;
       }
      }
      // Socket handles keep their own identity on a loose motherboard.
      // A tap on a rail or latch must not confirm a previous board pick.
      const socket=!d.busy&&socketOwner(pt);
      if(!d.busy&&d.step===null&&!d.exploded&&(!d.rack||rackWorkbench(d))&&!d.solo&&!d.fastRails){
       const item=deskOwner(d,pt),contact=p.surfaceKey();
       const plate=sparePlate(contact);
       if(plate){
        $t=null;
        if(plateSelection(d)===plate||!browsingMat(d)&&d.selected===plate.id&&
           (key===plate.plate||key===plate.insert)){
         if(d.blocked)we.notify(d.blocked);
         else if(!partActions(d).multiple)t.perform(ut);
        }else selectPlate(plate);
        return;
       }
       const cap=nvCapInfo(contact);
       if(cap){
        $t=null;
        if(!onMat(d,cap.id))return we.notify('请先将 H100 '+cap.gpu+' 放到工作台，再取放保护盖。',true);
        if(!browsingMat(d)&&key===contact&&!d.blocked)t.perform(ut);
        else{
         const point=p.hitPoint();
         t.hitPiece(cap.id,false,contact);
         if(chosenCap(d)?.key===contact)matContact={id:cap.id,point,member:contact};
        }
        return;
       }
       if(captiveFanIds.includes(pt)&&onMat(d,item)){
        // A cooler's fixed tail is a cable, including the insulation
        // immediately behind its plug. It cannot lift the heat sink.
        $t=null;cablePick(item+'/plug',true);return;
       }
       if(/^riser-1\/(com|vga)Socket$/.test(contact)){
        const port=contact.slice(0,-6);
        if(d.removed.has('riser-1')){
          $t=null;we.notify('请先将后置 I/O 转接板压入 JSLOT1，再连接短线。',true);return;
        }
        if(d.flags[port]){
          $t=null;
          if(key===port&&!d.blocked)t.perform(ut);
          else cablePick(port,true);
          return;
        }
       }
       const bracket=contact==='riser-1/bracket'&&d.flags[contact]&&onMat(d,'riser-1');
       if(bracket&&!browsingMat(d)&&key===contact&&!d.blocked){
        $t=null;t.perform(ut);return;
       }
       // A detached disk keeps its own hit target even after the empty
       // carrier has gone back into the bay.
       if(looseSSD(d,pt)&&p.isDisk()&&(!onMat(d,pt)||!d.benchPass||d.benchPass!==pt||
          ![pt+'/connector',pt+'/inspect'].includes(key))){
        const point=p.hitPoint(),member=pt+'/ssd';
        $t=null;t.hitPiece(pt,false,member);
        if(browsingMat(d)&&d.selected===pt)matContact={id:pt,point,member};
        return;
       }
       // A parked part can be mid-procedure when the user leaves a lesson.
       // Its actual service point must do the same thing as its ring before
       // a second tap on the mat can request a complete installation.
       const serviceStep=item&&item===d.selected&&!browsingMat(d)&&(nvCapInfo(key)||
         matSlotCard(d,item)&&/\/(edge|fingers|seat)$/.test(key)||
         benchStroke(d)&&(key==='daughter-1/seat'||item.startsWith('psu-')&&key===item+'/rail')||
         d.benchPass===item&&key&&(!item.startsWith('wire-')||key===p.surfaceKey()));
       const surface=p.surfaceKey(),bolt=fastPhysical(surface),end=cableBySurface.get(surface);
       // A thin lead rises clear of the pointer on selection. Accept its
       // exact original footprint only on the bare mat, in the same view.
       if(matContact&&!pt&&!surface&&d.selected===matContact.id&&browsingMat(d)){
        const q=matContact.point.clone().project(o);
        if(Math.abs(q.z)<1&&Math.hypot(H.x-(1+q.x)*_*.5,H.y-(1-q.y)*m*.5)<3){
         $t=null;
         if(matContact.module)t.hitOptic(matContact.module.optic);
         else t.hitPiece(matContact.id,false,matContact.member);
         return;
        }
       }
       // A mounted screw or captive plug on a parked assembly still has
       // its own operation. A detached cable is picked up by either end.
       const parkedSocket=item&&harnessSockets.get(surface)?.owner===l.parts.get(pt);
       const attachedEnd=end&&item!==end.id&&!parkedSocket&&!jumperIds.includes(item);
       if(item&&!socket&&!serviceStep&&!bolt&&!attachedEnd&&onMat(d,item)&&(l.parts.get(item)?.userData.parked||
           item.startsWith('blank-')||item!==pt)){
        const point=p.hitPoint();
        // A loose Y harness has three plugs but one storage pocket.
        // A click on a different end changes the grip, never the wiring.
        const plug=end?.id===item&&item.startsWith('wire-');
        const member=plug?'plug/'+end.flag:bracket?contact:looseSSD(d,pt)?pt+(p.isDisk()?'/ssd':'/carrier'):pt;
        $t=null;t.hitPiece(item,false,member);
        if(browsingMat(d)&&d.selected===item)matContact={id:item,point,member};
        return;
       }
      }
      if(!d.busy&&inletSocket(pt)){
        $t=null;
        const end=d.flags[inletRouteKey]?inletRouteKey:inletKey;
        if(d.selected===inletId&&!d.blocked&&key===end&&end===inletKey)t.perform(ut);
        else cablePick(end);
        return;
      }
      const physical=fastPhysical(p.surfaceKey());
      if(physical&&(physical!==fastPhysical(key)||d.step!==null&&!d.labels||browsingMat(d)||d.table&&d.fastKey!==physical)&&fastSelect(physical,p.binScrew())){$t=null;return}
      if(socket&&(socket!==d.selected||browsingMat(d))){
        $t=null;chooseSocket(socket,op,ut);return;
      }
      const mouth=!d.rack&&openOutlet(d,p);
      if(mouth){
       $t=null;
       if(!d.blocked&&d.selected===mouth.host&&key===mouth.end.insert.key)t.perform(ut);
       else cablePick(mouth.flag,true);
       return;
      }
      if(cableHit(d,p.surfaceKey(),pt)){$t=null;return}
      if(d.step===null&&!d.solo&&!d.rack&&!d.exploded&&!d.busy&&(!p.surfaceKey()||/\/(carry|grip)$/.test(p.surfaceKey()))){
       if(fanLoomIds.includes(pt)&&!d.removed.has(pt)&&!onMat(d,fanFrameId)){
        // The four cores overlap the narrow white plug from above.
        // Hitting the insulation at its exit should open that same end.
        const head=targets.get(pt+'/a');
        if(p.hitPoint().distanceTo(head.g.localToWorld(head.point.clone()))<18){
          $t=null;
          if(d.selected===pt&&!d.blocked&&key===pt+'/a')t.perform(ut);
          else cablePick(pt+'/lift');
          return;
        }
       }
       if(pt===inletId&&d.flags[inletKey]){
        $t=null;
        if(key===inletRouteKey)t.perform(ut);
        else cablePick(inletRouteKey);
        return;
       }
       if(pt===d.selected&&op?.park&&p.surfaceKey()===pt+'/carry'){$t=null;t.perform(ut);return}
       if(pt===d.selected&&d.cableEnd&&pt?.startsWith('wire-')&&!d.removed.has(pt)){
        $t=null;cablePick('');return;
       }
      }
      // The label toggle controls the overlay only. A real click on the
      // visible hardware must pass the same geometric checks either way.
      if(key&&!browsingMat(d)&&!d.solo&&!d.busy&&!d.blocked&&!d.exploded){
       if(op.patch){
        // Patch surfaces have already been handled above. Allow another
        // component, or the background, to end the connector selection.
        $t=null;t.select(surfaceOwner(pt));return;
       }
       if(op.rails){
        const q=targets.get(key);
        if(q&&q.g.localToWorld(q.point.clone()).distanceTo(p.hitPoint())<(op.radius||10))t.perform(ut);
        $t=null;return;
       }
       if(d.step!==null&&foreignPart(pt)){$t=null;return}
       const actionKey=p.surfaceKey();
       if(d.selected?.startsWith('dimm-')&&/^dimm-\d+\/(front|rear)$/.test(actionKey)&&actionKey!==key){$t=null;return}
       if(key.startsWith('wire-')&&actionKey.startsWith('wire-')){
        if(actionKey===d.selected+'/keeper'){$t=null;return}
        // A loose J17/J18 head can be guided by its housing or the
        // attached sleeve. Apply the same test used by the visible target.
        if(key===actionKey||op.park&&fittingSurface(op.part,key,pt,actionKey,p.hitPoint(),l.parts,d.flags,p.hitRay())){
          $t=null;t.perform(ut);return;
        }
        if(isDataLoom(d.selected)&&pt===d.selected){$t=null;return}
        if(d.step!==null){$t=null;return}
       }
       // The S6 tag, cable collar and release loop are not handles for the plug.
       if((key==='nic-1/plug'||key==='nic-1/port')&&(actionKey==='nic-1/tab'||
          actionKey==='nic-1/plug'&&targets.get(actionKey).g.worldToLocal(p.hitPoint().clone()).z < -32.53)){
        $t=null;return;
       }
       // A body first selects the part. A repeated hit on that body does
       // not confirm an inspection or move the assembly under the pointer.
       // The frame guide is a narrow cut-out in the body itself. Its
       // own fittingSurface test below verifies the pin, face and height.
       const trayBody=pt?.startsWith('drive-')&&(key===pt+'/bench'||key===pt+'/face')&&
        (actionKey===pt+'/ssd'||actionKey===pt+'/face');
       if(d.step===null&&pt===d.selected&&key!==fanGuide&&
          (!actionKey||trayBody||key===pt+'/number'||key===pt+'/inspect')&&partActions(d).multiple){
        $t=null;return;
       }
       if(fittingSurface(d.selected,key,pt,actionKey,p.hitPoint(),l.parts,d.flags,p.hitRay())){
        $t=null;t.perform(ut);return;
       }
       if(key==='daughter-1/lock'&&pt==='daughter-1'){$t=null;return}
       if(d.selected?.startsWith('dimm-')&&pt==='main-1'&&/\/(slot|key)$/.test(key)){$t=null;return}
       if(actionKey===key&&/\/(?:tab[12]?|clip|plug[12]?|bolt-?\d*|front|rear|retainer-?1|release2?|handle)$/.test(key)){
        $t=null;t.perform(ut);return;
       }
       // The plug housing is the contact target for the four AC withdrawal steps.
       if(key===actionKey&&/^ac\/[1-4]$/.test(key)&&targets.get(key).g.worldToLocal(p.hitPoint()).z>-31.6){
        $t=null;t.perform(ut);return;
       }
       const mark=targets.get(key);
       const attached=pt?.startsWith('wire-')&&(harness[+pt.slice(5)-1]?.device===d.selected||pt===d.selected&&key===harness[+pt.slice(5)-1]?.device+'/plug');
       if(mark&&(key.startsWith('ac/label')||attached||pt===d.selected&&key.startsWith('wire-'))){
        const q=mark.g.worldToLocal(p.hitPoint());
        let valid=false;
        if(key.startsWith('ac/label'))valid=Math.abs(q.z+57.5)<6.57&&Math.hypot(q.x,q.y)<5;
        else if(attached&&key.endsWith('/plug')&&key.startsWith('sink-'))valid=Math.abs(q.x)<3.23&&Math.abs(q.y)<4.11&&Math.abs(q.z)<5.26;
        else if(attached&&key.startsWith('gpu-')){
         if(key.endsWith('/clip'))valid=q.x>-1.4&&q.x<1.4&&Math.abs(q.y)<2.71&&q.z>-.4&&q.z<5.98;
         if(key.endsWith('/plug'))valid=q.x>-7.97&&q.x<5.12&&Math.abs(q.y)<10&&q.z>-11.17&&q.z<10.68;
        }else if(pt===d.selected&&key.startsWith('wire-')){
         const wire=harness[Number(d.selected.slice(5))-1];
         if(!wire.poseY&&!wire.poseSlim&&!wire.posePanel&&!wire.poseBP&&!wire.trayPose&&wire.type!=='signal'&&wire.type!=='aiom')valid=q.distanceToSquared(mark.point)<6.5**2;
        }
        if(valid){$t=null;t.perform(ut);return}
        if(attached&&/\/(plug|clip)$/.test(key)){$t=null;return}
       }
      }
      // A miss on the very part already being serviced must not switch
      // a single stroke into the two-click whole-piece action on the mat.
      if(pt&&pt===d.selected&&d.step===null&&!browsingMat(d)&&!d.solo&&!d.exploded&&
         l.parts.get(pt)?.userData.parked&&benchStroke(d)){
       $t=null;
       if(d.blocked)we.notify(d.blocked);
       return;
      }
      // A missed rail tab belongs to the socket. Keep the current CPU step active.
      if(d.step!==null&&key?.endsWith('/rail')&&d.selected?.startsWith('cpu-')&&pt==='main-1'){$t=null;return}
      if(op&&d.step!==null&&!d.blocked&&pt?.startsWith('wire-')&&key?.startsWith('wire-')){
       const idx=Number(d.selected.slice(5))-1;
       if(idx>=0&&idx<20&&harness[idx^1].id===pt){$t=null;return}
      }
      // A part poised over its slot is no longer resting on the worktop.
      // A hit on the shell may advance a free alignment step, but never
      // send it back to the mat or bypass a screw, latch or cable end.
      if(d.step===null&&!d.solo&&!d.rack&&!d.exploded&&!d.busy&&pt&&pt===d.selected&&
         onMat(d,pt)&&!browsingMat(d)&&!l.parts.get(pt)?.userData.parked){
       $t=null;
       if(d.blocked)we.notify(d.blocked);
       else if(op&&!op.remove&&/\/(seat|bay|key|edge|handle|home|grip)$/.test(key))t.perform(ut);
       return;
      }
      const selected=p.surfaceKey()===batteryKey+'clip'?batteryId:surfaceOwner(pt);
      // A lead still clipped to the parked carrier is not a loose mat
      // item. Aim below the carrier at the retainer on the first hit.
      if(d.step===null&&!d.rack&&!d.solo&&!d.exploded&&fanLoomIds.includes(selected)&&
         fanOnFrame(d,selected)&&onMat(d,fanLoomFan(selected))&&d.selected!==selected){
        $t=null;t.select(selected,true);return;
      }
      if(deskCords.has(selected)){$t=null;cablePick(deskCords.get(selected).flag,true);return}
      $t && $t.id === selected && Et - $t.at < 380 && H.distanceTo($t.pos) < 7
        ? (($t = null), t.select(selected, !0))
        : (($t = selected && { at: Et, pos: H, id: selected }), t.select(selected));
    }),
    e.addEventListener("pointercancel", (ut) => {
      (V.delete(ut.pointerId), (Nt = $t = null), G());
    }),
    e.addEventListener("pointerleave", G),
    {
      render(ut,reset) {
        const H = d,wasPanning=!!P;
        if(dockAction&&(reset||d.rack!==ut.rack||d.selected!==ut.selected||d.step!==ut.step||
            d.benchMember!==ut.benchMember||d.cableEnd!==ut.cableEnd||d.fastKey!==ut.fastKey||
            d.flags!==ut.flags||d.view!==ut.view||d.table!==ut.table||d.solo!==ut.solo||
            d.exploded!==ut.exploded||d.benchChoice!==ut.benchChoice||d.childMode!==ut.childMode||ut.busy))dockAction=null;
        d=ut;
        if(reset||d.busy||!d.selected||d.step!==null||d.exploded||d.solo)workContact=null;
        // The part ID alone cannot distinguish two ports on one card or
        // successive screws in the same bracket. A menu/keyboard change
        // invalidates the old surface hit, but an orbit does not.
        if(workContact){
         const selection=[d.selected,d.fastKey,d.cableEnd,d.benchMember,d.patch,currentOp(d)?.key].join('|');
         if(workContact.selection&&workContact.selection!==selection)workContact=null;
         else workContact.selection=selection;
        }
        if(reset||!browsingMat(d)||d.selected!==matContact?.id||matContact.module&&matContact.module!==benchOptic(d))matContact=null;
        if(reset||d.busy||H?.rack!==d.rack||H?.step!==d.step||H?.exploded!==d.exploded)stopWalk();
        nextPan=H&&!reset&&!d.solo&&!d.blocked&&changingEnds(currentOp(H),currentOp(d));
        if(!H?.selected&&d.selected&&d.step===null&&(!d.rack||rackWorkbench(d))&&!d.exploded&&!d.fastRails)
          workView={pose:W(),width:_,height:m,state:{view:H?.view??'iso',table:!!H?.table,nearWork:!!H?.nearWork,autoOverhead:!!H?.autoOverhead}};
        else if(d.rack&&!rackWorkbench(d)||d.step!==null||d.exploded||reset&&!H?.selected&&!d.selected)workView=null;
        if(!reset&&H?.rack!==d.rack&&workView?.state.table){
          // The same mat has a different origin beside the rack. Refit
          // presets at the destination, translate an operator's free view.
          const shift=Number(rackWorkbench(d))-Number(rackWorkbench(H));
          if(workView.state.view==='free'){
            workView.pose.center.x+=serviceDeskX*shift;
            workView.pose.center.z+=serviceDeskZ*shift;
          }else workView.refit=true;
        }
        if(browsingMat(d)&&(!browsingMat(H)||H.selected!==d.selected))P=w=null;
        // Leaving a demonstration changes which fastener the detail view
        // would centre. Keep the actual lens until the next manual stroke.
        if(H?.step!=null&&d.step===null&&d.benchPass&&d.benchPass===H.selected&&
           !(P&&!P.zoom&&w?.focus===d.selected&&d.rack===H.rack))P=w=null;
        const j =
            !H ||
            H.rack !== d.rack || H.railStage!==d.railStage||H.table!==d.table||
            H.extended !== d.extended ||
            H.exploded !== d.exploded,
          pt = H?.removed !== d.removed;
        // Don't re-lay out the mat for labels, view or a category change.
        // Measuring a parked part uses its origin. Always refit the picking
        // matrices on the same frame when a physical pose does change.
        if(reset||j||pt||H.fastKey!==d.fastKey||H.cableEnd!==d.cableEnd||H.patch!==d.patch||H.flags!==d.flags||H.solo!==d.solo||
           H.selected!==d.selected||H.benchChoice!==d.benchChoice||H.benchMember!==d.benchMember||H.step!==d.step||H.cursor!==d.cursor||
           H.busy!==d.busy||H.transition!==d.transition||H.blocked!==d.blocked||
           H.railLab!==d.railLab||H.lesson!==d.lesson||H.phase!==d.phase){
          // A rack/bench toggle inside a lesson swaps presentation space.
          // Carry the lens with the actual socket, including parked items.
          // Rail training uses its own continuous travel and stops.
          const transfer=reset&&H?.step!=null&&!H.railLab&&H.rack!==d.rack&&
             H.lesson===d.lesson;
          const nextMark=transfer&&targets.get(currentOp(H)?.key);
          // Halfway through a pan the incoming part may still be metres
          // outside the picture. Move with the chassis until the close-up
          // has reached that part, or the old view can start below the desk.
          // Exiting a lesson can invalidate P when the next operation
          // belongs on the desk. Check the lens *before* that cancellation.
          const following=nextMark&&!H.busy&&(!wasPanning||visibleAction(H,o,_,m,p));
          // At the end of a carry, a tray or card may be on the side
          // cart while the next instruction points back into the chassis.
          // Track the surface in view as the same item moves to the bench.
          let anchor=transfer&&(following?nextMark:{g:l.chassis,point:new I()});
          if(transfer&&!following&&wasPanning){
            // The lens may already have drifted over the edge. Keep
            // the closest visible item in the middle third of the shot.
            for(const [dx,dy] of [[0,0],[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]]){
              const shown=l.parts.get(p.pick(_/2+dx*_*.13,m/2+dy*m*.13,_,m));
              if(shown?.userData.parked){
                anchor={g:shown,point:shown.worldToLocal(p.hitPoint())};
                break;
              }
            }
          }
          const mark=anchor&&anchor.g.localToWorld(anchor.point.clone());
          const carry=!reset&&!c.matches&&H?.rack&&d.rack&&H.step!=null&&d.step===H.step+1&&
            !d.railLab&&d.selected&&handoff.keep();
          // Settle the completed bank before taking the visibility diff.
          // The last rendered frame can leave its followers just shy of
          // t=1, although the demonstration joint is already at its stop.
          l.update(d,reset||!!(carry&&H.batchMotion));G();S=A=true;
          handoff.begin(carry||null);
          if(mark){
            const pose=W();
            pose.center.add(anchor.g.localToWorld(anchor.point.clone()).sub(mark));
            Z(pose);
          }
        }
        const Et = w && typeof w != "string" && "focus" in w ? w.focus : null;
        if(d.batchMotion){
          // View changes during a batch are camera-only. Preserve a freely
          // positioned camera, including its pan and zoom, across the solve.
          if(H?.batchMotion!==d.batchMotion){
            Nt=$t=null;
            revealDesk=!d.batchMotion.single&&!d.batchMotion.install&&d.batchKind==="all"&&d.view==="iso";
            // A detail panel uses a free camera, even before the user
            // moves it. Start every automatic run with the active mechanism.
            if(d.batchMotion.finish?.cap)P=w=null;
            else st(serviceView('iso',true));
          }
        }
        else if(H?.batchMotion&&!d.busy&&H.removed===d.removed){
          // Completing a batch swaps the final mechanical pose only. Offer
          // one wider end view for an uninterrupted default teardown.
          if(revealDesk||w?.follow)st(d.view);
          revealDesk=false;
        }
        else if(d.transition){
          if(H?.exploded!==d.exploded&&d.exploded)st(d.view);
        }
        else if(d.busy&&!c.matches&&(nextPan||P?.route&&P.route===d.selected)){
          if(nextPan)st({focus:nextPan});
          if(P){P.route=nextPan||P.route;P.duration=cablePanMs;P.hold=true}
        }
        else if(d.busy&&d.step===null&&d.playing?.part.startsWith('wire-')&&P&&!P.zoom&&w?.focus===d.selected){
          // A fast second click must not start inserting while the camera
          // is still travelling from the inspection view to this socket.
          P.hold=true;
        }
        else if(d.busy&&d.step!==null&&d.playing?.part.startsWith('wire-')&&
          (d.playing.move||H?.playing?.move||H?.playing&&H.playing.part!==d.playing.part)){
          // Come out of the close-up before picking up the next cable.
          // Hold its first stroke until the new shot has settled.
          st({focus:d.playing.part});
          if(P)P.hold=true;
        }
        else if(d.busy){
          const op=currentOp(d),plate=blankControls.get(op?.key);
          const movingPlate=plate&&op.flags?.[plate.plate]!==undefined;
          const screw=l.drivers.shot();
          const repeat=l.drivers.repeating()&&d.step!==null&&d.playing;
          if(d.step===null&&op?.key?.endsWith('/tim')){
            // Finish the pan from the cooler pocket before the contact
            // layer starts to change on the processor.
            st({focus:op.part});
            if(P)P.hold=true;
          }else if(screw||repeat){
            const shot=screw??{focus:d.playing.part};
            const dest=Qg(shot,o,_,m,shot.bounds??p.bodies,g,p.partBounds,toolbarClearance);
            st(null,dest);
            if(P){
              // Move across the workpiece with both tools stowed. Only
              // start the new approach once the camera has settled.
              const span=P.from.center.distanceTo(dest.center);
              P.hold=P.driver=true;
              P.duration=fi.clamp(320+span*1.36,335,980);
            }
          }else if(!movingPlate&&d.step!==null&&d.playing&&d.playing!==H?.playing){
            // In a combined step the new latch can be at the other
            // end of a DIMM. Move first, then start the second joint.
            const dest=Qg({focus:d.playing.part},o,_,m,p.bodies,g,p.partBounds,toolbarClearance);
            const start=W();
            if(glideSpan(start,dest)>.06||Math.cos(start.yaw-dest.yaw)<.998||Math.abs(start.tilt-dest.tilt)>.05){
             st(null,dest);
             if(P)P.hold=true;
            }
          }else if(P&&!P.zoom&&w?.focus===d.selected&&d.step!==null)P.hold=true;
          if(!P?.hold)P=w=null;
          if(op?.part===inletId)w={service:true,inlet:true};
          if(movingPlate){
           const start=W(),dest=followBlanks(start,[plate],true);
           if(!c.matches&&(glideSpan(start,dest)>.06||Math.cos(start.yaw-dest.yaw)<.998||Math.abs(start.tilt-dest.tilt)>.05)){
            st(null,dest);
            if(P){P.hold=true;P.retain=true}
           }
           w={service:true,plate,from:start};
          }
        }
        else if (j || (pt && (!w || (Et && Et !== d.selected)))) {
          const { yaw: Tt, tilt: Wt } = W();
          d.view !== "free"
            ? st(d.view)
            : st(Et ? "iso" : { yaw: Tt, tilt: Wt });
        }
        ((!H || H.selected !== d.selected) && (T = A = !0),
          (d.selected || !H || H.labels !== d.labels || H.cableEnd !== d.cableEnd || H.benchMember !== d.benchMember ||
            H.patch !== d.patch || H.fastKey !== d.fastKey || H.blocked !== d.blocked || H.busy !== d.busy) && (A = !0),
          k());
      },
      view(ut) {
        stopWalk();
        revealDesk=false;
        st(d?.batchMotion?serviceView(ut):ut);
      },
      // A selected tray may still be crossing from the rack to the
      // bench. Finish moving the mat and its lens before turning it.
      // A new selection or reset cancels the pending stroke in render().
      afterDock(action,event){
        if(contextLost||c.matches||!deskSelection()||!l.docking()&&!P?.dock&&!dockAction)return false;
        // currentTarget is cleared when dispatch ends. Retain only the
        // press data used for keyboard focus and double-click filtering.
        const press=event&&{currentTarget:event.currentTarget,isTrusted:event.isTrusted,
          clientX:event.clientX,clientY:event.clientY,detail:event.detail};
        dockAction=()=>action(press);
        k();return true;
      },
      workState(){return workView?.state},
      saveWorkView(){return workView},
      restoreWorkView(saved){workView=saved??null},
      resumeWork(){
        stopWalk();
        if(workView){
          gt();
          const {pose,state,width,height}=workView,resize=workView.refit||width!==_||height!==m;
          if(state.view!=='free')st(state.view,resize?undefined:pose);
          else{
            if(resize&&width&&height)pose.distance*=Math.min(1,width/height)/Math.min(1,o.aspect);
            st(null,pose);
          }
        }else st(d.table?'top':'iso');
        workView=null;
      },
      // Account for a changed detail pane before the first ring is projected.
      focus(ut) {
        stopWalk();gt();st({focus:ut});
        if(P&&l.docking()&&deskSelection())P.dock=true;
        if(P&&nextPan===ut){P.route=ut;P.duration=d.patch?1700:cablePanMs}
      },
      zoom(ut) {
        stopWalk();
        revealDesk=false;
        const H = W(),
          j = P?.zoom?.distance ?? H.distance;
        ((H.distance = fi.clamp(j * 0.81 ** ut, a.minDistance, a.maxDistance)),
          st(null, H),
          d.view !== "free" && t.orbit());
      },
    }
  );
}
