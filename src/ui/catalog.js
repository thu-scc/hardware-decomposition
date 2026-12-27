const intakeNames=['左侧','中间','右侧'];
const Nr = [
  {kind:"main",name:"CPU 主板",count:1,spec:"H13DSG-O-CPU · Motherboard",description:"从机头朝机尾看，左侧是 CPU2，右侧是 CPU1。两颗 SP5 处理器各连 12 个 DDR5 插槽。后缘两排 8 针接口为 GPU 供电，PCIe 信号经黑色竖装 MCIO 插座和带金属罩的直角插座传输。",tip:"选中 CPU 主板后，在局部剖视中找到向机尾伸出的窄段。AIOM 与 JMCIO-RA1、RA2 位于这里。拆板前移开所有线束、风扇架、散热器、处理器、内存和插接件。十处孔位按主板手册图 2-1 标出，移动行程为教学示意。"},
  {kind:"daughter",name:"PCIe 扩展子板",count:1,spec:"AOM-PCIE5-418N-1-P · Daughterboard",description:!withRaid?"机尾上层子板承载 8 张 H100 和 S6 的 CX-7。S8 保留空槽挡板。两路 ×8 分别直连前置 00–01、02–03 号盘。":"机尾上层的独立子板承载 GPU、PCIe 网卡和阵列卡。直连型子板有 13 个物理槽位。1–4 接 CPU2，9–12 接 CPU1，本例 S6 接 CX-7，S8 接阵列卡，前置 NVMe 改由阵列卡接管。物理槽数不代表可同时使用的通道数。",tip:"拔下 16 根 GPU 排线和 43 号待机线的子板端，主板端保持连接。理开插头，卸下四颗螺钉，扳起机尾中央锁柄。保持整板水平，沿前缘四根直柱垂直上提。托稳后拔下底面的 "+(withRaid?"20、09、10":"09")+" 号线的子板端。移走子板后可取放下方的 19 号整线和 GPU 供电线。"},

  {kind:"battery",name:"主板纽扣电池",count:1,spec:"BT1 · CR2032 · 3 V",description:"卧装在 CPU 主板机尾侧的 BT1 电池座内。拆下上方的 PCIe 扩展子板后，才能拨动金属弹片。",tip:"先断开所有电源并做好防静电防护。捏住电池边缘，单独放入螺丝盘中标有 BT1 的格内。安装时正极朝上，右缘先入固定唇，再压下弹片侧。"},
  {
    kind: "cover",
    name: "机箱上盖",
    count: 1,
    spec: "4U · CSE-418G2TS",
    description:
      "上盖封闭机箱风道，让冷空气流经散热器和加速卡。训练开始后先关机，再逐路断开四个交流输入。",
    tip: "本例演示双按钮上盖。先拆两侧固定螺钉，同时按住前缘两个圆钮，向机尾滑开后再抬起。前舱短板的八处铆点保留在机箱上。",
  },
  {kind:"trim",name:"前面板盖",count:2,spec:"左侧控制面板 · 右侧标牌",
    description:"机头两个把手下方各有一块可独立取下的面盖。控制板和排线固定在机箱上。",tip:"卸下底端螺钉，沿机头方向取下盖板。回装时对正灯窗、按键和定位柱。"},
  {kind:"intake",name:"前进风网罩",count:3,spec:"独立蜂窝网 · 进风侧",
    description:"面向机头，硬盘托架上方有左、中、右三块独立网罩。每块都有自己的边框，可单独取下。",tip:"上方短板固定在机箱上。按下两处弹片，握住边框向外平拉。装回时对正插舌，平推至两侧自动扣紧。弹片、插舌和拆装顺序为教学示意。"},
  {kind:"cage",name:"前置硬盘笼",count:1,spec:"24 槽 · 上下导轨",
    description:"盘笼包含托架导轨、分隔片和前舱风道支撑。盘位编号与笼体一同移出。",tip:"先清空托架，移开三块网罩、背板支架和前面板线束。侧耳孔位与滑出路径为教学示意。"},
  {kind:"inlet",name:"进风温度传感器引线",count:1,spec:"FPB-TMP-004 · 四芯 · JIPMB1",
    description:"进风温度探头固定在背板支架上。四芯引线沿机箱左壁连接 CPU 主板外侧的 JIPMB1。旁边的 JIPMB2 留空。",
    tip:"只拔主板端时，握住白色插壳垂直拔起即可。要取走支架时，再清空走线路径，将松开的线头理回探头一侧。"},
  {kind:"bpframe",name:"硬盘背板支架",count:1,spec:"左右侧孔 · 四处底脚",
    description:"支架左上角是 FPB-TMP-004 进风温度传感器。四芯 I²C 线沿机箱左壁接到 CPU 主板的 JIPMB1，靠外侧。先从主板拔下这根线，再将其理回支架。",tip:"退出托架，移开风扇架和背板接线，握住插壳拔下测温线。卸下两侧和底部共六颗螺钉，连板取出。接线位置依实拍示意，线色不代表针序。"},
  {kind:"backplane",name:"硬盘背板",count:1,spec:withRaid?"24 口 · SAS 扩展背板（教学配置）":"BPN-NVME5-HS219N-S24 · 24 口",
    description:"正面有 24 个盘尾插座，背面为数据和供电接口。39、40 号接背板供电。"+(withRaid?"44 号接 NVMe 00–01。45 号的两支 ×4 接 SAS 扩展器的上行 A、B，由扩展器连接 SATA 02–23。主板 SATA 口留空。":"44、45 号各接两块 NVMe。41 号直连主板 SATA0–1，启用 20、21 号盘位。"),tip:"在防静电工作台上拆分。握住板边，不要拉扯插座或触碰端子。"},
  {
    kind:"fanframe",name:"系统风扇架",count:1,spec:"双排八位 · 可拆式金属风扇架",
    description:"前后两排各四个导槽，架底的金属夹座固定八只盲插座。隔板下缘的黑色护线圈保护延长线，FRONT 朝向硬盘。",
    tip:"先松两侧固定件，微抬整架，伸手到架下拔出 FAN1–8 主板端。风扇和 29–36 号线可随架移走。回装时保持微抬，先接回主板端再落架固定。整架移出、侧孔和定位销为教学示意。"
  },
  {
    kind: "fan",
    name: "系统风扇",
    count: 8,
    spec: "92 mm · FAN-0199L4-1 · 热插拔",
    description: "八个风扇模块为机箱送风。单个风扇故障时，其余风扇会提速补偿。",
    tip: "同时捏住风扇框两侧的浅色释放片，从下方轻托框体向上取出。装回前确认风扇架已放稳、下方盲插座已锁好。按压上沿，听到卡扣声再松手。",
  },
  {
    kind: "gpu",
    name: "H100 加速卡",
    count: 8,
    spec: "80 GB · 双宽 · 被动散热",
    description:
      "教学选配 NVIDIA H100 PCIe。每张卡通过 PCIe 5.0 ×16 直连处理器。无板载风扇，气流沿长轴穿过散热鳍片。上沿是三组 NVLink 触点，靠机头的短边是 16 针供电口。",
    tip: "先拆下这对卡的三片桥，断开 16 针供电并卸下两颗螺钉。托住两端垂直拔卡，离机存放时盖好三只保护盖。装回时先在防静电垫上取下护盖。两卡插到底后，先装齐三片 NVLink 桥，再锁紧 PCIe 挡板螺钉并接回供电。",
  },
  {kind:"bridge",name:"NVLink 桥",count:12,spec:"4 对 H100 · 每对 3 片",description:"同一对 GPU 的 A、B、C 三片桥从机尾向机头排列，分别跨接两卡对应触点。每对卡需装齐三片。面板字母为训练标记，实物按桥位辨认。",tip:"握住桥体两端，等力垂直上提。临时拆桥时勿碰在位卡的触点。离机存放要盖回保护盖，再装卡前在工作台取下。两卡插到底后，对齐桥位平行压入。装齐三片桥后再锁紧新装卡的 PCIe 挡板螺钉。"},
  {kind:"dimm",name:"DDR5 内存条",count:24,spec:"ECC RDIMM · 双路各 12 槽",description:"双路各有 12 个通道，每通道一槽。这里示范 24 条满配。从机头看，每颗处理器左边依次是 F1 至 A1，右边是 G1 至 L1。减少条数时参照双路通道表，建议两颗 CPU 对称插装。",tip:"捏住板边，两端释放扣都打开后才能向上拔。插回前核对偏心缺口，双手按压两端，复查锁扣回位。"},
  {
    kind: "cpu",
    name: "CPU",
    count: 2,
    spec: "AMD EPYC 9004 / 9005 · SP5",
    description:
      "双路 SP5。本例为 EPYC 9004（Zen 4）。使用 9005（Zen 5）前核对主板为 2.x 版及相应 BIOS 支持。",
    tip: "用 T20 工具松开压框上的单颗固定螺钉，扶稳弹簧导轨框。只握载架提手，勿碰插座触点。",
  },
  {
    kind: "sink",
    name: "CPU 散热器",
    count: 2,
    spec: "主动式 · SNK-P0084AP4",
    description:
      "底座贴合 CPU 顶盖，将热量传至鳍片。拆 CPU 前，先拆下同编号的散热器。",
    tip: "拔下风扇线，按 6 → 1 的顺序逐颗松开六颗螺钉。装回前清除旧硅脂，按要求重新涂布。",
  },
  {
    kind: "nic",
    name: "ConnectX-7 网卡",
    count: 1,
    spec: "CX-7 · 单口 OSFP · PCIe ×16",
    description:
      "MCX75310AAS-NEAT。半高半长 PCB 配全高挡板，一个 OSFP 笼口。卡端支持 NDR / 400GbE，本例 S6 "+(withRaid?"接入 PCIe 5.0 ×16":"仅接 A 路 ×8，B 路让给前置 NVMe")+"，实际带宽受协商速率和通道数限制。",
    tip: "先解锁 OSFP 拉环并沿端口轴线取出线缆组件，再卸下挡板螺钉。握住板卡边缘拔出，避开金手指和端口内的触点。",
  },
  {kind:"raid",name:"三模阵列卡",count:1,spec:"MegaRAID 9560-16i · S8 · PCIe 4.0 ×8",
   description:"教学改线方案。原厂默认提供 4 路前置 NVMe 和 2 路 SATA。这里把直连 NVMe 的两组 ×8 改接 S6 B 和 S8 A，分别用 10、20 号线。19 号 AIOM 排线保持不变。J17 接 00、01 两块 U.2，J18 以两路 ×4 上联 SAS 扩展器，接入 02–23 共 22 块 SATA。主板 SATA 口留空。NVMe 和 SATA 分属不同盘组。",
   tip:"仅更换阵列卡时，拔下 J17 和 J18 即可。背板端和风扇架留在原位。核对卡、背板、固件和 U.2 适配线的侧带信号。本例仅演示物理接法，未经整机兼容性验证。"},
  {kind:"ocp",name:"OCP 双口光纤网卡",count:1,spec:"AOC-A25G-i2SM · 2 × 25GbE SFP28",description:"教学选配。机尾下层中央的 AIOM / OCP 3.0 SFF 网卡采用 Intel E810-XXVAM2，主机接口为 PCIe 4.0 ×8。每个 SFP28 笼内插一只 25GBASE-SR 光模块，连接一对水绿色 OM4 多模光纤。本例 19 号线从 P1-PCIe5A_VPP 接 JMCIO-RA1，RA2 留空。",tip:"松开蓝色手拧螺钉，沿导轨抽卡。模块和光纤可随卡移动，注意留足线长。单独取模块时，先拔下该口 LC 再翻开拉环。装回时也可先在桌上合好拉环、接上光纤，再将模块推入笼中。不要直视光口。"},
  {
    kind: "psu",
    name: "电源模块",
    count: 4,
    spec: "最高 2000 W / 模块 · 热插拔",
    description:
      "四个后置电源模块为系统提供冗余供电。单模块最大输出功率取决于输入电压。",
    tip: "确认电源线已拔下，按住红色释放片，拉动把手并托住模块底部。装回时沿导轨推到底，锁舌会自动卡入。轻拉检查后收回把手。",
  },
  {
    kind: "drive",
    name: "硬盘托架",
    count: 24,
    spec: "前置 2.5 英寸 · 热插拔",
    description:
      withRaid?"默认配置中，00、01 号位装 U.2 NVMe，02–23 号位装 SATA SSD。主板 SATA 口留空。":"默认配置中，00–03 号位装 U.2 NVMe，20、21 号位装 SATA SSD。其余 18 个托架内保留导风占位件。",
    tip: "核对盘位后按释放钮，等把手弹出再平直抽拉。取出 U.2 盘时向外掰开左侧两枚蓝色卡扣，取出 SATA 盘时卸下托架底部四颗螺钉。复位时先推托架，再合上把手。",
  },
].filter(e=>withRaid||e.kind!=="raid");
function es(n) {
  return Nr.find((t) => n.startsWith(`${t.kind}-`));
}
function Dn(n) {
  if(n.startsWith('jumper-'))return n==='jumper-1'?'COM 串口排线和插座':'VGA 视频短线和插座';
  if(n.startsWith('lead-'))return deskCords.get(n).name;
  if(n.startsWith('intake-'))return intakeNames[Number(n.slice(7))-1]+'前进风网罩';
  if(n.startsWith('trim-'))return n==='trim-1'?'左侧控制面板盖':'右侧标牌盖';
  if(n.startsWith('blank-'))return 'S'+blankHomes[Number(n.slice(6))-1][2]+' 空槽挡板';
  if(n.startsWith("drive-")){const slot=+n.split('-')[1]-1;return '盘位 '+String(slot).padStart(2,'0')+' · '+(isNvmeBay(slot)?'U.2':'SATA')+(driveLoaded(slot)?(isNvmeBay(slot)?' NVMe SSD':' SSD'):' 空托架')}
  if(n.startsWith("wire-"))return leadName(+n.split("-")[1]);
  if(n.startsWith("dimm-"))return dimmName(+n.split("-")[1]);
  if(n.startsWith("bridge-"))return linkName(+n.split("-")[1]);
  const { name: t, count: e } = es(n);
  return e === 1 ? t : `${t} ${n.split("-")[1]}`;
}
