const act=actionOp;
const disconnected=Object.fromEntries([1,2,3,4].map(i=>['ac/'+i,1]));
function opening(){
 const releaseText=({labels=true,exploded,blocked}={})=>{
  if(exploded)return '按 X 合并视图后，再操作上盖前缘的左右圆钮。';
  if(blocked)return blocked;
  return '双手同时按住上盖前缘的左右圆钮，让锁舌退出方孔。'+
   (labels?'点任一定位环或下方的操作按钮，演示双手操作。':
    '定位环已隐藏。按 L 显示定位环，或点下方的「同时按住两个释放按钮」。');
 };
 const bolt=(d,off)=>act((off?'卸下':'装回')+(d<0?'左侧':'右侧')+'上盖螺钉','面向机头，找到上盖侧面的固定孔。'+(off?'用十字起子逆时针旋出螺钉，收好备用。':'用原螺钉顺时针旋紧，勿强行拉平盖板。'),'lid/bolt'+d,{['lid/bolt'+d]:+off});
 define('cover-1',[
  bolt(-1,true),bolt(1,true),
  {...act('同时按住两个释放按钮',releaseText(),'lid/release',{'lid/release':1,'lid/release2':1}),liveText:releaseText},
  act('按住双钮，向机尾滑开','两边同步平推，锁舌滑出固定边后再松开双钮。遇阻先检查两侧螺钉和按钮。','lid/track',{'lid/slide':1,'lid/release':0,'lid/release2':0}),
  act('抬起上盖','确认两边导向槽均已脱开，托住盖板两侧，先竖直抬起，再移到平整台面。','lid/slide',{},1)
 ],[
  act('检查风道和紧固件','逐区复查插头、锁扣和紧固件。所有电缆低于盖板，无遗落的工具、螺钉或防尘帽。','lid/home'),
  act('落下盖板','让上盖略向机尾错开。两侧导向槽对准机箱折边，双手平稳放下。','lid/home',{},-1),
  act('推回上盖并检查双扣','沿导轨向机头平推，两侧锁舌会自动弹入方孔，无需按下按钮。检查前缘贴平，若一侧松动，重新对准导向槽。','lid/track',{'lid/slide':0}),
  bolt(1,false),bolt(-1,false)
 ]);
}
// The first return step stops at the guide entrance. The following press seats the part.
function presentToSlot(id){return {[id+'/seat']:1}}
function pressToStop(id){return {[id+'/seat']:0}}
function fanOps(i){
 const id='fan-'+i,k=id+'/release';
 define(id,[
  act('核对风扇 '+i,'确认扇叶已经停转。按中梁黄色箭头核对气流朝向机尾，找到风扇两侧的浅色锁片，不要把手指伸入叶轮。',id+'/grip'),
  act('捏住两侧释放片','拇指和手指放在风扇两边的浅色释放片上，同时向内捏住。另一手从下缘托住框体。',k,{[k]:1,[k+'2']:1}),
  act('提离风扇座 '+i,'沿导向槽向上抬起风扇，脱离底部盲插接口后松开释放杆。线束和插座留在风扇架内。',id+'/grip',{[k]:0,[k+'2']:0},1)
 ],[
  act('对齐底部盲插接口','核对风扇型号，保持原来的进排风方向。让底部灰色接头对正座口，两侧滑块同时进入导向槽。',id+'/seat',presentToSlot(id)),
  act('放回风扇 '+i+' 并检查锁片','只按压外框上沿，沿导向槽压到底，两侧锁片会自动扣紧。确认与相邻风扇等高，轻提不松脱。',id+'/seat',pressToStop(id),-1)
 ]);
}
function bridgeCards(i){
 const first=Math.floor((i-1)/3)*2+1;
 return ['gpu-'+first,'gpu-'+(first+1)];
}
function gpuRefitBolt(a){return !a.remove&&a.part.startsWith('gpu-')&&a.key?.startsWith(a.part+'/bolt')}
// A user may stop after unplugging a seated card or removing just one
// screw. Refitting a bridge turns that partial removal into a return.
function resumeSeatedGpu(id,cursor,flags){
 const pr=procedures.get(id);
 if(!cursor[id]||cursor[id]>=pr.split)return;
 const next=pr.ops.find(a=>!a.remove&&flags[a.key]&&(gpuRefitBolt(a)||a.key===id+'/plug'||a.key===id+'/clip'));
 if(next)cursor[id]=next.index;
}
function bridgeOps(i){
 const id='bridge-'+i,title=linkName(i);
 define(id,[
  act('核对 '+title,'从机尾依次为 A、B、C。记录对应的一对卡与桥位，先释放桥接，再拔任一张卡。',id+'/grip'),
  act('取下桥 '+bridgeKey[(i-1)%3],'握桥体两侧，同步向上拔，放在防静电垫上。临时拆桥时勿碰在位卡的触点。取出板卡存放时，在工作台盖回保护盖。',id+'/grip',{},1)
 ],[
  act('对齐 '+title,'确认两卡同属一个 CPU 域并已插到底。新装的卡暂不锁紧挡板螺钉。检查两侧触点均无保护盖、无异物。',id+'/seat',presentToSlot(id)),
  act('两端同时压入桥体','对正同一行触点。两端平稳压入，检查桥体水平贴合，不跨到另一对卡。',id+'/seat',pressToStop(id),-1),
  act('复核桥 '+bridgeKey[(i-1)%3],'检查桥体两边无缝隙。每对 H100 装齐三片桥后，再锁紧新装卡的 PCIe 挡板螺钉。',id+'/grip')
 ]);
}
function gpuOps(i){
 const id='gpu-'+i,clip=id+'/clip',plug=id+'/plug',slot=i<5?i:i+4;
 const fastener=(d,open)=>act((open?'卸下':'装回')+'挡板螺钉 '+(d<0?'A':'B'),'本例双宽挡板有两个固定点。'+(open?'托住板卡，使用匹配的十字起子逆时针旋出，按孔位收纳。':'确认三片 NVLink 桥已装齐，挡板贴合且孔位对正，再顺时针固定，避免过紧。'),id+'/bolt'+d,{[id+'/bolt'+d]:+open});
 define(id,[
  act('按下 16 针插头锁舌','核实交流供电已断开。记录 GPU '+i+' 供电走向，握住插头外壳，压下侧面锁舌。',clip,{[clip]:1}),
  act('拔出 H100 供电线','沿短边接口轴线朝机头退出插头，握壳不拽线。插头离座后让线束避开拔卡路径。',plug,{[plug]:1,[clip]:0}),
  fastener(-1,true),fastener(1,true),
  act('托住两端取出 H100','握两端金属外壳，垂直拔离 S'+slot+'，金手指完全出槽后再避让机尾横梁。将板卡平放在防静电垫上。',id+'/body',{},1),
  ...gpuCapKeys(i).map(key=>nvCapAction(key,true))
 ],[
  ...gpuCapKeys(i).map(key=>nvCapAction(key,false)),
  act('核对 H100 金手指','检查板边两侧的镀金触点，靠挡板的短段与长段之间有定位缺口。不要用手触摸触点。',id+'/fingers'),
  act('对正 S'+slot+' 与后窗','挡板下舌对准机尾开口，金手指缺口正对插槽定位键。确认辅助电源线已避让。',id+'/seat',presentToSlot(id)),
  act('垂直插回 H100','扶住两端同时下压，挡板与机箱贴合后停止。切勿靠螺钉强拉就位。',id+'/seat',pressToStop(id),-1),
  act('检查插卡深度','轻扶卡尾，确认两端均已插到底，两枚下舌已滑入导槽，挡板上沿平贴。暂不拧紧螺钉，先装齐这一对卡的三片 NVLink 桥。',id+'/depth'),
  fastener(1,false),fastener(-1,false),
  act('插入原 16 针线束','核对原线标与防呆方向，保持线缆平直，将 12+4 针插头沿轴线推到底。',plug,{[plug]:0}),
  act('检查卡扣和插缝','确认锁舌回弹，接合面无可见间隙。避开散热器和盖板，不让线束在插头根部侧拉。',clip,{[clip]:0})
 ]);
}
opening();
for(let i=1;i<=8;i++){gpuOps(i);fanOps(i)}
for(let i=1;i<=12;i++)bridgeOps(i);
const safety=[
 act('确认系统完全关机','本课按断电维护流程演示。先正常关闭操作系统，等待停机，核对设备编号并记录端口。待机电源仍可能存在。'),
 powerDemo(),
 act('检查断电与防静电','逐一确认四个交流入口均为空，风扇已停，等待部件冷却。戴好接地防静电腕带，准备防静电垫。')
].map((a,i)=>({...a,part:'cover-1',remove:true,safety:true,
  returnLabel:['返回关机确认','返回交流电源线','返回断电与防静电检查'][i],
  reminder:['本步先确认操作系统已关机，设备已停机。','本步要断开四路交流电源。请握住电源线插头，暂时保留电源模块。','本步要检查四个交流入口、风扇停转和防静电措施。'][i]
}));
