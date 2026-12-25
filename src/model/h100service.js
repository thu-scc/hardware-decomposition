// P1010, bench-only. External datums come from PB-11133; internal layout
// follows the Comino photographs. This is not an NVIDIA torque schedule.
const isH100Lab=s=>s.step!==null&&s.lesson==='h100';
const h100Cross=[[-74.5,-28.2],[-15.5,38.2],[-74.5,38.2],[-15.5,-28.2]];
function h100Lesson(){
 function phase(out){
  function step(name,label,text,button=label){
   const key='h100/'+name;
   return {key,label,title:label,text,button,part:'gpu-1',cardLab:true,remove:out,flags:{[key]:+out}};
  }
  function bank(name,n,label,text){
   const ops=Array.from({length:n},(_,i)=>step(name+(i+1),label,text));
   if(name==='load'){
    // The four joints follow h100Cross. Keep all screws engaged until
    // pressure has been relieved at both pairs of opposite corners.
    const first=ops.map(op=>({...op,flags:{[op.key]:.5}}));
    const passes=[...first,...ops].map(op=>[op]);
    const captions=(out?['第一轮松压','第二轮取出']:['第一轮入扣','第二轮锁紧'])
     .flatMap(round=>ops.map((_,i)=>round+' · '+(i+1)+' / '+n));
    return sequenceStep(passes,label,text,captions);
   }
   const caps=name==='cap',passes=[[ops[0]],ops.slice(1)];
   const captions=['示范 · '+(caps?'A 位保护盖':'第一颗螺钉'),caps?'同理处理 B、C 位':'同理处理其余 '+(n-1)+' 颗'];
   return sequenceStep(passes,label,text,captions);
  }
  const info='仅作离机结构演示。GPU 封装易因偏压受损，请勿据此拆解实卡。';
  return out?[
   bank('cap',3,'取下 NVLink 保护盖 × 3',info+'卡已断电取出，金色风道朝下。握住护盖沿板边直退，避开触点。'),
   bank('ear',4,'卸下挡板螺钉 × 4','扶稳出风端挡板，卸下窗口四角的螺钉。这一组固定挡板本身，与锁在机箱上的两颗不同。'),
   step('bracket','移开双槽挡板','向出风端平移，待折边脱开后再放到右侧。'),
   bank('rim',10,'卸下背板螺钉 × 10','沿黑色背板两条长边卸下沉头螺钉。将它们放入同一格，和挡板螺钉分开。'),
   step('back','垂直移开背板','托住两端，沿定位孔抬起背板，露出板背的 X 形压架。'),
   bank('load',4,'对角松开压架螺钉','封装受力不均可能开裂。托稳散热器，第一轮对角松开四颗螺钉，第二轮按相同顺序取出。'),
   step('spring','取下 X 形压架','均匀抬起压架，避开中间开口内的贴片元件。'),
   step('pcb','分离并翻转 PCB','握住板边，同时托起尾部电源座。短线焊在板上，随板移出。翻面观察 GPU 封装和两侧供电电路。'),
   step('cooler','取出被动散热器','托住散热器底座移出风道。对照 PCB 查看中央接触面和四列导热垫，封装和板上器件保留在原位。')
  ]:[
   step('cooler','放回被动散热器',info+'核对接触面和导热材料的位置。模拟已按要求更换导热材料，将鳍片沿气流方向放回金色风道。'),
   step('pcb','对准封装与定位孔','将 PCB 翻至元件面朝下，先理顺供电短线，连同电源座一起落位。四个孔与底座对正后再放平。'),
   step('spring','放正 X 形压架','让中央窗口避开板背元件，将四臂落在绝缘支点上。'),
   bank('load',4,'对角均匀锁紧压架','第一轮按对角顺序让四颗螺钉都入扣，第二轮按相同顺序均匀锁紧，避免封装单侧受力。动画不表示实际扭矩。'),
   step('back','对齐背板开口','将背板的三个缺口对准 NVLink 触点，核对尾部供电座和短线没有受压，再平放背板。'),
   bank('rim',10,'装回背板螺钉 × 10','按原孔位装回两排螺钉，复查背板平整、边沿贴合。'),
   step('bracket','对齐双槽挡板','对准出风口和四个安装孔，将挡板平移就位。'),
   bank('ear',4,'装回挡板螺钉 × 4','扶正折耳，装回窗口四角的螺钉，检查挡板与风道贴合。'),
   bank('cap',3,'盖好 NVLink 保护盖 × 3','当前卡在工作台存放。对准三个窗口，依次压回保护盖。上机桥接前先在桌上取下护盖。')
  ];
 }
 return [...phase(true),...phase(false)];
}
function h100Camera(action,box){
 const k=action?.key.split('/')[1].replace(/\d+$/,'');
 // Keep both endpoints in frame on installation. The bracket screws face
 // out of the short end, the backplate screws face the observer.
 const poses={
  cap:[3,-26,278,49,145,-10,50],ear:[171,-12,105,66,163,60,33],
  bracket:[143,-3,183,54,154,36,40],rim:[0,-7,300,45,132,4,68],
  back:[0,-80,315,52,245,6,59],load:[45,-5,112,32,99,4,69],
  spring:[-88,-77,440,55,230,3,63],pcb:[0,78,322,82,279,-7,64],
  cooler:[-92,10,482,50,149,-5,56]
 };
 let data=poses[k];
 if(!action)data=re.phase==='back'?[0,-6,322,54,164,-16,55]:[-35,0,581,45,435,0,74];
 else if(!action.remove&&['ear','load','rim'].includes(k))data=k==='ear'?[174,-58,158,61,259,39,52]:
    k==='rim'?[55,-66,410,45,263,4,69]:[127,-63,242,41,221,7,66];
 const [x,z,w,h,d,yaw,tilt]=data;
 box.setFromCenterAndSize(new I(x,19,z),new I(w,h,d));
 return {yaw:on(yaw),tilt:on(tilt)};
}
function h100Mat(root){
 const mat=Xe(root),rubber=kt(0x456665,.04,.81),foam=kt(0x496665,.03,.86);
 C(mat,rubber,-35,-4.1,0,626,8.5,492,3.4);
 const print=hi(624,490,4,c=>{
  c.fillStyle='#c4d7d7';c.fillRect(0,0,624,490);
  c.translate(347,245);
  function zone(x,z,w,d,title){
   c.beginPath();c.roundRect(x,z,w,d,6);c.fillStyle='#ccdddd';c.fill();
   c.strokeStyle='#edf4f4';c.lineWidth=.72;c.stroke();
   c.fillStyle='#416162';c.font='bold 5.4px sans-serif';c.fillText(title,x+6,z+9);
  }
  zone(-145,-73,294,140,'01    H100  /  PCIe');
  zone(-145,-234,294,136,'02    BACKPLATE  /  背板');
  zone(-145,78,294,148,'03    PCB  /  核心与供电');
  zone(-333,-73,181,140,'04    HEATSINK  /  散热器');
  zone(-288,-215,114,115,'05    X  /  压架');
  zone(157,-73,98,140,'06    I/O  /  挡板');
  zone(157,-215,98,130,'07    SCREWS  /  螺钉');
  c.fillStyle='#527272';c.font='bold 5px sans-serif';c.fillText('NVLINK    A   /   B   /   C',-132,-84);
  c.font='bold 10px Arial';c.fillText('H100   PCIe',-326,200);
  c.font='bold 5.6px sans-serif';c.fillText('ESD    /    离机结构演示',-326,214);
  for(const [text,z] of [['挡板   × 4',-187],['背板   × 10',-153],['压架   × 4',-113]])c.fillText(text,165,z);
 });
 sl(mat,new gn(624,490),print,-35,.19,0).rotation.x=-Math.PI/2;
 // Pads under the board and stowage holes for three different screw lengths.
 for(const x of [-51,48,119])C(mat,foam,x,2.59,149,8,4.78,73,.6);
 C(mat,foam,-127,1.82,194,15,3.23,18,.6);
 for(const [n,z] of [[4,-189],[10,-159],[4,-115]]){
  const tray=kt(0x4a646f,.2,.52),rows=n===10?2:1;
  const holes=Array.from({length:n},(_,i)=>[202+10*(i%5),z+10*Math.floor(i/5),1.59]);
  C(mat,ps,222,.65,z+5*(rows-1),58,.9,rows*11+4,.4);
  const rect=[[193,z-7],[251,z-7],[251,z+7+(rows-1)*10],[193,z+7+(rows-1)*10]];
  netSheet(mat,tray,0,4.34,0,rect,[],holes,6.48,'y');
 }
 Fo(mat);mat.traverse(m=>{m.userData.workSurface=true;m.receiveShadow=true});
}

// Retain the lead and socket on the PCB. Four soldered power bundles and
// small sense wires run through the cutout beyond the last VRM phase.
function h100Tail(g){
 const sheath=kt(0x313138,.14,.72),boot=kt(0x23232a,.1,.65);
 for(const [j,z] of [52.5,56,59.5,63].entries()){
  const row=j===1||j===2,d=j<2?-1:1,x=9.35+row*3,y=42+d*(row?1.64:4.59);
  const path=[[12.65,42.8,z],[9.8,42.8,z],[6.6,42.8+3*(j-1.5),z+1.8],[5.1,42.8+3*(j-1.5),72],
    [6.3,42.8+3*(j-1.5),86],[x,y,107],[x,y,123.55]];
  // Stagger the turns at the solder pads, then run parallel to the socket.
  sl(g,new Zr(new Qa(path.map(p=>new I(...p))),32,1.29,9),sheath,0,0,0);
  yt(g,boot,11.97,42.8,z,1.34,1.22,'x');
 }
 for(const [j,color] of [0x366693,0xa04936,0x50525a,0x527669].entries()){
  const p=[[12.67,39.5,61+j*.64],[10,39.5,65],[10,42,70]];
  for(let i=0;i<=24;i++){
   const a=i*.65+j*Math.PI/2;p.push([10.5+i*.1+.56*Math.cos(a),42+.56*Math.sin(a),72+1.85*i]);
  }
  p.push([14.8,39+j*2,123.52]);
  sl(g,new Zr(new Qa(p.map(q=>new I(...q))),75,.32,6),kt(color,.08,.62),0,0,0);
 }
 C(g,boot,11.8,42,120.7,8.3,15.8,5.65,.78);
}
function h100Sink(g){
 const nickel=kt(0xaeacaa,.74,.32),pad=kt(0xf3ece2,.05,.88);
 const plate=[[-115,-35.95],[41,-35.95],[44,-32.95],[44,43],[41,46],[-112,46],[-115,43]];
 netSheet(g,nickel,5.96,0,0,plate,[],h100Cross.map(([z,y])=>[z,y,1.73]),2.28,'x');
 h100Channels(g);
 for(const [z,y] of h100Cross){
  yt(g,nickel,9.9,y,z,1.63,5.6,'x');yt(g,Ae,12.74,y,z,.98,.12,'x');
 }
 C(g,kt(0xc28b63,.72,.31),7.48,5,-45,.76,50.6,50.6,.19);
 const paste=hi(47,47,10,c=>{
  c.fillStyle='#b9b7b5';c.fillRect(0,0,47,47);
  for(let i=0;i<3400;i++){
   c.fillStyle=i%3?'#d7d7d578':'#9092965b';
   c.fillRect(i*9.321%47,(i*i*.177)%47,.13+i%9*.06,.17);
  }
 });
 C(g,kt(0xb4b4b4,.12,.8),8.13,5,-45,.54,47,47);
 Le(g,paste,8.407,5,-45,46.96,46.96,'right');
 for(const z of [-107.5,-85.5,-4.5,17.5]){
  const skips=z===17.5?[0,6]:z===-107.5?[0,2,8]:[];
  for(let i=0;i<9;i++)if(!skips.includes(i))C(g,pad,7.4,-32+8.1*i,z,.6,7.98,11.92,.12);
 }
}
function h100Spider(g){
 const steel=kt(0x3a3a43,.51,.41),dark=kt(0x22232a,.32,.62);
 const frame=new Zs();
 for(let i=0;i<4;i++){
  const a=-i*Math.PI/2,s=Math.sin(a),c=Math.cos(a);
  for(const [u,v] of [[0,21.8],[12,22.6],[19,25.1],[29.6,35.4],[33.2,35.9],[35.4,34.4],[35.9,31.6],[35.3,29.4],[26.5,19.7],[22.6,12]]){
   const z=(u*c-v*s)*.915,y=(u*s+v*c)*1.025;
   if(!i&&!u)frame.moveTo(z,y);else frame.lineTo(z,y);
  }
 }
 frame.closePath();
 const inner=new Gs();
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4+Math.PI/8;inner[i?'lineTo':'moveTo'](19.6*Math.cos(a),20.5*Math.sin(a));
 }
 inner.closePath();frame.holes.push(inner);
 for(const [z,y] of h100Cross){
  const hole=new Gs();hole.absarc(z+45,y-5,1.55,0,Math.PI*2,false);frame.holes.push(hole);
  yt(g,dark,15.18,y,z,3.22,1.82,'x');
 }
 sl(g,new vs(frame,{depth:.73,bevelEnabled:false,curveSegments:8}),steel,16.61,5,-45).rotation.y=-Math.PI/2;
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4;
  C(g,dark,16.73,5+19.98*Math.cos(a),-45+19.45*Math.sin(a),.24,1.28,16.2,.1).rotation.x=a;
 }
}
function h100Station(root){
 const lab=Xe(root),axes=Xe(lab,0,20,0);
 axes.rotation.set(0,-Math.PI/2,Math.PI/2,'YXZ');
 h100Mat(lab);
 const pivot=(key,x,y,z,path,point,seconds)=>{
  const node=joint(axes,'h100/'+key,x,y,z,path,point);
  joints.get('h100/'+key).duration=seconds;
  return node;
 };
 // Geometry uses the same absolute datums as the eight server cards.
 // Pull clear of the previous part before traversing to its storage area.
 const transfer=(name,offset,tip,height,time=.73)=>{
  const [x,y,z]=offset;
  return pivot(name,0,0,0,(m,t)=>{
   const across=Ze(t,.24,.78);
   m.position.set(height*Ze(t,0,.27)+(x-height)*Ze(t,.75,1),y*across,z*across);
  },tip,time);
 };
 const duct=Xe(axes),back=transfer('back',[-36.98,153,0],[18.35,7,-32],36),
  spring=transfer('spring',[-34.05,151,276],[16.65,25,-45],45),
  cooler=transfer('cooler',[-1.96,0,278],[8.4,5,-45],50,.9);
 const bracket=pivot('bracket',0,0,0,(m,t)=>{
  m.position.z=-75*Ze(t,0,.8);m.position.x=11*Math.sin(Math.PI*Ze(t,.19,1));
 },[10,5,-134.53],.6);
 const flip=pivot('pcb',13.5,0,0,(m,t)=>{
  m.position.y=-152*Ze(t,.22,.82);
  m.position.x+=61*Ze(t,0,.28)-87.5*Ze(t,.77,1);
  m.rotation.z=Math.PI*Ze(t,.28,.74);
  targets.get('h100/pcb').point.x=t>.5?-5.12:.8;
 },[.8,5,-45],1.13);
 // Mark the visible face on each side of the turnover.
 const pcb=Xe(flip,-13.5);
 const counts={rim:0,ear:0,load:0},thread=kt(0x79797c,.62,.4);
 function screw(kind,x,y,z){
  // Keep the two backplate rows and the order of each row during transit.
  const i=counts[kind]++,side=kind==='ear';
  const row=kind==='rim'?(y>0?-159:-149):side?-189:-115;
  const col=kind==='rim'?4-Math.floor(i/2):i;
  const base=pivot(kind+(i+1),x,y,z,(m,t)=>{
   // Halfway through the load joint the screw is still threaded into
   // its post. Only the outer half of its range includes travel to the mat.
   const load=kind==='load',u=load?Math.max(0,2*t-1):t,travel=Ze(u,.56,.87);
   const turn=load?(Ze(t,0,.5)+5*Ze(u,0,.5))/6:Ze(t,0,.5);
   const lift=load?1.8*turn+7.2*Ze(u,.45,.56):9*turn;
   m.position.x=fs(x+(side?0:lift),load?-12.4:-12.22,travel)+31*Math.sin(Math.PI*Ze(u,.49,1));
   m.position.y=fs(y,-row,travel);
   m.position.z=fs(z-(side?13*turn:0),-202-10*col,travel);
   m.rotation.set(side?0:6*Math.PI*turn,side?-Math.PI/2*travel:0,side?-6*Math.PI*turn:0,'YXZ');
  },[0,0,0],kind==='load'?1.6:.58);
  const v=Xe(base,-x,-y,-z),len=kind==='load'?6.1:5.6;
  const shaft=(mat,r,h,u)=>yt(v,mat,x-(side?0:u),y,z+(side?u:0),r,h,side?'z':'x',10);
  shaft(thread,.88,len,len/2);
  for(let j=0;j<6;j++)shaft(We,1.01,.22,len-3.55+j*.60);
  return v;
 }
 passiveH100(duct,null,{duct,bracket,back,pcb,screw});
 h100PCB(pcb);h100Tail(pcb);h100Sink(cooler);h100Spider(spring);
 for(const [z,y] of h100Cross){
  const head=screw('load',16.62,y,z);
  yt(head,thread,16.88,y,z,2.88,.52,'x',20);
  yt(head,We,17.146,y,z,2.26,.06,'x',20);
  for(const a of [-.68,.89])C(head,ps,17.194,y,z,.034,.73,3.4).rotation.x=a;
 }
 const cap=nvCapMesh();
 for(const [i,z] of bridgePositions.entries()){
  const node=pivot('cap'+(i+1),13.5,nvPocket.y,z,(m,t)=>{
   m.position.y+=32.5*Ze(t,0,.56);m.position.x-=29.76*Ze(t,.54,1);
  },[4.9,5,0],.46);
  node.add(cap.clone());
 }
 // Open duct and standoffs around the active board, not a solid slab.
 const metal=kt(0x343438,.35,.52);
 // Leave the windows open through both the graphic and the supporting lip.
 const lo=5.8,hi=17.21,step=nvPocket.x;
 C(duct,metal,(lo+step)/2,54.72,0,step-lo,1.62,266.8);
 let start=-133.4;
 for(const end of [...bridgePositions.map(z=>z-nvPocket.half),133.4]){
  C(duct,metal,(step+hi)/2,54.72,(start+end)/2,hi-step,1.62,end-start);
  start=end+2*nvPocket.half;
 }
 C(duct,metal,8.1,-41.55,-63.5,4.6,1.58,139.9);
 C(duct,metal,8.1,-41.55,79.8,4.6,1.58,107.55);
 for(const z of [-125.4,-67.5,-11.4,44.5,113.4])for(const y of [-37.35,50.83]){
  const high=z>67,top=high?17.18:12.66;
  yt(duct,metal,(top-17.85)/2,y,z,y>0||high?2.12:1.27,top+17.85,'x');
  yt(duct,ps,top+.005,y,z,1.04,.06,'x');
 }
 for(const x of [-15.95,4.02])for(const y of [-35.41,47.22])yt(duct,metal,x,y,-126,2.18,14.9,'z');
 Fo(axes);
 axes.traverse(m=>{if(m instanceof Kt)m.userData.cardLab=true});
 return lab;
}
