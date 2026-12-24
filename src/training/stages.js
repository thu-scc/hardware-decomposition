const act=actionOp;
const disconnected=Object.fromEntries([1,2,3,4].map(i=>['ac/'+i,1]));
function opening(){
 const bolt=(d,off)=>act((off?'卸下':'装回')+(d<0?'左侧':'右侧')+'上盖螺钉','面向机头，找到上盖侧面的固定孔。'+(off?'用十字起子逆时针旋出螺钉，收好备用。':'用原螺钉顺时针旋紧，勿强行拉平盖板。'),'lid/bolt'+d,{['lid/bolt'+d]:+off});
 define('cover-1',[
  bolt(-1,true),bolt(1,true),
  act('同时按住两个释放按钮','双手同时按住上盖前缘的左右圆钮，让锁舌退出方孔。点击任一环演示双手操作。','lid/release',{'lid/release':1,'lid/release2':1}),
  act('按住双钮，向机尾滑开','两边同步平推，锁舌滑出固定边后再松开双钮。遇阻先检查两侧螺钉和按钮。','lid/track',{'lid/slide':1,'lid/release':0,'lid/release2':0}),
  act('抬起上盖','确认两边导向槽均已脱开，托住盖板两侧，先竖直抬起，再移到平整台面。','lid/slide',{},1)
 ],[
  act('检查风道和紧固件','逐区复查插头、锁扣和紧固件。所有电缆低于盖板，无遗落的工具、螺钉或防尘帽。','lid/home'),
  act('落下盖板','让上盖略向机尾错开。两侧导向槽对准机箱折边，双手平稳放下。','lid/home',{},-1),
  act('向机头推至双扣卡入','沿导轨向机头平推。锁舌越过固定边后应弹入方孔，两个按钮随之回弹。','lid/track',{'lid/slide':0}),
  act('复查两个按钮和前缘','确认两钮都已回弹、前缘贴平。轻推上盖，若一侧松动，重新对准导向槽。','lid/release'),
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
  act('放回风扇 '+i,'沿导向槽向下放到底，只按压外框上沿。锁片应在就位时回弹。',id+'/seat',pressToStop(id),-1),
  act('复查两侧释放片','确认模块与相邻风扇等高，轻提不松脱。不要以扇叶作为受力点。',k)
 ]);
}
function bridgeOps(i){
 const id='bridge-'+i,title=linkName(i),[a,b]=nvCapKeys(i);
 define(id,[
  act('核对 '+title,'从机尾依次为 A、B、C。记录对应的一对卡与桥位，先释放桥接，再拔任一张卡。',id+'/grip'),
  act('取下桥 '+bridgeKey[(i-1)%3],'握桥体两侧，同步向上拔，避免对单侧触点施加杠杆力。放在防静电垫上。',id+'/grip',{},1),
  nvCapAction(a,true),nvCapAction(b,true)
 ],[
  nvCapAction(b,false),nvCapAction(a,false),
  act('对齐 '+title,'确认两卡同属一个 CPU 域，挡板已锁好。检查两个桥接口均无保护帽、无异物。',id+'/seat',presentToSlot(id)),
  act('两端同时压入桥体','对正同一行触点。两端平稳压入，检查桥体水平贴合，不跨到另一对卡。',id+'/seat',pressToStop(id),-1),
  act('复核桥 '+bridgeKey[(i-1)%3],'检查桥体两边无缝隙。每对 H100 使用三片桥，全部装齐后再合盖。',id+'/grip')
 ]);
}
function gpuOps(i){
 const id='gpu-'+i,clip=id+'/clip',plug=id+'/plug',slot=i<5?i:i+4;
 const fastener=(d,open)=>act((open?'卸下':'装回')+'挡板螺钉 '+(d<0?'A':'B'),'本例双宽挡板有两个固定点。'+(open?'托住板卡，使用匹配的十字起子逆时针旋出，按孔位收纳。':'先确认挡板贴合且孔位对正，再顺时针固定，避免过紧。'),id+'/bolt'+d,{[id+'/bolt'+d]:+open});
 define(id,[
  act('按下 16 针插头锁舌','确认三片桥均已移除。记录 GPU '+i+' 供电走向，握住插头外壳，压下侧面锁舌。',clip,{[clip]:1}),
  act('拔出 H100 供电线','沿短边接口轴线朝机头退出插头，握壳不拽线。插头离座后让线束避开拔卡路径。',plug,{[plug]:1,[clip]:0}),
  fastener(-1,true),fastener(1,true),
  act('托住两端取出 H100','握两端金属外壳，垂直拔离 S'+slot+'，金手指完全出槽后再避让机尾横梁。',id+'/body',{},1)
 ],[
  act('核对 H100 金手指','检查板边两侧的镀金触点，靠挡板的短段与长段之间有定位缺口。不要用手触摸触点。',id+'/fingers'),
  act('对正 S'+slot+' 与后窗','挡板下舌对准机尾开口，金手指缺口正对插槽定位键。确认辅助电源线已避让。',id+'/seat',presentToSlot(id)),
  act('垂直插回 H100','扶住两端同时下压，挡板与机箱贴合后停止。切勿靠螺钉强拉就位。',id+'/seat',pressToStop(id),-1),
  act('检查插卡深度','轻扶卡尾，沿板边确认两端均已插到底。从后窗检查两枚下舌是否都已滑入导槽，挡板上沿应平贴，卡身不得倾斜。',id+'/depth'),
  fastener(1,false),fastener(-1,false),
  act('插入原 16 针线束','核对原线标与防呆方向，保持线缆平直，将 12+4 针插头沿轴线推到底。',plug,{[plug]:0}),
  act('检查卡扣和插缝','确认锁舌回弹，接合面无可见间隙。避开散热器和盖板，不让线束在插头根部侧拉。',clip)
 ]);
}
opening();
for(let i=1;i<=8;i++){gpuOps(i);fanOps(i)}
for(let i=1;i<=12;i++)bridgeOps(i);
const safety=[
 act('确认系统完全关机','先按正常流程关闭操作系统，等待停机，核对设备编号并记录端口。待机电源仍可能存在。'),
 ...[1,2,3,4].map(i=>act('断开 AC '+i+' 的供电端','沿机尾 AC '+i+' 线号找到对应配电端，在画面外的配电插座处断开。核实设备编号和线号，点击线标旁的圆环确认。','ac/label'+i,{['isolated/'+i]:1,['patch/ac'+i+'/far']:1})),
 ...[1,2,3,4].map(i=>act('拔出电源 '+i+' 的交流线','确认供电端已断开。握住 AC '+i+' 插头本体，解除线扣（如有），沿接口轴线向机尾拔出。','ac/'+i,{['ac/'+i]:1})),
 act('检查断电与防静电','逐一确认四个交流入口均为空，风扇已停，等待部件冷却。戴好接地防静电腕带，准备防静电垫。')
].map(a=>({...a,part:'cover-1',remove:true,safety:true}));
