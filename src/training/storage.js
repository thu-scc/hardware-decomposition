// MNL-2614 §3.4. The lab starts with the AC cables removed; safety owns their individual joints.
function storageOps(slot){
  const id='drive-'+(slot+1),sata=!isNvmeBay(slot),nvme=isNvmeBay(slot);
  const loaded=driveLoaded(slot),bay=String(slot).padStart(2,'0');
  const key=name=>id+'/'+name,button=key('release'),lever=key('handle'),slide=key('slide');
  const bench=key('bench'),face=key('face'),ssd=key('ssd');
  const bolt=(n,out)=>{
    const k=key('bolt'+n),corner=['左前','右后','右前','左后'][n-1];
    return act((out?'旋出':'装回')+'底部螺钉 '+n+' / 4',
      (out?'扶住 SSD，用匹配的十字起子逆时针旋出':'托住盘体，在标有 SATA 的孔位顺时针拧入')+
      corner+'侧的螺钉。'+(out?(n===4?'保持托架和盘体贴合，准备翻面。':'把螺钉放入零件盘，勿让盘体滑出。'):(n===4?'检查四颗螺钉均贴合，螺头不可高出导轨。':'保持盘体平整，避免过紧。')),out?k:k+'/hole',{[k]:+out});
  };
  const retain=(end,open)=>{
    const k=key('retainer'+end),front=end===1;
    return act((open?'向外掰开':'扣回')+(front?'左前':'左后')+'蓝色卡扣',
      '托住盘体，找到左轨靠近'+(front?'把手':'接口')+'的卡扣。'+
      (open?'从有斜纹的一端向外掰，使锁销退出侧孔。不要掰动金属导轨。':'对准盘体侧孔，向内按回卡扣，直到蓝色拨片与导轨贴合。'),k,{[k]:+open});
  };
  const checkText=state=>'面对机头，从左到右为 00–23 号。'+(!loaded?
      '这是一个'+(nvme?' U.2 免工具':' SATA ')+'空托架，内有导风占位件。记录编号，保留占位件和固定件以维持风道。':
      diskDescription(slot,state)+(nvme?'左轨有两枚蓝色卡扣。':'托架底部有四颗固定螺钉。')+'记录盘号和槽位。')+'确认已停机并断电。';
  define(id,[
    {...act('核对 '+bay+' 号盘位',checkText(),key('number')),liveText:checkText},
    act('按下托架释放钮','向机箱内按压'+(nvme?'黄色':'暗红色')+'释放钮。观察把手下端弹出，不要用工具撬动。',button,{[button]:1,[lever]:.34}),
    act('打开托架把手','松开释放钮，握把手向外转至打开位置。'+(!loaded?'让定位扣退出卡槽，空托架会向前退出少许。':sata?'托架向前退出少许，盘尾接口与背板分开。':'让定位扣退出机箱卡槽，U.2 接口与背板分开。'),lever,{[button]:0,[lever]:1,[slide]:1}),
    act('抽出 '+bay+' 号托架','握住打开的把手，另一手托住框体。沿上下导轨向机头平直拉出，避免横向摆动。',lever,{},1),
    ...(!loaded?[
      act('平放空托架','握住两侧金属导轨，将空托架移到工作区，让占位件凹面朝上。占位件和'+(nvme?'卡扣':'固定螺钉')+'随架保留。',bench,{[bench]:1})
    ]:sata?[
      act('将托架底面朝上','把托架移到防静电工作区。托住 SSD 翻转托架，找到两条金属折边上的四颗十字螺钉。',bench,{[bench]:1}),
      ...[1,2,3,4].map(i=>bolt(i,true)),
      act('扶住盘体翻回正面','一手托住盘体，另一手握住托架，把两者一起翻转至标签朝上。切勿让 SSD 滑出。',face,{[face]:1}),
      act('取下 SATA SSD','捏住 SSD 两侧，垂直提离托架。避开尾端两组金色触点，将硬盘放到防静电垫上。',ssd,{[ssd]:1})
    ]:[
     act('平放免工具托架','托住盘体，将托架移出机箱，在防静电工作区翻转。',bench,{[bench]:1}),
     act('辨认卡扣和定位柱','翻至标签朝上，把手朝向自己。左轨有前后两枚蓝色卡扣，右轨内侧有两根固定柱。',face,{[face]:1}),
     retain(1,true),retain(-1,true),
     act('取出 U.2 SSD','先抬起盘体左边，稍向左移，让右侧两孔脱离固定柱。再托住盘体提起，避开 U.2 触点。',ssd,{[ssd]:1})
    ])
  ],[
    ...(!loaded?[
      act('检查并转回空托架',(nvme?'确认带开窗的占位件已扣紧，两枚蓝色卡扣贴合导轨。':'确认占位件无松动，前后通风槽无遮挡。')+
        '将托架转回竖直，释放钮朝下。',bench,{[bench]:0})
    ]:sata?[
      act('辨认 SATA 接口方向','从盘底检查两个 L 形舌片，区分 7 针数据口和 15 针电源口。装入时标签朝上，连接器远离把手。',key('connector')),
      act('放入 '+bay+' 号盘的托架','沿两侧折边平稳放入 SSD。让四个底部螺孔对准托架的 SATA 孔位。',key('inspect'),{[ssd]:0}),
      act('扶稳后翻至底面','捏住托架与盘体一起翻转。检查四个孔均同心，不要靠螺钉强拉对位。',face,{[face]:0}),
      ...[1,2,3,4].map(i=>bolt(i,false)),
      act('将托架转回竖直','让接口朝向机箱深处，释放钮朝下，把手保持打开。将托架移到原盘位前方。',bench,{[bench]:0})
    ]:[
     act('核对 U.2 接口','从盘底看，两组宽触点之间的凸台上有 6 个细触点。让接口朝托架尾部，确认左轨两枚卡扣均已打开。',key('connector')),
     act('放入 U.2 SSD','标签朝上，左边略抬高。先将右侧两个孔斜套到固定柱上，再放平左边，让卡扣对准侧孔。',key('inspect'),{[ssd]:0}),
     retain(-1,false),retain(1,false),
     act('复核固定柱和卡扣','确认右侧两孔套住固定柱、左侧两枚卡扣均已扣紧。托稳盘体和托架，翻至底面。',face,{[face]:0}),
     act('让 U.2 盘竖直就位','转回原安装方向，让连接器朝向机箱深处，释放钮朝下。',bench,{[bench]:0})
    ]),
    act('对准 '+bay+' 号盘位','保持把手打开，核对盘位编号。托架上下导轨同时对齐。'+(!loaded?'将托架尾端朝向机箱内部。':sata?'确认插头和背板插座无异物。':'核对 U.2 盲插接口已对正。'),key('bay'),presentToSlot(id)),
    act('沿导轨推入托架','平托框体往机尾推。接近背板时把手会开始回收，此时停止推框体。遇阻先退出重新检查。',key('frame'),{[lever]:.46,...pressToStop(id)},-1),
    act('压合把手并检查锁定','向内压紧把手直到锁扣咬合，无需按释放钮。'+(loaded&&sata?'托架最后一段行程让 SATA 插头完全进入背板。':'')+'确认把手与相邻面板平齐，轻拉不松脱。',lever,{[lever]:0,[slide]:0})
  ]);
}
function supplyOps(i){
  const id='psu-'+i,h=id+'/handle',l=id+'/release',e=id+'/engage';
  define(id,[
    act('检查 AC '+i+' 插座','在机尾核对电源模块 '+i+' 和对应线号，确认交流线已拔出、模块已冷却。不要仅凭指示灯判断是否断电。',id+'/input'),
    act('提起电源拉环','将风扇护网外的金属拉环向外翻起，握住横杆。不要拉扯风扇护网。',h,{[h]:1}),
    act('按住电源释放片','将交流插座下方的暗红色释放片向模块内侧推，持续按住，使侧面的锁舌退回。',l,{[l]:1}),
    act('拉开盲插接口','保持释放片按下。沿导轨向机尾拉出一小段，让电源模块前端的金手指脱离配电插座。',h,{[e]:1}),
    act('抽出电源模块 '+i,'松开释放片，一手握拉环，另一手托住模块底部。沿导轨平稳抽出，不要拆开电源外壳。',h,{[l]:0},1)
  ],[
    act('核对电源型号与触点','核对替换件与原模块型号相同。本例为 PWS-2K08A-1R。检查板边触点及导向边无损伤。',id+'/pins'),
    act('对准电源仓 '+i,'铭牌朝上，触点朝机箱深处，交流入口朝向机尾。将两侧导轨对正原电源仓。',id+'/bay'),
    act('托住模块平推入仓','托稳底部，沿导轨平推至接近配电插座。遇阻先退出复查，不可左右扭动。',id+'/rail',{},-1),
    act('推到底并听锁扣回弹','按住金属边框沿导轨推到底，盲插接口接合后，侧面锁舌自动卡入。装回时无需拨动红色释放片。',e,{[e]:0}),
    act('检查锁定并收回拉环','检查电源 '+i+' 面板与相邻模块平齐。握住拉环轻拉，确认模块不会退出，再将拉环折回护网外侧。保持四路交流线断开。',h,{[h]:0})
  ]);
}
for(let slot=0;slot<24;slot++)storageOps(slot);
for(let i=1;i<=4;i++)supplyOps(i);
function driveAnchors(deck,ssd,id,nvme){
 const lid=nvme?7.91:.51,base=-6.32;
 const face=joints.get(id+'/face'),bench=joints.get(id+'/bench');
 const plate=x=>new I(x,0,-6);
 targets.set(id+'/face',{g:deck,get point(){return plate(face.t>.5?lid:base)}});
 targets.set(id+'/bench',{g:deck,get point(){return plate(bench.t>.5?base:lid)}});
 target(ssd,id+'/ssd',lid,0,0);
 target(ssd,id+'/inspect',lid,19,-1);
 target(ssd,id+'/connector',-3.39,14.65,-50.9);
}
// An SSD can be on the mat while its original carrier is in the chassis.
// The /ssd joint describes the disk. Only the carrier owns the bay cursor.
function looseSSD(s,id=s.selected){
 return !!id?.startsWith('drive-')&&!!s.flags[id+'/ssd'];
}
function diskPicked(s,id=s.selected){
 return looseSSD(s,id)&&s.selected===id&&s.benchMember===id+'/ssd';
}
function driveName(s,id){
 if(!looseSSD(s,id))return Dn(id);
 const slot=Number(id.slice(6))-1;
 return '盘位 '+String(slot).padStart(2,'0')+' · '+(isNvmeBay(slot)?'U.2':'SATA')+
  (diskPicked(s,id)?' SSD':' 空托架');
}
// Reuse the release, slide, fold and handle joints in their original order.
// With the disk absent there is nothing for a SATA screw to engage.
function emptyTrayStep(s,id,pr,i){
 const {ops,split}=pr,find=k=>ops.findIndex(a=>a.key===id+'/'+k);
 const back=k=>ops.findLastIndex(a=>a.key===id+'/'+k);
 const nvme=isNvmeBay(+id.slice(6)-1),bay=String(+id.slice(6)-1).padStart(2,'0');
 const lift=back('bench'),face=back('face');
 if(i===split||i===split+1)i=nvme?back('retainer-1'):face;
 if(!nvme&&i>find('bench')&&i<find('face'))i=find('face');
 if(!nvme&&i>face&&i<lift)i=lift;
 const op=ops[i],key=op.key.slice(id.length+1);
 const describe=(label,text,nextIndex)=>({...op,label,title:label,text,liveText:undefined,nextIndex});
 if(key==='number')return describe('核对 '+bay+' 号空托架','盘体留在防静电垫上，按编号找到原托架。');
 if(key==='release')return op;
 if(key==='handle')return describe(op.move?'抽出 '+bay+' 号空托架':op.label,
  op.move?'握住把手，沿导轨抽出空架，盘体留在桌面。':op.remove?'转开把手，让空架沿导轨退出少许。':'压合把手，确认空架锁定。盘体仍在防静电垫上。');
 if(key==='bench')return describe(op.remove?'平放空托架':'竖起空托架',
  op.remove?'将空托架放在操作垫上，盘体留在原处。':'转回竖直方向，释放钮朝下，把手保持打开。',
  op.remove?find('face'):undefined);
 if(key==='face')return describe(op.remove?'翻转空托架':'翻回空托架',
  '握住两侧金属导轨翻转空架，不移动桌上的硬盘。',op.remove?(nvme?i+1:split):lift);
 if(key.startsWith('retainer'))return describe(op.label,
  op.remove?'向外打开蓝色卡扣，为盘体留出空间。':'把蓝色卡扣收至与导轨贴合，防止推入时碰到相邻托架。',
  op.remove&&i+1===find('ssd')?split:undefined);
 if(key==='bay')return describe('对准 '+bay+' 号盘位','空架两侧同时对齐导轨，不要带入盘体或松散的螺钉。');
 return op;
}
function driveStep(s,id,pr,i){
 if(!looseSSD(s,id))return pr.ops[i];
 if((i===pr.split||i===pr.split+1)&&s.benchMember!==id+'/carrier')return pr.ops[i];
 return emptyTrayStep(s,id,pr,i);
}
// A direct disk action ends at the fastened carrier on the mat. A
// second, explicit action on that assembly can take it to the bay.
function drivePiecePlan(s){
 const id=s.selected;
 if(!looseSSD(s,id))return;
 const pr=procedures.get(id),{ops,split}=pr,i=s.cursor[id]||0;
 const ready=i===split||i===split+1,disk=diskPicked(s);
 const fit=disk&&ready,withdraw=i<split;
 const bay=String(+id.slice(6)-1).padStart(2,'0');
 const finish=fit?{label:'将 SSD 装入托架',message:bay+' 号 SSD 已固定在托架内，整架留在桌面。'}:
  withdraw?{label:'取出 '+bay+' 号空托架',message:'空托架已放到桌面。点击对应的 SSD 装入托架。'}:
  {label:'装回空托架',message:bay+' 号空托架已锁定，SSD 留在桌面。'};
 const q={...s,fastKey:null,benchChoice:null,benchMember:id+(fit?'/ssd':'/carrier')},log=new Map();
 const install=!withdraw;
 const turn=ops.findLastIndex(a=>a.key===id+'/bench');
 // A tilted tray or one already inside the guides must finish its current
 // motion before it can receive a disk on the mat.
 for(let n=0;n<ops.length;n++){
  const op=currentOp(q),reason=ov(q);
  if(reason)return {install,finish,reason};
  if(!op||op.part!==id||op.remove===install)break;
  applyBatchAction(q,op,log);
  if(fit&&q.cursor[id]===turn){
   q.cursor[id]=ops.findIndex(a=>a.key===id+'/bench')+1;
   return {next:q,log,install,finish};
  }
  if(!fit&&q.cursor[id]===(withdraw?split:0))return {next:q,log,install,finish};
 }
 return {install,finish,reason:'请先完成托架当前的动作。'};
}
function retrieveEmptyTrays(start,kind,ids){
 const q={...start},log=new Map();
 let changed=false;
 for(const id of ids){
  if(!looseSSD(q,id))continue;
  const pr=procedures.get(id),at=q.cursor[id]||0;
  if(at===pr.split||at===pr.split+1)continue;
  // If the handle is already opening, start at the next real stroke.
  // Reversing a partly returned empty carrier only needs the guide.
  if(!q.removed.has(id)){
   const lift=pr.ops.findIndex(a=>a.move===1);
   for(let i=at>pr.split?2:at;i<lift;i++)applyBatchAction(q,emptyTrayStep(q,id,pr,i),log);
  }
  restoreBenchPart(q,id,pr,log);
  changed=true;
 }
 if(!changed)return false;
 const next={cursor:q.cursor,flags:q.flags,removed:q.removed,selected:null,fastKey:null,cableEnd:null,
   patch:null,exploded:false,solo:false,table:true,batchKind:kind};
 if(we.stage.dataset.webgl!=='unavailable'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  rn({...next,busy:true,batchMotion:{before:re,install:false,log,table:true,refitDrives:kind}},false,true);
 }else{
  rn(next,false,true);
  deskBatch('back',kind);
 }
 return true;
}
function stagedCarrier(s){
 return s.step===null&&s.selected?.startsWith('drive-')&&s.benchPass===s.selected&&
  !s.driveCart&&onMat(s,s.selected);
}
function storageCamera(id,box,extension){
  const a=currentOp(re),k=a?.key,mark=targets.get(k);
  if(!mark||!k.startsWith(id+'/'))return null;
  const pos=key=>{const t=targets.get(id+'/'+key);return t.g.localToWorld(t.point.clone())};
  const fit=(p,x,y,z,yaw,tilt)=>{
    box.setFromCenterAndSize(p,new I(x,y,z));return {yaw:on(yaw),tilt:on(tilt)};
  };
  const key=k.slice(id.length+1),p=mark.g.localToWorld(mark.point.clone());
  if(id.startsWith('drive-')){
    const deck=joints.get(id+'/face').g;
    // Look past an open handle on the right without hiding the neighbouring drive.
    const closeAngle=[1,2,3].some(d=>{
      const right='drive-'+(+id.slice(6)+d);
      return !re.removed.has(right)&&re.flags[right+'/handle'];
    });
    const center=deck.localToWorld(new I(0,0,-8));
    if(key==='number')return fit(pos('bay').add(new I(0,8,0)),147,108,26,5,6);
    if(key==='release')return fit(p.add(new I(0,16,1)),77,78,26,8,6);
    // Free service turns the carrier upright in its own cell. Follow
    // the handle there until the alignment motion reaches the chassis.
    if(key==='bay'&&stagedCarrier(re))return fit(center,103,126,184,29,41);
    if(key==='bay'||key==='frame'){
      const pivot=pos('bay').lerp(deck.localToWorld(new I(0,0,20)),.55);
      return key==='frame'?fit(pivot,112,106,178,38,23):fit(pivot,111,110,223,closeAngle?13:49,28);
    }
    if(key==='bench'){
      if(benchStroke(re)||re.rack&&re.flags[id+'/bench'])return fit(center,119,75,155,24,54);
      // The open handle travels another 191 mm before the tray rolls flat.
      const side=Number(id.slice(6))<=12?1:-1;
      if(!joints.has(id+'/ssd')&&joints.get(id+'/bench').t>.5)
        return fit(center,116,66,148,26,51);
      return fit(pos('slide').add(new I(side*21.5,2,78)),154,116,364,36,41);
    }
    if(key==='inspect'&&looseSSD(re,id)){
      // The replacement is in its own mat pocket, sometimes a metre
      // away from the empty carrier. Frame the same body as the marker.
      return fit(pos('ssd'),108,51,140,isNvmeBay(Number(id.slice(6))-1)?-96:22,57);
    }
    if(key.startsWith('retainer'))return fit(center.lerp(p,.62),76,40,98,key.endsWith('-1')?-70:-110,39);
    if(isNvmeBay(Number(id.slice(6))-1)&&(key==='ssd'||key==='inspect')){
      return fit(center.add(new I(0,23,0)),104,76,128,-125,24);
    }
    if(key.includes('bolt')&&Th()?.demo)return fit(center,100,35,128,4,76);
    if(key.includes('bolt')){
      const sign=mark.g===deck?mark.point.y:mark.g.position.y;
      return fit(center.lerp(p,.71),66,26,78,sign<0?15:-15,68);
    }
    if(key==='connector'){
      const drive=targets.get(id+'/ssd').g;
      const nvme=isNvmeBay(Number(id.slice(6))-1);
      const plug=drive.localToWorld(new I(-3,-4.8,-48));
      return nvme?fit(plug,42,18,19,180,-41):fit(plug,66,24,28,184,-26);
    }
    if(key==='inspect')return fit(center.lerp(pos('ssd'),.48),112,89,154,49,26);
    if(key==='face'||key==='ssd'){
      const pivot=center.lerp(pos('ssd'),.50);
      if(key==='face'&&isNvmeBay(Number(id.slice(6))-1)&&joints.get(id+'/face').t>.5)return fit(pivot,121,84,151,-52,33);
      return fit(pivot,121,84,151,22,key==='face'?63:43);
    }
    if(key==='handle'&&a.move===1)return fit(pos('slide').add(new I(0,5,97)),102,118,265,42,20);
    if(key==='handle')return fit(pos('slide').add(new I(0,3,29)),101,113,83,closeAngle?7:35,15);
  }
  if(id.startsWith('psu-')){
    // See the inner supply from below the two hanging LC pairs.
    const inner=re.rack&&id==='psu-2';
    if(key==='rail'&&benchStroke(re))
      return fit(p,126,88,266,-24,59);
    // Keep the full stroke in frame and the S6 lead clear of the third bay.
    if((key==='handle'&&a.move===1)||key==='bay'||key==='rail')
      return fit(pos('bay').add(new I(0,8,-144)),128,94,267,re.rack&&id==='psu-1'?154:inner?203:212,inner?24:31);
    if(key==='pins')return fit(p.add(new I(-7,14,-100)),73,43,208,-43,54);
    if(key==='release')return fit(p.add(new I(10,10,0)),96,58,38,184,inner?0:9);
    return fit(pos('input').add(new I(15,-2,-8)),114,65,46,183,inner?0:7);
  }
  return null;
}
