// Close shots use the actual socket, screw or guide in a solved pose. Capture
// these once, before the joint and its target start travelling to the mat.
// Keys use the mechanism's removal clock, so the reverse path also follows
// the part into its seat. A repeat pass uses the wider view of the whole bank.
// The service frame is relative to the chassis, even when a batch was
// solved from the fully seated pose. Include the other S6 socket as a guide.
function undersideCamera(id,box){
 const h=harness[+id.slice(5)-1],mate=harness[(+id.slice(5)-1)^1];
 const [x,y,z]=h.points.at(-1);
 const center=new I(x,y+aomServiceRise(1)-6,z+(mate.below?mate.points.at(-1)[2]-z:0)*.31);
 targets.get(daughterKey+'prelift').g.parent.localToWorld(center);
 box.setFromCenterAndSize(center,new I(52,54,58));
 // Look at S8 from aft of S6 so the 09 braid clears the 20 pull tab.
 return {yaw:on(mate.below?-64:-119),tilt:on(-24)};
}
// Use the same mechanical windows in both directions. Add viewing time
// only between two active plugs, after the first one has stopped moving.
const cablePanMs=1150;
function cableTiming(step){
 const {spans,from,to,begin,finish}=step;
 const changes=step.frames?.filter(f=>f.route);
 if(!changes?.length)return;
 // A hand-serviced loom may have only one live socket left. Never pan
 // to a connector that the operator has already finished, including
 // the middle plug of a three-headed SAS lead.
 const portAt=t=>changes.findLastIndex(f=>f.time<=t);
 const ports=new Set(spans.filter(s=>s.key).map(s=>portAt(s.at)));
 const lift=spans.find(s=>!s.key);
 const frames=step.frames.filter(f=>ports.has(portAt(f.time))||lift&&f.time>=lift.at);
 // A pass may begin at the second head. Its approach belongs to the
 // preceding pass, so there is no in-pass pan before the first frame.
 if(frames[0]?.route)delete frames[0].route;
 step.frames=frames.length?frames:null;
 const unit=(finish-begin)/(to-from);
 const clock=[[from,begin]];
 for(let i=1;i<frames.length;i++){
  if(!frames[i].route)continue;
  const a=frames[i-1].time,b=frames[i].time;
  if(a<=from||b>=to)continue;
  const start=begin+(a-from)*unit+step.finish-finish;
  clock.push([a,start],[b,start+cablePanMs]);
  const extra=cablePanMs-(b-a)*unit;
  step.end+=extra;step.finish+=extra;
 }
 if(clock.length>1){clock.push([to,step.finish]);step.clock=clock}
}
// A short release and a metre of travel need different timing. Stretch
// only the transfer interval, preserving pauses between sockets, thread
// pitch and the order of all joint events on the surrounding clock.
function transferTiming(step){
 // Keep existing knots when a pivot, carry and change of view overlap.
 function stretch(at,until,minimum){
  if(at<step.from||until>step.to||until<=at)return;
  const clock=step.clock??[[step.from,step.begin],[step.to,step.finish]];
  const start=sampleClock(clock,at,0),finish=sampleClock(clock,until,0);
  const add=minimum-(finish-start);
  if(add<=0)return;
  if(!step.clock&&at===step.from&&until===step.to){
   step.end+=add;step.finish+=add;return;
  }
  const out=clock.filter(([t])=>t<at);
  out.push([at,start]);
  for(const [t,ms] of clock)if(t>at&&t<until)out.push([t,ms+add*(ms-start)/(finish-start)]);
  out.push([until,finish+add]);
  for(const [t,ms] of clock)if(t>until)out.push([t,ms+add]);
  step.clock=out;step.end+=add;step.finish+=add;
 }
 const lift=step.spans.find(s=>!s.key);
 if(step.stage==='disk'&&step.spans.some(s=>s.key==='ssd')){
  stretch(.805,diskClear,480);
  stretch(diskClear,1,step.role==='rest'?825:990);
 }
 if(lift)stretch(lift.at,lift.until,step.rearExit?1775:step.stage==='panel'?1710:step.role==='rest'?820:1030);
 if(step.paddle)stretch(step.paddle.clear,step.paddle.park,930);
 if(step.stage==='sink'&&step.spans.some(s=>s.key==='tim'))stretch(.9,1,510);
 for(const s of step.spans)if(/^blank[AB]?$/.test(s.key)){
  stretch(s.at,s.until,step.role==='rest'?720:880);
  if(s.key==='blankB'&&s.at>step.from){
   s.panFrom=Math.max(step.from,...step.spans.filter(p=>p.until<=s.at).map(p=>p.until));
   stretch(s.panFrom,s.at,610);
  }
 }
 const frames=step.frames??[];
 for(let i=1;i<frames.length;i++){
  const a=frames[i-1],b=frames[i];
  if(b.route)continue;
  const yaw=Math.acos(fi.clamp(Math.cos(b.yaw-a.yaw),-1,1)),tilt=Math.abs(b.tilt-a.tilt);
  if(Math.max(yaw,tilt)>.36)stretch(a.time,b.time,Math.max(160,yaw*228,tilt*275));
 }
}
// Knots are [mechanical fraction, playback milliseconds].
function sampleClock(clock,value,index){
 for(let i=1;i<clock.length;i++){
  const a=clock[i-1],b=clock[i];
  if(value<=b[index])return fs(a[1-index],b[1-index],(value-a[index])/(b[index]-a[index]));
 }
 return clock.at(-1)[1-index];
}
function serviceFrames(step){
 const {stage,peers,role}=step;
 if(step.bankEnd==='carry')return;
 if(role==='rest'&&!step.bankEnd&&!['fan','fanPlug','loom','aiom','signal','power','bp','gpuCaps','disk','sink','jumper'].includes(stage)&&!patchHosts[stage])return;
 const id=patchHosts[stage]?patchHosts[stage]+'-1':peers[0].id.replace(/^cooling-/,'sink-').replace(/^support-/,'daughter-').replace(/^(?:fanPlug|bpRelease)-/,'wire-').replace(/^fanFramePrep-/,'fanframe-');
 const frames=[];
 function at(time,key,size,yaw,tilt,dx=0,dy=0,dz=0){
  const mark=typeof key==='string'&&targets.get((id==='cover-1'?'lid':id)+'/'+key);
  // Literal dimensions are in the server frame. Anchors and solved
  // tray points are already in world space, even on extended rails.
  const local=Array.isArray(key);
  if(!mark&&!local&&!key?.isVector3)return;
  const center=mark?mark.g.localToWorld(mark.point.clone()):local?new I(...key):key.clone();
  const box=new ln().setFromCenterAndSize(center.add(new I(dx,dy,dz)),new I(...size));
  if(peers.length>1&&mark&&(id.startsWith('wire-')||stage==='disk')){
   for(const peer of peers){
    const other=targets.get(peer.id+'/'+key);
    if(other)box.union(new ln().setFromCenterAndSize(other.g.localToWorld(other.point.clone()),new I(...size)));
   }
  }
  frames.push({time,yaw:on(yaw),tilt:on(tilt),bounds:[box],shot:true,local});
 }
 switch(stage){
  case 'stow':case 'unstow':case 'prepark':at(.5,[0,176,-12],[165,312,475],-70,29);break;
  case 'cover':
   at(.12,'bolt-1',[94,64,95],-70,24);
   at(.26,'track',[475,68,106],-7,53,-167);
   at(.51,'track',[475,68,106],-7,53,-167);
   at(.72,'home',[462,275,649],24,36,0,65,-125);break;
  case 'trim':at(0,'grip',[89,114,108],id==='trim-1'?-29:29,23,0,8,24);break;
  case 'intake':at(0,'grip',[182,138,132],16,24,0,-27,34);break;
  case 'drive':
   at(.09,'bay',[75,104,55],10,12,0,0,13);
   at(.26,'bay',[108,122,242],36,23,0,6,69);break;
  case 'disk':
   if(role==='rest'){
    // The SATA and U.2 banks occupy different rows of the desk.
    at(.55,'face',[124,117,171],10,66,0,12);break;
   }
   if(pinFamily(id)==='u2Disk'){
    // Look along the left rail so both blue latches and the angled lift show.
    at(.56,'face',[110,67,147],-53,59,0,11,4);
    at(.62,'face',[95,49,127],-79,40,-12,6,2);
    at(.78,'face',[95,49,127],-79,40,-12,6,2);
    at(.88,'face',[116,88,143],-96,34,0,24,4);
   }else{
    at(.68,'face',[100,42,128],4,76,0,6,2);
    at(.82,'face',[116,91,146],22,45,0,24,4);
   }
   break;
  case 'fan':
   if(role==='rest'){
    const center=targets.get(fanFrameId+'/grip').g.localToWorld(new I(0,141,148));
    at(0,center,[472,255,205],16,55);break;
   }
   at(.21,'grip',[142,78,120],8,61,0,-15);
   at(.48,'grip',[167,265,155],28,43,0,58);break;
  case 'fanPlug':
   if(role==='rest')at(0,[0,38,103],[446,77,90],6,65);
   else at(0,'a',[44,57,38],151,34,0,16.6,1.7);
   break;
  case 'loom':{
   const tray=targets.get(fanFrameId+'/grip').g.localToWorld(new I(0,57,148));
   if(role==='rest'){
    // Clear the crossbar between rows. Both sets of lock tabs remain
    // exposed from below when the other seven seats move together.
    at(.57,tray,[452,92,155],-15,-85);
   }else{
    const front=harness[Number(id.slice(5))-1].points.at(-1)[2]>148;
    at(.31,'lock/b',[28,22,24],front?-36:-145,-21,0,-1,front?2:-2);
    for(const t of [.33,.57])at(t,'b',[40,42,41],front?-67:-113,-28,1.48,-6);
   }
   at(.61,tray,re.rack?[995,274,366]:[450,163,248],19,53);
   break;
  }
  case 'bpframe':
   at(.105,'bolt1',[105,99,133],-73,20);
   at(.171,'bolt3',[423,85,108],179,78,184,13);
   at(.455,'bolt3',[423,85,108],179,78,184,13);
   at(.61,'grip',[482,251,219],168,49);break;
  case 'fanframe':
   at(0,'grip',[475,260,197],-24,52,0,-12);break;
  case 'brace':case 'fanFramePrep':case 'cage':{
   const brace=stage==='brace',cage=stage==='cage';
   at(.16,brace?'bolt-1-front':'bolt1',brace?[56,40,53]:[105,99,147],-73,20,0,brace?0:14,cage?28:0);
   at(.37,'grip',[475,brace?107:204,brace?127:197],-24,52,0,brace?24:-19,cage?-49:0);break;
  }
  case 'bridge':at(0,'grip',[106,88,75],16,38,0,19,0);break;
  case 'gpuFeed':at(0,'clip',[70,55,68],-64,22,0,1,4);break;
  case 'gpuCaps':{
   // The cart and bench have different layouts. Fit the actual spans
   // of the three bridge positions on every card in this pass.
   const group=role==='rest',box=new ln();
   for(const peer of peers){
    for(const key of gpuCapKeys(Number(peer.id.slice(4)))){
     const mark=targets.get(key);
     box.expandByPoint(mark.g.localToWorld(mark.point.clone()));
    }
   }
   box.expandByVector(group?new I(78,52,78):new I(43,32,31));
   frames.push({time:0,yaw:on(group?-22:-78),tilt:on(group?68:52),bounds:[box],shot:true});
   break;
  }
  case 'gpuBolts':at(.388,'bolt-1',[103,72,94],157,51,10,0,13);break;
  case 'gpu':at(.504,'body',[148,291,311],135,43,0,37,-55);break;
  case 'gpuBlank':case 'nicBlank':case 'raidBlank':case 'blank':
   at(0,stage==='gpuBlank'?'blankBoltA':'blankBolt',[109,178,99],154,35,0,-42,0);break;
  case 'lan':case 'fiber':{
   const n=peers[0].id.at(-1),lan=stage==='lan';
   at(0,'jack'+n,lan?[58,65,100]:[58,54,110],lan?(n==='1'?153:207):190,lan?36:39,0,lan?-18:-10,lan?-35:-40);
   break;
  }
  case 'dac':at(0,'port',[105,155,205],212,27,-18,-44,-81);break;
  case 'raid':
   at(.18,'bolt',[88,67,69],165,39,0,-8);
   at(.37,'grip',[142,213,210],-116,48,0,51);break;
  case 'nvme':case 'sas':{
   const sas=withRaid&&stage==='sas';
   const slim=!withRaid&&id==='wire-45';
   if(!withRaid)at(.23,'a',[48,65,54],slim?30:42,slim?31:52);
   else at(sas?.19:.23,'a',[55,57,69],-59,27,0,0,5);
   at(sas?.25:.305,'b',[49,48,61],slim?119:134,slim?36:26,0,0,-5);
   frames.at(-1).route=true;
   at(sas?.45:.56,'b',[49,48,61],slim?119:134,slim?36:26,0,0,-5);
   if(sas){
    at(.49,'branch',[49,48,61],134,26,0,0,-5);
    frames.at(-1).route=true;
    at(.708,'branch',[49,48,61],134,26,0,0,-5);
   }
   at(sas?.77:.654,[-42,79,12],[450,174,495],-19,67);break;
  }
  case 'nic':
   at(.25,'bolt',[102,105,98],170,45,0,-16);
   at(.43,'grip',[149,263,222],143,43,0,44);break;
  case 'optics':at(.398,'cage1',[107,56,102],186,12,-12,3,-21);break;
  case 'ocp':case 'psu':{
   const psu=stage==='psu',key=psu?'input':'bolt';
   at(psu?.28:.65,key,[132,73,61],184,12,psu?15:35);
   at(psu?.56:.79,key,[214,123,303],216,25,psu?0:33,16,-110);break;
  }
  case 'standby':
   at(.27,'b',[66,42,68],-12,66,-12,-3,10);
   at(.275,'a',[52,42,53],22,35,0,4,-3.5);
   frames.at(-1).route=true;
   break;
  case 'aiom':case 'under':{
   // Finish the spring return before tracking from one plug to the other.
   const below=stage!=='aiom';
   if(below){
    const box=new ln();
    const angle=undersideCamera(id,box);
    for(const peer of peers.slice(1)){
     const other=new ln();undersideCamera(peer.id,other);box.union(other);
    }
    frames.push({time:.27,...angle,bounds:[box],shot:true});
   }else at(.27,'b',[73,45,71],-10,64,0,1,5);
   at(.275,'a',[60,46,56],38,42,0,8,-5.8);
   frames.at(-1).route=true;
   at(.55,'a',[60,46,56],38,42,0,8,-5.8);
   const right=id==='wire-20'||!below;
   at(.655,right?[92,110,-82]:[-93,110,-82],[282,226,416],right?49:-49,52);break;
  }
  case 'signal':{
   // Sight along the fold from the open side of the A/B pair. The other
   // return hides the shorter pull strap when looking down from above.
   const outer=Number(id.slice(5))%2===0;
   // In the repeat shot the next braid occludes the first sockets at
   // the single-plug grazing angle. Look diagonally along the whole row.
   const [yaw,tilt]=peers.length>1?[50,28]:outer?[66,16]:[20,64];
   at(.27,'b',[72,48,87],yaw,tilt,-6,3,-6);
   at(.275,'a',[64,46,59],outer?38:30,outer?42:25,0,6,-5.8);
   frames.at(-1).route=true;
   break;
  }
  case 'sata':
   at(.27,'b',[44,38,44],108,19,-1.6,-4.7,1);
   at(.275,'a',[45,38,40],224,43,-4.7,2,2);
   frames.at(-1).route=true;
   break;
  case 'panel':
   at(.205,'a',[44,36,48],-65,20,0,4,3);
   at(.22,'b',[56,47,43],-139,17,0,0,-3);
   frames.at(-1).route=true;
   break;
  case 'power':
   if(role==='rest'&&peers.length>1){
    // The upright returns mask alternate connectors from above. View
    // each row from its open side as the two banks of plugs come free.
    at(.27,[0,49,-124],[343,95,91],-170,54);
    at(.275,[0,49,-124],[343,95,91],10,26);
    frames.at(-1).route=true;
    at(.55,[0,49,-124],[343,95,91],10,26);
   }else{
    at(.27,'a',[53,46,53],158,40,0,4);
    at(.275,'branch',[53,46,53],-65,22,0,4);
    frames.at(-1).route=true;
    at(.55,'branch',[53,46,53],-65,22,0,4);
   }
   at(.68,[0,118,-99],[388,253,158],-25,46);break;
  case 'bpRelease':case 'bp':
   if(step.spans.some(s=>s.key==='lift'||s.key==='clipA'))at(.27,'a',[53,44,53],-64,54,2.4,4);
   at(.275,'b',[53,44,53],-119,43,2.4,0,-3);
   frames.at(-1).route=true;
   break;
  case 'support':
   at(.32,'lock',[430,100,252],-7,71,0,0,107);
   at(.47,'lock',[76,52,65],-7,45);
   at(.63,'lock',[76,52,65],-7,45);
   at(.85,'lock',[476,290,256],-26,32,0,103,110);break;
  case 'daughter':at(0,[0,199,-215],[456,366,273],-26,28);break;
  case 'main':at(0,[0,53,-135],[456,148,531],12,68);break;
  case 'jumper':
   at(.48,'grip',[61,40,57],174,12);
   at(.62,'grip',[153,163,155],138,34,0,42,39);break;
  case 'riser':
   at(.207,'com',[54,36,52],-52,32,2,1,-3.7);
   at(.212,'vga',[54,36,52],-54,29,2,1,-3.7);
   frames.at(-1).route=true;
   at(.30,'vga',[54,36,52],-54,29,2,1,-3.7);
   at(.42,'grip',[144,220,292],-54,46,0,53);break;
  case 'ioPlate':at(0,'bolt2',[129,111,307],22,62,0,14);break;
  case 'dimm':
   at(.35,'edge',[65,51,174],0,89,0,-7);
   at(.61,'edge',[111,193,188],-19,58,0,66);break;
  case 'cooling':at(0,'plug',[49,43,47],-13,44,0,5);break;
  case 'sink':
   at(.11,'plug',[49,43,47],-13,44,0,5);
   at(.21,'body',[151,96,174],4,86,0,-30);
   at(.57,'body',[151,96,174],4,86,0,-30);
   at(.75,'body',[185,271,206],15,61,0,69);
   if(step.spans.some(s=>s.key==='tim'))
    at(.89,'tim',[110,64,133],5,77);
   break;
  case 'cpu':
   at(.27,'bolt',[132,95,145],7,77,0,0,-44);
   at(.52,'handle',[155,188,177],22,41,0,54,-38);break;
  case 'battery':at(0,'clip',[51,35,47],-16,54,9,1);break;
 }
 return frames.length?frames:null;
}

// The inlet plug moves from the outer motherboard header to the bracket.
// Follow the actual housing on the same side of the case in both directions.
function inletCamera(box){
 const j=joints.get(inletKey),t=j.path,u=Ze(t,.24,.53),v=Ze(t,.52,.85);
 const center=j.g.localToWorld(new I(0,2.6,0));
 box.setFromCenterAndSize(center,new I(44+86*u-20*v,38+85*u-28*v,48+127*u-87*v));
 return {yaw:on(-67-70*Ze(t,.39,.81)),tilt:on(36+23*u-28*v)};
}
