// MNL-2614 pp. 22–26. See also SC847BE1C-2C fig. 5-6 for shuttle and stop.
// Distinguish the unloaded middle-rail pawl from the two chassis release levers.
const slideFields=['align','slide','bolt1','bolt2','lock','stow','front','reach','rear','extend'];
const slideKey=(d,key)=>'rail/'+(d<0?'L':'R')+'/'+key;
const slideFlags=(d,k,value=1)=>({[slideKey(d,k)]:value});
const slideCommon=k=>'rail/'+k;
// Group only the mirrored hardware. Each side still has to clear its own
// stop, seat its front hooks and reach the rear post in that order.
function compactRailSteps(raw,install){
 const replacements=new Map();
 function pair(modes,label,text){
  const ops=raw.filter(a=>modes.includes(a.mode)),first=ops[0];
  const bolts=modes.includes('bolt1');
  const passes=bolts?[[first],ops.slice(1)]:ops.map(a=>[a]);
  const captions=bolts?['示范 · '+first.label,'其余 3 颗同步'+(install?'旋入':'旋出')]:ops.map(a=>a.label);
  const button=bolts?(install?'示范并装入 4 颗':'示范并卸下 4 颗'):'示范并完成两侧';
  replacements.set(first,sequenceStep(passes,label,text,captions,button));
  for(const op of ops.slice(1))replacements.set(op,null);
 }
 function check(mode,label,text){
  const [left,right]=raw.filter(a=>a.mode===mode);
  replacements.set(left,{...left,label,text});
  replacements.set(right,null);
 }
 if(install){
  pair(['align','slide'],'挂上左右内轨','面向机头核对左 L、右 R。先看左侧，导槽朝外，将六对开孔对准挂钩，贴紧侧壁向机头滑入窄槽。右侧自动重复，复查两侧沉孔对齐。');
  pair(['bolt1','bolt2'],'装入 4 颗内轨螺钉','确认升降台稳固承托机箱。本例每侧选装两颗 M4×4 平头螺钉。先看左前孔，顺时针旋至齐平，其余三颗自动旋入。不得使用过长螺钉。');
  pair(['lock','stow'],'解锁并收回两侧中轨','先看左侧，向上压住空载中轨后端的锁片，沿轨道推过止挡后松手，将中轨收进外轨。右侧自动重复，手指避开滚珠保持架。');
  pair(['front','reach','rear'],'将两根外轨挂到立柱','把左侧前钩从柜内向前穿入 U21、U22 的中孔，向下挂牢。保持前端受力，沿长槽拉开后段，将后钩穿入后立柱同高的方孔，向下落座。右侧自动重复，复查各钩扣紧、两轨水平。');
  pair(['extend'],'拉出两侧中轨至锁定','先将左中轨水平拉到止挡，右侧自动重复。确认两侧后端锁片均已弹起，松手后中轨保持伸出。');
  check('shuttle','检查两侧滚珠保持架','以左侧为例，查看中轨前口上下两列滚珠。两侧保持架都应停在前端锁定位，未到位时先复位，不能硬插内轨。');
 }else{
  pair(['lock','extend'],'解锁并收回两侧中轨','机箱完全离架后，向上压住左中轨后端的锁片，越过止挡后松开，将中轨完全推回外轨。右侧自动重复，手指避开滚珠。');
  pair(['bolt1','bolt2'],'卸下 4 颗内轨螺钉','确认升降台稳固承托机箱，托住内轨。先看左后孔，逆时针旋出螺钉，其余三颗自动旋出。按左右和前后分开放好。');
  pair(['slide','align'],'取下左右内轨','托住左内轨，向机尾滑到挂钩退回开孔宽端，再平行移离侧壁。右侧自动重复，按 L、R 标记将内轨与同侧螺钉放在一起。');
  pair(['rear','reach','front'],'从立柱摘下两根外轨','确认机箱离架。若有附加固定螺钉，先拆下。托住左外轨，上提后钩并向柜内退出。保持前钩挂稳，缩短后段，再双手托住轨身上提摘下前钩。右侧自动重复。');
 }
 check('catch','确认两侧检修止挡','以左侧为例，查看内轨释放杆与中轨前口的交接处。确认两侧锁舌都已弹回，机箱不会继续滑出，再进行下一步。');
 return raw.map(op=>replacements.has(op)?replacements.get(op):op).filter(Boolean);
}
function railCourse(install){
 const steps=[],intact={...disconnected,'nic-1/plug':1,'ocp-1/plug1':1,'ocp-1/plug2':1,'riser-1/plug1':1,'riser-1/plug2':1};
 const add=(label,text,side,mode,flags={},radius=12)=>{
  steps.push({...act(label,text,side?slideKey(side,mode):slideCommon(mode),flags),part:'cover-1',rails:true,mode,side,radius,safety:true});
 };
 const sideName=d=>d<0?'左':'右';
 function inner(d,fit){
  const side=sideName(d),hand=d<0?'L':'R',state=Number(fit);
  const step=(label,text,k)=>add(side+label,text,d,k,slideFlags(d,k,state),k.startsWith('bolt')?4:26);
  const bolts=n=>step('内轨 · '+(fit?'装入':'卸下')+(n===1?'前':'后')+'螺钉','先确认机箱由升降台稳定支承。'+(fit?'本例选装两颗 M4×4 平头螺钉。对正沉孔，顺时针旋至头部齐平，不得使用过长螺钉。':'逆时针旋出，按左右和前后分开放好，托住内轨。'),'bolt'+n);
  if(fit){
   step('内轨 · 对准机箱挂钩','面向机头，找到刻有 '+hand+' 的内轨。导槽朝外，将六对开孔同时对正机箱侧面的挂钩，向侧壁平靠。','align');
   step('内轨 · 滑向机头','沿机箱向机头平移，让各挂钩进入窄槽。确认整根内轨紧贴侧壁，两处沉孔对齐。','slide');
   bolts(1);bolts(2);
  }else{
   bolts(2);bolts(1);
   step('内轨 · 滑向机尾','托住轨身，沿侧壁向机尾滑移。确认挂钩都退回开孔宽端。','slide');
   step('内轨 · 脱离侧壁','保持内轨平直，平行移离两排挂钩，将刻有 '+hand+' 的内轨和同侧螺钉放在一起。','align');
  }
 }
 function outer(d,fit){
  const side=sideName(d),step=(title,text,key,flags=slideFlags(d,key,+fit))=>add(side+title,text,d,key,flags,key==='lock'?8:17);
  if(fit){
   step('中轨 · 向上压锁片','先辨认中轨末端内侧的弹片。手指避开滚珠笼，向上压住弹片，解除止挡。','lock');
   step('中轨 · 推回外轨','按住锁片起推。越过止挡后松开锁片，沿轨道轴线将中轨收进外轨。','stow',{...slideFlags(d,'stow'),...slideFlags(d,'lock',0)});
   step('外轨 · 挂到前立柱','本例占用 U20–U23。把两只前钩对准 U21、U22 的中孔，从柜内穿向正面，再向下挂牢。','front');
   step('外轨 · 拉开后段','前钩保持受力。握住可调段，沿长槽向后拉到后立柱，避免拉扭中轨。','reach');
   step('外轨 · 挂到后立柱','对准与前端同高的两个方孔，向后穿入，向下落座。复查两只钩趾均扣住立柱，导轨保持水平。','rear');
  }else{
   step('外轨 · 释放后钩','确认机箱已经离架。若有额外固定螺钉，先拆下。本例使用挂钩，托住后段上提后向柜内退出。','rear');
   step('外轨 · 收回后段','保持前端挂稳，沿长槽缩短后段。','reach');
   step('外轨 · 摘下前钩','双手托住导轨，上提使两只前钩脱开，再向柜内退离方孔。','front');
  }
 }
 const both=(k,v)=>({...slideFlags(-1,k,v),...slideFlags(1,k,v)});
 const pull=(v)=>({[slideCommon('pull')]:v});
 const feed=(v)=>({[slideCommon('feed')]:v});
 const held=(v)=>({[slideCommon('release')]:v});
 const limit=()=>{
  for(const d of xe)add('确认'+sideName(d)+'侧检修止挡','看内轨释放杆与中轨前口的交接处。确认锁舌已弹回、机箱不会继续滑出。两侧都挂稳后再操作。',d,'catch',{},9);
 };
 const release=()=>{
  add('同时下压左右内轨释放杆','一人一侧，向下按住两根内轨上的金属释放杆。两侧同时解除中轨前口的止挡。镜头显示右侧，左侧同步动作。',0,'release',held(1),10);
  add(install?'按住两杆，向柜内推过止挡':'按住两杆，向外拉过止挡','保持两杆下压，借助升降台水平'+(install?'向内推':'向外拉')+'一小段。两侧锁舌都越过中轨前口后松手，防止夹手。',0,'cross',{'rail/cross':1,...held(0)},13);
 };
 add('核对 42U 机柜与升降台','设备已关机并断开外接线。固定机柜、调平支脚，本例在中部 U20–U23 演示。实机从低位开始装载。使用额定载荷足够的升降设备并安排多人协作，禁止用机耳提机。',0,'overview');
 if(install){
  for(const d of xe)inner(d,true);
  for(const d of xe)outer(d,true);
  for(const d of xe){
   add('拉出'+sideName(d)+'中轨至锁定','将中轨水平拉到止挡，确认后端锁片弹起卡住，松手后中轨保持伸出。',d,'extend',slideFlags(d,'extend'),18);
   add('检查'+sideName(d)+'侧滚珠保持架','查看中轨前口上下两列滚珠。保持架应停在前端锁定位，未到位时先复位，不能硬插内轨。',d,'shuttle',{},9);
  }
  add('对齐左右内轨与中轨口','调平升降台，确认两侧内轨后端与伸出的中轨在相同高度。两人同步操作，不把重量压在单侧。',0,'approach',feed(.25),28);
  add('两侧内轨同时入槽','对准中轨前端的滚珠保持架，平推机箱，让两根内轨同时进入导槽。若单侧阻力变大，退回重新对正。',0,'enter',feed(.46),25);
  add('推到检修位，让锁舌卡入','保持左右受力均匀。内轨锁舌卡入中轨前口即停，机箱此时仍在柜外。',0,'engage',feed(1),34);
  limit();release();
  add('沿中轨滑入内轨','均匀推入机箱，让内轨沿伸出的中轨滑行。确认两侧顺畅，再让中轨随箱体一起回收。',0,'nest',pull(.5),42);
  add('中轨随箱体收回外轨','继续水平推入，左右中轨同步缩回外轨。手指避开轨道及前立柱，直至机耳贴合、锁扣卡入。',0,'push',{...pull(1),...both('extend',0)},55);
  add('确认机耳贴合与双侧锁定','确认机耳贴合、双侧锁扣啮合。若套件带机耳螺钉，按说明锁紧。实机再按线签复接数据线、管理线和外设，最后恢复供电。本课停在断电状态。',0,'flush');
 }else{
  for(const d of xe)for(const k of ['align','slide','bolt1','bolt2','stow','front','reach','rear'])Object.assign(intact,slideFlags(d,k));
  Object.assign(intact,pull(1),feed(1));
  add('水平拉出，带动两侧中轨','确认电源和数据线已拔，检查独立 IPMI 管理口、USB 口及其他外接线，解除机耳紧固件。握前把手水平拉出，观察左右中轨从外轨同步伸出，切勿用把手提起机箱。',0,'push',{...pull(.5),...both('extend',1)},55);
  add('沿中轨拉到检修止挡','继续水平拉出，内轨沿中轨滑行。左右锁舌卡入中轨前口后停手，切勿强拉。',0,'nest',pull(0),42);
  limit();
  add('升降台承托机箱','移动并调平升降台，让台面贴住机箱底部。确认支承可靠，再释放左右内轨。',0,'support',{'rail/support':1},44);
  release();
  add('沿中轨抽出两侧内轨','保持升降台承重，向外平移机箱，两侧内轨同时退出中轨前口。中轨仍留在机柜上。',0,'depart',feed(.25),30);
  add('移开机箱和升降台','确认两根内轨尾端均已脱离中轨，移开升降台，给两侧空载中轨留出操作空间。',0,'clear',feed(0),26);
  for(const d of xe){
   const side=sideName(d);
   add(side+'中轨 · 上压后端锁片','从机柜内侧找到空载中轨后端的弹簧锁片，向上压住使锁爪离开外轨止挡。',d,'lock',slideFlags(d,'lock'),8);
   add('收回'+side+'中轨','按住锁片起推，越过止挡后松开。沿导槽将空载中轨完全收回外轨，手指避开滚珠。',d,'extend',{...slideFlags(d,'extend',0),...slideFlags(d,'lock',0)},18);
  }
  for(const d of xe)inner(d,false);
  for(const d of xe)outer(d,false);
 }
 const id=install?'rack-in':'rack-out';
 lesson(id,install?'安装导轨与上架':'下架与拆卸导轨','cover-1',install?'42U 机柜 · 内轨、外轨与双侧入轨':'升降台承托、双侧解锁与拆轨',compactRailSteps(steps,install),{railLab:true,rack:true,extended:false,flags:intact});
 lessons.get(id).rawSteps=steps;
}
railCourse(true);railCourse(false);
function mountingKit(root,chassis,frame,shell){
 const inner=buildInnerSlides(cutGroups.get('shell')),outer=buildOuterSlides(frame);
 for(const d of xe){Fo(inner.nodes[d].base);Fo(outer.nodes[d].base)}
 const support=Xe(root),step=kt(0x466078,.43,.39),pad=kt(0x33424e,.06,.8);
 for(const d of xe){
  C(support,step,d*162,-13,0,48,24,718,2);
  C(support,pad,d*162,-.8,0,49,1.6,705);
  C(support,0xd2aa41,d*162,-14,360,41,13,1.2);
  C(support,step,0,-35,d*244,381,19,58,2.1);
  C(support,0x344956,0,-48,d*244,366,8,56,1.2);
 }
 // Scissor table and caster frame at the service height.
 const deck=rackFloor+34-16;
 const rise=(-47-(deck+56))/4; // two pairs of arms, from the upper pad to the caster frame
 C(support,step,0,-20,0,390,12,652,2.5);
 C(support,step,0,deck+42,0,382,24,728,2);
 for(const d of xe){
   for(const dir of xe){
    for(const layer of [0,1]){
     const y=-47-rise*(1+2*layer);
     const arm=C(support,dir<0?0x9a7324:0xce9224,d*(155+13*dir),y,0,16,35,2*Math.hypot(rise,291),3);
     arm.rotation.x=dir*Math.atan2(rise,291);
     yt(support,Gn,178*d,y,0,15,37,'x',16);
    }
    yt(support,Gn,d*154,deck+16,dir*319,34,28,'x',20);
    yt(support,zo,d*154,deck+16,dir*319,18,34,'x',14);
    yt(support,step,d*154,deck+16,dir*319,6,38,'x',10);
   }
 }
 Fo(support);
 const pivots=Xe(root),make=(k,duration)=>{
  joint(pivots,k,0,0,0,()=>{});joints.get(k).duration=duration;
 };
 for(const d of xe)for(const name of slideFields)make(slideKey(d,name),
   name.startsWith('bolt')?1.1:name==='lock'?.42:name==='front'||name==='stow'||name==='extend'?1.32:.86);
 for(const k of ['feed','pull','support','release','cross'])make('rail/'+k,k==='pull'?2.64:k==='feed'?2.48:.63);
 for(const name of ['overview','approach','enter','engage','nest','push','flush','depart','clear'])target(root,'rail/'+name,0,0,0);
 for(const d of xe)for(const name of ['catch','shuttle'])target(root,slideKey(d,name),0,0,0);
 const value=k=>joints.get(k).t;
 function pose(state,ext,manualRelease=state.railRelease||0){
  const active=state.railLab,install=state.lesson==='rack-in';
  const draw=active?value('rail/pull'):1-ext;
  const pull=active?(Ze(draw,0,.5)+Ze(draw,.5,1))*.5:draw;
  const feed=active?value('rail/feed'):1;
  // Each travel segment stops at its own physical endpoint. The short crossing
  // stroke keeps the two levers down until both shoulders have passed the lip.
  const cross=active?Ze(value('rail/cross'),0,1):0;
  const inlet=feed<.25?fi.lerp(1153,1041,Ze(feed,0,.25)):
    feed<.46?fi.lerp(1041,959,Ze(feed,.25,.46)):fi.lerp(959,740,Ze(feed,.46,1));
  const bypass=install?-34*(1-2*Math.min(.5,pull)):34*Ze(feed,.46,1);
  const z=chassis.position.z=inlet-740*pull+cross*bypass;
  support.visible=!!active;
  support.position.set(0,0,Math.max(z,740)+
   (install?pull*290:290*(1-Ze(value('rail/support'),0,1))));
  const held=active?Ze(value('rail/release'),0,1):Number(manualRelease);
  const riding=active&&cross>0?1-Ze(cross,.76,1):0;
  const ramp=active&&install&&z>740?Ze(z,740,745)*(1-Ze(z,748,767)):
    Ze(z,709,727)*(1-Ze(z,736,740));
  const release=Math.max(held,riding,ramp);
  for(const d of xe){
   const v=(k,defaultV=1)=>{
    const j=joints.get(slideKey(d,k));
    return active?driverStroke(j,j.t):defaultV;
   };
   inner(d,v('align'),v('slide'),v('bolt1'),v('bolt2'),release);
   const extension=feed===1?Math.min(1,z/370):v('extend',ext);
   outer(d,v('lock',0),v('stow'),v('front'),v('reach'),v('rear'),extension,z);
   const i=inner.points(d),o=outer.points(d);
   const lever=[i.release[0],i.release[1],i.release[2]+z];
   for(const [k,b] of [['catch',[d*222.18,88.5,o.mouth[2]+5]],['shuttle',o.shuttle]])targets.get(slideKey(d,k)).point.set(...b);
   if(!active){
    if(d===1)for(const k of ['release','cross']){const m=targets.get('rail/'+k);m.g=root;m.point.set(...lever)}
    continue;
   }
   for(const k of slideFields){
    const b=k==='front'||k==='rear'?o[k+'Hooks'][1]:k==='reach'?[d*235.22,o.reach[1],o.reach[2]+10]:
      k==='lock'||k==='stow'||k==='extend'?o[k]:i[k];
    const anchor=targets.get(slideKey(d,k));anchor.g=root;anchor.point.set(...b);
    if(['align','slide','bolt1','bolt2'].includes(k))anchor.point.z+=z;
   }
   if(d===1){
    const set=(k,p)=>{const m=targets.get('rail/'+k);m.g=root;m.point.set(...p)};
    set('overview',[-244,246,350]);set('release',lever);set('cross',lever);
    for(const k of ['approach','enter','engage','depart','clear'])set(k,[i.rear[0],i.rear[1],i.rear[2]+z+8]);
    for(const k of ['push','nest','flush'])set(k,[231.16,120,401.72+z]);
    set('support',[162,-14,support.position.z+360]);
   }
  }
 }
 return {pose,inner,outer};
}
// The empty hook window and countersinks have no triangles at their centre.
// Intersect the outer face before a pick can reach a cable inside the chassis.
function openRailSeat(state,op,pick){
 if(!op.side||state.flags[op.key]||!['align','bolt1','bolt2'].includes(op.mode))return false;
 const mark=targets.get(op.key),ray=pick.hitRay(),dx=ray.direction.x;
 if(!mark||op.side*dx>-.12)return false;
 const seat=mark.g.localToWorld(mark.point.clone());
 const t=(seat.x-ray.origin.x)/dx;
 if(t<=0||t>pick.hitDistance()+.4)return false;
 const hit=ray.at(t,new I()).sub(seat);
 return op.mode==='align'?Math.abs(hit.y)<=4.25&&Math.abs(hit.z)<=5.4:Math.hypot(hit.y,hit.z)<=4.54;
}
function rackLessonCamera(a,box){
 const {mode:k,side:d}=a,m=targets.get(a.key);
 const p=m.g.localToWorld(m.point.clone());
 const frame=(x,y,z,yaw,tilt,dx=0,dy=0,dz=0)=>{
  box.setFromCenterAndSize(p.add(new I(dx,dy,dz)),new I(x,y,z));return {yaw:on(yaw),tilt:on(tilt)};
 };
 if(k==='overview')return frame(620,2020,2030,25,14,244,-156,115);
 if(k==='align')return frame(110,81,705,76*d,20,-d*26,0,-48);
 if(k==='slide')return frame(95,72,170,74*d,17,-d*11,0,-34);
 if(k.startsWith('bolt'))return frame(49,52,63,77*d,18);
 if(k==='lock')return frame(60,49,93,-78*d,14,0,1,7);
 if(k==='stow'||k==='extend')return frame(92,89,485,-63*d,22,0,0,p.z>500?-186:176);
 if(k==='front')return frame(172,144,124,-14*d,19,0,-14,12);
 if(k==='reach')return {...frame(98,96,225,55*d,22,0,0,re.lesson==='rack-in'?-42:42),fov:43};
 if(k==='rear')return frame(107,124,109,-167*d,18,0,-18,-2);
 if(k==='shuttle')return frame(66,63,108,-84*d,40,0,17,-25);
 if(k==='catch')return frame(61,60,132,83*d,13,0,-1,-33);
 if(k==='release'||k==='cross')return frame(62,60,145,83,12,0,-4,-27);
 if(k==='approach'||k==='clear')return frame(140,110,326,73,19,0,0,k==='clear'?57:-57);
 if(k==='enter')return frame(94,87,189,77,17,0,0,-34);
 if(k==='engage'||k==='depart')return frame(190,163,505,78,17,0,0,k==='engage'?-71:149);
 if(k==='nest')return frame(420,305,1020,66,18,-171,-18,p.z>950?-420:-125);
 if(k==='push')return frame(570,357,1115,re.lesson==='rack-out'?30:53,19,-230,-18,p.z>675?-460:-106);
 if(k==='support')return frame(560,224,407,37,10,-162,72,-176);
 if(k==='flush')return frame(135,211,135,12,20,-12,-7,-33);
 return frame(594,380,1530,53,19,-232,-18,p.z>675?-674:-14);
}
