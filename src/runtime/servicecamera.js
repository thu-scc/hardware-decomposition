// Close shots use the actual socket, screw or guide in a solved pose. Capture
// these once, before the joint and its target start travelling to the mat.
// Keys use the mechanism's removal clock, so the reverse path also follows
// the part into its seat. A repeat pass uses the wider view of the whole bank.
function serviceFrames(step){
 const {stage,peers,role}=step;
 if(role==='rest'&&stage!=='loom')return;
 const id=peers[0].id.replace(/^cooling-/,'sink-').replace(/^support-/,'daughter-');
 const frames=[];
 function at(time,key,size,yaw,tilt,dx=0,dy=0,dz=0){
  const mark=typeof key==='string'&&targets.get((id==='cover-1'?'lid':id)+'/'+key);
  if(!mark&&!Array.isArray(key))return;
  const center=mark?mark.g.localToWorld(mark.point.clone()):new I(...key);
  const box=new ln().setFromCenterAndSize(center.add(new I(dx,dy,dz)),new I(...size));
  frames.push({time,yaw:on(yaw),tilt:on(tilt),bounds:[box],shot:true});
 }
 switch(stage){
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
   at(.21,'grip',[142,78,120],8,61,0,-15);
   at(.48,'grip',[167,265,155],28,43,0,58);break;
  case 'loom':{
   // The board plugs face upward. The fastener faces along Z and the
   // removable blind-mate socket leaves through the bottom of the shelf.
   if(role==='rest'){
    at(.17,[0,38,83],[442,77,90],6,65);
    at(.18,[0,57,148],[438,92,155],-8,-52);
    at(.57,[0,57,148],[438,92,155],-8,-52);
   }else{
    const front=harness[Number(id.slice(5))-1].points.at(-1)[2]>148;
    at(.17,'a',[44,36,38],151,34,0,4,1.7);
    for(const t of [.18,.375])at(t,'lock/b',[28,22,24],front?-36:-145,-21,0,-1,front?2:-2);
    for(const t of [.39,.57])at(t,'b',[40,42,41],front?-67:-113,-28,1.48,-6);
   }
   at(.61,[0,62,134],[450,163,248],19,53);
   break;
  }
  case 'bpframe':
   at(.105,'bolt1',[105,99,133],-73,20);
   at(.171,'bolt3',[423,85,108],179,59,184,13);
   at(.455,'bolt3',[423,85,108],179,59,184,13);
   at(.61,'grip',[482,251,219],168,49);break;
  case 'brace':case 'fanframe':case 'cage':{
   const brace=stage==='brace',cage=stage==='cage';
   at(.16,brace?'bolt-1-front':'bolt1',brace?[56,40,53]:[105,99,147],-73,20,0,brace?0:14,cage?28:0);
   at(.37,'grip',[475,brace?107:204,brace?127:197],-24,52,0,brace?24:-19,cage?-49:0);break;
  }
  case 'bridge':at(0,'grip',[106,88,75],16,38,0,19,0);break;
  case 'gpuFeed':at(0,'clip',[70,55,68],-18,34,0,1,8);break;
  case 'gpu':
   at(.388,'bolt-1',[103,72,94],157,51,10,0,13);
   at(.504,'body',[148,291,311],135,43,0,37,-55);break;
  case 'gpuBlank':case 'nicBlank':case 'blank':
   at(0,stage==='gpuBlank'?'blankBoltA':'blankBolt',[109,178,99],154,35,0,-42,0);break;
  case 'nic':
   at(.122,'plug',[109,77,150],193,17,0,5,-38);
   at(.25,'bolt',[102,105,98],170,45,0,-16);
   at(.43,'grip',[149,263,222],143,43,0,44);break;
  case 'optics':at(.398,'cage1',[107,56,102],186,12,-12,3,-21);break;
  case 'ocp':case 'psu':{
   const psu=stage==='psu',key=psu?'input':'bolt';
   at(psu?.28:.65,key,[132,73,61],184,12,psu?15:35);
   at(psu?.56:.79,key,[214,123,303],216,25,psu?0:33,16,-110);break;
  }
  case 'standby':at(0,'b',[134,72,106],-12,58,-22,0,14);break;
  case 'signal':case 'aiom':case 'under':case 'underB':case 'sata':{
   const low=stage==='under'||stage==='underB';
   // Look up at the underside of the level tray. The solved starting
   // endpoint may still be seated, or already raised in a partial batch.
   const end=low?[-15.5,34+aomServiceRise(1),harness[+id.slice(5)-1].points.at(-1)[2]]:'b';
   at(.19,end,[86,56,88],low?-64:-9,low?-23:69,0,low?0:6);
   at(.36,'a',[88,72,94],stage==='sata'?1:16,stage==='sata'?83:64,0,9);break;
  }
  case 'panel':at(0,'carry',[86,92,163],-5,75);break;
  case 'bp':case 'power':
   if(stage!=='bp'||step.spans.some(s=>s.key==='lift'||s.key==='clipA'))
    at(.2,'a',[103,88,103],stage==='bp'?22:89,stage==='bp'?69:47,0,10);
   at(.38,stage==='bp'?'b':'branch',[117,112,122],stage==='bp'?145:89,stage==='bp'?69:47,0,12);break;
  case 'support':
   at(.32,'lock',[430,100,252],-7,71,0,0,107);
   at(.47,'lock',[76,52,65],-7,45);
   at(.63,'lock',[76,52,65],-7,45);
   at(.85,'lock',[476,290,256],-26,32,0,103,110);break;
  case 'daughter':at(0,[0,199,-215],[456,366,273],-26,28);break;
  case 'main':at(0,[0,53,-135],[456,148,531],12,68);break;
  case 'riser':
   at(.11,'jack1',[115,71,95],-176,16,0,0,-12);
   at(.22,'com',[96,71,112],-56,69,0,7,12);
   at(.42,'grip',[144,220,292],-54,46,0,53);break;
  case 'ioPlate':at(0,'bolt2',[129,111,307],22,62,0,14);break;
  case 'dimm':
   at(.35,'edge',[65,51,174],-11,80,0,-7);
   at(.61,'edge',[111,193,188],-19,58,0,66);break;
  case 'cooling':at(0,'plug',[49,43,47],-13,44,0,5);break;
  case 'sink':
   at(.11,'plug',[49,43,47],-13,44,0,5);
   at(.21,'body',[151,96,174],4,86,0,-30);
   at(.57,'body',[151,96,174],4,86,0,-30);
   at(.75,'body',[185,271,206],24,54,0,69);break;
  case 'cpu':
   at(.27,'bolt',[132,95,145],7,77,0,0,-44);
   at(.52,'handle',[155,188,177],22,41,0,54,-38);break;
  case 'battery':at(0,'take',[63,57,58],-18,63,0,8);break;
 }
 return frames.length?frames:null;
}
