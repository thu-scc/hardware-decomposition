(() => {
"use strict";
const { $r, Ca, Ci, De, Fe, Fg, Fr, Gs, I, Ic, Jc, Kt, Lc, Ni, Oe, Qa, Qt, Ri, Ro, Ti, Ug, Ui, Xt, Ye, Yf, Za, Zn, Zr, Zs, _s, ae, be, cf, fi, gn, gs, he, it, ja, jf, jg, js, ln, mn, vs, wn } = RackLabVendor;
const modelThumbs = {"main":"assets/thumbnails/main.127592ead6d0.webp","daughter":"assets/thumbnails/daughter.c59c555e4a10.webp","cover":"assets/thumbnails/cover.616cc8d12966.webp","brace":"assets/thumbnails/brace.bfe7e1183ef8.webp","trim":"assets/thumbnails/trim.bac08d290466.webp","intake":"assets/thumbnails/intake.28310ae1d67c.webp","cage":"assets/thumbnails/cage.e883e67e2af6.webp","bpframe":"assets/thumbnails/bpframe.32125b521d03.webp","backplane":"assets/thumbnails/backplane.a0f3339586bf.webp","fanframe":"assets/thumbnails/fanframe.5aa5b99c80c1.webp","fan":"assets/thumbnails/fan.949a28376cda.webp","gpu":"assets/thumbnails/gpu.dbf5ef58d754.webp","bridge":"assets/thumbnails/bridge.a53524d24309.webp","dimm":"assets/thumbnails/dimm.d27c81ff595d.webp","cpu":"assets/thumbnails/cpu.cd4c24fe9802.webp","sink":"assets/thumbnails/sink.010d7f410e94.webp","nic":"assets/thumbnails/nic.646aaa5df3c4.webp","blank":"assets/thumbnails/blank.04f66b4cfd39.webp","riser":"assets/thumbnails/riser.05ca26f3040d.webp","ocp":"assets/thumbnails/ocp.1bee9c969f42.webp","psu":"assets/thumbnails/psu.92afa1007f35.webp","drive":"assets/thumbnails/drive.127897a112a9.webp","wire":"assets/thumbnails/wire.434c2aa20a3c.webp","driveEmpty":"assets/thumbnails/driveEmpty.0e039c24cbca.webp","sataEmpty":"assets/thumbnails/sataEmpty.27500f763fa9.webp","sata":"assets/thumbnails/sata.8d1f0765660a.webp","power":"assets/thumbnails/power.d2806f3aabd7.webp","cooling":"assets/thumbnails/cooling.abbb5320a9d0.webp","panel":"assets/thumbnails/panel.e24e30530815.webp","storage":"assets/thumbnails/storage.f26052fafad8.webp","standby":"assets/thumbnails/standby.38d31405ef2c.webp","longMcio":"assets/thumbnails/longMcio.1a8654a2c2a5.webp","bpFeed":"assets/thumbnails/bpFeed.d4074b2a1741.webp","fanLoom":"assets/thumbnails/fanLoom.42bbda4f42f3.webp","battery":"assets/thumbnails/battery.a4e30dc22f02.webp"};
// RackLab / ui/catalog.js
function driveLoaded(slot){return slot===0||slot===1||(slot>=4&&slot<=11)||slot===20||slot===21}
const intakeNames=['左侧','中间','右侧'];
const Nr = [
  {kind:"main",name:"CPU 主板",count:1,spec:"H13DSG-O-CPU · Motherboard",description:"从机头朝机尾看，左侧是 CPU2，右侧是 CPU1。两颗 SP5 处理器各连 12 个 DDR5 插槽。后缘两排 8 针接口为 GPU 供电，PCIe 信号经黑色竖装 MCIO 插座和带金属罩的直角插座传输。",tip:"选中 CPU 主板后，在局部剖视中找到向机尾伸出的窄段。AIOM 与 JMCIO-RA1、RA2 位于这里。拆板前移开所有线束、风扇架、散热器、处理器、内存和插接件。十处孔位按主板手册图 2-1 标出，移动行程为教学示意。"},
  {kind:"daughter",name:"PCIe 扩展子板",count:1,spec:"AOM-PCIE5-418N-1-P · Daughterboard",description:"机尾上层的独立子板承载 GPU 与 PCIe 网卡。直连型子板有 13 个物理槽位。1–4 接 CPU2，9–12 接 CPU1，本例中央 6 号位使用 CX-7。物理槽数不代表可同时使用的通道数。",tip:"移开板面线束，卸下四颗螺钉，扳起机尾中央锁柄。保持整板水平，沿前缘四根直柱垂直上提。托稳后拔下底面的 09、10 号线。移走子板后才能操作下方的 19、20 号排线和 GPU 主板端供电线。"},

  {kind:"battery",name:"主板纽扣电池",count:1,spec:"BT1 · CR2032 · 3 V",description:"卧装在 CPU 主板机尾侧的 BT1 电池座内。拆下上方的 PCIe 扩展子板后，才能拨动金属弹片。",tip:"先断开所有电源并做好防静电防护。捏住电池边缘，单独放入螺丝盘右下角的 BT1 格。安装时正极朝上，右缘先入固定唇，再压下弹片侧。"},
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
    description:"面向机头，硬盘托架上方有左、中、右三块独立网罩。每块都有自己的边框，可单独取下。",tip:"上方短板固定在机箱上，直接按下所选网罩的两处弹片，握住边框向外平拉。弹片、插舌和拆装顺序为教学示意。"},
  {kind:"cage",name:"前置硬盘笼",count:1,spec:"24 槽 · 上下导轨",
    description:"盘笼包含托架导轨、分隔片和前舱风道支撑。盘位编号与笼体一同移出。",tip:"先清空托架，移开三块网罩、背板支架和前面板线束。侧耳孔位与滑出路径为教学示意。"},
  {kind:"bpframe",name:"硬盘背板支架",count:1,spec:"左右侧孔 · 四处底脚",
    description:"背板装在金属支架上。左右各一颗侧面螺钉和底部四颗螺钉将整套组件固定到底盘。",tip:"先抽出全排托架，移走背板接线和挡住操作路径的风扇架。连板取出，平放后再拆板上四颗螺钉。"},
  {kind:"backplane",name:"硬盘背板",count:1,spec:"BPN-NVME5-HS219N-S24 · 24 口",
    description:"正面有 24 个盘尾插座，背面为数据和供电接口。本例使用 39、40 号背板供电线和 41 号 SATA 信号线。",tip:"在防静电工作台上拆分。握住板边，不要拉扯插座或触碰端子。"},
  {
    kind:"fanframe",name:"系统风扇架",count:1,spec:"双排八位 · 可拆式金属风扇架",
    description:"前后两排各四个导槽，架底的金属夹座固定八只盲插座。隔板下缘有六只黑色护线圈，FRONT 朝向硬盘。",
    tip:"本例先移开八个风扇及 29–36 号线束，再松两侧固定件。侧孔数量与定位销按同系列照片示意，实机请核对固定方式。"
  },
  {
    kind: "fan",
    name: "系统风扇",
    count: 8,
    spec: "92 mm · FAN-0199L4-1 · 热插拔",
    description: "八个风扇模块为机箱送风。单个风扇故障时，其余风扇会提速补偿。",
    tip: "同时捏住风扇框两侧的浅色释放片，从下方轻托框体向上取出。装回时按压上沿，听到卡扣声再松手。",
  },
  {
    kind: "gpu",
    name: "H100 加速卡",
    count: 8,
    spec: "80 GB · 双宽 · 被动散热",
    description:
      "教学选配 NVIDIA H100 PCIe。每张卡通过 PCIe 5.0 ×16 直连处理器。无板载风扇，气流沿长轴穿过散热鳍片。上沿是三组 NVLink 触点，靠机头的短边是 16 针供电口。",
    tip: "先将这对卡的三片桥全部取下。按住锁舌拔下 16 针插头，解除固定件。双手托住卡的两端，沿插槽方向平稳拔出。",
  },
  {kind:"bridge",name:"NVLink 桥",count:12,spec:"4 对 H100 · 每对 3 片",description:"同一对 GPU 的 A、B、C 三片桥从机尾向机头排列，分别跨接两卡对应触点。每对卡需装齐三片。面板字母为训练标记，实物按桥位辨认。",tip:"握住桥体两端，等力垂直上提。不要撬单边。装回前核对间距与同一 CPU 域，取下触点护盖，平行压入，复核两侧无翘起。"},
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
      "MCX75310AAS-NEAT。半高半长 PCB 配全高挡板，一个 OSFP 笼口。卡端支持 NDR / 400GbE，实际吞吐受本机 PCIe 5.0 ×16 与链路条件限制。",
    tip: "先解锁 OSFP 拉环并沿端口轴线取出线缆组件，再卸下挡板螺钉。握住板卡边缘拔出，避开金手指和端口内的触点。",
  },
  {kind:"ocp",name:"OCP 双口光纤网卡",count:1,spec:"AOC-A25G-i2SM · 2 × 25GbE SFP28",description:"教学选配。机尾下层中央的 AIOM / OCP 3.0 SFF 网卡采用 Intel E810-XXVAM2，主机接口为 PCIe 4.0 ×8。每个 SFP28 笼内插一只 25GBASE-SR 光模块，连接一对水绿色 OM4 多模光纤。板边插座与主板后部的 JMCIO-RA1 / RA2 布线需按实际配置核对。",tip:"按下双联弹片拔出 LC，再翻下金属拉环抽出光模块。两口都清空后，松开蓝色手拧螺钉，沿导轨抽卡。装回先锁卡，再插模块，最后接光纤。不要直视光口。"},
  {
    kind: "psu",
    name: "电源模块",
    count: 4,
    spec: "最高 2000 W / 模块 · 热插拔",
    description:
      "四个后置电源模块为系统提供冗余供电。单模块最大输出功率取决于输入电压。",
    tip: "确认电源线已拔下，按住释放片，拉动把手并托住模块底部。推回时确认卡扣锁定。",
  },
  {
    kind: "drive",
    name: "硬盘托架",
    count: 24,
    spec: "前置 2.5 英寸 · 热插拔",
    description:
      "前置 24 个托架中，00、01 装 U.2 SSD，04–11、20、21 装 SATA SSD。其余 2 个 U.2 和 10 个 SATA 托架装有导风占位件，用于维持风道。本例仅 20、21 接入 SATA 数据线。",
    tip: "核对盘位后按释放钮，等把手弹出再平直抽拉。取出 U.2 盘时向外掰开左侧两枚蓝色卡扣，取出 SATA 盘时卸下托架底部四颗螺钉。复位时先推托架，再合上把手。",
  },
];
function es(n) {
  return Nr.find((t) => n.startsWith(`${t.kind}-`));
}
function Dn(n) {
  if(n.startsWith('intake-'))return intakeNames[Number(n.slice(7))-1]+'前进风网罩';
  if(n.startsWith('trim-'))return n==='trim-1'?'左侧控制面板盖':'右侧标牌盖';
  if(n.startsWith('blank-'))return 'S'+blankHomes[Number(n.slice(6))-1][2]+' 空槽挡板';
  if(n.startsWith("drive-")){const slot=+n.split('-')[1]-1;return '盘位 '+String(slot).padStart(2,'0')+' · '+(slot<4?'U.2':'SATA')+(driveLoaded(slot)?(slot<4?' NVMe SSD':' SSD'):' 空托架')}
  if(n.startsWith("wire-"))return leadName(+n.split("-")[1]);
  if(n.startsWith("dimm-"))return dimmName(+n.split("-")[1]);
  if(n.startsWith("bridge-"))return linkName(+n.split("-")[1]);
  const { name: t, count: e } = es(n);
  return e === 1 ? t : `${t} ${n.split("-")[1]}`;
}

// RackLab / runtime/canvas.js
const on = fi.degToRad,
  { clamp: Kg, lerp: fs } = fi;
function yc(n, t) {
  if (n === "front") return { yaw: 0, tilt: 0 };
  if (n === "rear") return { yaw: Math.PI, tilt: 0 };
  if (n === "top") return { yaw: 0, tilt: Math.PI / 2 - 1e-5 };
  const e = Kg((t - 0.95) / 0.72, 0, 1);
  return { yaw: on(fs(35, 43, e)), tilt: on(fs(40, 32, e)) };
}
function Jg(n, t, e) {
  const i = t.getSize(new I()),
    s = t.getCenter(new I()),
    r = n.split("-")[0],
    o = fi.smoothstep(e, 5, 135);
  if(r==="wire"||r==="daughter"||r==="main"){t.setFromCenterAndSize(s,i.max(new I(170,64,165)));return {yaw:on(4),tilt:on(80)}}
  if(r==="dimm"){t.setFromCenterAndSize(s,new I(80,54,183));return {yaw:on(-12-40*o),tilt:on(83-55*o)}}
  if(r==="ocp"||r==="nic"&&o<.3){s.z=fs(t.min.z+6,s.z,o);t.setFromCenterAndSize(s,new I(163,128,fs(38,i.z+25,o)));return {yaw:on(181+o*26),tilt:on(5+o*25)}}
  if (r === "drive" || r === "psu") {
    const a = r === "drive";
    return (
      (s.z = fs(a ? t.max.z - 10 : t.min.z + 12, s.z, o)),
      t.setFromCenterAndSize(s, new I(a ? 185 : 260, 152, fs(44, i.z + 30, o))),
      { yaw: on((a ? 10 : 190) + 27 * o), tilt: on(9 + 22 * o) }
    );
  }
  return (
    t.setFromCenterAndSize(s, i.max(new I(220, 80, 190))),
    r === "nic"
      ? { yaw: on(-37 - 18 * o), tilt: on(49 - 12 * o) }
      : r === "cpu"
        ? { yaw: on(12), tilt: on(78 - 18 * o) }
        : r === "gpu"
          ? { yaw: on(26 + 14 * o), tilt: on(53 - 12 * o) }
          : { yaw: on(26), tilt: on(62 - (r === "fan" ? 32 : 21) * o) }
  );
}
function Qg(n, t, e, i, s, r, o, dock=0) {
  let a;
  if (typeof n == "string") a = yc(n, t.aspect);
  else if ("focus" in n) {
    const { box: M, extension: L } = o(n.focus);
    (a=re.solo?portrait(n.focus,M):browsingMat(re)?{yaw:on(8),tilt:on(61)}:cameraAtStep(n.focus,M,L)) || (n.focus === "cover-1"
      ? ((a = yc("iso", t.aspect)), M.expandByVector(new I(20, 48, 60)))
      : (a = Jg(n.focus, M, L)));
    s=[M];
  } else a = n;
  if(re.solo&&re.selected&&typeof n==='string')s=[o(re.selected).box.expandByScalar(1.7)];
  else if(re.rack&&!re.railLab&&n==='iso')s=[new ln(new I(-345,-174,-510),new I(345,365,498+([0,370,740,740,370][re.railStage]??(+re.extended)*740)))];
  const { yaw: c, tilt: l } = a,
    h = new I().setFromSphericalCoords(1, Math.PI / 2 - l, c),
    u = new I(Math.cos(c), 0, -Math.sin(c)),
    p = new I().crossVectors(h, u),
    d = new ln();
  for (const M of s) d.union(M);
  const g = d.getCenter(new I()),
    _ = e < 570,
    m = Math.max(Math.min(_ ? 68 : 98, i * (_ ? 0.145 : 0.126)),Math.min(re.exploded||re.table?dock:0,i*.25)),
    fov = a.fov ?? 25, f = Math.tan(on(fov) / 2),
    S = f * t.aspect * (_ ? 0.89 : e < 830 ? 0.82 : 0.765),
    controls=re.solo?document.querySelector('.mount-controls'):null,
    top=controls?Math.min(i*.44,Math.max(m,controls.offsetTop+controls.offsetHeight+6)):m,
    E = f * (1 - (2 * top) / i),
    // A single part fits between the upper controls and the bottom toolbar.
    // Project the lower and upper edges at their actual perspective depths.
    bottom = re.solo?f*(1-2*Math.min(i*.43,Math.max(m,dock+4))/i):E;
  let v = 1 / 0,
    T = 1 / 0,
    A = -1 / 0,
    w = -1 / 0;
  const P = new I();
  for (const { min: M, max: L } of s)
    for (let U = 0; U < 8; U++) {
      P.set(U & 1 ? M.x : L.x, U & 2 ? M.y : L.y, U & 4 ? M.z : L.z).sub(g);
      const z = P.dot(u),
        V = P.dot(p),
        k = P.dot(h);
      ((v = Math.min(v, z - k * S)),
        (w = Math.max(w, z + k * S)),
        (T = Math.min(T, V - k * bottom)),
        (A = Math.max(A, V + k * E)));
    }
  let y = Math.max((w - v) / (2 * S), (A - T) / (E + bottom));
  g.addScaledVector(u,(v+w)/2).addScaledVector(p,(A+T+(bottom-E)*y)/2);
  if (!n?.shot&&!(re.rack&&!re.railLab&&n==="iso")&&!re.solo&&l >= 0 && (typeof n == "string" || !("focus" in n)))
    for (let M = 0; M < 4; M++) {
      P.set(M & 1 ? r.min.x : r.max.x, r.min.y, M & 2 ? r.min.z : r.max.z).sub(
        g,
      );
      const L = Math.max(Math.abs(P.dot(u)) / t.aspect, Math.abs(P.dot(p)));
      y = Math.max(y, P.dot(h) + L / (f * 0.985));
    }
  // In a short landscape viewport, leave the active ring above the dock.
  // Reframe in the camera plane so the target stays on its physical feature.
  if(i<500&&!browsingMat(re)&&typeof n!=='string'&&'focus' in n&&!re.solo&&!re.exploded&&!re.blocked){
    const mark=targets.get(currentOp(re)?.key);
    if(mark){
      const delta=mark.g.localToWorld(mark.point.clone()).sub(g),span=2*f*(y-delta.dot(h));
      if(span>0){
        const sy=i*.5-i*delta.dot(p)/span;
        const sx=e*.5+i*delta.dot(u)/span;
        const mount=re.rack?document.querySelector('.mount-controls'):null;
        const minY=mount&&sx+24>mount.offsetLeft?mount.offsetTop+mount.offsetHeight+25:40;
        const maxY=Math.max(i*.5,i-Math.max(74,dock+12));
        g.addScaledVector(p,(fi.clamp(sy,Math.min(minY,maxY),maxY)-sy)*span/i);
      }
    }
  }
  return { yaw: c, tilt: l, center: g, distance: y, fov };
}
function t_(n, t, e) {
  const i = fi.smoothstep(e, 0, 1),
    s = t.yaw - n.yaw;
  return {
    yaw: n.yaw + Math.atan2(Math.sin(s), Math.cos(s)) * i,
    tilt: fs(n.tilt, t.tilt, i),fov:fs(n.fov,t.fov,i),
    distance: fs(n.distance, t.distance, i),
    center: n.center.clone().lerp(t.center, i),
  };
}
const e_ = {
  fan: 1,
  sink: 2,
  gpu: 7,
  nic: 1,
  cpu: 1,
  drive: 11,
  psu: 2,
  cover: 1,
};
function n_(n, t, e, renderer) {
  const i = new Map(),
    s = new Map(),
    r = new Map(),
    o = Array.from(t, ([v, T]) => {
      (T.traverse((y) => i.set(y, v)),
        s.set(v, new ln()),
        r.set(v, new ln().setFromObject(T)));
      const [A, w] = v.split("-"),
        P = A;
      return { id: v, kind: P, index: w, rank: Math.abs(Number(w) - (e_[P]??1)) };
    }).sort((v, T) => v.rank - T.rank),
    a = new Map(),
    c = [],
    l = [];
  n.traverse((v) => {
    if (!(v instanceof Kt)||v.userData.workSurface) return;
    const T = v.material;
    !T.visible ||
      (!T.depthWrite && !v.userData.clearGrip) ||
      ((v.castShadow = v.receiveShadow = T.depthWrite),
      v.geometry.boundingBox || v.geometry.computeBoundingBox(),
      a.set(v, { mesh: v, box: new ln(), id: i.get(v) ?? null, near: 0 }));
  });
  // Consecutive meshes share an assembly. Refit small blocks with the
  // picking bounds, preserving traversal order for coincident surfaces.
  const blocks=[];
  let used=0;
  function h() {
    previous=null;
    used=0;
    (n.updateMatrixWorld(!0), (c.length = l.length = 0));
    for (const v of s.values()) v.makeEmpty();
    n.traverseVisible((v) => {
      const T = a.get(v);
      if (!T) return;
      const { id: A, mesh: w, box: P } = T;
      if(!w.geometry.boundingBox)w.geometry.computeBoundingBox();
      (P.copy(w.geometry.boundingBox).applyMatrix4(w.matrixWorld),
        // Original S5/S7/S8/S13 covers are independent selectable parts.
        (!w.userData.deskLoose||re.table&&w.userData.binScrew||A?.startsWith('blank-'))&&c.push(T),
        A && s.get(A).union(P),
        (re.table||!w.userData.parked&&(A!=="cover-1"||re.solo)&&!w.userData.deskLoose&&!t.get(A)?.userData.parked) && l.push(P));
    });
    for(let j=0;j<c.length;){
      const b=blocks[used++]??={box:new ln(),start:0,end:0};
      b.start=j;
      b.box.copy(c[j++].box);
      while(j<c.length&&j-b.start<16&&c[j].id===c[b.start].id)b.box.union(c[j++].box);
      b.end=j;
    }
    if(re.table&&!re.rack&&!re.solo)l.push(new ln(new I(-deskW/2-4,-75,-deskD/2-7),new I(deskW/2+4,210,deskD/2+7)));
  }
  function u(v) {
    const T = r.get(v).clone().applyMatrix4(t.get(v).parent.matrixWorld),
      A = s.get(v);
    return v === "cover-1"&&!browsingMat(re) || A.isEmpty()
      ? { box: T, extension: 0 }
      : { box: A.clone(), extension: A.min.distanceTo(T.min) };
  }
  const p = new jf(),
    d = new I(),
    g = [],
    _ = [];
  const localRay = p.ray.clone(), inverse = new ae();
  // Tight local bounds for dense batches. Keep triangle order and the
  // original raycast. Moving cables fall back to their live bounds.
  const spans=new WeakMap(),point=new I();
  function pickSpans(mesh){
    const {geometry:g}=mesh,source=mesh.userData.pickRanges;
    const pos=g.attributes.position,idx=g.index;
    const count=idx?.count??pos.count;
    if(count<384||g.drawRange.start||g.drawRange.count!==Infinity||mesh.isInstancedMesh)return source;
    let cached=spans.get(mesh);
    if(cached&&cached.pos===pos&&cached.version===pos.version&&cached.idx===idx&&cached.iv===idx?.version)return cached.list;
    if(cached&&source)return source;
    const list=cached?.list??[];
    let used=0;
    for(const part of source??[{start:0,count}]){
      if(part.box&&part.count<=384){list[used++]=part;continue}
      const end=part.start+part.count;
      for(let start=part.start;start<end;start+=144){
        const q=list[used++]??={box:new ln(),start,count:Math.min(144,end-start)};
        q.box.makeEmpty();
        for(let j=start;j<start+q.count;j++)q.box.expandByPoint(point.fromBufferAttribute(pos,idx?idx.getX(j):j));
      }
    }
    spans.set(mesh,{pos,version:pos.version,idx,iv:idx?.version,list});
    return list;
  }
  function hitMesh(mesh) {
    const ranges = pickSpans(mesh);
    if (!ranges) return mesh.raycast(p, _);
    localRay.copy(p.ray).applyMatrix4(inverse.copy(mesh.matrixWorld).invert());
    const geometry = mesh.geometry;
    try {
      for (const { box, start, count } of ranges) {
        if (!localRay.intersectsBox(box)) continue;
        geometry.setDrawRange(start, count);
        mesh.raycast(p, _);
      }
    } finally {
      geometry.setDrawRange(0, Infinity);
    }
  }
  let surface=null,face=-1;
  function surfaceKey(){
    const runs=surface?.userData.terminals;
    if(runs){
      const offset=3*face;
      let lo=0,hi=runs.length;
      while(lo<hi){
        const mid=(lo+hi)>>1,range=runs[mid];
        if(offset>=range.end)lo=mid+1;
        else if(offset<range.start)hi=mid;
        else return range.key;
      }
    }
    // Batching never flattens a moving group into its parent.
    for(let mesh=surface;mesh;mesh=mesh.parent){
      const key=mesh.userData.control??mesh.userData.terminal;
      if(key!==undefined)return key;
    }
    return '';
  }
  function m(v,required) {
    surface=null;
    (p.setFromCamera(v, e), (p.near = e.near), (p.far = e.far), (g.length = 0));
    for(let j=0;j<used;j++){
      const b=blocks[j];
      if(!p.ray.intersectsBox(b.box))continue;
      for(let k=b.start;k<b.end;k++){
        const A=c[k];
        if(!p.ray.intersectBox(A.box,d))continue;
        A.near=A.box.containsPoint(e.position)?0:d.distanceTo(e.position);
        g.push(A);
      }
    }
    if(required&&!g.some(hit=>hit.id===required))return null;
    g.sort((A, w) => A.near - w.near);
    let T = null;
    for (const A of g) {
      if (A.near > p.far) break;
      ((_.length = 0), hitMesh(A.mesh));
      for (const w of _)
        w.distance >= p.far || ((p.far = w.distance), (T = A.id), (surface=A.mesh),(face=w.faceIndex));
    }
    return T;
  }
  const f = new it();
  function S(v, T, A, w) {
    return m(f.set((v * 2) / A - 1, 1 - (T * 2) / w));
  }
  // Resolve visible surfaces in a private, unlit ID pass. The proxies share
  // live geometry (including flexing wires) but never change the display
  // scene's materials, layers or transforms. ID zero is an occluder.
  const ids=new Map(o.map(({id},j)=>[id,j+1]));
  // The removable SSD and its carrier share a catalog entry. Try the
  // carrier first even when the parked SSD has a much larger visible face.
  const surfaces=[...ids.keys()],diskCodes=new WeakMap();
  for(const {id,kind} of o)if(kind==='drive'){
    const disk=joints.get(id+'/ssd')?.g;
    if(!disk)continue;
    const code=surfaces.push(id);
    disk.traverse(mesh=>diskCodes.set(mesh,code));
  }
  const maskScene=new Jc(),maskTarget=new Zn(1,1),flat=new Map(),proxies=new WeakMap();
  maskScene.matrixWorldAutoUpdate=false;
  let rgba=new Uint8Array(),edge=new Uint16Array();
  function readIds(width,height){
    for(const child of maskScene.children)child.visible=false;
    n.traverseVisible(mesh=>{
      if(!mesh.isMesh||!mesh.material.visible||(!mesh.material.depthWrite&&!mesh.userData.clearGrip))return;
      let proxy=proxies.get(mesh);
      if(!proxy){
        const code=diskCodes.get(mesh)??ids.get(a.get(mesh)?.id)??0,side=mesh.material.side,key=code*4+side;
        let mat=flat.get(key);
        if(!mat){
          mat=new Ui({side,toneMapped:false});
          mat.color.setRGB((code&255)/255,(code>>8)/255,0);
          flat.set(key,mat);
        }
        proxy=new Kt(mesh.geometry,mat);
        proxies.set(mesh,proxy);maskScene.add(proxy);
      }
      proxy.visible=true;
      proxy.geometry=mesh.geometry;
      proxy.matrixWorld.copy(mesh.matrixWorld);
    });
    const size=width*height;
    if(edge.length<size){rgba=new Uint8Array(size*4);edge=new Uint16Array(size)}
    const target=renderer.getRenderTarget();
    try{
      maskTarget.setSize(width,height);
      renderer.setRenderTarget(maskTarget);
      renderer.render(maskScene,e);
      renderer.readRenderTargetPixels(maskTarget,0,0,width,height,rgba);
    }finally{
      renderer.setRenderTarget(target);
    }
  }
  function pixel(j){return rgba[4*j]|(rgba[4*j+1]<<8)}
  function visiblePatches(width,height){
    readIds(width,height);
    const patches=[null,...surfaces.map(id=>({id,left:width,right:0,top:height,bottom:0,sx:0,sy:0,count:0,points:[]}))];
    // Two sweeps measure distance from the nearest silhouette or occlusion
    // edge. Keep a separate interior candidate in each quadrant for narrow
    // strips, split carriers, holes in the fan frame and curved harnesses.
    for(let y=0,j=0;y<height;y++)for(let x=0;x<width;x++,j++){
      const code=pixel(j);
      if(!code)continue;
      const q=patches[code];
      q.left=Math.min(q.left,x);q.right=Math.max(q.right,x);
      q.top=Math.min(q.top,y);q.bottom=Math.max(q.bottom,y);
      q.sx+=x;q.sy+=y;q.count++;
      edge[j]=x&&y&&pixel(j-1)===code&&pixel(j-width)===code?
        1+Math.min(edge[j-1],edge[j-width]):1;
    }
    for(let y=height-1,j=width*height-1;y>=0;y--)for(let x=width-1;x>=0;x--,j--){
      const code=pixel(j);
      if(!code)continue;
      const q=patches[code];
      const inset=edge[j]=x+1<width&&y+1<height&&pixel(j+1)===code&&pixel(j+width)===code?
        Math.min(edge[j],1+Math.min(edge[j+1],edge[j+width])):1;
      const dx=x-q.sx/q.count,dy=y-q.sy/q.count;
      const slot=+(dx>0)+2*(dy>0),score=Math.min(12,inset)-(dx*dx+dy*dy)/q.count;
      const best=q.points[slot]??={score:-Infinity};
      if(score>best.score){best.x=x;best.y=y;best.score=score}
    }
    return patches;
  }
  const pins=new Map(),projected=new I(),lastView=new ae(),lastLens=new ae();
  // Batch playback uses only the current wave. Follow a previously exposed
  // surface while it remains visible, without rendering a mask every frame.
  const flying=new Map(),triPoint=new I(),triVertex=new I(),span=new I();
  let flightOwner=null;
  function trianglePoint(mesh,index){
    const {attributes:{position:pos},index:idx}=mesh.geometry;
    const offset=index*3;
    if(index<0||offset+2>=(idx?.count??pos.count))return false;
    triPoint.set(0,0,0);
    for(let j=offset;j<offset+3;j++)triPoint.add(triVertex.fromBufferAttribute(pos,idx?idx.getX(j):j));
    projected.copy(triPoint).multiplyScalar(1/3).applyMatrix4(mesh.matrixWorld);
    return true;
  }
  function flightAnchors(batch,width,height){
    if(flightOwner!==batch){flightOwner=batch;flying.clear()}
    const active=new Map(),groups=new Map(),result=[];
    for(const id of batch.activeIds??[]){
      if(active.has(id)||!s.has(id)||s.get(id).isEmpty())continue;
      const name=id==='wire-37'||id==='wire-38'?'cooling':deskNode(id);
      if(!groups.has(name))groups.set(name,[]);
      const item={id,score:-1,body:null,prior:flying.get(id)??pins.get(id)};
      groups.get(name).push(item);
      active.set(id,item);
    }
    if(!active.size)return result;
    // A cable's bounding-box centre is usually empty. Sample its live
    // triangles, using the longest mesh instead of a small end fitting.
    for(const entry of c){
      const item=active.get(entry.id);
      if(!item)continue;
      const score=entry.box.getSize(span).lengthSq()*(diskCodes.has(entry.mesh)?.01:1);
      if(score>item.score){item.body=entry;item.score=score}
    }
    function probe(id){
      projected.project(e);
      return Math.max(Math.abs(projected.x),Math.abs(projected.y),Math.abs(projected.z))<=1&&
        m(f.set(projected.x,projected.y),id)===id;
    }
    function locate({id,body,prior}){
      if(!body)return false;
      if(prior){
        const {mesh,local,triangle,version}=prior;
        if(version!==undefined&&version!==mesh.geometry.attributes.position.version){
          if(trianglePoint(mesh,triangle)&&probe(id))return true;
        }else if(probeAtLocal(mesh,local,id))return true;
      }
      const {mesh,box}=body;
      if(!id.startsWith('wire-')){
        box.getCenter(projected);
        if(probe(id))return true;
        box.getCenter(projected);
        const axis=id.startsWith('drive-')||id.startsWith('psu-')?'z':'y';
        projected[axis]=e.position[axis]>projected[axis]?box.max[axis]:box.min[axis];
        if(probe(id))return true;
      }
      const count=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3;
      for(const u of [.49,.24,.77,.93,.08]){
        if(trianglePoint(mesh,Math.floor(u*count))&&probe(id))return true;
      }
      return false;
    }
    function probeAtLocal(mesh,local,id){
      projected.copy(local).applyMatrix4(mesh.matrixWorld);
      return probe(id);
    }
    for(const peers of groups.values()){
      // Keep representative parts stable as their neighbours pass behind
      // them. Limit retries per family, even for a bank of 24 carriers.
      peers.sort((a,b)=>+flying.has(b.id)-+flying.has(a.id));
      let shown=0;
      for(const item of peers.slice(0,groups.size>3?3:5)){
        if(!locate(item))continue;
        const {id}=item,x=(1+projected.x)*width/2,y=(1-projected.y)*height/2;
        const local=p.ray.at(p.far,new I()).applyMatrix4(inverse.copy(surface.matrixWorld).invert());
        flying.set(id,{mesh:surface,local,triangle:face,version:surface.geometry.attributes.position.version});
        const {min,max}=item.body.box;
        let left=x,right=x,top=y,bottom=y;
        for(let k=0;k<8;k++){
          projected.set(k&1?min.x:max.x,k&2?min.y:max.y,k&4?min.z:max.z).project(e);
          if(Math.abs(projected.z)>1)continue;
          const px=fi.clamp((1+projected.x)*width/2,0,width),py=fi.clamp((1-projected.y)*height/2,0,height);
          left=Math.min(left,px);right=Math.max(right,px);top=Math.min(top,py);bottom=Math.max(bottom,py);
        }
        result.push({id,x,y,left,right,top,bottom,area:Math.max(1,(right-left)*(bottom-top))});
        if(++shown>=(groups.size>3?2:3))break;
      }
    }
    return result;
  }
  let previous=null;
  function E(v,T,A,quick=false){
    if(!v.labels||v.solo||!T||!A)return [];
    if(v.batchMotion)return flightAnchors(v.batchMotion,T,A);
    if(flightOwner){flightOwner=null;flying.clear()}
    // With the lid seated, a glimpse through the intake or exhaust grille
    // does not make an internal assembly a front/rear service point.
    const closed=!v.exploded&&!v.busy&&!v.transition&&!v.removed.has('cover-1')&&!v.flags['lid/slide'];
    function exposed(id){
      if(!closed||id==='cover-1'||v.removed.has(id)||t.get(id)?.userData.parked)return true;
      const bounds=s.get(id);
      if(id.startsWith('drive-'))return e.position.z>bounds.max.z;
      return /^(gpu|blank|nic|ocp|psu)-/.test(id)&&e.position.z<bounds.min.z;
    }
    const result=[];
    if(quick){
      // Reproject only previously visible points. A turn or a moved part
      // may hide a pin. Verify the new first hit before drawing a leader.
      for(const [id,{mesh,local,anchor}] of pins){
        if(!exposed(id))continue;
        projected.copy(local).applyMatrix4(mesh.matrixWorld).project(e);
        if(Math.max(Math.abs(projected.x),Math.abs(projected.y),Math.abs(projected.z))>1)continue;
        const x=(1+projected.x)*T/2,y=(1-projected.y)*A/2;
        if(m(f.set(projected.x,projected.y),id)!==id)continue;
        const dx=x-anchor.x,dy=y-anchor.y;
        result.push({id,x,y,area:anchor.area,left:anchor.left+dx,right:anchor.right+dx,
          top:anchor.top+dy,bottom:anchor.bottom+dy});
      }
      return result;
    }
    if(previous&&previous.closed===closed&&previous.width===T&&previous.height===A&&lastView.equals(e.matrixWorld)&&lastLens.equals(e.projectionMatrix))
      return previous.result;
    // Cap readback size on high-DPI screens and supersample small displays.
    const scale=Math.min(2,Math.sqrt(720000/(T*A)),2048/Math.max(T,A));
    const width=Math.max(1,Math.round(T*scale)),height=Math.max(1,Math.round(A*scale)),sx=T/width,sy=A/height;
    const patches=visiblePatches(width,height);
    pins.clear();
    for(const q of patches){
      if(!q||q.count<4||pins.has(q.id)||!exposed(q.id))continue;
      const id=q.id;
      for(const hit of q.points.filter(Boolean).sort((a,b)=>b.score-a.score)){
        const x=(hit.x+.5)*sx,y=(height-hit.y-.5)*sy;
        if(m(f.set(x*2/T-1,1-y*2/A),id)!==id)continue;
        const local=p.ray.at(p.far,new I()).applyMatrix4(inverse.copy(surface.matrixWorld).invert());
        const anchor={id,x,y,left:q.left*sx,right:(q.right+1)*sx,top:(height-1-q.bottom)*sy,
          bottom:(height-q.top)*sy,area:q.count*sx*sy};
        pins.set(id,{mesh:surface,local,anchor});
        result.push(anchor);
        break;
      }
    }
    lastView.copy(e.matrixWorld);lastLens.copy(e.projectionMatrix);
    previous={width:T,height:A,closed,result};
    return result;
  }
  return { update: h, pick: S, surfaceKey, panelKey:()=>surface?.userData.panelKey, hitDistance:()=>p.far, hitRay:()=>p.ray, hitPoint:()=>p.ray.at(p.far,new I()), anchors: E, bodies: l, partBounds: u };
}
const ws = new I();
function dn(n, t, e, i, s, r) {
  const o = (2 * Math.PI * s) / 4,
    a = Math.max(r - 2 * s, 0),
    c = Math.PI / 4;
  (ws.copy(t), (ws[i] = 0), ws.normalize());
  const l = (0.5 * o) / (o + a),
    h = 1 - ws.angleTo(n) / c;
  return Math.sign(ws[e]) === 1 ? h * l : a / (o + a) + l + l * (1 - h);
}
class il extends Ni {
  constructor(t = 1, e = 1, i = 1, s = 2, r = 0.1) {
    const o = s * 2 + 1;
    if (
      ((r = Math.min(t / 2, e / 2, i / 2, r)),
      super(1, 1, 1, o, o, o),
      (this.type = "RoundedBoxGeometry"),
      (this.parameters = {
        width: t,
        height: e,
        depth: i,
        segments: s,
        radius: r,
      }),
      o === 1)
    )
      return;
    const a = this.toNonIndexed();
    ((this.index = null),
      (this.attributes.position = a.attributes.position),
      (this.attributes.normal = a.attributes.normal),
      (this.attributes.uv = a.attributes.uv));
    const c = new I(),
      l = new I(),
      h = new I(t, e, i).divideScalar(2).subScalar(r),
      u = this.attributes.position.array,
      p = this.attributes.normal.array,
      d = this.attributes.uv.array,
      g = u.length / 6,
      _ = new I(),
      m = 0.5 / o;
    for (let f = 0, S = 0; f < u.length; f += 3, S += 2)
      switch (
        (c.fromArray(u, f),
        l.copy(c),
        (l.x -= Math.sign(l.x) * m),
        (l.y -= Math.sign(l.y) * m),
        (l.z -= Math.sign(l.z) * m),
        l.normalize(),
        (u[f + 0] = h.x * Math.sign(c.x) + l.x * r),
        (u[f + 1] = h.y * Math.sign(c.y) + l.y * r),
        (u[f + 2] = h.z * Math.sign(c.z) + l.z * r),
        (p[f + 0] = l.x),
        (p[f + 1] = l.y),
        (p[f + 2] = l.z),
        Math.floor(f / g))
      ) {
        case 0:
          (_.set(1, 0, 0),
            (d[S + 0] = dn(_, l, "z", "y", r, i)),
            (d[S + 1] = 1 - dn(_, l, "y", "z", r, e)));
          break;
        case 1:
          (_.set(-1, 0, 0),
            (d[S + 0] = 1 - dn(_, l, "z", "y", r, i)),
            (d[S + 1] = 1 - dn(_, l, "y", "z", r, e)));
          break;
        case 2:
          (_.set(0, 1, 0),
            (d[S + 0] = 1 - dn(_, l, "x", "z", r, t)),
            (d[S + 1] = dn(_, l, "z", "x", r, i)));
          break;
        case 3:
          (_.set(0, -1, 0),
            (d[S + 0] = 1 - dn(_, l, "x", "z", r, t)),
            (d[S + 1] = 1 - dn(_, l, "z", "x", r, i)));
          break;
        case 4:
          (_.set(0, 0, 1),
            (d[S + 0] = 1 - dn(_, l, "x", "y", r, t)),
            (d[S + 1] = 1 - dn(_, l, "y", "x", r, e)));
          break;
        case 5:
          (_.set(0, 0, -1),
            (d[S + 0] = dn(_, l, "x", "y", r, t)),
            (d[S + 1] = 1 - dn(_, l, "y", "x", r, e)));
          break;
      }
  }
  static fromJSON(t) {
    return new il(t.width, t.height, t.depth, t.segments, t.radius);
  }
}
function i_(n, t = 1e-4) {
  t = Math.max(t, Number.EPSILON);
  const e = {},
    i = n.getIndex(),
    s = n.getAttribute("position"),
    r = i ? i.count : s.count;
  let o = 0;
  const a = Object.keys(n.attributes),
    c = {},
    l = {},
    h = [],
    u = ["getX", "getY", "getZ", "getW"],
    p = ["setX", "setY", "setZ", "setW"];
  for (let S = 0, E = a.length; S < E; S++) {
    const v = a[S],
      T = n.attributes[v];
    c[v] = new T.constructor(
      new T.array.constructor(T.count * T.itemSize),
      T.itemSize,
      T.normalized,
    );
    const A = n.morphAttributes[v];
    A &&
      (l[v] || (l[v] = []),
      A.forEach((w, P) => {
        const y = new w.array.constructor(w.count * w.itemSize);
        l[v][P] = new w.constructor(y, w.itemSize, w.normalized);
      }));
  }
  const d = t * 0.5,
    g = Math.log10(1 / t),
    _ = Math.pow(10, g),
    m = d * _;
  for (let S = 0; S < r; S++) {
    const E = i ? i.getX(S) : S;
    let v = "";
    for (let T = 0, A = a.length; T < A; T++) {
      const w = a[T],
        P = n.getAttribute(w),
        y = P.itemSize;
      for (let M = 0; M < y; M++) v += `${~~(P[u[M]](E) * _ + m)},`;
    }
    if (v in e) h.push(e[v]);
    else {
      for (let T = 0, A = a.length; T < A; T++) {
        const w = a[T],
          P = n.getAttribute(w),
          y = n.morphAttributes[w],
          M = P.itemSize,
          L = c[w],
          U = l[w];
        for (let z = 0; z < M; z++) {
          const V = u[z],
            k = p[z];
          if ((L[k](o, P[V](E)), y))
            for (let W = 0, Z = y.length; W < Z; W++) U[W][k](o, y[W][V](E));
        }
      }
      ((e[v] = o), h.push(o), o++);
    }
  }
  const f = n.clone();
  for (const S in n.attributes) {
    const E = c[S];
    if (
      (f.setAttribute(
        S,
        new E.constructor(
          E.array.slice(0, o * E.itemSize),
          E.itemSize,
          E.normalized,
        ),
      ),
      S in l)
    )
      for (let v = 0; v < l[S].length; v++) {
        const T = l[S][v];
        f.morphAttributes[S][v] = new T.constructor(
          T.array.slice(0, o * T.itemSize),
          T.itemSize,
          T.normalized,
        );
      }
  }
  return (f.setIndex(h), f);
}

// RackLab / model/disk.js
// Solidigm D7-PS1010 3.84 TB, U.2 15 mm. Production form factor and interface:
// https://www.solidigm.com/products/data-center/d7/ps1010.html
// Top, bottom, front, flank and connector photographs of the 3.84 TB sample:
// https://www.servethehome.com/solidigm-d7-ps1010-review-a-fast-pcie-gen5-nvme-ssd/
// The artwork is drawn locally. No real serial, WWN or security ID is reproduced.
function diskModel(ssd,slot,nvme,labels){
  labels=labels||(diskModel.plates??={});
  if(!nvme)return sataDriveModel(ssd,slot,labels);
  const shell=kt(0x232429,.43,.48),trim=kt(0x33343a,.42,.46);
  const nickel=kt(0xc1c2c1,.53,.34),black=kt(0x17181c,.14,.54),gold=kt(0xeaba53,.52,.3);
  u2DriveBody(ssd,shell,trim,nickel,black,gold);
  ps1010Decals(ssd,labels);
}
function ps1010Decals(ssd,labels){
  function print(key,w,h,radius,draw){
    if(labels[key])return labels[key];
    const mat=Js(w,h,20,c=>{
      c.beginPath();c.roundRect(0,0,w,h,radius);c.clip();
      c.fillStyle='#f3f2f1';c.fillRect(0,0,w,h);
      const text=(v,x,y,size,max=w-x-1,weight=600,color='#232329',font='Arial, sans-serif')=>{
        c.font=weight+' '+size+'px '+font;c.fillStyle=color;c.fillText(v,x,y,max);
      };
      const matrix=(x,y,width,seed)=>{
        const n=18,t=width/n;
        c.fillStyle='#202126';
        for(let j=0;j<n;j++)for(let i=0;i<n;i++){
          seed=(Math.imul(1664525,seed)+1013904223)>>>0;
          if(i===0||j===n-1||(j===0?i%2===0:i===n-1?j%2===1:seed>>>31))
            c.fillRect(x+t*i,y+t*j,t+.015,t+.015);
        }
      };
      draw(c,text,matrix);
    },.035,.71);
    mat.alphaTest=.45;
    labels[key]=mat;return mat;
  }
  const plate=print('ps1010',50.3,70.7,2.25,(c,text,matrix)=>{
    const band=c.createLinearGradient(0,0,51,17);
    band.addColorStop(0,'#3612ca');band.addColorStop(1,'#5900e6');
    c.fillStyle=band;c.beginPath();c.moveTo(0,0);c.lineTo(50.3,0);c.lineTo(50.3,7.35);
    c.lineTo(41.9,15.95);c.lineTo(0,15.95);c.fill();
    // The two interlocking open chevrons are white ink on the violet field.
    c.lineWidth=.57;c.lineJoin='round';c.strokeStyle='#fff';
    for(let i=0;i<2;i++){
      c.save();c.translate(9.12,8.1);if(i)c.rotate(Math.PI);
      c.beginPath();c.moveTo(1.55,-2.5);c.lineTo(-.36,-2.5);c.lineTo(-2.95,.06);
      c.lineTo(-2.95,1.07);c.lineTo(-2.18,1.84);c.lineTo(-.62,1.84);
      c.lineTo(1.21,0);c.lineTo(-1.13,0);c.stroke();c.restore();
    }
    text('SOLIDIGM',13.53,9.7,4.45,25.15,700,'#fff');text('™',38.02,7.31,1.3,2,600,'#fff');
    text('D7-PS1010',1.35,20.36,3.31,24.45,700);
    text('FW:  G70YG100',26.25,20.10,1.65,21.5);
    text('3.84TB',1.35,24.27,2.85,14.22,700);
    text('Model: SB5PH27X038T',19.12,24.08,1.68,28.9);
    text('CAN ICES-3(A)/NMB-3(A)',1.35,27.10,1.46);
    text('KCC ID: X-X-XXX-XXXXXXX       SA: XXXXXXXX',1.35,29.33,1.44);
    text('RATED +3.3V  5mA    +12V  2.45A    solidigm.com      Made in China',1.35,31.58,1.39,47.75);
    c.fillStyle='#333237';c.fillRect(1,33.05,48.23,.32);
    matrix(4.38,35.4,4.06,1000);matrix(36.91,42.23,4.17,2551);matrix(3.53,47.79,4.81,3418);
    text('SSN:     RACKLAB-PS1010-038T',10.52,38.37,1.64);
    text('DUID:  0000D7PS10100384',13.76,43.36,1.53);
    text('           LAB DEMO UNIT',13.76,45.71,1.53);
    text('WWN:  0000000000000000     WO:  XXXXXXXX',10.52,50.83,1.56,38.4);
    text('Training sample',16,55.25,1.54);
    text('Solidigm   /   PCIe 5.0 ×4   /   NVMe',7.7,57.78,1.42);
    const foil=c.createLinearGradient(0,58.52,50,71);
    foil.addColorStop(0,'#65666a');foil.addColorStop(.68,'#a4a4a6');foil.addColorStop(1,'#77797c');
    c.fillStyle=foil;c.fillRect(0,58.52,50.3,12.18);
    text('KC   ⑳   UK   CE   FCC',2.2,64.57,4.5,36.1,700,'#2f3034');
    text('PCI EXPRESS',39.5,61.9,1.57,9.5);text('nvm express',39.5,64.45,1.74,9.5);
    text('△  VCCI    CAUTION: Hot surface. Do not touch.',2.18,68.55,1.63,45.94);
  });
  const top=(mat,y,z,w,h)=>{
    const m=Wr(ssd,mat,7.952,y,z,w,h);
    m.rotation.y=Math.PI/2;m.rotateZ(-Math.PI/2);
    return m;
  };
  top(plate,3.93,-5.36,50.3,70.7);
  const seal=print('ps1010-seal',12.1,9.92,1.1,(c,text)=>{
    text('DO NOT REMOVE',1.02,1.54,1.06,10.15);
    text('WARRANTY',2.23,7.68,1.15,8.3);
    text('TAMPER INDICATOR',.76,9.08,1.08,10.65);
  });
  for(const z of [-37.15,39.45]){
    const sticker=Wr(ssd,seal,7.95,-29.08,z,12.1,9.92);sticker.rotation.y=Math.PI/2;
    sticker.rotateZ(Math.PI);
  }
  const end=print('ps1010-end',9.4,5.5,.55,(c,text,matrix)=>{
    matrix(.45,.75,4.03,176);['PHCP','4096','003W','LAB'].forEach((v,j)=>text(v,5.12,1.46+j*1.01,1.02,3.96));
  });
  Wr(ssd,end,-.48,-1.12,49.092,9.4,5.5).rotation.z=Math.PI/2;
}
// Solidigm D3-S4620, SSDSC2KG038TZ. 2.5-inch / 7 mm class.
// https://www.solidigm.com/products/data-center/d3/s4620.html
// Production artwork: https://images.fusionww.com/Prod/Images/ProductCatalogImages/4512.png
// Side and end views: https://mouserstatic.com/images360/photobom378_54/spin/photobom378_54_01_09.jpg
// Underside and connector, same SSDSC2KG038TZ chassis, earlier Intel marking:
// https://serverpartdeals.com/cdn/shop/files/P1575396_800x800.png?v=1777563797
// https://serverpartdeals.com/cdn/shop/files/P1575404_800x800.png?v=1777563796
function sataDriveModel(ssd,slot,labels){
  const shell=kt(0xbec0c2,.47,.48),trim=kt(0xcacacf,.42,.43);
  const nickel=kt(0xd2d4d5,.64,.35),black=kt(0x18191c,.12,.57),gold=kt(0xe9b75a,.53,.33);
  const edge=kt(0x909295,.48,.44),dark=kt(0x44474b,.32,.47);
  const mountZ=[-37.15,39.45],bores=[],round=[];
  const sideBores=mountZ.map(z=>[-3.32,z,1.49]);
  for(const d of [-1,1])for(const z of mountZ)bores.push([z,30.86*d,1.515]);
  // Upper rim, end shoulders and radiused corners. Sketch coordinates are (Z,Y).
  const arc=(z,y,a)=>Array.from({length:7},(_,j)=>{
    const t=(a+j/6)*Math.PI/2;return [z+3.87*Math.cos(t),y+3.87*Math.sin(t)];
  });
  for(const [z,y,a] of [[45.18,31.055,0],[-47.28,31.055,1],[-47.28,-31.055,2],[45.18,-31.055,3]])
    round.push(...arc(z,y,a));
  const skin=(id,points,depth,x,material,holes=[])=>{
    const m=sl(ssd,u2Shape('4620:'+id,points,depth,holes),material,x,0,0);
    m.rotation.y=-Math.PI/2;return m;
  };
  // The long sides are separate pierced strips so the M3 side bores are open.
  // The cast underside continues to the outer lip.
  const recess=[[-51.15,17.62],[-44.5,17.62],[-44.5,16.54],[-42.1,16.54],
    [-41.65,16.09],[-41.65,13.42],[-42.1,12.97],[-44.5,12.97],[-44.5,2.56],
    [-42.1,2.56],[-41.65,2.11],[-41.65,-1.94],[-42.1,-2.39],[-44.5,-2.39],
    [-44.5,-23],[-42.1,-23],[-41.65,-23.45],[-41.65,-26.22],[-42.1,-26.67],
    [-44.5,-26.67],[-44.5,-27.19],[-51.15,-27.19]];
  const flat=[...round.slice(0,14),...recess,...round.slice(14)];
  // A single cached texture in casting coordinates. The faint broad streaks
  // and fine irregular grain stay on the metal, clear of the bores and tabs.
  if(!labels.d34620Alloy){
    labels.d34620Alloy=Js(100.2,69.85,10,c=>{
      const w=c.canvas.width,h=c.canvas.height,img=c.createImageData(w,h);
      let seed=1273;
      const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296-.5);
      for(let j=0;j<h;j++){
        let roll=noise()*2.2;
        for(let i=0;i<w;i++){
          roll=.964*roll+noise()*1.7;
          const v=192+roll+noise()*11+1.9*Math.sin(i*.038+j*.01)+1.3*Math.cos(i*.016-j*.08);
          const k=(j*w+i)*4;
          img.data[k]=v;img.data[k+1]=v+1;img.data[k+2]=v+2;img.data[k+3]=255;
        }
      }
      c.putImageData(img,0,0);
    },.46,.51);
  }
  const base=skin('base',flat,.66,-5.66,labels.d34620Alloy,bores);
  if(!base.geometry.userData.rolled){
    const {position,uv}=base.geometry.attributes;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(position.getX(i)+51.15)/100.2,(position.getY(i)+34.925)/69.85);
    base.geometry.userData.rolled=true;
  }
  // Keep the outside strip just beyond the blind bottom bores. This leaves
  // 2.91 mm of clearance above each tab for the carrier's M3 screw.
  const body=[...round.slice(0,7),[45.18,32.53],[-47.28,32.53],
    ...round.slice(7,14),...recess,...round.slice(14,21),[-47.28,-32.53],[45.18,-32.53],...round.slice(21)];
  skin('core',body,5.525,-.135,shell,bores);
  const sideProfile=u2Shape('4620:side',[[-5.66,-47.28],[-.135,-47.28],[-.135,45.18],[-5.66,45.18]],2.395,sideBores);
  for(const d of [-1,1]){
    sl(ssd,sideProfile,shell,0,d===1?34.925:-32.53,0).rotation.x=Math.PI/2;
    for(const z of mountZ){
      yt(ssd,dark,-3.32,d*32.54,z,1.49,.04,'y');
      yt(ssd,dark,-3.435,d*30.86,z,1.515,.04,'x');
      const tab=[[3.22,4.065],[3.22,0]];
      for(let i=1;i<=12;i++)tab.push([3.22*Math.cos(i*Math.PI/12),-3.22*Math.sin(i*Math.PI/12)]);
      tab.push([-3.22,4.065]);
      const foot=skin('foot',tab,.105,-6.27,nickel,[[0,0,1.515]]);
      foot.scale.y=d;foot.position.set(-6.27,d*30.86,z);
    }
  }
  // Dark seam under the lid. Three visible Torx heads, fourth corner under label.
  const screws=[[-44.28,29.04],[-43.98,-28.31],[43.64,-27.95]];
  skin('seam',round,.099,-.036,edge);
  skin('cap',round,.500,.464,trim,screws.map(([z,y])=>[z,y,3.08]));
  const seat=sataTurning('4620:recess',[[3.08,-.036],[3.08,.464],[2.88,.39],[2.47,.028],[2.25,-.036],[3.08,-.036]]);
  const head=sataTurning('4620:button',[[0,-.036],[2.16,-.036],[2.11,.032],[1.83,.119],[1.52,.16],[0,.16]]);
  const socket=Array.from({length:36},(_,k)=>{
    const a=k*Math.PI/18,r=.85+.178*Math.cos(6*a);return [r*Math.cos(a),r*Math.sin(a)];
  });
  for(const [z,y] of screws){
    sl(ssd,seat,edge,0,y,z).rotation.z=-Math.PI/2;
    sl(ssd,head,nickel,0,y,z).rotation.z=-Math.PI/2;
    const recess=skin('torx',socket,.024,.18,dark);recess.position.set(.18,y,z);
  }
  // Actual production branding runs lengthwise with the connector on the right.
  // The two matrix patterns and all trace numbers are nonfunctional lab markings.
  const matrix=(c,x,y,w,seed)=>{
    c.fillStyle='#21222a';const s=w/18;
    for(let j=0;j<18;j++)for(let i=0;i<18;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      if(!i||j===17||(j===0?!(i%2):i===17?j%2:seed>>>31))c.fillRect(x+i*s,y+j*s,s+.008,s+.008);
    }
  };
  if(!labels.d34620){
    const art=Js(100.2,69.85,19,c=>{
      const ink='#20222b',violet='#43228f';
      const text=(v,x,y,h,w,weight=500,col=ink)=>{
        c.font=weight+' '+h+'px Arial, sans-serif';c.fillStyle=col;c.fillText(v,x,y,w);
      };
      const line=(points,width,col=ink)=>{
        c.beginPath();points.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));
        c.strokeStyle=col;c.lineWidth=width;c.stroke();
      };
      const stripe=(x,y,w,h,seed)=>{
        c.fillStyle=ink;
        for(let p=x;p<x+w-.55;){
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          const t=.096*(1+(seed>>>26)%4);c.fillRect(p,y,t,h);
          p+=t+.105*(1+(seed>>>17)%3);
        }
      };
      c.beginPath();c.moveTo(.79,4.31);c.quadraticCurveTo(.79,.83,4.25,.83);
      c.lineTo(77.18,.83);c.bezierCurveTo(65.42,45.3,49.24,55.1,.79,55.1);
      c.closePath();c.fillStyle='#f0efef';c.fill();
      c.beginPath();c.moveTo(.78,56.8);c.bezierCurveTo(50.18,56.8,67.26,46.93,78.96,.51);
      c.lineWidth=.78;c.strokeStyle=violet;c.stroke();
      text('SOLIDIGM™ D3-S4620 Series  3.84TB',3.6,4.65,3.08,59,700);
      stripe(3.63,6.18,30,2.54,928);stripe(3.63,11.9,17.1,2.47,807);
      text('SSN: RACKLAB-4620-038T',3.57,10.83,1.69,30);
      ['SA: AA001928B','PBA: LAB-038T','LBA 7,501,476,528','Pb-free 2LI'].forEach((v,j)=>text(v,3.57,16.45+2.57*j,1.65,18.55));
      matrix(c,23.22,15.99,5.63,4583);matrix(c,51.46,28.04,4.69,726);
      ['PSID:','XXXXXXXX','XXXXXXXX','XXXXXXXX','XXXXXXXX'].forEach((v,i)=>text(v,31,11.27+i*2.33,1.56,12.3));
      text('VDC          AMPS',45.6,7.53,1.66,18.7,700);
      text('+5V             0.8A',45.76,9.95,1.62,18.3);
      text('+5V/+12V  0.5A/0.2A',43.81,12.3,1.62,19.9);
      text('solidigm.com',47.6,19.71,1.87,14.1,700);text('FW: LAB SAMPLE',47.6,22.09,1.57,14.7);
      text('Model:          SSDSC2KG038TZ        WWN: 0000000000000000',3.57,27,1.71,57.3,600);
      text('2.5″ 6Gb/s SATA SSD 3.84T',14.03,29.45,1.71,35.1,600);
      text('Disclaimer:    WARRANTY VOID IF ANY LABEL',3.57,32.21,1.56,45.43);
      text('SCREW IS REMOVED OR BROKEN',14.17,34.44,1.55,34.04);
      text('Designed in USA, assembled in Taiwan.',3.57,36.74,1.55,44.74);
      c.strokeStyle=ink;c.lineWidth=.21;c.strokeRect(67.45,2.08,6.45,5.63);
      text('SERIAL',67.78,3.66,1.62,5.95,700);text('ATA',67.76,7.08,3.98,5.98,700);
      text('KC  CE',7.65,44.84,6.23,11.54,600);text('UK',24.8,41.88,3.52,5.88,800);text('CA',24.8,44.99,3.52,5.88,800);
      text('CAN ICES-3(A)/NMB-3(A)',31.45,41.39,1.66,25.15);
      text('R-R-sDM-25SSDD1V',31.45,43.96,1.64,23.6);
      line([[3.21,40.12],[3.6,44.65],[5.52,44.65],[5.96,40.12],[3.21,40.12]],.21);
      line([[2.77,39.59],[6.45,45.03]],.21);line([[6.45,39.59],[2.77,45.03]],.21);
      line([[2.98,45.87],[6.13,45.87]],.64);
      c.beginPath();c.arc(22.17,41.52,1.65,0,2*Math.PI);c.strokeStyle=ink;c.lineWidth=.32;c.stroke();
      line([[20.4,41.52],[23.91,41.52]],.4);text('RoHS',20.3,44.56,1.31,4.25);
      text('⑳',2.67,51.26,4.68,5.06,700);
      text('UR',8.31,48.68,2.83,4.4,800);text('VCCI',8.28,51.24,2.01,4.4,600);
      c.strokeStyle=ink;c.lineWidth=.25;c.strokeRect(8.02,49.39,4.97,2.3);
      text('P',14.14,51.38,5.8,4.2,800);
      c.beginPath();c.arc(21.93,49.1,2.4,.48,5.51);c.strokeStyle=ink;c.lineWidth=.33;c.stroke();
      line([[20.22,48.88],[21.82,50.19],[23.3,46.73]],.49);
      line([[25.95,47.75],[27.59,45.51],[29.23,47.75],[25.95,47.75]],.23);
      line([[25.84,51.2],[27.61,48.22],[29.38,51.2],[25.84,51.2]],.25);
      c.fillStyle='#efbb34';c.fill();text('!',27.32,50.81,2.0,1,700);
      text('Caution: Hot Surface, Do not touch the surface',2.43,53.48,1.26,32.7);
      const mark=[[80.73,39.3],[76.71,39.3],[73.36,42.68],[73.36,44.98],[74.21,45.83],[78.74,45.83],[80.75,43.84]];
      line(mark,.81,violet);line(mark.map(([x,y])=>[156.91-x,87.85-y]),.81,violet);
      text('SOLIDIGM',62.5,55.1,6.12,31.18,500,violet);text('™',93.52,55.13,1.51,1.78,600,violet);
    },.09,.66);
    art.alphaTest=.42;art.map.anisotropy=8;labels.d34620=art;
    labels.d34620Back=Js(9.52,5.8,21,c=>{
      c.fillStyle='#eeedec';c.fillRect(0,0,9.52,5.8);matrix(c,.57,1,3.7,1629);
      c.fillStyle='#343139';c.font='bold 1px monospace';
      ['PHYJ','0243','117B','PRODN'].forEach((t,i)=>c.fillText(t,4.78,1.57+i*1.02));
    },.035,.67);
  }
  Wr(ssd,labels.d34620,.515,0,-1.05,100.2,69.85).rotation.y=Math.PI/2;
  const back=Wr(ssd,labels.d34620Back,-6.36,0,30.29,9.52,5.8);
  back.rotation.y=-Math.PI/2;back.rotateZ(Math.PI);
  // Rear moulding wraps around the two blade roots with three anchoring tabs.
  // The mating socket reaches x=-.18 underneath this black insulating sheet.
  C(ssd,black,-.147,-4.785,-47.86,.024,44.79,6.56);
  C(ssd,black,-5.77,-4.8,-45.38,1.01,42.64,1.81);
  C(ssd,black,-3.09,-4.8,-44.62,5.78,43.11,.27);
  for(const [y,w] of [[14.75,3.39],[.08,4.75],[-24.82,3.53]])
    C(ssd,black,-3.62,y,-43.33,5.29,w,3.23,.32);
  // SATA-IO revision 3.5 figs. 28, 32–34, table 5. Plugs use only the
  // primary power and signal contacts of the universal backplane.
  const plug=Xe(ssd,-2.94,-4.8,-46.55),resin=kt(0x393e45,.17,.49);
  // A recessed tail behind each contact, with a moulded comb at its root.
  C(plug,black,0,0,1.01,5.05,36.75,1.58);
  C(plug,resin,.995,0,.11,3.06,36.75,.22);
  C(plug,resin,-1.8875,0,.11,1.275,36.75,.22);
  for(const [a,b] of [[-18.375,-16.365],[2.395,7.765],[16.365,18.375]])
    C(plug,resin,-.8925,(a+b)/2,.11,.715,b-a,.22);
  for(const [start,count] of [[-15.875,14],[8.255,6]])
    for(let j=0;j<count;j++)C(plug,resin,-.8925,start+(j+.5)*1.27,.11,.715,.29,.22);
  u2GuideEars(plug,black,nickel);
  for(const [id,lo,hi,key] of [['P',-16.695,3.875,3.875],['S',6.285,16.695,7.435]]){
    // Both long legs face the drive bottom. Their hooks flank a 2.41 mm air gap.
    const blade=u2Shape('sata:'+id,[[-.535,0],[-.535,-4.6],[-.235,-4.9],
      [.315,-4.9],[.615,-4.6],[.615,0]],hi-lo);
    sl(plug,blade,resin,0,hi,0).rotation.x=Math.PI/2;
    const hook=u2Shape('sata:hook',[[-.535,0],[-1.635,0],[-1.635,-4.60],
      [-1.335,-4.90],[-.235,-4.9],[-.535,-4.6]],1.15);
    sl(plug,hook,resin,0,key,0).rotation.x=Math.PI/2;
  }
  // Coined, chamfered tips: long grounds / pre-charge leads precede the
  // short pads by 0.50 mm. The P4/P12 springs also reach 0.50 mm farther.
  u2Lands((y,plane,wide,long)=>{
    if(!wide)return;
    const len=long?4.40:3.90;
    const land=u2Shape('sata:land'+len,[[.22,-.42],[-len+.13,-.42],[-len,-.29],
      [-len,.29],[-len+.13,.42],[.22,.42]],.08);
    sl(plug,land,gold,plane+.08,y,0).rotation.y=-Math.PI/2;
  });
}

// A pierced fold backed by the drive's silver mounting tabs. The tapered
// rings seat the four low-profile heads below the chassis guide clearance.
function sataBottomFlange(deck,side){
  const flange=u2Shape('sata:flange',[[-57,-2.7],[-55,-4.91],[46,-4.91],
    [47,-3.91],[47,4.99],[-57,4.99]],.95,[[-43.85,0,2.68],[32.75,0,2.68]]);
  const lip=sl(deck,flange,qn,-6.375,side*30.86,0);
  lip.rotation.y=-Math.PI/2;lip.scale.y=side;
  const seat=sataTurning('seat',[[1.64,-.95],[2.68,-.95],[2.68,0],[2.54,0],[1.64,-.86],[1.64,-.95]]);
  for(const z of [-43.85,32.75])sl(deck,seat,Ke,-7.325,side*30.86,z).rotation.z=Math.PI/2;
}
function sataTurning(name,profile){
  const id='sata:lathe:'+name;
  let geometry=Vr.get(id);
  if(!geometry){
    geometry=new $r(profile.map(p=>new it(...p)),16);
    Vr.set(id,geometry);
  }
  return geometry;
}
function sataBolt(deck,key,y,z){
  const bolt=joint(deck,key,-7.325,y,z,(g,p)=>{
    // Full thread travel at 0.5 mm per turn, then lift straight clear.
    const turn=Math.min(p/.62,1);
    g.rotation.z=Math.PI/2;g.rotation.y=turn*11*Math.PI;
    g.position.x-=turn*2.75+Math.max(0,(p-.62)/.38)*13.25;
    g.visible=p<.998;
  },[0,.15,0]);
  bolt.rotation.order='ZYX';bolt.rotation.z=Math.PI/2;
  sataScrewBody(bolt);
  // A right-hand, 0.5 mm pitch ridge, visible when removing the SSD.
  let thread=Vr.get('sata:thread');
  if(!thread){
    const xyz=[],faces=[];
    for(let i=0;i<=48;i++){
      const a=i*Math.PI/5,y=-3.42+i*.05;
      for(const [r,dy] of [[1.31,-.12],[1.465,0],[1.31,.12]])
        xyz.push(r*Math.cos(a),y+dy,-r*Math.sin(a));
      if(i)for(const k of [3*i-3,3*i-2])faces.push(k,k+3,k+4,k,k+4,k+1);
    }
    thread=new Ye();thread.setAttribute('position',new he(xyz,3));thread.setIndex(faces);
    thread.computeVertexNormals();Vr.set('sata:thread',thread);
  }
  sl(bolt,thread,Ln,0,0,0);
  target(deck,key+'/hole',-7.325,y,z);
}
function sataScrewBody(bolt){
  const shank=sataTurning('m3',[[0,-3.70],[1.14,-3.70],[1.35,-3.48],
    [1.35,-.91],[1.53,-.91],[2.38,-.10],[2.38,-.045],[0,-.045]]);
  sl(bolt,shank,Ce,0,0,0);
  // The cross is an opening with a dark floor, not a decal over the head.
  let face=Vr.get('sata:phillips');
  if(!face){
    const head=new Zs(),slot=new Gs();
    head.absarc(0,0,2.38,0,Math.PI*2,false);
    for(const [j,[u,v]] of [[-.35,1.69],[.35,1.69],[.35,.57],[.57,.35],[1.69,.35],
      [1.69,-.35],[.57,-.35],[.35,-.57],[.35,-1.69],[-.35,-1.69],[-.35,-.57],
      [-.57,-.35],[-1.69,-.35],[-1.69,.35],[-.57,.35],[-.35,.57]].entries())
      slot[j?'lineTo':'moveTo'](u,v);
    slot.closePath();head.holes.push(slot);
    face=new vs(head,{depth:.19,bevelEnabled:false,curveSegments:8});Vr.set('sata:phillips',face);
  }
  sl(bolt,face,Ln,0,-.045,0).rotation.x=-Math.PI/2;
  yt(bolt,Pe,0,-.032,0,1.79,.022,'y',16);
}

// MNL-2614 p.46, fig. 3-8 and the 05-SC97335 ABS insert:
// https://www.supermicro.com/manuals/superserver/4U/MNL-2614.pdf#page=46
// https://i.ebayimg.com/images/g/42wAAeSwTVxpYOzt/s-l1600.jpg
// All dimensions below are fitted to the carrier. The dummy and its hardware
// stay on the deck during service, with no SSD joint or loose screw targets.
function driveFiller(deck,nvme,pinX,pinZ,labels){
  const resin=kt(0xd9d6bf,.04,.63),rim=kt(0xe8e5d3,.04,.63),shade=kt(0xc4c1ac,.04,.63);
  const slab=(id,mat,x,depth,outline,holes=[])=>{
    const m=sl(deck,trayStamp('filler:'+id,outline,holes,depth),mat,x,0,0);
    m.rotation.y=-Math.PI/2;return m;
  };
  if(nvme){
    // MCP-220-00167-0B has an open centre, raised lip and four side sockets.
    // https://www.ebay.com/itm/255977730110 (views 1–4 and 9)
    const loop=(length,width,r)=>{
      const points=[];
      for(const [j,[a,b]] of [[1,1],[-1,1],[-1,-1],[1,-1]].entries())
        for(let i=0;i<=5;i++){
          const t=(j+i/5)*Math.PI/2;
          points.push([-5.55+a*(length/2-r)+r*Math.cos(t),b*(width/2-r)+r*Math.sin(t)]);
        }
      return points;
    };
    const window=loop(58.2,39.6,4.9);
    slab('frame',resin,-5.25,1.32,loop(87.8,69.6,1.2),[window]);
    slab('lip',rim,-2.24,3.01,loop(61.1,42.5,6.35),[window]);
    const wall=u2Shape('filler:rail',[[-5.25,-48.26],[-.52,-48.26],[-.52,37.16],[-5.25,37.16]],
      1.35,pinZ.map(z=>[pinX,z,1.36]));
    const lug=u2Shape('filler:lug',[[-5.25,-3.06],[-.52,-3.06],[-.52,3.06],[-5.25,3.06]],
      4.1,[[pinX,0,1.36]]);
    for(const s of Li){
      sl(deck,wall,resin,0,s>0?34.8:-33.45,0).rotation.x=Math.PI/2;
      for(const z of pinZ){
        sl(deck,lug,resin,0,s>0?33.45:-29.35,z).rotation.x=Math.PI/2;
        yt(deck,rim,-2.94,s*29.35,z,3.05,4.62,'x');
      }
      C(deck,resin,-2.89,0,-5.55+s*43.29,4.72,67.02,1.22,.22);
      yt(deck,shade,-5.225,s*10.9,30,3.07,.06,'x',24);
    }
    return;
  }

  // The six arched vents at each end turn the corner into the floor.
  // Keep the rear row well in front of the live backplane guideposts.
  const floor=[],bottom=-6.34,top=-4.94;
  for(const s of Li){
    const z=s<0?-49.4:37.86,wall=[[bottom,-33.45]],notches=[[z,-33.45]];
    for(let j=0;j<6;j++){
      const y=(j-2.5)*8.36,r=s<0?[3.3,2.88,1.58,1.58,2.88,3.3][j]:1.58;
      wall.push([bottom,y-r]);notches.push([z,y-r]);
      for(let k=0;k<=8;k++){
        const a=Math.PI*k/8,v=y-r*Math.cos(a);
        wall.push([-3.66+r*Math.sin(a),v]);
        notches.push([z-s*(1.44+r*Math.sin(a)),v]);
      }
      wall.push([bottom,y+r]);notches.push([z,y+r]);
    }
    wall.push([bottom,33.45],[6.18,33.45],[6.18,30.6],[5.8,30],[4.1,29.6],[3.62,28.9],
      [3.62,-28.9],[4.1,-29.6],[5.8,-30],[6.18,-30.6],[6.18,-33.45]);
    notches.push([z,33.45]);
    floor.push(...(s<0?notches:notches.reverse()));
    sl(deck,u2Shape('filler:vents'+s,wall,1.42),resin,0,0,s<0?z-1.42:z);
  }
  slab('floor',resin,top,top-bottom,floor);
  // Recessed sides with sloping inner walls and five transverse stiffeners.
  const rib=u2Shape('filler:rib',[[bottom,27.54],[bottom,34.8],[4.9,34.8],[4.9,31.4]],.98);
  const ramp=u2Shape('filler:ramp',[[bottom,27.05],[bottom,28.59],[4.9,32.45],[4.9,30.91]],62.2);
  for(const s of Li){
    sl(deck,ramp,resin,0,0,-36.65).scale.y=s;
    for(let j=-2;j<=2;j++)sl(deck,rib,shade,0,0,-6.04+j*10.35).scale.y=s;
    C(deck,rim,5.54,s*32.9,-5.55,1.28,3.8,62.2,.27);
    for(const [a,b] of [[-50.82,-36.65],[25.55,39.28]])
      C(deck,resin,-.08,s*34.125,(a+b)/2,12.52,1.35,b-a,.36);
    for(const z of pinZ){
      const y=s*30.86;
      yt(deck,resin,-2.19,y,z,2.55,5.5,'x',20);
      yt(deck,rim,.73,y,z,2.15,.34,'x',20);
      const screw=Xe(deck,-7.325,y,z);
      screw.rotation.z=Math.PI/2;sataScrewBody(screw);
    }
  }
  // Shallow mould impressions and raised material legend on the inside.
  if(!labels.filler){
    const marks=Js(49,55,10,c=>{
      c.lineWidth=.28;c.font='bold 2.6px Arial';c.textAlign='center';
      for(const [d,color] of [[.18,'#aaa791'],[0,'#efecdb']]){
        c.save();c.translate(d,d);c.fillStyle=c.strokeStyle=color;
        c.beginPath();c.roundRect(3.2,4.2,42.6,10,5);c.stroke();
        for(const x of [8.3,24.5,40.7]){
          c.beginPath();c.arc(x,27.2,4.93,0,2*Math.PI);c.stroke();
          for(let j=0;j<12;j++){
            c.save();c.translate(x,27.2);c.rotate(j*Math.PI/6);
            c.fillRect(-.14,3.18,.28,1.1);c.restore();
          }
        }
        c.fillText('05-SC97335-XX00C001',24.5,38.3);
        c.fillText('MATERIAL:ABS',24.5,43.1);
        c.restore();
      }
    },.04,.63);
    marks.alphaTest=.4;labels.filler=marks;
  }
  const mark=Wr(deck,labels.filler,top+.044,0,4,49,55);
  mark.rotation.y=Math.PI/2;mark.rotateZ(-Math.PI/2);
}

// SFF-8639 rev 2.2, figures 5-1..5-5 and table 6-1. All offsets
// measured from tongue datums A and B. Use one layout for both halves.
function u2Lands(emit){
  const row=(count,start,step,plane,wide,long,first=[])=>{
    for(let j=0;j<count;j++)
      emit(start+j*step,plane,wide,long.includes(j),first.includes(j));
  };
  row(15,-15.875,1.27,-.615,true,[2,3,5,8,9,10,11,12],[3,11]); // P15..P1
  row(6,3.08,.8,-1.635,false,[]);                              // E6..E1
  row(7,8.255,1.27,-.615,true,[0,3,6]);                       // S7..S1
  row(9,-15.72,.8,.615,false,[3,6]);                          // E25..E17
  row(21,-8.52,.8,.615,false,[0,3,6,9,12,14,17,20]);          // S28..S8
  row(10,8.28,.8,.615,false,[1,4,7]);                         // E16..E7
}
// Reuse each extrusion on the four NVMe carriers. Axes of the sketch
// are XY for the socket, XZ for the rails, ZY for the drive underside.
function u2Shape(id,outline,depth,bores=[]){
  const name='u2:'+id;
  let geom=Vr.get(name);
  if(!geom){
    const s=new Zs();
    outline.forEach(([x,y],j)=>s[j?'lineTo':'moveTo'](x,y));s.closePath();
    for(const [x,y,r] of bores){
      const h=new Gs();h.absarc(x,y,r,0,2*Math.PI,true);s.holes.push(h);
    }
    geom=new vs(s,{depth,bevelEnabled:false,curveSegments:8});Vr.set(name,geom);
  }
  return geom;
}
function u2TrayFlange(deck,side){
  // The folded shelf leaves the centre open. The four punched holes
  // line up with the unused M3 bottom bores, not the clip pivots.
  const rail=u2Shape('flange',[[-56,-2.7],[-54,-4.3],[42.8,-4.3],[42.8,4.3],[-53.5,4.3],[-56,2.1]],
    .8,[[-43.85,0,2.04],[32.75,0,2.04]]);
  sl(deck,rail,qn,-6.6,side*30.86,0).rotation.y=-Math.PI/2;
}
function u2DriveBody(ssd,shell,trim,nickel,black,gold){
  const box=(...v)=>C(ssd,...v),zs=[-37.15,39.45],mid=-1.05;
  const face=(geo,material,x,y=0,z=0)=>{
    const slab=sl(ssd,geo,material,x,y,z);slab.rotation.y=-Math.PI/2;return slab;
  };
  const edge=kt(0x101115,.29,.55),anodized=kt(0x282a30,.49,.42),resin=kt(0x454951,.15,.51);
  const round=(z,y,r=1.45)=>{
    const points=[];
    for(const [a,b,t] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])
      for(let i=0;i<=4;i++){
        const angle=Math.PI*(t+i*.25)/2;
        points.push([mid+a*(z-r)+Math.cos(angle)*r,b*(y-r)+Math.sin(angle)*r]);
      }
    return points;
  };
  // The connector end has an offset cutaway at the height of the PCB.
  // The end shoulders clear the socket walls, the shroud clears its guideposts.
  const arm=[[-51.15,-32.39],[-51.15,-26.54],[-44.75,-26.54],[-44.75,16.94],
    [-51.15,16.94],[-51.15,32.39],[49.05,32.39],[49.05,-32.39]];
  face(u2Shape('ps:base',arm,3.60),shell,.36);
  box(shell,3.47,0,mid,6.22,64.78,100.2);
  box(kt(0x25653a,.28,.47),.265,-4.8,-47.15,.17,36.55,4.8);
  const wall=u2Shape('ps:wall',[[-6.49,-50.40],[-5.74,-51.15],[6.58,-51.15],[6.58,49.05],
    [-5.77,49.05],[-6.49,48.33],[-6.49,32.3],[-4.95,30.88],[-4.95,-31.82],
    [-6.49,-33.27]],2.535,zs.map(z=>[-3.6,z,1.43]));
  const shoe=u2Shape('ps:shoe',[[-6.51,-4.02],[6.43,-4.52],[6.43,4.52],[-6.51,4.02]],.04,[[-3.6,0,1.43]]);
  const footOutline=[[-4.07,4.064],[-4.07,0]];
  for(let i=1;i<=12;i++)footOutline.push([-4.07*Math.cos(Math.PI*i/12),-3.89*Math.sin(Math.PI*i/12)]);
  footOutline.push([4.07,4.064]);
  const foot=u2Shape('ps:foot',footOutline,.067,[[0,0,1.43]]);
  for(const d of [-1,1]){
    sl(ssd,wall,shell,0,d>0?34.925:-32.39,0).rotation.x=Math.PI/2;
    for(const z of zs){
      sl(ssd,shoe,nickel,0,d>0?34.965:-34.925,z).rotation.x=Math.PI/2;
      face(foot,nickel,-6.51,d*30.86,z).scale.y=d;
      yt(ssd,edge,-3.6,d*32.397,z,1.424,.021,'y',20);
      yt(ssd,edge,-3.263,d*30.86,z,1.426,.044,'x',20);
    }
  }
  // Fourteen deep, straight air channels. Leave the ends of the outside
  // channels short of the four bare aluminium mounting ears.
  const holes=[],mounts=[];
  for(const d of [-1,1])for(const z of zs)mounts.push([z,d*30.86,1.43]);
  for(let i=0;i<14;i++){
    const y=(i-6.5)*4.76,v=Math.abs(y),a=v>26?-32.75:-37.32,b=31.12;
    const h=i===0||i===13?1.31:1.52;
    holes.push([[a+.25,y-h],[b-.21,y-h],[b,y-h+.21],[b,y+h-.21],
      [b-.21,y+h],[a+.25,y+h],[a,y+h-.25],[a,y-h+.25]]);
  }
  face(trayStamp('ps:fins',arm,holes,3.27,mounts),anodized,-3.24);
  for(let i=-6;i<=6;i++){
    const y=i*4.76,start=Math.abs(i)===6?-32.86:-37.36;
    box(trim,-6.525,y,(31.1+start)/2,.035,1.28,31.1-start);
  }
  // At the mouth of the socket the plastic extends over the lower shell.
  box(resin,-5.80,-4.8,-45.67,.63,42.62,1.88,.14);
  box(resin,-5.80,.25,-44.39,.63,5.04,.85,.08);
  face(u2Shape('ps:seam',round(49.9,34.70),.19),edge,6.77);
  const bolts=[[-46.23,20.67,3.62],[35.65,20.67,3.62],...zs.map(z=>[z,-29.08,3.62])];
  face(u2Shape('ps:lid',round(50.04,34.84),1.13,bolts),trim,7.90);
  for(const [z,y] of bolts){
    yt(ssd,edge,6.93,y,z,3.60,.22,'x',28);
    yt(ssd,shell,7.10,y,z,3.11,.26,'x',24);
    yt(ssd,black,7.33,y,z,2.49,.45,'x',24);
    yt(ssd,edge,7.573,y,z,.85,.045,'x',12);
    for(let i=0;i<3;i++)box(edge,7.574,y,z,.046,.59,2.57).rotation.x=i*Math.PI/3;
  }
  for(const d of [-1,1])box(edge,5.39,d*30.65,49.066,1.87,1.74,.06);
  // Plug datum C is 8.45 mm ahead of the PCB face at full insertion.
  const plug=Xe(ssd,-2.94,-4.8,-46.55);
  C(plug,black,0,0,.98,5.05,36.75,1.64);
  C(plug,resin,0,0,.08,5.05,36.75,.16);
  // Chamfer on the nose and a 4.85 mm wide raised key on the P/S face.
  const blade=u2Shape('blade',[[-.535,0],[-.535,-4.6],[-.235,-4.9],[.235,-4.9],[.535,-4.6],[.535,0]],33.43);
  sl(plug,blade,resin,0,16.715,0).rotation.x=Math.PI/2;
  const key=u2Shape('key',[[-.53,0],[-1.555,0],[-1.555,-4.5],[-1.155,-4.9],[-.23,-4.9],[-.53,-4.6]],4.85);
  sl(plug,key,resin,0,7.505,0).rotation.x=Math.PI/2;
  u2GuideEars(plug,resin,nickel);
  u2Lands((y,plane,wide,long)=>{
    const span=long?4.4:3.9;
    const half=wide?.42:.225,tip=wide?.12:.08;
    const pad=u2Shape('ps:pad'+half+':'+span,[[.06,-half],[-span+tip,-half],[-span,-half+tip],
      [-span,half-tip],[-span+tip,half],[.06,half]],.08);
    sl(plug,pad,gold,plane>0?plane:plane+.08,y,0).rotation.y=-Math.PI/2;
  });
}
function u2GuideEars(plug,black,nickel){
  // The guide wells are open at the nose. Their blind ends are recessed
  // behind datum C, in the two end cutouts of the moulding.
  for(const d of [-1,1]){
    C(plug,black,0,d*20.965,-1.55,5.05,.8,6.7);
    for(const s of [-1,1])C(plug,black,s*2.125,d*19.47,-1.55,.8,2.19,6.7);
    C(plug,black,1.28,d*18.635,-1.55,.92,.52,6.7);
    C(plug,black,0,d*19.47,1.67,3.45,2.19,.26);
    C(plug,nickel,-2.548,d*19.47,-.99,.07,1.24,1.74);
  }
}
function u2Socket(n,x,resin,gold){
  // SFF-8639, figure 5-5. 8.15 mm vertical socket, 5.2 mm well.
  const g=Xe(n,x,38.7,245.8),box=(...v)=>C(g,...v);
  box(resin,0,0,1.475,5.52,44.73,2.95);
  box(resin,1.87,0,5.55,1.78,36.19,5.2);
  box(resin,-2.44,0,5.55,.64,36.19,5.2);
  for(const [a,b] of [[-18.095,2.60],[7.56,18.095]])box(resin,-1.55,(a+b)/2,5.55,1.14,b-a,5.2);
  for(const d of [-1,1]){
    box(resin,0,d*17.47,5.55,4.46,1.25,5.2);
    box(Re,0,d*22.365,1.10,3.34,.35,2.2);
    // Tapered blind-mate guideposts, centred on ±19.625 mm.
    const pin=u2Shape('guide',[[2.95,-.59],[8.65,-.59],[9.61,-.16],[9.61,.16],[8.65,.59],[2.95,.59]],1.9);
    sl(g,pin,resin,.95,d*19.625,0).rotation.y=-Math.PI/2;
  }
  u2Lands((y,plane,wide,long,first)=>{
    const d=Math.sign(plane),a=Math.abs(plane),w=wide?.4:.35;
    const z=first?6.75:6.25; // P4/P12 are 0.5 mm closer to the mouth.
    // A bent stamped leaf. Keep the tangent patch flat and both edges
    // solid. A seven-point section is shared across all 24 sockets.
    const path=[[a+.39,2.93],[a,z-.08],[a,z+.08],[a+.31,z+.74],
      [a+.41,z+.70],[a+.10,z],[a+.49,2.93]];
    const spring=u2Shape('leaf:'+plane+':'+w+':'+z,path.map(([u,v])=>[d*u,v]),w);
    sl(g,spring,gold,0,y+w/2,0).rotation.x=Math.PI/2;
  });
}

// RackLab / model/assets.js
const Sc = new Map(),
  Vr = new Map(),
  Ec = new Map();
function kt(n, t = 0.35, e = 0.5) {
  const i = `${typeof n}:${n}:${t}:${e}`;
  let s = Sc.get(i);
  return (
    s || ((s = new Ri({ color: n, metalness: t, roughness: e })), Sc.set(i, s)),
    s
  );
}
function Xe(n, t = 0, e = 0, i = 0) {
  const s = new Oe();
  return (s.position.set(t, e, i), n.add(s), s);
}
function sl(n, t, e, i, s, r) {
  const o = new Kt(t, typeof e == "object" ? e : kt(e));
  return (o.position.set(i, s, r), n.add(o), o);
}
function C(n, t, e, i, s, r, o, a, c = 0) {
  const l = `box:${r}:${o}:${a}:${c}`;
  let h = Vr.get(l);
  return (
    h ||
      ((h = c > 0 ? i_(new il(r, o, a, 1, c)) : new Ni(r, o, a)), Vr.set(l, h)),
    sl(n, h, t, e, i, s)
  );
}
function yt(n, t, e, i, s, r, o, a = "y", c = 16) {
  const l = `cyl:${r}:${o}:${c}`;
  let h = Vr.get(l);
  h || ((h = new ja(r, r, o, c)), Vr.set(l, h));
  const u = sl(n, h, t, e, i, s);
  return (
    a === "x" && (u.rotation.z = -Math.PI / 2),
    a === "z" && (u.rotation.x = Math.PI / 2),
    u
  );
}
function Nn(n, t, e, i, s, r, o, a, c = "front", l) {
  const h = Math.min(2048, Math.ceil((96 * o) / a)),
    u = JSON.stringify([t, e, h, l]);
  let p = Ec.get(u);
  if (!p) {
    const g = document.createElement("canvas");
    ((g.width = h), (g.height = 96));
    const _ = g.getContext("2d");
    (l && ((_.fillStyle = l), _.fillRect(0, 0, h, g.height)),
      (_.font = "bold 80px sans-serif"),
      (_.fillStyle = e),
      (_.textAlign = "center"));
    const m = _.measureText(t),
      f =
        (g.height + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    _.fillText(t, h / 2, f, h * 0.96);
    const S = new _s(g);
    ((S.colorSpace = be),
      (S.anisotropy = 4),
      (p = new Ui({
        map: S,
        transparent: !0,
        depthWrite: !1,
        toneMapped: !1,
        polygonOffset: !0,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })),
      Ec.set(u, p));
  }
  const d = sl(n, new gn(o, a), p, i, s, r);
  return (
    c === "top" && (d.rotation.x = -Math.PI / 2),
    c === "rear" && (d.rotation.y = Math.PI),
    c === "left" && (d.rotation.y = -Math.PI / 2),
    c === "right" && (d.rotation.y = Math.PI / 2),
    d
  );
}
function Fo(n) {
  const t = new Map(),
    e = new Map();
  function i(o, a, terminal) {
    for (let c = o.children.length - 1; c >= 0; --c) {
      const l = o.children[c];
      if (l.userData.joint) { Fo(l); continue; }
      if (!l.visible) continue;
      l.matrixAutoUpdate && l.updateMatrix();
      const h = new ae().multiplyMatrices(a, l.matrix);
      const key = l.userData.terminal ?? terminal;
      if ((l.children.length && i(l, h, key), l.children.length)) continue;
      if (l instanceof Oe) {
        o.remove(l);
        continue;
      }
      if (!(l instanceof Kt) || l.type !== "Mesh" || l instanceof cf) continue;
      const { geometry: u, material: p } = l;
      if (
        Array.isArray(p) ||
        p.transparent ||
        !p.visible ||
        p.vertexColors ||
        !u.attributes.normal ||
        u.drawRange.start !== 0 ||
        u.drawRange.count !== 1 / 0 ||
        Object.keys(u.attributes).some(
          (f) => !["position", "normal", "uv"].includes(f),
        )
      )
        continue;
      let d = e.get(p);
      if (!d) {
        if (
          ((d = { key: p.uuid }),
          p instanceof Ri &&
            p.constructor === Ri &&
            !p.clippingPlanes &&
            p.onBeforeCompile === gs.prototype.onBeforeCompile &&
            !Object.values(p).some((f) => f instanceof De))
        ) {
          const { uuid: f, color: S, name: E, ...v } = p.toJSON();
          d = { key: JSON.stringify(v), color: p.color };
        }
        e.set(p, d);
      }
      const { color: g } = d,
        _ = `${d.key}:${l.castShadow}:${l.receiveShadow}:${l.layers.mask}:${l.renderOrder}`;
      let m = t.get(_);
      if (!m) {
        let f = p;
        if (g && p instanceof Ri) {
          const S = p.clone();
          (S.color.set(16777215), (S.vertexColors = !0), (f = S));
        }
        ((m = { source: l, material: f, parts: [], vertices: 0, indices: 0 }),
          t.set(_, m));
      }
      (m.parts.push({ geometry: u, matrix: h, color: g, key }),
        (m.vertices += u.attributes.position.count),
        (m.indices += u.index?.count ?? u.attributes.position.count),
        o.remove(l));
    }
  }
  i(n, new ae());
  const s = new I(),
    r = new Xt();
  for (const {
    source: o,
    material: a,
    parts: c,
    vertices: l,
    indices: h,
  } of t.values()) {
    const u = new Float32Array(l * 3),
      p = new Float32Array(l * 3),
      d = a.vertexColors ? new Float32Array(l * 3) : null,
      g = d ? null : new Float32Array(l * 2),
      _ = l > 65535 ? new Uint32Array(h) : new Uint16Array(h);
    // Keep each source mesh's bounds so picking can skip unrelated triangles.
    const ranges = c.length > 1 && h > 1500 ? [] : null;
    let m = 0,
      f = 0;
    // Retain the mating half for exact picking after geometry batching.
    // Adjacent faces of one fitting share a single index interval.
    const terminals=[];
    for (const { geometry: v, matrix: T, color: A, key } of c) {
      const { position: w, normal: P, uv: y } = v.attributes;
      r.getNormalMatrix(T);
      for (let z = 0; z < w.count; ++z) {
        const V = m + z;
        (s
          .fromBufferAttribute(w, z)
          .applyMatrix4(T)
          .toArray(u, V * 3),
          s
            .fromBufferAttribute(P, z)
            .applyNormalMatrix(r)
            .toArray(p, V * 3),
          A && d && A.toArray(d, V * 3),
          y && g && ((g[V * 2] = y.getX(z)), (g[V * 2 + 1] = y.getY(z))));
      }
      const M = v.index,
        L = M?.count ?? w.count,
        U = T.determinant() < 0;
      if (key) {
        const last=terminals.at(-1);
        if(last?.key===key&&last.end===f)last.end+=L;
        else terminals.push({start:f,end:f+L,key});
      }
      if (ranges) {
        const {tubularSegments:len,radialSegments:rings}=v.parameters??{};
        // Use short spans for the curved looms: a single bound over both
        // ends encompasses large empty regions of the chassis.
        if(len>=15 && rings && L===len*rings*6){
         for(let k=0;k<len;k+=7){
          const q=Math.min(k+7,len);
          const box=new ln().setFromArray(u.subarray((m+k*(rings+1))*3,(m+(q+1)*(rings+1))*3));
          ranges.push({box,start:f+k*rings*6,count:(q-k)*rings*6});
         }
        }else{
         const box = new ln().setFromArray(u.subarray(m * 3, (m + w.count) * 3));
         ranges.push({ box, start: f, count: L });
        }
      }
      for (let z = 0; z < L; z += 3) {
        _[f++] = m + (M ? M.getX(z) : z);
        const V = m + (M ? M.getX(z + 1) : z + 1),
          k = m + (M ? M.getX(z + 2) : z + 2);
        ((_[f++] = U ? k : V), (_[f++] = U ? V : k));
      }
      m += w.count;
    }
    const S = new Ye();
    (S.setAttribute("position", new Fe(u, 3)),
      S.setAttribute("normal", new Fe(p, 3)),
      d && S.setAttribute("color", new Fe(d, 3)),
      g && S.setAttribute("uv", new Fe(g, 2)),
      S.setIndex(new Fe(_, 1)));
    const E = new Kt(S, a);
    if (ranges) E.userData.pickRanges = ranges;
    if (terminals.length) E.userData.terminals = terminals;
    ((E.castShadow = o.castShadow),
      (E.receiveShadow = o.receiveShadow),
      (E.layers.mask = o.layers.mask),
      (E.renderOrder = o.renderOrder),
      n.add(E));
  }
}
const an = kt(10792886, 0.59, 0.34),
  Ln = kt(13752539, 0.59, 0.34),
  Ce = kt(7898251, 0.59, 0.34),
  wr = kt(14319696, 0.59, 0.34),
  Ns = kt(13083227, 0.59, 0.34),
  In = kt(1580322, 0.14, 0.54),
  Pe = kt(3159870, 0.14, 0.54),
  Ae = kt(593169, 0.14, 0.54),
  Gr = kt(15000271, 0.14, 0.54),
  xe = [-1, 1],
  gh = [-155, -52, 52, 155];
function Ks(n, t, e, i) {
  const s = document.createElement("canvas");
  ((s.width = n * e), (s.height = t * e));
  const r = s.getContext("2d");
  (r.scale(e, e), i(r));
  const o = new _s(s);
  return (
    (o.colorSpace = be),
    (o.anisotropy = 4),
    new Ri({
      map: o,
      metalness: 0.13,
      roughness: 0.55,
      polygonOffset: !0,
      polygonOffsetUnits: -2,
      polygonOffsetFactor: -1,
    })
  );
}
function qs(n, t, e, i, s, r, o) {
  const a = new Kt(new gn(r, o), t);
  return ((a.rotation.x = -Math.PI / 2), a.position.set(e, i, s), n.add(a), a);
}
function La(n, t, e, i) {
  const s = new Qa(i.map(([r, o, a]) => new I(r, o, a)));
  n.add(new Kt(new Zr(s, i.length * 2, e, 7, !1), t));
}
function ds(n, t, e, i, s, r = "cross") {
  (yt(n, Ce, t, e - 0.5, i, s * 1.24, 0.8, "y", 12),
    yt(n, Ln, t, e, i, s, 0.85, "y", 12));
  const o = r === "torx" ? 3 : 2;
  for (let a = 0; a < o; a++)
    C(n, Pe, t, e + 0.44, i, 1.38 * s, 0.09, 0.31 * s).rotation.y =
      0.4 + (a * Math.PI) / o;
}
function u_() {
  const n = [],
    t = [];
  for (let i = 0; i <= 8; i++) {
    const s = i / 8;
    for (let r = 0; r <= 4; r++) {
      const o = r / 4 - 0.5,
        a = 14.5 + s * (27 - 2.4 * (2 * o) ** 6),
        c = 0.54 * s * s - 0.14 * s + o * (0.74 - 0.19 * s),
        l = 2.5 + (20 - 6 * s) * o - 7 * o * o + s;
      if ((n.push(a * Math.cos(c), a * Math.sin(c), l), i < 8 && r < 4)) {
        const h = i * 5 + r;
        t.push(h, h + 5, h + 1, h + 1, h + 5, h + 6);
      }
    }
  }
  const e = new Ye();
  return (
    e.setAttribute("position", new he(n, 3)),
    e.setIndex(t),
    e.computeVertexNormals(),
    e
  );
}
function f_() {
  const n = new Oe(),
    t = new Zs();
  t.moveTo(-47, -42);
  for (const [h, u] of [
    [-42, -47],
    [42, -47],
    [47, -42],
    [47, 42],
    [42, 47],
    [-42, 47],
    [-47, 42],
  ])
    t.lineTo(h, u);
  t.closePath();
  const e = new Gs();
  (e.absarc(0, 0, 43.5, 0, 2 * Math.PI, !0), t.holes.push(e));
  const i = new vs(t, { depth: 4, bevelEnabled: !1, curveSegments: 24 }),
    s = [
      [45.7, -21],
      [45.7, 21],
      [44, 23.7],
      [42.5, 20],
      [42.5, -20],
      [44, -23.7],
      [45.7, -21],
    ],
    r = new Kt(
      new $r(
        s.map(([h, u]) => new it(h, u)),
        48,
      ),
      Pe,
    );
  ((r.rotation.x = Math.PI / 2), n.add(r));
  for (const h of xe) {
    const u = new Kt(i, In);
    ((u.position.z = h * 22.5 - 2), n.add(u));
    for (const p of xe) {
      const d = h * 40,
        g = p * 40;
      (C(n, In, d, g, 0, 9.8, 9.8, 42),
        yt(n, Ae, d, g, 24.5, 4.4, 0.4, "z", 12),
        yt(n, Ce, d, g, 24.79, 3.1, 0.6, "z", 10),
        yt(n, Ae, d, g, 25.14, 1.7, 0.25, "z", 6),
        yt(n, Ae, d, g, -24.55, 3.65, 0.5, "z", 10));
    }
  }
  const o = u_(),
    a = kt(3751750, 0.14, 0.54).clone();
  a.side = wn;
  for (let h = 0; h < 9; h++) {
    const u = new Kt(o, a);
    ((u.rotation.z = (h * Math.PI * 2) / 9), n.add(u));
  }
  (yt(n, In, 0, 0, -1.7, 17.4, 37, "z", 28),
    yt(n, Pe, 0, 0, 17.6, 16.3, 1.8, "z", 28),
    yt(n, Ae, 0, 0, -20.5, 15.9, 2.8, "z", 28));
  const c = Ks(30, 30, 8, (h) => {
      ((h.fillStyle = "#171b21"),
        h.fillRect(0, 0, 30, 30),
        (h.strokeStyle = "#9baab1"),
        (h.lineWidth = 0.55),
        h.beginPath(),
        h.arc(15, 15, 14.2, 0, 2 * Math.PI),
        h.stroke(),
        (h.fillStyle = "#e8ecef"),
        (h.font = "bold 2.7px sans-serif"),
        (h.textAlign = "center"),
        h.fillText("SUPERMICRO", 15, 12),
        (h.fillStyle = "#b13737"),
        h.fillRect(5.5, 13.5, 19, 0.65),
        (h.fillStyle = "#cdd4d7"),
        (h.font = "2px monospace"),
        h.fillText("DC BRUSHLESS", 15, 17.5),
        h.fillText("12V  PWM", 15, 21));
    }),
    l = new Kt(new Za(15, 28), c);
  ((l.position.z = 18.57), n.add(l));
  for (let h = 0; h < 4; h++) {
    const u = (h * Math.PI) / 2 + Math.PI / 4,
      p = Math.cos(u),
      d = Math.sin(u);
    ((C(n, Pe, 29 * p, 29 * d, -19, 34, 4.6, 3.8).rotation.z = u + 0.27),
      (C(n, Ce, 35.5 * p, 35.5 * d, 22.2, 34, 1.65, 1.6).rotation.z = u));
  }
  for (const h of [20, 28, 36]) {
    const u = new Kt(new js(h, 0.66, 4, 40), Ce);
    ((u.position.z = 23.35), n.add(u));
  }
  return n;
}
function d_(n) {
  // Replace the CPU cooler's trim on this clone with the Delta cartridge.
  n.clear();
  const resin=kt(0xe2cfa5,.09,.51), shell=kt(0x292a2c,.14,.54),
    blade=kt(0x26292e,.14,.54).clone(),tau=2*Math.PI;
  blade.side=wn;
  const rim=[[-25,-45],[-35,-41],[-42,-33],[-45,-24],[-45,25],[-41,35],[-33,42],[-24,45],[25,45],[35,41],[42,33],[45,24],[45,-25],[41,-35],[33,-42],[24,-45]];
  function flange(mat,z,depth,guard){
    const shape=new Zs(),hole=new Gs();
    const R=guard?47.8:46, c=guard?1.5:2.6;
    shape.moveTo(-R+c,-R);
    for(const [x,y] of [[R-c,-R],[R,-R+c],[R,R-c],[R-c,R],[-R+c,R],[-R,R-c],[-R,-R+c]])shape.lineTo(x,y);
    shape.closePath();
    if(guard){
      hole.moveTo(...rim[0]);for(const p of rim.slice(1))hole.lineTo(...p);
      hole.closePath();
    }else hole.absarc(0,0,43.8,0,tau,true);
    if(z<0){
      const port=new Gs();
      port.moveTo(-43.4,-37.28);port.lineTo(-37.7,-37.28);port.lineTo(-37.7,-27.55);port.lineTo(-43.4,-27.55);port.closePath();
      shape.holes.push(port);
    }
    if(z===-19){
      // Two recessed webs per corner, except for the wire exit.
      for(const sx of xe)for(const sy of xe)for(const swap of [0,1]){
        if(sx<0&&sy<0&&swap)continue;
        const pocket=new Gs();
        const outline=[[20.8,44.65],[37.37,44.65],[37.02,41.35],[37.47,39.64],[35.17,37.35],[32.28,39.46],[27.19,42.15]];
        for(const [j,[x,y]] of outline.entries())pocket[j?'lineTo':'moveTo'](sx*(swap?y:x),sy*(swap?x:y));
        pocket.closePath();shape.holes.push(pocket);
      }
    }
    shape.holes.push(hole);
    for(const x of xe)for(const y of xe){
      const bore=new Gs();bore.absarc(x*41.25,y*41.25,2.25,0,tau,true);shape.holes.push(bore);
    }
    sl(n,new vs(shape,{depth,bevelEnabled:false,curveSegments:16}),mat,0,0,z);
  }
  flange(shell,-19,2.25,false);flange(In,-16.75,1.35,false);flange(shell,15.4,3.6,false);flange(resin,19,2.45,true);
  const duct=[[45.8,-16],[45.8,16],[44,18.6],[42.72,14],[42.72,-14],[44,-18.6],[45.8,-16]];
  sl(n,new $r(duct.map(v=>new it(...v)),64),shell,0,0,0).rotation.x=Math.PI/2;
  // Five independent, pitched blades. The CPU coolers keep their own impeller.
  const pos=[],indices=[];
  for(let i=0;i<=8;i++)for(let k=0;k<=6;k++){
    const s=i/8,q=k/6-.5,r=22.45+s*(19.51-1.82*(2*q)**6),
      a=.21*s*s-.05*s+q*(.95-.18*s),z=.95+q*(24.6-6.9*s)-9*q*q+1.3*s;
    pos.push(r*Math.cos(a),r*Math.sin(a),z);
    if(i<8&&k<6){const j=i*7+k;indices.push(j,j+7,j+1,j+1,j+7,j+8)}
  }
  const rotor=new Ye();
  rotor.setAttribute('position',new he(pos,3));rotor.setIndex(indices);rotor.computeVertexNormals();
  for(let j=0;j<5;j++)sl(n,rotor,blade,0,0,0).rotation.z=j*tau/5+.13;
  yt(n,In,0,0,-.69,22.8,27.98,'z',48);
  yt(n,shell,0,0,-16.85,23.83,3.95,'z',48);
  // The ventilated face is a pierced ring, with a recessed bearing cup below it.
  const face=new Zs();
  for(let j=0;j<48;j++)face[j?'lineTo':'moveTo'](22.8*Math.cos(j*tau/48),22.8*Math.sin(j*tau/48));
  face.closePath();
  for(let j=-1;j<15;j++){
    const cut=new Gs();
    if(j<0){
      for(let i=0;i<40;i++)cut[i?'lineTo':'moveTo'](10.64*Math.cos(i*tau/40),-10.64*Math.sin(i*tau/40));
      cut.closePath();
    }else cut.absarc(18.55*Math.cos(j*tau/15),18.55*Math.sin(j*tau/15),1.45,0,tau,true);
    face.holes.push(cut);
  }
  sl(n,new vs(face,{depth:1.52,bevelEnabled:false,curveSegments:6}),kt(0x42464a,.14,.54),0,0,14.47);
  yt(n,Ae,0,0,13.87,22.05,1.17,'z',40);
  yt(n,Pe,0,0,14.62,6.21,.8,'z',32);
  yt(n,shell,0,0,15.43,3.58,1.28,'z',24);
  yt(n,Ce,0,0,16.16,1.53,1.23,'z',20);
  yt(n,Ln,0,0,16.79,1.06,.12,'z',16);
  // On the intake, seven long ribs sweep clockwise. Six shorter ribs protect
  // the accessible half above the horizontal centreline. Clip to the actual rim.
  function vane(z,depth,mat,ri,ro,angle,bend,w,steps){
    const path=new Zs();
    for(let side=0;side<2;side++)for(let k=0;k<=steps;k++){
      const f=side?1-k/steps:k/steps,r=ri+(ro-ri)*f,
        a=angle+bend(f,r)+(side-.5)*w/r;
      path[side||k?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a));
    }
    path.closePath();
    return sl(n,new vs(path,{depth,bevelEnabled:false}),mat,0,0,z);
  }
  for(const r of [11.68,32.42]){
    const ring=new Zs(),opening=new Gs();
    ring.absarc(0,0,r+1.1,0,tau,false);opening.absarc(0,0,r-1.1,0,tau,true);ring.holes.push(opening);
    sl(n,new vs(ring,{depth:2.3,bevelEnabled:false,curveSegments:30}),resin,0,0,19.07);
  }
  for(let j=0;j<13;j++){
    const full=j<7,ri=full?11.4:32.2,angle=(full?-65.4+j*360/7:[44,59.6,96.1,113,147.3,164.2][j-7])*tau/360,
      bend=(_,r)=>full?-.005*(r-ri)-.000247*(r-ri)**2:-.012*(r-ri)-.0002*(r-ri)**2;
    let ro=44;
    for(;ro<55;ro+=.15){
      const a=angle+bend(1,ro),x=ro*Math.cos(a),y=ro*Math.sin(a);
      if(rim.some(([u,v],i)=>{
        const [p,q]=rim[(i+1)%rim.length];
        return (p-u)*(y-v)-(q-v)*(x-u)>.67*Math.hypot(p-u,q-v);
      }))break;
    }
    vane(19.08,2.26,resin,ri,ro,angle,bend,full?2.08:1.92,full?14:7);
  }
  // The narrow black exhaust stators are fixed to the motor support.
  const stator=vane(-18.85,4.29,shell,23.45,44.28,.47,f=>-.59*(1-(1-f)**1.55),1.1,10);
  for(let j=1;j<9;j++)sl(n,stator.geometry,shell,0,0,-18.85).rotation.z=j*tau/9;
  const head=new Zs(),recess=new Gs();
  head.absarc(0,0,3.13,0,tau,false);
  recess.moveTo(-.45,-1.99);
  for(const [x,y] of [[.45,-1.99],[.54,-.67],[.82,-.49],[1.99,-.45],[1.99,.45],[.67,.54],[.49,.82],[.45,1.99],[-.45,1.99],[-.54,.67],[-.82,.49],[-1.99,.45],[-1.99,-.45],[-.67,-.54],[-.49,-.82]])recess.lineTo(x,y);
  recess.closePath();head.holes.push(recess);
  const screwFace=new vs(head,{depth:.75,bevelEnabled:false,curveSegments:9});
  for(const side of xe){
    C(n,shell,0,side*45,0,32,2,31.2);
    const slit=side<0?10.25:13.1;
    netSheet(n,resin,side*46.9,0,0,[
      [-19,-41.5],[-17.65,-44.6],[-15.8,-45.9],[-6.8,-45.9],[-6.8,-44.3],[6.8,-44.3],
      [6.8,-45.9],[19.1,-45.9],[19.1,45.38],[slit+3.4,45.38],[slit+.75,44.1],[slit,42.4],
      [slit,21.2],[-13.77,21.2],[-16.98,20.46],[-19,18.4]
    ],[],[],1.84,'x');
    for(const y of xe){
      // Corner webs stop against the outside of the cylindrical duct.
      C(n,shell,side*34.5,y*38.22,0,1.65,15.06,31.1);
      const web=[[15.35,45.77],[34.5,45.77],[34.5,30.86],[31,33.4],[26,37.35],[21,40.4],[15.35,42.88]];
      for(const z of [0,7.65])netSheet(n,shell,0,0,z,web.map(([x,h])=>[x*side,h*y]),[],[],1.65);
      const x=side*41.25,h=y*41.25;
      yt(n,Ce,x,h,17.64,2.22,7.9,'z',12);
      yt(n,Ce,x,h,21.69,3.28,.49,'z',20);
      yt(n,In,x,h,21.95,2.32,.085,'z',12);
      sl(n,screwFace,kt(0xe3d5b7,.59,.34),x,h,21.97).rotation.z=side*.35+y*.49;
    }
  }
  const label=Ks(40,40,14,g=>{
    g.fillStyle='#ebe9df';g.fillRect(0,0,40,40);g.fillStyle='#222325';g.textAlign='center';
    const text=(s,x,y,size,bold=false)=>{g.font=(bold?'bold ':'')+size+'px Arial,sans-serif';g.fillText(s,x,y)};
    g.beginPath();g.moveTo(20,1.63);g.lineTo(24.36,8.16);g.lineTo(15.64,8.16);g.closePath();g.fill();
    g.strokeStyle=g.fillStyle='#ebe9df';g.lineWidth=.33;
    g.beginPath();g.ellipse(20,6.1,1.95,1.13,-.69,0,tau);g.stroke();
    g.beginPath();g.arc(20.92,6.64,.95,0,tau);g.fill();g.fillStyle='#222325';
    text('PAT.',12.82,7.62,1.67);text('DC   BRUSHLESS',20,10.5,2.29);
    text('MODEL',8.62,12.96,1.63);text('PFR0912XHE',23.27,13.47,2.93);
    text('DC12V  3.60A   W2T',23.38,16.19,2.25);
    text('(RATED CURRENT:4.50A)',23.52,18.71,1.85);
    for(let x=0;x<16;x++)for(let y=0;y<16;y++)if(x===0||y===15||(x*41+y*83+x*y)%7<3)g.fillRect(4.68+x*.352,19.57+y*.352,.36,.36);
    text('CE',15.28,24.82,5.63,true);text('c',19.86,24.87,2.76,true);
    g.save();g.translate(23.2,24.86);g.scale(-1,1);text('R',.49,0,5.63,true);g.restore();
    text('U',25.99,24.86,5.57,true);text('US',29.03,24.87,1.48,true);text('EP',29.02,21.58,1.36);
    text('△',32.94,24.72,4.93,true);
    function arc(s,r,span){
      for(let j=0;j<s.length;j++){
        const a=span*(.5-j/(s.length-1));
        g.save();g.translate(20-r*Math.sin(a),20+r*Math.cos(a));g.rotate(a);text(s[j],0,0,1.85);g.restore();
      }
    }
    arc('DELTA ELECTRONICS, INC.',15.62,1.8);arc('MADE  IN  CHINA',18.27,1.02);
  });
  sl(n,new Za(20.54,48),label,0,0,-18.91).rotation.y=Math.PI;
  // Bottom barcode and the mould marks share one atlas for all eight units.
  const sticker=Ks(58,46,12,g=>{
    g.fillStyle='#e6e4dd';g.beginPath();g.roundRect(0,0,32,10,.85);g.fill();
    g.fillStyle='#191a1b';g.textAlign='center';
    g.font='bold 3px sans-serif';g.fillText('FAN-0199L4-1',16,3.28);
    for(let j=0;j<83;j++)g.fillRect(1.6+j*.347,3.83,[.27,.11,.17,.13,.23,.11,.12][(j*17+j*j)%7],3.28);
    g.font='bold 2.1px monospace';g.fillText('672042424344',16,9.15);
    // The connector-side ABS carrier carries the tool ID and four date wheels.
    for(const [color,offset] of [['#f8e9c5',-.095],['#af9e79',.09]]){
      g.save();g.translate(0,12+offset);g.fillStyle=g.strokeStyle=color;g.lineWidth=.17;
      g.font='bold 3.84px sans-serif';g.fillText('ABS',14,12.37);
      g.font='bold 7px sans-serif';g.fillText('♻',14,8.45);
      g.beginPath();g.roundRect(7.1,1.5,13.8,12.35,1.68);g.stroke();
      g.font='1.55px sans-serif';g.fillText('YEAR           MONTH                DAY',17.6,16.6);
      for(const x of [6.4,14.6,22.8,31]){
        g.beginPath();g.arc(x,20.58,2.78,0,tau);g.stroke();
        g.save();g.translate(x,20.58);
        for(let k=0;k<12;k++){g.fillRect(-.066,-2.52,.132,.52);g.rotate(tau/12)}
        g.restore();
      }
      g.strokeRect(1.65,25.51,50.55,5.25);
      g.font='3.69px monospace';g.fillText('05-SC41808XX00T10101',26.92,29.37);
      g.restore();
    }
  });
  sticker.alphaTest=.33;
  function mark(w,h,x,y,z,u,v){
    const geo=new gn(w,h),uv=geo.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setXY(j,(u+w*uv.getX(j))/58,1-(v+h*(1-uv.getY(j)))/46);
    return sl(n,geo,sticker,x,y,z);
  }
  mark(32,10,0,-46.05,0,0,0).rotation.set(Math.PI/2,Math.PI/2,0,'YXZ');
  mark(58,34,-47.85,-10.9,0,0,12).rotation.set(0,-Math.PI/2,Math.PI/2,'YXZ');
  // The motor-side housing is a grey four-pocket socket in the ivory carrier.
  // The exhaust-side lead pair crosses behind the clamp, inside the corner rib.
  const carrier=Xe(n,-40.3,0,0);
  // A U-shaped return leaves the side of the plug and both mounting ears visible.
  netSheet(carrier,resin,0,-43.94,0,[
    [-5.85,-13.75],[3.7,-13.75],[5.35,-12.1],[5.35,12.1],[3.7,13.75],[-5.85,13.75],
    [-5.85,12.02],[2.98,12.02],[3.69,11.3],[3.69,6.96],[-3.83,6.96],[-3.83,5.87],
    [3.22,5.87],[3.22,-5.87],[-3.83,-5.87],[-3.83,-6.96],[3.69,-6.96],[3.69,-11.3],
    [2.98,-12.02],[-5.85,-12.02]
  ],[],[],4.42,'y');
  const sockets=Array.from({length:4},(_,j)=>[0,(j-1.5)*2.5,1.64,1.66]);
  netSheet(carrier,0x999d98,0,-47.28,0,[[-2.94,-5.43],[2.94,-5.43],[2.94,5.43],[-2.94,5.43]],sockets,[],10.96,'y');
  for(const [x,z] of sockets){
    C(carrier,Ae,0,-44.62,z,1.64,5.58,1.66);
    for(const d of xe)C(carrier,0xc5b487,d*.425,-49.84,z,.19,4.83,1.07);
    C(carrier,0x646760,-2.95,-49.35,z,.05,2.82,1.18);
    C(carrier,Ce,-2.989,-49.95,z,.055,1.16,.82);
  }
  for(const d of xe)C(carrier,0x92968f,0,-43.16,d*5.52,5.77,2.83,.64);
  C(n,shell,-13.1,-16.4,-19.21,7.76,2.03,1.22,.24).rotation.z=-.789;
  for(const [j,key] of [3,0,1,2].entries()){
    const a=j-1.5,y=-32.64+1.83*a,exit=(key-1.5)*2.5;
    const path=[[-13.1-1.15*a,-16.4+1.19*a,-19.74],[-17.2-1.25*a,-22.65+1.3*a,-20.49],
      [-27-.88*a,-29+1.68*a,-20.58],[-34.45,-32.05+1.83*a,-20.58],[-38.05,y,-20.47],[-40.3,y,-18.4],[-40.3,y,-15.55]];
    if(j===0)path.push([-42.89,-35,-12],[-43.13,-34.32,-6],[-43.06,-34.44,.4],[-42.27,-35.64,2.99],[-40.56,-38.53,exit]);
    else{
      const r=6.2+key*2.5;
      for(let k=0;k<=5;k++){
        const angle=Math.PI*k/10;
        path.push([-40.3,-38.7+r*Math.cos(angle),-9.95+r*Math.sin(angle)]);
      }
    }
    path.push([-40.3,-40.1,exit],[-40.3,-41.98,exit]);
    tube(n,path,trayColors[key],.70,42);
  }
  C(n,shell,-35.4,-32.23,-21.99,2.25,9.6,1.07,.25).rotation.z=.11;
  for(const d of xe)C(n,shell,-35.4-d*.47,-32.23+d*4.17,-20.25,2.24,.91,3.83,.22);
}
function p_(n) {
  // Open stamped trays with a 1.6 mm support lip at the bottom of each guide.
  // The mechanism is aligned to the 68.20 mm lower edge of the intake flange.
  for(const z of [177,119])for(const x of gh){
    netSheet(n,an,x,67.4,z,[[-48,-23.5],[48,-23.5],[48,23.5],[-48,23.5]],
      [[-40.3,0,11.05,16.8],[5.2,0,75,36.8]],[],1.6,'y');
    for(const d of xe)C(n,Ce,x,65.03,z+d*22.83,96,3.14,1.34);
  }
  // The paired rows share a central cable plate. A turned rubber lip on each
  // side of the six holes protects the leads. The outermost run passes the edge.
  const holes=gh.slice(1).flatMap(x=>[[x-40.3,41,10.25],[x+3.7,29.5,10.25]]);
  netSheet(n,an,0,0,148,[[-190,9],[-188,7],[188,7],[190,9],[190,49],[209,49],[209,66.6],[-209,66.6],[-209,49],[-190,49]],
    [],holes,1.52);
  const ring=[[8.1,-1.75],[8.83,-2.2],[11.49,-2.2],[12.2,-1.6],[12.2,-.8],
    [10.2,-.8],[10.2,.8],[12.2,.8],[12.2,1.6],[11.49,2.2],[8.83,2.2],[8.1,1.75],[8.1,-1.75]];
  const rubber=new $r(ring.map(p=>new it(...p)),32);
  for(const [x,y] of holes)sl(n,rubber,In,x,y,148).rotation.x=Math.PI/2;
  for(const d of xe)C(n,Ce,0,65.94,148+d*3.25,417,1.32,5.12);
  n=cutGroup(n,'fanDividers');
  const dividers=n;
  for (const t of [-207, -103.5, 0, 103.5, 207]) {
    n=cutGroup(dividers,'fanWall/'+t);
    fanFrameGuide(n,t);
  }
  n=cutGroup(dividers,'fanChannel');
  // Bent top channel. The four fasteners sit in dropped lands, below the
  // top lips of the two rails. Warning and flow labels span the inner posts.
  const lands=[-144,-64,64,144],channel=[[-213.5,164.1]];
  for(const x of lands)channel.push([x-11.9,166.45],[x-9.4,165.9],[x-8.28,163.78],
    [x-7.6,163.46],[x+7.6,163.46],[x+8.28,163.78],[x+9.4,165.9],[x+11.9,166.45]);
  channel.splice(1,0,[-210.6,166.45]);channel.push([210.6,166.45],[213.5,164.1]);
  const fold=channel.slice().reverse().map(([x,y])=>[x,y-1.14]);
  netSheet(n,Ln,0,0,148,[...channel,...fold],[],[],10.8);
  for(const d of xe){
    netSheet(n,an,0,0,148+d*4.76,[...fold,[-213.5,158.9],[-211.5,157.3],[211.5,157.3],[213.5,158.9]],[],[],1.28);
    for(const [a,b] of [[-210,-156],[-132,-76],[-52,52],[76,132],[156,210]])
      C(n,Ce,(a+b)/2,166.52,148+d*4.97,b-a,.26,.56);
  }
  for(const x of lands){
    C(n,Ce,x,161.42,148,16,2.1,8.42);
    ds(n,x,164.09,148,2.45);
  }
  for(const flow of [false,true]){
    const decal=Ks(29,8.6,18,c=>{
      c.fillStyle='#f8d629';c.fillRect(0,0,29,8.6);
      c.fillStyle=c.strokeStyle='#20201c';c.textAlign='center';
      if(flow){
        c.font='bold 2.32px sans-serif';c.fillText('AIRFLOW',14.5,3.83);c.fillText('DIRECTION',14.5,6.49);
        for(const x of [3.45,25.55]){
          c.beginPath();c.moveTo(x,.62);c.lineTo(x+2.43,4.27);c.lineTo(x-2.43,4.27);c.closePath();c.fill();
          c.fillRect(x-1.04,4.23,2.08,3.65);
        }
      }else{
        c.font='bold 2.37px sans-serif';c.fillText('WARNING',14.5,3.37);
        c.font='bold 1.4px sans-serif';c.fillText('Moving parts',14.5,5.24);c.fillText('Keep away from fans',14.5,7.29);
        for(const x of [3.62,25.38]){
          c.lineWidth=.34;c.beginPath();c.moveTo(x,.92);c.lineTo(x+2.89,6.08);c.lineTo(x-2.89,6.08);c.closePath();c.stroke();
          c.font='bold 3.26px sans-serif';c.fillText('!',x,5.52);
        }
      }
    });
    qs(n,decal,flow?103.5:-103.5,166.49,148,29,8.6);
  }
}
function m_(n, t) {
  // SNK-P0084AP4. Parent supplies the socket footprint, six captive screws and torque label.
  const tau=2*Math.PI, nickel=kt(0xd4ccba,.64,.3), bright=kt(0xe5e4df,.57,.25),
    sheet=kt(0xc8cbd0,.47,.37), edge=kt(0x81888a,.5,.47), resin=kt(0x202124,.13,.53);
  function plate(points,depth) {
    const path=new Zs();
    points.forEach(([x,z],i)=>path[i?'lineTo':'moveTo'](x,-z));
    path.closePath();
    return new vs(path,{depth,bevelEnabled:false});
  }
  function flat(g,m,y){sl(n,g,m,0,y,0).rotation.x=-Math.PI/2}
  // Nickel contact shoe and the raised, stepped saddle over the socket plate.
  flat(plate([[-32,-43.5],[32,-43.5],[35.3,-40.2],[35.3,40.2],[32,43.5],[-32,43.5],[-35.3,40.2],[-35.3,-40.2]],.31),nickel,-47.025);
  C(n,nickel,0,-40.8,0,76.8,4.65,89,1.35);
  C(n,Ce,0,-38.7,0,57,1.73,76,.8);
  C(n,an,0,-37,0,49.3,2.5,71,.72);
  // Folded rear corners leave a narrower, projecting bank of horizontal fins.
  const fin=plate([[-42,30],[42,30],[42,-43],[40,-45],[29,-45],[24,-47],
    [19,-54],[18,-59],[-18,-59],[-19,-54],[-24,-47],[-29,-45],[-40,-45],[-42,-43]],.48);
  for(let j=0;j<49;j++)flat(fin,j%2?an:Ln,-27.15+1.39*j);
  for(const d of xe){
    for(const z of [-39,-17,12])C(n,edge,42.05*d,6.5,z,.42,67.6,1.5);
    for(const z of [-52,-46])C(n,Ce,17*d,6.55,z,.55,67.5,3.1);
    // Five continuous plated bends from each side of the saddle to the top ports.
    for(let j=0;j<5;j++){
      const z=-24.4+j*10.8,x=d*(j%2?29.4:26.65);
      La(n,nickel,2.63,[[d*9,-38.75,z],[d*19,-38.75,z],[d*23.4,-37.5,z],
        [x,-33,z],[x,-26,z],[x,-21,z]]);
      yt(n,nickel,x,9.8,z,2.66,62.4,'y',14);
      yt(n,Ce,x,40.46,z,3.45,.6,'y',16);
      yt(n,nickel,x,41.35,z,2.67,1.38,'y',16);
      yt(n,bright,x,42.13,z,2.28,.38,'y',16);
      yt(n,an,x,42.39,z,1.25,.2,'y',12);
    }
    const skirt=new Zs();
    // Side cheeks are a single bent sheet carrying the front fan.
    skirt.moveTo(-30.5,42.5);skirt.lineTo(30.5,42.5);skirt.lineTo(30.5,-25);
    skirt.lineTo(27.6,-27);skirt.lineTo(-2,-27);skirt.quadraticCurveTo(-13,-27,-13,-15);
    skirt.lineTo(-13,16);skirt.quadraticCurveTo(-13,26,-30.5,32);skirt.closePath();
    sl(n,new vs(skirt,{depth:1.02,bevelEnabled:false}),sheet,d>0?43.2:-42.18,0,0).rotation.y=-Math.PI/2;
    yt(n,sheet,d*42.2,41.98,0,1.04,61,'z',12);
  }
  const lid=new Zs();
  lid.moveTo(-42,-30.5);lid.lineTo(42,-30.5);lid.lineTo(42,30.5);lid.lineTo(-42,30.5);lid.closePath();
  for(const d of xe){
    const x=d*28,hole=new Gs();
    hole.moveTo(x-4.9,-19.4);hole.lineTo(x-4.9,24.4);
    hole.absarc(x,24.4,4.9,Math.PI,0,true);
    hole.lineTo(x+4.9,-19.4);hole.absarc(x,-19.4,4.9,0,-Math.PI,true);
    hole.closePath();lid.holes.push(hole);
    C(n,In,x,40.13,-2.5,10.9,.2,55.5);
  }
  flat(new vs(lid,{depth:1.02,bevelEnabled:false,curveSegments:10}),sheet,41.42);
  yt(n,an,0,42.54,-11.4,6.28,.66,'y',32);
  yt(n,bright,0,42.93,-11.4,4.8,.42,'y',32);
  yt(n,In,0,43.17,-11.4,3.12,.12,'y',28);
  // Keep the front fan circular after the parent scales the pack to fit between DIMMs.
  const fan=Xe(n,0,7.1,41.5);fan.scale.set(.927,.756,.885);
  const flange=new Zs(),bore=new Gs();
  flange.moveTo(-43,-46);
  for(const [x,y] of [[43,-46],[46,-43],[46,43],[43,46],[-43,46],[-46,43],[-46,-43]])flange.lineTo(x,y);
  flange.closePath();bore.absarc(0,0,43.15,0,tau,true);flange.holes.push(bore);
  const rim=new vs(flange,{depth:3.34,bevelEnabled:false,curveSegments:24});
  for(const z of [-12.5,9.16])sl(fan,rim,resin,0,0,z);
  const duct=[[45.8,-10],[45.8,10],[43.7,12.2],[42.35,9],[42.35,-9],[43.7,-12.2],[45.8,-10]];
  sl(fan,new $r(duct.map(v=>new it(...v)),56),In,0,0,0).rotation.x=Math.PI/2;
  const blade=u_(),mat=kt(0x2e3034,.19,.48).clone();mat.side=wn;
  for(let j=0;j<9;j++)sl(fan,blade,mat,0,0,-2).rotation.z=tau*j/9;
  yt(fan,In,0,0,-1.5,17.1,20,'z',36);
  yt(fan,resin,0,0,8.69,15.8,.7,'z',36);
  yt(fan,an,0,0,9.2,10.7,.5,'z',32);
  yt(fan,bright,0,0,9.61,9.1,.44,'z',32);
  yt(fan,Ce,0,0,9.95,4.68,.28,'z',24);
  for(const d of xe)for(const k of xe){
    const x=d*41,y=k*41;
    yt(fan,resin,x,y,0,4.3,21.1,'z',12);
    yt(fan,In,x,y,13,3.7,1.12,'z',16);
    yt(fan,Ce,x,y,13.7,2.67,.76,'z',16);
    for(let j=0;j<2;j++)C(fan,Ae,x,y,14.15,3.3,.69,.18).rotation.z=.3+j*Math.PI/2;
    C(fan,In,d*21,k*21,-10.4,31,4.15,3.4).rotation.z=Math.atan2(k,d)+.19;
    La(fan,bright,.76,[[d*3.1,k*3.1,16.8],[d*31,k*31,16.8],[d*37,k*36,15.2],
      [d*39,k*38,14.2],[d*42.8,k*38.4,14],[d*44,k*41,14],[d*42,k*44,14],[d*38.6,k*43,14]]);
  }
  for(const r of [4.45,11,17.4,23.85,30.3,36.7,43.15])sl(fan,new js(r,.68,6,56),bright,0,0,16);
}

function g_(n, t) {
  const e = new Oe();
  cpuBoard(e,n); t.set("main-1",e); fitBT1(e,makePart(t,batteryId,...bt1Datum)); dimms(e,t); p_(cutGroup(n,"fanShelf"));
  const r=f_();buildSP5(e,t,r);
  const o = r.clone();
  d_(o);
  for (const [a, c] of [177, 119].entries())
    for (const [l, h] of gh.entries()) {
      const u = o.clone();
      (u.position.set(h, 116, c), t.set(`fan-${a * 4 + l + 1}`, u));
    }
}
const qn = kt(13160661, 0.59, 0.32),
  oi = kt(14738920, 0.59, 0.32),
  Re = kt(9938092, 0.59, 0.32),
  Ke = kt(5332325, 0.59, 0.32),
  Xn = kt(592912, 0.09, 0.6),
  pn = kt(2106409, 0.09, 0.6),
  ai = kt(3554370, 0.09, 0.6),
  Li = [-1, 1],
  Da = 17.375;
function Js(n, t, e, i, s = 0.18, r = 0.56) {
  const o = document.createElement("canvas");
  ((o.width = Math.ceil(n * e)), (o.height = Math.ceil(t * e)));
  const a = o.getContext("2d");
  (a.scale(o.width / n, o.height / t), i(a));
  const c = new _s(o);
  return (
    (c.colorSpace = be),
    (c.anisotropy = 4),
    new Ri({ map: c, metalness: s, roughness: r })
  );
}
function Wr(n, t, e, i, s, r, o) {
  const a = new Kt(new gn(r, o), t);
  return (a.position.set(e, i, s), n.add(a), a);
}
function __() {
  return Js(
    440,
    176,
    3,
    (n) => {
      const t = n.createLinearGradient(0, 0, 440, 110);
      (t.addColorStop(0, "#9ca8b1"),
        t.addColorStop(0.29, "#cdd4d9"),
        t.addColorStop(0.56, "#acb7c0"),
        t.addColorStop(0.81, "#c2cbd1"),
        t.addColorStop(1, "#a4afb7"),
        (n.fillStyle = t),
        n.fillRect(0, 0, 440, 176));
      for (let e = 0; e < 2600; e++)
        ((n.fillStyle = e % 2 ? "#ffffff20" : "#39475215"),
          n.fillRect(
            ((e * 111.3) % 550) - 110,
            (e * 7.621) % 176,
            60 + (e % 121),
            0.3,
          ));
      for (const e of [1.2, 173.4])
        ((n.fillStyle = "#36475366"),
          n.fillRect(0, e, 440, 0.92),
          (n.fillStyle = "#ffffff72"),
          n.fillRect(0, e + 0.92, 440, 0.48));
    },
    0.54,
    0.42,
  );
}
function bc(n, t, e, i) {
  (yt(n, Ke, t, e, i, 2.7, 0.34, "z", 12),
    yt(n, oi, t, e, i + 0.29, 2.24, 0.5, "z", 12));
  for (const s of [0.32, 0.32 + Math.PI / 2])
    C(n, Ke, t, e, i + 0.56, 3.1, 0.61, 0.1).rotation.z = s;
}
function v_(n, t) {
  // Four through bores align with the folded feet of the removable carrier.
  netSheet(n,Re,0,.9,0,[[-218.5,-368],[-218,-368.5],[218,-368.5],[218.5,-368],
    [218.5,368],[218,368.5],[-218,368.5],[-218.5,368]],[],frontFeet.map(x=>[x,229,1.54]),1.8,'y');
  const e = Js(
    136,
    28,
    4,
    (i) => {
      ((i.fillStyle = "#b4bfc7"), i.fillRect(0, 0, 136, 28));
      for (let s = 0; s < 24; s++)
        for (let r = 0; r < 5; r++) {
          const o = 3.8 + 5.5 * s + (r % 2) * 2.75,
            a = 3.6 + r * 5.2;
          for (const c of [1, 0])
            ((i.fillStyle = c ? "#f4f7f8" : "#31383e"),
              i.beginPath(),
              i.arc(o, a + c * 0.52, 1.86, 0, Math.PI * 2),
              i.fill());
        }
    },
    0.54,
    0.42,
  );
  for (const i of Li) {
    braceWall(n,t,i);
    for (const o of [-356, -272, -189, -104, -20, 64, 191])
      yt(n, Ke, i * 217.34, 175.85, o, .95, 0.18, "y", 10);
    for (const o of [-332, -183, -28, 128, 194])
      C(n, Re, i * 216.78, 86, o, 1.1, 154, 6.4, 0.5);
    const r = Xe(n, i * 218.5);
    ((r.rotation.y = (i * Math.PI) / 2), Wr(r, e, i * 263, 139, 0.08, 136, 28));
    for (const o of [7, 169])
      (C(r, Re, 0, o, 0.1, 733, 1.4, 0.45),
        C(r, oi, 0, o + 1, 0.1, 733, 0.6, 0.44));
    for (const o of [-355, -188, -46, 108, 207, 338])
      for (const a of [15, 162]) bc(r, -i * o, a, 0.14);
    for (const o of [-350, 204, 343]) C(r, Re, -i * o, 88, 0, 1.2, 158, 0.8);
    for (const o of [32, 119])
      for (const a of [-278, -112, 54, 220])
        (C(r, Re, -i * a, o, 0.32, 135, 5.5, 0.88, 0.42),
          C(r, qn, -i * a, o + 0.45, 0.75, 133, 3.8, 0.48));
  }
}
// MNL-2614 fig. 3-1. Four openings along each turned-down edge.
// Coordinates are local to the cover, +Z towards the front.
const lidReliefs=[-244,-75,94,247],lidStroke=16;
function x_(n, t) {
  // Low fixed apron. Its rear half nests UNDER the sliding sheet.
  netSheet(n,Re,0,175.22,0,[[-218.3,204],[218.3,204],[218.3,245],[-218.3,245]],
    Li.map(d=>[d*167,209.8,7.45,4.55]),[],1.52,'y');
  // Two cut-outs let the spring noses pass below the apron during the rearward stroke.
  for(const [a,b] of [[-218,-172],[-162,162],[172,218]])C(n,Re,(a+b)/2,172.55,205,b-a,5.36,1.82);
  // This return supports the latch deck even with the drive cage out.
  // It clears the upper backplane rail and stops ahead of the spring noses.
  netSheet(n,Re,0,173.8,0,[[-216.65,206],[-172,206],[-172,214],[-162,214],[-162,206],
    [162,206],[162,214],[172,214],[172,206],[216.65,206],[216.65,244],[-216.65,244]],[],[],1.32,'y');
  C(n, Ke, 0, 176.6, 244.5, 435, 1.3, 1.8);
  for(const side of Li){
    const x=side*167;
    // Leave both rectangular latch windows open, as in the WEEE top photograph.
    // The screws engage the two tapped side-wall holes.
    for(const z of lidReliefs){
      // A short shoulder catches the folded foot until the notch is over it.
      C(n,Re,side*218.84,171.04,z-83-lidStroke,.68,.88,10.4);
    }
    // Bridge over the end of each stamped tongue. The lid clears it before lifting.
    for(const d of Li)C(n,Re,x+10.6*d,176.85,230.6,1.22,1.85,6.8,.21);
    C(n,qn,x,177.72,230.6,22.4,.67,6.8,.24);
    C(n,Ke,x,176.63,233.86,19.8,1.25,.17);
    ds(n,54.4*side,176.83,239.35,2.08);
  }
  for(const x of [-179,-94,0,94,179]){
    C(n,qn,x,177.14,243.6,14.6,.73,3.45,.32);
    C(n,oi,x,177.52,242.95,13.96,.1,.42);
  }
  buildHood(n,t);
}
function M_(n,t){
  // MNL-2614 fig. 3-1 and SYS-420GP-TNR Lot 9 §7. Front release buttons, side screws.
  const lid=new Oe();lid.position.set(0,177,-83);n.set("cover-1",lid);
  const body=new Zs(),front=306.3,rear=-285.5,edge=218.65;
  body.moveTo(-edge+1,-front);body.lineTo(edge-1,-front);
  body.lineTo(edge,1-front);body.lineTo(edge,-rear-1);body.lineTo(edge-1,-rear);
  body.lineTo(1-edge,-rear);body.lineTo(-edge,-rear-1);body.lineTo(-edge,1-front);body.closePath();
  const ring=(profile,count=28)=>new $r(profile.reverse().map(v=>new it(...v)),count);
  const seat=ring([[7.16,-.75],[7.16,.36],[7.52,.72],[7.95,.99],[8.35,1.05],[8.85,.96],[9.22,.75],[9.22,-.75],[7.16,-.75]],40);
  const eye=ring([[1.85,0],[1.85,.18],[2.14,.25],[2.66,.18],[2.95,0],[1.85,0]],16);
  const hem=[[rear+1,-.2],[rear+1,-7.1],[rear+1.65,-7.75]];
  for(const z of lidReliefs)hem.push([z-7.4,-7.75],[z-7,-7.35],[z-7,-4.12],[z-6.6,-3.72],
    [z+6.6,-3.72],[z+7,-4.12],[z+7,-7.35],[z+7.4,-7.75]);
  hem.push([front-1.65,-7.75],[front-1,-7.1],[front-1,-.2]);
  for(const d of Li){
    const x=d*167,hole=new Gs();hole.absarc(x,-292.8,9.22,0,2*Math.PI,false);body.holes.push(hole);
    sl(lid,seat,qn,x,0,292.8);
    for(const z of [268.6,258.8]){
      yt(lid,Re,x,.775,z,1.22,.13);
      yt(lid,Ke,x,.852,z,.62,.05);
    }
    // Lower than the skin so the tongue enters the receiver on the fixed front apron.
    C(lid,qn,x,-.32,310.1,17.5,.98,11.95,.35);
    C(lid,Re,x,.18,315.03,15.3,.16,.83,.075);
    C(lid,qn,d*218.955,.02,10.4,2.38,1.46,590.6,.67);
    netSheet(lid,Re,d*219.72,0,0,hem,[],[[292.8,-3.9,1.85]],.85,'x');
    sl(lid,eye,qn,d*220.145,-3.9,292.8).rotation.z=-d*Math.PI/2;
    for(const z of lidReliefs)C(lid,qn,d*219.1125,-7.39,z-lidStroke,.365,.72,12.8);
  }
  // Eleven transverse pressings with splayed walls and a closed underside, not vents.
  const section=[[-13,-3.8],[13,-3.8],[14.3,-2.5],[14.3,2.5],[13,3.8],[-13,3.8],[-14.3,2.5],[-14.3,-2.5]];
  const verts=[],inds=[];
  for(const [sx,sz,y] of [[1,1,.75],[.94,.83,.48],[.88,.54,-.82],[.83,.41,-1.06],[.83,.41,-2.06],[.92,.65,-1.8],[1,1,-.75]]){
    for(const [x,z] of section)verts.push(x*sx,y,z*sz);
  }
  for(let j=0;j<6;j++)for(let i=0;i<8;i++){
    const a=j*8+i,b=j*8+(i+1)%8;
    inds.push(a,a+8,b,b,a+8,b+8);
  }
  for(let i=1;i<7;i++)inds.push(24,25+i,24+i,32,32+i,33+i);
  const stamp=new Ye();stamp.setAttribute('position',new he(verts,3));stamp.setIndex(inds);stamp.computeVertexNormals();
  for(const index of [-6,-4,-3,-2,-1,0,1,2,3,4,6]){
    const x=index*32.3,z=270.8,h=new Gs();
    for(const [i,[u,v]] of section.entries())h[i?'lineTo':'moveTo'](x+u,-z-v);
    h.closePath();body.holes.push(h);sl(lid,stamp,Re,x,0,z);
  }
  const plate=new vs(body,{depth:1.5,bevelEnabled:false,curveSegments:14});
  const {position,uv}=plate.attributes;
  for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/437.3+.5,(position.getY(i)+front)/(front-rear));
  const skin=sl(lid,plate,t,0,-.75,0);skin.rotation.x=-Math.PI/2;
  // Only a shallow outline on the outer face. The sheet is continuous here.
  const outline=(shape,r)=>{
    for(let i=0;i<4;i++)shape.absarc(i===0||i===3?115:-115,i<2?69:-69,r,
      i*Math.PI/2,(i+1)*Math.PI/2,false);
    shape.closePath();return shape;
  };
  const mark=outline(new Zs(),10);mark.holes.push(outline(new Gs(),9.1));
  sl(lid,new vs(mark,{depth:.08,curveSegments:4,bevelEnabled:false}),Re,0,.75,39).rotation.x=-Math.PI/2;
  C(lid,qn,0,-.08,rear+.62,436.8,1.75,1.78,.69);
}
// AS-4125GS-TNRT, service guide figs. 3-7/8 and EPEAT p. 7. The two
// cheeks turn around a common transverse axle. Hidden cam dimensions are
// fitted to the existing 7 mm connector stroke, not vendor tolerances.
function driveFascia(){
  const plate=new Zs(),span=6.27;
  plate.moveTo(-span,4.25);plate.lineTo(-span,-48.82);
  plate.quadraticCurveTo(-span,-50.08,-4.76,-50.08);
  plate.lineTo(4.76,-50.08);plate.quadraticCurveTo(span,-50.08,span,-48.82);
  plate.lineTo(span,4.25);plate.lineTo(5.82,4.61);plate.lineTo(-5.82,4.61);plate.closePath();
  const windows=[[-3.65,15.24],[-18.43,10.08],[-30.59,10.08],[-42.75,10.08]];
  for(const x of [-3.05,3.05])for(const [y,h] of windows){
    const cut=new Gs(),r=1.94,u=y+h/2-r,v=y-h/2+r;
    cut.moveTo(x-r,u);cut.absarc(x,u,r,Math.PI,0,true);cut.lineTo(x+r,v);
    cut.absarc(x,v,r,0,-Math.PI,true);cut.closePath();plate.holes.push(cut);
  }
  const face=new vs(plate,{depth:1.6,bevelThickness:.16,bevelSize:.16,bevelSegments:1,curveSegments:3});
  // Coordinates in the side sketch are (z,y). A 3 mm fork straddles
  // a stationary 1.44 mm striker. Its two jaws bear in opposite directions.
  const arm=u2Shape('eject:fork',[[4.88,4.22],[3.97,5.31],[2.38,6.27],[2.21,8.95],
    [1.82,8.95],[1.49,8.43],[1.49,6.33],[-1.49,6.33],[-1.49,8.43],[-1.82,8.95],
    [-2.21,8.95],[-2.44,6.24],[-3.61,4.14],[-4.06,1.67],[-4.06,-1.92],
    [-3.29,-4.32],[-.25,-8.63],[.12,-26.1],[.47,-36.3],[1.27,-43.7],
    [2.35,-48.24],[3.09,-49.38],[4.25,-49.38],[4.88,-48.6]],1.54,[[0,0,1.58]]);
  const flank=u2Shape('eject:flank',[[48,-19.55],[59.64,-19.55],[59.51,-18.13],
    [57.82,-12.14],[57.17,-4.67],[56.81,5.4],[56.42,22.77],[53.50,26.99],
    [52.66,29.42],[51.16,31.17],[50.27,32.94],[48.17,35.27],[48.72,36.38],
    [48,36.38]],1.51);
  const floor=u2Shape('eject:panel',[[42.79,-34.94],[48,-34.94],[48,-38.46],
    [57.46,-38.46],[59.46,-37.23],[59.46,-33.15],[54.62,-33.15],[54.62,-19.35],
    [56.85,-19.35],[56.85,-17.82],[42.79,-17.82]],12.58);
  return {face,arm,flank,floor};
}
function driveHeader(n){
  // Keep each pair of grille tongues clear of the web during withdrawal.
  // The underside still meets the drive rails and both ejector cheeks.
  C(n,pn,0,87.32,362.8,433,3.72,11);
  for(let i=0;i<24;i++){
    const x=(i-11.5)*Da;
    C(n,pn,x,83.98,362.8,12.08,2.96,11);
    for(const s of Li)
      yt(n,Ke,x+s*7.077,82.85,364.4,.72,2.074,'x',12);
  }
  for(let i=0;i<=24;i++)C(n,pn,(i-12)*Da,83.98,362.8,1.15,2.96,11);
}
function driveEjector(deck,root,slide,id,nvme,profile,sideBand){
  const cap=kt(0x292b30,.09,.6),ink=kt(0x121418,.09,.6);
  const side=(parent,geo,mat,x,y=0,z=0)=>sl(parent,geo,mat,x,y,z).rotation.y=-Math.PI/2;
  const lever=joint(deck,id+'/handle',0,31.55,56.9,sync,[0,-43,5.04]);
  const button=joint(deck,id+'/release',0,-26.54,60.14,sync,[0,0,1.4]);
  const catchTab=Xe(deck),returnPad=Xe(deck,0,-26.54,54.78);
  catchTab.userData.joint=returnPad.userData.joint=true;
  C(returnPad,ink,0,0,.5,4.3,4.7,1);returnPad.scale.z=3.315;
  const handleLink=joints.get(id+'/handle'),pressLink=joints.get(id+'/release');
  function sync(){
    const hand=handleLink.t,press=Ze(pressLink.t,0,1);
    // The button lowers the catch before the spring can move the handle.
    // While the fork is engaged, resolve the striker in the lever frame.
    // On return the carrier stays open until its last few millimetres.
    const d=slide.position.z+(hand?Math.max(0,root.position.z-307.5):0);
    const pull=Math.max(Ze(press,.58,.92),Ze(hand,.34,.53));
    const push=(1-pull)*Ze(d,0,1.1);
    const cam=Math.atan2(d,7.8)+Math.asin(.77/Math.hypot(7.8,d))*(pull-push);
    const free=Ze(d,6.45,7)*Ze(hand,.46,1);
    const angle=Math.min(0.92,Math.max(0,cam)*(1-free)+0.92*free);
    lever.rotation.x=-angle;
    // The bevel nudges the latch down again as the handle snaps home.
    const snap=Ze(angle,.00012,.0024)*(1-Ze(angle,.041,.074))*(1-pull);
    const stroke=Math.max(press,.48*snap);
    button.position.z=60.14-2.25*stroke;
    returnPad.scale.z=3.315-2.25*stroke;
    catchTab.position.y=-.96*Math.max(Ze(press,0,.54),snap);
  }
  // The open frame ends just ahead of the drive. Do not fill the air
  // passage with a solid block or let the rail ends enter the side skins.
  side(deck,profile.floor,pn,6.29);
  // A dark, open throat behind each front aperture.
  for(const s of Li)for(const y of [13.12,.96,-11.20])
    C(deck,ink,s*3.10,y,48.0,5.12,.42,12.55).rotation.x=-.82;
  C(deck,ink,0,-26.04,54.7,12.37,13.62,.16);
  C(deck,ink,0,-22.66,54.87,4.03,2.33,.18);
  C(deck,pn,0,30.62,47.58,12.58,12.82,9.58);
  C(deck,pn,0,30.8,54.33,12.58,5.52,3.92);
  yt(deck,pn,0,31.55,56.9,2.87,12.58,'x',16);
  C(deck,ink,0,21.30,49.81,12.46,5.79,14.04);
  C(deck,ink,0,6.98,49.81,12.46,1.4,14.04);
  C(deck,ink,0,-5.16,49.81,12.46,1.4,14.04);
  C(deck,ink,0,2.54,49.72,1.11,40.72,13.86);
  for(const s of Li){
    C(deck,sideBand,s*5.97,3.20,49.81,.65,42.00,14.04);
    C(deck,sideBand,s*6.35,0,49.81,.20,45.25,3.62);
    C(deck,sideBand,s*7.14,-28.98,53.83,1.58,18.86,11.66);
    C(deck,pn,s*(s>0?6.91:7.14),0,45.39,s>0?1.22:1.58,69.88,5.2);
    side(deck,profile.flank,sideBand,s>0?7.91:-6.4);
    // The button runs between two raised corner guides.
    C(deck,pn,s*5.996,-26.25,56.99,.57,13.8,4.4);
    side(lever,profile.arm,cap,s>0?7.86:-6.32);
    yt(deck,Ke,s*7.925,31.55,56.9,1.94,.13,'x',20);
    yt(deck,qn,s*8.005,31.55,56.9,1.62,.075,'x',20);
    // Shallow upper grip recesses are blind. Six lower slots pass through.
    C(lever,ink,s*3.05,-3.65,3.12,4.37,15.82,.27);
    C(lever,cap,s*3.05,-3.65,3.26,3.42,14.41,.25,.12);
  }
  yt(deck,Ke,0,31.55,56.9,1.5,15.72,'x',16);
  sl(lever,profile.face,cap,0,0,3.28);
  if(nvme)Nn(lever,'NVMe','#f3f4f5',3.05,-3.65,3.42,12.35,3.25).rotation.z=-Math.PI/2;
  // A return hook at the bottom of the handle engages the sprung pawl.
  side(lever,u2Shape('eject:toe',[[1.18,-49.14],[3.32,-49.14],[3.32,-50.05],
    [2.08,-50.05],[2.08,-51.24],[1.75,-51.24],[1.18,-50.55]],4.15),cap,2.075);
  side(catchTab,u2Shape('eject:pawl',[[-1.94,-22.74],[-1.53,-22.74],[-1.53,-19.94],[3.15,-19.94],[3.15,-19.71],
    [2.59,-19.01],[2.24,-19.01],[2.24,-19.78],[-1.94,-19.78]],3.98),ink,1.99,0,56.9);
  const base=kt(nvme?0xed9522:0x693441,.09,.6),rib=kt(nvme?0xf3a22e:0x82414c,.09,.6);
  C(button,base,0,0,-1.51,6.66,6.98,1.07);
  if(nvme){
    // Smooth orange face with a recessed slotted lock and a turned-up lower lip.
    const keycap=u2Shape('eject:button',[[-5.505,-4.89],[-4.925,-5.47],[4.925,-5.47],
      [5.505,-4.89],[5.505,4.89],[4.925,5.47],[-4.925,5.47],[-5.505,4.89]],2.18,[[0,-.21,2.31]]);
    sl(button,keycap,base,0,0,-1.09);
    yt(button,ink,0,-.21,-.19,2.29,1.61,'z',16);
    const rim=Array.from({length:20},(_,i)=>[1.94*Math.cos(i*Math.PI/10),1.94*Math.sin(i*Math.PI/10)]);
    const keyway=[[-.365,-1.57],[-.365,1.57],[.365,1.57],[.365,-1.57]];
    sl(button,trayStamp('lock',rim,[keyway],.35),qn,0,-.21,.615);
    side(button,u2Shape('eject:lip',[[1.09,-3.42],[1.09,-5.47],[1.78,-5.47],
      [1.98,-5.2],[1.98,-4.66],[1.78,-4.39]],9.78),rib,4.89);
  }else{
    C(button,base,0,0,0,11.01,10.94,2.18,.58);
    for(let j=0;j<3;j++){
      const h=.30+.16*j;
      C(button,rib,0,-.21-1.80*j,1.09+h/2,9.92,.81,h);
    }
  }
  // Two independent unlit lenses sit below the release, inside a common bezel.
  const lensRing=trayStamp('lenses',[[-5.83,-1.42],[5.83,-1.42],[5.83,1.42],[-5.83,1.42]],
    Li.map(s=>{const x=s*2.84;return [[x-1.67,-.93],[x-1.67,.93],[x+1.67,.93],[x+1.67,-.93]]}),.51);
  sl(deck,lensRing,sideBand,0,-35.81,59.46);
  for(const s of Li){
    C(deck,ink,s*2.84,-35.81,59.54,3.33,1.85,.16);
    C(deck,s>0?0x384046:0x443e40,s*2.84,-35.81,59.725,2.98,1.40,.21);
    C(deck,0x53575b,s*2.84,-35.19,59.85,2.76,.13,.04);
  }
}
// Sketch in the local plane of each stamping. Reuse the same pierced
// section at both sides of the tray and across the entire drive bank.
function trayStamp(id,outline,cuts,depth,bores=[]){
  const key='tray:'+id;
  if(!Vr.has(key)){
    const plate=new Zs();
    const trace=(contour,points)=>{
      points.forEach(([x,y],i)=>contour[i?'lineTo':'moveTo'](x,y));
      contour.closePath();return contour;
    };
    trace(plate,outline);
    for(const path of cuts)plate.holes.push(trace(new Gs(),path));
    for(const [x,y,r] of bores){
      const bore=new Gs();bore.absarc(x,y,r,0,Math.PI*2,true);plate.holes.push(bore);
    }
    Vr.set(key,new vs(plate,{depth,bevelEnabled:false,curveSegments:8}));
  }
  return Vr.get(key);
}
function traySidewall(nvme,outer,pinZ,stops,fixed=false){
  // The outer moulding shows three short catches and two long spring
  // windows. Leave a continuous bearing edge on either side of the slots.
  const w=outer?5.85:7.4,end=outer?-57.5:-58,front=outer?47.5:48;
  const outline=[[-w,front],[-w,end+2.8],[-w+.63,end+1.18],[-w+2.52,end],
    [w-2.52,end],[w-.63,end+1.18],[w,end+2.8],[w,front]];
  const cuts=[],bores=[];
  const windowAt=(x,z,a,b)=>cuts.push([[x-a,z-b],[x-a,z+b],[x+a,z+b],[x+a,z-b]]);
  for(const [z,h] of stops)windowAt(0,z,outer?2.08:1.96,h||5.62);
  if(outer)for(const z of nvme?[-5.55]:[-37,3]){
    for(const s of Li)cuts.push([[s*3.58,z-6.59],[s*4.50,z-4.8],[s*4.81,z],
      [s*4.50,z+4.8],[s*3.58,z+6.59]]);
  }
  if(nvme&&!fixed)for(const z of pinZ){
    bores.push([-3.6,z,1.92]);
    windowAt(1.94,z-Math.sign(z)*2.66,2.35,3.71);
  }
  return trayStamp('rail:'+nvme+':'+outer+(fixed?':fixed':''),outline,cuts,
    nvme?(outer?1.5:.6):(outer?1.59:1.22),bores);
}
function trayRunner(deck,side,profile){
  const {steel,skin,stops,sideBand,nvme}=profile;
  // The thinner U.2 stamping leaves room for the 15 mm case to roll out.
  // Keep the exterior and the two spring contact lines on their bay datums.
  sl(deck,steel,qn,0,nvme?side*36+.3:side*35.6+.61,0).rotation.x=Math.PI/2;
  sl(deck,skin,sideBand,0,nvme?side*37.05+.75:side*37.005+.795,0).rotation.x=Math.PI/2;
  // Rolled lower edge leaves the countersunk screw heads behind the runner.
  C(deck,qn,-7.49,side*35.55,-4.1,.18,1.02,99.2);
  const spring=u2Shape('guide:leaf',[[-5.62,35.34],[-4.71,35.34],[-1.27,37.97],
    [-.57,38.22],[.57,38.22],[1.27,37.97],[4.68,35.34],[5.62,35.34],
    [5.62,35.62],[4.8,35.62],[1.46,38.2],[.61,38.50],[-.61,38.50],
    [-1.46,38.2],[-4.8,35.62],[-5.62,35.62]],2.91);
  for(const [z,size] of stops){
    // Stamped lips bear against the end of the opening. The arched
    // contacts sit proud of the moulding, with open slots on both sides.
    const tab=size?u2Shape('guide:end'+size,[[-size,35.19],[-size+.64,35.19],
      [-size+1.74,37.18],[-size+3.95,37.18],[-size+3.95,37.53],
      [-size+1.53,37.53],[-size+.43,35.54],[-size,35.54]],2.91):spring;
    const m=sl(deck,tab,oi,1.455,0,z);m.rotation.y=-Math.PI/2;m.scale.y=side;
    if(nvme){m.scale.y*=.83;m.position.y=side*38.5*.17}
  }
}
// A folded transverse web across the rear of the bezel, including the long
// punched opening visible from the bottom. The centre of the tray stays open.
function trayCrossTie(deck,nvme){
  const y=nvme?26.56:25.95,d=nvme?.8:.95;
  const outline=[[-3.70,-y],[-3.70,y],[3.70,y],[3.70,-y]];
  const cuts=[[[-1.43,-21.24],[-1.43,21.24],[-1.10,21.72],[1.10,21.72],
    [1.43,21.24],[1.43,-21.24],[1.10,-21.72],[-1.10,-21.72]]];
  const web=trayStamp('web:'+nvme,outline,cuts,d),x=nvme?-6.6:-6.375;
  sl(deck,web,qn,x,0,38.6).rotation.y=-Math.PI/2;
  C(deck,oi,x-d-.16,0,40.13,.32,43.3,.55);
  for(let i=-2;i<=2;i++)C(deck,Re,x-d-.16,i*9.43,39.34,.32,4.23,1.03);
}

// Closed carriers run along Z. The bowed contacts ride on the two middle
// lands. Recess the upper lead-in behind the stationary handle strikers.
function trayGuideLands(rails){
  const upper=u2Shape('guide:top',[[249.5,85.6],[249.5,82.0],[353.0,82.0],
    [357.3,82.50],[357.3,85.6]],4.2);
  const lower=u2Shape('guide:bottom',[[249.5,4.7],[249.5,5.0],[353.0,5.0],[358.2,4.7]],4.2);
  for(let i=0;i<24;i++)for(const runner of [upper,lower]){
    sl(rails,runner,Ke,(i-11.5)*Da+2.1,0,0).rotation.y=-Math.PI/2;
  }
}
// AS-4125GS-TNRT WEEE p.10: two independent clasps opposite two posts.
// With the label up and the handle facing the operator, +Y is the left rail.
function u2Fasteners(deck,id,pinX,pinZ,band){
  const blue=kt(0x397bbe,.12,.45),edge=kt(0x78abdb,.12,.48);
  const grip=u2Shape('guide:grip',[[-4.94,-2.39],[-1.53,-2.39],[4.35,1.15],
    [4.35,10.63],[3.62,11.31],[.23,11.31],[.23,5.67],[-2.41,3.36],[-4.94,3.36]],.59);
  for(const z of pinZ){
    // The right-hand studs stay in the carrier when the drive is lifted.
    sl(deck,new ja(.82,1.14,2.18,16),Ke,pinX,-34.75,z);
    const end=Math.sign(z),k=id+'/retainer'+end,root=z-end*11.31;
    // The inboard end of each moulded spring stays anchored. The two free
    // ends sweep in opposite arcs, carrying their own tapered pins out.
    yt(deck,band,2.21,37.77,root,.57,4.55,'x',16);
    const arm=joint(deck,k,0,37.88,root,(g,p)=>g.rotation.x=-end*1.06*p,[.25,.555,end*9.74]);
    const tab=sl(arm,grip,blue,0,.555,end*11.31);
    tab.rotation.x=Math.PI/2;tab.scale.y=-end;
    sl(arm,new ja(1.16,.76,4.24,16),blue,pinX,-2.135,end*11.31);
    C(arm,edge,1.55,.576,end*9.48,4.17,.042,.64).rotation.y=end*.54;
    joints.get(k).duration=.58;
  }
}
// SCLB13-AW fig. 3-4: seat the two right-hand holes first, then lower
// the left edge. Removal traces the same path backwards.
function u2Lift(g,p){
  const angle=on(18)*Ze(p,0,.48)*(1-Ze(p,.66,1));
  const s=Math.sin(angle),c=Math.cos(angle);
  const rise=53*Ze(p,.42,1),slip=2.1*Ze(p,.31,.58)*(1-Ze(p,.68,1));
  // Roll about the two right bores. Ease the rim away from the steel
  // as it tilts, then pull clear of the short posts before lifting.
  g.rotation.z=-angle;
  g.position.x+=rise+34.925*s-3.6*(1-c);
  g.position.y+=slip+Math.max(0,11.5*s-.78)-3.6*s-34.925*(1-c);
}

// RackLab storage service · MNL-2614 figures 1-1, 3-7 and 3-8.
// Installed vertically. Bottom-mount screw heads face local -X, label faces +X.
function y_(n, t) {
  // Gen 3 caddies MCP-220-00047-0B / MCP-220-00167-0B. Openings pass through the lever.
  const profile=driveFascia(),sideBand=kt(0x252528,.09,.6);
  // In tray coordinates the SSD's side bores are 6.7 mm aft of its local datum.
  const pinX=-3.6,pinZ=[-37.15-6.7,39.45-6.7];
  const runners=[false,true].map(nvme=>{
    // Each entry sets a Z centre and a half-length. The longer openings receive leaf springs.
    const stops=nvme?[[-51.7,3.62],[-21.5],[-5.55,4.62],[10.4],[40.6,3.62]]:
      [[-47,4.62],[-27],[-7,4.62],[13],[33,4.62]];
    const rail=fixed=>({steel:traySidewall(nvme,false,pinZ,stops,fixed),
      skin:traySidewall(nvme,true,pinZ,stops,fixed),sideBand,stops,nvme});
    const left=rail(false);
    return {left,right:nvme?rail(true):left};
  });
  const labels={};
  const cage=makePart(t,cageId);
  driveBackplane(t);
  const rails=cutGroup(cage,"driveRails");
  C(rails,pn,0,3.3,307.5,432,2.8,121);
  trayGuideLands(rails);
  for(let index=0;index<=24;index++)C(rails,Xn,(index-12)*Da,43.5,306.5,1.15,78,121);
  for(let slot=0;slot<24;slot++){
    const id='drive-'+(slot+1),nvme=slot<4,loaded=driveLoaded(slot),x=(slot-11.5)*Da;
    const root=new Oe();root.position.set(x,43.5,307.5);t.set(id,root);
    target(cage,id+'/bay',x,43.5,367);
    target(cage,id+'/number',x,85.6,368.8);
    Nn(cage,String(slot).padStart(2,'0'),(slot===20||slot===21)?'#9de3db':nvme?'#ffcc66':'#c2c9cd',x,85.6,368.62,8.8,4.7);
    const slide=joint(root,id+'/slide',0,0,0,(g,p)=>{g.position.z+=7*p;joints.get(id+'/handle')?.apply()},[0,0,46]);
    let deck;
    {
      // Clear the guides and neighboring carriers before turning the tray over.
      const bench=joint(slide,id+'/bench',0,0,0,(g,p)=>{
        const shift=Ze(p,0,.68),turn=Ze(p,.58,1);
        g.position.z+=191*shift;g.position.x+=(slot>=12?-43:43)*turn;
        // Empty carriers finish with the moulded insert facing up.
        g.rotation.z=(loaded?-1:1)*Math.PI*.5*turn;
      },[0,0,17]);
      deck=joint(bench,id+'/face',0,0,0,(g,p)=>g.rotation.z=Math.PI*p,[0,0,-10]);
    }
    // Two folded rails and two bottom flanges, open in the centre.
    for(const side of Li){
      trayRunner(deck,side,runners[+nvme][side>0?'left':'right']);
      if(nvme)u2TrayFlange(deck,side);
      else sataBottomFlange(deck,side);
      if(!nvme){
        // Place the installation marks beside the four seats called out in fig. 3-8.
        if(!labels.holes){
          const marks=Js(69,3.82,14,g=>{
            g.font='bold 3px sans-serif';g.textAlign='center';g.fillStyle='#364048';
            for(const z of [5.2,63.8])g.fillText('SATA',z,3.05,10.1);
          });
          marks.transparent=true;marks.depthWrite=false;labels.holes=marks;
        }
        const mark=Wr(deck,labels.holes,-7.36,side*30.35,-5.55,69,3.82);
        mark.rotation.y=-Math.PI/2;if(side<0)mark.rotation.z=Math.PI;
      }
    }
    trayCrossTie(deck,nvme);
    // Tool-free pins and clips are part of the empty carrier too.
    if(nvme)u2Fasteners(deck,id,pinX,pinZ,sideBand);
    target(deck,id+'/frame',7.33,35.61,18);
    if(!loaded){
      driveFiller(deck,nvme,pinX,pinZ,labels);
      // The exposed edge stays visible after the roll, clear of the U.2 window.
      target(deck,id+'/bench',7.39,36,18);
    }else{
      const ssd=joint(deck,id+'/ssd',0,0,-6.7,nvme?u2Lift:(g,p)=>g.position.x+=53*p,[.84,0,0]);
      if(nvme)joints.get(id+'/ssd').duration=1.12;
      diskModel(ssd,slot,nvme,labels);driveAnchors(deck,ssd,id,nvme);

      if(!nvme)for(const [index,[y,z]] of [[-30.86,32.75],[30.86,-43.85],[30.86,32.75],[-30.86,-43.85]].entries())
        sataBolt(deck,id+'/bolt'+(index+1),y,z);
    }
    // Common front tie. Its rear edge clears the 100.2 mm drive by 0.50 mm.
    C(deck,qn,7.81,0,44.96,.51,74.5,4.22);
    driveEjector(deck,root,slide,id,nvme,profile,sideBand);
  }
}
function S_() {
  const n = Js(
    139,
    78,
    7,
    (t) => {
      ((t.fillStyle = "#697177"), t.fillRect(0, 0, 139, 78));
      for (let e = 0; e <= 31; e++)
        for (let i = -1; i <= 15; i++) {
          const s = e * 4.5,
            r = (i + (e % 2) / 2) * 5.2;
          t.beginPath();
          for (let o = 0; o < 6; o++) {
            const a = (o * Math.PI) / 3;
            t.lineTo(s + 2.34 * Math.cos(a), r + 2.34 * Math.sin(a));
          }
          (t.closePath(),
            (t.strokeStyle = "#30383f"),
            (t.lineWidth = 0.6),
            t.stroke(),
            (t.globalCompositeOperation = "destination-out"),
            t.fill(),
            (t.globalCompositeOperation = "source-over"),
            t.beginPath(),
            t.moveTo(s - 2.55, r + 0.1),
            t.lineTo(s - 1.28, r + 2.24),
            t.lineTo(s + 1.28, r + 2.24),
            (t.strokeStyle = "#aab4bc"),
            (t.lineWidth = 0.52),
            t.stroke());
        }
    },
    0.3,
    0.46,
  );
  n.transparent=true;n.depthWrite=false;n.side=wn;
  return n;
}
function E_(parts) {
  const n=parts.get(cageId);
  intakeParts(n,parts,S_());
  hoodSupports(n);
  C(n,pn,0,171.94,363.5,433,8.12,10,.65);
  driveHeader(n);
  C(n,ai,0,88.70,368.17,427,.88,.64);
  for (const e of Li) {
    C(n,pn,e*212.8,43.5,361,7.4,81,14);
    netSheet(n,pn,e*214.8,0,0,[[247,89],[349,89],[349,173.2],[247,173.2]],
      baySides.filter(([d])=>d===e).map(([,z])=>[z,145,10,12]),[],3.2,'x');
    for (let i = 0; i < 8; i++)
      C(n, Xn, e * 212.8, 10.3 + i * 9.3, 368, 3.6, 5.4, 0.44);
  }
}
function b_(n,parts) {
  // MNL-2614 figs. 1-1 and 1-3. Front is +Z. Both ears have a slotted
  // rack fastener below the handle, only the left ear carries the switches.
  const silver=kt(0xc8cdd0,.51,.38),ink=kt(0x22272c,.09,.6),
    green=kt(0x145340,.15,.49),gold=kt(0xd4b265,.59,.32),
    resin=kt(0x35383d,.09,.6),lens=kt(0x465152,.15,.26),
    red=kt(0xc52b2b,.11,.43),pi=Math.PI;
  const profile=new Zs();
  profile.moveTo(0,75);profile.lineTo(11,75);
  profile.bezierCurveTo(25,75,34,86,34,100);profile.lineTo(34,140);
  profile.bezierCurveTo(34,154,25,165,11,165);profile.lineTo(0,165);
  profile.lineTo(0,156);profile.lineTo(9,156);
  profile.bezierCurveTo(18,156,23,149,23,140);profile.lineTo(23,100);
  profile.bezierCurveTo(23,91,18,84,9,84);profile.lineTo(0,84);profile.closePath();
  const handle=new vs(profile,{depth:10.4,bevelThickness:1.1,bevelSize:1.05,bevelSegments:3,curveSegments:9});
  const upright=new Zs(),slot=new Gs();
  upright.moveTo(-10.82,58.4);upright.lineTo(10.82,58.4);upright.lineTo(10.82,175.5);
  upright.quadraticCurveTo(10.82,177.24,9.08,177.24);upright.lineTo(-9.08,177.24);
  upright.quadraticCurveTo(-10.82,177.24,-10.82,175.5);upright.closePath();
  slot.moveTo(-2.12,63.26);slot.lineTo(2.12,63.26);
  slot.absarc(2.12,66.44,3.18,-pi/2,pi/2,false);slot.lineTo(-2.12,69.62);
  slot.absarc(-2.12,66.44,3.18,pi/2,1.5*pi,false);slot.closePath();upright.holes.push(slot);
  // Front face and slot retain their original locations. At the back, the two
  // rack hook noses enter blind reliefs. The lower one opens into the slot.
  const bevel={bevelThickness:.46,bevelSize:.44,bevelSegments:2,curveSegments:12};
  const frame=new vs(upright,{...bevel,depth:9.11}),back=new Zs();
  back.moveTo(-10.82,58.4);back.lineTo(-6.18,58.4);back.lineTo(-6.18,69.34);
  back.quadraticCurveTo(-6.18,70.8,-4.72,70.8);back.lineTo(6.14,70.8);
  back.quadraticCurveTo(7.6,70.8,7.6,69.34);back.lineTo(7.6,58.4);
  back.lineTo(10.82,58.4);back.lineTo(10.82,175.5);
  back.quadraticCurveTo(10.82,177.24,9.08,177.24);back.lineTo(-9.08,177.24);
  back.quadraticCurveTo(-10.82,177.24,-10.82,175.5);back.closePath();
  const relief=new Gs();
  relief.moveTo(-1.56,102.12);relief.lineTo(6.86,102.12);relief.lineTo(7.54,102.8);
  relief.lineTo(7.54,111.79);relief.lineTo(6.86,112.47);relief.lineTo(-1.56,112.47);
  relief.lineTo(-2.24,111.79);relief.lineTo(-2.24,102.8);relief.closePath();back.holes.push(relief);
  for(const y of [79.7,160.3]){
    const seat=new Gs();seat.absarc(1.26,y,3.88,0,2*pi,false);back.holes.push(seat);
  }
  const rearEar=new vs(back,{...bevel,depth:4.72});
  for(const side of Li){
    const ear=Xe(n,side*229.9,0,0),dx=side*1.26;
    sl(ear,frame,qn,0,0,356.12);
    sl(ear,rearEar,qn,0,0,350.48).scale.x=side;
    for(const y of [17.3,54.4,85.8,156.3]){
      C(ear,Re,-side*11.26,y,357.95,.43,8.24,12.22,.19);
    }
    for(const y of [79.7,160.3]){
      C(ear,Re,dx,y,366.03,13.86,13.15,1.69,.72);
      // The handle fasteners sit inside the ear, clear of the front post.
      yt(ear,Re,dx,y,353.74,3.37,3.84,'z',24);
      yt(ear,Ke,dx,y,351.505,3.2,.63,'z',18);
      yt(ear,qn,dx,y,350.76,2.66,.86,'z',18);
      for(const d of Li)C(ear,Ke,dx,y,350.33,3.42,.67,.16).rotation.z=d*.785;
    }
    sl(ear,handle,oi,dx+5.2,0,366.6).rotation.y=-pi/2;
    // Folded edges and the small lip below the oblong mounting slot.
    for(const d of Li){
      C(ear,silver,d*10.18,29.59,358.16,2.2,58.32,15.92,.6);
      C(ear,oi,d*8.66,64.32,367.36,2.35,12.24,4.22,1.02).rotation.x=-.23;
      C(ear,Re,d*9.56,29.5,365.84,.58,56.2,.61,.24);
    }
    C(ear,qn,0,1.15,358.15,18.9,1.86,15.95,.69);
    C(ear,silver,0,59.13,366.82,17.91,2.58,4.66,1.02);
    C(ear,oi,0,59.78,368.52,16.79,.88,1.99,.38);
    const lamps=Array.from({length:6},(_,i)=>35.5-i*4.98),lx=5.04;
    const {trim,face}=buildEarTrim(parts,ear,side,silver,lamps,lx);
    if(side>0){
      const badge=Js(51,12,16,c=>{
        c.fillStyle='#c8cdd0';c.fillRect(0,0,51,12);
        c.font='10px Georgia,serif';c.textBaseline='alphabetic';
        const word='SUPERMICRO',width=49.17;
        const oWidth=c.measureText('O').width*width/c.measureText(word).width;
        c.save();c.beginPath();c.rect(0,0,.34+width-oWidth,12);c.clip();
        c.fillStyle='#212e72';c.fillText(word,.34,9.34,width);c.restore();
        // The original badge uses a solid red disc for the final O.
        c.fillStyle='#be2331';c.beginPath();c.arc(.34+width-oWidth*.5,6.23,2.79,0,2*pi);c.fill();
        c.fillStyle='#212e72';c.font='bold 2.62px Arial,sans-serif';c.fillText('®',48.54,4.14,2.37);
      },.51,.38);
      Wr(trim,badge,0,33.2,366.07,46.9,12).rotation.z=-pi/2;
      continue;
    }

    // The switch plungers and all six light pipes pass through the face.
    trimLegend(face,Js(18,56,22,c=>{
      c.fillStyle='#cdd2d6';c.fillRect(0,0,18,56);
      c.fillStyle='#252b32';c.textAlign='center';c.font='bold 1.67px Arial,sans-serif';
      c.fillText('RESET',9,17.91,6.2);
      c.fillStyle='#414851';c.beginPath();c.roundRect(1.12,20.22,15.76,28.94,1.11);c.fill();
      c.lineJoin='round';c.lineCap='round';c.lineWidth=.22;
      c.strokeStyle='#d8dee0';c.fillStyle='#d8dee0';
      function lines(...a){
        c.beginPath();c.moveTo(a[0],a[1]);
        for(let j=2;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);c.stroke();
      }
      for(const [k,y] of lamps.entries()){
        c.save();c.translate(4.03,58-y);
        if(k===0||k===5){
          c.beginPath();c.arc(0,-.11,.72,.67,pi-.67,true);
          c.lineTo(-.29,.86);c.lineTo(.29,.86);c.lineTo(.57,.34);c.stroke();
          lines(-.24,1.18,.24,1.18);
          for(let a=0;a<7;a++){
            const b=(a-3)*.6;c.save();c.rotate(b);lines(0,-1.08,0,-1.41);c.restore();
          }
          if(k===5){
            lines(.25,1.27,1.16,-.15,2.04,1.27,.25,1.27);
            lines(1.16,.44,1.16,.67);c.fillRect(1.05,.89,.23,.22);
          }
        }else if(k===1){
          c.beginPath();c.ellipse(0,-.93,.94,.29,0,0,2*pi);c.stroke();
          c.beginPath();c.moveTo(-.94,-.93);c.lineTo(-.94,.85);
          c.bezierCurveTo(-.94,1.3,.94,1.3,.94,.85);c.lineTo(.94,-.93);c.stroke();
        }else if(k===2||k===3){
          for(const [x,v] of [[0,-1.31],[-.88,.41],[.88,.41]]){
            c.strokeRect(x-.46,v,.92,.62);lines(x-.65,v+.8,x+.65,v+.8);
          }
          lines(0,-.51,0,-.09);lines(-.88,.39,-.88,-.09,.88,-.09,.88,.39);
          c.font='bold 1.46px Arial,sans-serif';c.fillText(String(k-1),1.88,-.18);
        }else{c.font='italic bold 3.79px Georgia,serif';c.fillText('i',0,1.13)}
        c.restore();
      }
    },.33,.5));

    // Recessed daughtercard, two retained mounting points and the FFC latch.
    // A clearance notch leaves the trim's threaded boss on the metal ear.
    netSheet(ear,green,0,0,359.1,[[-8.01,3.01],[-2.61,3.01],[-2.61,7.48],
      [-1.57,8.52],[1.57,8.52],[2.61,7.48],[2.61,3.01],[8.01,3.01],
      [8.01,56.93],[-8.01,56.93]],[],[],1.34);
    for(const [x,y] of [[-4.97,5.97],[5.69,54.49]]){
      C(ear,Re,x,y,362.21,4.24,4.33,4.9,.4);
      yt(ear,gold,x,y,358.37,2.02,.14,'z',16);
      yt(ear,qn,x,y,357.93,1.51,.78,'z',14);
      for(const d of Li)C(ear,Ke,x,y,357.48,2.12,.41,.12).rotation.z=d*.785;
    }
    for(const [y,r] of [[51.45,3.41],[44.44,1.17]]){
      const pwr=y>50;
      C(ear,ink,0,y,361.03,5.74,5.71,2.58,.32);
      C(ear,qn,0,y,362.34,5.53,5.49,.39,.19);
      yt(ear,ink,0,y,363.57,1.78,2.14,'z',18);
      yt(ear,pwr?red:ink,0,y,pwr?365.62:365.1,r,pwr?2.36:1.34,'z',28);
      for(const d of Li)for(const v of Li)C(ear,qn,d*2.01,y+v*1.91,358.29,.83,1.02,.35);
    }
    sl(ear,new js(1.62,.31,6,28,4.86),oi,0,51.45,366.82).rotation.z=2.28;
    C(ear,oi,0,52.58,366.87,.63,2.32,.25,.11);
    for(const y of lamps){
      C(ear,ink,lx,y,360.49,3.94,2.63,1.45,.18);
      C(ear,lens,lx,y,363.55,3.26,1.94,4.79,.17);
      for(const d of Li)C(ear,qn,lx+1.15*d,y,358.31,.76,1.12,.32);
      C(ear,Re,lx-1.49,y,366.01,.15,1.68,.13);
      C(ear,Re,lx,y-.87,366.01,3.03,.13,.13);
    }
    C(ear,0xe0d7bf,1.35,39.5,357.5,4.36,11.34,1.94,.21);
    C(ear,ink,3.34,39.5,356.95,1.39,10.77,1.34,.13);
    for(let j=0;j<16;j++)C(ear,gold,-.99,39.5+(j-7.5)*.53,358.25,.86,.24,.41);
  }

  // TB826 reference photos show JP1, two plated mounting ears and a smaller
  // JP2 flex connector. The bracket location and flex bends are schematic.
  // In this frame +X is chassis up, +Y is inboard and +Z faces the rear.
  // Keep the fixed board behind the carrier travel and use JP1 as the datum.
  const [px,py,pz]=panelLead.points.at(-1);
  const a=Xe(n,px,py,pz);
  a.rotation.y=pi;a.rotation.z=pi/2;
  C(a,Re,0,-3,-9.64,41.94,15.34,1.4,.31);
  for(const d of Li){
    C(a,qn,d*18.42,-11.07,-8.91,4.72,1.78,3.21,.29);
    C(a,Re,d*18.42,-10.26,-9.6,4.72,1.52,1.35);
    yt(a,Re,d*17.04,0,-7.89,2.85,2.48,'z',16);
  }
  C(a,green,0,-2.51,-6,42,16.86,1.4,.32);
  const board=Js(41.52,16.38,15,c=>{
    c.fillStyle='#125540';c.fillRect(0,0,41.52,16.38);
    c.strokeStyle='#206952';c.lineWidth=.14;
    for(let j=0;j<16;j++){
      const x=9.84+j*1.39;
      c.beginPath();c.moveTo(x,5.2);c.lineTo(x,9.88+j*.17);
      c.lineTo(25.47+j*.54,13.92);c.stroke();
    }
    c.fillStyle='#ebf0df';c.font='bold 1.61px monospace';
    c.fillText('JP1',8.88,12.79);c.fillText('JP2',20.36,14.66);
    c.fillText('SUPER',1.38,12.78);c.font='bold 2.09px monospace';c.fillText('TB826',1.38,14.82);
    c.strokeStyle='#e1ead9';c.lineWidth=.17;c.strokeRect(7.75,1.03,26.02,9.43);
    c.beginPath();c.moveTo(7.38,9.26);c.lineTo(6.42,10.75);c.lineTo(8.25,10.75);c.fill();
  });
  Wr(a,board,0,-2.51,-5.277,41.52,16.38);
  for(const d of Li){
    const x=d*17.04;
    yt(a,gold,x,0,-5.2,3.16,.19,'z',22);
    yt(a,Ke,x,0,-5.02,2.46,.29,'z',20);
    yt(a,qn,x,0,-4.57,2.16,.76,'z',20);
    for(const s of Li)C(a,Ke,x,0,-4.16,2.83,.54,.15).rotation.z=.32+s*.785;
  }
  // Keyed shroud. With panelTail mounted the IDC nose seats at local Z=-3.2.
  C(a,ink,0,0,-4.29,25.14,8.7,2.12,.17);
  C(a,resin,0,3.72,-.75,25.14,1.26,5.22,.12);
  for(const d of Li){
    C(a,ink,d*11.69,0,-.75,1.76,6.32,5.22,.09);
    C(a,resin,d*7.3,-3.72,-.75,10.54,1.26,5.22,.12);
    C(a,ink,d*11.69,0,1.94,1.64,5.78,.26);
    for(let j=0;j<8;j++)C(a,gold,(j-3.5)*2.54,d*1.27,-.72,.6,.6,5.02,.04);
  }
  C(a,ink,11,-8.48,-4.68,11.66,3.28,1.33,.1);
  C(a,0xe3dcc9,11,-8.12,-3.98,11.23,2.18,.66,.12);
  C(a,resin,11,-9.55,-4.13,10.56,.82,1.19,.12);
  for(let j=0;j<16;j++)C(a,qn,11+(j-7.5)*.53,-6.55,-5.05,.28,.92,.42);

  // Constant-width FFC. It passes between the sidewall and the drive cage,
  // folds through the sidewall slot and enters the latch behind the switches.
  const path=[[-214.08,pz+4.03],[-214.71,pz+4.03]];
  function arc(x,z,r,from,to){
    for(let j=1;j<=8;j++){
      const q=from+(to-from)*j/8;path.push([x+r*Math.cos(q),z+r*Math.sin(q)]);
    }
  }
  arc(-214.71,pz+5.34,1.31,-pi/2,-pi);
  // Keep both faces of the flex between the wall rib and the moving upright.
  path.push([-216.02,345.82]);arc(-218.7,345.82,2.68,0,pi/2);
  path.push([-220.96,348.5]);arc(-220.96,350.58,2.08,-pi/2,-pi);
  path.push([-223.04,354.43]);arc(-225.56,354.43,2.52,0,pi/2);
  path.push([-227.31,356.95]);
  const rim=[];
  for(const d of Li){
    const edge=path.map(([x,z],j)=>{
      const b=path[Math.max(0,j-1)],e=path[Math.min(path.length-1,j+1)];
      const dx=e[0]-b[0],dz=e[1]-b[1],s=d*.123/Math.hypot(dx,dz);
      return [x-dz*s,z+dx*s];
    });
    rim.push(...(d<0?edge:edge.reverse()));
  }
  netSheet(n,kt(0xe6e1d5,.14,.55),0,39.5,0,rim,[],[],8.92,'y');
  C(n,0x316999,-225.95,39.5,356.93,1.28,8.94,.32);
  C(n,0x316999,-214.39,39.5,pz+4.02,.91,8.94,.31);
}

const cutGroups=new Map();
function cutGroup(parent,id){
 const g=Xe(parent);g.userData.joint=true;cutGroups.set(id,g);return g;
}
function T_(n, t) {
  const e = __();
  const skin=cutGroup(n,"shell");
  (v_(skin,e),x_(skin,e),y_(n,t),E_(t),b_(cutGroup(n,"ears"),t),M_(t,e));
}
const Ia = [0,1,2,3,6,7,8,9].map(i=>-174.5+40.64*i-13.5),
  cn = [-1, 1],
  Qe = kt(11648452, 0.63, 0.37),
  _e = kt(14475745, 0.63, 0.37),
  Be = kt(7898510, 0.63, 0.37),
  je = kt(3159357, 0.35, 0.5),
  ze = kt(2040617, 0.35, 0.5),
  We = kt(1185307, 0.09, 0.6),
  ps = kt(461326, 0.09, 0.6),
  Xr = kt(1399981, 0.09, 0.6),
  _h = kt(15317335, 0.63, 0.37),
  rl = kt(741437, 0.09, 0.6);
function hi(n, t, e, i) {
  const s = document.createElement("canvas");
  ((s.width = n * e), (s.height = t * e));
  const r = s.getContext("2d");
  (r.scale(e, e), i(r));
  const o = new _s(s);
  return (
    (o.colorSpace = be),
    (o.wrapS = o.wrapT = Fr),
    (o.anisotropy = 4),
    new Ri({
      map: o,
      roughness: 0.46,
      metalness: 0.33,
      polygonOffset: !0,
      polygonOffsetFactor: 0,
      polygonOffsetUnits: -1,
    })
  );
}
function Le(n, t, e, i, s, r, o, a, c = 1, l = 1) {
  const h = new gn(r, o),
    u = h.getAttribute("uv");
  for (let d = 0; d < u.count; d++) u.setXY(d, u.getX(d) * c, u.getY(d) * l);
  const p = new Kt(h, t);
  (p.position.set(e, i, s),
    a === "rear" && (p.rotation.y = Math.PI),
    a === "left" && (p.rotation.y = -Math.PI / 2),
    a === "right" && (p.rotation.y = Math.PI / 2),
    a === "spine" && p.rotation.set(-Math.PI / 2, 0, -Math.PI / 2),
    n.add(p));
}
function Kr(n, t, e, i) {
  (yt(n, ze, t, e, i, 2.55, 0.45, "y", 12),
    yt(n, Qe, t, e + 0.32, i, 1.95, 0.6, "y", 12),
    yt(n, We, t, e + 0.67, i, 1.04, 0.18, "y", 6));
}
// PCIe CEM Gen5. TE 114-160367 fig. 5, Amphenol CEEP164, sheet 3.
// X is normal to the PCB, Z runs along the slot from the bracket to the tail.
// Key-centred drawing dimensions give both banks the same 1 mm pitch.
const pcieKey=-29.24,pcieFoil=.785,pcieBoard=.77,pcieTip=-55.6;
const pciePinZ=Array.from({length:82},(_,i)=>pcieKey+(i<11?i-11.5:i-9.5));
const pcieShapes=new Map();
function pcieGeometry(name,make){
 if(!pcieShapes.has(name))pcieShapes.set(name,make());
 return pcieShapes.get(name);
}
// A continuous coined contact ribbon per terminal. Gaps between neighbouring
// terminals are open, even when viewed obliquely through an unoccupied slot.
function pcieStrip(d,socket){
 return pcieGeometry((socket?'beams':'pads')+d,()=>{
  const gold=pcieFoil;
  const path=socket?[[1.12,2.27],[.979,4.97],[.81,6.04],[gold,6.28],
   [gold,6.63],[.813,6.86],[.97,7.44],[1.14,7.69]]:
   [[pcieBoard,-53.00],[gold,-52.98],[gold,-50.02],[pcieBoard,-50.00]];
  const half=socket?.191:.3,vertices=[],faces=[];
  for(const z of pciePinZ){
   for(let i=0;i<path.length;i++){
    const [x,y]=path[i],u=vertices.length/3;
    vertices.push(d*x,y,z-half,d*x,y,z+half);
    if(!i)continue;
    if(socket===(d<0))faces.push(u-2,u,u+1,u-2,u+1,u-1);
    else faces.push(u-2,u+1,u,u-2,u-1,u+1);
   }
  }
  const mesh=new Ye();
  mesh.setAttribute('position',new Fe(new Float32Array(vertices),3));
  mesh.setIndex(faces);mesh.computeVertexNormals();
  return mesh;
 });
}
function Oo(n,t){
 const e=Xe(n,t,slotY,-276),shell=kt(0x202226,.09,.52),lip=kt(0x393a3b,.17,.45);
 C(e,We,0,.96,.73,7.38,1.92,89.02);
 for(const d of cn){
  C(e,shell,d*2.33,5.41,.73,2.53,7.04,89.02,.13);
  C(e,lip,d*2.37,8.99,.73,1.71,.18,87.4,.049);
  C(e,shell,0,5.41,.73+d*43.51,3.75,7.04,2,.14);
  sl(e,pcieStrip(d,true),kt(0xd4ad65,.62,.37),0,0,0);
  // Short stiffeners and the two footprints visible beside the slot banks.
  for(const a of [-40.28,-29.24,-7,15,37,42.06])C(e,shell,3.68*d,5.68,a,.41,6.11,1.4,.09);
  for(const [z,l] of [[-35.615,11.85],[7.31,71.9]]){
   C(e,0x131519,3.59*d,2.16,z,.32,1.65,l);
  }
 }
 C(e,shell,0,5.22,pcieKey,2.35,6.82,1.31,.1);
 C(e,lip,0,8.57,pcieKey,2.22,.61,1.17,.13);
}
// Mill both lower corners of each tab and the semicircular end of the key.
// Across the plated pads the thickness is 1.57 mm. The lower 1.3 mm bevel
// is unplated and meets the solder mask without a second solid under it.
function xh(g,edge,x,z){
 const board=kt(z===0?0x151821:0x15191b,.15,.49),key=pcieKey,low=pcieTip+1.3;
 const boundary=[key-12.15,key-.95,key+.95,key+72.15];
 const substrate=pcieGeometry('notch',()=>{
  const s=new Zs(),[a,b,c,d]=boundary;
  s.moveTo(a,-47.18);s.lineTo(a,low);s.lineTo(b,low);
  s.lineTo(b,-48.15);s.absarc(key,-48.15,.95,Math.PI,0,true);
  s.lineTo(c,low);s.lineTo(d,low);s.lineTo(d,-47.18);s.closePath();
  const geo=new vs(s,{depth:pcieBoard*2,curveSegments:10,bevelEnabled:false});
  geo.translate(0,0,-pcieBoard);geo.rotateY(-Math.PI/2);return geo;
 });
 sl(g,substrate,board,x,0,z);
 const bevel=pcieGeometry('bevel',()=>{
  const pos=[];
  function quad(a,b,c,d){pos.push(...a,...b,...c,...a,...c,...d)}
  for(let j=0;j<4;j+=2){
   const ring=(h,cut)=>{
    const w=pcieBoard-(1.3-h)*Math.tan(Math.PI/9),y=pcieTip+h;
    const a=boundary[j]+cut,b=boundary[j+1]-cut;
    return [[-w,y,a],[w,y,a],[w,y,b],[-w,y,b]];
   };
   const tip=ring(0,.50),step=ring(.5,0),top=ring(1.30,0);
   quad(...tip);
   for(const [u,v] of [[tip,step],[step,top]])for(let i=0;i<4;i++){
    const k=(i+1)%4;quad(u[i],v[i],v[k],u[k]);
   }
  }
  const geo=new Ye();geo.setAttribute('position',new Fe(new Float32Array(pos),3));
  geo.computeVertexNormals();return geo;
 });
 sl(g,bevel,kt(0xae955c,.19,.57),x,0,z);
 for(const d of cn)sl(g,pcieStrip(d,false),kt(0xedb754,.58,.32),x,0,z);
}
// MNL-2614 fig. 1-4, photographed pin layout. -Z points out of the chassis.
// Inboard cable end centres in chassis mm (CBL-0010L, CBL-OTHR-1062A-10).
const rearIO={face:-365.2,com:[3.55,32.8,-352],vga:[-37.2,32.8,-352]};
function Ua(panel,x,y,side,bmc=false){
  // With the latch at +Y the spring contacts are at -Y. The two LAN jacks
  // face away from one another. The lower BMC jack faces the same way as LAN2.
  const g=Xe(panel,x,y,-.55);
  g.rotation.z=-side*Math.PI/2;
  const cut=[[-6.1,-5.03],[6.1,-5.03],[6.1,2.58],[3.85,2.58],[3.85,4.01],[2.92,4.01],[2.92,5.21],[-2.92,5.21],[-2.92,4.01],[-3.85,4.01],[-3.85,2.58],[-6.1,2.58]];
  const face=new Zs(),key=new Gs();
  face.moveTo(-7.3,-5.76);face.lineTo(7.3,-5.76);face.lineTo(7.3,5.76);face.lineTo(-7.3,5.76);face.closePath();
  for(const [j,p] of cut.entries())key[j?'lineTo':'moveTo'](...p);
  key.closePath();face.holes.push(key);
  for(const d of cn){
    const a=new Gs(),u=5.6*d;
    a.moveTo(u-1.28,3.1);a.lineTo(u+1.28,3.1);a.lineTo(u+1.28,5.16);a.lineTo(u-1.28,5.16);a.closePath();face.holes.push(a);
    C(g,We,u,4.13,1.91,2.54,2.04,3.02);
    const amber=(d===side)===bmc;
    C(g,amber?0x86742c:0x41544c,u,4.13,.225,2.27,1.82,.35,.12);
    C(g,Qe,d*7.04,0,10.48,.52,11.52,19.84);
    C(g,Qe,0,d*5.52,10.48,13.56,.48,19.84);
    C(g,We,d*6.44,-1.24,7.95,.68,7.58,14.74);
    C(g,We,d*5.34,3.94,9.01,2.87,2.68,10.96);
    C(g,In,d*3.52,4.68,7.95,1.18,1.2,14.74);
  }
  sl(g,new vs(face,{depth:.56,bevelEnabled:false}),_e,0,0,0);
  C(g,We,0,5.01,7.95,5.83,.54,14.74);
  C(g,ps,0,0,17.86,13.56,10.56,5.08);
  C(g,We,0,-4.89,7.95,12.2,.78,14.74);
  for(let k=0;k<8;k++)C(g,_h,(k-3.5)*1.02,-3.61,7.05,.36,.25,9.3).rotation.x=-.19;
}
function ioUSB(panel,x){
  const g=Xe(panel,x,15.58,-.58);
  netSheet(g,_e,0,0,.32,[[-3.48,-7.32],[3.48,-7.32],[3.48,7.32],[-3.48,7.32]],[[0,0,5.55,12.78]],[],.64);
  for(const d of cn){
    C(g,Be,d*3.13,0,7.18,.7,14.64,13.08);
    C(g,Be,0,d*6.86,7.18,5.56,.92,13.08);
    C(g,Qe,2.49,d*3.53,5.17,.25,1.55,4.63).rotation.y=-.11;
  }
  C(g,We,0,0,15.44,6.96,14.64,3.44);
  C(g,Xr,-1.06,0,7.48,1.72,11.53,12.48,.19);
  for(let j=0;j<4;j++)C(g,_h,-.15,(j-1.5)*2.09,6.67,.12,.68,7.47);
  for(let j=0;j<5;j++)C(g,Be,-.15,(j-2)*2.03,2.15,.12,.51,1.05);
}
function ioDPath(vga,offset=0,hole=false,cx=0,cy=0){
  const p=hole?new Gs():new Zs(),x=(vga?8.165:8.46)+offset,y=(vga?4:4.19)+offset,r=1.68+offset,b=x-1.03;
  p.moveTo(cx+x-r,cy+y);p.lineTo(cx-x+r,cy+y);p.quadraticCurveTo(cx-x-.23,cy+y,cx-x,cy+y-r);
  p.lineTo(cx-b,cy-y+r);p.quadraticCurveTo(cx-b+.23,cy-y,cx-b+r,cy-y);p.lineTo(cx+b-r,cy-y);
  p.quadraticCurveTo(cx+b-.23,cy-y,cx+b,cy-y+r);p.lineTo(cx+x,cy+y-r);
  p.quadraticCurveTo(cx+x+.23,cy+y,cx+x-r,cy+y);p.closePath();return p;
}
function Ac(panel,vga){
  const [x,y,end]=vga?rearIO.vga:rearIO.com,g=Xe(panel,x,y);
  const stamp=(s,mat,z,d)=>sl(g,new vs(s,{depth:d,bevelEnabled:false,curveSegments:5}),mat,0,0,z);
  // Two formed shells, mounting flange behind the shield, front rolled edge.
  const rim=ioDPath(vga,.24),wall=ioDPath(vga);
  rim.holes.push(ioDPath(vga,-.41,true));wall.holes.push(ioDPath(vga,-.41,true));
  stamp(rim,_e,-5.48,.45);stamp(wall,Qe,-5.03,6.23);
  C(g,Qe,0,0,1.58,30.81,12.55,.76,.34);
  C(g,We,0,0,5.21,19.3,9.47,6.5,.78);
  const tail=end-rearIO.face;
  C(g,In,0,0,(tail+8.46)/2,vga?13.1:15.5,6.08,tail-8.46,.47);
  const face=ioDPath(vga,-.45);
  if(vga){
    for(let row=-1;row<=1;row++)for(let j=-2;j<=2;j++){
      const hole=new Gs();hole.absarc(j*2.29+(row ? .5725 : -.5725),row*1.98,.555,0,2*Math.PI,true);face.holes.push(hole);
    }
    stamp(face,[kt(0x134db3,.14,.53),ps],-5.06,2.55);
    stamp(ioDPath(true,-.45),ps,-2.51,3.71);
  }else{
    stamp(face,0x117798,-.63,1.83);
    for(const row of cn)for(let j=0;j<(row>0?5:4);j++){
      const u=(j-(row>0?2:1.5))*2.77,v=1.42*row;
      yt(g,Be,u,v,-.86,.57,.46,'z',12);
      yt(g,_h,u,v,-2.92,.38,3.66,'z',12);
    }
  }
  for(const d of cn){
    const u=d*12.495;
    const hex=Array.from({length:6},(_,j)=>[2.62*Math.sin(j*Math.PI/3),2.62*Math.cos(j*Math.PI/3)]);
    netSheet(g,_e,u,0,-2.37,hex,[],[[0,0,1.12]],4.74);
    yt(g,We,u,0,-2.7,1.1,.41,'z');
    yt(g,Be,u,0,.6,1.46,1.2,'z');
  }
}
// AS-4125GS-TNRT WEEE p.12. The photographed PTG riser is vertical,
// component side towards -X. Slot and edge share one dimensional reference.
const ptgEdge={x:57.12,banks:[[-177.33,21],[-157.33,52]],pitch:.8};
function ptgSocket(parent){
 const g=Xe(parent,ptgEdge.x,0,0),resin=kt(0x202128,.13,.48);
 g.name='PTG/socket';
 // Real open throat. The key stops below the round end of the notch.
 C(g,In,0,16.5,-146.9,6.52,3,64.4);
 for(const d of xe){
  C(g,resin,d*2.06,20.83,-146.9,2.40,5.66,64.4,.14);
  C(g,0x3a3c41,d*2.19,23.72,-146.9,1.92,.12,63.98);
 }
 for(const [z,w] of [[-178.60,1],[-115.1,.8],[-159.33,2.24]])C(g,In,0,20.81,z,1.72,5.62,w);
 for(const [z,n] of ptgEdge.banks)for(let k=0;k<n;k++){
  const u=z+k*ptgEdge.pitch;
  for(const d of xe){
   C(g,Ns,d*.855,20.04,u,.074,2.6,.38);
   C(g,an,d*3.54,15.3,u,.58,.6,.41);
  }
 }
 Nn(g,'JSLOT1','#e7eee3',51.92,15.1,-153,12.5,2.4,'top').rotateZ(Math.PI/2);
}
function ptgAssembly(parent){
 const {x,banks,pitch}=ptgEdge,face=x-.8;
 const group=tag=>{const g=Xe(parent);g.name='PTG/'+tag;return g};
 const pcb=group('pcb'),cage=group('ports'),bracket=ptgBracket(parent),ic=group('components');
 const holes=[[-318.6,16.65,1.76],[-223.55,33.08,1.76],[-130.75,35.9,1.76]];
 const outline=[[-362.2,8.75],[-320,8.75],[-318.6,10.16],[-253,10.16],[-250.5,16.36],[-205.8,16.36],[-200,20.88],[-182,20.88],[-181.4,21.48],[-181.4,24.75],[-180.75,25.5],[-179,25.5],[-177.86,24.45],[-177.86,18.55],[-160.93,18.55],[-160.93,24.03],[-160.38,24.64],[-158.27,24.64],[-157.83,24.06],[-157.83,18.55],[-116.04,18.55],[-116.04,39.92],[-116.65,40.53],[-362.2,40.53]];
 const mask=hi(248,34,7,c=>{
  c.fillStyle='#10412e';c.fillRect(0,0,248,34);
  let seed=3454;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let k=0;k<64;k++){
   const u=7+k*.39,off=k%9; c.strokeStyle=k%3?'#225237':'#0c3527';c.lineWidth=.18;
   c.beginPath();c.moveTo(42,u);c.lineTo(112+off,u);c.lineTo(124+off,u-4);c.lineTo(170+off,u-4);c.lineTo(180+off,u+2);c.stroke();
   c.beginPath();c.moveTo(186+k*.98,23);c.lineTo(186+k*.98,21);c.lineTo(178+k*.97,13);c.stroke();
  }
  for(let j=0;j<110;j++){
   const u=42+random()*200,v=2+random()*(u<163?26:10);
   if(u>196&&v>7||u>223&&v<7)continue;
   const n=2+Math.floor(4*random());
   c.strokeStyle='#acbfa37a';c.lineWidth=.094;c.strokeRect(u-.3,v-.3,n*.89+.47,2.28);
   for(let k=0;k<n;k++){
    c.fillStyle='#c9c7ac';c.fillRect(u+k*.89,v,.58,1.7);
    c.fillStyle=j%4?'#493a2c':'#141d1e';c.fillRect(u+k*.89,v+.35,.58,1.02);
   }
   if(j%2){c.fillStyle='#e2e9d8';c.font='1.02px monospace';c.fillText((j%3?'C':'R')+(120+j),u,v-.73)}
  }
  for(let i=0;i<170;i++){
   const u=45+random()*199,v=2+random()*(u>160?11:23);
   c.fillStyle='#9a9658';c.fillRect(u,v,.39,.39);c.fillStyle='#0e261f';c.fillRect(u+.09,v+.09,.24,.24);
  }
  c.fillStyle='#dae2cc';c.font='2.82px monospace';c.fillText('AOM-PTG-I2T',198,11.7,22.5);
  c.font='1.82px monospace';c.fillText('REV:1.03',207,14.08,11.8);
  c.font='1.32px monospace';c.fillText('JCOM1', 50,22.4);c.fillText('VGA',69,31.4);
 });
 const card=netSheet(pcb,[mask,kt(0x326046,.09,.53)],x,0,0,outline,[],holes,1.6,'x');
 // Only the component face has printed references. Isolate the back cap
 // of the extruded board so that the lettering cannot appear mirrored.
 const caps=card.geometry.groups[0],half=caps.count/2;
 card.material.push(kt(0x114630,.13,.55));
 card.geometry.addGroup(caps.start,half,2);caps.start+=half;caps.count=half;
 const {position,uv}=card.geometry.attributes;
 for(let k=0;k<position.count;k++)uv.setXY(k,(position.getX(k)+363)/248,(position.getY(k)-7.5)/34);
 // The two unequal banks and their visible pad count follow the component-side photo.
 for(const [z,n] of banks)for(const d of xe)for(let k=0;k<n;k++){
  const u=z+pitch*k;
  C(pcb,0xe2b654,x+d*.809,20.32,u,.018,3.16,.57);
  C(pcb,0x918a52,x+d*.804,22.26,u,.009,.72,.15);
 }
 // The LAN jacks form one deep metal block. The lower BMC and two USB
 // sockets share a shorter shield. Both packages sit against the PCB.
 for(const [x0,x1,y,h,z0,z1] of [[29.88,face,34.42,14.62,-345.35,-321.8],[25.65,face,15.58,14.72,-345.35,-332.12]]){
  const cx=(x0+x1)/2,w=x1-x0,z=(z0+z1)/2,d=z1-z0;
  C(cage,Qe,cx,y,z,w,h,d,.33);
  C(cage,In,cx,y,z1+.39,w-.64,h-.8,.78,.24);
  for(const s of xe){
   C(cage,Be,cx,y+h*.5*s,z,w-.93,.24,d-.4);
   for(const u of [x0+1.06,x1-1.06])C(cage,_e,u,y+h*.5*s,z,.69,.37,d-1.28);
   for(let j=0;j<4;j++)C(cage,Ce,x0-.035,y+s*(h*.5-1.45),z1-2.1-2.31*j,.11,.53,1.02);
   for(let j=0;j<7;j++)C(cage,an,x+.99,y+s*3.62,z1-2.9-j*1.28,.38,.59,.59);
  }
  for(let j=0;j<7;j++)C(cage,0x313438,x0+2.6+j*3.13,y,z1+.94,1.65,h-3.02,.32);
 }
 for(const [a,b] of [[41.72,44.69],[37.34,40.28],[47.24,48.85],[55.81,face]]){
  const upper=a===41.72;
  C(cage,Be,(a+b)/2,upper?34.42:15.58,upper?-353.88:-355.515,b-a,upper?14.52:14.61,upper?17.06:13.79);
 }
 C(cage,Be,56.265,34.42,-353.88,.11,14.52,17.06);
 for(const u of [43.76,52.33])C(cage,Qe,u,15.58,-346.985,6.96,14.64,3.27);
 C(cage,Be,38.81,15.58,-346.985,2.94,14.61,3.27);
 C(cage,Be,48.045,15.58,-346.985,1.61,14.61,3.27);
 C(cage,Be,56.065,15.58,-346.985,.51,14.61,3.27);

 const tag=hi(27,17,8,c=>{
  c.fillStyle='#ebe8dd';c.fillRect(0,0,27,17);
  c.fillStyle='#393834'; c.font='1.42px monospace';
  for(let n=0;n<2;n++){
   c.fillText(n?'LAN2':'LAN1',1,2.15+n*8.2);
   for(let i=0;i<47;i++)c.fillRect(1+i*.52,2.93+n*8.2,.13+(i*7%5)*.065,3.98);
  }
 });
 qs(cage,tag,42.98,41.877,-336.65,24.7,15.8);
 // Formed edge support and screw bosses visible with the PCIe tray lifted.
 const flange=[[58.51,-316.8],[58.51,-120.13],[46.5,-120.13],[44.3,-122.33],[44.3,-151.7],[49.85,-172.91],[53.46,-180.41],[53.46,-268.6],[44.32,-285.3],[44.32,-315.17],[46.3,-316.8]];
 netSheet(bracket,Be,0,41.29,0,flange,[],[[49.53,-301.4,3.47],[49.53,-132.6,3.47]],1.1,'y');
 ptgBacking(parent,bracket,holes);
 for(const z of [-301.4,-132.6])yt(bracket,We,49.53,41.45,z,3.46,1.42,'y',20);
 // Staggered fin channels and two diagonal nylon retainers on the riser.
 C(ic,In,face-.66,27,-267.4,1.32,22.3,22.3);
 C(ic,Be,face-2.01,27,-267.4,1.38,24.64,25.62,.31);
 for(let k=0;k<8;k++)for(let j=0;j<3;j++){
  C(ic,Qe,face-8.89,16.05+k*3.13,-276.12+j*8.68,12.38,.81,7.35,.17);
 }
 for(const [z,y] of [[-282.89,22.65],[-251.99,31.38]]){
  yt(ic,Qe,face-1.99,y,z,3.62,1.42,'x',20);
  yt(ic,Gr,face-7.55,y,z,1.87,15.1,'x',14);
  yt(ic,Gr,face-15.4,y,z,2.21,.68,'x',18);
 }
 for(const [z,y] of [[-303.42,15.31],[-171.7,31.8]]){
  yt(ic,In,face-.53,y,z,3.05,1.06,'x');yt(ic,an,face-3.35,y,z,2.82,4.65,'x');
  yt(ic,Ln,face-5.76,y,z,2.69,.16,'x');C(ic,0x3999c0,face-5.87,y,z-1.18,.11,3.07,1.23);
 }
 for(const [z,y,w] of [[-244.8,34.8,5.9],[-225.6,22,5.8],[-205.5,33.8,6.1],[-198.3,26.2,4.62],[-190.7,34,3.65],[-141.25,36.51,4.86],[-238.1,21.25,4.92]]){
  C(ic,0x1f2428,face-.68,y,z,1.36,w,w,.26);
  yt(ic,Ce,face-1.39,y+w*.28,z-w*.28,.26,.06,'x',8);
  for(const d of xe)for(let j=0;j<5;j++)C(ic,an,face-.36,y+(j-2)*.64,z+(w/2+.42)*d,.72,.34,.84);
 }
 ptgPorts(cage);
}
// The 10-position COM plug and the 2 mm-pitch 14-position VGA plug
// face into the aisle. The exposed cable folds are a fit to this assembly.
function ptgLeads(frame,riser){
 const face=ptgEdge.x-.8,group=tag=>{const g=Xe(frame);g.name='PTG/'+tag;g.userData.joint=true;return g};
 const black=kt(0x202227,.054,.58),light=kt(0xb8bab6,.07,.62);
 const com=group('com'),vga=group('vga'),ends=group('ends');
 const cY=25.5,cZ=-303.8,vY=14.8,vZ=-291.5;
 function header(n,p,y,z,plugX,key,loom){
  const ends=Xe(riser);
  ends.userData.terminal='riser-1/'+key+'Socket';
  const span=n*p+1.68,h=2*p+.79,base=face-2.23;
  C(ends,In,face-1.115,y,z,2.23,h+1.33,span+1.24,.19);
  for(const d of xe){
   C(ends,We,base-2.74,y+d*(h/2+.37),z,5.48,.74,span+1.24);
   C(ends,We,base-2.74,y,z+d*(span/2+.31),5.48,h,.62);
   for(let j=0;j<n;j++){
    const u=z+(j-(n-1)/2)*p,v=y+d*p*.5;
    C(ends,Ns,base-1.23,v,u,2.46,.48,.48);
    yt(ends,an,face+1.83,v,u,.49,.46,'x',8);
    C(ends,Ce,face+2.26,v,u,.41,.48,.48);
   }
  }
  const start=base-2.46,plug=ptgShortPlug(frame,key,loom,plugX,y,z);
  C(plug,black,(start+plugX)/2,y,z,start-plugX,h-.12,span-.11,.28);
  C(plug,We,plugX+.58,y,z,1.16,h+.35,span+.46,.17);
  for(const d of xe)for(let j=0;j<n;j++)C(plug,0x393a3e,plugX+2.8,y+d*(h/2-.05),z+(j-(n-1)/2)*p,2.37,.14,p*.55);
  C(plug,0x404346,plugX+3.3,y+(h+.3)/2,z,4.85,.48,2.48,.14);
 }
 header(5,2.54,cY,cZ,39.36,'com',com);
 header(7,2,vY,vZ,42.18,'vga',vga);
 // Strain relief at the two moulded D-sub backs. Both tails start
 // flush with the inboard faces of the existing flanged connectors.
 const [cx,cy,cz]=rearIO.com,[vx,vy,vz]=rearIO.vga;
 C(ends,black,cx,cy,cz+2.72,14.58,5.81,5.44,.52);
 for(let j=0;j<4;j++)C(ends,0x3f4347,cx,cy+2.92,cz+.91+j*1.17,9.76,.21,.52,.09);
 C(ends,black,cx,cy,cz+5.84,13.8,2.93,.8,.21);
 C(ends,black,vx,vy,vz+2.96,11.82,5.88,5.92,.61);
 yt(ends,black,vx,vy,vz+8.46,2.72,5.08,'z');
 for(let j=0;j<5;j++)yt(ends,0x313338,vx,vy,vz+6.47+.95*j,2.85,.5,'z');
 const strain=joints.get('riser-1/vga').g;
 C(strain,black,41.04,vY,vZ,2.28,4.84,12.84,.58);
 C(strain,black,38.99,vY,vZ,1.82,4.7,8.17,.73);
 yt(strain,black,37.32,vY,vZ,2.39,1.52,'x');
 // Continuous grey ribbon. The width starts along X at the DE-9,
 // then rolls into Z for the folded slack and the IDC pressure bar.
 const controls=[[cx,cy,cz+6.24],[cx,cy,-342.7],[cx,33.51,-337.2],[2.24,36.62,-330.1],[-1.7,39.73,-324.31],[-8.2,40.68,-320.8],[-16,40.95,-319.6]];
 function fold(x,y,s,z){
  controls.push([x-s*1.19,y,z]);
  for(let i=0;i<=6;i++){
   const a=i*Math.PI/6;
   controls.push([x+s*2.22*Math.sin(a),y-2.22*(1-Math.cos(a)),z]);
  }
  controls.push([x-s*1.19,y-4.44,z]);
 }
 fold(-30.5,40.95,-1,-319.6);
 controls.push([-16.2,36.52,-319.5],[5,36.52,-319.2]);
 fold(22.88,36.51,1,-318.7);
 controls.push([8.1,32.11,-318.5],[-12.5,32.1,-317.1]);
 fold(-28.51,32.07,-1,-315.6);
 controls.push([-16.4,27.63,-315.24],[1,27.86,-312.9],[18.13,27.9,-305.6],[27.73,cY,cZ],[35.9,cY,cZ],[39.36,cY,cZ]);
 const path=ribbonPath(controls,6),at=k=>path[Math.max(0,Math.min(k,path.length-1))];
 const turn=path.findIndex(p=>p.x<-12);
 const widths=path.map((p,k)=>{
  const t=at(k+1).clone().sub(at(k-1)).normalize();
  const w=new I(t.z,0,-t.x).normalize();
  if(k>=turn)return new I(0,0,1).addScaledVector(t,-t.z).normalize();
  return w;
 });
 for(let i=0;i<9;i++){
  const line=path.map((p,k)=>p.clone().addScaledVector(widths[k],(i-4)*1.27));
  const curve=new Qa(jacketRings(line,.022));curve.getPointAt=curve.getPoint;curve.getTangentAt=curve.getTangent;
  sl(com,new Zr(curve,curve.points.length-1,.65,8,false),i?light:kt(0xb44a53,.07,.56),0,0,0);
 }
 // A small folded traceability flag sits on the round jacket.
 const vpath=ribbonPath([[vx,vy,vz+11],[vx,vy,-334.8],[-36.9,25.4,-326.8],[-32.8,23.1,-321.5],[-24.2,23.81,-314.81],[-8.1,24.02,-305.42],[6.9,24.26,-298.58],[14.1,24.36,-296.94],[21.94,22.65,-294.21],[28.5,vY,vZ],[36.56,vY,vZ]],8);
 const shield=new Qa(jacketRings(vpath,.019));shield.getPointAt=shield.getPoint;shield.getTangentAt=shield.getTangent;
 const jacket=new Zr(shield,shield.points.length-1,2.21,11,false);
 // The folded white tag wraps a short part of the jacket. Assign that
 // span of the actual tube a paper finish, leaving no second inner tube.
 const i0=shield.points.findIndex(p=>p.z>=-336.8)*66,i1=shield.points.findIndex(p=>p.z>=-327.4)*66;
 jacket.clearGroups();jacket.addGroup(0,i0,0);jacket.addGroup(i0,i1-i0,1);jacket.addGroup(i1,jacket.index.count-i1,0);
 sl(vga,jacket,[black,Gr],0,0,0);
 const flag=group('tag'),mid=shield.points.findIndex(p=>p.z>-332.45),p=shield.points[mid],t=shield.points[mid+1].clone().sub(shield.points[mid-1]).normalize();
 flag.position.copy(p);flag.rotation.x=Math.atan2(-t.y,t.z);
 const print=hi(14,11,12,c=>{
  c.fillStyle='#edeae1';c.fillRect(0,0,14,11);c.fillStyle='#42423b';
  c.font='1.06px monospace';c.fillText('CBL-OTHR-1062A-10',.78,2.12,12.4);
  c.font='1.23px monospace';c.fillText('VGA   10 cm',.78,4.12,12.1);
  for(let k=0;k<39;k++)c.fillRect(.85+.31*k,5.42,.078+(k*7%5)*.039,3.99);
 });
 C(flag,Gr,-9.91,.01,0,14.34,.24,11.04,.09);
 qs(flag,print,-9.96,.14,0,14.1,10.91);
 for(const d of xe)C(flag,Gr,-2.32,.43*d,0,1.43,.13,10.95).rotation.z=d*.69;
 
}

function L_(frame){
  // Rear I/O apertures stay with the chassis. The jacks belong to the removable AOM.
  const g=Xe(frame,0,0,rearIO.face),s=new Zs();
  // One pierced 1.2 mm shield. The lower opening clears the removable AIOM
  // face, its sprung top edge, guide channels, captive screw and folded grip.
  const cut=(x,y,w,h,r=.36,outer=false)=>{
    const p=outer?s:new Gs(),u=x-w/2,v=y-h/2,a=x+w/2,b=y+h/2;
    p.moveTo(u+r,v);p.lineTo(a-r,v);p.quadraticCurveTo(a,v,a,v+r);
    p.lineTo(a,b-r);p.quadraticCurveTo(a,b,a-r,b);p.lineTo(u+r,b);
    p.quadraticCurveTo(u,b,u,b-r);p.lineTo(u,v+r);p.quadraticCurveTo(u,v,u+r,v);p.closePath();
    if(!outer)s.holes.push(p);
  };
  cut(0,23.42,126.9,41,.52,true);
  cut(-18,13.62,81.84,18.42,.73);
  // The fixed nut stays on the narrow web between the guide and the PSU.
  const axis=aiomBoltX-18,pass=new Gs();
  pass.moveTo(axis+1.72,13.7);
  for(let i=1;i<24;i++)pass.lineTo(axis+1.72*Math.cos(i*Math.PI/12),13.7+1.72*Math.sin(i*Math.PI/12));
  pass.closePath();s.holes.push(pass);
  netSheet(g,Ce,axis,13.7,3.20,[[-1.84,-2.98],[1.84,-2.98],[1.84,2.98],[-1.84,2.98]],[],[[0,0,1.63]],4);
  for(let k=0;k<=16;k++){
    const x=22.37-4.97*k;
    cut(x,40.99,3.86,3.44,.69);
    if(k===0||k===8||k===16)for(const y of [31.36,36.12])cut(x,y,3.71,3.58,.76);
    if(k>0&&k<16)cut(x,24.8,3.86,2.78,.64);
  }
  for(const y of [31.36,36.12,40.99])for(const x of [-61.2,60.24])cut(x,y,1.97,3.44);
  cut(60.24,15.7,2.56,8.38,1.23);
  for(const vga of [false,true]){
    const [x,y]=vga?rearIO.vga:rearIO.com;
    s.holes.push(ioDPath(vga,.5,true,x,y));
    for(const d of cn){
      const bolt=new Gs();bolt.absarc(x+d*12.495,y,1.64,0,Math.PI*2,true);s.holes.push(bolt);
    }
    Ac(g,vga);
  }
  for(const [x,y,side,bmc] of [[50.45,34.42,1,false],[35.96,34.42,-1,false],[31.58,15.58,-1,true]]){
    cut(x,y,11.99,15.13,.21);
  }
  for(const x of [43.76,52.33]){cut(x,15.58,7.42,15.12,.25)}
  sl(g,new vs(s,{depth:1.2,bevelEnabled:false,curveSegments:3}),Qe,0,0,0);
  for(const [label,x] of [['LAN1',54.3],['LAN2',40.1],['IPMI',29.86]])Nn(g,label,'#26313b',x,24.91,-.11,7.86,2.34,'rear');
  for(const d of cn)C(g,Be,d*63.07,23.42,3.28,.76,40.27,4.16);
  // Folded foot runs to the chassis floor, below the AIOM opening.
  C(g,Qe,0,2.36,.6,125.86,1.12,1.2);
  C(g,Be,0,2.2,3.8,125.86,.8,5.2);
}
function D_(n,lid){
  // MNL-2614 fig. 1-4 and p. 42. The folded rear edge comes off with the lid.
  // Keep the open screw slots clear as each card comes straight up.
  const apron=Xe(lid,0,-177,83);
  C(apron,Qe,0,175.61,-370.71,422.8,.87,6.38);
  C(apron,Qe,0,170.25,-373.3,422.8,9.85,1.2);
  C(apron,Be,0,165.55,-374.13,422.8,.45,.46);
  for(const x of [-202,-101,0,101,202]){
    yt(apron,Be,x,170.25,-374.09,2.43,.38,'z',18);
    yt(apron,_e,x,170.25,-374.38,1.98,.2,'z',18);
    yt(apron,ze,x,170.25,-374.525,1.13,.09,'z',12);
  }
  const rect=(l,r,b,t)=>[[l,b],[r,b],[r,t],[l,t]];
  const s6=slotsX[5]-7.6,blank=blankHomes;
  const names=[...Ia.slice(0,4),blank[0][0],s6,...blank.slice(1,3).map(v=>v[0]),...Ia.slice(4),blank[3][0]];
  // 21 physical bays. Give the OSFP spring fingers room beside the narrow S5 blank.
  const webs=Array.from({length:21},(_,j)=>j===9?s6-10.91:j===10?s6+12.08:-208.32+20.32*j);
  const pockets=webs.map((x,j)=>j===9?-31.73:j===10?-7.3:x);
  netSheet(n,Qe,0,0,-367.04,rect(-216.57,216.57,45,56.7),
    pockets.map(x=>[x,49.05,10.76,3.96]),[],2.52);
  // Pressed backs behind the row of rectangular openings.
  for(const x of pockets){
    C(n,Be,x,49.05,-365.61,11.12,4.23,.34);
    C(n,Qe,x,48.48,-366.17,10.55,2.40,.78,.14);
  }
  const numbers=hi(432,5,7,s=>{
    s.fillStyle='#b1bdc4';s.fillRect(0,0,432,5);s.fillStyle='#293239';
    s.font='bold 3.8px sans-serif';s.textAlign='center';
    names.forEach((x,i)=>s.fillText(String(i+1),216-x,3.85));
  });
  Le(n,numbers,0,53.86,-368.38,432,5,'rear');
  const sections=new Map();
  for(const [j,x] of webs.entries()){
    const w=j===9?3.5:j===10?7.2:4.76;
    if(!sections.has(w)){
      const h=netSheet(n,_e,x,0,-367.04,rect(-w/2,w/2,56.7,162.7),
        Array.from({length:19},(_,k)=>[0,61.1+k*5.39,Math.min(3.11,w-1.52),3.74]),[],2.52);
      sections.set(w,h.geometry);
    }else sl(n,sections.get(w),_e,x,0,-368.30);
    for(const d of cn)C(n,Qe,x+d*(w/2-.22),109.7,-368.47,.44,106,.34);
  }
  C(n,Qe,-213.635,109.7,-367.04,5.87,106,2.52);
  C(n,Qe,215.36,109.7,-367.04,2.42,106,2.52);
  // The lower turn-up closes the gap between each pair of split tongues.
  for(const x of Ia)C(n,Be,x,60.55,-365.52,39.5,7.7,.52);
  // Lower hems form individual open pockets. The S6 tongue reaches down
  // to the PSU shelf. GPU tongues bottom 7.15 mm higher and come out in pairs.
  function guide(x,w,base,top){
    const h=top-base,outer=w+1.48;
    C(n,Be,x,(base+top)/2,-363.19,outer,h,.22);
    for(const d of cn)C(n,Qe,x+d*(w/2+.37),(base+top)/2,-364.54,.74,h,2.48);
    if(base>45)C(n,Qe,x,base-.32,-364.43,outer,.64,2.7);
  }
  for(const x of Ia)for(const d of cn)guide(x+d*10.95,12.46,52.03,56.65);
  guide(s6,11.42,45,52.39);
  // The rail lies behind the shield. Its true through bores line up with both
  // H100 notches and with the single raised shoulder under the taller S6 ear.
  const seats=Ia.flatMap(x=>cn.map(d=>[x+10*d,-367.3,1.4]));
  seats.push([s6,-368,1.63],...blank.map(([x])=>[x,-367.3,1.4]));
  netSheet(n,Qe,0,163.275,0,rect(-216.57,216.57,-373.1,-365.62),[],seats,1.15,'y');
  netSheet(n,_e,s6,164.175,-368,rect(-7.86,7.86,-3.88,2.38),[],[[0,0,1.63]],.65,'y');
  for(const [x,z,r] of seats){
    const q=r+.58;
    netSheet(n,Be,x,161.8,z,[[-q,-1],[-1,-q],[1,-q],[q,-1],[q,1],[1,q],[-1,q],[-q,1]],[],[[0,0,r]],1.8,'y');
  }
  for(const [x] of blank)guide(x,11.42,45,55.6);
  L_(n);
}

function I_() {
  return hi(111, 58, 14, (c) => {
    c.fillStyle = "#f5f5f3";
    c.fillRect(0, 0, 111, 58);
    c.strokeStyle = "#45474d";
    c.lineWidth = .24;
    c.strokeRect(1, 1, 86, 27.5);
    c.strokeRect(1, 1, 43, 17.7);
    c.strokeRect(44, 18.7, 43, 9.8);
    function line(text, x, y, size, width, style="") {
      c.font = style+" "+size+"px Arial,sans-serif";
      c.fillText(text, x, y, width);
    }
    c.fillStyle = "#29274d";
    c.font="6.55px Georgia,serif";c.fillText("S",4,7);
    c.font="5.33px Georgia,serif";c.fillText("UPERMICR",7.6,7,28.2);
    c.font="bold 1.62px Arial";c.fillText("®",40.1,3.12);
    c.fillStyle = "#c21f38";
    c.beginPath(); c.arc(38.2, 5.2, 1.94, 0, 2*Math.PI); c.fill();
    c.fillStyle = "#202229";
    line("Model No. (型號)  PWS-2K08A-1R", 3, 10, 2.25, 39);
    line("Switching Power Supply", 9.5, 13, 2.25, 31);
    line("交換式電源供應器", 13.7, 15.6, 1.9, 25);
    line("最大總功率  如下表列", 13, 18, 1.8, 25);
    const rows = (x,y,lines) => lines.forEach((text,i)=>line(text,x,y+i*1.6,1.38,41));
    line("AC INPUT RATING  交流輸入", 44.6, 3.15, 1.83, 40, "bold");
    rows(44.6,5,["1800 W    200–220 V~    10–9.8 A    50–60 Hz","1980 W    220–230 V~    10–9.8 A    50–60 Hz","2000 W    230–240 V~    10–9.8 A    50–60 Hz"]);
    line("DC INPUT RATING", 44.6,11.5,1.8,40,"bold");
    rows(44.6,13.4,["直流輸入  230–240 V ⎓ 10–9.8 A","2000 W   (Only for China)"]);
    line("AC INPUT RATING  交流輸入", 1.55, 20.55, 1.74, 41, "bold");
    line("DC OUTPUT RATING  直流輸出", 44.6, 20.55, 1.74, 41, "bold");
    rows(1.55,22.45,["1000 W   100–127 V~   12–9 A     50–60 Hz","1800 W   200–220 V~   10–9.8 A  50–60 Hz","1980 W   220–230 V~   10–9.8 A  50–60 Hz","2000 W   230–240 V~   10–9.8 A  50–60 Hz"]);
    rows(44.6,22.45,["1000 W   +12 V ⎓ 83 A      +12 Vsb ⎓ 3.5 A","1800 W   +12 V ⎓ 150 A    +12 Vsb ⎓ 3.5 A","1980 W   +12 V ⎓ 165 A    +12 Vsb ⎓ 3.5 A","2000 W   +12 V ⎓ 166 A    +12 Vsb ⎓ 3.5 A"]);
    line("CAUTION! HAZARDOUS AREA", 1, 31.3, 2.45, 36, "bold");
    line("Achtung!", 38, 31.3, 2.45, 34, "bold");
    ["High voltage inside the enclosure.","Disconnect the supply before servicing.","No user-serviceable parts inside.","Contact a qualified service technician."].forEach((s,j)=>line(s,1,33.7+2.1*j,1.75,35));
    ["Gefährliche Spannung im Gerät.","Vor der Wartung vom Netz trennen.","Das Gehäuse geschlossen halten.","Wartung nur durch Fachpersonal."].forEach((s,j)=>line(s,38,33.7+2.1*j,1.75,36));
    line("Débrancher le cordon d’alimentation avant toute intervention sur cet appareil.", 1, 42.6, 1.75, 77);
    line("危險電壓  請勿自行拆開電源供應器", 17, 45.3, 1.9, 52);
    line("設備維護應由合格技術人員進行", 18, 47.5, 1.9, 52);
    line("警告！危險區域  非維修人員請勿任意打開上蓋，以免觸電。", 1, 51, 2.12, 85);
    line("made in Taiwan    台灣製造       製造商：肯微科技股份有限公司", 1, 54.45, 2.27, 88);
    line("3670-000902-01100F                                               FACTORY ID 7", 1, 56.75, 1.25, 88);
  });
}
function psuHead(g,x,y,z,r) {
  yt(g,Be,x,y,z,r*1.16,.22,"z",16);
  yt(g,_e,x,y,z-.24,r,.38,"z",16);
  yt(g,Qe,x,y,z-.46,r*.79,.12,"z",14);
  for (let k=0;k<2;k++) C(g,je,x,y,z-.55,r*1.24,r*.25,.1).rotation.z=.48+k*Math.PI/2;
}
function U_(n) {
  const t = Xe(n,16.7,0,0);
  C(t,We,0,0,-.33,36.4,36.4,.5,.24);
  yt(t,ps,0,0,-.64,17.5,.24,"z",36);
  for(let j=0;j<7;j++){
    const a=j*Math.PI*2/7;
    C(t,ze,10.55*Math.cos(a),10.55*Math.sin(a),-.97,11.5,5.05,.38,.18).rotation.z=a+.47;
  }
  yt(t,Be,0,0,-1.26,8.5,.5,"z",24);
  // The stamped guard has six sector openings with a solid centre.
  const plate=new Zs();
  plate.moveTo(-18.55,-19.15);plate.lineTo(18.55,-19.15);plate.lineTo(18.55,19.15);plate.lineTo(-18.55,19.15);plate.closePath();
  for (let j=0;j<6;j++){
    const cut=new Gs(), a=j*Math.PI/3-Math.PI/6, b=a+Math.PI/3;
    cut.absarc(0,0,17.15,b-.067,a+.067,true);
    cut.absarc(0,0,8.12,a+.142,b-.142,false);
    cut.closePath();plate.holes.push(cut);
  }
  sl(t,new vs(plate,{depth:.92,bevelEnabled:false,curveSegments:12}),_e,0,0,-2.47);
  for(const x of cn) for(const y of cn)psuHead(t,x*15.42,y*15.48,-2.57,2.18);
}
function N_(n) {
  const t=Xe(n,-16.3,2.8,0);
  C(t,We,0,-.48,11.57,24.91,27.02,.8,.11);
  C(t,ps,0,-.11,11.09,21.1,24.4,.28,.08);
  const rim=new Zs(), socket=new Gs();
  rim.moveTo(-12.5,-14.4);rim.lineTo(12.5,-14.4);rim.lineTo(12.5,12.7);rim.lineTo(-12.5,12.7);rim.closePath();
  socket.moveTo(-9.4,-11.65);socket.lineTo(-9.4,10.94);socket.lineTo(4.2,10.94);
  socket.lineTo(9.4,5.74);socket.lineTo(9.4,-6.45);socket.lineTo(4.2,-11.65);socket.closePath();
  rim.holes.push(socket);
  sl(t,new vs(rim,{depth:15.12,bevelEnabled:true,bevelThickness:.25,bevelSize:.29,bevelSegments:1}),ze,0,0,-4.12);
  for (const y of [-7,0,7]){
    const x=y===0?3.1:-2.9;
    // The protective earth blade reaches the plug before the line contacts.
    const tip=y===0?-1.80:.70;
    C(t,Be,x,y,(11.24+tip)/2,4.79,1.30,11.24-tip,.13);
    C(t,_e,x,y,tip-.078,4.46,.98,.24,.09);
    C(t,We,x,y,10.92,5.86,1.88,.24,.085);
  }
  yt(n,je,-32.1,11.3,-.6,2.3,1.4,"z",16);
  yt(n,0x30463a,-32.1,11.3,-1.31,1.47,.45,"z",12);
  psuHead(n,-13.8,-15.4,-.68,2.1);
  // The release button drives a narrow neck through the black guide.
  const guide=[[-35.55,-18.12],[-35.12,-18.55],[-17.42,-18.55],[-17,-18.13],
    [-17,-12.49],[-17.45,-12.04],[-35.12,-12.04],[-35.55,-12.47],
    [-35.55,-13.73],[-25.35,-13.73],[-25.35,-17.47],[-35.55,-17.47]];
  netSheet(n,We,0,0,-.595,guide,[],[],.99);
  C(n,We,-34.08,-15.6,-.865,2.94,3.74,.45);
}
// PWS-2K08A-1R. The face, inlet and edge card have independent datums.
// The tray and its folded lid span 38.2 mm, from chassis y=2.8 to 41.
function psuLid(t) {
  const lid=new Zs(),fingers=[1.25,10.15,19.05,27.95];
  lid.moveTo(-35.49,-90.32);lid.lineTo(-3.62,-90.32);lid.lineTo(-3.62,-69.53);
  lid.lineTo(34.82,-69.53);lid.lineTo(34.82,-90.32);lid.lineTo(35.49,-90.32);
  lid.lineTo(35.49,93.99);lid.lineTo(-35.49,93.99);
  lid.lineTo(-35.49,14.85);lid.lineTo(-33.54,14.85);
  lid.lineTo(-33.54,6.1);lid.lineTo(-35.49,6.1);lid.closePath();
  // One L-shaped drawn pocket carries both pieces of paper below the steel.
  const pocket=new Gs();
  pocket.moveTo(-28.35,-59.2);pocket.lineTo(-5.85,-59.2);
  pocket.quadraticCurveTo(-3.62,-59.2,-3.62,-57.1);pocket.lineTo(-3.62,-33.55);
  pocket.quadraticCurveTo(-3.62,-31.45,-1.52,-31.45);pocket.lineTo(28.35,-31.45);
  pocket.quadraticCurveTo(30.45,-31.45,30.45,-29.35);pocket.lineTo(30.45,87.95);
  pocket.quadraticCurveTo(30.45,90.05,28.35,90.05);pocket.lineTo(-28.35,90.05);
  pocket.quadraticCurveTo(-30.45,90.05,-30.45,87.95);pocket.lineTo(-30.45,-57.1);
  pocket.quadraticCurveTo(-30.45,-59.2,-28.35,-59.2);pocket.closePath();
  lid.holes.push(pocket);
  C(t,Qe,0,15.97,29.38,62,.46,122.9,.16);
  C(t,Qe,-17.1,15.97,-46.01,27.9,.46,27.88,.16);
  for(const [x,z,r] of [[7.3,-37.8,1.85],[22.8,-37.8,1.85],[-31,-86.7,2.64]]){
    const hole=new Gs();hole.absarc(x,z,r,0,2*Math.PI,false);lid.holes.push(hole);
  }
  // Each spring is a continuous bent strip returning under the punched lid.
  // The four crowns stay on the fan side of the under-board connector.
  const strip=new Zs();
  strip.moveTo(-6.6,16.21);strip.lineTo(-5.3,16.21);
  strip.bezierCurveTo(-3.6,16.21,-2.36,18.37,-.4,18.37);
  strip.bezierCurveTo(2.4,18.37,4.15,16.21,5.68,16.21);
  strip.lineTo(6.61,16.21);strip.lineTo(6.61,15.95);strip.lineTo(5.68,15.95);
  strip.bezierCurveTo(4.15,15.95,2.4,18.11,-.4,18.11);
  strip.bezierCurveTo(-2.36,18.11,-3.6,15.95,-5.3,15.95);
  strip.lineTo(-6.6,15.95);strip.closePath();
  const beam=new vs(strip,{depth:4.96,bevelEnabled:false,curveSegments:16});
  for(const x of fingers){
    const cut=new Gs(),z=-49.68;
    cut.moveTo(x-3.06,z-6.23);cut.lineTo(x+3.06,z-6.23);
    cut.lineTo(x+3.06,z+6.23);cut.lineTo(x-3.06,z+6.23);cut.closePath();
    lid.holes.push(cut);
    sl(t,beam,kt(0xd2d4d5,.82,.22),x+2.48,0,z).rotation.y=-Math.PI/2;
  }
  sl(t,new vs(lid,{depth:.51,bevelThickness:.14,bevelSize:.14,bevelSegments:1,curveSegments:6}),kt(0xb7bfc5,.6,.45),0,16.86,0).rotation.x=Math.PI/2;
  C(t,ps,14.6,15.34,-49.68,34,.24,14.2);
  for(const x of [7.3,22.8])yt(t,x>10?0x785033:ps,x,15.24,-37.8,1.98,.18);
  ds(t,-31,16.8,-86.7,2.16);
  // Slotted black fan shroud and the folded strip at its inboard edge.
  const vents=[];
  for(const x of [3.6,27.6])for(const [z,l] of [[-87.96,2.62],[-80.43,7.08],[-72.98,2.68]])
    vents.push([x,z,6.02,l]);
  C(t,ps,15.6,16.29,-80.06,38.18,.16,20.68);
  netSheet(t,ze,0,16.98,0,[[-3.45,-90.47],[34.65,-90.47],[34.65,-69.7],[-3.45,-69.7]],vents,[],1.2,'y');
  C(t,_e,15.6,17.08,-66.81,35.2,.19,5.43,.09);
  const rating=I_();
  rating.metalness=.055;rating.roughness=.73;
  Le(t,rating,0,16.32,32.8,111,58,"spine");
  const serial=hi(34,24,15,c=>{
    c.fillStyle="#f6f6f4";c.fillRect(0,0,34,24);c.fillStyle="#24272b";
    c.font="bold 3.4px Arial";c.fillText("PWS-2K08A-1R",2.2,3.9,30);
    c.font="2.55px Arial";c.fillText("672042370757",7,11.3);c.fillText("REV.  1.0",20,15.2);
    c.fillText("P2K08CJ45BB0022",3.3,19,28);
    for(const [x,y,w] of [[3.8,4.8,26],[3.8,12,12],[1.6,19.6,31]]){
      for(let i=0;i<w-.4;i+=.58)c.fillRect(x+i,y,Math.sin(i*11.53+i*i*7.32)>.14?.42:.2,3.58);
    }
  });
  serial.metalness=.055;serial.roughness=.73;
  Le(t,serial,-17.15,16.32,-41.1,34,24,"spine");
  const mark=hi(13,13,16,c=>{
    c.fillStyle=c.strokeStyle='#b9771d';c.lineWidth=1.53;
    for(const s of [0,Math.PI]){
      c.save();c.translate(6.5,6.5);c.rotate(s);
      c.beginPath();c.arc(0,0,5.16,.06,Math.PI-.24);c.stroke();
      c.beginPath();c.moveTo(-6.46,1.83);c.lineTo(-5.32,-.36);c.lineTo(-3.76,1.58);c.closePath();c.fill();c.restore();
    }
    c.font='bold italic 6.2px Arial';c.fillText('20',3.06,8.87,6.96);
  });
  mark.alphaTest=.4;
  Le(t,mark,-22.6,17.08,-66.75,13,13,'spine');
  const warning=hi(10,10,16,c=>{
    c.fillStyle="#f5f5f4";c.fillRect(0,0,10,10);c.strokeStyle="#35383b";c.lineWidth=.41;
    c.beginPath();c.moveTo(5,.95);c.lineTo(9.15,8.38);c.lineTo(.85,8.38);c.closePath();c.stroke();
    for(let x of [3.85,5,6.15]){c.beginPath();c.moveTo(x,6.9);c.bezierCurveTo(x+.95,5.6,x-.7,5.5,x,4.35);c.stroke();}
  });
  Le(t,warning,-10,17.08,-80,9.1,9.1,"spine");
}
function F_() {
  const t=new Oe();
  const sleeve=(g,mat,w,h,z,d,y=0)=>{
    const u=w/2,b=y-h/2,a=y+h/2,k=.64;
    // The bolt travels laterally through a common notch in the bezel and liner.
    const edge=[[-u+k,b],[u-k,b],[u,b+k],[u,a-k],[u-k,a],[-u+k,a],[-u,a-k],
      [-u,-13.73],[-25.35,-13.73],[-25.35,-17.47],[-u,-17.47],[-u,b+k]];
    netSheet(g,mat,0,0,z,edge,[[-16.3,1.95,25.78,27.88]],[],d);
  };
  // The C14 opening stays at the inlet datum, even in the offset inner sleeve.
  sleeve(t,We,69.5,36.55,-85.45,10.08,-2.105);
  C(t,We,-30.05,-15.6,-84.22,9.4,3.74,7.62);
  C(t,We,0,-2.55,2.43,69.54,35.41,165.68,.56);
  C(t,Qe,0,-20.79,1.84,71.3,.82,184.68,.32);
  for(const d of cn){
    const holes=d<0?[[-85,10.2,1.2],[-85,-15.1,1.2],[-61,-16.1,1.2],[-53.9,-16.1,1.2]]:
      [[-85,6.9,1.2],[-85,-7.5,1.2],[-61,-1.1,1.83],[82,1.7,1.2]];
    const wall=[[-90.5,-20.47],[94.18,-20.47],[94.18,15.42],[-90.5,15.42]];
    // Stamped split beside the fan. The shallow return ends under the screw.
    if(d<0){
      const port=[[-90.5,-13.73],[-88.03,-13.73],[-88.03,-17.47],[-90.5,-17.47]];
      netSheet(t,Qe,-35.22,0,0,[...wall,...port],[],holes,.86,'x');
    }
    else{
      const lip=[[-90.5,9.42],[-85,9.42],[-69,-1.56],[-69,-4.33],[-64.43,-4.33],[-64.43,-8.75],[-57.8,-8.75],[-57.8,-20.47]];
      netSheet(t,Qe,35.22,0,0,[...lip,...wall.slice(1)],[],holes.slice(2),.86,'x');
      netSheet(t,kt(0xbfc7c9,.49,.46),35.07,0,0,[wall[0],...lip],[],holes.slice(0,2),.77,'x');
    }
    C(t,Be,d*35.14,15.53,1.82,.89,.23,184.6);
    C(t,_e,d*35.18,15.97,1.82,.96,.65,184.6,.17);
    if(d>0){
      yt(t,_e,35.53,-1.1,-61,1.64,.39,'x',16);
      for(let j=0;j<2;j++)C(t,Be,35.76,-1.1,-61,.13,.47,2.41).rotation.x=.61+j*Math.PI/2;
    }
  }
  C(t,Be,-34.64,16.24,10.48,1.93,.34,8.8);
  C(t,_e,-34.68,16.51,9.62,1.77,.36,6.81,.12);
  const seal=hi(8,35,10,c=>{
    c.fillStyle='#edeeeb';c.fillRect(0,0,8,35);c.fillStyle='#474b51';
    c.translate(0,35);c.rotate(-Math.PI/2);c.font='italic 2.89px Arial';
    c.fillText('TO KEEP WARRANTY',1,3.28,33);c.fillText('PLS DO NOT REMOVE',1,6.78,33);
  });
  Le(t,seal,-35.74,-2.61,89.73,8,35,'left');
  psuLid(t);
  // A single stamped output screen, two rows of seven rectangular openings.
  C(t,We,0,1.9,85.6,68.5,26,.72);
  C(t,0xc9b946,-20.9,8.6,88,25.6,12.1,3.7,1.1);
  C(t,rl,-20.9,1.77,88.07,25.8,1.44,4.42,.16);
  C(t,rl,12,2.5,87.2,34,21.9,1.1);
  for(const x of [-6.7,1.6,10.2,26.9])C(t,ze,x,3,89,1.4,21.2,3.5);
  for(const j of [0,1])vh(t,j?kt(0x983432):kt(0xc6a458),.87,[[5,13-j*2,89.5],[13,8-j*2,90],[20,8.9-j*2,90],[28,13.9-j*2,89]]);
  for(const x of [16.9,19.15,21.4,26.3,28.55,30.8])for(const y of [-.62,1.86]){
    yt(t,Be,x,y,88.03,.94,.63,'z',10);yt(t,Qe,x,y,88.4,.57,.26,'z',10);
  }
  const windows=[];
  for(let j=0;j<7;j++)for(const y of [1.04,10.59])windows.push([-28.8+9.6*j,y,8.02,8.08]);
  netSheet(t,_e,0,0,93.59,[[-35,-6.3],[35,-6.3],[35,16.25],[-35,16.25]],windows,[],1.18);
  C(t,rl,0,-9.5,89.9,68.25,1.85,9.1,.3);
  for(let j=0;j<8;j++){
    const x=-15.4+4.59*j;
    yt(t,Be,x,-8.46,91,1.52,.35,"y",12);
    yt(t,_e,x,-8.18,91,1.08,.38,"y",12);
  }
  // Continuous dielectric tongue with keyed shoulders, seven signal fingers
  // and two isolated high-current lands. The black separations are mask gaps.
  C(t,0xbdb271,0,-9.5,98.18,60.3,1.84,8.42,.55);
  C(t,rl,0,-9.5,94.94,60.3,1.92,1.65,.19);
  for (const d of cn){
    const y=-9.5+d*.982;
    for(const x of supplySignals)C(t,_h,x,y,98.31,1.64,.14,6.92,.06);
    for (const x of supplyLands)C(t,_h,x,y,98.31,19.12,.14,6.92,.06);
    for(const x of [-31.15,31.15])yt(t,Qe,x,y,91.27,1.97,.35,"y",12);
  }
  const e=Xe(t,0,0,-92.4);
  sleeve(e,_e,72.6,39.2,.9,2);
  U_(e);N_(e);
  return t;
}
function O_(n, t) {
  const e = hi(4, 4, 10, (l) => {
      ((l.fillStyle = "#bfc9ce"),
        l.fillRect(0, 0, 4, 4),
        (l.fillStyle = "#edf0ef"),
        l.fillRect(0.44, 0.72, 3.1, 3.1),
        (l.fillStyle = "#172026"),
        l.fillRect(0.44, 0.36, 3.1, 3.1),
        (l.fillStyle = "#455059"),
        l.fillRect(0.7, 2.85, 2.6, 0.61));
    }),
    i = hi(1, 7, 12, (l) => {
      ((l.fillStyle = "#124535"),
        l.fillRect(0, 0, 1, 7),
        (l.fillStyle = "#e1b556"),
        l.fillRect(0.13, 0, 0.74, 6.65),
        (l.fillStyle = "#fff3bc"),
        l.fillRect(0.14, 0, 0.14, 6.65));
    }),
    s = hi(1, 1, 16, (l) => {
      ((l.fillStyle = "#090d10"),
        l.fillRect(0, 0, 1, 1),
        (l.fillStyle = "#364048"),
        l.fillRect(0, 0, 1, 0.31),
        (l.fillStyle = "#929ca1"),
        l.fillRect(0, 0, 1, 0.12));
    });
  D_(n,t.get("cover-1"));expansionBoard(makePart(t,"daughter-1"));
  const template=new Oe();
  passiveH100(template,i,s);
  for (const [l,h] of Ia.entries()) {
    const u=template.clone();u.position.set(h,108,-230); t.set('gpu-'+(l+1),u);
  }
  buildLinks(t);
  const a = connectX7(i,e); rearAIOM(t,n);
  t.set("nic-1",a);
  // WEEE p.19 shows two separate PSU roofs flanking the central I/O bay.
  // The S5–S8 cable ends occupy this opening, even when the cutaway is off.
  // Window margins and inward return flanges follow the modelled envelope.
  const roof=cutGroup(n,"rearShelf");
  for(const d of cn){
   // Only punch holes that actually land on a PSU roof. The inner left
   // bracket foot comes away with the AOM above the I/O opening.
   const seats=daughterMounts.filter(([x])=>Math.sign(x)===d && Math.abs(x)>62);
   const outline=[[63.5,-366.5],[214,-366.5],[214,-165],[205,-165],[205,-159],[203,-157],[194,-157],[192,-159],[192,-165],[72,-165],[72,-168.5],[62,-168.5],[62,-196],[63.5,-196]];
   const lip=d>0?[[201.7,-271,20.6,67]]:[];
   netSheet(roof,Be,0,44.5,0,outline.map(([x,z])=>[d*x,z]),lip,seats.map(([x,z])=>[x,z,1.61]),1,'y');
   for(const [x,z,angle] of seats)if(angle!==undefined)daughterSeat(roof,x,z);
  }
  daughterCatch(roof);
  // Relief above the two jack blocks lets the AOM lift clear of the rear window.
  netSheet(roof,Be,0,44.5,0,[[-63.5,-366.5],[63.5,-366.5],[63.5,-350],[60,-350],[60,-363.05],[24.4,-363.05],[24.4,-350],[-63.5,-350]],[],[],1,'y');
  // The four catches extend towards -X. Form a return shoulder on each
  // left rail with a recess behind it. The two rightmost walls are plain.
  for(const x of [-64,213.5])C(n,Qe,x,23.5,-267,1,41,197);
  for(const [i,x] of [-213.5,-139,64,139].entries()){
   const h=psuCentres[i],side=x-.5,lip=h-36.45,back=Math.min(x+.5,h-36.96);
   const wall=[[-365.5,3],[-168.5,3],[-168.5,44],[-365.5,44],[-365.5,10.35],[-357.9,10.35],[-357.9,6.45],[-365.5,6.45]];
   netSheet(n,Qe,x,0,0,wall,[],[],1,'x');
   const seat=[[side,-364.95],[lip-.33,-364.95],[lip,-364.52],[lip,-363.50],[back,-363.50],[back,-357.9],[side,-357.9]];
   netSheet(n,Ce,0,8.4,0,seat,[],[],3.9,'y');
  }
  const c = F_(e);
  for (const [l, h] of psuCentres.entries()) {
    const id='psu-'+(l+1),u=new Oe();
    u.position.set(h,24,-270);t.set(id,u);
    const body=joint(u,id+'/engage',0,0,0,(g,p)=>{
     g.position.z-=13*p;joints.get(id+'/release')?.apply();
    },[0,0,-95]);
    body.add(c.clone());
    target(n,id+'/bay',h,24,-365.5);
    target(body,id+'/input',-16.3,2.8,-96.7);
    target(body,id+'/rail',0,16.32,10);
    target(body,id+'/pins',0,-8.5,100);
    const face=Xe(body,0,0,-92.4);
    Nn(face,'AC '+(l+1),'#111a21',-25,16.78,-.32,10.54,3.05,'rear');
    // The rear pull ring folds down over the fan guard. Its two pivots stay fixed.
    for(const d of cn){
      yt(face,Be,16.7+d*16.3,3.4,-4.3,2.6,2.1,'x',12);
      C(face,Qe,16.7+d*16.3,3.4,-2.3,1.8,6.1,4.8,.5);
    }
    const handle=joint(face,id+'/handle',16.7,3.4,-4.3,(g,p)=>g.rotation.x=1.25*p,[0,-19.2,-3.8]);
    vh(handle,_e,1.28,[[-16.2,0,0],[-16.4,-2.1,-3.2],[-16.4,-14.1,-3.9],[-15,-17.8,-3.9],[-12.6,-19,-3.9],[0,-19.2,-3.9],[12.6,-19,-3.9],[15,-17.8,-3.9],[16.4,-14.1,-3.9],[16.4,-2.1,-3.2],[16.2,0,0]]);
    yt(handle,Be,0,-19.2,-3.9,1.49,20.4,'x',16);
    const latch=joint(face,id+'/release',-27.65,-15,-3.5,(g,p)=>{
     const travel=-body.position.z;
     const ride=Ze(travel,.24,1.69)*(1-Ze(travel,7.8,11.64));
     g.position.x+=5.5*Math.max(p,ride);
    },[.61,0,-7.73]);
    const wine=kt(0x682838,.11,.52);
    C(latch,wine,0,0,-1.9,10.6,5.3,8.4,.7);
    const lip=new Zs();
    for(const [k,[x,y]] of [[-4.9,-1.83],[-4.02,-2.74],[4.02,-2.74],[4.9,-1.83],[4.9,1.83],[4.02,2.74],[-4.02,2.74],[-4.9,1.83]].entries())lip[k?'lineTo':'moveTo'](x,y);
    lip.closePath();
    sl(latch,new vs(lip,{depth:1.46,bevelThickness:.14,bevelSize:.12,bevelSegments:1}),wine,.6,0,-7.21);
    for(let j=-2;j<=2;j++)C(latch,wine,.6+j*1.67,0,-7.51,.44,4.24,.47,.09);
    C(latch,Be,-4.08,-.6,2.65,.98,2.56,.70);
    C(latch,Be,-6.3,-.6,5.3,5.5,3.1,4.6);
  }
}

// RackLab / model/backplane.js
// BPN-NVME5-HS219N-S24, AS-4125GS-TNRT disassembly pp.13–14,
// and board drawings in MNL-2598 figs. 3-18/19. SFF-8639 receptacles accept either drive type.
const frontFrameId='bpframe-1',frontBoardId='backplane-1';
const frontFeet=[-185,-78,50,159],frontBoardHoles=[-195.2,-70.2,70.2,191.8];
// Seat coordinates are in the chassis frame. Both roots start at the origin.
const frontMounts={
  [frontFrameId]:[[-218.5,154.5,238,'x'],[218.5,154.5,238,'x'],...frontFeet.map(x=>[x,3.2,229,'y'])],
  [frontBoardId]:frontBoardHoles.map(x=>[x,79.2,245.8,'z'])
};
const frontBoltKey=(id,i)=>id+'/bolt'+(i+1);
function frontBackplaneOps(){
  for(const id of [frontFrameId,frontBoardId]){
    const frame=id===frontFrameId,grip=id+'/grip';
    function turn(i,out){
      const key=frontBoltKey(id,i),side=frame&&i<2;
      const site=side?(i?'右侧':'左侧'):frame?'底部左起第 '+(i-1)+' 颗':'左起第 '+(i+1)+' 颗';
      const guide=side?'面向机头辨认左右，从机箱外侧对准支架侧孔。':
        frame?'面向机头计数，从机箱内侧垂直对准底部折脚。':
          '在防静电垫上固定支架。硬盘插座朝上，沿背板上缘找到金色焊盘。';
      return act((out?'卸下':'装回')+(frame?'支架':'背板')+site+'螺钉',guide+(out?
        '扶稳'+(frame?'支架':'板边')+'，用十字起子逆时针旋出螺钉，按原孔位收好。':
        '对齐孔位，放入原螺钉，顺时针拧紧。若有错位，先重新对正。'),key,{[key]:+out});
    }
    const order=frontMounts[id].map((_,i)=>i);
    define(id,[
      ...order.map(i=>turn(i,true)),
      frame?act('将支架连同背板提离机箱','确认背板线缆已断开，机箱两侧和底部共六颗螺钉已取下。双手托住支架两端，向机尾稍移，避开上方折边后竖直提起。将组件放在防静电垫上。',grip,{},1):
        act('从支架上取下背板','确认四颗板上螺钉都已取下。握住板边，沿垂直于板面的方向平稳提起，让背面的插座穿过支架开口。避免触碰插针。',grip,{},1)
    ],[
      frame?act('放回背板和支架','确认背板已固定，硬盘插座朝向机头。握住支架两端，避开上沿放入机箱，向机头推至底部四孔和两侧螺孔全部对齐。',grip,{},-1):
        act('将背板放回支架','让硬盘插座朝上，背面的信号和供电插座穿过支架下部开口。托住板边平放，对齐上缘四个安装孔。',grip,{},-1),
      ...order.reverse().map(i=>turn(i,false))
    ]);
  }
}
function frontBackplaneSurface(key,hit,action,point,mark,flags,ray){
  const [id,op]=key.split('/');
  if(op==='grip')return hit===id;
  if(!flags[key])return action===key;
  // An empty through hole may expose the chassis or mat. Test the ray against
  // its seat in local space, including when the assembly is flat on the bench.
  const axis=frontMounts[id][Number(op.slice(4))-1][3];
  const r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
  if(Math.abs(r.direction[axis])<1e-6)return false;
  const t=(mark.point[axis]-r.origin[axis])/r.direction[axis];
  if(t<=0||t>r.origin.distanceTo(mark.g.worldToLocal(point.clone()))+.08)return false;
  return r.at(t,new I()).distanceTo(mark.point)<1.86;
}
function driveBackplane(parts){
  const n=makePart(parts,frontBoardId),frame=makePart(parts,frontFrameId);
  frontCarrier(frame);
  frontFasteners(parts);
  // Use the exposed edge of the same folded rail in each orientation.
  targets.set(frontFrameId+'/grip',{g:frame,get point(){
    return new I(0,87.36,re.removed.has(frontFrameId)?246.5:234.5);
  }});
  target(n,frontBoardId+'/grip',0,75,245.8);
  const box=(...v)=>C(n,...v), resin=kt(0x22272c,.09,.6), gold=kt(0xcfa757,.59,.32);
  const pitch=Da, mid=-2.94, slot=i=>(i-11.5)*pitch+mid;
  const pcb=new Zs(), trace=(path,pts)=>{
    path.moveTo(...pts[0]);
    for(let k=1;k<pts.length;k++)path.lineTo(...pts[k]);
    path.closePath();
  };
  trace(pcb,[[-214,4],[214,4],[214,35],[211,38],[211,68],[205,68],[205,83],
    [34,83],[32,80],[-32,80],[-34,83],[-202,83],[-202,71],[-214,71]]);
  const cut=(x,y,w,h,b=0)=>{
    const hole=new Gs();
    trace(hole,[[x-w,y],[x-w,y+h-b],[x-w+b,y+h],[x+w-b,y+h],[x+w,y+h-b],[x+w,y]]);
    pcb.holes.push(hole);
  };
  for(let k=0;k<23;k++){
    const x=mid+(k-11)*pitch;
    if(k%2)cut(x,24,3.48,k%4===3?36:28,1.1);
    else{
      cut(x,15,2.99,5,0.49);
      if(k!==4&&k!==16)cut(x,56,4.12,15.4,2.61);
    }
  }
  for(const x of frontBoardHoles){
    const hole=new Gs();hole.absarc(x,79.2,1.86,0,Math.PI*2,false);pcb.holes.push(hole);
  }
  const geo=new vs(pcb,{depth:1.5,bevelEnabled:false,curveSegments:10});
  // One atlas for both faces. Keep the routed edges dark green.
  const {position:p,normal:norm,uv}=geo.attributes;
  for(let k=0;k<p.count;k++){
    const side=norm.getZ(k);
    if(Math.abs(side)<.5)uv.setXY(k,.002,.55);
    else uv.setXY(k,.5+Math.sign(side)*p.getX(k)/428,((side>0?80:0)+p.getY(k)-4)/160);
  }
  const mask=Js(428,160,6,g=>{
    const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
    const txt=(v,x,y,size,max=40,col='#d3dfce')=>{
      g.fillStyle=col;g.font='bold '+size+'px monospace';g.fillText(v,x,y,max);
    };
    rect(0,0,428,160,'#10382f');
    for(const rear of [false,true]){
      g.save();g.translate(214,rear?80:0);
      for(let i=0;i<24;i++){
        const x=(rear?-1:1)*slot(i);
        for(const d of [-1,1]){
          // Surface-mount lands follow the same 28/40 pattern as the spring contacts.
          if(!rear)u2Lands((y,plane,wide)=>{
            if(Math.sign(plane)!==d)return;
            const h=wide?.52:.4,v=84-(38.7+y)-h/2;
            rect(x+d*3.29-.72,v,1.44,h,'#b9b5a1');
            rect(x+d*3.03-.48,v+.055,.96,h-.11,'#dddcd4');
          });
          for(let j=0;j<4;j++){
            g.strokeStyle='#24614b';g.lineWidth=.16;
            g.beginPath();g.moveTo(x+d*(5+j*.32),19);
            g.lineTo(x+d*(5+j*.32),61+j*.6);g.lineTo(x+d*(1+j*.32),65+j*.6);g.stroke();
          }
        }
        for(let j=0;j<8;j++){
          const xx=x-7.4+j*2.08,yy=69+((i+j)%3)*.67;
          for(let row=0;row<3;row++){
            rect(xx,yy+row*2.07,1.61,.79,'#b9baac');
            rect(xx+.33,yy+row*2.07,.92,.79,(j+row)%4?'#1c2526':'#ab9476');
          }
        }
        txt('J'+(i+1),x-2,18.9,1.62);
        txt('R'+(121+3*i),x-7.2,68.56,1.44);
        rect(x-1.25,77.33,2.5,1.06,'#e1d5ad');
        rect(x+2,77.33,1.14,1.06,'#7cb297');
      }
      for(const [i,x] of frontBoardHoles.entries()){
        const width=i===1||i===2?24.8:12.8;
        rect((rear?-x:x)-width/2,1.14,width,7.57,'#d9b861');
      }
      if(!rear){
        txt('SUPER',84,7.7,5.52,22);txt('BPN-NVME5-HS219N-S24',111,8.78,4.65,68);
        txt('REV 1.00',142,4.19,1.84);txt('DESIGNED IN USA',76,12.64,1.79);
        rect(-43,4,25.6,6.58,'#e7e9df');
        for(let j=0;j<52;j++)rect(-41.5+j*.43,4.65,.15+(j%3)*.08,2.56,'#2d332e');
        txt('WARRANTY VOID IF REMOVED',-41.3,9.71,1.49,22.1,'#252d2d');
      }else{
        for(let i=0;i<12;i++)txt('NVMe '+(2*i)+'/'+(2*i+1),-(mid+(2*i-11)*pitch)-6.6,61.5,1.66,13);
        g.textAlign='center';
        for(let i=0;i<6;i++)txt('SAS '+(4*i)+'–'+(4*i+3),-(mid+(4*i-10)*pitch),30.6,1.79,14.2);
      }
      rect(-213.6,78.81,427.2,.77,'#d6b563');
      g.restore();
    }
  },.19,.58);
  sl(n,geo,mask,0,0,244.3);
  // The same physical receptacle accepts both 68-contact and 22-contact plugs.
  for(let i=0;i<24;i++)u2Socket(n,slot(i),resin,gold);
  // Rear connectors. Leave the physical socket in place when a lead is hidden.
  const ports=(x,y,w,h,depth,metal)=>{
    const front=244.3-depth,z=244.3-depth/2;
    box(Xn,x,y,244.23,w,h,.13);
    for(const d of Li){
      box(resin,x+d*(w/2-.48),y,z,.96,h,depth);
      box(resin,x,y+d*(h/2-.49),z,w-1.86,.98,depth);
      if(metal){
        box(Re,x+d*(w/2-.38),y,front+.78,.8,h-1.8,1.59);
        box(qn,x,y+d*(h/2-.52),front+.48,w-1,.83,1.03);
      }
    }
    if(metal){
      box(resin,x,y,z+.51,1.97,h-3.54,depth-1.01);
      box(gold,x,y,front+.94,1.21,h-4.26,.22);
      box(Ke,x,y+1.62,front+.86,2.03,.79,.55);
    }
  };
  for(let j=0;j<12;j++)ports(mid+(2*j-11)*pitch,38.2,8.22,26.9,10.2,true);
  for(let j=0;j<6;j++){
    const x=j===5?171:mid+(4*j-10)*pitch, y=[64,64,69,64,69,70][j];
    slimSocket(slimFrame(n,[x,y,240],true),4.3);
  }
  for(const x of [138,-2]){
    const socket=Xe(n,x,16,235.3);
    socket.rotation.set(0,Math.PI,-Math.PI/2);
    bpSocket(socket);
  }
}

// WEEE §6, items 6.1 and 6.2. The aperture, folded feet and relative screw
// positions follow the photos. Sheet thickness and hidden returns are illustrative.
function frontCarrier(g){
  const metal=kt(0xbac1c5,.59,.35),lip=kt(0xd1d6d8,.54,.34);
  const bosses=[[1.57,0],[2.74,0],[2.74,.42],[2.43,.78],[2.43,2.56],[2.17,2.82],[1.57,2.82],[1.57,0]];
  const barrel=new $r(bosses.map(p=>new it(...p)),24);
  // The two long punched edges carry different holes. Only the lower set
  // lines up with the board. The upper four collars remain on the frame.
  function rail(xList,bottom,top,z){
    const edge=[[-214.9,bottom]],holes=[];
    for(const x of xList){
      edge.push([x-10,bottom],[x-8.6,bottom-1.4],[x-8.6,bottom-7.6],[x-7.2,bottom-9],
        [x+7.2,bottom-9],[x+8.6,bottom-7.6],[x+8.6,bottom-1.4],[x+10,bottom]);
      const y=bottom-4;
      holes.push([x,y,1.65],[x+5.38,y+.6,1.38]);
      sl(g,barrel,Ce,x,y,z-.7).rotation.x=-Math.PI/2;
    }
    edge.push([214.9,bottom],[214.9,top],[-214.9,top]);
    if(xList===frontBoardHoles)for(const x of [-199,-87,19,117,198])holes.push([x,90,1.6]);
    netSheet(g,metal,0,0,z,edge,[],holes,1.4);
  }
  rail(frontBoardHoles,83.2,93.1,243.6);
  rail([-198,-71,71,194],164.1,168,239.4);
  C(g,lip,0,168.7,239,429.8,1.4,10,.23);
  C(g,an,0,167.12,234.65,161.1,1.86,1.3,.25);
  C(g,lip,0,87.36,240.5,430,1.54,12,.31);
  C(g,an,0,86.08,235.18,429.8,1.3,1.36,.23);
  for(const d of Li){
    // Uprights with stopped returns and one tapped chassis seat per side.
    const cheek=[[232.5,3.7],[233.6,2.6],[244.6,2.6],[246,4],[246,166.8],
      [244.4,168.4],[233.6,168.4],[232.5,167.3]];
    netSheet(g,an,d*215.12,0,0,cheek,[],[[238,154.5,1.78],[238,87.4,2.25]],1.36,'x');
    sl(g,barrel,Ce,d*214.44,154.5,238).rotation.z=d*Math.PI/2;
    const fold=[[214.78,86.8],[214.78,168],[199.5,168],[199.5,155.1],[203,155.1],
      [204.6,153.5],[204.6,140],[207.4,137.2],[207.4,112.4],[204.6,109.6],
      [204.6,98.7],[203.1,97.2],[198.6,97.2],[194.5,93.1],[194.5,86.8]];
    netSheet(g,metal,0,0,239.4,fold.map(([x,y])=>[d*x,y]),[],[],1.4);
    C(g,metal,d*211.75,43.2,243.6,6.1,80,1.4);
    C(g,lip,d*214.23,84.86,233.14,1.3,163.9,1.28,.23);
  }
  // The heads face up inside the chassis. Each foot projects towards the tail.
  const base=[[-215.1,235.9]];
  for(const x of frontFeet)base.push([x-11,235.9],[x-8.3,233.2],[x-8.3,224.1],[x-6.8,222.6],
    [x+6.8,222.6],[x+8.3,224.1],[x+8.3,233.2],[x+11,235.9]);
  base.push([215.1,235.9],[215.1,246.1],[-215.1,246.1]);
  netSheet(g,metal,0,2.5,0,base,[],frontFeet.map(x=>[x,229,1.86]),1.4,'y');
  C(g,lip,0,3.59,245.14,429.8,.78,1.81,.24);
  C(g,an,0,5.58,243.6,429.8,4.76,1.4);
  for(const x of [-184,-116,-51,27,91,165,206]){
    C(g,metal,x,4.05,239.15,9.1,1.7,4.54,.36);
    C(g,lip,x,5.14,239.64,6.7,.58,3.57,.25);
  }
  frontCarrierLead(g);
}
// The small board and its coiled pigtail in the top left of the factory
// photograph stay with the metalwork when item 6.2 is lifted away.
function frontCarrierLead(g){
  C(g,0x114636,-199,156.64,241,13.8,22.2,1.5,.32);
  C(g,In,-199,155.4,242.55,4.7,4.36,1.59,.23);
  for(const d of Li)for(let i=0;i<4;i++)C(g,an,-199+d*2.68,153.8+i,242.14,1.02,.42,.46);
  yt(g,Ce,-199,163.36,242.63,3.47,1.67,'z',20);
  for(const d of Li)C(g,Pe,-199,163.36,243.51,3.6,.62,.1).rotation.z=d*.78;
  C(g,0x303637,-199,148.2,243,12.6,5.7,2.36,.45);
  const path=[[-203,146,243],[-199,126,243],[-187,111,243],[-169,102,243],
    [-130,95,243],[-92,110,243],[-83,133,243],[-92,157,243],[-131,162,243],
    [-157,150,243],[-157,120,243],[-135,104,243],[-105,105,243],[-88,128,243],
    [-95,153,243],[-121,158,243],[-144,145,243],[-146,129,243],[-133,119,243]];
  // Offset each strand about the cable centreline, keeping the loop within
  // the front face of the side returns and clear of the board screw row.
  const curve=new Qa(path.map(p=>new I(...p))),pts=curve.getSpacedPoints(224);
  for(const [j,col] of [0x17191c,0xbe9030,0x34221f].entries()){
    const strand=pts.map((p,i)=>{
      const a=i*.79+j*2*Math.PI/3,t=curve.getTangentAt(i/224),s=.57*Math.sin(a);
      return [p.x-s*t.y,p.y+s*t.x,p.z+.57*Math.cos(a)];
    });
    tube(g,strand,col,.36,224);
  }
  const plug=Xe(g,-128.7,116.4,243);plug.rotation.z=-.48;
  C(plug,0xe4e1d8,0,0,0,10.2,6.4,4.8,.26);
  C(plug,0xbdbdb5,.82,0,2.63,5.3,2.6,.72,.21);
  for(const y of [-1.98,0,1.98])C(plug,Pe,5.12,y,0,.13,1.14,1.86);
}

// Use one recessed head and three shank lengths across the removable front
// parts. Each screw turns about its local outward axis before withdrawal.
function frontFasteners(parts){
  const head=new Zs(),cross=new Gs();
  head.absarc(0,0,2.53,0,2*Math.PI,false);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    for(const [x,y] of [[1.92,-.42],[1.92,.42],[.87,.42],[.62,.62],[.42,.87]])
      cross[!i&&x===1.92&&y<0?'moveTo':'lineTo'](x*c-y*s,x*s+y*c);
  }
  cross.closePath();head.holes.push(cross);
  const crown=new vs(head,{depth:.83,bevelEnabled:false,curveSegments:10});
  const rim=new $r([[0,0],[3.15,0],[3.31,.12],[3.31,.39],[3.18,.51],[3.02,.51],
    [2.98,1.07],[2.8,1.39],[2.53,1.62],[2.53,.79],[0,.79]].map(p=>new it(...p)),28);
  const thread=new $r([[1.26,-.14],[1.52,0],[1.26,.14]].map(p=>new it(...p)),16);
  for(const [id,seats] of Object.entries(frontMounts)){
    const root=parts.get(id);
    for(const [i,[x,y,z,axis]] of seats.entries()){
      const key=frontBoltKey(id,i),sign=axis==='x'?Math.sign(x):1;
      const screw=joint(root,key,x,y,z,(node,t)=>{
        const turns=Math.min(1,t/.7);
        node.rotation[axis]=sign*(.27+i*.59+6*Math.PI*turns);
        node.position[axis]+=sign*(1.62*turns+10.4*Ze(t,.7,1));
        node.visible=t<.997;
      });
      joints.get(key).duration=.7;
      target(root,key,x,y,z);
      const body=Xe(screw),len=axis==='x'?6.5:axis==='y'?3.1:5.52;
      if(axis==='x')body.rotation.z=-sign*Math.PI/2;
      if(axis==='z')body.rotation.x=Math.PI/2;
      sl(body,rim,an,0,0,0);
      sl(body,crown,Ln,0,.79,0).rotation.x=-Math.PI/2;
      yt(body,Pe,0,.79,0,2.1,.04,'y',24);
      yt(body,Ce,0,-len/2,0,1.28,len,'y',20);
      for(let h=.38;h<len-.12;h+=.54)sl(body,thread,an,0,-h,0);
    }
  }
}

// RackLab / model/board.js
// Millimetres. The front drive carriers face +Z. MNL-2614, figs. 1-5 and 3-4.
const mainY=15, slotY=50;
const makePart=(parts,id,x=0,y=0,z=0)=>{
 const g=new Oe();g.name=id;g.position.set(x,y,z);parts.set(id,g);return g;
};
function pcbPlane(group,x,y,z,w,d,color){
 C(group,kt(color,.16,.55),x,y-1.25,z,w,2.5,d,.45);
 const mat=Ks(w,d,3,ctx=>{
  ctx.fillStyle=color;ctx.fillRect(0,0,w,d);
  ctx.strokeStyle='#c4dcca99';ctx.lineWidth=.35;ctx.strokeRect(1.5,1.5,w-3,d-3);
  for(let k=0;k<w-26;k+=26){
   for(let m=0;m<13;m++){
    const a=k+4+m*.8;
    ctx.strokeStyle=m%3?'#97d7b226':'#001c253b';ctx.beginPath();ctx.moveTo(a,3);
    for(let j=0;j<3;j++){
     const b=(j+.1)*d/3+(k%19)+m*.4;
     ctx.lineTo(a,b);ctx.lineTo(a+8,b+8);ctx.lineTo(a+8,b+18);ctx.lineTo(a,b+26);
    }
    ctx.lineTo(a,d-3);ctx.stroke();
   }
   for(let j=10;j<d-12;j+=31){
    ctx.fillStyle='#cfdbc8';ctx.font='2px monospace';ctx.fillText('C'+(k+j),k+7,j-2);
    for(let m=0;m<6;m++){
     ctx.fillStyle='#d5cda9';ctx.fillRect(k+3+m*2.7,j,1.25,3.4);
     ctx.fillStyle='#6a624e';ctx.fillRect(k+3+m*2.7,j+.65,1.25,2);
    }
   }
  }
 });
 qs(group,mat,x,y+.02,z,w,d);
}
function header(g,x,y,z,cols,rows,color,pitch=3.5,emptyRow=-1){
 C(g,color,x,y+3,z,cols*pitch+1,6,rows*pitch+1,.45);
 for(let a=0;a<cols;a++)for(let b=0;b<rows;b++){
  if(b===emptyRow)continue;
  const u=x+(a-(cols-1)/2)*pitch,v=z+(b-(rows-1)/2)*pitch;
  C(g,Ae,u,y+6.04,v,pitch*.72,.16,pitch*.72);
  C(g,Ns,u,y+6.3,v,.65,.65,.65);
 }
}
// MNL-2614, pp.15–16. These five A connectors carry the VPP suffix.
function mcioName(cpu,pair,leg){
 const suffix=!leg&&(pair===5||(cpu===2?pair===1:pair===3||pair===4));
 return 'P'+cpu+'-PCIe'+pair+'AB'[leg]+(suffix?'_VPP':'');
}
const cpuLanes=[[-146,-129,-112,-95,-78,-61,-44,-27],[60,77,94,111,128,145,162,179]];
const frontLanes=[[-175,-159,-143,-127],[143,159,175,191]];
const gpuFeeds=Array.from({length:20},(_,i)=>[(i>=10?74:-154)+Math.floor(i%10/2)*20,i%2?-119:-132]);
const fanHeaders=[184,154,104,43,-18,-77,-137,-195];
const slotsX=[0,2,4,6,7,8,9,10,12,14,16,18,19].map(k=>-174.5+k*20.32);
const daughterPort=(slot,leg)=>slot===6?[-15.5,leg?-288:-254]:[slotsX[slot-1]-20,leg?-223:-270];
function mountPCB(g,x,y,z){
 yt(g,Ns,x,y+.24,z,4.3,.4,'y',18);ds(g,x,y+1.2,z,2.8);
}
// OCP NIC 3.0 R1.0 figs 67–69 and R1.6 table 8. Viewed from the component side,
// +X runs from the thumb screw to the pull tab. Each row is [left, right, first pad, count, first pin].
const aiomBanks=[
 [-31.7375,-21.7825,-30.6575,14,0],
 [-19.5325, -1.1825,-18.4625,28,1],
 [   .6675, 10.6275,  1.7475,14,29],
 [ 13.3775, 31.7375, 14.4575,28,43]
];
// SFF 4C+ spring carriers. One shared profile per face and mating sequence,
// keeping the two rows tied to the same axial datum through insertion.
const aiomSprings=new WeakMap();
function aiomEarly(first,k,d){
 const pin=first+k;
 return !first?k===9||k===12:pin<13?d<0&&pin<=6:pin<=28?pin%3===1:pin<=42?pin%3===2:pin<70&&pin%3===1;
}
function aiomSocket(main){
 // The rear saddle adapts the training board height. The mouth and keys
 // follow the SFF 4C+ envelope, with a separate +Y and -Y spring comb.
 const g=Xe(main,-18,10.7,-250),body=kt(0x242628,.11,.52),lip=kt(0x393d40,.16,.47);
 const span=67.52,contact=kt(0xd4a458,.66,.31);
 const profile=[[2.58,.699],[2.64,.704],[2.72,.722],[2.95,.794],[3.48,.955],[4.47,1.09]];
 const blade=[[-.46,1.165],[.28,1.165],[1.68,1.02],[2.11,.846],[2.44,.722],[2.52,.704],...profile];
 const tracks=[];
 for(const d of xe)for(const early of [false,true]){
  const carrier=Xe(g);carrier.userData.joint=true;
  tracks.push({d,early,carrier});
 }
 // The 30-degree PCB chamfer is steeper than the leaf flank. The limiting
 // section is the full-thickness shoulder or the leading edge of the pad.
 function height(u){
  if(u<=2.58)return .699;
  for(let i=1;i<profile.length;i++){
   const [z,h]=profile[i], [a,b]=profile[i-1];
   if(u<=z)return b+(h-b)*(u-a)/(z-a);
  }
  return 1.09;
 }
 aiomSprings.set(main,travel=>{
  const shoulder=.785-height(travel+.62);
  for(const {carrier,early,d} of tracks)
   carrier.position.y=d*Math.max(0,shoulder,.83-height(travel+(early?.88:1.28)));
 });
 aiomSprings.get(main)(0);
 // Open chamfered entry. Narrow webs between the stamped leaves keep
 // neighbouring contacts isolated, with clearance behind each crown.
 netSheet(g,body,0,0,0,[[-5.55,1.88],[-4.93,1.37],[.32,1.37],[.32,1.80],[-1,1.80],[-1,4.25],[-1.14,4.39],[-5.33,4.39],[-5.55,4.17]],[],[],span,'x');
 netSheet(g,body,0,0,0,[[-5.55,-1.88],[-4.93,-1.37],[.32,-1.37],[.32,1.37],[6.86,1.37],[7,1.23],[7,-2.91],[6.79,-3.12],[-5.34,-3.12],[-5.55,-2.91]],[],[],span,'x');
 for(const d of xe){
  C(g,body,32.89*d,0,-2.60,1.74,2.74,5.84);
  C(g,lip,34.45*d,1.26,3.70,4.10,1.08,6.58);
  C(g,body,34.45*d,5.01,3.70,4.10,1.42,6.58,.14);
  yt(g,Ce,34.45*d,5.77,4,1.14,.24,'y',14);
  yt(g,Ae,34.45*d,5.91,4,.61,.08,'y',8);
 }
 C(g,body,0,4.86,-.50,span,1.12,1.06);
 for(const [j,[a,b,x0,n,first]] of aiomBanks.entries()){
  if(j){
   const prev=aiomBanks[j-1][1],x=(a+prev)/2,w=a-prev-.52;
   netSheet(g,lip,x,0,0,[[-w/2,.32],[w/2,.32],[w/2,-4.94],[w/2-.25,-5.38],[-w/2+.25,-5.38],[-w/2,-4.94]],[],[],2.74,'y');
   C(g,lip,x,4.78,2.47,w,.96,4.88);
  }
  for(const d of xe){
   const outline=[...blade,...blade.slice().reverse().map(([u,h])=>[u,h+.106])];
   const row=tracks.filter(t=>t.d===d);
   const firstLeaf=netSheet(g,contact,0,0,0,outline.map(([u,h])=>[-u,h*d]),[],[],.28,'x');
   const web=netSheet(g,lip,0,0,0,[[-5.15,1.54],[-4.74,1.02],[-.13,1.02],[.32,1.37],[-4.93,1.37]],[],[],.20,'x');
   for(let k=0;k<n;k++){
    const x=x0+.60*k,early=aiomEarly(first,k,d);
    const leaf=k?firstLeaf.clone():firstLeaf;
    leaf.position.x=x+.14;row[+early].carrier.add(leaf);
    const rib=k?web.clone():web;rib.position.x=x-.20;rib.scale.y=d;if(k)g.add(rib);
    const h=d>0?4.30:1.80;
    C(g,an,x,h+d*.055,2.13,.35,.11,4.22);
    C(g,Ce,x,h+d*.195,1.34,.26,.17,2.97);
   }
   const last=web.clone();last.position.x=x0+.60*n-.20;g.add(last);
  }
 }
}
// AS-4125GS-TNRT WEEE pp. 13, 15, 16, 19. The mouth and the mating plug
// share a frame: +Z = cable exit, +Y = latch side. Dimensions in mm.
function mcioSocket(parent,x,y,z,style){
 const g=Xe(parent,x,y,z),vertical=style==='cpu'||style==='below';
 tagTerminal(g);
 if(style==='cpu')g.rotation.set(-Math.PI/2,0,-Math.PI/2);
 if(style==='below')g.rotation.set(Math.PI/2,0,Math.PI/2);
 if(style==='side')g.rotation.set(0,-Math.PI/2,Math.PI);
 const body=0x1c2025,lining=0x32373f,metal=kt(0xccc7b8,.57,.33);
 // The side-facing S13 pair fits under the board above the right PSU.
 // Keep the mating slot and the 74 springs at full size. The thinner
 // outer moulding and cover heights are estimates from assembly clearance.
 const outer=v=>Math.sign(v)*(1.16+(Math.abs(v)-1.16)*2.24/2.94);
 const trim=v=>style==='side'&&Math.abs(v)>1.16?outer(v):v;
 const stamp=(mat,u,v,w,a,b,c,r)=>{
  const lo=trim(v-b/2),hi=trim(v+b/2);
  C(g,mat,u,(lo+hi)/2,w,a,hi-lo,c,r);
 };
 // Recessed contact channel. The 1.54 mm card seats between two banks.
 stamp(body,0,-.06,vertical?-8.15:-11.25,25.3,6.94,vertical?1.7:7.9,.16);
 if(!vertical){
  stamp(lining,0,-3.77,-9.02,25.4,.66,12.36,.11);
  for(const d of xe){
   stamp(metal,d*6.02,3.46,-11.61,2.93,.38,2.64);
   stamp(body,d*6.02,3.67,-11.69,1.18,.07,.95);
  }
  stamp(metal,0,3.51,-10.17,24.16,.36,.73);
 }else stamp(body,0,0,-8.64,25.55,7.52,.72,.13);
 for(const d of xe){
  stamp(body,0,d*1.83,-4.92,23.15,1.38,4.84);
  stamp(lining,0,d*1.55,-2.605,22.93,.82,.29);
  stamp(body,d*12,0,-4.9,1.24,5.87,4.88);
  stamp(metal,d*12.7,.01,-5.145,.2,6.87,5.4);
  stamp(metal,d*12.16,3.4,-4.93,1.16,.31,4.97);
  stamp(metal,d*12.13,-3.39,-4.93,1.22,.29,4.97);
  for(let k=0;k<37;k++)stamp(0xc69d56,(k-18)*.6,d*.975,-4.97,.27,.37,3.64);
 }
 // The two stamped windows receive the paired spring catches. Leave
 // the space below the cover open for the blade and folded leaf.
 stamp(body,0,-2.91,-4.96,23.1,.78,4.89);
 stamp(metal,0,3.4,vertical?-6.78:-8.12,23.15,.34,vertical?2.8:5.48);
 stamp(metal,0,3.4,-3.05,23.15,.34,1.1);
 stamp(metal,0,3.4,-4.49,2.92,.34,1.78);
 for(const d of xe){
  stamp(metal,d*7.55,3.4,-4.49,8.05,.34,1.78);
  for(const z0 of [-6.36,-4.06])stamp(metal,d*7.83,3.62,z0,6.18,.19,.53,.08);
 }
}
// MNL-2560 fig. 1-1, MNL-2614 p.15 and CBL-PWEX-0962Y-30, IT Creations 153980.
// +Y is the latch face, +Z is the cable exit. The bottom row has two paired
// shrouds, each with only its OUTSIDE corners trimmed. Both halves share the die.
let gpuFeedDie;
function gpuFeedShapes(){
 if(gpuFeedDie)return gpuFeedDie;
 function loop(path,points){
  points.forEach(([x,y],j)=>j?path.lineTo(x,y):path.moveTo(x,y));path.closePath();return path;
 }
 const rect=(x,y,a,b)=>[[x-a,y-b],[x+a,y-b],[x+a,y+b],[x-a,y+b]];
 function keys(s){
  const paths=[];
  for(const d of xe){
   const step=d>0?1:2;
   for(let j=0;j<4;j+=step){
    const a=(j-1.5)*3-s,b=a+2*s+3*(step-1),v=d*(1.5+s),w=d*(1.5-s);
    paths.push([[a,w],[b,w],[b,v-d*.57],[b-.57,v],[a+.57,v],[a,v-d*.57]]);
   }
  }
  return paths;
 }
 const bore=[],exit=[],pins=[];
 for(const d of xe)for(let j=0;j<4;j++){
  const x=3*(j-1.5),y=d*1.5;
  bore.push(rect(x,y,.86,.86));exit.push(rect(x,y,1.16,1.16));pins.push([x,y,d,j]);
 }
 function section(outline,holes,length){
  const p=loop(new Zs(),outline);
  p.holes=holes.map(h=>loop(new Gs(),h));return new vs(p,{depth:length,bevelEnabled:false});
 }
 const socket=section(rect(0,0,6.66,3.79),keys(1.38),5.24);
 const spigots=keys(1.245).map((key,i)=>section(key,i<2?bore.slice(2*i,2*i+2):[bore[i+2]],4.79));
 const housing=section(rect(0,0,6.32,3.14),exit,4.07);
 const lip=section(rect(0,0,6.67,3.43),exit,.59);
 return gpuFeedDie={pins,socket,spigots,housing,lip};
}
function gpuFeedSocket(parent,x,z,i){
 const g=harnessFrame(Xe(parent,x,mainY+9,z));
 tagTerminal(g);
 if(i%2)g.rotation.z=Math.PI;
 const {socket,pins}=gpuFeedShapes(),resin=0x21252a,rim=0x363a3f,metal=kt(0xc9bea1,.69,.32);
 C(g,resin,0,0,-7.13,16.03,7.58,3.74,.13);
 sl(g,socket,0x2b3036,0,0,-5.26);
 for(const d of xe){
  C(g,resin,d*7.36,0,-3.02,1.4,7.58,4.48);
  C(g,rim,d*7.41,0,-.4,1.5,7.62,.76);
  C(g,0x14171c,d*7.42,0,-.01,.79,2.95,.04);
 }
 for(const [u,v] of pins)C(g,metal,u,v,-3.24,.62,.62,4.12,.05);
 // Catch face at -2.06, ramp toward the opening. The metal posts stop recessed.
 C(g,rim,0,4.09,-1.67,2.95,.68,.78);
 C(g,rim,0,3.93,-.79,2.95,.46,1.21).rotation.x=.41;
}
// Board-mounted PSU receptacles. The photographed PWS-2K08A-1R tongue has
// seven narrow fingers and two wide lands. Three spring bays share each land.
// Contact deflection and the hidden end of the shroud are illustrative.
const supplySignals=Array.from({length:7},(_,j)=>-28.27+2.43*j);
const supplyLands=[-.57,19.51];
function supplyDock(g,x,index){
 const socket=Xe(g,x,14.5,0),plastic=kt(0x24272b,.09,.51),rim=kt(0x373a3e,.13,.43);
 const blade=kt(0xd4b573,.64,.33),steel=kt(0xbeb8a0,.55,.35);
 // Flared throat in front of the board edge, centred on the removable PCB.
 C(socket,plastic,0,5.56,-164.41,65.96,7.84,16.78,.24);
 C(socket,plastic,0,-4.12,-164.99,65.96,4.96,15.62,.18);
 C(socket,In,0,0,-161.98,61.12,3.28,9.52);
 for(const s of xe){
  C(socket,plastic,s*31.76,0,-164.99,2.44,3.28,15.62,.12);
  C(socket,rim,s*32.04,1.27,-172.66,1.74,5.8,.79,.1);
  C(socket,rim,0,s*2.08,-172.84,63.28,.68,.51,.08);
 }
 const beams=(u,w)=>{
  for(const d of xe){
   C(socket,blade,u,d*1.162,-169.74,w,.22,2.24,.055);
   C(socket,steel,u,d*1.437,-171.69,w,.22,1.93,.055).rotation.x=d*.281;
   C(socket,blade,u,d*1.513,-167.87,w,.22,1.84,.055).rotation.x=-d*.39;
  }
 };
 for(const u of supplySignals){
  beams(u,.91);
  C(socket,steel,u,1.06,-155.75,1.16,.86,1.88,.11);
  C(socket,an,u,.73,-154.89,1.46,.45,.81,.12);
 }
 for(const center of supplyLands)for(let j=-1;j<=1;j++){
  const u=center+6.37*j;
  C(socket,Pe,u-3.12,9.64,-163.86,1.32,.52,13.11,.11);
  C(socket,Ae,u,9.56,-158.44,5.8,.21,4.4,.08);
  C(socket,steel,u,9.75,-158.43,5.28,.25,3.96,.09);
  C(socket,an,u,8.53,-155.64,5.27,2.56,1.89,.15);
  C(socket,steel,u,4.29,-155.64,5.27,6.72,.45,.14);
  C(socket,an,u,1.01,-155.21,5.83,.85,1.37,.13);
  for(const side of xe)beams(u+side*1.23,1.65);
 }
 Nn(socket,'PSU'+(index+1),'#d9e7d7',-20.41,9.53,-160.56,11,3.03,'top');
}
// CBL-PWEX-1080-10. Mini-Fit Jr. 5557 / 5566 / 5569 family geometry.
// +Z is the cable exit, +Y is the latch, z=0 is the mating shoulder.
const standbyEnds=[[-57.7,27.8,-120.6],[0,54.8,-154.4]];
function standbyFrame(parent,side){
 const g=Xe(parent,...standbyEnds[side]);
 tagTerminal(g);
 if(!side){g.rotation.x=-Math.PI/2;g.rotation.z=Math.PI}
 return g;
}
function standbyKey(x,y,s){
 const path=x*y>0?[[-s,-s+.82],[-s+.82,-s],[s-.82,-s],[s,-s+.82],[s,s],[-s,s]]:[[-s,-s],[s,-s],[s,s],[-s,s]];
 return path.map(([a,b])=>[x+a,y+b]);
}
function standbySocket(parent,side){
 const g=standbyFrame(parent,side),resin=0xe4dcc6,metal=kt(0xbdbcb4,.72,.33);
 const depth=side?14.3:12.8,front=new Zs();
 front.moveTo(-4.95,-4.8);front.lineTo(4.95,-4.8);front.lineTo(4.95,4.8);front.lineTo(-4.95,4.8);front.closePath();
 C(g,resin,0,0,-(depth+9.95)/2,9.9,9.6,depth-9.95);
 for(const x of [-2.1,2.1])for(const y of [-2.1,2.1]){
  const path=new Gs();
  standbyKey(x,y,1.87).forEach(([a,b],i)=>path[i?'lineTo':'moveTo'](a,b));
  path.closePath();front.holes.push(path);
  C(g,metal,x,y,-5.95,1.04,1.04,8,.085);
  if(side){
   // The two staggered solder rows are visible on the underside of the AOM.
   const z=y>0?-22.2:-16.7;
   C(g,metal,x,y,(z-depth)/2,1.04,1.04,-z-depth);
   C(g,metal,x,(y-4.8)/2,z,1.04,y+4.8,1.04);
   yt(g,metal,x,-4.71,z,1.05,.18);
   yt(g,metal,x,-6.95,z,1.05,.3);C(g,metal,x,-7.24,z,1.04,.28,1.04);
  }else{
   yt(g,metal,x,y,-15.46,1.03,.32,'z');C(g,metal,x,y,-15.82,1.04,1.04,.4);
  }
 }
 sl(g,new vs(front,{depth:9.95,bevelEnabled:false}),0xeee7d4,0,0,-9.95);
 // Ramp up to a square stop inside the window of the spring latch.
 const catchFace=[[0,-3.55],[1.02,-3.55],[1.02,-2.76],[0,-.35]];
 netSheet(g,resin,0,4.8,0,catchFace.map(([v,w])=>[w,v]),[],[],3.04,'x');
}
// MNL-2614 p.15, MNL-2560 figs. 1-1 and 2-1, AS-4125GS-TNRT WEEE pp.18–19.
// The empty M-key socket and the two bores share a datum. The trainer's
// fixed P2-F1 and JF1 locations constrain the lateral width of the fastener.
const m2Axis=-200.85,m2Z=-82;
function m2H2(g){
 const x=m2Axis,z=m2Z,y=mainY,clip=0xe5e4d4,body=0x292a2e,edge=0x414449;
 C(g,body,x,y+1.14,z,19.94,2.28,6,.1);
 C(g,body,x,y+4.28,z-.45,19.94,1.44,5.1,.12);
 C(g,Ae,x,y+2.92,z-2.4,19.12,1.28,1.2);
 for(const d of xe){
  C(g,body,x+d*9.765,y+2.92,z,.41,1.28,6);
  C(g,an,x+d*9.77,y+.24,z-3.46,.34,.48,1.12,.06);
 }
 // Position 1 is on the long bank. 59–66 are the key, leaving 34 + 33 springs.
 C(g,edge,x+6.125,y+2.92,z+.6,1.59,1.28,4.8,.04);
 for(const d of xe){
  const profile=[[-1.8,.56],[-.9,.51],[1.18,.41],[2.14,.46],[2.72,.55]];
  const section=[...profile,...profile.slice().reverse().map(([u,v])=>[u,v+.09])];
  const pin=netSheet(g,0xcfa55c,0,y+2.92,z,section.map(([u,v])=>[u,d*v]),[],[],.24,'x');
  for(let p=d>0?2:1;p<=75;p+=2){
   if(p>=59&&p<=66)continue;
   const a=x+(p-38)*.25,leaf=p<=2?pin:pin.clone();
   leaf.position.x=a+.12;if(leaf!==pin)g.add(leaf);
   C(g,an,a,y+.105,z+d*3.39,.24,.21,.88);
  }
 }
 Nn(g,'M.2-H2','#eafada',x-4.1,y+.15,z+6.25,9.72,2.34,'top');
 // The snap post is installed at MH18. Its tethered pin rests next to
 // the vacant MH17 bore, as in the WEEE photo. Split barbs retain the post.
 const at=z+80;
 for(const d of xe){
  C(g,clip,x+d*.51,y-1.46,at,.7,2.92,1.13);
  C(g,clip,x+d*.71,y-2.79,at,1,.54,1.13,.1);
 }
 yt(g,clip,x,y+1.19,at,1.49,2.38,'y',8);
 yt(g,clip,x,y+2.93,at,1.01,1.1);
 C(g,clip,x,y+3.77,at-.59,2.8,.62,3.14,.19);
 for(let j=-1;j<=1;j++)C(g,clip,x,y+4.13,at-.62+j*.63,2.54,.1,.24);
 yt(g,clip,x,y+.99,at+24.25,1.49,1.98,'y',10);
 yt(g,clip,x,y+2.52,at+24.25,.86,1.08);
 C(g,clip,x,y+1.53,at+12.12,.88,.65,21.7,.13);
 C(g,clip,x-1.53,y+1.51,at+25.57,2.96,.61,.89,.12).rotation.y=.74;
}
// WEEE pp.15–16, 19. Both plated holes, the straight post and the
// swaged upper eyelet have one common axis in the assembled machine.
const boardPosts=[-207,-190,190,207],postZ=-148.74;
function fitBoardPosts(g){
 const pins=cutGroup(g,'boardPosts');
 // Machine the pilot, flange, stem and rounded tip as one continuous solid.
 const profile=[[0,12.5],[1.72,12.5],[1.72,15],[3.44,15],[3.6,15.16],
   [3.6,15.88],[3.37,16.1],[2.86,16.1],[2.86,16.92],[2.58,17.2],
   [2.58,44.56],[2.49,44.91],[2.49,51.65],[2.38,51.97],
   [2.06,52.22],[1.61,52.35],[0,52.38]];
 const pin=new $r(profile.map(v=>new it(...v)),32),stride=(profile.length-1)*6;
 pin.setIndex(Array.from(pin.index.array).filter((_,j)=>j%stride>=3&&j%stride<stride-3));
 for(const x of boardPosts)sl(pins,pin,Ln,x,0,postZ);
}
function cpuBoard(g,pan){
 const outline=[[-215.9,106],[-215.9,-155],[-213.9,-157],[-60,-157],[-60,-249],[-58,-251],[50,-251],[52,-249],[52,-191],[59,-191],[61,-189],[61,-157],[213.9,-157],[215.9,-155],[215.9,106],[213.9,108],[-213.9,108]];
 const shape=new Zs();
 outline.forEach(([x,z],i)=>shape[i?'lineTo':'moveTo'](x,-z));shape.closePath();
 // Ten chassis screws (MNL-2560 fig. 2-1), four plated bores
 // under the PSU sockets and two smaller retention holes beside P2-F1.
 const mounts=mainHoles;
 const eyelets=boardPosts.map(x=>[x,postZ,2.03]);
 const retention=[80,110].map(length=>[m2Axis,m2Z+length,1.13]);
 const bosses=xe.flatMap(d=>[[d*33.2,-50.75],[d*33.2,49.5],[d*41.1,0]]);
 const clamps=xe.flatMap(d=>bosses.map(([u,v])=>[104*d+u,v-4,1.71]));
 for(const [x,z,r=1.85] of [...mounts,...eyelets,...retention,...clamps]){
  const hole=new Gs();hole.absarc(x,-z,r,0,2*Math.PI,true);shape.holes.push(hole);
 }
 const board=new vs(shape,{depth:2.5,bevelEnabled:false,curveSegments:8});
 const {position,uv,normal}=board.attributes;
 // Keep the original 4 px/mm component side. Allocate the remaining 152
 // rows to the underside in the same atlas, with a solid colour on cuts.
 for(let i=0;i<position.count;i++){
  const nz=normal.getZ(i),v=251-position.getY(i);
  if(Math.abs(nz)<.5)uv.setXY(i,.005,.993);
  else uv.setXY(i,(position.getX(i)+215.9)/431.8,1-(nz>0?v:360+v*152/359)/512);
 }
 const mask=Ks(431.8,512,4,c=>{
  c.fillStyle='#096142';c.fillRect(0,0,431.8,512);c.translate(215.9,251);
  c.lineWidth=.26;
  for(let k=-202;k<=200;k+=17){
   for(let i=0;i<11;i++){
    let x=k+i*.68,z=-144+(k+206)%23-i*.25;
    c.strokeStyle=i%3?'#45a87869':'#064e36';c.beginPath();c.moveTo(x,-248);
    for(let j=0;j<6;j++){
     c.lineTo(x,z);x+=j%2?-9:9;z+=9;c.lineTo(x,z);z+=29;
    }
    c.lineTo(x,106);c.stroke();
   }
  }
  // Soldered terminations, vias and silkscreen footprints.
  let seed=13;
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<440;i++){
   const z=rng()*332-245,x=(rng()-.5)*(z<-157?96:401);
   if(z>-61&&z<59&&Math.abs(x)>7&&Math.abs(x)<199||x< -186&&z> -93)continue;
   c.save();c.translate(x,z);if(i%3===0)c.rotate(Math.PI/2);
   const n=2+Math.floor(rng()*5);
   for(let j=0;j<n;j++){
    const u=j*1.55;
    c.fillStyle='#c0c7af';c.fillRect(u,0,.92,2.45);
    c.fillStyle=i%5?'#806e51':'#20322c';c.fillRect(u,.51,.92,1.4);
    c.fillStyle='#b3ac72';c.fillRect(u,3.4,.66,.66);c.fillStyle='#0a3928';c.fillRect(u+.1,3.5,.4,.4);
   }
   c.strokeStyle='#e0f0d197';c.strokeRect(-.5,-.5,n*1.55,3.5);c.restore();
  }
  c.strokeStyle='#cde6cd';c.lineWidth=.35;
  for(const [i,[x,z]] of gpuFeeds.entries()){
   const d=i%2?-1:1;
   c.save();c.translate(x,z);c.scale(d,d);
   c.strokeStyle='#d5ebd0';c.lineWidth=.24;
   c.beginPath();c.moveTo(-8.36,4);c.lineTo(-8.36,-4);c.lineTo(-2.38,-4);
   c.lineTo(-2.38,-5.46);c.lineTo(-1.19,-5.46);c.lineTo(-1.19,-6.02);
   c.lineTo(1.19,-6.02);c.lineTo(1.19,-5.46);c.lineTo(2.38,-5.46);
   c.lineTo(2.38,-4);c.lineTo(8.36,-4);c.lineTo(8.36,4);c.closePath();c.stroke();
   c.lineWidth=.47;c.beginPath();c.moveTo(4.57,4.43);c.lineTo(8.83,4.43);c.lineTo(8.83,1.04);c.stroke();
   c.restore();
  }
  for(const [x,z] of mounts){
   c.beginPath();c.arc(x,z,4.7,0,Math.PI*2);c.stroke();
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4;c.fillStyle='#c3cfad';c.fillRect(x+4.5*Math.cos(a)-.36,z+4.5*Math.sin(a)-.36,.72,.72);
   }
  }
  for(const d of xe){
   c.strokeRect(d*104-46,-63,92,118);
   for(const x of [12,158])for(let j=0;j<6;j++)c.strokeRect(d*(x+j*7.6)-3.35,-73.7,6.7,139.4);
  }
  // Fine board markings share the mask atlas to avoid separate draw calls.
  c.fillStyle='#daedcf';c.font='bold 3.5px monospace';c.textAlign='center';
  c.fillText('H13DSG-O-CPU',122,-140,36);c.font='2px monospace';c.fillText('REV:1.01',122,-137.5);
  for(const [x,z,w] of [[-165,-140,23],[-118,-140,24],[-206,-51,21]]){
   c.save();c.translate(x,z);if(x===-206)c.rotate(-Math.PI/2);
   c.fillStyle='#eeeedd';c.fillRect(-w/2,-2.5,w,5);c.fillStyle='#43534d';
   for(let k=-w/2+1;k<w/2-1;k+=.55)if(rng()>.26)c.fillRect(k,-1.9,.32,3.7);
   c.restore();
  }
  const dot=(x,z,r,col)=>{
   c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fillStyle=col;c.fill();
  };
  function rims(){
   for(const [x,z] of eyelets){
    dot(x,z,4.92,'#e0e4c8');dot(x,z,4.7,'#ce8151');dot(x,z,2.3,'#f2bf77');
    for(let n=0;n<8;n++){
     const a=n*Math.PI/4;
     dot(x+4.04*Math.cos(a),z+4.04*Math.sin(a),.36,'#83452b');
    }
   }
   for(const [x,z] of retention){
    c.fillStyle='#d89e61';c.fillRect(x-1.62,z-1.62,3.24,3.24);dot(x,z,1.28,'#f3c67c');
   }
  }
  rims();
  c.font='bold 1.7px monospace';c.fillStyle='#daedcf';
  // Main-board silkscreen, WEEE p.18. The paired holes are labelled on
  // opposite edges of the two banks. Clear the solder tabs and screw rims.
  for(const [x,z] of eyelets){
   c.font='bold 1.55px monospace';
   c.fillText(Math.abs(x)>200?'GND':'12V',x+(x>0?-5.15:1.25),z+(x>0?-4.46:5.94),3.84);
  }
  c.font='bold 1.7px monospace';
  for(const [s,x,z] of [['MH18',-205,-2],['MH17',-202,31.9],['LED4',-201,-89],['LED1',-201.8,37.38],['LED6',-202,47.7],['JL1',-202,75.7]])c.fillText(s,x,z);
  // Separate solder side. Via fan-outs are illustrative, with pads and
  // pin patterns registered to the headers and slots on the component side.
  c.setTransform(4,0,0,4*152/359,863.6,4*(360+251*152/359));
  c.fillStyle='#075338';c.fillRect(-215.9,-251,431.8,359);
  for(const d of xe){
   for(const k of [12,158])for(let j=0;j<6;j++){
    const x=d*(k+7.6*j);
    for(const a of xe){
     c.strokeStyle='#27785a';c.lineWidth=.29;
     for(let n=0;n<21;n++){
      const z=-66+n*6.12,u=x+2.94*a;
      c.beginPath();c.moveTo(u,z);c.lineTo(u-a*1.36,z+1.36);c.lineTo(u-a*1.36,z+4.31);c.stroke();
      for(let m=0;m<3;m++)dot(u,z+1.69*m,.36,'#91b583');
     }
    }
   }
   for(let j=0;j<42;j++){
    const x=d*(61.5+j*2.01);
    for(const a of xe){
     const z=a*61.7-4;
     c.lineWidth=.35;c.strokeStyle='#318465';c.beginPath();c.moveTo(x,z);
     c.lineTo(x,z+a*7);c.lineTo(x+6.5*d,z+13.5*a);c.lineTo(x+6.5*d,z+20*a);c.stroke();
     dot(x,z,.49,'#9db592');
    }
   }
  }
  for(let i=0;i<420;i++){
   const z=rng()*334-239,x=(rng()-.5)*(z<-157?95:395);
   if(z>-76&&z<65)continue;
   for(let k=0;k<4;k++){
    c.fillStyle='#9fbea2';c.fillRect(x+k*1.84,z,.94,2.38);
    c.fillStyle=k%3?'#876e4e':'#243031';c.fillRect(x+k*1.84,z+.45,.94,1.39);
   }
  }
  for(const [x,z] of gpuFeeds)for(const d of xe)for(let k=0;k<4;k++){
   dot(x+3*(k-1.5),z+d*1.5,.93,'#acb195');dot(x+3*(k-1.5),z+d*1.5,.46,'#e4dfc8');
  }
  for(const x of psuCentres){
   for(const u of supplySignals)dot(x+u,-155.52,.78,'#c0cbb9');
   for(const u of supplyLands)for(let j=-1;j<=1;j++){
    c.fillStyle='#b0baa4';c.fillRect(x+u+6.37*j-2.55,-156.6,5.1,2.11);
   }
  }
  for(const x of [-104,104])for(let k=-4;k<=4;k++)for(let j=-5;j<=5;j++){
   const a=x+2.92*k,b=-4+2.43*j;
   c.fillStyle='#b5c3a3';c.fillRect(a-1.06,b-.59,2.12,1.18);
   c.fillStyle=(j+k)%4?'#8c6f4a':'#222a29';c.fillRect(a-.53,b-.59,1.06,1.18);
  }
  for(const [x,z] of mounts)dot(x,z,4.16,'#c0b180');
  rims();
 });
 sl(g,board,mask,0,mainY-2.5,0).rotation.x=-Math.PI/2;
 mainFixings(g,pan);
 // Foxconn WNMAP06-02AN0-EH (2.5 mm). The four clamp axes and two
 // centre studs are registered to the SP5 assembly in buildSP5().
 const half=[[0,-44],[20.6,-44],[22.2,-45.6],[22.2,-55.9],[24.1,-57.8],[41.7,-57.8],[43.45,-56.05],[43.45,-9.1],[45.4,-6.5],[45.4,6.5],[43.45,9.1],[43.45,55.2],[41.6,57.05],[24.1,57.05],[22.2,55.15],[22.2,45.6],[20.6,44],[0,44]];
 const plate=[...half,...half.slice(1,-1).reverse().map(([x,z])=>[-x,z])];
 for(const x of [-104,104]){
  netSheet(g,Ce,x,12.41,-4,plate,[[0,0,29,31]],[],.18,'y');
  netSheet(g,an,x,11.07,-4,plate,[[0,0,29,31]],[],2.5,'y');
  for(const [u,v] of bosses){
   yt(g,an,x+u,13.66,v-4,1.48,2.68);
   yt(g,Ce,x+u,9.79,v-4,2.87,.06);
   yt(g,an,x+u,9.74,v-4,2.64,.04);
  }
  const mark=Nn(g,'BACKPLATE   SP5','#62696a',x,9.78,-34,32,3.64,'top');
  mark.rotation.z=Math.PI;mark.rotation.x=Math.PI/2;
 }
 // Exposed solder fillets and clipped tails below the populated headers.
 function solder(x,z){
  yt(g,an,x,12.32,z,.83,.36,'y',8);C(g,Ln,x,11.93,z,.57,.42,.57);
 }
 for(let j=0;j<10;j++)if(j!==8)for(const d of xe)solder(-207+d*1.27,24+(j-4.5)*2.54);
 for(let j=0;j<4;j++){
  for(const x of fanHeaders)solder(x+(j-1.5)*2.54,103.2);
  for(const d of xe)solder(207*d,(d<0?60:74)+(j-1.5)*2.5);
 }
 for(const d of xe)solder(-207,75+d*1.27);
 // Unlit indicator packages, including the M.2 activity LED.
 for(const [x,z] of [[-205.8,-89.6],[-201.6,34.3],[-205.4,47.1]]){
  C(g,an,x,15.21,z,1.7,.42,2.63);
  C(g,0xe3e0c7,x,15.54,z,1.7,.62,1.83,.08);
  C(g,0xa6b898,x,15.89,z,1.18,.14,1.15);
 }
 const capBlue=kt(0x3994c7,.3,.4),enamel=kt(0xa44c21,.64,.34);
 function cap(x,z,r=3.5){
  yt(g,In,x,15.6,z,r+.32,1.2);
  yt(g,an,x,19.8,z,r,8.1);yt(g,Ln,x,23.93,z,r-.14,.23);
  C(g,capBlue,x-r*.53,24.08,z,r*.46,.14,r*1.34);
  C(g,Ce,x+r*.18,24.08,z,r*.64,.1,.29);
 }
 function ic(x,z,w,d){
  C(g,0x203e32,x,15.38,z,w+1.3,.7,d+1.3);
  C(g,In,x,16.37,z,w,1.4,d,.27);
  yt(g,an,x-w*.37,17.12,z-d*.37,.43,.12,'y',8);
  for(const side of xe)for(let j=1;j<d-1;j+=1.2)C(g,an,x+side*(w*.5+.57),15.74,z+j-d*.5,1.16,.26,.49);
 }
 function choke(x,z,w){
  C(g,In,x,17,z,w,4,w,.48);
  for(const d of xe)C(g,Pe,x+d*w*.405,19.9,z,w*.19,2.1,w);
  for(let j=-2;j<=2;j++)yt(g,enamel,x+j*w*.115,19.55,z,w*.28,w*.085,'x',10);
 }
 function mcio(x,z){
  mcioSocket(g,x,mainY+9,z,'cpu');
 }
 for(const [i,x] of psuCentres.entries())supplyDock(g,x,i);
 fitBoardPosts(g);
 for(const d of xe){
  for(const x of [170,160,88,99])cap(d*x,-138.75,2.32);
  for(const z of [-68,60.2]){
   for(let j=-3;j<=3;j++)choke(d*104+j*8.55,z,7.62);
   const v=z+(z<0?-8.35:8.35),mid=z>0&&d<0?-95:104*d,half=z<0?31:26;
   C(g,an,mid,16.4,v,2*half,2.8,7.4,.42);
   for(let j=-half+2;j<=half-2;j+=2.26)C(g,Ln,mid+j,21.2,v,.77,7.1,7.2);
   for(const side of xe)ds(g,mid+side*(half-1.2),18.35,v,1.43);
  }
  for(const x of [20,29,38,47,159,168,177,186])if(d>0?x!==168:x!==186)choke(d*x,-79.7,6.15);
  for(const x of [19,27,35,43])choke(d*x,70.5,6);
  for(const x of [70,138])ic(x*d,60,6.5,6.7);
 }
 // H13DSG-O-CPU S1, between P1-PCIe4 and the DIMM bank, WEEE p.19.
 // Six fixed rocker caps represent the photographed switch bank.
 {
  const x=168,z=-79.7;
  C(g,In,x,16.16,z,8.56,2.32,5.88,.26);
  for(const d of xe)C(g,In,x,17.63,z+d*1.86,8.56,.65,2.14,.09);
  for(let j=0;j<6;j++){
   const u=x+(j-2.5)*1.27;
   C(g,0xe4dfd2,u,17.75,z-.34,.79,.9,.82,.081);
   for(const d of xe){
    C(g,Ce,u,15.17,z+d*3.39,.54,.29,1.08);
    C(g,an,u,15.63,z+d*2.98,.54,.92,.24);
   }
  }
  for(let j=-3;j<=3;j++)C(g,In,x+j*1.27,17.54,z,.29,.7,1.63);
  Nn(g,'S1','#effae5',168,mainY+.11,-74.74,2.61,1.53,'top','#096142');
 }
 for(const z of [-119,-109,-99])cap(192,z,2.75);
 gpuFeeds.forEach(([x,z],i)=>{
  gpuFeedSocket(g,x,z,i);
  // Print the board designation beside the key. Leave the capacitors and board IDs clear.
  const vertical=[0,4,6,12,16].includes(i),u=vertical?-9.94:i%2?5.96:-5.96,v=vertical?0:i%2?5.09:-5.09;
  const mark=Nn(g,'GPU_PWR'+(i+1),'#e2f6da',x+u,mainY+.13,z+v,6.88,1.56,'top','#096142');
  if(vertical)mark.rotation.z=-Math.PI/2;
 });
 for(const [side,bank] of cpuLanes.entries())bank.forEach((x,j)=>{
  mcio(x,-100);
  const pair=1+Math.floor(j/2);
  Nn(g,mcioName(2-side,pair,j%2),'#eaffef',x,mainY+.15,-84,15.35,2.38,'top');
 });
 for(const sign of xe){
  frontLanes[+(sign>0)].forEach((u,k)=>{
   mcio(u,86.6);
   const pair=(sign>0)===(k<2)?6:5;
   Nn(g,mcioName(sign>0?1:2,pair,1-k%2),'#fff',u,15.18,71.5,14.8,2.2,'top');
  });
 }
 for(let i=0;i<3;i++){
  const z=-87-19*i;
  bpSocket(harnessFrame(Xe(g,204,mainY+9,z),true));
  Nn(g,'BP_PWR'+(i+1),'#ecf9e3',i===2?193.2:203.3,mainY+.16,z-9.5,13.4,2.51,'top');
 }
 // The off-centre key fits between two guide ribs on the grey fan plug.
 fanHeaders.forEach((x,i)=>{
  const z=103.2;
  C(g,Gr,x,mainY+1.57,z,11.18,3.14,5.74,.15);
  C(g,Gr,x-1.27,mainY+5.22,z+2.89,6.1,10.44,.85,.13);
  for(let j=0;j<4;j++)C(g,0xd1b775,x+(j-1.5)*2.54,mainY+5.67,z,.61,5.06,.61);
  Nn(g,'FAN'+(i+1),'#fff',x+[-11.7,-11.7,11.7,-11.7,11.7,-11.7,11.7,11.7][i],mainY+.2,z,9,2.4,'top');
 });
 // H13DSG-O-CPU, MNL-2614 fig. 4-1. The two exposed posts beyond the
 // unpopulated 17/18 position are 19 and 20. JF1 is an unshrouded header.
 for(let row=0;row<10;row++){
  const z=24+(row-4.5)*2.54;
  C(g,0x25272a,-207,mainY+1.25,z,5.05,2.5,2.54,.14);
  if(row===8)continue;
  for(const d of xe){
   const x=-207+d*1.27;
   C(g,0xd1b36e,x,mainY+5.27,z,.60,5.54,.60,.052);
   C(g,0xe5ca87,x,mainY+8.12,z,.52,.20,.52,.07);
  }
 }
 Nn(g,'JF1','#f6f9e8',-206.8,15.2,40.6,6.5,2.8,'top');
 Nn(g,'1','#f6f9e8',-208.27,15.2,9.02,2.2,2.6,'top');
 netSheet(g,0xfff2d2,-208.27,15.14,10.62,[[-.66,-.51],[.66,-.51],[0,.53]],[],[],.08,'y');
 // FAN9/FAN10: blades go inside the crimp pockets. The offset guide
 // sits on the +X side between the two raised keys of the PWM plug.
 for(const [x,z] of [[-207,60],[207,74]]){
  C(g,Gr,x,mainY+2.97,z,4.69,5.94,10.84,.13);
  C(g,Gr,x+2.86,mainY+4.12,z+1.18,.64,8.24,6.13,.09);
  for(let j=0;j<4;j++){
   const v=z+(j-1.5)*2.5;
   C(g,Ae,x,mainY+5.951,v,1.55,.034,1.72);
   C(g,0xd2b875,x,mainY+6.69,v,.63,1.56,.65,.052);
  }
 }
 for(const x of [-207,207])Nn(g,x<0?'FAN10':'FAN9','#ffffff',x,15.12,x<0?69:64,7.65,2.24,'top');
 slimSocket(slimFrame(g,[-195,25,-100],false),10);
 Nn(g,'SATA0~1','#edfcee',-195,15.21,-93.92,14,2.51,'top');
 m2H2(g);
 for(let j=0;j<2;j++){
  const x=-33+26*j;
  mcioSocket(g,x,mainY+4.1,-207,'ra');
  Nn(g,'JMCIO-RA'+(1+j),'#fff',x,15.25,-205,20,3,'top');
 }

 aiomSocket(g);

 // Rear extension, control logic and I/O riser socket.
 ic(-6,-164,19.5,19.5);ic(-28,-164,7,16);ic(35,-163,7,15);
 ic(-4,-120,15,14);ic(26,-129,10,11);ic(-45.15,-128,12,11);ic(42,-243,10,9);
 Nn(g,'ASPEED','#a7a996',-6,17.16,-165,15,3.6,'top');
 for(const x of [40,46])header(g,x,15,-142,1,6,In,2);
 header(g,-18,15,-132,2,4,In,2.15);
 standbySocket(g,0);
 Nn(g,'JPW_STBY1','#e2f6da',-57.7,15.13,-128,11.44,1.97,'top','#096142');
 header(g,-52,15,84,2,5,In,2.26);
 for(const z of [-127,-117])header(g,-204,15,z,1,4,Gr,2);
 C(g,In,-207,16.24,75,2.53,2.48,5.08,.12);
 for(const d of xe)C(g,Ns,-207,20.15,75+d*1.27,.63,5.34,.63,.05);
 ptgSocket(g);
 // The small PCIe 2.0 x1 header is a 19 + 19 footprint, not a CEM slot
 // (MNL-2614 p.15). Reuse the 0.6 mm contact insert along the board edge.
 const aux=slimFrame(g,[-51,22.7,-188],false);
 aux.rotation.z=-Math.PI/2;slimSocket(aux,7.7);
 // Occupied white IC carrier between MH1 and the 38-way header.
 const holder=Xe(g,-52,15,-205.6);
 C(holder,Gr,0,.7,0,11.74,1.4,11.9,.22);
 C(holder,In,0,2.04,0,9.42,1.28,6.82,.19);
 C(holder,0x353536,0,2.74,0,8.94,.19,4.56);
 yt(holder,Ce,-3.78,2.87,-1.62,.42,.09,'y',8);
 for(const d of xe){
  C(holder,Gr,d*5.42,2.08,0,.92,1.36,7.08,.12);
  C(holder,Gr,0,1.62,d*4.75,10.19,.44,2.31);
  for(let k=0;k<8;k++){
   const u=1.24*(k-3.5);
   C(holder,an,u,2,d*3.79,.51,.34,1.45);
   C(holder,Ae,u,1.86,d*4.97,.75,.06,.95);
   C(holder,Ns,u,1.91,d*4.97,.39,.12,.70);
  }
 }
}
function expansionBoard(g){
 // AOM-PCIE5-418N-1-P. MNL-2614 fig. 3-4 and both faces on p.16 of the AS-4125GS-TNRT WEEE instructions.
 const w=431.8,edge=postZ+10.47,d=363+edge,y=slotY,base=y-2,left=-w/2;
 const mounts=daughterMounts;
 const studs=boardPosts,upper=[],lower=[];
 for(const slot of [1,2,3,4,9,10,11,12])for(let leg=0;leg<2;leg++)upper.push([...daughterPort(slot,leg),slot,leg?'B':'A']);
 for(const slot of [5,6,7,8,13])for(const leg of ['A','B']){
  const x=slot===13?202.5:-15.5+(slot-6)*20.32;
  lower.push([x,leg==='A'?-254:-288,slot,leg]);
 }
 const shape=new Zs(),corner=2.3;
 for(const [i,[x,z]] of [[left+corner,-363],[-left-corner,-363],[-left,-363+corner],[-left,edge-corner],[-left-corner,edge],[left+corner,edge],[left,edge-corner],[left,-363+corner]].entries())shape[i?'lineTo':'moveTo'](x,-z);
 shape.closePath();
 for(const [x,z,r] of [...mounts.map(([x,z])=>[x,z,2.1]),...studs.map(x=>[x,postZ,3.5]),daughterBore]){
  const hole=new Gs();hole.absarc(x,-z,r,0,Math.PI*2,true);shape.holes.push(hole);
 }
 const geom=new vs(shape,{depth:2,bevelEnabled:false,curveSegments:10});
 const {position,normal,uv}=geom.attributes;
 for(let i=0;i<position.count;i++){
  const nz=normal.getZ(i);
  uv.setXY(i,Math.abs(nz)>.5?(position.getX(i)-left)/w:.002,(position.getY(i)+edge+(nz>.5?d:0))/(2*d));
 }
 const fanX=[-208,-168,-148,158,178],caps=[];
 for(const [j,x] of slotsX.entries()){
  const cx=x+(j===8?10:-10);
  for(const z of [-318,-310.5])caps.push([cx,z]);
 }
 caps.push([40,-306],[47.5,-306],[46,-342]);
 const mask=Ks(w,d*2,4,c=>{
  for(const back of [false,true]){
   c.save();c.translate(-left,363+(back?d:0));c.lineWidth=.24;
   const green=back?'#116c38':'#0a5632',ink='#eff4dd';
   c.fillStyle=green;c.fillRect(left,-363,w,d);
   function label(s,x,z,h=2.7,a=0,align='center',max=99){
    c.save();c.translate(x,z);if(back)c.scale(-1,1);c.rotate(a);
    c.fillStyle=ink;c.font='600 '+h+'px Menlo,Consolas,monospace';c.textAlign=align;c.fillText(s,0,0,max);c.restore();
   }
   function poly(points,fill){
    c.beginPath();for(const [x,z] of points)c.lineTo(x,z);c.closePath();
    c.fillStyle=fill;c.fill();c.strokeStyle='#174e2b';c.stroke();
   }
   function dot(x,z,r,fill){
    c.fillStyle=fill;c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fill();
   }
   // Keep planes and via fields separate. The underside has only the
   // solder posts of the upper sockets, not a second set of SMT pads.
   function field(a,b,u,v){
    c.fillStyle=back?'#7ac4804b':'#9aca8661';
    for(let z=b;z<v;z+=1.65)for(let x=a;x<u;x+=1.65){
     if(Math.hypot(x-daughterBore[0],z-daughterBore[1])>8.31)c.fillRect(x,z,.48,.48);
    }
   }
   field(-211,-359,-148,-332);field(-95,-359,-62,-344);
   field(-18,-359,212,-342);field(58,-342,212,-326);
   field(-18,-342,23,-337);field(-11,-337,-5,-334);
   // Unplated circular clearance, green keepout and the small white
   // registration mark beside the black latch (WEEE PDF p.16).
   const [lx,lz,lr]=daughterBore;
   dot(lx,lz,lr+.72,back?'#105b35':'#07472b');
   dot(lx,lz,lr+.35,back?'#2b7546':'#327b48');
   if(!back)dot(lx+lr+.75,lz,.62,ink);
   field(-212,-216,212,edge-2.8);
   for(const [x,z,,leg] of upper){
    if(leg==='A'){field(x-11,z+7.6,x+11,z+33.5);field(x-10,z-29,x+10,z-14)}
   }
   poly([[-214,-214],[-203,-210],[9,-210],[14,-205],[14,-174],[-27,-174],[-44,-190],[-84,-190],[-95,-180],[-187,-180],[-214,-207]],back?'#377c36':'#326b31');
   if(back){
    poly([[-214,-361],[-103,-361],[-97,-355],[-97,-334],[-108,-334],[-108,-347],[-132,-347],[-140,-339],[-182,-339],[-195,-326],[-214,-326]],'#296b31');
    poly([[-190,-324],[-166,-324],[-163,-327],[-76,-327],[-72,-323],[45,-323],[49,-327],[214,-327],[214,-305],[75,-305],[72,-301],[-38,-301],[-41,-305],[-186,-305]],'#347433');
   }else{
    poly([[-213,-350],[-188,-350],[-188,-362],[-98,-362],[-94,-358],[-94,-332],[-103,-332],[-103,-347],[-134,-347],[-146,-333],[-213,-333]],'#316e31');
    poly([[-203,-318],[209,-318],[209,-312],[155,-312],[152,-308],[-141,-308],[-145,-312],[-203,-312]],'#28703a');
   }
   c.lineWidth=.18;
   for(const [j,x] of slotsX.entries()){
    const dir=j===8?1:-1;
    for(let k=0;k<12;k++){
     const z=-297+k*4.6;
     for(let a=0;a<2;a++){
      c.strokeStyle=a?'#063e2880':'#65a75756';c.beginPath();
      c.moveTo(x+dir*3,z+a*.47);c.lineTo(x+dir*7,z+a*.47);c.lineTo(x+dir*10,z-3+a*.47);
      c.lineTo(x+dir*(j>=4&&j<8?13:16),z-3+a*.47);c.stroke();
     }
    }
    if(back){
     for(const side of xe)for(const z of [-319,-306]){
      c.fillStyle='#d4ddbd';c.fillRect(x+side*3.1-.81,z,1.62,.89);
     }
     continue;
    }
    c.strokeStyle=ink;c.lineWidth=.22;c.strokeRect(x-4.55,-321,9.1,91.1);
    for(const side of xe){
     for(let k=0;k<83;k++){
      if(k===11||k===12)continue;
      c.fillStyle='#d0d9bc';c.fillRect(x+side*4.22-.63,-317+k,1.26,.54);
     }
    }
    label('JPCIE'+(j+1),x,-322.3,1.35);
    const offset=j===0?3.8:j===11?5.7:j===12?-5.2:0;
    label('SLOT'+(j+1)+' PCIe5.0x16',x+offset,-214.65,3.35,Math.PI/2,'left',27.65);
   }
   // The holes and solder fillets of each through-pin pair can be seen
   // on the face opposite its MCIO socket. The contact rows are SMT.
   for(const [x,z] of (back?upper:lower)){
    for(const side of xe)for(const row of xe){
     const u=x+side*(back?11.85:2.8),v=z+row*(back?3:12.15);
     dot(u,v,.64,back?'#cbd7b1':'#c6ab63');dot(u,v,.35,'#193620');
    }
   }
   for(const [x,z,s,leg] of (back?lower:upper)){
    const id='S'+s+'_PCIe'+leg+(!back&&leg==='A'&&[2,3,9,10].includes(s)?'_I2C':'');
    c.strokeStyle=ink;c.lineWidth=.26;
    if(back){
     const half=s===13?6.8:4.45;
     c.strokeRect(x-half,z-13.55,half*2,27.1);
     if(s===13)label(id,x-30.4,z-10,5.1,0,'center',24);
     else{
      label(id,x+10.1,z,5.08,Math.PI/2,'center',22.8);
      label('J'+s+leg,x+5.86,z,1.22,Math.PI/2);
      for(const side of xe){
       const bank=side<0?'A':'B';
       label(bank+'37',x+side*5.25+.42,z-11.12,1.21,Math.PI/2);
       label(bank+'1',x+side*5.25+.42,z+11.62,1.21,Math.PI/2);
      }
     }
    }else{
     c.fillStyle='#083e2b8c';c.fillRect(x-12.8,z-11.16,25.6,5.2);
     c.strokeRect(x-13.7,z-6.55,27.4,13.3);
     label('J'+s+leg,x-3.1,z-7.43,1.32);
     label('B1',x-13.4,z-5.55,1.07);label('A1',x-13.4,z-.7,1.07);
     // Both rows read left to right. The legends sit slightly to the
     // right of the socket axis, as in the component-side photograph.
     label(id,x+(leg==='B'?2.8:1.7),z-10.45,3.32,0,'center',id.endsWith('I2C')?24.4:s>=10?16.8:14.9);
    }
   }
   for(const [x,z,angle] of mounts){
    dot(x,z,4.56,'#073c26');
    c.strokeStyle=ink;c.lineWidth=.22;
    if(!back){c.beginPath();c.arc(x,z,4.55,0,Math.PI*2);c.stroke()}
    for(let j=0;j<8;j++){
     const a=j*Math.PI/4;
     dot(x+3.35*Math.cos(a),z+3.35*Math.sin(a),back?.44:.71,'#e2dda6');
    }
    if(!back&&angle!==undefined){
     // White screwdriver outlines identify the four open fixing points.
     c.save();c.translate(x,z);if(z>-330)c.translate(x>0?-4.1:0,x>0?4.25:1.95);
     c.rotate(angle*Math.PI/180);c.translate(6.9,angle===-45?6.9:-6.9);
     c.lineWidth=.31;c.lineJoin='round';c.beginPath();
     c.moveTo(-6.8,0);c.lineTo(-5.9,-.62);c.lineTo(-1.45,-.62);c.lineTo(-1.45,-1.98);
     c.lineTo(-.75,-1.98);c.bezierCurveTo(.51,-.47,1.26,-2.16,4.08,-2.16);
     c.bezierCurveTo(7.58,-2.16,7.58,2.16,4.08,2.16);c.bezierCurveTo(1.26,2.16,.51,.47,-.75,1.98);
     c.lineTo(-1.45,1.98);c.lineTo(-1.45,.62);c.lineTo(-5.9,.62);
     c.closePath();c.stroke();c.beginPath();c.moveTo(-1.45,-1.78);c.lineTo(-1.45,1.78);c.stroke();c.restore();
    }
   }
   for(const [x,z] of [[-206,-356],[-59.19,-352.29],[-36,-330],[210.04,-356.99],[-181.12,-160.75],[185.04,-160.49]]){
    dot(x,z,1.06,'#d9b462');dot(x,z,.44,'#ffda7e');
   }
   // Populate the two faces independently, using the original atlas.
   function bank(x,z,count,rows){
    for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
     const u=x+1.34*i,v=z+3.35*j;
     c.fillStyle='#c9d9bf';c.fillRect(u,v,.86,2.19);
     c.fillStyle=(i+j)%3?'#423b2c':'#15261a';c.fillRect(u,v+.46,.86,1.26);
    }
   }
   if(back){
    for(const [x,z,n,r] of [[-122,-343,3,1],[-109,-343,2,1],[-54,-347,2,3],[-49,-344,3,2],[-44,-343,3,2],[-39,-347,2,3],[39,-343,2,2],[52,-343,2,2]])bank(x,z,n,r);
    c.fillStyle='#d8dcc7';c.fillRect(-117.8,-343.6,7.9,4.22);
    c.fillStyle='#182123';c.fillRect(-116.7,-343.48,5.71,4);
    label('C1',-114,-338,1.2);
    for(let k=0;k<8;k++)dot(-82,-343.49+2.14*k,.63,'#d8dac4');
    for(const x of fanX)for(let k=0;k<4;k++)dot(x+(k-1.5)*2.53,-335.6,.62,'#ced4b3');
    for(const [i,x] of studs.entries())label('PB'+[2,1,3,4][i],x,-164.1,1.26);
    label('CF   2242',147,-188.4,1.91);label('94V-0 E171522',147,-185.7,1.94);
   }else{
    for(const b of [[-209,-320,5,1],[-201,-320,2,1],[-179,-329,3,1],[-158,-328,4,1],[-147,-327,2,1],[-119,-346,3,1],[-111,-343,4,3],[-89,-339,3,1],[-74,-337,2,1],[-38,-343,4,2],[26,-340,2,5],[33,-337,3,1],[45,-337,4,1],[54,-336,3,3],[167,-331,3,1]])bank(...b);
    c.fillStyle=ink;c.font='bold 6.6px Georgia,serif';c.fillText('SUPER',-183,-356.8,17.9);
    dot(-163.2,-358.86,1.91,ink);label('®',-160.95,-360.14,1.72);
    c.strokeStyle='#65876793';c.lineWidth=.14;c.beginPath();
    c.ellipse(-163.2,-358.86,1,1.88,0,0,2*Math.PI);c.moveTo(-165.02,-358.86);c.lineTo(-161.38,-358.86);c.stroke();
    label('AOM-PCIE5-418N-1',-183,-351.75,4.94,0,'left',44.5);
    label('REV:1.01',-183,-349.42,2.14,0,'left');label('DESIGNED IN USA',-183,-346.88,2.39,0,'left');
    c.save();c.lineWidth=1.05;c.lineCap='round';c.strokeStyle=ink;
    for(const [x,r,end] of [[-123.4,3.35,.75],[-123.4,1.68,.75],[-110.4,3.35,1.57],[-103.7,3.35,1.57]]){
     c.beginPath();c.arc(x,-356.7,r,end,2*Math.PI-end);c.stroke();
    }
    c.beginPath();c.moveTo(-125.9,-360.1);c.lineTo(-130.8,-360.1);c.lineTo(-130.8,-353.3);
    c.moveTo(-130.8,-357);c.lineTo(-126.7,-357);c.moveTo(-107,-356.7);c.lineTo(-103.7,-356.7);c.stroke();c.restore();
    for(const [x,z] of [[-214,-357],[214,-204]]){
     c.strokeStyle=ink;c.lineWidth=.2;c.strokeRect(x-1,z-.1,2,6.3);
     for(let k=0;k<3;k++)dot(x,z+1+k*2,.42,'#e8db9e');
    }
    for(const [i,x] of fanX.entries())label('FAN '+'ABCDE'[i],x+(i===3?-9.3:7.1),-338.8,3.08,Math.PI/2);
    for(const [x,z] of caps){
     c.strokeStyle=ink;c.beginPath();c.arc(x,z,3.55,0,Math.PI*2);c.stroke();
    }
    for(const sign of xe){label('GND',sign*207,postZ-10.6,3.1);label('12V',sign*190,postZ-10.6,3.1)}
    label('STBY PWR',-8,-169,2.2,Math.PI/2);
    c.fillStyle='#efefdf';c.fillRect(115,-175,26,6.5);c.fillRect(115,-168.23,26,3.04);c.fillRect(109,-162,40,5.7);
    c.fillStyle='#536153';c.font='1.66px Menlo,monospace';c.fillText('AOM-PCIE5-418N-1-P',116,-170.64);
    c.fillText('WARRANTY VOID IF REMOVED',116,-169.02);
    for(let k=0;k<48;k++)if(k%7!==1)for(const dz of [-174.42,-167.8])c.fillRect(116+k*.49,dz,.13+(k%3)*.09,1.93);
    c.fillStyle='#777e76';c.font='3.7px Menlo,monospace';c.fillText('MAR  17',110,-157.55);
    c.strokeStyle='#8296a577';c.beginPath();c.ellipse(143,-158.4,2.6,1.65,-.31,0,Math.PI*2);c.stroke();
   }
   c.restore();
  }
 });
 sl(g,geom,mask,0,base,0).rotation.x=-Math.PI/2;
 for(const x of slotsX)Oo(g,x);
 // WEEE §8 steps 2 and 4. The four marked screws are removed before
 // lifting the assembly. The six bracket screws remain on the lifted board.
 // Use a low-profile cross recess to clear the S12 B plug at x=185.
 const fixing=cutGroup(g,'daughterScrews'),head=new Zs(),drive=new Gs();
 head.absarc(0,0,2.87,0,Math.PI*2,false);
 for(const [j,[a,b]] of [[-2,-.44],[-.44,-.44],[-.44,-2],[.44,-2],[.44,-.44],[2,-.44],
   [2,.44],[.44,.44],[.44,2],[-.44,2],[-.44,.44],[-2,.44]].entries())drive[j?'lineTo':'moveTo'](a,b);
 drive.closePath();head.holes.push(drive);
 const crown=new vs(head,{depth:.51,curveSegments:10,bevelEnabled:false});
 let fastener=0;
 for(const [x,z,angle] of mounts)if(angle===undefined){
  daughterSeat(g,x,z);
  yt(g,Ce,x,y+.23,z,3.51,.44,'y',18);ds(g,x,y+1.18,z,2.73);
  yt(g,Ce,x,y-2.29,z,1.44,4.6,'y',14);
 }else{
  const bolt=daughterBolt(fixing,++fastener,x,y,z);
  yt(bolt,Ce,0,-2.3,0,1.44,4.6);
  yt(bolt,an,0,.21,0,3.47,.42,'y',24);
  yt(bolt,Pe,0,.48,0,2.84,.12,'y',20);
  sl(bolt,crown,Ln,0,.54,0).rotation.x=-Math.PI/2;
 }
 // One turned cross-section for all four hollow 12 V / GND eyelets.
 // The larger swaged flange faces the underside of the board.
 function eyelet(section){
  const pos=[],indices=[],n=24;
  for(let k=1;k<section.length;k++){
   const i=pos.length/3;
   for(let j=0;j<=n;j++){
    const a=j*2*Math.PI/n,u=i+2*j;
    for(const [r,h] of [section[k-1],section[k]])pos.push(r*Math.cos(a),h,r*Math.sin(a));
    if(j<n)indices.push(u,u+1,u+2,u+1,u+3,u+2);
   }
  }
  const mesh=new Ye();mesh.setAttribute('position',new Fe(new Float32Array(pos),3));
  mesh.setIndex(indices);mesh.computeVertexNormals();return mesh;
 }
 const collar=eyelet([[2.78,-3.99],[3.22,-4.34],[4.85,-4.34],[5.15,-4.12],[6.81,-4.12],[7.11,-3.82],[7.11,-2.23],[6.88,-2],[3.44,-2],[3.44,0],[5.77,0],[5.77,1.32],[5.5,1.55],[5.05,1.55],[5.05,2.07],[4.77,2.35],[3.28,2.35],[2.78,1.88]]);
 const barrel=eyelet([[2.78,1.88],[2.78,1.23],[2.52,.58],[2.52,-2.64],[2.78,-3.46],[2.78,-3.99]]);
 for(const x of studs){
  sl(g,collar,Ln,x,y,postZ);sl(g,barrel,0x705039,x,y,postZ);
 }

 for(const [x,z] of upper)mcioSocket(g,x,y+4.1,z+9,'ra');
 for(const [x,z,s] of lower){
  if(s===13)mcioSocket(g,x-9,base-3.4,z,'side');
  else mcioSocket(g,x,base-9,z,'below');
 }
 // One small atlas covers the capacitor lids and the package markings.
 // Keep unreadable lot codes on the blue lids as short ink strokes.
 const stamps=Ks(40,16,12,c=>{
  c.fillStyle='#e5e7de';c.fillRect(0,0,8,8);
  c.fillStyle='#2787b7';c.beginPath();c.arc(4,4,2.84,.46,Math.PI-.46);c.fill();
  for(let j=0;j<2;j++)for(let k=0;k<8;k++){
   const x=2.46+k*.4,z=2.3+j*1.37;
   c.fillRect(x,z,.19,.64+(k+j)%3*.17);
   if(k%3)c.fillRect(x,z+.54,.39,.14);
  }
  function stamp(u,v,n,fill,ink,lines,h){
   c.fillStyle=fill;c.fillRect(u-n/2,v-n/2,n,n);
   c.fillStyle=ink;c.font='600 '+h+'px Menlo,monospace';c.textAlign='center';
   lines.forEach((s,j)=>c.fillText(s,u,v+(j-(lines.length-1)/2)*h+h*.33,n*.82));
  }
  stamp(15.5,7.5,14,'#847970','#322e2c',['1R3','246','3HC'],3.12);
  stamp(31.5,8,15.5,'#1d2024','#b7b5a9',['LATTICE'],1.86);
  stamp(4,12,7.7,'#857b72','#312d2c',['2R2','023','033'],1.78);
 });
 function stampedFace(u,v,size,sides=4){
  const pos=[0,0,0],uv=[u/40,1-v/16],idx=[];
  const radius=sides===4?size/Math.SQRT2:size/2;
  for(let j=0;j<sides;j++){
   const a=(j+(sides===4?.5:0))*Math.PI*2/sides,x=Math.cos(a)*radius,z=Math.sin(a)*radius;
   pos.push(x,0,z);uv.push((u+x)/40,1-(v+z)/16);idx.push(0,1+(j+1)%sides,1+j);
  }
  const mesh=new Ye();mesh.setAttribute('position',new Fe(new Float32Array(pos),3));mesh.setAttribute('uv',new Fe(new Float32Array(uv),2));
  mesh.setIndex(idx);mesh.computeVertexNormals();return mesh;
 }
 const lid=stampedFace(4,4,6.07,16),choke=stampedFace(15.5,7.5,10.73);
 for(const [x,z] of caps){
  yt(g,In,x,y+.54,z,3.42,1.08);yt(g,an,x,y+3.82,z,3.16,5.7);
  yt(g,Ln,x,y+6.74,z,3.11,.26);sl(g,lid,stamps,x,y+6.89,z);
 }
 for(const x of fanX){
  C(g,Gr,x,y+1.46,-335,10.8,2.9,8.2,.41);
  C(g,Gr,x,y+4.58,-332,11.7,6.1,1.8,.23);
  for(let k=0;k<4;k++)C(g,an,x+(k-1.5)*2.53,y+5.38,-335.6,.69,5.65,.64);
  for(const sign of xe)C(g,Gr,x+sign*4.88,y+4.75,-335,1.05,5.5,7.25,.19);
 }
 for(const [x,z,w,h] of [[-47,-341,14.6,14.6],[36,-331,6.9,7.1],[49,-331,6.9,7.1],[-115,-340,5.2,4.6],[-207,-311,6,5]]){
  C(g,In,x,y+1.23,z,w,2.45,h,.3);yt(g,Ce,x-w*.36,y+2.49,z-h*.36,.45,.13);
  for(const sign of xe)for(let k=1;k<h-1;k+=1.23)C(g,an,x+sign*(w/2+.52),y+.46,z+k-h/2,1.1,.47,.4);
 }
 sl(g,stampedFace(31.5,8,9.18),stamps,-49.14,y+2.49,-341).rotation.y=Math.PI/2;
 for(const x of [38,51.4]){
  C(g,In,x,y+.78,-318,12.7,1.55,12.7,.47);C(g,0x847970,x,y+4.4,-318,12.47,6.35,12.4,.76);
  sl(g,choke,stamps,x,y+7.61,-318).rotation.y=-Math.PI/2;
 }
 header(g,-82,y,-336,1,8,In,2.14);
 // The small central header is a packaged device in a cream carrier.
 C(g,Gr,-66,y+1.31,-338,10.4,2.62,9.32,.24);
 C(g,In,-66,y+2.82,-338,5.1,.45,6.36);
 for(const sign of xe){
  C(g,Gr,-66+sign*3.72,y+3.41,-338,2.07,1.6,8.6,.19);
  for(let j=0;j<5;j++)C(g,an,-66+sign*2.71,y+3.04,-341+1.5*j,1.26,.49,.53);
 }
 C(g,0xe1b02b,-66,y+3.13,-334.51,2.7,.22,4.75);
 C(g,0xbb8c31,-66,y+1.9,-332.28,2.7,2.47,.23);
 C(g,0x847970,-123.5,y+2.07,-341,6.8,4.14,7.46,.37);
 sl(g,stampedFace(4,12,5.93),stamps,-123.5,y+4.16,-341);
 standbySocket(g,1);
 daughterLatch(g,y);
}

// RackLab / model/gpu.js
// PB-11133-001, figures 3–6. Card origin is 134 mm forward of the rear bracket.
const bridgePositions=[-95.55,-39.55,16.45],bridgeKey=['A','B','C'];
// P3651 underside, IT Creations 157932 view 3. Pitch estimated from the 40.64 mm socket span.
// Each row gives first/last board edge, first pad centre and pad count. Both faces share these datums.
const nvPitch=.60,nvBanks=[[-21,-2.74,-20.10,28],[-.86,21,.30,34]],nvHalf=.83;
const pairOf=index=>Math.floor((index-1)/2);
function linkName(index){
 const pair=Math.floor((index-1)/3);
 return 'GPU '+(2*pair+1)+' / '+(2*pair+2)+' · 桥 '+bridgeKey[(index-1)%3];
}
function passiveH100(g,edge,vent){
 // NVIDIA P1010, PB-11133 figures 3–6. Cover and bracket from IT Creations 900-21010-0000-000, photos 1–5.
 const gold=kt(0xd8c29e,.59,.34),graphite=kt(0x36363b,.35,.5),fin=kt(0x494a4e,.35,.5),plate=kt(0xb4b0ab,.63,.37);
 const left=-19.2,split=5.8,right=18.35,bottom=-42.35,top=55.55;
 // Recesses are cut into the shell. Hollow rings share the existing metal finishes.
 const circle=(x,y,r,n=12)=>Array.from({length:n},(_,j)=>{
  const a=j*2*Math.PI/n;return [x+r*Math.cos(a),y+r*Math.sin(a)];
 });
 function ring(mat,x,y,z,profile,axis='z',count=12){
  const vertices=[],indices=[],section=circle(0,0,1,count);
  for(const [r,h] of profile)for(const [j,[u,v]] of section.entries()){
   const radius=Array.isArray(r)?r[j]:r;
   vertices.push(radius*u,radius*v,h);
  }
  for(let k=0;k<profile.length-1;k++)for(let j=0;j<count;j++){
   const a=k*count+j,b=k*count+(j+1)%count;
   indices.push(a,a+count,b,b,a+count,b+count);
  }
  const geo=new Ye();geo.setAttribute('position',new he(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  const m=sl(g,geo,mat,x,y,z);m.rotation.y=axis==='x'?Math.PI/2:axis==='rear'?Math.PI:0;
 }
 const path=(pts,cut=false)=>{
  const p=cut?new Gs():new Zs();
  pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p;
 };
 const rect=(x,y,w,h,d=.4)=>path([[x+d,y],[x+w-d,y],[x+w,y+d],[x+w,y+h-d],[x+w-d,y+h],[x+d,y+h],[x,y+h-d],[x,y+d]],true);
 const rounded=(x,y,w,h,r)=>{
  const p=new Gs(),u=x+w,v=y+h;
  p.moveTo(x+r,y);p.lineTo(u-r,y);p.quadraticCurveTo(u,y,u,y+r);
  p.lineTo(u,v-r);p.quadraticCurveTo(u,v,u-r,v);p.lineTo(x+r,v);
  p.quadraticCurveTo(x,v,x,v-r);p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);
  p.closePath();return p;
 };
 const solid=(shape,depth,mat,x=0,y=0,z=0)=>sl(g,new vs(shape,{depth,bevelEnabled:false,curveSegments:4}),mat,x,y,z);
 // UVs in physical millimetres keep the two stamped surfaces aligned across the end cap and lower step.
 const finish=hi(268,196,4,c=>{
  let seed=21010;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const wash=(y,colors)=>{
   const grad=c.createLinearGradient(0,y+26,268,y+90);
   colors.forEach((col,k)=>grad.addColorStop(k/(colors.length-1),col));
   c.fillStyle=grad;c.fillRect(0,y,268,98);
  };
  wash(0,['#d3bc98','#decaab','#e1ceb0','#d7bf9b','#d5bd98']);
  wash(98,['#36363b','#393a3f','#333339','#323238','#36363b']);
  const pixels=c.getImageData(0,0,1072,784),a=pixels.data;
  for(let i=0;i<a.length;i+=4){
   const grain=(rnd()-.5)*(i<a.length/2?8:6);
   for(let j=0;j<3;j++)a[i+j]+=grain;
  }
  c.putImageData(pixels,0,0);
  // Rolled edges and fine directional grain, kept off the unlettered gold field.
  for(const [y,color] of [[.5,'#e6d6bc'],[97.1,'#c9b38f'],[98.4,'#4d4e55'],[195.15,'#25252a']]){
   c.fillStyle=color;c.fillRect(0,y,268,.36);
  }
  for(let j=0;j<74;j++){
   c.fillStyle=j%2?'rgba(98,99,105,.048)':'rgba(13,13,17,.045)';
   c.fillRect(8+rnd()*165,109+rnd()*83,58+rnd()*39,.18);
  }
  for(let i=0;i<320;i++){
   c.fillStyle=rnd()>.5?'rgba(244,224,190,.09)':'rgba(130,111,92,.065)';
   c.fillRect(rnd()*240,rnd()*98,14+rnd()*65,.13);
  }
 });
 finish.metalness=.49;finish.roughness=.39;
 const side=(points,x,thick,mat,band,wells=[])=>{
  const face=path(points);
  for(const [z,y] of wells)face.holes.push(path(circle(z,y,2.59,16),true));
  const mesh=solid(face,thick,band==null?mat:finish,x);
  mesh.rotation.y=-Math.PI/2;
  if(band!=null){
   const {position,normal,uv}=mesh.geometry.attributes;
   for(let k=0;k<position.count;k++){
    // A sidewall cannot sample the decal beside the flat face at a grazing angle.
    if(Math.abs(normal.getZ(k))<.5)uv.setXY(k,.78,1-(band+46)/196);
    else uv.setXY(k,(position.getX(k)+134)/268,1-(band+.62+(top-position.getY(k))*.993)/196);
   }
  }
 };
 const contour=(a,b,lo,hi)=>[[a,hi],[b,hi],[b,lo],[25.95,lo],[23.9,lo+3.55],[8.5,lo+3.55],[6.45,lo],[a,lo]];
 // The side shell is unprinted. A stepped relief below it clears the PCIe retaining hook.
 side(contour(-133.45,133.65,bottom+.18,top-.18),left+1.27,1.27,gold,0);
 side(contour(-120.8,120.8,bottom+1.60,top-1.60),split,23.73,ps);
 // A single skin wraps the end of the black carrier. The internal web stops
 // before the rear windows so the recessed fins remain visible through them.
 const wells=[-125.4,-67.5,-11.4,44.5,113.4].flatMap(z=>[-37.35,50.83].map(y=>[z,y]));
 side(nvWindows(contour(-133.45,133.65,bottom,top),nvPocket.y),right,1.12,graphite,98,wells);
 const core=contour(-133.45,122.94,bottom,top);
 side(nvWindows(core,nvPocket.y),right-1.12,right-1.12-nvPocket.x,graphite);
 side(core,nvPocket.x,nvPocket.x-split,graphite);
 for(const y of [top-.71,bottom+.71])C(g,graphite,11.52,y,128.29,11.44,1.42,10.7);
 C(g,ps,11.57,6.48,123.05,11.23,94.78,.24);
 for(const [a,b,z] of [[-40.75,38.9,133.5],[38.9,45.1,130.25],[45.1,53.75,133.5]])C(g,Ae,6.13,(a+b)/2,(122.9+z)/2,.73,b-a,z-122.9);
 // Join the 1.54 mm mask to the shared x16 edge, without filling either key.
 // The slot end wall tops out at -48.94, below the bridge to the retaining tab.
 const board=kt(0x15191b,.15,.49);
 const tab=[[-87.39,-42.17],[6.45,-42.17],[6.45,-46.64],[6.56,-47.06],[6.9,-47.34],[7.28,-47.4],[11.93,-47.4],[12.25,-47.69],[12.25,-51.64],[11.04,-53.43],[7.21,-53.43],[6.98,-53.2],[6.98,-50.42],[6.84,-49.99],[6.45,-49.8],[.78,-49.8],[.43,-49.41],[.43,-47.56],[.16,-46.94],[-.43,-46.54],[-1.29,-46.42],[-2.13,-46.54],[-2.78,-46.94],[-3.09,-47.18],[-87.39,-47.18]];
 side(tab,14.27,1.54,board);
 xh(g,edge,13.5,-46);
 // Rounded corrugations terminate at the rolled side edge instead of cutting
 // through the flat cover. One indexed strip per run, with no per-rib objects.
 function flutes(start,stop,y,dir){
  const count=Math.round((stop-start)/2.18),span=stop-start,w=span/count;
  C(g,gold,-6.065,y-dir*.89,(start+stop)/2,23.73,1.42,span);
  const n=count*3,geo=new gn(span,25,n,2),{position:p,normal:v}=geo.attributes;
  const across=dir<0?[left,left+.31,split]:[split,left+.31,left];
  for(let j=0;j<p.count;j++){
   const row=Math.floor(j/(n+1)),col=j%(n+1),u=col%3;
   const roll=across[row]===left,dx=roll?0:[0,-.37,.37][u];
   const px=(Math.floor(col/3)+[0,.29,.71][u])*w-span*.5;
   p.setXYZ(j,px,dir*(across[row]+6.7),roll||!u ? -.18 : .107);
   v.setXYZ(j,dx,roll?-dir*.56:0,Math.sqrt(1-dx*dx-(roll ? .3136 : 0)));
  }
  // Close the scalloped edge at the black carrier. Both ends and every
  // valley land on the sheet at -0.18, including the two step transitions.
  const lip=[],at=dir>0?0:2*(n+1),order=dir>0?[0,1,2,0,2,3]:[2,1,0,3,2,0];
  for(let k=at;k<at+n;k+=3){
   for(const j of order)
    lip.push(p.getX(k+j),p.getY(k+j),p.getZ(k+j));
  }
  const trim=new Ye();trim.setAttribute('position',new he(lip,3));trim.computeVertexNormals();
  for(const sheet of [geo,trim])sl(g,sheet,gold,-6.7,y,(start+stop)/2).rotation.set(-dir*Math.PI/2,0,-dir*Math.PI/2);
 }
 flutes(-133.45,133.65,top,1);
 flutes(-133.45,6.45,bottom,-1);flutes(25.95,133.65,bottom,-1);
 side([[6.45,bottom+.18],[8.5,bottom+3.73],[23.9,bottom+3.73],[25.95,bottom+.18],
       [25.95,bottom+1.60],[23.9,bottom+5.15],[8.5,bottom+5.15],[6.45,bottom+1.60]],split,23.73,gold);
 // The spine is trimmed around all three removable covers.
 const spine=hi(267,12.5,7,c=>{
  c.fillStyle='#34343a';c.fillRect(0,0,267,12.5);
  const print=(s,x,y,h,color)=>{c.fillStyle=color;c.font='bold '+h+'px Arial,sans-serif';c.fillText(s,x,y)};
  print('H100',2.15,7.55,3.25,'#eadbbc');
  for(const z of bridgePositions)print('NVLINK',z+128.7,10.76,2.42,'#92949c');
  c.fillStyle='#eadbbc';c.fillRect(234.3,2.67,5.5,6.02);
  const eye=()=>{
   c.beginPath();c.moveTo(230.97,5.32);c.bezierCurveTo(233.66,2.46,236.64,3.29,238.78,5.3);
   c.bezierCurveTo(236.3,8.36,233.62,8.07,232.72,5.63);c.quadraticCurveTo(234.49,3.76,236.73,5.54);
   c.moveTo(230.97,5.32);c.quadraticCurveTo(234.19,10.66,239.45,6.56);c.stroke();
  };
  c.strokeStyle='#eadbbc';c.lineWidth=.59;eye();c.save();c.beginPath();c.rect(234.3,2.67,5.5,6.02);c.clip();
  c.strokeStyle='#34343a';eye();c.fillStyle='#34343a';c.beginPath();c.moveTo(234.3,5.06);c.lineTo(235.27,6.58);
  c.lineTo(234.3,6.21);c.fill();c.restore();
  print('NVIDIA',240.72,8.22,6.48,'#eadbbc');
 });spine.metalness=.24;
 nvSpine(g,spine,path);
 nvFingers(g,path,solid);
 // ETB 699-21010-0200-600, bottom and angle views. The six-lobed
 // recesses open into the screw heads, with the dark seat visible below.
 function drive(mat,x,y,z,axis,phase,depth){
  // Split the socket wall from the crown so the rim keeps its sharp normal.
  const bit=Array.from({length:24},(_,j)=>[1.10,.83,.83,1.10][(phase+j)%4]);
  ring(mat,x,y,z,[[bit,0],[bit,depth]],axis,24);
  ring(mat,x,y,z,[[bit,depth],[1.64,depth],[1.96,depth-.17],[1.96,0]],axis,24);
 }
 for(const [z,y] of wells){
  ring(We,right,y,z,[[1.92,-.61],[2.27,-.52],[2.42,-.16],[2.59,0]],'x',16);
  yt(g,ps,right-.54,y,z,2.27,.18,'x',12);
  drive(graphite,right-.45,y,z,'x',z*y>0?1:3,.32);
 }
 // Model and firmware labels on an in-service P1010, with no unit serial number.
 const label=hi(31,19,15,c=>{
  for(const [x,y,w,h] of [[.74,.72,29.34,10.74],[.87,12.64,17.98,5.91]]){
   c.beginPath();c.roundRect(x,y,w,h,.87);c.fillStyle='#2a2b30';c.fill();
   c.lineWidth=.09;c.strokeStyle='#606067';c.stroke();
  }
  c.fillStyle='#7a7a82';c.fillRect(.1,.18,3.4,.15);c.fillRect(.1,.18,.16,3.53);
  c.fillStyle='#a6a9b1';
  let x=1.46;
  for(let j=0;x<29.37;j++){
   const w=.08+(j*j*19+j*13)%7*.035;
   c.fillRect(x,1.11,w,3.27);x+=w+.085+(j%4)*.044;
  }
  c.font='1.51px Arial';c.fillText('MODEL: P1010',1.62,6.41);
  c.fillText('NVIDIA CORP.',1.62,8.44);c.fillText('SANTA CLARA',18.42,8.44);
  c.fillText('900-21010-0000-000',1.62,10.54);c.fillText('MADE IN CHINA',17.82,10.54);
  c.font='1.53px monospace';c.fillText('699-21010-0200-600',2.04,15,15.6);
  c.fillText('Vbios:96.00.30.00.01',2.04,17.29,15.6);
 });
 // Keep the original backplate grain and reflections between the two stickers.
 label.alphaTest=.4;
 const sticker=sl(g,new gn(31,19),label,right+.03,23.02,-122.82);
 sticker.rotation.set(0,Math.PI/2,-Math.PI/2);
 // Certification ink sits upside down when viewed from the gold side.
 const markings=hi(43,21,18,c=>{
  c.fillStyle='#36363b';c.fillRect(0,0,43,12.4);
  c.strokeStyle=c.fillStyle='#8b8b94';c.lineWidth=.24;
  const text=(str,x,y,h,w)=>{c.font='bold '+h+'px Arial';c.fillText(str,x,y,w)};
  const line=(...q)=>{c.beginPath();for(let i=0;i<q.length;i+=2)c.lineTo(q[i],q[i+1]);c.stroke()};
  const arc=(x,y,r,a=0,b=2*Math.PI)=>{c.beginPath();c.arc(x,y,r,a,b);c.stroke()};
  text('UK',.63,2.98,3.06,4.74);text('CA',.63,5.37,3.06,4.74);
  arc(8.75,2.99,2.19);line(7.05,2.44,8.75,4.38,10.47,2.44,8.75,3.21,8.75,1.1);
  c.lineWidth=.68;for(const x of [14.14,18.41])arc(x,2.97,2.11,1.22,5.06);
  line(16.4,2.97,18.82,2.97);c.lineWidth=.24;
  text('KC',20.32,5.43,5.36,3.55);arc(26.4,3.14,1.97);text('R',25.52,4.04,2.75,1.8);
  arc(30.85,2.33,1.75);text('UL',29.67,2.91,1.79,2.4);
  text('LISTED',29.05,5.28,1.28,4.19);text('FCC',34.14,3.66,4.02,5.8);
  c.strokeRect(.86,6.83,6.1,4.09);c.strokeRect(1.28,7.18,5.23,3.36);text('VCCI',1.67,9.66,2.01,4.32);
  arc(10.3,8.88,2.11);arc(10.3,8.88,2.5,.56,3.66);text('10',9.05,9.69,2.27,2.47);
  text('D33088',13.43,9.01,1.43,5.48);text('RoHS',13.84,10.68,1.58,5.04);
  text('CAN ICES-003(B) / NMB-003(B)',19.32,10.77,1.2,15.69);
  text('I.T.E.   ACCESSORY',20.48,7.15,1.38,11.42);
  line(36.33,5.39,39.5,5.39,38.99,9.38,36.9,9.38,36.33,5.39);
  line(35.2,4.61,40.54,9.8);line(40.54,4.61,35.2,9.8);c.fillRect(35.45,10.21,4.89,.85);
  // Unmasked laminate and paired dots just below the long contact bank.
  // Use the free lower band of this atlas, keeping the existing draw count.
  c.fillStyle='#15191b';c.fillRect(0,12.4,43,8.6);
  c.translate(.425,19);c.scale(.5,1);
  c.fillStyle='#59402b';c.fillRect(0,-3,84.3,3);
  c.fillStyle='#c6ac71';c.fillRect(0,0,84.3,1.30);
  c.fillStyle='#705330';c.fillRect(13.1,0,71.2,.61);
  for(let j=0;j<71;j++){
   const u=pciePinZ[11+j]-pcieKey+12.15;
   c.fillStyle='#dfbd70';c.fillRect(u-.28,0,.56,.11);
   if(j%4<2){
    c.fillStyle='#e3bc6e';c.fillRect(u-.39,.07,.78,.49);
    c.fillStyle='#876837';c.fillRect(u-.11,.24,.22,.17);
   }else{
    c.fillStyle='#c8944f';c.fillRect(u-.10,.24,.20,.17);
   }
  }
 });
 markings.metalness=.15;markings.roughness=.49;markings.polygonOffset=false;
 const underside=sl(g,new gn(43,12),markings,12.075,bottom-.025,-110.43);
 underside.rotation.set(Math.PI/2,0,-Math.PI/2);
 const inkUV=underside.geometry.attributes.uv;
 for(let k=0;k<4;k++)inkUV.setY(k,(9+12*inkUV.getY(k))/21);
 // UVs belong to this H100 only. Keep the shared substrate and all
 // contact vertices intact, with no extra surface over the thin plating.
 const tabFace=g.children.find(m=>m.geometry===pcieShapes.get('notch'));
 tabFace.geometry=tabFace.geometry.clone();tabFace.material=markings;
 const {position,normal,uv}=tabFace.geometry.attributes;
 for(let k=0;k<uv.count;k++){
  if(Math.abs(normal.getX(k))<.5)uv.setXY(k,.5,6.5/21);
  else uv.setXY(k,(.425+(position.getZ(k)-pcieKey+12.15)*.5)/43,(position.getY(k)+55)/21);
 }
 // Fin stacks are recessed behind the two open ends, with a narrow leading edge and a black air channel.
 for(const d of xe){
  C(g,Ae,-6.065,6.60,d*121.185,23.73,94.70,.77);
  // A folded return angles into the rear duct behind the bracket.
  if(d<0){
   const fold=path([[5.24,-133.35],[5.8,-133.35],[5.8,-121.57],[1.13,-121.57],[1.13,-124.1],[5.24,-129.6]]);
   solid(fold,94.70,We,0,53.95).rotation.x=Math.PI/2;
  }else for(const [lo,hi] of [[-40.75,38.88],[45.12,53.95]])
   C(g,We,5.5025,(hi+lo)/2,127.46,.525,hi-lo,11.78);
  const blade=d<0&&new vs(path([[-17.93,-131.54],[5.24,-131.54],[5.24,-129.6],
   [1.13,-124.1],[1.13,-121.57],[-17.93,-121.57]]),{depth:.27,bevelEnabled:false});
  for(let j=0;j<18;j++){
   const y=-38.2+j*5.27,relief=d>0&&j===15;
   const x=relief?3.02:5.24;
   if(d<0)sl(g,blade,We,0,y+.135,0).rotation.x=Math.PI/2;
   else C(g,We,(x-17.93)/2,y,126.555,x+17.93,.27,9.97);
   C(g,fin,(x-17.93)/2,y,d*131.62,x+17.93,.27,.16);
   if(relief)C(g,We,4.3925,y,125.91,2.745,.27,8.68);
  }
 }
 // The clip straddles a small cut-out in the end cap. The main openings are 6.60 deep.
 const end=path([[5.8,bottom],[right,bottom],[right,top],[5.8,top],[5.8,45.1],[6.62,45.1],[6.62,52.18],[17.15,52.18],[17.15,31.83],[6.62,31.83],[6.62,38.9],[5.8,38.9]]);
 for(const [y,h] of [[-40.15,3.35],[-33.45,24.3],[-5.40,34.15]])end.holes.push(rounded(7.35,y,9.5,h,.73));
 // Two tapped holes between the vents, recessed below the end face.
 for(const y of [-35.13,-7.26]){
  const x=9.32;
  end.holes.push(path(circle(x,y,1.46,16),true));
  const thread=[];
  for(let j=0;j<5;j++)thread.push([1.19,-2.96+.52*j],[1.05,-2.7+.52*j]);
  thread.push([1.1,-.28],[1.46,.008]);
  ring(fin,x,y,133.76,thread,'z',16);
  yt(g,ps,x,y,130.72,1.34,.2,'z',16);
 }
 solid(end,1.32,graphite,0,0,132.44);
 for(let j=0;j<14;j++){
  const y=-32.92+4.73*j;
  if(y>-9.2&&y<-5.6)continue;
  C(g,We,11.96,y,126.95,9.53,.31,7.58);
 }
 C(g,ps,11.92,42,125.84,10.2,20.04,4.68);
 const socket=path([[6.82,31.98],[17.02,31.98],[17.02,52.02],[6.82,52.02]]);
 for(let j=0;j<6;j++)for(const d of xe){
  const x=10.82+1.5*d,y=34.5+j*3,q=hpwrKey(d,j);
  socket.holes.push(path([[x-1.27,y-1.27*q],[x+1.27,y-1.27*q],[x+1.27,y+.62*q],[x+.62,y+1.27*q],[x-1.27,y+1.27*q]],true));
  C(g,Ns,x,y,130.28,.64,.64,4.2);
 }
 socket.holes.push(rect(13.98,37.3,1.98,9.4,.16));
 C(g,ps,14.97,42,129.255,1.95,9.13,2.15);
 for(let j=0;j<4;j++)C(g,Ns,14.77,39+j*2,132.33,.30,.30,4);
 solid(socket,6.6,kt(0x45454b,.35,.5),0,0,128.18);
 // Ramp and vertical catch face, in the seated plug's coordinates.
 hpwrProfile(Xe(g,12,42,146),[[-5.16,-14.17],[-6.38,-14.17],[-6.38,-13.77],[-5.16,-12]],0,3.15,We);
 // One formed steel bracket. The drawn rim wraps around four corner screws.
 const outlet=()=>{
  const p=new Gs();
  p.moveTo(-17.58,-31.67);p.lineTo(-17.58,43.45);
  p.quadraticCurveTo(-17.58,44.35,-16.65,44.35);p.lineTo(-15.94,44.35);
  p.quadraticCurveTo(-13.04,44.35,-13.04,47.23);p.lineTo(-13.04,48.5);
  p.quadraticCurveTo(-13.04,49.37,-12.14,49.37);p.lineTo(.3,49.37);
  p.quadraticCurveTo(1.17,49.37,1.17,48.5);p.lineTo(1.17,47.23);
  p.quadraticCurveTo(1.17,44.35,4.02,44.35);p.lineTo(5.08,44.35);
  p.quadraticCurveTo(5.91,44.35,5.91,43.45);p.lineTo(5.91,-31.67);
  p.quadraticCurveTo(5.91,-32.54,5.08,-32.54);p.lineTo(4.02,-32.54);
  p.quadraticCurveTo(1.17,-32.54,1.17,-35.41);p.lineTo(1.17,-36.54);
  p.quadraticCurveTo(1.17,-37.41,.3,-37.41);p.lineTo(-12.14,-37.41);
  p.quadraticCurveTo(-13.04,-37.41,-13.04,-36.54);p.lineTo(-13.04,-35.41);
  p.quadraticCurveTo(-13.04,-32.54,-15.94,-32.54);p.lineTo(-16.65,-32.54);
  p.quadraticCurveTo(-17.58,-32.54,-17.58,-31.67);p.closePath();return p;
 };
 const bracket=path([[-19.75,55.34],[19.75,55.34],[19.75,-44.56],[18.06,-46.25],[16.8,-46.25],[16.8,-54.18],[16.63,-54.87],[16.01,-55.49],[15.28,-55.65],[6.59,-55.65],[5.83,-55.48],[5.25,-54.91],[5.1,-54.18],[5.1,-48.36],[.98,-44.02],[.47,-43.72],[-.47,-43.72],[-.98,-44.02],[-5.1,-48.36],[-5.1,-54.18],[-5.25,-54.91],[-5.83,-55.48],[-6.59,-55.65],[-15.28,-55.65],[-16.01,-55.49],[-16.63,-54.87],[-16.8,-54.18],[-16.8,-46.25],[-18.06,-46.25],[-19.75,-44.56]]);
 bracket.holes.push(rounded(-18.33,-38.17,24.85,88.52,2.67));
 solid(bracket,1.08,plate,0,0,-134.53);
 const surround=rounded(-18.66,-38.39,25.44,88.99,2.89);
 const frame=path(surround.getPoints(3).slice(0,-1));frame.holes.push(outlet());
 const stamp=new vs(frame,{depth:.76,bevelEnabled:true,bevelSegments:1,bevelThickness:.15,bevelSize:.18,curveSegments:3});
 sl(g,stamp,plate,0,0,-134.69);
 for(const x of [-15.95,4.02])for(const y of [-35.41,47.22]){
  yt(g,Be,x,y,-134.89,2.29,.14,'z',16);
  C(g,je,x,y,-134.97,2.35,2.35,.02);
  drive(plate,x,y,-134.96,'rear',x*y>0?2:1,.23);
 }
 // The two open slots align with the existing case screws at x ±10, z −137.3.
 const bend=[];
 for(const r of [1.59,.51])for(let k=0;k<=6;k++){
  const a=Math.PI*(r>1?k:6-k)/12;
  bend.push([135.04-r*Math.cos(a),55.34+r*Math.sin(a)]);
 }
 // IT Creations P1010, top and exhaust views. The backplate-side corner
 // is relieved at the bend and the oblong hole sits toward the gold shell.
 const shoulder=14.48;
 solid(path(bend),shoulder+19.75,plate,-19.75).rotation.y=Math.PI/2;
 const flange=path([[-19.75,135.04],[shoulder,135.04],[shoulder,138.39],
  [14.62,139.08],[15.02,139.68],[15.62,140.08],[16.31,140.22],
  [19.16,140.22],[19.58,140.39],[19.75,140.81],[19.75,143.58],[19.13,144.2],[12.63,144.2],[12.05,143.62],[12.05,137.3],[11.89,136.52],[11.45,135.85],[10.78,135.41],[10,135.25],[9.22,135.41],[8.55,135.85],[8.11,136.52],[7.95,137.3],[7.95,143.62],[7.37,144.2],[-7.37,144.2],[-7.95,143.62],[-7.95,137.3],[-8.11,136.52],[-8.55,135.85],[-9.22,135.41],[-10,135.25],[-10.78,135.41],[-11.45,135.85],[-11.89,136.52],[-12.05,137.3],[-12.05,143.62],[-12.63,144.2],[-19.13,144.2],[-19.75,143.58]]);
 flange.holes.push(rounded(-6.15,136.99,5.9,4.12,2.04));
 solid(flange,1.08,plate,0,55.85,0).rotation.x=-Math.PI/2;
}
function buildLinks(parts){
 // H100 PB-11133-001 p. 9, 900-53651-0000-000. Cover and sockets from IT Creations 157932, views 1–3.
 const lid=kt(0x383639,.38,.49),socket=kt(0x29292e,.14,.62),rim=kt(0xe0b873,.62,.36),dark=kt(0x121216,.14,.62);
 const template=new Oe(),plateNV=kt(0xc8c6c2,.62,.36);
 // A shallow folded lid over the exposed gold-coloured board edge.
 const slab=(w,h,y,depth,cut,mat,bevel)=>{
  const a=w/2,b=h/2,p=new Zs();
  [[-a+cut,-b],[a-cut,-b],[a,-b+cut],[a,b-cut],[a-cut,b],[-a+cut,b],[-a,b-cut],[-a,-b+cut]]
   .forEach(([x,z],i)=>i?p.lineTo(x,z):p.moveTo(x,z));p.closePath();
  const geo=new vs(p,{depth,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});
  sl(template,geo,mat,0,y,0).rotation.x=-Math.PI/2;
 };
 slab(46.9,48.4,4.75,.85,1.04,rim,0);
 // Turned-down edges on the two short sides of the cover.
 for(const s of xe)C(template,lid,s*23.53,5.37,0,.22,1.16,46.36);
 slab(47.1,48.6,5.60,.22,1.1,dark,0);
 slab(47.25,48.75,5.94,.95,1.12,lid,.12);
 const eye=hi(7,5,38,c=>{
  c.fillStyle='#383639';c.fillRect(0,0,7,5);
  c.fillStyle='#232225';c.fillRect(2.75,.35,4,4.3);
  const draw=()=>{
   c.beginPath();c.moveTo(.22,2.33);c.bezierCurveTo(2.2,.04,4.78,.97,6.14,2.31);
   c.bezierCurveTo(4.38,4.16,2.86,4.08,1.67,2.44);c.quadraticCurveTo(2.91,1.21,4.43,2.49);
   c.moveTo(.22,2.33);c.quadraticCurveTo(2.62,5.32,6.28,3.1);c.stroke();
  };
  c.lineWidth=.45;c.strokeStyle='#232225';draw();
  c.beginPath();c.rect(2.75,.35,4,4.3);c.clip();c.strokeStyle='#383639';draw();
  c.fillStyle='#383639';c.beginPath();c.moveTo(2.75,2.08);c.lineTo(3.62,3.06);c.lineTo(2.75,2.8);c.fill();
 });
 eye.metalness=.38;eye.roughness=.49;
 Le(template,eye,18.43,7.026,18.7,7,5,'spine');
 const back=hi(48,46,16,c=>{
  c.fillStyle='#454349';c.fillRect(0,0,48,46);
  c.fillStyle='#727175';c.font='bold 1.65px Arial';c.fillText('NVIDIA',2,12);
  c.font='bold 5.3px Arial';c.fillText('CE',1.8,17.4);
  c.font='bold 2.96px Arial';c.fillText('UK',12.9,14.33);c.fillText('CA',12.9,17.05);
  c.lineWidth=.28;c.strokeStyle='#58565b';c.strokeRect(17.95,11.45,6.35,4.18);c.font='bold 2.01px Arial';c.fillText('VCCI',18.7,14.37);
  c.font='bold 3.8px Arial';c.fillText('FCC',18.05,19.58);
  c.textAlign='right';c.font='1.29px Arial';
  ['MODEL P3651     MADE IN CHINA','NVIDIA CORP.      SANTA CLARA','CAN ICES-003(B)/NMB-003(B)','900-53651-0000-000','699-53651-0500-201'].forEach((s,i)=>c.fillText(s,45.5,12+i*1.55,19.5));
  c.fillStyle='#555459';c.textAlign='left';c.font='bold 2.3px Arial';c.fillText('KC     RoHS',13.7,23.85);
  c.lineWidth=.36;c.beginPath();c.arc(10.24,21.58,2.55,0,Math.PI*2);c.stroke();c.fillText('10',8.92,22.34);
  c.beginPath();c.moveTo(2.4,19.2);c.lineTo(6.5,24.3);c.moveTo(2.4,24.3);c.lineTo(6.5,19.2);c.stroke();c.strokeRect(3.1,19.5,2.73,3.82);c.fillRect(2.5,24.67,3.92,.72);
  c.font='1.4px Arial';c.fillText('R-R-NVA-P3651',9.7,26.15);c.textAlign='right';
  c.fillStyle='#1f1e21';c.fillRect(1.8,27.2,14.1,4.45);
  c.fillStyle='#e6e3df';c.fillRect(22.8,26.8,23.9,12);
  c.fillStyle='#262629';c.font='bold 1.42px monospace';c.fillText('CN-0RWJ7Y',45.9,29.8);c.fillText('P3651',45.9,31.88);
  c.font='bold 1.5px monospace';c.fillText('Made In China',45.9,34.3);c.fillText('DP/N 0RWJ7Y',45.9,36.9);
  for(let i=0;i<21;i++)for(let j=0;j<21;j++)if(!i||j===20||(i*31+j*23+i*j*7)%13<6)c.fillRect(23.7+i*.46,28+j*.46,.47,.47);
  for(const [x,y] of [[3.7,8.2],[44.3,8.2],[3.7,37.6]]){
   c.fillStyle='#956642';c.beginPath();c.arc(x,y,1.07,0,Math.PI*2);c.fill();
   c.fillStyle='#111115';c.beginPath();c.arc(x,y,.91,0,Math.PI*2);c.fill();
  }
 });
 sl(template,new gn(47.8,46.1),back,0,4.71,0).rotation.set(Math.PI/2,0,-Math.PI/2);
 // The lead-in tapers into two independent slots. The middle rib fits the notch in the card.
 const mould=new Zs();
 mould.moveTo(-2.58,-22.24);mould.lineTo(2.58,-22.24);mould.lineTo(2.58,22.24);mould.lineTo(-2.58,22.24);mould.closePath();
 for(const [lo,hiZ] of nvBanks){
  const slot=new Gs(),a=-lo+.72,b=-hiZ-.72;
  slot.moveTo(-1.50,a);slot.lineTo(1.50,a);slot.lineTo(1.50,b);slot.lineTo(-1.50,b);slot.closePath();
  mould.holes.push(slot);
 }
 const housing=new vs(mould,{depth:5.77,bevelThickness:.38,bevelSize:.40,bevelSegments:1});
 const side=hi(44,12,18,c=>{
  for(const sign of xe){
  c.fillStyle='#29292e';c.fillRect(0,0,44,6);
  for(const [,,first,n] of nvBanks)for(let i=0;i<n;i++){
   const u=22-sign*(first+i*nvPitch);
   c.fillStyle='#424146';c.fillRect(u-.16,3.68,.32,1.48);
   c.fillStyle='#111113';c.fillRect(u-.15,3.67,.28,1.39);
  }
  c.fillStyle='#101014';for(const u of [4.2,14.3,28.2,38.3])c.fillRect(u,.07,1.42,1.12);
  c.fillStyle='#766e65';c.font='1.14px monospace';c.fillText('210907',sign<0?3:35,3.22);
   c.translate(0,6);
  }
 });
 side.metalness=.14;side.roughness=.62;
 const pins=hi(1,6,32,c=>{
  c.fillStyle='#111115';c.fillRect(0,0,1,5);
  c.fillStyle='#955a22';c.fillRect(.28,0,.44,5);
  c.fillStyle='#e5a543';c.fillRect(.31,0,.33,5);
  c.fillStyle='#ffd88a';c.fillRect(.35,0,.12,5);
  c.translate(0,5);
  c.fillStyle='#242326';c.fillRect(0,0,1,1);
  c.fillStyle='#999a99';c.fillRect(.21,0,.58,1);
  c.fillStyle='#e2e2db';c.fillRect(.25,.09,.24,.87);
  c.fillStyle='#d4d2c8';c.fillRect(.23,.29,.53,.24);
 });
 pins.metalness=.45;pins.roughness=.37;
 pins.emissiveMap=pins.map;pins.emissive.setHex(0xffe6ae);pins.emissiveIntensity=.22;
 // One bent strip per bank shares a repeated finish. Both spring crests meet the plated faces.
 const section=[[3.94,1.09],[-.41,1.07],[-.85,nvHalf],[-1.12,nvHalf],[-1.60,1.09]];
 for(const d of xe){
  const x=d*20.32;
  sl(template,housing,socket,x,-1.62,0).rotation.x=-Math.PI/2;
  C(template,dark,x,4.425,0,5.16,.60,44.5);
  for(const s of xe){
   const flank=sl(template,new gn(44,5.74),side,x+s*2.992,1.25,0);
   flank.rotation.y=s*Math.PI/2;
   const faceUV=flank.geometry.attributes.uv;
   for(let i=0;i<faceUV.count;i++)faceUV.setY(i,(faceUV.getY(i)+(s<0?1:0))*.5);
   for(const [,,first,n] of nvBanks){
    const z=first+(n-1)*nvPitch/2,w=n*nvPitch;
    const geo=new gn(w,1,1,section.length-1),{position,uv}=geo.attributes;
    section.forEach(([y,r],i)=>{
     for(let j=2*i;j<2*i+2;j++){
      position.setY(j,y);position.setZ(j,1.1-r);uv.setXY(j,uv.getX(j)*n,(1.02+4.96*uv.getY(j))/6);
     }
    });
    geo.computeVertexNormals();
    sl(template,geo,pins,x+s*1.1,0,z).rotation.y=-s*Math.PI/2;
    // Fold each row of gull-wing terminals around the base. Keep both heels on the PCB.
    const heel=s===d?3.12:3.48;
    const foot=new gn(w,1,1,2),footPos=foot.attributes.position,footUV=foot.attributes.uv;
    for(let i=0;i<6;i++){
     footPos.setY(i,i<4?4.695:4.08);footPos.setZ(i,i<2?heel-2.989:0);
     footUV.setXY(i,footUV.getX(i)*n,(.02+.96*footUV.getY(i))/6);
    }
    foot.computeVertexNormals();
    sl(template,foot,pins,x+s*2.989,0,z).rotation.y=s*Math.PI/2;
   }
   // End anchor clips wrap over the moulding and land on the underside of the bridge PCB.
   C(template,socket,x,2.99,s*22.94,4.14,3.46,.68);
   C(template,plateNV,x,1.20,s*22.98,3.31,.22,.90);
   C(template,dark,x,2.98,s*23.36,3.62,3.33,.19);
   C(template,plateNV,x,4.29,s*23.50,2.34,.76,.17);
   C(template,plateNV,x,4.625,s*23.59,2.34,.21,.58);
   yt(template,plateNV,x,-.10,s*22.67,.43,.08,'z',10);
  }
 }
 for(let k=0;k<4;k++)for(let j=0;j<3;j++){
  const x=(Ia[2*k]+Ia[2*k+1])/2+13.5;
  const g=makePart(parts,'bridge-'+(k*3+j+1),x,159.5,-230+bridgePositions[j]);
  g.add(template.clone());
 }
}
function vh(n, t, e, i) {
  const s = new Qa(i.map(([r, o, a]) => new I(r, o, a)));
  n.add(new Kt(new Zr(s, i.length * 2, e, 6), t));
}

// RackLab / model/nvcaps.js
// H100 PCIe P1010. The three covers form part of both the spine and the
// backplate. Leave the corner open on both faces when a cover is removed.
const nvPocket={x:9.88,y:46.10,half:24.43};
const nvCapKeys=i=>['bridge-'+i+'/cap1','bridge-'+i+'/cap2'];
function nvCapInfo(key){
 const match=/^bridge-(\d+)\/cap([12])$/.exec(key);
 if(!match)return null;
 const i=Number(match[1]),side=Number(match[2]),gpu=2*Math.floor((i-1)/3)+side,j=(i-1)%3;
 return {i,j,side,gpu,id:'gpu-'+gpu,key,z:bridgePositions[j],letter:bridgeKey[j]};
}
function nvWindows(points,base){
 const top=points[0][1],a=nvPocket.half;
 return [points[0],...bridgePositions.flatMap(z=>[
  [z-a,top],[z-a,base+.39],[z-a+.39,base],[z+a-.39,base],[z+a,base+.39],[z+a,top]
 ]),...points.slice(1)];
}
function nvSpine(g,mat,path){
 // Match the UV coordinates of the full-length printed strip, trimming the
 // actual triangles. Leaving a transparent decal here would block picking.
 const outline=nvWindows([[-133.4,18.295],[133.6,18.295],[133.6,5.845],[-133.4,5.845]],nvPocket.x);
 const geo=new vs(path(outline),{depth:.022,bevelEnabled:false});
 const {position,uv}=geo.attributes;
 for(let i=0;i<uv.count;i++)uv.setXY(i,(position.getX(i)+133.4)/267,(position.getY(i)-5.845)/12.45);
 sl(g,geo,mat,0,55.55,0).rotation.set(-Math.PI/2,0,-Math.PI/2);
}
function nvFingers(g,path,solid){
 // P1010 teardown: short bank toward the bracket. The unplated key goes
 // below the contact area. Gold wraps up to the chamfer, not over the edge.
 const substrate=kt(0x252429,.12,.57),edge=kt(0xc5ae79,.28,.48),black=kt(0x19191e,.18,.61);
 const contact=hi(1,6,32,c=>{
  c.fillStyle='#232328';c.fillRect(0,0,1,6);
  c.fillStyle='#37343a';c.fillRect(.4,2.7,.18,3.3);
  c.fillStyle='#403a36';c.beginPath();c.arc(.5,4.65,.24,0,7);c.fill();
  c.fillStyle='#19191c';c.beginPath();c.arc(.5,4.65,.11,0,7);c.fill();
  c.fillStyle='#996c33';c.fillRect(.11,.02,.78,2.96);
  c.fillStyle='#efc565';c.fillRect(.15,.04,.70,2.86);
  c.fillStyle='#ffe39c';c.fillRect(.19,.07,.2,2.75);c.fillRect(.19,.03,.62,.17);
  c.fillStyle='#d4a34b';c.fillRect(.35,2.91,.30,.18);
 });
 contact.metalness=.46;contact.roughness=.36;
 // A separate inner wall closes only the part of the carrier between
 // the fin stack and the three windows.
 for(const z of bridgePositions){
  C(g,black,11.20,46.45,z,1.86,.66,47.74);
  C(g,black,15.91,46.45,z,2.50,.66,47.74);
  C(g,substrate,13.5,46.88,z,1.62,1.56,42);
  for(const [lo,hiZ,first,n] of nvBanks){
   const a=z+lo,b=z+hiZ;
   const outline=[[a,47.66],[a,52.04],[a+.51,52.55],[b-.51,52.55],[b,52.04],[b,47.66]];
   solid(path(outline),1.62,substrate,14.31).rotation.y=-Math.PI/2;
   solid(path([[-.81,52.55],[.81,52.55],[.53,52.92],[-.53,52.92]]),hiZ-lo-1.02,edge,13.5,0,a+.51);
   for(const d of xe)Le(g,contact,13.5+d*nvHalf,50.09,z+first+(n-1)*nvPitch/2,n*nvPitch,4.87,d<0?'left':'right',n);
  }
  // Small plated returns beside the two open ends, behind the bridge socket.
  for(const d of xe){
   C(g,black,13.68,49.13,z+23.79*d,4.85,5.72,.61,.12);
   C(g,edge,13.53,51.95,z+23.66*d,3.81,.20,.68,.055);
  }
 }
}
// Origin is on the PCB centre plane at the bottom of the window. A real
// hollow saddle is open below, with a thumbnail relief along the rear skirt.
function nvCapMesh(){
 const g=new Oe(),resin=kt(0x29292e,.07,.61),inside=kt(0x1d1d21,.07,.65);
 const shape=new Zs(),profile=[[-3.45,.85],[-3.45,9.15],[-3.25,9.45],[4.61,9.45],[4.85,9.21],[4.85,1.24],
  [3.74,1.24],[3.74,8.21],[3.59,8.45],[-2.18,8.45],[-2.42,8.21],[-2.42,.85]];
 profile.forEach(([x,y],i)=>shape[i?'lineTo':'moveTo'](x,y));shape.closePath();
 sl(g,new vs(shape,{depth:48.38,bevelThickness:.064,bevelSize:.055,bevelSegments:2}),resin,0,0,-24.19);
 const lip=new Zs();
 [[-24.22,1.23],[-24.22,.50],[-23.84,.12],[-8.23,.12],[-7.66,.94],[7.66,.94],[8.23,.12],[23.84,.12],[24.22,.50],[24.22,1.23]]
 .forEach(([z,y],i)=>lip[i?'lineTo':'moveTo'](z,y));lip.closePath();
 sl(g,new vs(lip,{depth:1.18,bevelEnabled:false}),resin,4.90,0,0).rotation.y=-Math.PI/2;
 C(g,inside,3.98,.55,0,.56,.86,16.45,.085);
 // Internal guide ribs sit outside the contact rows, clear of the PCB.
 for(const d of xe)for(const k of xe)C(g,inside,d*1.83,5.24,k*21.15,1.5,6.43,1.03,.17);
 return g;
}
function nvCapHardware(parts){
 const sample=nvCapMesh();
 for(let i=1;i<=12;i++)for(const key of nvCapKeys(i)){
  const {id,z}=nvCapInfo(key),card=parts.get(id);
  const cap=joint(card,key,13.50,nvPocket.y,z,(node,t)=>{
   node.position.y+=22*(1-t);
   node.visible=t>0;
  });
  cap.name=key;cap.add(sample.clone());cap.visible=false;
  joints.get(key).duration=.71;
  // When the cap is off, the target is on the exposed long bank. Once
  // fitted the very same action targets the moulded upper surface.
  targets.set(key,{g:card,get point(){
   return re.flags[key]?new I(14.25,55.61,z+4):new I(14.33,51.47,z+5.4);
  }});
 }
}
function nvCapAction(key,fit){
 const {gpu,letter}=nvCapInfo(key),name='GPU '+gpu+' · '+letter+' 位保护盖';
 return actionOp((fit?'盖回 ':'取下 ')+name,fit?
  '确认桥已移开。将保护盖的开口朝下，长侧朝向黑色背板。对准缺口平直套入，检查顶面和背板边缘齐平。勿触摸金手指。':
  '握住保护盖两端，利用背板侧下缘的凹口平直向上取出。按卡号和桥位收好，检查金手指无异物。',key,{[key]:+fit});
}
function nvCapHit(key,hit,control,point,parts,flags){
 const {id,z}=nvCapInfo(key);
 if(control===key)return true;
 if(flags[key])return false;
 if(hit!==id)return false;
 const q=parts.get(id).worldToLocal(point.clone());
 return q.x>=nvPocket.x-.04&&q.x<=18.42&&q.y>=nvPocket.y-.04&&q.y<=55.65&&Math.abs(q.z-z)<nvPocket.half;
}

// RackLab / model/network.js
// MCX75310AAS-NEAT, full-height shield. Local +Z runs from the port to the tail.
const cxPort=[-.44,-9.15,-91.85],cxBolt=[0,58.2,-92];
function netSheet(g,mat,x,y,z,path,holes,round,d,axis='z'){
 const s=new Zs();
 s.moveTo(...path[0]);for(const p of path.slice(1))s.lineTo(...p);s.closePath();
 for(const [u,v,w,h] of holes){
  const q=new Gs();q.moveTo(u-w/2,v-h/2);q.lineTo(u+w/2,v-h/2);q.lineTo(u+w/2,v+h/2);q.lineTo(u-w/2,v+h/2);q.closePath();s.holes.push(q);
 }
 for(const [u,v,r] of round){
  const q=new Gs();q.absarc(u,v,r,0,2*Math.PI,false);s.holes.push(q);
 }
 const m=sl(g,new vs(s,{depth:d,bevelEnabled:false,curveSegments:8}),mat,x,y,z);
 if(axis==='x'){m.rotation.y=-Math.PI/2;m.position.x+=d/2}
 else if(axis==='y'){m.rotation.x=Math.PI/2;m.position.y+=d/2}
 else m.position.z-=d/2;
 return m;
}
// Two separate solder-mask faces. The atlas is mapped to the actual outline,
// so every milled edge and through hole remains clear even at grazing angles.
function cxCircuit(g){
 const outline=[[-84.55,12.9],[82,12.9],[83.1,11.8],[83.1,-34],[82,-35.1],[75.2,-35.1],[74.1,-35.4],[73.45,-36.1],[73.3,-37],[73.3,-42.65],[72.75,-43.2],[42.91,-43.2],[42.91,-47.18],[-41.39,-47.18],[-41.39,-44.4],[-41.71,-43.62],[-42.1,-43.3],[-43.4,-43.3],[-44.18,-43.62],[-44.5,-44.4],[-44.5,-50.9],[-44.9,-51.3],[-52.1,-51.3],[-52.5,-50.9],[-52.5,-44.2],[-53.3,-43.4],[-70.8,-43.4],[-71.6,-44.2],[-71.6,-50.9],[-72,-51.3],[-84.55,-51.3]];
 const holes=[[-48.4,-45.6,1.68],[79.8,9.55,1.8],[79.8,-30.75,1.8],[-78,7.8,1.45],[-78,-46.3,1.45]];
 const silk=hi(172,138,8,p=>{
  p.fillStyle='#b49354';p.fillRect(0,0,172,138);
  for(const sign of xe){
   const back=sign>0;
   p.save();p.translate(86,back?83:15);p.scale(-sign,-1);
   const dot=(z,y,r,col)=>{p.fillStyle=col;p.beginPath();p.arc(z,y,r,0,Math.PI*2);p.fill()};
   const text=(z,y,t,h=1.12)=>{
    p.save();p.translate(z,y);p.scale(-sign,-1);p.font='bold '+h+'px monospace';p.fillStyle='#e6e1d3';p.textAlign='center';p.fillText(t,0,0);p.restore();
   };
   const block=(z,y,w,h,c)=>{p.fillStyle=c;p.fillRect(z-w/2,y-h/2,w,h)};
   block(0,-19.4,172,67.5,back?'#18171e':'#171821');
   for(let j=0;j<32;j++){
    const z=-25+j*1.91;
    p.strokeStyle=j%2?'#22232a':'#13151b';p.lineWidth=.16;
    p.beginPath();p.moveTo(z,-47.8);p.lineTo(z,-39+j*.22);p.lineTo(z+8,-31+j*.22);p.lineTo(z+8,-17);p.stroke();
   }
   for(const [z,y,r] of holes){dot(z,y,r+(r>1.7?.98:.46),'#d7a043');dot(z,y,r+.14,'#ffda7e')}
   for(const [z,y] of [[70.5,-40],[-69,5.7],[-71.8,-27],[-1,6.9],[66.4,-8.7],[-23,-20.4],[-77.6,-15.2],[26,-44.3]]){
    dot(z,y,.94,'#926530');dot(z,y,.59,'#dba747');dot(z,y,.26,'#e5d9a3');
   }
   // Short banks of paired pads and silkscreen along the connector shoulder.
   for(const [z,y,n,h] of (back?[[39,-44,14,0],[-11,-42.2,8,0],[-32.5,-43.2,3,0],[58,9.6,9,3],[-5,10.5,10,3],[-10,-23.9,10,2],[-57,-36.7,7,2],[77,-6.9,5,4],[68,3,4,3],[8,5,7,0],[-14,-36,7,2]]:[[39,-44,2,0],[8,-44,2,0],[-9,-44,2,0],[-32,-44,4,0],[78,2,3,3],[79,-17,3,4]])){
    for(let i=0;i<n;i++){
     const u=z-i*2.22;
     for(let k=0;k<=h;k++){
      const v=y-k*2.12;
      block(u,v,.77,1.5,'#c9b98f');block(u,v,.72,.74,i%4===1?'#22252b':'#866445');
      dot(u-.8,v+.53,.19,'#c49745');
     }
     if(i%2===0)text(u,y+1.38,(i%4?'C':'R')+(117+i+Math.abs(Math.round(z))),.94);
    }
   }
   if(back){
    // The cage's two rows of press-fit tails, and the pad field behind the ASIC.
    for(const y of [2.6,-20.7])for(let j=0;j<8;j++){
     const z=-72+j*7.9;
     dot(z,y,1.01,'#38373a');dot(z,y,.74,'#bdb9a9');dot(z,y,.39,'#67665f');
    }
    for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){
     if((Math.abs(i)+Math.abs(j)>11)||Math.abs(i)===6)continue;
     const z=32.8+1.46*i,y=-13.8+1.44*j;
     dot(z,y,.39,'#bda265');dot(z,y,.16,'#51483c');
     if(j%2===0)block(z+.73,y+.64,.74,.37,'#8b8b85');
    }
    p.strokeStyle='#e6e1d3';p.lineWidth=.15;
    p.strokeRect(-44.8,-16.5,30.8,14.8);p.strokeRect(56.2,-38.6,12.2,11.9);
    text(-29.4,-10,'LABEL',1.95);text(3.9,-36.7,'PCB003090_00',2.25);
    text(-29,-19.1,'94V-0    PCB    02',1.25);text(6.2,-32.8,'CAN ICES-3 (A) / NMB-3 (A)',1.1);
    text(5.6,-11.2,'CE',4.9);text(2,-20.8,'US',1.38);
    p.lineWidth=.32;p.beginPath();p.moveTo(6,-20);p.lineTo(1.9,-20);p.lineTo(4.6,-15.7);p.lineTo(7.2,-20);p.closePath();p.stroke();
    // Silkscreen registration marks, small test points and local bypass rows.
    for(const [z,y,n,m] of [[61.9,9,5,6],[46.1,3.05,6,2],[28.45,9.3,8,2],[6.1,1.67,4,3],[-6.7,-12,4,5],[-34.4,8.4,5,4],[-67.2,9.45,4,4],[-37.6,-35.6,8,3],[-14.6,-28.3,7,5],[-55.5,-25.9,2,4],[72.7,-16.8,5,7],[78.3,5.8,4,3]]){
     for(let j=0;j<n;j++)for(let k=0;k<m;k++){
      const u=z-j*1.72,v=y-k*1.59;
      if((j+3*k)%5===0){dot(u,v,.29,'#ae925f');dot(u,v,.12,'#352f2c');continue}
      block(u,v,1.14,.52,'#bdb7ad');block(u,v,.6,.53,(j*k)%3?'#594732':'#292a2d');
     }
    }
    for(const [z,y,t] of [[-63.9,-29.8,'C103'],[-49.6,-23.5,'L7'],[-34.9,-34.7,'C279'],[-29,-24.5,'R10'],[-70.1,-36.6,'R217'],[-25.3,-36.8,'12V'],[43,2.4,'U7'],[67.24,-14.4,'K4'],[74.42,-23,'C91'],[78.46,-5.5,'C12'],[-55.4,5.84,'JP1'],[-64.6,6.55,'J107']])text(z,y,t,1.11);
    for(let k=0;k<3;k++)for(let j=0;j<2;j++)dot(-55.4+j*2.1,8.5+k*.96,.29,'#d3ac68');
    for(let i=0;i<14;i++)for(let j=0;j<14;j++)block(59.9+.38*i,-33.9+.38*j,.38,.38,(i*j+i*5+j*7)%11>4?'#eae8d8':'#303336');
   }else{
    text(-36.7,-42.3,'12V',1.28);text(-80.2,9,'D13',1.03);text(72.7,-25.5,'C81');
    text(73,1.8,'L7');text(-14,-42.8,'R92');text(41.1,-42.9,'C84');
   }
   block(.76,-46.73,84.51,.91,'#151821');
   p.restore();
  }
 });
 silk.metalness=.12;silk.roughness=.59;
 const pcb=netSheet(g,silk,7.6,0,0,outline,[],holes,1.54,'x');
 const {position,uv,normal}=pcb.geometry.attributes;
 for(let i=0;i<position.count;i++){
  const nz=normal.getZ(i);
  if(Math.abs(nz)<.5)uv.setXY(i,.5,.006);
  else uv.setXY(i,(86+Math.sign(nz)*position.getX(i))/172,1-((nz>0?15:83)-position.getY(i))/138);
 }
 const ceramic=kt(0xae8045,.29,.48),dark=kt(0x292b31,.19,.52);
 function cap(sign,z,y,w=1.7,h=3.7){
  const t=w>.95?.95:.47,x=7.6+sign*(.77+t*.5);
  C(g,ceramic,x,y,z,t,h*.63,w);
  for(const d of xe)C(g,Qe,x,y+d*h*.407,z,t,h*.186,w);
 }
 function chip(sign,z,y,w,h,n){
  const x=7.6+sign*.77;
  C(g,dark,x+sign*.42,y,z,.84,h,w,.12);
  for(const d of xe)for(let j=0;j<n;j++)C(g,Be,x+sign*.16,y+(j-(n-1)*.5)*h/n,z+d*(w*.5+.18),.32,.44,.62);
 }
 // Low-profile parts are visible through the gap below the folded fins.
 for(const z of [-65.4,-61.5,-28.3,-18.3,-14.9,3.8,7.4,41.1,47,50.35,54.8]){
  cap(-1,z,-37.9,1.68,2.7);cap(-1,z,-34.6,1.68,2.7);
 }
 for(const z of [-50.6,-39.7,-5,15.6,36.9])chip(-1,z,-36.7,5.91,5.45,5);
 // The two accessible VRM banks are on different faces.
 chip(-1,77.1,-12.8,6.1,6.1,7);chip(-1,74.1,-4.6,5.1,6.1,6);
 C(g,Be,5.39,6.3,72.6,2.88,6.06,6.3,.24);
 Nn(g,'1R1','#343437',3.91,6.3,72.6,4.1,2.21,'left');
 for(let j=0;j<3;j++)cap(-1,71.4,-12.3-j*2.66,2.9,1.97);
 for(let j=0;j<2;j++)cap(-1,65.6,6.4-j*2.65,2.9,1.97);
 for(const [z,y,w,h,n] of [[46.4,7.4,7.7,6.5,8],[-38.3,-30.2,5.6,5.9,7],[-31.9,-30.2,3.7,4.9,5],[-24.7,8.1,3.1,3.5,4],[67.9,-11.4,4.7,3.1,4],[-63.2,-32.8,4.4,2.4,4]])chip(1,z,y,w,h,n);
 for(let j=0;j<5;j++)cap(1,-59-j*2.65,-26.4,1.99,4.18);
 for(let j=0;j<3;j++){cap(1,-25,-27.9-j*2.65,3.88,1.97);cap(1,72.75,-8-j*2.45,3.8,1.78);cap(1,78.8,-18.2-j*2.8,3.14,1.73)}
 for(let j=0;j<4;j++)cap(1,68.2+j*2.48,-.9,1.75,3.17);
 C(g,Be,9.35,-29,-51.1,1.96,7.2,7.2,.24);
 Nn(g,'6R8','#343437',10.36,-29,-51.1,4.43,2.21,'right');
 // Pressed spring, four clinched heads and a radiused relief over the BGA.
 const spring=new Zs(),cut=new Gs();
 spring.moveTo(59,-5.2);spring.bezierCurveTo(59,1.5,47,-2.8,29,5.1);
 spring.bezierCurveTo(21.5,8.3,13.6,15.1,12.5,6.7);spring.bezierCurveTo(11.9,-7.8,12.9,-12,7,-21.1);
 spring.bezierCurveTo(3,-28.2,14,-28.7,25.1,-41.5);spring.bezierCurveTo(31,-47.7,56.8,-25,59,-5.2);spring.closePath();
 cut.moveTo(21.5,-7.4);cut.quadraticCurveTo(21.5,-2.7,26.2,-2.7);cut.lineTo(39.3,-2.7);cut.quadraticCurveTo(44,-2.7,44,-7.4);
 cut.lineTo(44,-20.4);cut.quadraticCurveTo(44,-25.1,39.3,-25.1);cut.lineTo(26.2,-25.1);cut.quadraticCurveTo(21.5,-25.1,21.5,-20.4);cut.closePath();spring.holes.push(cut);
 const satin=hi(58,56,7,p=>{
  p.fillStyle='#c5c7c5';p.fillRect(0,0,58,56);
  for(let k=0;k<530;k++){
   p.fillStyle=k%3?'#898b8914':'#ffffff20';p.fillRect((19.77*k)%58,0,.085,56);
  }
  p.save();p.translate(47.2,19.2);p.rotate(1.28);p.fillStyle='#aeb2b2';p.font='2.35px monospace';p.fillText('2023',0,0);p.restore();
 });
 satin.metalness=.62;satin.roughness=.42;
 const plate=sl(g,new vs(spring,{depth:.69,bevelEnabled:false,curveSegments:9}),satin,9.48,0,0);plate.rotation.y=-Math.PI/2;
 const pos=plate.geometry.attributes.position,st=plate.geometry.attributes.uv;
 for(let i=0;i<st.count;i++)st.setXY(i,(61-pos.getX(i))/58,(pos.getY(i)+44)/56);
 for(const [z,y] of [[54.7,-5.6],[16.2,6.95],[9.8,-24.15],[28.9,-38.65]]){
  yt(g,We,8.59,y,z,2.1,.44,'x');yt(g,Be,9.54,y,z,1.52,.17,'x');yt(g,Qe,9.68,y,z,1.22,.25,'x');yt(g,We,9.814,y,z,.46,.04,'x',6);
 }
 for(let j=-4;j<=4;j++)for(let k=-3;k<=3;k++){
  if(Math.abs(j)+Math.abs(k)>5)continue;
  cap(1,32.84+2.88*k,-13.78+2.13*j,.84,1.55);
 }
 const label=hi(32,19,15,p=>{
  p.fillStyle='#11141a';p.fillRect(0,0,32,19);p.fillStyle='#f3efe3';p.lineWidth=.18;p.strokeStyle=p.fillStyle;p.strokeRect(.26,.26,31.48,18.48);
  p.font='bold 1.46px sans-serif';p.fillText('NVIDIA ConnectX-7 400GbE / NDR',1.05,2.35,29);
  p.fillRect(1.02,3,28.2,4.3);p.fillStyle='#1e2024';
  for(let j=0;j<65;j++)p.fillRect(3+j*.368,3,.1+(j*23%7)*.032,4.3);
  p.fillStyle='#f3efe3';p.font='bold 1.47px monospace';
  p.fillText('P/N  MCX75310AAS-NEAT',1,9.62);p.fillText('Model  CX75310AA',1,11.82);
  p.fillText('900-9X766-003N-SQ0',1,14.02);p.font='1.25px monospace';p.fillText('PCIe Gen5 ×16',1,17.22);
  p.fillRect(22.4,8.4,7.8,7.8);p.fillStyle='#1e2024';
  for(let j=0;j<19;j++)for(let k=0;k<19;k++)if(k===0||j===18||(j*k*13+j*7+k*17)%23<10)p.fillRect(22.79+j*.37,8.8+k*.37,.37,.37);
 });
 Le(g,label,8.408,-8.92,-61.35,32,19,'right');
}
function cxCooler(g){
 const fin=kt(0xb4babc,.76,.36),base=kt(0xb6a477,.53,.44);
 // The folded fin field is open at both ends. Metal returns close the two
 // long outer sides and the three cage-side fin stacks have separate straps.
 C(g,base,4.05,-11,24.8,1.48,43.6,87.5,.31);
 C(g,base,3.95,-35.7,-13.3,1.55,11.3,119,.31);
 C(g,In,5.825,-13.8,32.9,2.01,26.4,26.4,.26);
 C(g,base,4.805,-13.8,32.9,.15,25.4,25.4);
 C(g,0x66512e,6.53,-13.8,32.9,.41,26.8,26.8);
 for(const d of xe)for(let i=0;i<22;i++)C(g,Ns,6.77,-13.8+13.25*d,20.75+i*1.15,.12,.28,.46);
 for(const [z,y] of [[54.7,-5.6],[16.2,6.95],[9.8,-24.15],[28.9,-38.65]]){
  yt(g,Be,5.805,y,z,1.54,2.05,'x');yt(g,Qe,5.99,y,z,2.21,.54,'x');
 }
 for(const [a,b] of [[-83,-61.6],[-56.2,-31.8],[-26.6,.1]]){
  const z=(a+b)/2,w=b-a;
  if(a===-83){
   netSheet(g,Qe,-6.85,0,0,[[a,-28.1],[b,-28.1],[b,9.1],[-72.6,9.1],[-72.6,3.47],[a,3.47]],[],[],.86,'x');
  }else C(g,Qe,-6.85,-9.5,z,.86,37.2,w,.22);
  if(a>-30)C(g,Be,-1.52,-9.5,z,9.8,36.96,w-.56,.25);
  for(let j=0;j<23;j++){
   const cut=a===-83&&j>18?10.4:0;
   C(g,fin,-8.21,-27.66+j*1.64,z+cut*.5,2.19,.66,w-cut);
  }
 }
 for(const d of xe){
  C(g,Qe,-6.04,-10.5+d*9.8,-41.1,.71,5.3,84);
  for(const z of [-58.9,-29.2]){
   C(g,fin,-7.93,-9.56,z,.56,35.1,4.66,.1);
   C(g,Be,-6.51,-9.56+d*16.93,z,2.8,.92,4.66);
   C(g,We,-7.54,-9.56+d*16.2,z,.3,.81,2.5);
  }
 }
 C(g,Be,2.86,-9.56,37.8,.94,40.2,60.4);
 const fold=(y,a,b,low=false)=>{
  const x=low?3.16:2.42;
  C(g,fin,(x-7.53)/2,y,(a+b)/2,x+7.53,.45,b-a);
  C(g,Qe,-7.56,y+1.04,(a+b)/2,.36,2.38,b-a-.14);
 };
 for(let j=0;j<14;j++){
  const y=-28.36+j*3;
  const runs=j>=7&&j<=9?[[12.15,50.6],[58.8,68.1]]:[[j<3?13.06:12.15,j>10?60.3:68.1]];
  for(const [a,b] of runs)fold(y,a,b);
 }
 for(let j=0;j<4;j++)fold(-40.4+j*3,-81.2,45.1,true);
 C(g,fin,-2.21,-40.73,-18.05,10.35,.39,126.3);
 C(g,Be,-2.32,-41.02,-18.05,.44,.2,125.8);
 for(const z of [-74,-18,28,40]){
  C(g,Be,-2.3,-41.17,z,10.35,.46,1.14);
  C(g,Qe,-2.3,-41.44,z,3.15,.26,1.65);
 }
 for(const z of [-63.6,-29.1,9.6,43.4]){
  yt(g,Be,5.78,-32.61,z,1.32,2.1,'x');
  yt(g,Qe,5.47,-32.61,z,1.61,.43,'x');
 }
 for(const [z,y,h] of [[-74,-35.5,11.7],[-18,-35.5,11.7],[28,-15.3,52.4],[40,-15.3,52.4],[63,-13.5,33.1]]){
  C(g,Be,-7.78,y,z,.4,h,1.47);
  for(let k=0;k<h-1;k+=3)C(g,_e,-8.05,y-h*.5+k+1.1,z,.21,1.42,1.87);
 }
 for(const z of [-46,17])for(let j=0;j<4;j++)C(g,In,-7.805,-39.34+j*3,z,.13,2.18,9.08);
 for(const [z,y] of [[-78,7.8],[-78,-46.3],[9.8,-24.15],[54.7,-5.6]]){
  const offset=z<0?5.46:-5.1;
  if(z>0)yt(g,Be,-.32,y,z,2.26,7.06,'x');
  const s=Xe(g,offset,y,z);s.rotation.z=Math.PI/2;yt(s,We,0,-.82,0,3.08,1.45);ds(s,0,0,0,2.36);
 }
}
// OSFP-RHS, MSA 5.2 figs. 3-21–23, 5-25, 12-8–14. The hidden cage run
// is shortened in this chassis. Both halves use the same mechanical stop.
const cxStop=53.84,cxPaddle=.85,cxCatches=new WeakMap();
const cxPinY=(side,j)=>(j-14.5)*.6-side*.15;
function cxShield(g){
 // NVIDIA ConnectX-7 manual, Single-port OSFP, tall bracket.
 const [x,y,z]=cxPort,flaps=[];
 cxCatches.set(g,flaps);
 const sheet=new Zs(),outline=[[-9.21,56.96],[9.21,56.96],[9.21,-51.2],[5.29,-55.2],[5.29,-61.58],[5.09,-62.18],[4.56,-62.68],[3.93,-62.8],[-3.93,-62.8],[-4.56,-62.68],[-5.09,-62.18],[-5.29,-61.58],[-5.29,-55.2],[-9.21,-51.2]];
 sheet.moveTo(...outline[0]);for(const pt of outline.slice(1))sheet.lineTo(...pt);sheet.closePath();
 function aperture(u,v,w,h,r){
  const l=u-w*.5,b=v-h*.5,a=l+w,t=b+h,q=new Gs();
  q.moveTo(l+r,b);q.lineTo(a-r,b);q.quadraticCurveTo(a,b,a,b+r);q.lineTo(a,t-r);q.quadraticCurveTo(a,t,a-r,t);
  q.lineTo(l+r,t);q.quadraticCurveTo(l,t,l,t-r);q.lineTo(l,b+r);q.quadraticCurveTo(l,b,l+r,b);q.closePath();sheet.holes.push(q);
 }
 aperture(x,y,14.5,26,.18);
 for(const [start,pitch,n] of [[7.85,5.5,8],[-25.81,-4.22,7]])for(let j=0;j<n;j++){
  const v=start+pitch*j,h=n===8?3.76:3.22;
  aperture(-3.83,v,4.91,h,.4);aperture(j===0?1.19:2.1,v,j===0?2.86:4.68,h,.4);
 }
 for(const v of [4.95,7.98,-23.87,-26.87]){
  const q=new Gs();q.absarc(5.42,v,.73,0,Math.PI*2,false);sheet.holes.push(q);
  yt(g,0x2c4035,5.42,v,-87.95,.67,1.23,'z',12);
 }
 sl(g,new vs(sheet,{depth:1.12,curveSegments:4,bevelEnabled:false}),Qe,0,0,-88.56);
 for(const [a,b] of [[-44.23,-22.3],[3.75,50.52]])C(g,_e,-8.82,(a+b)*.5,-85.94,.78,b-a,3.44,.16);
 for(let j=0;j<3;j++){
  const v=y-6.56+j*6.56;
  C(g,Qe,-8.51,v,-89.37,.81,4.8,3.52,.2);
  C(g,Be,-7.93,v,-90.82,1.28,4.8,.64,.14);
 }
 // Bent ears run from the I/O shield onto the solder side of the PCB.
 for(const v of [7.8,-46.3]){
  netSheet(g,Qe,8.81,v,0,[[-87.75,-4.07],[-76.1,-4.07],[-74.75,-3],[-74.75,3],[-76.1,4.07],[-87.75,4.07]],[],[[-78,0,1.51]],.88,'x');
  yt(g,Be,9.39,v,-78,2.24,.24,'x');yt(g,Qe,9.59,v,-78,1.72,.43,'x');yt(g,We,9.82,v,-78,.81,.08,'x',6);
  yt(g,Be,7.73,v,-78,1.4,2.89,'x');
 }
 for(const d of xe){
  C(g,Be,x+(d<0?-5.18:6.51),y,d<0?-57:-65,d<0?.28:1.02,24.98,d<0?70:54,.08);
  C(g,_e,x+d*6.53,y,-90.7,.94,25.08,2.65,.24);
  C(g,Qe,x+.8,y+d*12.18,-57,12.24,.81,70,.29);
  C(g,_e,x,y+d*12.38,-90.7,13.74,.86,2.65,.21);
  if(d<0)C(g,Be,x-5.82,y,-90.7,1.12,24.98,2.65,.1);
  C(g,We,x+(d<0?-5.04:5.83),y,-64,d<0?.14:.58,22.8,47);
  C(g,an,x+d*5.84,y,-90,.35,20.8,3);
  for(let k=0;k<6;k++)C(g,Be,x+d*7.08,y-10+k*4,-90.1,.29,2.8,3.65);
  // The side shoulders bear on the cage. The paddle never bottoms in the socket.
  C(g,Be,x+.38,y+d*11.34,z+cxStop+1,5.6,.9,2);
  const flap=Xe(g,x-.03,y+d*11.8,z+cxStop-53.24);
  flap.userData.joint=true;flaps.push([d,flap]);
  netSheet(flap,Be,0,0,0,[[0,0],[2.74,-d*.44],[2.74,-d*.31],[0,d*.13]],[],[],2.2,'x');
 }
 C(g,Qe,x+.8,y,-22.22,12.24,24.82,.44);
 const s=Xe(g,x+cxPaddle,y,z+cxStop);
 C(s,ps,.875,0,9.99,8.45,21.64,8.96,.19);
 C(s,ps,0,0,4.91,4.3,20.75,1.2);
 for(const d of xe){
  C(s,ps,5.745,d*8.35,10.1,1.29,2.95,8.65);
  C(s,ps,0,d*9.905,2.205,4.3,.94,4.21);
  C(s,ps,d*1.625,0,2.205,1.05,18.87,4.21);
  // 1.20 mm slot, 0.50 mm lead-in and two staggered 30-way spring combs.
  const leaf=[[1.12,.62],[.74,1.05],[.58,1.51],[.535,1.81],[.535,1.89],[.63,2.44],[1.12,4.17],[1.22,4.17],[.73,2.41],[.64,1.85],[.68,1.54],[.83,1.1],[1.22,.62]];
  for(let j=0;j<30;j++){
   const u=cxPinY(d,j);
   netSheet(s,Ns,0,u,0,leaf.map(([a,b])=>[d*a,b]),[],[],.22,'y');
   if(j<29)netSheet(s,ps,0,u+.3,0,[[d*.6,.6],[d*1.1,.1],[d*1.1,4.31],[d*.6,4.31]],[],[],.31,'y');
  }
 }
 const [sx,sy,sz]=cxBolt;
 // Open retention slot and a second relief at the side of the bent flange.
 const lip=[[-8.3,-4.45],[-2,-4.45],[-2,0],[-1.85,.77],[-1.41,1.41],[-.77,1.85],[0,2],[.77,1.85],[1.41,1.41],[1.85,.77],[2,0],[2,-4.45],[8.26,-4.45],[9.21,-3.55],[9.21,-2.55],[5.81,-2.55],[5.28,-2.28],[5.08,-1.76],[5.08,-.3],[5.34,.31],[5.91,.5],[9.21,.5],[9.21,4.56],[-9.21,4.56],[-9.21,-3.55]];
 netSheet(g,_e,sx,sy-1.15,sz,lip,[],[],1.1,'y');
 for(const d of xe)C(g,Be,d*7.75,54.85,sz+3.35,2,4.38,.85);
}
function connectX7(edge,vent){
 const g=new Oe();g.position.set(slotsX[5]-7.6,108,-276);
 cxCircuit(g);xh(g,edge,7.6,0);cxShield(g);cxCooler(g);
 return g;
}
// Paint both faces on the routed laminate itself. Keeping the ports, holes
// and 4C+ keyways in one outline prevents a rectangular decal spanning air.
function aiomLaminate(g,shape,holes){
 const skin=hi(80,240,9,p=>{
  p.fillStyle='#bf9c5f';p.fillRect(0,0,80,240);
  for(const d of xe){
   const top=d>0;
   p.save();p.translate(40,top?60:180);p.scale(d,1);
   const rect=(x,z,w,h,c)=>{p.fillStyle=c;p.fillRect(x-w/2,z-h/2,w,h)};
   const dot=(x,z,r,c)=>{p.fillStyle=c;p.beginPath();p.arc(x,z,r,0,Math.PI*2);p.fill()};
   const line=(x,z,w,h)=>{p.lineWidth=.13;p.strokeStyle='#dae8cd';p.strokeRect(x-w/2,z-h/2,w,h)};
   const mark=(x,z,s,h=1,c='#ebefdf')=>{
    p.save();p.translate(x,z);p.scale(d,1);p.fillStyle=c;
    p.font='bold '+h+'px monospace';p.textAlign='center';p.textBaseline='middle';p.fillText(s,0,0);p.restore();
   };
   const via=(x,z,r=.18)=>{dot(x,z,r+.082,'#4c8867');dot(x,z,r,'#0e412e')};
   rect(0,0,78,117,top?'#105b3f':'#125e43');
   // Short paired fan-outs and via fields. No component or trace in the
   // 7 mm keep-out ahead of the white GF1 line on either side.
   for(let i=0;i<45;i++){
    const x=(i-22)*1.36,a=-15+Math.abs(i-22)*.41,b=19+Math.abs(i-22)*.34;
    for(const s of xe){
     p.strokeStyle=i%3?'#1a674b':'#0e5239';p.lineWidth=.16;
     p.beginPath();p.moveTo(x+s*.18,-33);p.lineTo(x+s*.18,a-6);
     p.lineTo(x*.61+s*.18,a-6+Math.abs(x*.39));p.lineTo(x*.61+s*.18,b);
     p.lineTo(x+s*.18,b+Math.abs(x*.39));p.lineTo(x+s*.18,47.4);p.stroke();
    }
   }
   for(let i=0;i<300;i++){
    const x=-33+(i*13.16+i%5*.09)%66,z=-36+(i*4.29+i%13*.04)%82;
    if((top||Math.abs(x)>14||Math.abs(z)>14)&&!(top&&z>43&&Math.abs(x)<12))via(x,z,.117);
   }
   for(const [x,z,r] of holes){dot(x,z,r+.87,'#b89451');dot(x,z,r+.52,'#d7b874')}
   rect(0,50.2,68.6,.14,'#dbe9d0');
   for(const [a,b,x0,n,first] of aiomBanks){
    for(const k of [0,n-1]){
     const pin=(first?'':'O')+(top?'B':'A')+(first?first+k:k+1);
     mark(x0+.60*k+(k?-.48:.48),49.38,pin,1.13);
    }
   }
   mark(-2.65,48.05,'GF1',1.02);
   if(top){
    line(0,20.5,63.39,50.63);
    mark(0,19.6,'Intel E810-XXVAM2',2.25);
    mark(0,37.46,'SUPER   AOC-A25G-i2SM',2.91);mark(0,40.41,'DESIGNED IN USA    REV 1.00',1.61);
    mark(-27.46,-37.78,'JPAUX1',1.16);line(-27.46,-41.74,5.64,5.59);
    mark(-30.38,48.06,'J1',1.54);mark(26.25,47.52,'E810   REV 1.00',1.12);
    mark(.1,-6.41,'AOC-A25G-i2SM',1.74);
    for(const d of xe){
     for(const [x,z,t] of [[29,-30.1,'L4'],[25,-22,'U5'],[28,-15.98,'U6'],[23,-16.11,'C74'],[31.75,-9.94,'R63'],[24,-39.7,'Q3'],[27.5,-48.75,d>0?'LED1   LED3':'LED2   LED4']]){
      mark(d*x,z,t,.96);
     }
     for(const k of [0,1,2,3]){dot(31.4*d,46.41-k*1.42,.31,'#ddb95e');via(31.4*d,46.41-k*1.42,.136)}
    }
   }else{
    // Back of the controller, representative escape vias and bypass lands.
    for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
     if(Math.abs(i)+Math.abs(j)>13)continue;
     via(1.33*i,20.5+1.33*j,.185);
     if(!(j%2)&&i%2)rect(1.33*i+.64,20.5+1.33*j,.57,.88,'#699477');
    }
    for(const [x,z,n,m] of [[-29,-26,6,5],[-16,-26,7,4],[5,-26,6,4],[21,-26,4,5],[-17,17,7,3],[5,17,5,3],[-28,29,5,3],[14,29,7,2],[19,37,5,4],[-8,36,6,3]]){
     for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const u=x+i*2.13,v=z+1.56*j;
      for(const s of xe)rect(u+.53*s,v,.56,.71,'#adab91');
      if((i+j)%3)rect(u,v,.79,.59,'#644c32');else via(u,v+.55);
     }
    }
    line(-16,-42,25.8,9);mark(-16,-42,'AOC-A25G-i2SM',1.92);
    mark(-16,-38.7,'REV.1.00',1.09);mark(-6,30.9,'94V-0',2.12);
    for(const [x,z,t] of [[-23,-28,'C12'],[-4,-27.6,'C13'],[11,-27.6,'C14'],[-20,20,'C46'],[3,22,'C49'],[14,36,'C68'],[-25,35,'R27']])mark(x,z,t);
   }
   for(const [i,[x]] of sfpPorts.entries()){
    line(x,-35.78,15.16,43.4);mark(x,-11.31,'SFP'+(i+1)+'  J'+(3+i),1.35);
   }
   p.restore();
  }
 });
 skin.polygonOffset=false;skin.metalness=.115;skin.roughness=.57;
 const core=netSheet(g,skin,0,-3,0,shape,[],holes,1.57,'y');
 const {position,normal,uv}=core.geometry.attributes;
 for(let i=0;i<position.count;i++){
  const d=-Math.sign(normal.getZ(i));
  if(Math.abs(normal.getZ(i))<.5)uv.setXY(i,.003,.005);
  else uv.setXY(i,(40+d*position.getX(i))/80,1-((d>0?60:180)+position.getY(i))/240);
 }
}
// The screw sits on a separate ear outboard of the PCB, as on BKT-0166L.
const aiomBoltX=-42.79;
function aiomGuides(frame,g,gold){
 const spring=kt(0xc4bd9d,.62,.36);
 for(const d of xe){
  // Flared entrance, rolled outer flange and separate bearing lands.
  const x=-18+d*38.2;
  for(const s of xe){
   const path=[[-363.50,1.43],[-361.06,.96],[-252.64,.96],[-251.4,1.12],[-251.4,2.25],[-363.50,2.25]];
   netSheet(frame,Ce,x,10.7,0,path.map(([z,h])=>[z,s*h]),[],[],4.8,'x');
   for(const z of [-348,-304,-267]){
    const leaf=[[-5,.975],[-3.6,.975],[-.7,.825],[.7,.825],[3.6,.975],[5,.975],[5,1.09],[3.6,1.09],[.7,.941],[-.7,.941],[-3.6,1.09],[-5,1.09]];
    netSheet(frame,spring,-18+d*36.66,10.7,z,leaf.map(([u,h])=>[u,s*h]),[],[],.91,'x');
   }
   const rail=[[34.62,-56.4],[37.64,-56.4],[37.64,23.75],[35.03,23.75],[35.03,27.75],[37.64,27.75],[37.64,54.38],[36.06,57.1],[34.62,57.1],[34.62,-47.69],[35.47,-48.54],[35.65,-49.75],[35.47,-50.96],[34.62,-51.81]];
   netSheet(g,gold,0,-3+s*.805,0,rail.map(([u,z])=>[u*d,z]),[],[],.04,'y');
   for(let k=0;k<19;k++){
    const z=-54+k*6.05;
    if(z<23.6||z>27.9)yt(g,0x79542c,d*(k%2?35.22:36.95),-3+s*.818,z,.146,.014,'y',8);
   }
  }
  C(frame,Be,-18+d*39.3,12.2,-307.45,1.7,7.6,112.1);
  for(const z of [-353,-309,-261]){
   // Carry the guides to the chassis floor under the three visible fixings.
   const foot=[[-5.1,1.8],[5.1,1.8],[5.1,2.48],[3.65,2.48],[2.14,8.4],[-2.14,8.4],[-3.65,2.48],[-5.1,2.48]];
   netSheet(frame,Be,-18+d*39.3,0,z,foot,[],[],1.62,'x');
   C(frame,Ce,-18+d*39.31,16.05,z,1.62,.18,3.5,.07);
   C(frame,Be,-18+d*39.31,16.16,z,.42,.08,1.96);
  }
 }
}
// AOC-A25G-i2SM, manual rev 1.1 pp.12–16. Coordinates in mm. With the
// components up and rear edge at -Z, J3 / SFP1 is on the +X side.
const sfpPorts=[[12.7,2.795,-63.1],[-12.7,2.795,-63.1]];
const sfpFace=-13.05;
function sfpCage(card,x,y,z,j){
 const g=Xe(card,x,y,z),nickel=kt(0xbfc6c6,.76,.32),tin=kt(0xd9dcd9,.74,.31);
 const top=[[-7.29,-.4],[-6.95,-.74],[6.95,-.74],[7.29,-.4],[7.29,49.1],[-7.29,49.1]];
 const holes=[];
 for(let i=0;i<5;i++)for(let k=-1;k<=1;k++)holes.push([k*4.15,16.75+6*i+(k?1.4:-1.4),1.015]);
 // Pierced lid, sheet return, stamped latch windows and folded seam.
 netSheet(g,nickel,0,4.78,0,top,[[-4.39,6.46,2.8,1.31],[4.39,6.46,2.8,1.31]],holes,.38,'y');
 netSheet(g,nickel,0,-4.795,0,top,[[0,2.43,4.76,5.77]],[],.39,'y');
 for(const d of xe){
  const side=[[-.28,-4.61],[48.87,-4.61],[49.16,-4.36],[49.16,4.62],[-.28,4.62]];
  netSheet(g,nickel,d*7.144,0,0,side,[[17,-1.4,3.42,1.47],[37,1.25,2.72,1.37]],[],.39,'x');
  for(const [v,w] of [[17,-1.4],[37,1.25]]){
   C(g,tin,d*7.39,w-.09,v+.11,.23,.83,2.22).rotation.y=-d*.13;
  }
  C(g,tin,7.16*d,0,-.45,.54,9.1,.32,.075);
  for(const v of [8,15.5,26,35.75,46.7]){
   C(g,nickel,d*7.12,-5.87,v,.36,2.80,1.08);
   yt(g,Ce,d*7.12,-6.78,v,.69,.4,'y',10);
  }
  // Front gasket has individual sprung fingers, with real gaps to the bezel.
  const profile=[[.03,0],[.53,.38],[1.63,.79],[2.44,.94],[3.68,.81],[4.19,.45],[4.43,.06],[4.38,-.04],[4.1,.17],[3.60,.57],[2.45,.7],[1.69,.57],[.61,.17],[.12,-.18]];
  for(let k=-2;k<=2;k++)netSheet(g,tin,2.73*k,d*4.96,0,profile.map(([v,w])=>[v,d*w]),[],[],2.49,'x');
  for(let k=-1;k<=1;k++)netSheet(g,tin,d*7.3,2.87*k,0,profile.map(([v,w])=>[d*w,v]),[],[],2.6,'y');
 }
 // 20-contact receptacle. The SFP paddle enters a real central slot.
 C(g,In,0,0,46.52,13.85,9.1,4.86,.28);
 for(const d of xe){
  C(g,In,0,d*2.65,42.23,13.75,3.89,4.24,.16);
  C(g,Pe,d*6.01,0,42.17,1.6,2.18,4.21,.12);
  for(let i=0;i<10;i++){
   const u=(i-4.5)*.8;
   const leaf=[[40.31,1.13],[41.79,.545],[42.41,.548],[43.35,.81],[44.01,.83],[44.01,1.12],[43.3,1.08],[42.39,.79],[41.82,.79],[40.31,1.32]];
   netSheet(g,Ns,u,0,0,leaf.map(([v,w])=>[v,d*w]),[],[],.355,'x');
   C(g,tin,u,-4.83,48.5+d*1.57,.38,.38,1.9);
  }
 }
 C(g,Be,0,.14,49.16,14.38,8.78,.43,.1);
 // Laser-cut spring tongue, with a pocket for the module's locking tooth.
 netSheet(g,Ce,0,-4.795,0,[[-2.13,.07],[2.13,.07],[2.36,5.42],[-2.36,5.42]],[[0,2.43,3.2,2.55]],[],.26,'y');
 for(const d of xe){
  const u=x+d*4.18;
  C(card,Be,u,-4.16,-55.41,2.56,.94,2.34,.11);
  C(card,kt(d>0?0x677854:0x867c43,.21,.29),u,-4.46,-57.29,1.9,1.40,3.65,.2);
  C(card,kt(d>0?0x95a681:0xb0a56c,.28,.25),u,-4.50,-59.05,1.62,1.11,.35,.14);
 }
 Nn(card,String(j+1),'#142430',x,-4.63,-59.065,2.72,3.04,'rear');
}
function sfpBoard(g,fin,gold,pins){
 const tinned=kt(0xc9c5b5,.64,.35),ceramic=kt(0xa47345,.24,.49);
 // The long aluminium extrusion has two transverse grooves. Corner cutouts
 // in the fins allow all four loaded push-pins to be fitted from above.
 C(g,In,0,-1.57,20.5,21.7,1.29,21.7,.24);
 netSheet(g,kt(0xa4adb0,.71,.4),0,.035,20.5,[[-31.5,-25.1],[31.5,-25.1],[31.5,25.1],[-31.5,25.1]],[],pins.map(([x,z,r])=>[x,z-20.5,r]),1.92,'y');
 for(let i=0;i<28;i++){
  const x=(i-13.5)*2.28;
  for(let [a,b] of [[-4.6,6.7],[7.92,33.17],[34.39,45.6]]){
   if(Math.abs(x)>21.8&&Math.abs(x)<29.6){if(a<0)a=4.71;if(b>35)b=36.29}
   C(g,fin,x,4.25,(a+b)/2,.67,6.51,b-a,.09);
  }
 }
 for(const [x,z] of pins){
  yt(g,Be,x,1.24,z,1.09,10.37);yt(g,Qe,x,1.18,z,2.68,.37);
  const coil=[];
  for(let i=0;i<=48;i++){const a=i*Math.PI/8;coil.push([x+2.01*Math.cos(a),1.48+i*.099,z+2.01*Math.sin(a)])}
  tube(g,coil,0xb7ab92,.237,70);
  yt(g,In,x,6.96,z,2.76,1.29,'y',24);yt(g,Pe,x,7.62,z,2.34,.14,'y',24);
  yt(g,Be,x,-3.98,z,1.66,.39);
  for(const d of xe){
   const barb=[[.145,-5.44],[.84,-5.44],[1.44,-4.36],[1.44,-4.18],[.96,-4.18],[.96,-3.8],[.145,-3.8]];
   netSheet(g,In,x,0,z,barb.map(([u,v])=>[d*u,v]),[],[],1.27);
  }
 }
 // VRMs and EEPROM lie beside the cages, clear of the two guide lands.
 for(const d of xe){
  for(const [x,z,w,h,n] of [[26.2,-24.6,4.21,4.72,7],[27.9,-12.7,3.53,4.08,4],[23.9,-42.2,2.16,2.8,3]]){
   C(g,In,x*d,-1.56,z,w,1.3,h,.12);
   for(let i=0;i<n;i++)for(const u of xe)C(g,tinned,d*x+u*(w/2+.31),-1.97,z+(i-(n-1)/2)*h/n,.73,.48,.28);
   yt(g,Ce,d*x-w*.32,-.89,z-h*.28,.22,.04,'y',8);
  }
  C(g,Be,d*26.35,.033,-32.16,5.72,4.45,5.8,.38);
  Nn(g,'2R2','#ccccbf',d*26.35,2.29,-32.16,4.42,1.8,'top');
  for(const [x,z,n,dx,dz] of [[23.1,-19.91,6,1.51,0],[31.7,-35.45,7,0,1.84],[22.56,-36.58,5,1.7,0],[22.2,-28.8,4,0,1.95],[2.65,-31.6,8,0,2],[23.07,-9.37,6,1.65,0]]){
   for(let j=0;j<n;j++){
    const u=d*(x+j*dx),v=z+j*dz;
    C(g,j%4?ceramic:In,u,-1.79,v,.76,.85,.96);
    for(const s of xe)C(g,tinned,u,-1.79,v+.62*s,.76,.85,.32);
   }
  }
  for(let k=0;k<14;k++)for(const row of [0,1]){
   const u=(k-6.5)*2.35,v=20.5+d*(row?13.3:5.84);
   C(g,ceramic,u,-4.035,v,.96,.5,.58);
   for(const a of xe)C(g,tinned,u+a*.59,-4.035,v,.30,.5,.58);
  }
 }
 // Auxiliary jumper next to J4, as shown in the manufacturer's board view.
 C(g,In,-27.46,-1.27,-41.74,5.16,1.87,5.19,.13);
 for(const u of xe)for(const v of xe){
  C(g,gold,-27.46+u*1.27,.97,-41.74+v*1.27,.56,6.25,.56);
  yt(g,tinned,-27.46+u*1.27,-3.9,-41.74+v*1.27,.62,.23,'y',10);
 }
 C(g,kt(0x293c52,.17,.51),-27.46,1.63,-43.01,5.06,4.56,2.49,.15);
 for(let i=0;i<3;i++){
  const u=25+i*1.95;
  yt(g,gold,u,-2.16,-51.97,.65,.11,'y',10);
  yt(g,Be,u,-2.093,-51.97,.33,.03,'y',10);
 }
}

function rearAIOM(parts,frame){
 const g=makePart(parts,'ocp-1',-18,13.7,-307.5);
 const gold=kt(0xe0af51,.59,.34),fin=kt(0xc6caca,.73,.36);
 // SFP cages sit on the PCB. The full nose bears four LED light pipes.
 const shape=[[-38,-56.5],[-37,-57.5],[37,-57.5],[38,-56.5],[38,24],[35.25,24],[35.25,27.5],[38,27.5],[38,54.5],[36.268,57.5],[34.2375,57.5],[34.2375,51.35],[31.7375,51.35]];
 const fr4=kt(0xd2b777,.07,.52);
 for(let j=3;j>=0;j--){
  const [a,b,x0,n,first]=aiomBanks[j];
  shape.push([b,56.75],[b-.13,56.88],[a+.13,56.88],[a,56.75]);
  if(j){
   const r=(a-aiomBanks[j-1][1])/2;
   for(let k=0;k<=10;k++){const t=k*Math.PI/10;shape.push([a-r+r*Math.cos(t),50.50+r-r*Math.sin(t)])}
  }
  // 0.75 mm clipped corners and a 0.62 mm, 30 degree bevel on each face.
  const tip=netSheet(g,fr4,0,-3,0,[[a+.13,56.88],[a+.75,57.5],[b-.75,57.5],[b-.13,56.88]],[],[],1.57,'y');
  const pos=tip.geometry.attributes.position;
  for(let k=0;k<pos.count;k++)if(pos.getY(k)>57.49)pos.setZ(k,pos.getZ(k)>.785?1.212:.358);
  tip.geometry.computeVertexNormals();
  for(let k=0;k<n;k++)for(const d of xe){
   const early=aiomEarly(first,k,d);
   const len=early?2.12:1.72;
   C(g,gold,x0+.60*k,-3+d*.8075,54.5+len/2,.38,.045,len);
  }
 }
 shape.push([-31.7375,51.35],[-34.2375,51.35],[-34.2375,57.5],[-36.268,57.5],[-38,54.5],[-38,27.5],[-35.25,27.5],[-35.25,24],[-38,24]);
 const pins=xe.flatMap(d=>[0,41].map(z=>[26.19*d,z,1.31]));
 const mount=xe.map(d=>[33.98*d,-49.75,1.21]);
 aiomLaminate(g,shape,[...pins,...mount]);aiomGuides(frame,g,gold);
 sfpBoard(g,fin,gold,pins);
 const holes=[];
 for(const [x,y] of sfpPorts){
  holes.push([x,y,15.22,10.24]);
  for(const d of xe)holes.push([x+d*4.18,-4.46,2.11,1.72]);
 }
 for(const x of [-30.52,-27.09,-23.66,-2,2,23.66,27.09,30.52])for(let k=0;k<4;k++)holes.push([x,5.22-k*3.42,2.24,2.26]);
 netSheet(g,Qe,0,0,-58.25,[[-40,-7.6],[-39.1,-8.5],[39.1,-8.5],[40,-7.6],[40,7.6],[39.1,8.5],[-39.1,8.5],[-40,7.6]],holes,[],1.5);
 // The ear stops at the shield face, 0.2 mm short of the inset panel.
 netSheet(g,Qe,0,0,-58.35,[[-40,-4.73],[-44.42,-4.73],[-45.33,-3.82],[-45.33,3.82],[-44.42,4.73],[-40,4.73]],[],[[aiomBoltX,0,1.81]],1.30);
 // Grounded return flanges, folded ears and captive fasteners. Keep the
 // flanges behind the mouth of the fixed guide when the card is seated.
 for(const d of xe){
  const x=d*33.98;
  C(g,Qe,x,-4.225,-50.84,3.28,.8,13.32,.22);
  yt(g,Ce,x,-3.21,-49.75,1.075,3.33,'y',14);
  ds(g,x,-1.32,-49.75,1.30);
  const ear=d<0?[[31.73,-2.14],[36.27,-2.14],[36.27,4.75],[35.6,5.42],[31.73,5.42]]:[[33.22,-2.14],[35.53,-2.14],[35.53,4.75],[34.84,5.42],[33.22,5.42]];
  netSheet(g,Qe,0,0,-56.87,ear.map(([u,v])=>[u*d,v]),[],[],1.26);
 }
 // Thirteen bowed EMI fingers, with a rolled nose and a narrow slit
 // between neighbours, as seen from the component side of BKT-0166L.
 const shield=[[-58.46,8.22],[-57.66,8.84],[-56.50,9.03],[-54.82,8.96],[-53.33,8.48],[-51.8,7.96],[-50.97,7.84],[-50.54,7.89],[-50.54,7.53],[-51.06,7.475],[-51.92,7.61],[-53.5,8.10],[-54.85,8.54],[-56.50,8.62],[-57.52,8.43],[-58.07,7.93]];
 for(let j=0;j<13;j++){
  const x=(j-6)*5.19;
  netSheet(g,fin,x,0,0,shield.map(([u,v])=>[u,v+.39*(1-Ze(v,7.475,9.03))]),[],[],4.88,'x');
 }
 // Folded pull tab opposite the captive thumb screw.
 C(g,In,39.33,.15,-65.15,1.31,9.27,13.7,.45);
 C(g,Pe,39.3,.15,-71.83,3.45,10.4,1.53,.45);
 for(const d of xe)C(g,Pe,38.63,.15+d*3.91,-65.15,1.4,1.06,12.63,.22);
 for(const [j,[x,y,z]] of sfpPorts.entries())sfpCage(g,x,y,z,j);
}
// Off-machine cable runs continue outside the service area. Keep the full
// diameter at the boot and soften only the remote end of each displayed run.
const deskCordEnds=[];
function externalLead(parent,geom,material,fade=.74){
 const {tubularSegments:n,radialSegments:r}=geom.parameters;
 const rgba=new Float32Array(4*(n+1)*(r+1)).fill(1);
 for(let k=0;k<=n;k++){
  const opacity=1-Ze(k/n,fade,1);
  for(let j=0;j<=r;j++)rgba[4*(k*(r+1)+j)+3]=opacity;
 }
 geom.setAttribute('color',new Fe(rgba,4));
 // The bench shows only the near end of an external lead. In the sorting
 // view end the illustration before the neighbouring parts on the mat.
 const colour=geom.attributes.color,home=rgba.slice(),length=geom.parameters.path.getLength();
 let clipped=false;
 deskCordEnds.push(active=>{
   if(active===clipped)return;clipped=active;
   if(!active)colour.array.set(home);
   else for(let k=0;k<=n;k++){
    const alpha=1-Ze(length*k/n,25,78);
    for(let j=0;j<=r;j++)colour.array[4*(k*(r+1)+j)+3]=alpha;
   }
   colour.needsUpdate=true;
 });
 const coat=material.clone();coat.transparent=true;coat.vertexColors=true;coat.depthWrite=false;
 const lead=sl(parent,geom,coat,0,0,0);lead.userData.joint=true;
 // The flexible cable is a separate surface, never a grip or release catch.
 lead.userData.control='';lead.userData.rackTail=true;return lead;
}
function osfpLead(frame,nic){
 const [x,y,z]=cxPort,pos=nic.position;
 let travel=0,release=0;
 function latch(){
  const open=Ze(travel+release,0,.19)*(1-Ze(travel,5.5,6.15));
  for(const [d,flap] of cxCatches.get(nic)||[])flap.rotation.x=-d*.09*open;
 }
 const p=joint(frame,'nic-1/plug',pos.x+x,pos.y+y,pos.z+z,(g,t)=>{
  const pull=Ze(t,0,.68),aside=Ze(t,.68,1);
  travel=123*pull;latch();
  g.position.z-=travel;g.position.x-=17*aside;shapeLead(pull,aside);
 },[-4.62,1.35,-21.8]);
 // 400G flat-top DAC. Keep the hidden shank sized to the training cage and stroke.
 const shell=kt(0xc3c8ca,.63,.37),boot=kt(0x20232a,.08,.54),jacket=kt(0x262b32,.08,.54);
 const sleeve=kt(0x181b21,.08,.54),gold=kt(0xdcb564,.63,.37);
 const blue=kt(0x1085b8,.1,.46),rib=kt(0x2b9ac6,.1,.46);
 blue.userData.dacLoop='frame';rib.userData.dacLoop='rib';
 const B=cxStop;
 C(p,Be,0,0,(B-12.24)/2,.45,22.26,B+12.24);
 for(const d of xe){
  C(p,shell,d*2.405,0,(B-12.24)/2,4.69,22.58,B+12.24,.26);
  C(p,Be,d*2.5,0,-1.58,4.92,22.66,.63,.14);
  C(p,Qe,d*2.55,0,-7.17,5.04,22.64,10.56,.36);
  C(p,Ce,0,d*11.294,1.9,6.28,.09,26.6);
  yt(p,Be,5.09,d*8.35,-6.88,1.49,.12,'x');
  yt(p,_e,5.18,d*8.35,-6.88,1.18,.11,'x');
  for(const u of xe)C(p,Ce,5.25,d*8.35,-6.88,.05,u>0?.32:1.46,u>0?1.46:.32);
 }
 // The broad face bears on the heat sink above the cage.
 for(const d of xe){
  C(p,Be,-4.77,d*9.08,21.67,.09,.19,37.62);
  C(p,Be,-4.77,0,21.67+d*18.72,.09,17.97,.18);
  yt(p,Be,-4.765,9.36*d,43.08,.84,.08,'x',12);
  yt(p,_e,-4.822,9.36*d,43.08,.49,.046,'x',12);
 }
 // RHS guard lips and 1 mm card, 3.9 mm from the lower shell.
 C(p,We,0,0,B-.03,8.47,21.7,.16);
 netSheet(p,shell,-4.25,0,B,[[-.3,-11.24],[4.51,-11.24],[4.91,-10.84],[4.91,10.84],[4.51,11.24],[-.3,11.24]],[],[[2.7,-9.94,.62],[2.7,9.94,.62]],1,'x');
 netSheet(p,shell,4.25,0,B,[[-.3,-8.125],[3.52,-8.125],[3.92,-7.725],[3.92,7.725],[3.52,8.125],[-.3,8.125]],[],[[2.62,-5.6,.75],[2.62,5.6,.75]],1,'x');
 netSheet(p,kt(0x185642,.08,.54),cxPaddle,0,B,[[-.2,-9.385],[3.8,-9.385],[3.8,9.385],[-.2,9.385]],[],[],1,'x');
 const bevel=netSheet(p,kt(0xc2a668,.08,.6),cxPaddle,0,B,[[3.8,-9.385],[3.85,-9.385],[4.10,-9.135],[4.10,9.135],[3.85,9.385],[3.8,9.385]],[],[],1,'x');
 const edge=bevel.geometry.attributes.position;
 for(let i=0;i<edge.count;i++)edge.setZ(i,edge.getZ(i)+(edge.getZ(i)>.5?-1:1)*(edge.getX(i)-3.8));
 bevel.geometry.computeVertexNormals();
 // Each pair of Vcc pins (15/16 and 45/46) wipes one continuous 0.98 mm land.
 for(const d of xe){
  for(let j=0;j<30;j++){
   if(j===15)continue;
   const power=j===14,ground=(j<13&&j%3===0)||(j>16&&j%3===2);
   const a=1.05,b=4.1-(ground?.55:power?.85:1.4);
   C(p,gold,cxPaddle+d*.5175,cxPinY(d,power?14.5:j),B+(a+b)/2,.035,power?.98:.38,b-a);
  }
  C(p,Qe,d*4.745,0,B-1.23,.09,20,.34);
 }
 const label=hi(29,14,12,c=>{
  c.fillStyle='#efefe9';c.fillRect(0,0,29,14);c.fillStyle='#262d32';
  c.font='bold 3.08px sans-serif';c.fillText('OSFP   400G',1.5,4.1);
  c.font='2.1px monospace';c.fillText('PASSIVE DAC  30AWG',1.5,7.21);
  for(let i=0;i<55;i++)c.fillRect(1.6+i*.47,8.73,.13+(i*19%7)*.039,3.87);
 });
 Le(p,label,4.769,0,24.17,29,14,'right');
 // A stamped sliding latch on each edge is folded up to meet the pull loop.
 const q=joint(p,'nic-1/tab',-6.4,0,-13,(g,t)=>{
  // Hold the loop through the axial stroke, then let it return as the lead moves aside.
  release=4.5*(joints.get('nic-1/plug').target?Ze(t,0,.22):t);
  g.position.z-=release;latch();
 },[-1.05,0,-33.7]);
 for(const d of xe){
  netSheet(q,_e,0,d*11.415,0,[[.71,-.91],[8.87,-.91],[8.87,20.9],[8.12,22.4],[4.43,22.4],[3.81,20.9],[3.81,2.63],[.71,2.63]],[[6.37,14.3,2.53,4.5]],[],.23,'y');
  C(q,blue,.42,d*10.42,.53,1.79,2.35,4.98,.48);
  C(q,blue,.22,d*10.07,-1.64,1.53,2.67,4.81,.42);
 }
 const loop=new Zs(),hole=new Gs();
 function rounded(s,l,r,h,a){
  s.moveTo(l+a,-h);s.lineTo(r-a,-h);s.quadraticCurveTo(r,-h,r,-h+a);
  s.lineTo(r,h-a);s.quadraticCurveTo(r,h,r-a,h);s.lineTo(l+a,h);
  s.quadraticCurveTo(l,h,l,h-a);s.lineTo(l,-h+a);s.quadraticCurveTo(l,-h,l+a,-h);
 }
 rounded(loop,-36.8,1.85,11.12,3.94);rounded(hole,-24.55,-1.83,8.21,2.66);
 loop.holes.push(hole);
 const strap=new vs(loop,{depth:1.06,bevelEnabled:true,bevelSize:.2,bevelThickness:.2,bevelSegments:2,curveSegments:5});
 sl(q,strap,blue,.53,0,0).rotation.y=-Math.PI/2;
 for(let i=0;i<6;i++)C(q,rib,-.845,0,-26.9-i*1.58,.38,16.38,1.01,.17);
 // Single continuous moulding, drafted from a rounded rectangle into a round ferrule.
 const profile=[[12.26,4.79,9.21,1.81],[12.66,4.97,9.47,2.04],[15.7,4.97,9.47,2.04],
  [16.2,4.93,9.23,2.26],[19.44,4.81,6.26,3.27],[22.78,4.7,4.81,4.57],
  [27.28,4.53,4.53,4.53],[31.9,4.25,4.25,4.25],[32.48,4.03,4.03,4.03]];
 const v=[],idx=[],count=20;
 for(const [k,[a,w,h,r]] of profile.entries())for(let j=0;j<count;j++){
  const side=Math.floor(j/5),fraction=r===w?(j%5+.5)/5:(j%5)/4;
  const u=(side+fraction)*Math.PI/2,i=k*count+j,b=k*count+(j+1)%count;
  v.push((side===0||side===3?w-r:r-w)+r*Math.cos(u),(side<2?h-r:r-h)+r*Math.sin(u),-a);
  if(k)idx.push(i-count,i,b,b,b-count,i-count);
 }
 const tail=new Ye();tail.setAttribute('position',new Fe(new Float32Array(v),3));tail.setIndex(idx);tail.computeVertexNormals();
 sl(p,tail,boot,0,0,0);
 yt(p,boot,0,0,-32.46,4.04,.11,'z',20);
 yt(p,sleeve,0,0,-37.92,3.91,11.24,'z',20);
 yt(p,boot,0,0,-46.22,4.16,10.92,'z',20);
 for(const z of [-41.17,-51.25])yt(p,sleeve,0,0,z,4.21,.47,'z',20);
 const wrap=hi(23,10,12,c=>{
  c.fillStyle='#e3e4de';c.fillRect(0,0,23,10);c.fillStyle='#242a31';c.textAlign='center';
  for(const u of [5.75,17.25]){
   c.font='bold 3.6px sans-serif';c.fillText('S6',u,4.59);
   c.font='1.87px monospace';c.fillText('400G',u,7.67);
  }
 });
 wrap.userData.dacWrap=true;
 yt(p,wrap,0,0,-58.36,3.72,10,'z',20);
 // 7.2 mm DAC. A straight ferrule, circular bend and tangent form a constant-length
 // run. The loose loop opens beyond the plug as the contact paddle clears the cage.
 const steps=82,sides=16,route=Array.from({length:steps+1},(_,i)=>new I(0,0,-38-5*i));
 const tubeGeo=new Zr(new Qa(route),steps,3.6,sides,false);
 externalLead(p,tubeGeo,jacket,.62);
 const posAttr=tubeGeo.attributes.position,norm=tubeGeo.attributes.normal;
 const ring=Array.from({length:sides+1},(_,i)=>[Math.cos(i*2*Math.PI/sides),Math.sin(i*2*Math.PI/sides)]);
 function shapeLead(pull,aside){
  const radius=190-49*pull,angle=1.43+.21*pull,elev=-.12-.056*aside;
  const ex=-Math.cos(elev),ey=Math.sin(elev);
  for(let i=0;i<=steps;i++){
   const d=5*i-30,straight=130,bend=Math.max(0,d-straight),a=Math.min(angle,bend/radius),s=Math.max(0,bend-radius*angle);
   const sn=Math.sin(a),cs=Math.cos(a),run=radius*(1-cs)+s*sn;
   const x=ex*run,y=ey*run,z=-68-Math.min(straight,d)-radius*sn-s*cs;
   for(let j=0;j<=sides;j++){
    const [u,v]=ring[j],l=i*(sides+1)+j;
    const nx=ey*u+ex*cs*v,ny=-ex*u+ey*cs*v,nz=sn*v;
    posAttr.setXYZ(l,x+3.6*nx,y+3.6*ny,z+3.6*nz);
    norm.setXYZ(l,nx,ny,nz);
   }
  }
  posAttr.needsUpdate=norm.needsUpdate=true;tubeGeo.computeBoundingBox();tubeGeo.computeBoundingSphere();
 }
 shapeLead(0,0);
}

// E25GSFP28SR-style SR transceiver. The card, its two cages, both optical
// transceivers and each duplex patch lead are separate mechanical assemblies.
function sfpTransceiver(frame,ocp,j){
 const [x,y,z]=sfpPorts[j],n=j+1,sign=j?-1:1,id='ocp-1/',pos=ocp.position;
 const metal=kt(0xd4d3c9,.71,.35),steel=kt(0xaaaead,.74,.29),brass=kt(0xe0b663,.62,.34);
 const bezel=kt(0x323438,.13,.49),abs=kt(0x191b20,.08,.62);
 const m=joint(frame,id+'optic'+n,pos.x+x,pos.y+y,pos.z+z,(g,t)=>{
  // First disengage the edge completely. Keep the connector on the cage
  // axis until the 43 mm paddle is fully outside the shield.
  g.position.z-=62*Ze(t,0,.91);
  g.position.x+=sign*5*Ze(t,.71,1);
  flexLatch();
 },[0,4.295,-5.5]);
 joints.get(id+'optic'+n).duration=.67;
 target(ocp,id+'cage'+n,x,y+4.73,z+.2);
 target(m,id+'jack'+n,0,-.37,sfpFace-.04);
 // Stamped upper and lower half shells leave room for the contact tongue.
 C(m,metal,0,0,19.32,13.45,8.51,39.4,.27);
 C(m,steel,0,0,-1.43,13.53,8.54,2.62,.15);
 for(const d of xe){
  C(m,Be,d*6.736,1.35,19.01,.035,.118,38.91);
  C(m,steel,d*6.11,4.24,20.35,.61,.11,36,.04);
  C(m,metal,0,d*3.96,39.45,12.66,.56,1.07,.13);
  C(m,bezel,0,d*2.02,39.08,12.14,2.99,.18);
  yt(m,steel,d*5.97,4.285,30.51,.58,.13,'y',12);
  for(const a of xe)C(m,Pe,d*5.97,4.36,30.51,.78,.026,.11).rotation.y=a*.785;
  // Ten lands per side, ground fingers touch first. The cap clears the receptacle.
  for(let i=0;i<10;i++){
   const tail=(d>0?[0,4,7,9]:[0,9]).includes(i)?43.61:43.08;
   C(m,brass,(i-4.5)*.8,d*.516,(39.46+tail)/2,.51,.032,tail-39.46);
  }
 }
 netSheet(m,kt(0x145640,.15,.56),0,0,0,[[-4.77,38.97],[-4.77,43.35],[-4.39,43.86],[4.39,43.86],[4.77,43.35],[4.77,38.97]],[],[],1,'y');
 const label=hi(33,10.7,18,c=>{
  c.fillStyle='#fafaf6';c.fillRect(0,0,33,10.7);
  c.fillStyle='#253744';c.font='bold 2.05px sans-serif';c.fillText('25GBASE-SR',1,2.78);
  c.fillStyle='#146176';c.fillText('SFP28',24.26,2.78);
  c.fillStyle='#1d2428';c.font='bold 1.23px monospace';
  c.fillText('850 nm  MMF   LC     CLASS 1 LASER',1,4.64);
  c.font='1.27px monospace';c.fillText('E25GSFP28SR       P'+n+'     DEMO',1,6.41);
  for(let i=0;i<79;i++)c.fillRect(1+i*.39,7.13,.08+((i*37+9*n)%7)*.036,2.52);
 });
 Le(m,label,0,4.279,19.58,33,10.7,'spine');
 // Duplex LC receptacle. The narrow centre post, guide rails, catch
 // windows and optical sleeves are hollow down to the end of each ferrule.
 const f=sfpFace;
 C(m,steel,0,-3.95,(f-2.6)/2,13.46,.69,-f-2.6,.11);
 C(m,metal,0,.23,(f-2.6)/2,.78,7.83,-f-2.6,.11);
 for(const d of xe){
  const u=3.125*d;
  C(m,metal,6.405*d,.24,(f-2.6)/2,.69,7.91,-f-2.6,.085);
  for(const s of xe){
   C(m,metal,u+s*1.975,3.53,(f-2.6)/2,1.43,1.39,-f-2.6,.09);
   C(m,bezel,u+s*2.535,-.46,-7.79,.261,5.9,10.42);
  }
  C(m,abs,u,-.36,-3.10,5.16,6.55,.73);
  const ring=Array.from({length:24},(_,k)=>[1.32*Math.cos(k*Math.PI/12),1.32*Math.sin(k*Math.PI/12)]);
  netSheet(m,steel,u,-.51,-4.57,ring,[],[[0,0,.69]],1.91);
  yt(m,0x212733,u,-.51,-3.59,.64,.152,'z',16);
  // The contact springs wrap the shoulder just outside the retaining cage.
  for(let i=0;i<4;i++){
   C(m,steel,d*6.72,-3.18+i*2.04,-2.69,.38,1.72,3.26,.12);
   const strip=[[-4.27,4.11],[-2.13,4.46],[-.72,4.46],[-.12,4.22],[-.12,4.06],[-2.06,4.20],[-4.19,3.94]];
   netSheet(m,metal,d*(.81+i*1.71),0,0,strip,[],[],1.44,'x');
  }
 }
 // A steel flip-down bale is pinned to the sides of the optical block.
 // Its cam lifts the locking tooth clear of the punched cage window.
 const tooth=Xe(m,0,-4.22,2.35);tooth.userData.joint=true;
 netSheet(tooth,steel,0,0,0,[[-.84,.19],[-.84,-.73],[-.51,-.92],[.97,-.02],[.97,.19]],[],[],2.46,'x');
 function flexLatch(){
  const travel=pos.z+z-m.position.z;
  const snap=Ze(travel,.38,1.47)*(1-Ze(travel,2.89,4.59));
  tooth.position.y=-4.22+.84*Math.max(snap,opening);
 }
 let opening=0;
 const bale=joint(m,id+'bail'+n,0,-2.67,-10.18,(g,t)=>{
  opening=Ze(t,.41,.95);g.rotation.x=-t*1.48;flexLatch();
 },[0,7.41,-2.44]);
 for(const d of xe){
  const path=[[.72,-.55],[1.06,.11],[.76,1.22],[-.68,5.6],[-1.49,7.55],[-3.65,7.55],[-3.75,6.46],[-2.06,1.13],[-1.39,-.26],[-.5,-.71]];
  netSheet(bale,metal,d*6.91,0,0,path,[],[[0,.29,.52]],.4,'x');
  yt(m,steel,d*6.915,-2.38,-10.18,.48,.79,'x',14);
  yt(m,Ce,d*7.31,-2.38,-10.18,.31,.08,'x',12);
  yt(bale,steel,d*6.77,7.18,-2.43,.43,2.38,'z',12);
  // TX and RX arrowheads are stamped into the two ends of the bale.
  netSheet(bale,kt(0xf9edc0,.24,.37),d*3.125,7.615,-2.45,[[-1.2,d*.66],[1.2,d*.66],[0,-d*.88]],[],[],.04,'y');
 }
 C(bale,kt(0xb4b09c,.66,.32),0,7.19,-2.43,13.65,.80,2.58,.18);
 yt(bale,Ce,0,7.61,-2.43,.355,.07,'y',16);
 C(bale,steel,0,7.07,-3.67,12.9,.38,.32,.09);
 // The dust plug protects both bores during transfer. Remove before LC insertion.
 const cap=Xe(m,0,-.17,f);cap.userData.joint=true;cap.userData.control='';
 for(const d of xe)C(cap,abs,d*3.125,0,1.27,4.57,5.57,3.06,.33);
 C(cap,abs,0,0,-.48,11.84,5.89,1.23,.39);
 for(const d of xe)C(cap,bezel,4.3*d,0,-1.09,1.59,4.77,.17,.08);
 Nn(cap,'SR  '+n,'#bcc1c0',0,0,-1.13,4.54,1.97,'rear');
 cap.visible=false;
 joints.get(id+'optic'+n).dust=cap;
 sfpDuplex(frame,ocp,j);
}

// 6.25 mm LC duplex spacing. The two ceramic ferrules, individual spring
// latches and keyed bodies come out as a pair under the one release bridge.
function sfpDuplex(frame,ocp,j){
 const [x,y,z]=sfpPorts[j],n=j+1,sign=j?-1:1,id='ocp-1/',pos=ocp.position;
 const aqua=kt(0x1fbcbb,.055,.49),grip=kt(0x1e9e9e,.065,.54);
 const ivory=kt(0xe3d9bb,.08,.54),cream=kt(0xf5efdb,.12,.43),ferrule=kt(0xf5f4ee,.09,.29);
 const tails=[];
 let pressed=0;
 const p=joint(frame,id+'plug'+n,pos.x+x,pos.y+y,pos.z+z+sfpFace,(g,t)=>{
  const withdrawal=27*Ze(t,0,.71),drift=Ze(t,.65,1);
  g.position.z-=withdrawal;g.position.x+=sign*8.2*drift;
  const eject=joints.get(id+'plug'+n).target;
  pressed=eject?1-Ze(withdrawal,8.1,13):Ze(withdrawal,.63,1.56)*(1-Ze(withdrawal,6.14,8.31));
  if(!t)pressed=0;
  joints.get(id+'tab'+n)?.apply();
  for(const tail of tails)tail(withdrawal,drift);
 },[sign*3.1,2.385,-12.45]);
 joints.get(id+'plug'+n).duration=.51;
 const tab=joint(p,id+'tab'+n,0,1.53,5.31,(g,t)=>{
  g.rotation.x=.217-.133*Math.max(t,pressed);
 },[0,.295,-13.8]);
 // Separate boots and optical fibres are intentionally not controls.
 const boots=Xe(p);boots.userData.joint=true;boots.userData.control='';
 for(const d of xe){
  const u=3.125*d;
  C(p,ivory,u,-.505,.93,4.52,4.42,10.84,.13);
  C(p,cream,u,-.505,5.38,4.61,4.47,1.02,.12);
  C(p,ivory,u,-.51,-6.63,5.16,5.01,8.26,.24);
  for(const a of xe)C(p,cream,u+2.49*a,-.46,-6.92,.36,3.49,5.84,.10);
  yt(p,0x9b9e93,u,-.51,6.45,1.18,.39,'z',16);
  yt(p,ferrule,u,-.51,7.49,.625,2.18,'z',20);
  yt(p,0xb0d4d5,u,-.51,8.587,.16,.021,'z',12);
  // Each cantilever has a square retaining face and a beveled lead-in.
  C(tab,cream,u,0,-5.64,1.98,.53,11.8,.14);
  netSheet(tab,ivory,u,0,0,[[-4.33,.2],[-4.33,.89],[-3.49,.89],[-1.08,.21]],[],[],2.27,'x');
  C(tab,cream,u,-.04,-11.81,2.1,.58,2.16,.16);
  C(p,aqua,u,-.51,-12.5,5.67,5.63,4.14,.47);
  C(p,grip,u,-.51,-14.66,5.7,5.63,.96,.26);
  Nn(p,d>0?'A':'B','#174849',u,2.334,-12.47,2.55,2.36,'top').rotation.z=Math.PI;
  yt(boots,aqua,u,-.51,-16.71,2.58,3.53,'z',20);
  yt(boots,grip,u,-.51,-22.61,1.53,10.7,'z',18);
  for(let k=0;k<6;k++){
   const radius=2.56-k*.188;
   yt(boots,aqua,u,-.51,-18.81-k*1.62,radius,1.07,'z',20);
  }
  yt(boots,aqua,u,-.51,-28.15,1.47,1.71,'z',18);
  const run=sfpFiber(p,j,d);
  tails.push(run);run(0,0);
 }
 C(p,ivory,0,-.51,-6.93,2.45,5.06,7.0,.27);
 C(tab,cream,0,.02,-12.65,8.92,.68,3.15,.22);
 C(tab,cream,0,.03,-14.05,5.38,.67,2.71,.21);
 for(let k=0;k<3;k++)C(tab,ivory,0,.393,-12.83-k*.86,4.51,.16,.32,.079);
 // Duplex zipcord cuff, outside the strain-relief. The two leads remain
 // separate through the bend, and neither cable jacket acts as a handle.
 const marker=Xe(boots,0,-.51,-43.76);
 C(marker,0xe8ebde,0,0,0,8.72,2.68,9.41,.62);
 Nn(marker,'P'+n,'#184253',0,1.361,1.85,6.55,3.91,'top').rotation.z=Math.PI;
 Nn(marker,'OM4','#194d50',0,1.361,-1.74,6.69,2.64,'top').rotation.z=Math.PI;
 for(const s of xe)C(marker,grip,0,0,s*4.13,8.79,2.75,.51,.18);
}
function sfpFiber(parent,j,d){
 // Strip length is parameterised by arc distance. Outside the boot the
 // fibres merge gently to a 2 x 2 mm zipcord, then sweep round the rack.
 const steps=116,sides=10,r=1.0;
 const route=Array.from({length:steps+1},(_,i)=>new I(0,0,-28.58-4*i));
 const geo=new Zr(new Qa(route),steps,r,sides,false);
 externalLead(parent,geo,kt(d===1?0x29bcb9:0x35cdca,.045,.52),.71);
 const pos=geo.attributes.position,norm=geo.attributes.normal;
 const ring=Array.from({length:sides+1},(_,i)=>[Math.cos(i*2*Math.PI/sides),Math.sin(i*2*Math.PI/sides)]);
 return (withdrawal,drift)=>{
  const R=50+14*j+withdrawal*.12,straight=248+26*j-withdrawal*.72;
  for(let i=0;i<=steps;i++){
   const s=i*4,over=Math.max(0,s-straight),a=Math.min(Math.PI/2,over/R),b=Math.max(0,over-R*Math.PI/2);
   const sn=Math.sin(a),cs=Math.cos(a),off=d*(3.125-2.072*Ze(s,22,82));
   const x=R*(1-cs)+b+cs*off,y=-.51-(8.1+2.6*j)*Ze(s,26,185)-drift*2.1*Ze(s,22,105);
   const z=-28.58-Math.min(s,straight)-(R-off)*sn;
   for(let k=0;k<=sides;k++){
    const [u,v]=ring[k],index=i*(sides+1)+k;
    pos.setXYZ(index,x+r*u*cs,y-r*v,z+r*u*sn);
    norm.setXYZ(index,u*cs,-v,u*sn);
   }
  }
  pos.needsUpdate=norm.needsUpdate=true;
  geo.computeBoundingBox();geo.computeBoundingSphere();
 };
}

// Mount every loose item in the same chassis-local carrier as the card.
// A removed module is shown again only while it is actually being refitted.
function sfpCarrier(leads){
 for(const n of [1,2])for(const kind of ['optic','plug'])leads.add(joints.get('ocp-1/'+kind+n).g);
}
function sfpVisibility(state,k,visible){
 for(const n of [1,2]){
  const id='ocp-1/',lc=joints.get(id+'plug'+n),mod=joints.get(id+'optic'+n);
  const active=visible&&!state.solo;
  lc.g.visible=active&&(lc.t<1||!state.exploded&&k===id+'jack'+n);
  mod.g.visible=active&&(mod.t<1||!state.exploded&&(k===id+'cage'+n||k===id+'bail'+n));
  mod.dust.visible=lc.t===1&&k!==id+'jack'+n;
 }
}
// Map the two staged items and the visible receptacle independently. A
// hit on the other line, a dust cap or the fibre itself cannot advance.
function sfpSurface(key,action,item,point){
 const id='ocp-1/',n=key.at(-1),tip=targets.get(key);
 const q=tip.g.worldToLocal(point.clone()).sub(tip.point);
 const op=key.slice(id.length,-1),plug=id+'plug'+n,optic=id+'optic'+n;
 if(op==='bail'||op==='tab')return action===key;
 if(op==='plug')return action===plug&&q.z>=-3.1&&q.z<=12.6;
 if(op==='optic')return action===optic&&q.z<5.7&&q.z>-7.8;
 if(op==='jack'){
  if(action===plug){const p=joints.get(plug).g.worldToLocal(point.clone());return p.z> -15.21&&p.z<.5}
  return action===optic&&Math.abs(q.x)<6.94&&Math.abs(q.y)<4.75&&q.z>-.53&&q.z<10.73;
 }
 if(op==='cage'){
  if(action===optic)return true;
  return item&&Math.abs(q.x)<8.1&&q.y<1.37&&q.y> -10.68&&q.z> -1.19&&q.z<49.13;
 }
 return false;
}

function networkHardware(frame,parts){
 const nic=parts.get('nic-1'),ocp=parts.get('ocp-1'),u=nic.position;
 osfpLead(frame,nic);
 const [x,y,z]=cxBolt;
 screw(frame,'nic-1/bolt',u.x+x,u.y+y+.30,u.z+z,2.92);
 target(nic,'nic-1/hole',x,y,z);target(nic,'nic-1/port',...cxPort);
 target(nic,'nic-1/grip',6.86,12.82,27);target(nic,'nic-1/edge',7.6,-51.55,pcieKey);
 target(frame,'nic-1/seat',slotsX[5],59,-305);
 joint(frame,'nic-1/lift',0,0,0,()=>{});target(nic,'nic-1/lift',6.9,12.8,-23);
 for(let i=0;i<2;i++)sfpTransceiver(frame,ocp,i);
 const bolt=joint(ocp,'ocp-1/bolt',aiomBoltX,0,-62,(g,t)=>{g.position.z-=4.7*t;g.rotation.z=-Math.PI*5*t},[0,0,-2.48]);
 const ring=Array.from({length:28},(_,k)=>[4.22*Math.cos(k*Math.PI/14),4.22*Math.sin(k*Math.PI/14)]);
 netSheet(ocp,Ce,aiomBoltX,0,-59.3225,ring,[],[[0,0,1.81]],.645);
 yt(bolt,Be,0,0,4.5,1.50,10,'z');
 yt(bolt,kt(0x519fd9,.27,.46),0,0,0,3.97,4.71,'z',28);
 for(let i=0;i<24;i++){const a=i*Math.PI/12;yt(bolt,0x4287c2,Math.cos(a)*3.88,Math.sin(a)*3.88,0,.195,4.12,'z',6)}
 yt(bolt,Ce,0,0,-2.33,2.53,.20,'z',24);
 for(const d of xe)C(bolt,Pe,0,0,-2.445,3.48,.71,.07).rotation.z=.29+d*Math.PI/4;
 joint(frame,'ocp-1/release',0,0,0,()=>{});
 joints.get('ocp-1/release').flex=aiomSprings.get(parts.get('main-1'));
 target(ocp,'ocp-1/release',-34,0,-59);
 target(ocp,'ocp-1/grip',39.3,.15,-72.595);target(ocp,'ocp-1/edge',-9.4625,-2.17,55.56);
 target(frame,'ocp-1/seat',-55.18,12.33,-363.50);
}
function networkPose(kind,w,T,P,f,S){
 if(kind==='nic'){
  // Clear the rear opening before raising the card in the exploded view.
  // This motion must be reversible without advancing the service procedure.
  const plug=joints.get('nic-1/plug'),tab=joints.get('nic-1/tab');
  if(!plug.t&&!plug.target&&(T||plug.preview)){
   const pull=Ze(T,0,.28);
   if(plug.preview!==pull){
    plug.preview=pull;
    tab.apply(Math.max(tab.t,Ze(pull,0,.16)*(1-Ze(pull,.78,1))));
    plug.apply(Ze(pull,.16,1));
   }
   T=Ze(T,.28,1);P=T;
  }else if(plug.t||plug.target)plug.preview=0;
  const t=Ze(joints.get('nic-1/lift').t,0,1);
  w.y+=141*P+13*t*(1-P)+42*(S?Ze(f,.65,1):f);
  w.z+=6*Ze(T,.18,.34)+91*f;
 }else{
  const release=joints.get('ocp-1/release'),t=Ze(release.t,0,1);
  const travel=154*P+12*t*(1-P)+90*f;
  w.z-=travel;release.flex?.(travel);
 }
}
function networkCamera(k,c,box,extension){
 const focus=(yaw,tilt,w,h,d)=>{box.setFromCenterAndSize(c,new I(w,h,d));return {yaw:on(yaw),tilt:on(tilt)}};
 if(k.startsWith('nic-')){
  if(/\/(tab|plug|port)$/.test(k)){
   const port=targets.get('nic-1/port');c.copy(port.g.localToWorld(port.point.clone()));
   if(k.endsWith('/tab')){c.z-=25;return focus(228,17,66,53,83)}
   // Keep the free OSFP nose clear of the adjacent slot silhouettes.
   c.z-=71;c.x-=6;
   return k.endsWith('/port')?focus(125,50,103,76,151):focus(224,22,91,74,153);
  }
  if(/\/(bolt|hole)$/.test(k))return focus(197,61,69,41,64);
  if(k.endsWith('/edge')){c.y+=7.75;c.z+=24.8;return focus(84,-9,29,46,116)}
  if(k.endsWith('/seat')){c.y+=74;c.z+=2;return focus(78,11,68,191,203)}
  if(k.endsWith('/lift')&&re.flags[k]){c.y-=33;c.z+=15;return focus(84,7,54,92,151)}
  c.z+=k.endsWith('/grip')?-30:21;c.y-=16;return focus(-24,60,103,123,204);
 }
 if(k.endsWith('/edge')){c.x+=9.4625;c.z-=20;return focus(196,65,94,23,81)}
 if(k.endsWith('/seat')){c.x+=37.18;c.y-=1.63;c.z-=68.3;return focus(210,32,123,58,193)}
 if(k.endsWith('/bolt'))return focus(199,14,83,46,51);
 if(k.endsWith('/grip')){c.x-=39.3;c.y+=6;c.z-=54;return focus(213,26,117,66,210)}
 if(k.endsWith('/release')){c.x+=31;c.z+=11;return focus(203,16,126,54,83)}
 const n=k.at(-1),side=n==='1'?1:-1;
 const yaw=a=>180-side*a;
 const cage=targets.get('ocp-1/cage'+n),module=joints.get('ocp-1/optic'+n);
 const op=k.split('/')[1].slice(0,-1);
 if(op==='bail'){
  if(module.t>.5){c.z+=21;c.y-=1;return focus(yaw(53),re.rack&&n==='1'?47:34,37,21,62)}
  c.z+=1;c.y-=3;return focus(yaw(29),22,31,19,24);
 }
 c.copy(cage.g.localToWorld(cage.point.clone()));c.y-=4.7;
 if(op==='tab'){c.z-=21;c.y+=1;return focus(yaw(26),37,39,21,42)}
 if(op==='plug'){c.z-=35;c.x+=side*3;return focus(yaw(41),30,39,26,62)}
 if(op==='optic'||op==='cage'){
  c.z-=36;c.x+=side*2.5;
  return focus(yaw(op==='cage'?55:46),op==='cage'?34:23,43,27,90);
 }
 c.z-=34;c.x+=side*3.8;return focus(yaw(46),32,38,27,75);
}
function networkOps(){
 const n='nic-1/',o='ocp-1/';
 define('nic-1',[
  act('拉动 OSFP 解锁环','确认系统已断电，记录 S6 上的单口 ConnectX-7 线标。本例使用带拉环的一体式线缆。沿插头轴线向机尾轻拉蓝色拉环。',n+'tab',{[n+'tab']:1}),
  act('拔出 OSFP 插头','保持解锁，托住插头沿轴线直退。等金属壳完全离开端口，再把线缆放到一侧。不要拉扯线身。',n+'plug',{[n+'plug']:1,[n+'tab']:0}),
  act('卸下 S6 挡板螺钉','一手扶住网卡，另一手用匹配的十字起子逆时针旋出挡板上沿的固定螺钉，单独收好。',n+'bolt',{[n+'bolt']:1}),
  act('垂直拔离 S6 插槽','握住板边和金属挡板，均匀向上提，直到金手指完全退出。',n+'lift',{[n+'lift']:1}),
  act('取出 ConnectX-7','GPU 固定横梁留在原位。保持板卡竖直，避开后窗折边和相邻卡。托住两端取出，放在防静电垫上，避免碰触金手指。',n+'grip',{},1)
 ],[
  act('核对 S6 定位缺口','检查 PCIe x16 两段金手指之间的定位缺口。短段靠近机尾挡板，握住板边，避免碰触镀金表面。',n+'edge'),
  act('将网卡移至 S6 正上方','握板边沿原路径放低。将缺口对准 S6 槽键，挡板下舌对准机尾后窗，保持两端等高。',n+'seat',{},-1),
  act('将网卡压入 S6','在靠近插槽两端的位置均匀向下施力，检查两端等高、挡板平贴。遇阻先退出复查，勿用螺钉拉入。',n+'lift',{[n+'lift']:0}),
  act('固定 S6 挡板','保持网卡平直。确认螺孔对正后，顺时针拧紧原来的固定螺钉。',n+'hole',{[n+'bolt']:0}),
  act('接回 OSFP 线缆','核对线标及接口方向。握插头外壳沿轴线推入，确认锁止后松手，让线缆避开排风口。',n+'port',{[n+'plug']:0})
 ]);
 const unplug=j=>[
  act('按下 P'+j+' 双工 LC 弹片','核对 P'+j+' 线标，确认本端和对端光源都已关闭。按住米色双联弹片，让两只 LC 插头同时解锁。不要直视光口或光纤端面。',o+'tab'+j,{[o+'tab'+j]:1}),
  act('拔出 P'+j+' 双芯光纤','握住水绿色双联插头，沿轴线直退。避免牵拉或折弯 OM4 光纤。给两个陶瓷插芯套上防尘帽，保护光模块端口。',o+'plug'+j,{[o+'plug'+j]:1,[o+'tab'+j]:0}),
  act('翻开 P'+j+' 光模块拉环','确认双工 LC 已拔出。用指尖把金属拉环向机尾翻下，带动锁舌退出 SFP28 笼底的卡槽。',o+'bail'+j,{[o+'bail'+j]:1}),
  act('抽出 P'+j+' SFP28 光模块','握住外露的金属壳，保持拉环打开，沿导向槽水平抽出。确认防尘塞已装好，将模块放到防静电垫上。',o+'optic'+j,{[o+'optic'+j]:1})
 ];
 const plug=j=>[
  act('合上 P'+j+' 光模块拉环','拿起原 P'+j+' 的 25GBASE-SR 模块，核对 850 nm 多模规格。将金属拉环翻回锁止位，避开镀金触点。',o+'bail'+j,{[o+'bail'+j]:0}),
  act('推入 P'+j+' SFP28 光模块','标签朝上，把模块对准 '+j+' 号金属笼，沿轴线轻推到锁舌扣入。轻拉金属外壳检查锁止，遇阻退出复查方向。',o+'cage'+j,{[o+'optic'+j]:0}),
  act('接回 P'+j+' 双工 LC 光纤','取下防尘塞，确认端面清洁。按 P'+j+' 线标和原收发极性对齐两个 LC 插芯，弹片朝上，握住双联插头推入至卡紧。',o+'jack'+j,{[o+'plug'+j]:0})
 ];
 define('ocp-1',[
  ...unplug(1),...unplug(2),
  act('松开 AIOM 手拧螺钉','扶住后面板，逆时针旋松右侧蓝色手拧螺钉，直到螺纹脱开。本例螺钉留在面板上。',o+'bolt',{[o+'bolt']:1}),
  act('退出 AIOM 连接器','握住面板两端，水平向机尾拉出一小段，让板边金手指退出机内插座。避免上下撬动。',o+'release',{[o+'release']:1}),
  act('沿导轨抽出 OCP 网卡','握住黑色拉片，另一手扶住面板右端，沿导轨水平抽出。托住板边，把网卡放到防静电垫上。',o+'grip',{},1)
 ],[
  act('检查 OCP 板边与导轨','散热器朝上，金手指朝向机内。检查四段触点和三处定位缺口。先看左右导轨入口，再从机尾沿导轨向内检查有无异物。',o+'edge'),
  act('沿两侧导轨推回网卡','让 PCB 两侧同时进入导轨。保持网卡水平，沿原路平推到连接器前方。',o+'seat',{},-1),
  act('推入 AIOM 插座','双手在面板两端均匀施力，水平推至面板平贴。若一边翘起，退出复查导轨，勿用螺钉强拉。',o+'release',{[o+'release']:0}),
  act('锁紧 AIOM 手拧螺钉','确认面板与机箱齐平。顺时针手拧蓝色螺钉，轻扶面板检查网卡不会滑出。',o+'bolt',{[o+'bolt']:0}),
  ...plug(2),...plug(1)
 ]);
}

// RackLab / model/memory.js
// H13DSG-O-CPU, MNL-2614 fig. 1-5. A single slot for each of the 12 channels.
const slotNames='FEDCBAGHIJKL'.split('').map(letter=>letter+'1');
const dimmName=i=>'P'+(i<=12?1:2)+'-DIMM'+slotNames[(i-1)%12];
// Micron DDR5 RDIMM Core, fig. 3, Rev. G. Samsung M321R4GA3BB6-CQK front,
// Renesas DDR5 Server DIMM chipset placement on the opposite face.
const rdimmKey=-3.875;
// TE 2355626 sheets 1, 2, 4 and 5. Local Y=0 is the system board.
// 8 and 14.6 dimension the lower edges of the two 3 mm side notches.
const rdimmMark=6,rdimmSeat=1.85,rdimmPivot=68.48,rdimmHinge=9.3;
const rdimmPins=Array.from({length:144},(_,i)=>rdimmKey+(i<75?4.30+(74-i)*.85:-1.65-(i-75)*.85));
// Each bank uses a single indexed mesh. One strip per land or stamped beam.
// At full depth the tangent face of each beam sits on the plated land.
function rdimmMetal(socket){
 const positions=[],indices=[];
 for(const d of xe)for(const z of rdimmPins){
  const rise=.5*Math.min(1,Math.max(0,(Math.abs(z)-(z>0?20.825:34.425))/10.2));
  const low=rise+.25;
  const path=socket?[[1.08,0,.17],[.836,.81,.17],[.681,1.16,.165],[.635,1.38,.155],
    [.635,1.74,.155],[.738,2.24,.16],[.96,2.79,.17],[1.08,3.25,.17]]:
    [[.62,low,.215],[.635,low+.02,.215],[.635,low+.20,.215],[.635,low+.26,.30],
     [.635,2.58,.30],[.62,2.60,.30]];
  for(let k=0;k<path.length;k++){
   const [x,y,r]=path[k],u=positions.length/3;
   positions.push(d*x,y,z-r,d*x,y,z+r);
   if(k===0)continue;
   if(socket===(d<0))indices.push(u-2,u,u+1,u-2,u+1,u-1);
   else indices.push(u-2,u+1,u,u-2,u-1,u+1);
  }
 }
 const mesh=new Ye();
 mesh.setAttribute('position',new Fe(new Float32Array(positions),3));
 mesh.setIndex(indices);mesh.computeVertexNormals();return mesh;
}
// Prismatic cross sections for the fork, pivot bore and lock. The same
// profiles are rotated through 180 degrees around Y at the opposite end.
function rdimmProfile(g,mat,x,width,points,bore=false){
 const profile=new Zs();
 points.forEach(([z,y],i)=>i?profile.lineTo(z,y):profile.moveTo(z,y));profile.closePath();
 if(bore){const h=new Gs();h.absarc(0,0,.88,0,2*Math.PI,true);profile.holes.push(h)}
 const geom=new vs(profile,{depth:width,curveSegments:7,bevelEnabled:false});
 geom.translate(0,0,-width/2);geom.rotateY(-Math.PI/2);
 return sl(g,geom,mat,x,0,0);
}
function rdimmSocket(g){
 const resin=kt(0x1c528e,.10,.48),face=kt(0x326ca7,.10,.48);
 C(g,kt(0x112f51,.1,.48),0,rdimmSeat/2,0,5.92,rdimmSeat,140.60);
 const contacts=kt(0xd5ac60,.56,.34);contacts.side=2;
 sl(g,rdimmMetal(true),contacts,0,rdimmSeat,0);
 const key=new Zs();key.moveTo(-.69,0);key.lineTo(.69,0);key.lineTo(.69,2.96);
 key.absarc(0,2.96,.69,0,Math.PI,false);key.closePath();
 const keyBody=new vs(key,{depth:2.16,curveSegments:7,bevelEnabled:false});
 sl(g,keyBody,face,1.08,rdimmSeat,rdimmKey).rotation.y=-Math.PI/2;
 for(const side of xe){
  const rail=new Zs();
  rail.moveTo(1.08,rdimmSeat);rail.lineTo(2.96,rdimmSeat);
  rail.lineTo(2.96,5.19);rail.lineTo(2.73,5.42);rail.lineTo(1.35,5.42);
  rail.lineTo(1.08,5.16);rail.closePath();
  const body=new vs(rail,{depth:128.50,bevelEnabled:false});
  sl(g,body,resin,0,0,-64.25*side).rotation.y=side>0?0:Math.PI;
  for(const z of [-61,-38,-10,2,38,61])C(g,face,side*2.995,3.43,z,.07,2.82,1.76);
  const end=Xe(g,0,rdimmHinge,side*rdimmPivot);
  end.rotation.y=side===1?0:Math.PI;
  const fork=[[-4.23,-7.45],[1.82,-7.45],[1.82,4.72],[1.45,5.09],
    [-3.70,5.09],[-4.23,4.48]];
  for(const d of xe){
   rdimmProfile(end,resin,d*2.16,1.60,fork,true);
   // The thin inside cheeks guide the board. The pivot turns in the
   // unobstructed centre of the fork behind the 133.75 mm card opening.
   C(end,face,d*1.0425,-1.49,-2.9175,.635,11.92,2.625);
  }
  yt(end,Ce,0,0,0,.831,6.02,'x',16);
 }
}
function rdimmLatch(g){
 rdimmProfile(g,Gr,0,2.54,[[-1.33,-.66],[-.92,-1.28],[.87,-1.28],[1.27,-.75],
   [1.27,5.03],[1.82,5.75],[1.82,6.17],[-1.33,6.17]],true);
 // This closed tooth bears on the lower shoulder of the UPPER notch.
 // A raised, ribbed thumb pad protrudes on the outside of the pivot.
 rdimmProfile(g,Gr,0,5.69,[[-1.49,6.17],[2.25,6.17],[2.47,6.39],[2.47,10.79],
   [2.28,10.98],[1.88,10.98],[1.88,10.7],[1.46,10.7],[1.46,10.49],
   [1.04,10.49],[1.04,10.28],[.62,10.28],[.62,10.07],[-1.49,10.07],
   [-1.49,9.34],[-2.92,9.34],[-3.22,9.04],[-3.22,7.65],
   [-2.92,7.35],[-1.49,7.35]]);
}
// The plated surfaces start above a 0.20 x 0.20 lead-in. The two ramps
// are asymmetric about the key and follow the ends of their contact banks.
function rdimmBevel(g,bottom){
 const pos=[],tri=(a,b,c)=>pos.push(...a,...b,...c);
 function quad(a,b,c,d){tri(a,b,c);tri(a,c,d)}
 for(const side of xe){
  const stations=side<0?[[-66.525,.5],[-44.625,.5],[-34.425,0],[rdimmKey-.75,0]]:
    [[rdimmKey+.75,0],[20.825,0],[31.025,.5],[66.525,.5]];
  const sections=stations.map(([z,h],j)=>{
    const y=bottom+h,u=z+(j===0?.2:j===3?-.2:0);
    return [[-.62,y+.2,z],[-.42,y,u],[.42,y,u],[.62,y+.2,z]];
  });
  for(let k=1;k<sections.length;k++){
   const a=sections[k-1],b=sections[k];
   for(let j=0;j<3;j++)quad(a[j],a[j+1],b[j+1],b[j]);
  }
  quad(...sections[0].slice().reverse());quad(...sections[3]);
 }
 const geom=new Ye();geom.setAttribute('position',new Fe(new Float32Array(pos),3));
 geom.computeVertexNormals();sl(g,geom,kt(0xaa905a,.21,.58),0,0,0);
}
function ramModule(g){
 const top=15.9,bottom=top-31.25,edge=66.675,key=rdimmKey;
 const board=new Zs();
 board.moveTo(-edge+1,top);board.lineTo(edge-1,top);
 board.quadraticCurveTo(edge,top,edge,top-1);
 const notch=(d,y,dir)=>{
  board.lineTo(d*edge,y-dir*1.5);board.lineTo(d*(edge-1.45),y-dir*1.5);
  board.quadraticCurveTo(d*(edge-2.10),y-dir*1.5,d*(edge-2.10),y-dir*.85);
  board.lineTo(d*(edge-2.10),y+dir*.85);
  board.quadraticCurveTo(d*(edge-2.10),y+dir*1.5,d*(edge-1.45),y+dir*1.5);
  board.lineTo(d*edge,y+dir*1.5);
 };
 notch(1,bottom+16.1,-1);notch(1,bottom+9.5,-1);
 board.lineTo(edge,bottom+.85);board.lineTo(edge-.15,bottom+.70);
 board.lineTo(31.025,bottom+.70);board.lineTo(20.825,bottom+.20);
 board.lineTo(key+.75,bottom+.20);board.lineTo(key+.75,bottom+3.1);
 board.absarc(key,bottom+3.1,.75,0,Math.PI,false);board.lineTo(key-.75,bottom+.20);
 board.lineTo(-34.425,bottom+.20);board.lineTo(-44.625,bottom+.70);
 board.lineTo(-edge+.15,bottom+.70);board.lineTo(-edge,bottom+.85);
 rdimmBevel(g,bottom);
 notch(-1,bottom+9.5,1);notch(-1,bottom+16.1,1);
 board.lineTo(-edge,top-1);board.quadraticCurveTo(-edge,top,-edge+1,top);board.closePath();
 for(const d of xe){
  const h=new Gs();h.absarc(d*64.925,bottom+3.50,.75,0,2*Math.PI,true);board.holes.push(h);
 }
 const pcb=hi(134,64,12,c=>{
  for(const d of xe){
   c.save();c.translate(67,d===1?16:48);c.scale(-d,1);
   c.fillStyle=d===1?'#215b40':'#1c573e';c.fillRect(-67,-16,134,32);
   const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
   const via=(x,y)=>{dot(x,y,.235,'#61916a');dot(x+.02,y+.02,.155,'#183e30')};
   const trace=(x,y,X,Y)=>{c.strokeStyle='#397757';c.lineWidth=.105;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-.65);c.lineTo(X,Y+.6);c.lineTo(X,Y);c.stroke()};
   for(const sign of xe){
    dot(sign*65.27,sign>0?-3.6:4,.95,'#143928');dot(sign*65.27,sign>0?-3.6:4,.45,'#dbac61');
    for(let j=0;j<5;j++){
     const x=sign*(12.25+j*11.25);
     for(let k=0;k<9;k++){
      const z=x+(k-4)*1.06;
      via(z,-13.8+(k%3)*.13);via(z,-12.6);
      if(k%3!==1){via(z,-9.35);via(z+.55,-6.5)}
      if(j===0||j===4)trace(z,-6.2,z-sign*1.3,-9.5);
     }
     for(let k=0;k<6;k++){
      const z=x+(k-2.5)*1.5;
      via(z,8.6);trace(z,11.65,z+.36,9.6);
      if(k===2)continue;
      c.fillStyle='#113729';c.fillRect(z-.35,9.5,.7,1.45);
      c.fillStyle='#bfc5aa';c.fillRect(z-.25,9.56,.5,1.25);
      c.fillStyle=k%3===0?'#b29864':'#29322d';c.fillRect(z-.26,9.87,.52,.63);
     }
     for(let k=0;k<7;k++){
      const z=x+sign*5.52,y=-2.2+k*1.47;
      c.fillStyle='#b8bbaa';c.fillRect(z-.52,y-.29,1.04,.58);
      c.fillStyle='#b19a71';c.fillRect(z-.28,y-.3,.56,.6);
     }
    }
    for(let k=0;k<14;k++){via(sign*8.83,-14.4+k*.74);via(sign*5.57,-2.7+k*.86)}
    if(d===-1)for(let j=0;j<5;j++)for(let k=0;k<13;k++)via(sign*(.6+j*.86),-2.65+k*.9);
   }
   c.fillStyle='#153e2a';c.fillRect(-67,12.6,134,3.4);
   c.fillStyle='#9b8051';c.fillRect(-67,15.18,134,.82);
   c.fillStyle='#856e42';c.fillRect(-67,12.56,134,.18);
   c.fillStyle='#cca862';c.font='bold .95px monospace';
   c.save();c.scale(-d,1);c.fillText('SAMSUNG    M321R4GA3BB6',11,-10.9);c.restore();
   c.restore();
  }
 });
 pcb.metalness=.14;pcb.roughness=.57;
 const geom=new vs(board,{depth:1.24,bevelEnabled:false,curveSegments:5});
 const {position,normal,uv}=geom.attributes;
 for(let i=0;i<position.count;i++){
  const d=normal.getZ(i)<0?1:-1;
  uv.setXY(i,(67-d*position.getX(i))/134,1-((d===1?16:48)-position.getY(i))/64);
 }
 sl(g,geom,pcb,.620,0,0).rotation.y=-Math.PI/2;
 const pad=kt(0xf0bd58,.49,.33);pad.emissive.setHex(0x462b05);
 sl(g,rdimmMetal(false),pad,0,bottom,0);
 const chipInk=hi(9,11,24,c=>{
  c.fillStyle='#242529';c.fillRect(0,0,9,11);
  c.fillStyle='#696b6c';c.beginPath();c.arc(.64,.67,.29,0,Math.PI*2);c.fill();
  c.translate(6.9,1.1);c.rotate(Math.PI/2);c.font='bold .89px monospace';
  ['SAMSUNG','K4RAH086VB','BCQK'].forEach((s,i)=>c.fillText(s,0,1.18*i));
  for(let i=0;i<10;i++)for(let j=0;j<10;j++)if(((i*17+j*31)^i*j)&4)c.fillRect(6+i*.17,1+j*.17,.165,.165);
 });
 chipInk.metalness=.08;chipInk.roughness=.82;
 const body=kt(0x232428,.08,.82),tin=kt(0xb5b8ac,.45,.44),cap=kt(0xa08560,.22,.53);
 for(const d of xe){
  const face=d===1?'right':'left';
  for(const sign of xe)for(let i=0;i<5;i++){
   const z=sign*(12.25+11.25*i);
   C(g,body,d*1.22,-2.67,z,1.20,11.52,9.6,.13);
   Le(g,chipInk,d*1.831,-2.67,z,9.28,11.2,face);
  }
 }
 C(g,body,1.24,-3.45,0,1.24,13.5,8.95,.13);
 Nn(g,'5RCD0148','#959990',1.875,-2.1,0,6,.95,'right');
 for(const d of xe){
  for(let i=0;i<6;i++){
   const z=d*6.85,y=4.95+1.82*i;
   for(const e of xe)C(g,tin,1.03,y,z+e*.87,.82,1.02,.36);C(g,cap,1.06,y,z,.76,1.00,1.38);
  }
  for(let i=0;i<4;i++){
   const z=d*3.24,y=5.65+2.37*i;
   for(const e of xe)C(g,tin,1.15,y,z+e*.90,1.06,1.43,.35);C(g,cap,1.19,y,z,.98,1.40,1.45);
  }
  for(const y of [6.7,11.5])C(g,kt(0x828277,.22,.55),-1.52,y,d*5.75,1.80,4.32,4.03,.17);
  C(g,body,-.97,5.13,d*59,.7,2.5,2.5);
 }
 C(g,body,-1.20,9.1,0,1.16,5.2,5.2,.1);C(g,body,-1.015,13.71,0,.79,2.4,3.44);
 Nn(g,'PMIC','#959990',-1.79,9.1,0,3,.82,'left');
 const sticker=hi(53,10,20,c=>{
  c.fillStyle='#f1f1ec';c.beginPath();c.roundRect(0,0,53,10,.62);c.fill();
  c.fillStyle='#235399';c.font='bold 1.48px Arial';c.fillText('SAMSUNG',1.1,2.08);
  c.fillStyle='#14181d';c.font='bold 1.28px monospace';c.fillText('DDR5 ECC RDIMM',11,2);
  c.fillText('32GB 2Rx8 PC5-4800B-RE0-1010-XT',1.12,4.18);
  c.font='bold 1.52px monospace';c.fillText('M321R4GA3BB6-CQK',1.12,6.28);c.font='1.19px monospace';c.fillText('1.1V   288 PIN',18,6.28);
  c.font='bold 4.5px Arial';c.fillText('CE',31.2,4.76);c.font='bold 2.05px Arial';c.fillText('UK',38.2,3.06);c.fillText('CA',38.2,4.98);
  for(let i=0;i<210;i++)if(((i*73)^(i*i*3))&16)c.fillRect(1.17+.175*i,7,.175,2.55);
  for(let i=0;i<30;i++)for(let j=0;j<30;j++)if(!i||j===29||((17*i^j*71^i*j*3)&8))c.fillRect(43.26+i*.276,.87+j*.276,.28,.28);
 });
 sticker.alphaTest=.45;sticker.metalness=.03;sticker.roughness=.78;
 Le(g,sticker,1.843,-2.63,32.65,53,10,'right');
}
function dimms(main,parts){
 const template=new Oe();ramModule(template);Fo(template);
 const socket=new Oe(),latch=new Oe();
 rdimmSocket(socket);rdimmLatch(latch);
 for(let index=1;index<=24;index++){
  const j=(index-1)%12,center=index<=12?104:-104;
  const x=center+(j<6?-92+7.6*j:54+7.6*(j-6)),z=-4,id='dimm-'+index;
  const name=slotNames[j],housing=socket.clone();housing.position.set(x,mainY,z);main.add(housing);
  for(const d of xe){
   const key=id+(d<0?'/rear':'/front');
   const tab=joint(main,key,x,mainY+rdimmHinge,z+d*rdimmPivot,(g,t)=>g.rotation.x=d*.48*t,[0,10.1,0]);
   const arm=latch.clone();arm.rotation.y=d===1?0:Math.PI;tab.add(arm);
   Nn(tab,'P'+(index<=12?1:2)+'-'+name,'#173c58',0,10.085,-d*.42,5.24,1.92,'top').rotation.z=d<0?Math.PI:0;
  }
  const stick=template.clone();stick.position.set(x,mainY+rdimmSeat+15.35,z);parts.set(id,stick);
  Nn(stick,name,'#ffffef',0,15.91,-42,4.75,1.20,'top','#174b3a').rotation.z=Math.PI/2;
  target(stick,id+'/edge',0,15.91,0);target(stick,id+'/key',0,-13.35,rdimmKey);
  target(main,id+'/slot',x-Math.sign(x)*2.03,mainY+5.42,z+rdimmKey+rdimmMark);
 }
}
function memoryOps(i){
 const id='dimm-'+i,near=id+'/front',far=id+'/rear',name=dimmName(i);
 return define(id,[
  actionOp('核对 '+name,'机头朝向自己。找到 '+name+'，确认两端卡扣对应同一根内存。先核对防静电腕带，再握 PCB 上沿。',id+'/edge'),
  actionOp('打开机尾侧卡扣','向机尾外翻这一端白色释放扣。另一端仍锁住时，禁止扭动内存。',far,{[far]:1}),
  actionOp('打开机头侧卡扣','拉开另一端卡扣，确认两端同时解除。实际操作可双手同时打开。',near,{[near]:1}),
  actionOp('垂直取出内存','握住两端板边，垂直提离 '+name+'。不接触金手指，移至防静电垫。',id+'/edge',{},1)
 ],[
  actionOp('核对偏心缺口','找到两端白扣已打开的 '+name+'。将金手指间的偏心缺口对准槽内凸键，两端侧槽对准导向柱。',id+'/key',presentToSlot(id)),
  actionOp('对齐并均匀压入','对准 '+name+' 后，同时垂直按压内存两端，直到卡入槽内。若一端卡住，停下并重新对齐。',id+'/slot',pressToStop(id),-1),
  actionOp('锁定机尾侧卡扣','将机尾侧释放扣压回锁定位，确认扣住侧槽。',far,{[far]:0}),
  actionOp('锁定机头侧卡扣','压回另一端锁扣，确认两端高度一致，金手指均匀入槽。',near,{[near]:0})
 ]);
}

// RackLab / model/cables.js
// Illustrative harness schedule. x8 A/B pairs are assigned once; one root port goes to AIOM.
const harness=[];
function lead(type,from,to,points,desc,device=null){
 const id='wire-'+(harness.length+1);
 harness.push({id,type,from,to,points,desc,device});
}
// Cubic B-splines retain straight, tangent lead-ins. The four sheaths use a
// transported normal so the width does not collapse in the fore-aft bends.
function ribbonPath(pts,steps=6){
 const nodes=pts.map(p=>new I(...p)),clamp=k=>nodes[Math.max(0,Math.min(nodes.length-1,k))];
 const v=[];
 for(let i=-1;i<nodes.length;i++){
  const A=clamp(i-1),B=clamp(i),C=clamp(i+1),D=clamp(i+2);
  for(let j=0;j<steps;j++){
   const t=j/steps,r=1-t;
   if(i<0&&j&&j<steps-1||i===nodes.length-1&&j>0)continue;
   const pt=A.clone().multiplyScalar(r*r*r/6).addScaledVector(B,(4-6*t*t+3*t*t*t)/6).addScaledVector(C,(1+3*t+3*t*t-3*t*t*t)/6).addScaledVector(D,t*t*t/6);
   if(!v.length||v.at(-1).distanceToSquared(pt)>.002)v.push(pt);
  }
 }
 v.push(nodes.at(-1));return v;
}
// Keep the rings at the bends while skipping sub-pixel intervals on straight runs.
function jacketRings(points,tolerance=.039){
 const out=[points[0]],ab=new I(),ap=new I();
 function visit(i,j){
  const a=points[i];ab.subVectors(points[j],a);
  const den=ab.lengthSq()||1;
  let worst=tolerance*tolerance,k=-1;
  for(let m=i+1;m<j;m++){
   ap.subVectors(points[m],a);
   const t=Math.min(1,Math.max(0,ap.dot(ab)/den)),d=ap.addScaledVector(ab,-t).lengthSq();
   if(d>worst){worst=d;k=m}
  }
  if(k>i){visit(i,k);visit(k,j)}else out.push(points[j]);
 }
 visit(0,points.length-1);return out;
}
// CBL-MCIO-1228M5FB. A and B share a folded turn, one above the other.
// The laminated silver faces are continuous, with a dark diagonal reinforcement.
function gpuRibbon(owner,h,index){
 // The plug card clears the socket lip after 4.54 mm. The stamped
 // catches are pulled down separately before the plug starts moving.
 const [x,y,z]=h.points[0],[ex,ey,ez]=h.points.at(-1),B=index&1;
 const stroke=5.65,travel=12.6;
 const g=joint(owner,h.id+'/lift',0,0,0,(node,t)=>{
  node.position.y=stroke*t;
  h.nearCatch(node.position.y);
 });
 const tail=joint(owner,h.id+'/pull',0,0,0,(node,t)=>{
  node.position.z=travel*t;
  h.farCatch(node.position.z);
 });
 h.cpuHead=g;h.ioHead=tail;
 const a=x-17*B,span=10.12,r=6.6+1.65*B,low=37.4+B*2.48,top=62.98-B*2.65;
 const mid=a-7.8,turn=a+6.8,arc=(top-low)/2,sections=[];
 const add=(x,y,z,ux,uy,uz,wx,wy,wz)=>sections.push([x,y,z,ux,uy,uz,wx,wy,wz]);
 const straight=(x,y,z)=>add(x,y,z,1,0,0,0,1,0);
 // Close the quarter-turn as the ferrule rises. The two arcs remain
 // circular with horizontal tangents at the join. A stays below B at
 // the straight run, outside it at the return and above it at the fold.
 const flex=[[0,stroke]],dr=r-(B?5.56:4.17),rise=B?0:.72;
 function bend(t){
  const co=Math.cos(t),si=Math.sin(t);
  add(x-r+r*co,low-r+r*si,z,0,0,1,co,si,0);
  flex.push([dr*(1-co),rise+dr*(1-si)]);
 }
 add(x,28.18,z,0,0,1,1,0,0);
 for(let j=0;j<=9;j++)bend(j*Math.PI/18);
 for(let j=0;j<=20;j++){
  const t=j*Math.PI/20,co=Math.cos(t),si=Math.sin(t);
  add(mid-arc*si,low+arc*(1-co),z,0,0,1,-si,co,0);
  flex.push([rise*.5*si,rise*.5*(1+co)]);
 }
 add(turn-span-1.65,top,z,0,0,1,0,-1,0);
 const nearFlex=skin(sections);
 // The two facets meet at the bias-cut edge of the folded tape.
 const cap=turn-span-1.65;
 netSheet(owner,0x25282b,0,top,0,[[cap,z+span],[turn-span,z+span],[turn+span,z-span],[turn+span,z-span-1.65],[turn-span,z-span-1.65],[turn-span,z-span],[cap,z-span]],[],[],1.39,'y');
 sections.length=0;
 const enter=z-span-1.65,level=B?-189:-196,end=ez+13;
 for(let j=0;j<=22;j++){
  const t=j/22,v=t*t*(3-2*t);
  straight(turn+(ex-turn)*v,top,enter+(level-enter)*t);
 }
 const over=B?level:-235;
 if(!B)straight(ex,top,over);
 for(let j=1;j<=12;j++){
  const t=j/12;
  straight(ex,top+(ey-top)*t*t*(3-2*t),over+(end-over)*t);
 }
 straight(ex,ey,ez+4.18);
 const farFlex=skin(sections);
 // Gather the two free plugs toward the gap between them. The first
 // quarter-turn follows its crimp, taking up slack on the straight run.
 h.follow=(gather=0)=>{
  g.position.x=(B?-2.8:3.1)*gather;
  nearFlex();farFlex();
 };
 function skin(points){
  const rear=points[0][2]!==z,p=[],ix=[],n=[],uv=[],distance=[0];
  for(let k=1;k<points.length;k++){
   const v=points[k],u=points[k-1];
   distance.push(distance.at(-1)+Math.hypot(v[0]-u[0],v[1]-u[1],v[2]-u[2]));
  }
  const length=distance.at(-1),profile=[],pitch=(2*span-.44)/12;
  // Emboss the twelve visible ridges of the laminate. They are not a pin map.
  for(const face of [-1,1]){
   const line=[[-span,.32*face,-.9,.42*face]];
   for(let i=0;i<12;i++){
    const x=-span+.14+(i>=6?.16:0)+pitch*i;
    line.push([x,face*.39,-.46,face*.89],[x+pitch*.51,face*.51,0,face],[x+pitch-.08,face*.39,.46,face*.89]);
   }
   line.push([span,.32*face,.9,.42*face]);
   profile.push(...(face<0?line:line.reverse()));
  }
  const per=profile.length;
  for(const [k,v] of points.entries()){
   const [x,y,z,ux,uy,uz,wx,wy,wz]=v;
   const prev=points[k?k-1:k],next=points[k+1]||v;
   const tangent=new I(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize();
   const U=new I(ux,uy,uz),V=new I().crossVectors(tangent,U).normalize();
   if(V.dot(new I(wx,wy,wz))<0)V.negate();
   // A strip is flat beneath the printed band, without z-fighting decals.
   const s=length-distance[k],pressed=rear?Math.max(Ze(s,17,18)*(1-Ze(s,27,28)),Ze(s,36,37)*(1-Ze(s,62,63))):0;
   for(const [du,dv,sx,sy] of profile){
    const h=dv+pressed*(Math.sign(dv)*.505-dv);
    p.push(x+du*ux+h*V.x,y+du*uy+h*V.y,z+du*uz+h*V.z);
    const a=sx*(1-pressed);
    n.push(a*ux+sy*V.x,a*uy+sy*V.y,a*uz+sy*V.z);
    uv.push(.5+(rear?-du:du)/(2*span),s/length);
   }
   if(k)for(let i=0;i<per;i++){
    const a=per*k+i,b=per*k+(i+1)%per;
    if(rear)ix.push(a-per,b-per,b,a-per,b,a);
    else ix.push(a-per,b,b-per,a-per,a,b);
   }
  }
  const geo=new Ye();geo.setAttribute('position',new Fe(new Float32Array(p),3));geo.setAttribute('normal',new Fe(new Float32Array(n),3));geo.setAttribute('uv',new Fe(new Float32Array(uv),2));geo.setIndex(ix);
  const m=ribbonFinish(rear,B);
  const tape=sl(owner,geo,m,0,0,0);
  tape.userData.joint=true;
  const attr=geo.attributes.position,home=attr.array.slice();
  // Neither pull moves the diagonal tape. Preserve each cross-section
  // and the UVs on the white labels, including when a stroke reverses.
  const shift=rear?distance.map(s=>travel*Ze(s,2,length-42)):flex;
  let last=0,side=0;
  return ()=>{
   const t=rear?tail.position.z/travel:g.position.y/stroke,grip=rear?0:g.position.x;
   if(t===last&&grip===side)return;
   last=t;side=grip;
   for(let k=0,j=0;k<shift.length;k++){
    if(rear){
     const dz=t*shift[k];
     for(let i=0;i<per;i++,j+=3)attr.array[j+2]=home[j+2]+dz;
    }else{
     const dx=t*shift[k][0]+(k<11?side:0),dy=t*shift[k][1];
     for(let i=0;i<per;i++,j+=3){attr.array[j]=home[j]+dx;attr.array[j+1]=home[j+1]+dy}
    }
   }
   attr.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();
  };
 }
}
const ribbonSkins=new Map();
function ribbonFinish(rear,B){
 const id=2*Number(rear)+B;
 if(ribbonSkins.has(id))return ribbonSkins.get(id);
 const w=20.24,h=rear?(B?112:158):66;
 const mat=Ks(w,h,10,c=>{
  const p=(w-.44)/12;
  c.fillStyle='#68717c';c.fillRect(0,0,w,h);
  for(let i=0;i<12;i++){
   const x=.14+(i>=6?.16:0)+p*i;
   const t=c.createLinearGradient(x,0,x+p,0);
   for(const [u,s] of [[0,'#75848e'],[.13,'#aebac3'],[.39,'#e9ece8'],[.62,'#c7d2db'],[.84,'#a7b5bc'],[1,'#73828c']])t.addColorStop(u,s);
   c.fillStyle=t;c.fillRect(x,0,p,h);
  }
  c.fillStyle='#343d46';c.font='1.22px Menlo,monospace';c.save();
  c.translate(w/2,h-6);c.rotate(-Math.PI/2);
  c.fillText('AWM   30AWG   85Ω',0,0,21);if(rear)c.fillText('MCIO  PCIe 5.0   30AWG',60,0,23);c.restore();
  if(!rear)return;
  const ink='#202225';
  c.fillStyle='#27292a';c.fillRect(0,h-27,w,9.5);
  c.fillStyle='#404347';c.fillRect(0,h-27,w,.38);c.fillRect(0,h-17.75,w,.32);
  c.save();c.translate(w/2,h-49.5);c.rotate(-Math.PI/2);
  c.fillStyle='#efece1';c.fillRect(-12.8,-w/2,25.6,w);
  c.fillStyle=ink;
  for(const y of [-8.95,5.73])for(let i=0;i<64;i++){
   if(i%13===3||i%17===5)continue;
   const x=-11.2+i*.35;
   c.fillRect(x,y,[.17,.26,.09,.11,.21,.105,.24][(i+Math.floor(y+9))%7],3.2);
  }
  c.font='bold 1.59px Menlo,monospace';c.fillText('SUPERMICRO',-11,-3.29);
  c.font='bold 1.46px Menlo,monospace';c.fillText('CBL-MCIO-1228M5FB',-11,-.53,18.3);
  c.font='1.27px Menlo,monospace';c.fillText('REV 1.0   MCIO x8',-11,2.1);
  c.fillText('30 AWG        RoHS',-11,4.24);
  c.font='bold 4.15px sans-serif';c.fillText(B?'B':'A',7.25,2.6);c.restore();
 });
 mat.metalness=.31;mat.roughness=.42;mat.polygonOffset=false;mat.side=2;
 ribbonSkins.set(id,mat);return mat;
}
// WEEE §8 calls for lifting the assembly before servicing the underside.
// Keep all four front sleeves coaxial with the posts. The amount of
// clearance shown is illustrative. Both S6 plugs share the board's rise.
function aomServiceRise(t){return 116*Ze(t,0,1)}
// Draw the disconnected heads past the front edge before lifting the
// whole lead. A vertical stroke from the seated Z would cross the PCB.
function s6CarryRise(t){return 183*Ze(t,.62,1)}
// Both S6 braids pass the posts on the left. Feed the service loop from
// that transverse run, keeping the last crimp square with the level board.
// Cubic splines are linear in their controls, so a single precomputed
// lateral mode lets us close the length constraint without re-tessellating.
function s6Braid(h,spine,length,geo,N){
 const home=h.points.slice(1,-1),k=home.length-13;
 const service=(h.id==='wire-9'?
   [[-125,49,-154],[-70,86,-158],[-6,108,-183],[12,124,-204],[13,133,-222],[12,138,-239]]:
   [[-125,44,-139],[-66,60,-141],[5,78,-155],[31,99,-193],[31,116,-228],[28,132,-266]]
 ).map(p=>new I(...p));
 const weights=[0,0,.1,.65,1,1,.96,.62];
 const mode=ribbonPath(home.map(([x,y,z],i)=>[x+(weights[i-k]||0),y,z]))
   .map((p,i)=>p.x-spine[i].x);
 const pos=geo.attributes.position,normal=geo.attributes.normal;
 const cross=new I(),up=new I(),target=new I(),bend=new I(),v=new I();
 const ring=Array.from({length:N+1},(_,i)=>[Math.cos(i*2*Math.PI/N),Math.sin(i*2*Math.PI/N)]);
 const tangents=spine.map(()=>new I()),widths=spine.map(()=>new I()),arc=[0];
 return (t,rise,lift,pull,carry,back,forward)=>{
  const raised=Ze(t,0,1);
  const path=home.map(([x,y,z],i)=>{
   const j=i-k;
   if(i<3)y+=lift*[1,.88,.31][i];
   if(j<=0)return [x,y,z];
   if(j>=7)return [x,y+rise-pull,z];
   // Draw A clear of the left PSU roof before raising that span.
   if(h.id==='wire-9'&&j<=2)z+=7*Ze(raised,0,.21);
   v.set(x,y,z).lerp(service[j-1],raised);
   v.y-=pull*Ze(j,3,7);
   return v.toArray();
  });
  if(carry){
   // Only the S6 end travels forward. The motherboard plug rises between
   // the cooler lead and the fan frame, then tucks aft to clear its lip.
   // A threads the PSU roof cutout. B clears the loose GPU power head.
   const free=Ze(carry,0,.05),swing=Ze(carry,.135,.34);
   const clear=Ze(carry,.05,.24)*(1-Ze(carry,.62,.91)),draw=Ze(carry,.24,.62);
   for(let i=0;i<path.length;i++){
    const j=i-k,p=path[i];
    p[2]-=back*(1-Ze(i,2,5));
    if(h.id==='wire-9'){
     if(j===-1){p[2]+=14.8*free;p[0]-=2.4*free}
     if(j===0)p[2]+=14*free;
    }else p[0]-=9*swing*Ze(i,2,5)*(1-Ze(i,7,10));
    p[1]+=32*clear*Ze(j,-6,-3)*(1-Ze(j,1,4));
    if(j>=7)p[2]+=forward;
    else if(j>=-3){
     // Open the tight turn between the left posts as the loop clears them.
     if(h.id==='wire-9'&&j<0)p[0]+=draw*(j+4)*4;
     p[2]+=draw*(-125+19*Ze(j,1,7)-p[2]);
    }
   }
  }
  const points=ribbonPath(path),end=points.length-1;
  let reach=0;
  for(let iter=0;iter<7;iter++){
   let sum=0,slope=0;
   for(let i=1;i<=end;i++){
    const d=mode[i]-mode[i-1];
    v.subVectors(points[i],points[i-1]);v.x+=reach*d;
    const len=v.length();sum+=len;slope+=v.x*d/len;
   }
   if(Math.abs(sum-length)<.0001||Math.abs(slope)<.001)break;
   reach+=(length-sum)/slope;
  }
  for(let i=0;i<=end;i++)points[i].x+=reach*mode[i];
  widths[0].set(0,0,1);
  for(let i=0;i<=end;i++){
   const b=tangents[i].subVectors(points[Math.min(i+1,end)],points[Math.max(i-1,0)]).normalize();
   if(!i)continue;
   const a=tangents[i-1],w=widths[i].copy(widths[i-1]);
   w.addScaledVector(bend.addVectors(a,b),-w.dot(b)/(1+a.dot(b))).normalize();
   arc[i]=arc[i-1]+points[i].distanceTo(points[i-1]);
  }
  // Keep the same face of the flat braid up throughout the turn. Picking
  // the nearest face at each frame would flip it halfway through the lift.
  target.set(0,0,1);
  const w=widths[end];
  let roll=Math.atan2(cross.crossVectors(w,target).dot(tangents[end]),w.dot(target));
  if(roll<(carry?0:-Math.PI/2))roll+=2*Math.PI;
  for(let j=0,n=0;j<=end;j++){
   const a=tangents[j],u=widths[j].applyAxisAngle(a,roll*Ze(arc[j],length*.54,length-18));
   up.crossVectors(u,a).normalize();
   for(const [c,s] of ring){
    v.copy(points[j]).addScaledVector(u,3.76*c).addScaledVector(up,1.01*s);
    pos.setXYZ(n,v.x,v.y,v.z);
    v.copy(u).multiplyScalar(c/3.76).addScaledVector(up,s).normalize();
    normal.setXYZ(n++,v.x,v.y,v.z);
   }
  }
  pos.needsUpdate=normal.needsUpdate=true;
  geo.computeBoundingBox();geo.computeBoundingSphere();
 };
}
function mcioBundle(g,h){
 const s6=h.to.includes('S6 ·'),front=h.type==='aiom'||s6;
 const spine=ribbonPath(h.points.slice(1,-1)),end=spine.length-1;
 const at=k=>spine[Math.min(end,Math.max(0,k))],tan=spine.map((p,i)=>at(i+1).clone().sub(at(i-1)).normalize());
 const width=[new I(0,0,1)],arc=[0];
 for(let i=1;i<=end;i++){
  const a=tan[i-1],b=tan[i],v=width.at(-1).clone();
  v.addScaledVector(a.clone().add(b),-v.dot(b)/(1+a.dot(b))).normalize();
  width.push(v);arc.push(arc.at(-1)+spine[i].distanceTo(spine[i-1]));
 }
 const n=width[end],w=s6?new I(0,0,1):new I(1,0,0);
 if(n.dot(w)<0)w.negate();
 const roll=Math.atan2(n.clone().cross(w).dot(tan[end]),n.dot(w));
 const first=front?arc[end]*.54:36,last=front?arc[end]-18:Math.min(arc[end]-9,108);
 for(let k=0;k<=end;k++)width[k].applyAxisAngle(tan[k],roll*Ze(arc[k],first,last));
 // Long single-port looms have a woven jacket. Rotate the transported
 // section with the keyed end and keep the last crimp in the plug frame.
 h.long=true;
 const near=h.cpuHead=joint(Xe(g),h.id+'/lift',0,0,0,(q,t)=>q.position.y=11.5*t);
 let pull=0;
 const far=h.ioHead=joint(Xe(g),h.id+'/pull',0,0,0,(q,t)=>{
  if(s6)pull=10.8*t;else q.position.z=12*t;
 });
 const pos=[],uv=[],ix=[],normal=[],ts=[],N=12;
 const length=arc[end],cross=new I();
 const indices=new Set(jacketRings(spine,.064));
 for(let k=0;k<=end;k++){
  if(!s6&&!indices.has(spine[k])&&k%6!==0)continue;
  const p=spine[k],u=width[k],v=cross.crossVectors(u,tan[k]).normalize();
  const j=ts.length;
  ts.push([1-Ze(arc[k],2,51),Ze(arc[k],length-48,length-2)]);
  for(let i=0;i<=N;i++){
   const t=i*2*Math.PI/N,c=Math.cos(t),s=Math.sin(t);
   const a=p.clone().addScaledVector(u,3.76*c).addScaledVector(v,1.01*s);
   const n=u.clone().multiplyScalar(c/3.76).addScaledVector(v,s).normalize();
   pos.push(...a.toArray());normal.push(...n.toArray());uv.push(i/N,arc[k]/12);
   const x=j*(N+1)+i;
   if(i&&j)ix.push(x-N-2,x-1,x,x-N-2,x,x-N-1);
  }
 }
 if(!mcioBundle.braid){
  const m=Ks(16,12,14,c=>{
    c.fillStyle='#bbc3c1';c.fillRect(0,0,16,12);
    for(const side of [-1,1])for(let i=-6;i<13;i++)
     for(const [off,weight,color] of [[0,1.21,'#171c21'],[.12,.82,'#363d42'],[.26,.15,'#7e8587']]){
      c.strokeStyle=color;c.lineWidth=weight;c.beginPath();c.moveTo(2*i+off,0);c.lineTo(2*i+off+side*12,12);c.stroke();
     }
  });
  m.map.wrapT=1000;m.metalness=.19;m.roughness=.7;m.side=2;m.polygonOffset=false;mcioBundle.braid=m;
 }
 const geo=new Ye(),attr=new Fe(new Float32Array(pos),3);
 geo.setAttribute('position',attr);geo.setAttribute('normal',new Fe(new Float32Array(normal),3));geo.setAttribute('uv',new Fe(new Float32Array(uv),2));geo.setIndex(ix);
 const sleeve=sl(g,geo,mcioBundle.braid,0,0,0);sleeve.userData.joint=true;
 h.parkLong=longMcioDesk(h,sleeve,length,N);
 const flex=s6?s6Braid(h,spine,length,geo,N):null;
 let lastA=-1,lastB=-1,lastPre=-1,lastCarry=-1;
 h.follow=(carry=0)=>{
  const a=near.position.y,b=s6?pull:far.position.z;
  h.nearCatch(a);h.farCatch(b);
  if(s6){
   // Once both plugs leave, the tray may return without dragging the
   // parked lead. The desk carrier then cancels this same service frame.
   const pre=carry?1:(joints.get('daughter-1/prelift')?.pose||0);
   const back=8*Ze(carry,.096,.148);
   const forward=(-106-h.points.at(-1)[2])*Ze(carry,.24,.62);
   // joint.apply resets the local position even if the stroke was unchanged.
   // The stroke is measured in the plug frame, independently of tray lift.
   const rise=aomServiceRise(pre);
   far.position.set(0,rise-b,0);
   near.position.z=-back;far.position.z+=forward;
   if(lastA!==a||lastB!==b||lastPre!==pre||lastCarry!==carry){
    lastCarry=carry;flex(pre,rise,a,b,carry,back,forward);sleeve.userData.pickRanges=null;
    lastA=a;lastB=b;lastPre=pre;
   }
   return;
  }
  if(lastA===a&&lastB===b)return;
  lastA=a;lastB=b;
  for(let j=0,i=0;j<ts.length;j++){
   const dy=a*ts[j][0],dz=b*ts[j][1];
   for(let k=0;k<=N;k++,i+=3){attr.array[i+1]=pos[i+1]+dy;attr.array[i+2]=pos[i+2]+dz}
  }
  attr.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();
 };
}
// The lead-ins share the connector centres with the motherboard and riser.
// Control points are in chassis millimetres, excluding both rigid plug bodies.
function signalRoute(cpu,pair,leg,slot){
 const left=cpu===2,aiom=slot===null;
 const x=pair===5?frontLanes[2-cpu][(left?1:3)-leg]:cpuLanes[2-cpu][(pair-1)*2+leg];
 const z=pair===5?86.6:-100,[endX,endZ]=aiom?[-33+26*leg,-216]:daughterPort(slot,leg);
 const points=[[x,24,z]];
 if(pair!==5){
  // The flat pair has a folded path built from the two measured end datums.
  points.push([endX,54.1,endZ+9]);
 }else{
  points.push([x,33.9,z],[x,39,z]);
  const outer=left?-1:1,side=outer*(leg?202.6:211.5),up=leg?59.2:70.4;
  const y=left?37.5:29.8,run=leg?-139.03:-162;
  points.push([x,up,leg&&!left?73.5:86.6],[side,up,leg&&!left?73.5:86.6],[side,up,52],[side,up,-21],[side,up,-92],
    [side,up-2,-116]);
  // Guide the A bundle between the two corner posts, above its B partner.
  if(leg)points.push([side,y+1,-125],[outer*201,y,run],[outer*185,y,run]);
  else points.push([side,up-8,-118],[outer*201,y+6,-128],[outer*197.3,y+4,-136],[outer*197.3,y+3,-152],[outer*197.3,y+2,-167],[outer*167,y,-168]);
  if(aiom){
   // Both AIOM bundles cross over the top edge of the vertical I/O riser.
   points.push([135,y,run],[100,y,run],[83,33,run],[70,45.1,run],[58,45.1,run],[41,45.3,run],[29,33.4,run],[17,y,run],[endX,y,run],[endX,20,-180],[endX,19.1,-191],[endX,19.1,-197],[endX,19.1,-207]);
  }else{
   const lane=endX+(leg?39:26);
   points.push([-125,y,run],[-58,y,run],[lane,y,run],[lane,y,-185],
    [lane,34.5,-211],[lane,27.6,endZ+21],[lane,23.5,endZ],
    [endX+12,23.5,endZ],[endX+6,23.5,endZ],[endX+2.6,24.21,endZ],
    [endX+.49,26.33,endZ],[endX,29.1,endZ],[endX,39,endZ]);
  }
 }
 lead(aiom?'aiom':'signal',mcioName(cpu,pair,leg),aiom?'JMCIO-RA'+(leg+1):'子板 S'+slot+' · '+'AB'[leg],points,
 aiom?'AIOM 输入示例。两条 MCIO ×8 接入主板后部的 JMCIO-RA1 和 RA2。复接前查验原线签。':'这根 MCIO ×8 与同组另一根配对，为'+(slot===6?' CX-7':' GPU '+(slot<5?slot:slot-4))+' 提供 PCIe 5.0 ×16。A / B 为本例的分支标记。');
}
for(const cpu of [2,1])for(let k=1;k<=5;k++)for(let j=0;j<2;j++)signalRoute(cpu,k,j,k<5?k+(cpu===2?0:8):cpu===2?6:null);
for(let i=0;i<8;i++){
 const feed=i<4?i*2:i*2+2,[x,z]=gpuFeeds[feed],to=Ia[i]+12;
 lead('power','GPU_PWR'+(feed+1)+' / '+(feed+2),'H100 '+(i+1)+' · 16 针',gpuPowerRoute(x,z,to),'本例采用 CBL-PWEX-0962Y-30 型 Y 线。主板两个 8 针，卡端一个 12+4 针。GPU_PWR 对应手册的 JPWR。配对和线色仅作示意，按原机线号复核，勿混接 CPU 或背板电源。','gpu-'+(i+1));
 harness.at(-1).branch=[x,24,z+13];
}
// CBL-PWEX-1069 rev D. The folds and ties are illustrative. Cable colours
// and 1x4 connector pitch follow MNL-2614 §4.4 and the Supermicro parts list.
const trayColors=[0x232528,0xd42343,0xf0b630,0x1577bd];
function trayFanPath(i){
 const rear=!!(i&1),left=i>=6,cx=gh[3-(i>>1)]-40.3,u=fanHeaders[i]-cx,z=rear?119:177;
 const p=[[u,24,103.2],[u,28.2,103.2],[u,39,103.2]];
 if(!rear){
  const bend=[12,23,14.5,12][i>>1];
  p.push([u,49,109],[bend,49,109],[bend,49,136],[80,49,136],[80,30,left?139:136]);
  if(!left)p.push([48,30,136],[48,30,149],[48,30,177],[0,40,177]);
  else p.push([6,30,139],[-4,30,142],[-4,30,168],[0,40,177]);
 }else{
  const bend=[80,76,68,56][i>>1];
  p.push([u,39,115],[bend,39,115],[bend,39,133],[12,39,133],[12,20.5,132]);
  if(!left)p.push([40,23.5,132],[40,30,149],[40,30,166],[0,41,166],[0,41,145],[0,41,119]);
  else p.push([12,21,113],[49,21,113],[49,21,140],[0,21,140],[0,25,119]);
 }
 p.push([0,56.15,z],[0,62,z]);
 return p.map(([x,y,d])=>[x+cx,y,d]);
}
for(let i=0;i<8;i++){
 const fan=[3,7,2,6,1,5,0,4][i];
 lead('fan','FAN'+(i+1),'风扇座 '+(fan+1),trayFanPath(i),'四芯风扇线束。模块向上脱离底部盲插座，插座和延长线留在风扇架上。图中座号和余线走向为示意，复接时按原机线签和防呆筋核对。');
}
for(let i=0;i<2;i++){
 lead('fan','FAN'+(i+9),'CPU '+(i+1)+' 散热风扇',coolerFanRoute(i),'四针 PWM 风扇线。握住插壳沿针脚方向拔出，脱离后移开线束。导线固定在风扇框下角，随散热器移出。走线为示意，复接时按原机线签核对。','sink-'+(i+1));
}
for(let i=0;i<2;i++){
 lead('power','BP_PWR'+(i+1),'背板电源 '+(i+1),bpRoute(i),'本例使用两条 CBL-PWEX-1142-60 双排 8 针线，主板第三个接口留空。走线和配对为示意，线色不代表针序。按原机线签复接，勿与 GPU 供电线混接。');
}
// One CBL-SAST-1272-100, with Slimline x4 plugs on both ends.
function slimRoute(){
 const route=[[-195,25,-100],[-195,34.5,-100],[-195,36.0,-100]];
 for(let k=1;k<=6;k++){
  const a=k*Math.PI/12,run=14*(1-Math.cos(a));
  route.push([-195-run*.44,36+14*Math.sin(a),-100+run*.9]);
 }
 // Rise above TB826, then pass outboard of the fan shelf's centre plate.
 route.push([-207,49,-74],[-209,44,-59],[-209,44,38],[-209.75,45,72],
   [-210.75,54,113],[-211.6,53.5,133],[-213,53.5,147],[-213,53.5,156],[-206,49.5,187],
   [-192,49,195],[-176,49,210],[-165,49,210],[-143,49,210],[-118,49,210],[-87,49,210],[0,50,214],[119,59,214],[143,66,214],[156,70,214]);
 for(let k=1;k<=6;k++){
  const a=k*Math.PI/12;
  route.push([156+15*Math.sin(a),70,229-15*Math.cos(a)]);
 }
 return route.concat([[171,70,230.5],[171,70,240]]);
}
lead('storage','SATA0–1 · Slimline ×4','背板 SlimSAS · 20–23',slimRoute(),'主板上的两路 SATA 共用一条 Slimline ×4 线。这里把它接到背板的 20–23 号端口组，示例仅启用 20、21 号位。具体盘位和线缆按原机核对。');
lead('control','JF1','TB826 · JP1',[
 [-207,24,21.46],[-212.45,34.3,62],[-212.45,34.3,68],[-211.75,30,80],
 [-207.75,28.5,87],[-207.75,28.5,91],[-204.7,28.5,128]
],'CBL-0071L 两端均为 16 位插头。JF1 的 1–16 脚接入插头，17、18 位无针，19、20 脚留在插头外。沿侧壁的走线为示意，未展示余线。');
// CBL-PWEX-1080-10. Bow height (mm) and twist at each bend (rad).
// Sampled for 100 mm of exposed wire, plus 3.4 mm inside each crimp.
// The two inside cores take a slightly shorter path than the outside pair.
const standbyBends=[
 [6.966,-0.4907,-0.0638],[8.307,-0.4251,0.0288],[9.531,-0.346,0.1267],
 [10.643,-0.2571,0.2288],[11.639,-0.1674,0.3322],[12.51,-0.0959,0.4313],
 [13.247,-0.0762,0.5167],[13.837,-0.1399,0.5801],[14.246,-0.2817,0.6245],
 [14.432,-0.4697,0.6613],[14.357,-0.6788,0.7008]
];
function standbyRoute(d,bow){
 const z=standbyEnds[1][2]+6.6+28*d;
 return [[-57.7,34.4,-120.6],[-57.7,39,-120.6],[-57.7,44.15,-120.6],
  [-51,50.4,-117.5],[-33,50.4,-112.352],[-17+d,50.4+.83*bow+2*d,-107.776+5.5*d],
  [-5-4*d,53+bow,-109+14.5*d],[1.75*d,54+(.45+.125*d)*bow,-114+18.5*d],
  [0,54.8-3*d,-123+19.5*d],
  [0,54.8,z+5.8],[0,54.8,z]];
}
lead('standby','JPW_STBY1','子板 STBY PWR',[standbyEnds[0],...standbyRoute(0,standbyBends[0][0]),standbyEnds[1]],'CBL-PWEX-1080-10，双排 4 针 MiniFit，10 cm，16 AWG。线色和走线仅供辨认，复接时请核对原机线签和锁扣方向。');
Nr.push({kind:'wire',name:'内部线缆',count:harness.length,fixed:true,spec:'信号 · 供电 · 风扇 · 前面板',description:'',tip:'此处展示一套教学线序，实机以线标、板卡版本及厂商线表为准。逐根对照两端，不能只按颜色插线。板间接插件与电源盲插座不计作软线。'});
// Both halves share the same shoulder datum. A vacant board socket has no
// training target. Use the endpoint itself so A and B cannot be interchanged.
function tagTerminal(group){
 const {x,y,z}=group.position;
 const same=v=>Math.abs(x-v[0])<.005&&Math.abs(y-v[1])<.005&&Math.abs(z-v[2])<.005;
 for(const h of harness){
  const key=same(h.points[0])?'a':same(h.points.at(-1))?'b':h.branch&&same(h.branch)?'branch':null;
  if(key){group.userData.terminal=h.id+'/'+key;return}
 }
}
function leadName(i){return harness[i-1].from}
function wireInfo(i){
 const h=harness[i-1];return '<div class="pathlabel"><b>'+h.from+'</b> → <b>'+h.to+'</b></div>'+h.desc;
}
function tube(parent,path,color,radius,segments=36){
 const curve=new Qa(path.map(p=>new I(...p)));
 return sl(parent,new Zr(curve,segments,radius,7,false),kt(color,.11,.61),0,0,0);
}
// Turn a loose plug around its own shoulder. The jacket follows the same
// rigid turn close to the crimp and eases back to the interpolated run.
// The correction is zero at both endpoints, including after a reverse seek.
function wireTipFrame(carrier,turn){
 const from=new I(),v=new I(),dst=new I();
 let blend=0;
 return {
  align(t,origin,rest,rise=0){
   blend=t;from.copy(origin);from.y+=rise;
   carrier.quaternion.identity().slerp(turn,t);
   carrier.position.lerpVectors(from,rest,t).sub(v.copy(origin).applyQuaternion(carrier.quaternion));
  },
  follow(point,weight){
   if(!weight||!blend||blend===1)return;
   v.copy(point).sub(from);
   dst.copy(v).applyQuaternion(turn);
   dst.lerp(v,1-blend);
   point.addScaledVector(v.applyQuaternion(carrier.quaternion).sub(dst),weight/(1-blend));
  }
 };
}
function finishWireShape(mesh){
 const geo=mesh.geometry;
 mesh.userData.pickRanges=null;
 geo.attributes.position.needsUpdate=true;
 geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
}
const flexWires=[];
function flexTail(){
 for(const a of flexWires){
  const link=joints.get(a.id),value=link.pose??link.t;
  if(a.yFeed){
   const u=a.yFeed[0].position.y-24,v=a.yFeed[1].position.y-24;
   if(value===a.last&&a.a===u&&a.b===v&&a.flat===a.park)continue;
   a.a=u;a.b=v;a.flat=a.park;
  }else if(value===a.last)continue;
  a.last=value;
  a.bend(link.g.position.clone().sub(a.home),link.g.rotation.y,a.a,a.b,a.flat);
 }
}
// SNK-P0084AP4. The four leads leave the fixed lower corner of the fan.
// Wire colours follow MNL-2614 §4.4. Routing and mirrored exits are illustrative.
function coolerFanRoute(i){
 const d=i?-1:1;
 return [[207*d,24,i?60:74],[201*d,43,68],[177*d,47,67.3],[152*d,47,68.8],
  [141*d,46,65.7],[138*d,44,58],[136*d,41.9,49],[135.6*d,41.75,42],[135.6*d,41.75,36.9]];
}
function coolerFanPlug(g){
 // Match the 1×4 board header (2.5 pitch). The pins enter four open pockets.
 const resin=0xf0ebdb,edge=0xd6d0bc;
 const profile=new Zs();
 profile.moveTo(-5.16,-2.03);profile.lineTo(5.16,-2.03);profile.lineTo(5.16,2.03);profile.lineTo(-5.16,2.03);profile.closePath();
 for(let j=0;j<4;j++){
  const x=2.5*(j-1.5),h=new Gs();
  h.moveTo(x-.86,-.89);h.lineTo(x-.86,.89);h.lineTo(x+.86,.89);h.lineTo(x+.86,-.89);h.closePath();profile.holes.push(h);
  C(g,0x37352f,x,0,-1.28,1.75,1.81,.22);
  for(const side of xe)C(g,0xb9a779,x+.397*side,0,-1.976,.156,1.23,1.308);
  C(g,0x6b6557,x,0,3.26,1.75,1.81,.32);
  C(g,0x6c685f,x,2.032,.03,1.09,.056,1.82);
  C(g,0xb4a589,x,2.069,.31,.85,.048,.89);
 }
 sl(g,new vs(profile,{depth:6.74,bevelEnabled:false}),resin,0,0,-2.86);
 for(const x of [-4.74,2.37])C(g,edge,x,-2.45,.51,.77,1.05,5.94,.12);
 C(g,edge,-1.18,-2.67,2.94,7.78,.68,1.07,.13);
 C(g,edge,-1.18,-2.234,-1.86,6.32,.46,.87,.1);
 for(const sign of xe)C(g,edge,sign*4.74,0,3.65,.8,4.26,.62,.13);
}
function drawCoolerFan(g,h){
 const [start,...route]=h.points,end=route.at(-1),side=Math.sign(start[0]);
 const outlet=Xe(g,...end);
 // Strain relief under the stationary flange, behind the guard and clear of the driver.
 C(outlet,0x21252a,0,.13,-1.77,4.5,3.16,3.62,.47);
 C(outlet,0x363a40,0,.12,-.4,4.17,3.26,1.06,.21);
 C(outlet,0x16191c,0,0,.11,3.28,3.09,.15,.07);
 const n=90,rings=7,radius=.56;
 const wires=[0x25272b,0xc33038,0xe9bd26,0x2575bb].map(col=>{
  const geo=new Zr(new Qa([new I(),new I(0,1,0)]),n,radius,rings,false);
  const mesh=sl(g,geo,kt(col,.05,.45),0,0,0);mesh.userData.joint=true;return mesh;
 });
 // Two passes of corner cutting keep the straight entry tangents and soften the turns.
 const smooth=pts=>{
  for(let j=0;j<2;j++){
   const line=[pts[0]];
   for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i];line.push(a.clone().lerp(b,.25),a.clone().lerp(b,.75));
   }
   line.push(pts.at(-1));pts=line;
  }
  return pts;
 };
 let length=0,last=-1;
 function flex(p,t,yaw=0){
  if(t===last)return;last=t;
  const x=p.x*side,y=p.y,z=p.z,fwd=66.15-z;
  const path=height=>smooth([
    new I(p.x,y+3.36,z),new I(p.x,y+5.76,z),
    new I((x-2.07)*side,y+10.8,z+.09*fwd),
    new I((x-4.65)*side,y+13.7,z+.64*fwd),
    new I((x-10.5)*side,y+16.8,66.15),
    new I((x-17)*side,47+height*.68,67.4),new I((x-30)*side,47+height,67.6),
    new I((153-(207-x)*.18)*side,47+height*.75,68.6),
    new I(141*side,46+height*.19,65.7),...route.slice(4).map(q=>new I(...q))
  ]);
  const span=ps=>ps.reduce((d,q,i)=>i?d+q.distanceTo(ps[i-1]):0,0);
  // Loose wire rises into an arch as the plug is drawn clear. Preserve its length.
  if(!length)length=span(path(0));
  let lo=0,hi=55;
  if(t)for(let j=0;j<10;j++){
   const mid=(lo+hi)/2;if(span(path(mid))<length)lo=mid;else hi=mid;
  }
  const points=new Qa(path(lo)).getSpacedPoints(n),strand=wires.map(()=>[]);
  points[1].set(p.x,y+3.36+length/n,z);
  const U=new I(0,0,1),V=new I(),T=new I(),A=new I(),B=new I();
  for(let k=0;k<=n;k++){
   T.subVectors(points[Math.min(n,k+1)],points[Math.max(0,k-1)]).normalize();
   V.crossVectors(T,U).normalize();U.crossVectors(V,T).normalize();
   const arc=length*k/n,wrap=Ze(arc,1.1,12.9),angle=side*10.8*Ze(arc,10,length-3.5)+yaw*(1-Ze(arc,5,length*.51));
   A.copy(U).multiplyScalar(Math.cos(angle)).addScaledVector(V,Math.sin(angle));
   // Keep both end frames stationary in their respective fittings.
   if(k===0)A.set(Math.sin(yaw),0,Math.cos(yaw));
   const lock=Ze(arc,length-18,length-2);
   if(lock)A.lerp(new I(.7071*side,-.7071,0),lock).normalize();
   B.crossVectors(T,A).normalize();
   for(let j=0;j<4;j++){
    const a=(1.5-j)*2.5*(1-wrap)+[1,0,0,-1][j]*wrap;
    const b=[0,1,-1,0][j]*wrap;
    strand[j].push(points[k].clone().addScaledVector(A,a).addScaledVector(B,b));
   }
  }
  // Update the same buffers for every frame, including reverse motion and reset.
  for(const [j,mesh] of wires.entries()){
   const geo=mesh.geometry,{position:pos,normal}=geo.attributes,line=strand[j];
   U.set(0,0,1);
   for(let k=0;k<=n;k++){
    T.subVectors(line[Math.min(n,k+1)],line[Math.max(0,k-1)]).normalize();
    V.crossVectors(T,U).normalize();U.crossVectors(V,T);const q=line[k];
    for(let m=0;m<=rings;m++){
     const idx=k*(rings+1)+m,angle=-m*2*Math.PI/rings;
     A.copy(U).multiplyScalar(Math.cos(angle)).addScaledVector(V,Math.sin(angle));
     pos.setXYZ(idx,q.x+radius*A.x,q.y+radius*A.y,q.z+radius*A.z);
     normal.setXYZ(idx,A.x,A.y,A.z);
    }
   }
   mesh.userData.pickRanges=null;pos.needsUpdate=normal.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();
  }
 }
 const plug=joint(g,h.device+'/plug',...start,(node,t)=>{
  // Clear the pins vertically first. Keep the housing inside the BP / SATA leads.
  node.position.y+=2.75*Ze(t,0,.22)+13.25*Ze(t,.29,.74);
  node.position.x-=side*(4.9*Ze(t,.16,.46)+(side>0?17.1:12.1)*Ze(t,.64,1));
  node.position.z+=(68.75-start[2])*Ze(t,.26,.64);
  // Quarter-turn the free FAN9 plug through the gap behind P1-PCIe5B.
  node.rotation.y=side>0?Math.PI*.5*Ze(t,.68,.94):0;
  if(side>0)node.position.z-=2.05*Ze(t,.91,1);
  flex(node.position,t,node.rotation.y);
 });
 coolerFanPlug(harnessFrame(plug,true));flex(plug.position,0);
 target(plug,h.id+'/a',0,0,0);target(g,h.id+'/b',...end);
}

function drawHarness(parts,body){
 for(const [index,h] of harness.entries()){
  const g=makePart(parts,h.id),pts=h.points,start=pts[0],end=pts.at(-1);
  if(h.type==='standby'){standbyBundle(g,h);continue}
  if(h.type==='storage'){slimHarness(g,h);continue}
  if(h.from.startsWith('BP_PWR')){bpBundle(g,h);continue}
  if(h.type==='fan'&&!h.device){trayHarness(g,h,body);continue}
  if(h.device?.startsWith('sink-')){drawCoolerFan(g,h);continue}
  const isGPU=h.device?.startsWith('gpu'),signal=h.type==='signal'||h.type==='aiom';
  if(isGPU){
   const bundle=Xe(g);bundle.userData.joint=true;
   const feed=gpuFeedPair(g,h);
   const cable={id:h.device+'/plug',home:new I(...end),last:0,bend:gpuPowerBundle(bundle,h),yFeed:feed,a:0,b:0,park:0,flat:0};
   flexWires.push(cable);
   h.poseY=t=>{cable.park=t};
  }
  if(h.type==='control'){panelBundle(g,h);continue}
  if(signal){
    if(h.type==='signal'&&!h.to.includes('S6 ·'))gpuRibbon(g,h,index);
    else mcioBundle(g,h);
  }
  const source=isGPU?null:harnessFrame(Xe(h.cpuHead||g,...start),signal);
  if(signal)mcioTail(source,true,index);
  if(signal)target(h.cpuHead||g,h.id+'/a',start[0]+2.55,start[1]+1.42,start[2]+5.8);
  if(isGPU){
   const head=Xe(g);head.userData.joint=true;
   const plug=joint(head,h.device+'/plug',...end,(u,t)=>{
    // Withdraw squarely. Only after the pins clear, carry the sleeve and
    // upper return sideways together, leaving room for the SP5 lift.
    const lift=Ze(t,.57,1),turn=u.rotation.y=gpuParkAngle*lift;
    u.position.z+=13*Ze(t,0,.57);
    u.position.y+=3.25*lift;
    if(turn)gpuFold(u.position,end[0]-1.18,turn,13);
    joints.get(h.device+'/clip')?.apply();
   });
   hpwrTail(plug,h.device);
   target(plug,h.device+'/plug',-4.99,5.6,-2.8);
  }else{
   const b=Xe(h.ioHead||g,...end);
   if(signal){if(h.to.includes('S6 ·')){b.rotation.x=Math.PI/2;b.rotation.z=Math.PI/2}mcioTail(b,false,index)}
  }
  if(isGPU)target(joints.get(h.device+'/plug').g,h.id+'/b',-4.99,5.6,-3.83);
  else if(signal){
   const below=h.to.includes('S6 ·');
   target(h.ioHead||g,h.id+'/b',end[0]+(below?-2.55:5.8),end[1]+(below?-1.42:2.55),end[2]+(below?5.8:1.42));
  }
 }
}
// Connector-local +Z always points toward the bundle. Small details batch with
// the static part, or with the moving plug and its independently movable latch.
function harnessFrame(parent,longitudinal=false){
 const g=Xe(parent);g.rotation.x=-Math.PI/2;if(longitudinal)g.rotation.z=Math.PI/2;return g;
}
function tailStrand(g,color,x,y,z,X,Y,Z,r){
 const d=new I(X-x,Y-y,Z-z),len=d.length();
 const wire=yt(g,color,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,'y',6);
 wire.quaternion.setFromUnitVectors(new I(0,1,0),d.normalize());
}
// CBL-PWEX-1142-60. The two banks are 3 mm pitch. The exposed ribbon
// has four yellow and four black leads. Colour is for identification only.
function bpRoute(i){
 const z=-87-19*i,x=i?-2:138;
 const route=i?
    [[204,48,z,14.5],[212.55,48,-72,20],[214,48,-43,29],[214,48,0,30],
     [214,39,57,40],[214,39,109,31],[214,16,144,25],[214,16,193,37],
     [-20.9,16,193,10.7],[-20.9,16,215,9.31],[-2,16,215,9.3]]:
    [[204,42.8,z,12.3],[204,42.8,-70,21],[211.45,37,-38,27],[211.45,37,92,36],
     [211.45,34,166,32],[211.45,34,197,14],[42,34,197,10.4],[42,34,218,10.4],
     [60,34,218,29],[111,16,218,28],[138,16,218,10.6]];
 return [[204,24,z],[204,28.44,z],...route,[x,16,230.86],[x,16,235.3]];
}
// The plug datum is the mating shoulder. Local +Z faces the cable, +Y the catch.
function bpSocket(g){
 tagTerminal(g);
 const shell=0x25292e,face=0x363a40,contact=kt(0xc2b587,.64,.35);
 C(g,shell,0,0,-7.18,13.84,7.69,3.64,.19);
 for(const d of xe){
  C(g,shell,d*6.56,0,-2.7,.72,7.68,5.38);
  C(g,shell,0,d*3.46,-2.7,12.40,.76,5.38);
  C(g,face,d*6.56,0,-.41,.76,7.69,.73);
  C(g,face,0,d*3.46,-.41,12.40,.8,.73);
  for(let j=0;j<4;j++){
   const u=3*(j-1.5),v=d*1.5;
   C(g,0x101215,u,v,-5.31,2.74,2.74,.17);
   C(g,contact,u,v,-3.33,.62,.60,4.02,.065);
  }
 }
 // Stop on the latch side. The plug hook rests just behind its square face.
 C(g,face,0,4.04,-1.44,2.81,.54,1.17,.08);
 C(g,face,0,3.91,-.56,2.81,.46,.94,.07).rotation.x=.3;
}
function bpPlug(g,rocker){
 const shell=0x2c3035,edge=0x41454a,metal=kt(0xbfc2bb,.72,.29);
 const holes=[];
 for(const d of xe)for(let j=0;j<4;j++){
  const x=3*(j-1.5),y=d*1.5;
  holes.push([x,y,2.34,2.34]);
  const s=1.29,b=.54;
  // The two clipped corners are visible from the open end of each tube.
  const key=[[-s,-s],[s,-s],[s,s-b],[s-b,s],[-s+b,s],[-s,s-b]].map(([u,v])=>[u,d*v]);
  netSheet(g,shell,x,y,-2.35,key,[[0,0,1.55,1.52]],[],4.72);
  C(g,metal,x,y-.59,-2.08,1.25,.16,3.66);
  for(const f of xe)C(g,metal,x+f*.40,y,-2.08,.18,1.05,3.66);
  C(g,0x15171b,x,y,4.21,2.36,2.36,.51);
 }
 netSheet(g,shell,0,0,2.35,[[-6.35,-3.11],[6.35,-3.11],[6.35,3.11],[-6.35,3.11]],holes,[],4.70);
 for(const d of xe){
  C(g,edge,4.74*d,3.34,4.26,3.2,.56,.88,.08);
  C(g,edge,1.22*d,3.87,1.14,.69,1.59,1.39,.08);
 }
 C(rocker,shell,0,4.79,.77,3.68,.74,7.68,.11);
 C(rocker,edge,0,4.29,-2.66,3.49,.79,1.02,.09);
 C(rocker,edge,0,5.41,4.14,3.76,.83,.95,.1).rotation.x=.18;
}
function bpBundle(g,h){
 const second=h.from==='BP_PWR2',points=h.points.slice(1,-1).map(p=>p.slice());
 // Lift the second lead outboard as it bends over the first plug.
 if(second)points[0][0]=points[1][0]=212.55;
 const spine=[new I(...points[0])];
 function line(b){
  const a=spine.at(-1),length=a.distanceTo(b);if(length<1e-5)return;
  const n=Math.ceil(length/1.75);
  for(let j=1;j<=n;j++)spine.push(a.clone().lerp(b,j/n));
 }
 // The two folds ahead of the tray store the excess of the 60 cm harness.
 for(let k=1;k<points.length-1;k++){
  const p=new I(...points[k]),a=p.clone().sub(new I(...points[k-1])),b=new I(...points[k+1]).sub(p);
  const A=a.length(),B=b.length();a.normalize();b.normalize();
  const axis=a.clone().cross(b),angle=Math.atan2(axis.length(),a.dot(b));
  if(angle<.001)continue;
  const slope=Math.tan(angle/2),r=Math.min(points[k][3],(k===1||k===points.length-2||second&&k===8 ? .93 : .499)*Math.min(A,B)/slope);
  const start=p.clone().addScaledVector(a,-r*slope),n=Math.ceil(angle/.102);
  const centre=axis.normalize().clone().cross(a).multiplyScalar(r).add(start);
  line(start);
  for(let j=1;j<=n;j++)line(start.clone().sub(centre).applyAxisAngle(axis,angle*j/n).add(centre));
 }
 line(new I(...points.at(-1)));
 const up=new I(0,1,0),end=spine.length-1,arc=[0],lanes=Array.from({length:8},()=>[]);
 for(let k=1;k<=end;k++)arc.push(arc.at(-1)+spine[k].distanceTo(spine[k-1]));
 for(let k=0;k<=end;k++){
  const p=spine[k],t=spine[Math.min(end,k+1)].clone().sub(spine[Math.max(0,k-1)]).normalize();
  const side=t.clone().cross(up);
  if(side.lengthSq()<1e-8)side.set(-1,0,0);else side.normalize();
  const width=side.clone().cross(t),dist=Math.min(arc[k],arc[end]-arc[k]);
  // Separate the two rows before bringing them into the same plane.
  const spread=Ze(dist,23,45),flat=Ze(dist,42,58),pitch=3-.98*spread;
  const q=p.clone();
  if(second)q.x-=8.55*(1-Ze(arc[k],1,30));
  for(let j=0;j<8;j++){
   const d=j<4?-1:1;
   lanes[j].push(q.clone().addScaledVector(width,(j%4-1.5)*pitch+d*4.04*spread).addScaledVector(side,d*1.5*(1-flat)));
  }
 }
 // A single paper label lies inside a clear wrap on the flat section.
 const label=Xe(g,second?214:211.45,second?39:37,second?82:7);
 const tag=Ks(37,16,11,c=>{
  c.fillStyle='#eeeee8';c.fillRect(0,0,37,16);
  c.fillStyle='#292b2c';c.textAlign='center';
  for(let j=0;j<91;j++)c.fillRect(3.5+j*.33,1.03,.095+.067*((j*17+j*j)%5),3.32);
  c.font='1.86px monospace';c.fillText('672042478972',18.5,6.56);
  c.font='bold 2.09px sans-serif';c.fillText('SUPER MICRO',18.5,9.02);c.fillText('CBL-PWEX-1142-60',18.5,11.80);
  c.font='1.98px sans-serif';c.fillText('Rev 1.00  8A  CHN',18.5,14.54);
 });
 C(label,0xd6d7d1,-.984,0,0,.18,16,37);
 sl(label,new gn(37,16),tag,-1.082,0,0).rotation.y=-Math.PI/2;
 const film=kt(0xb9bdba,.08,.26).clone();film.transparent=true;film.opacity=.19;film.depthWrite=false;
 C(label,film,0,0,0,2.25,16.17,37.9,.51);
 bpMovingEnds(g,h,lanes,label);
}
// Distinct clearances at the overlapping horizontal returns. Position is
// measured from the detached plug pose. X goes across the motherboard.
const yClearPaths=[
 [[0,20,-20]],
 [[2,12,-6],[4,14,-6],[6,14,-12],[2,20,-18]],
 [[8,6,-12],[8,6,-14],[2,16,-22]],
 [[4,0,-10],[8,4,-14],[8,6,-16],[0,35,-23]],
 [[-4,12,-12]],
 [[3,0,-12],[4,3,-15],[0,35,-23]],
 [[6,16,-16],[2,20,-20]],
 [[6,14,-16],[6,15,-18],[4,16,-18],[0,35,-23]]
];
function moveYLead(h,w,t){
 const path=[[0,0,0],...yClearPaths[+h.id.slice(5)-21],[0,140,-23],[0,183,-23]];
 const lengths=path.slice(1).map(([x,y,z],i)=>Math.hypot(x-path[i][0],y-path[i][1],z-path[i][2]));
 let s=t*lengths.reduce((a,b)=>a+b,0);
 for(let k=1;k<path.length;k++){
  const [x,y,z]=path[k-1],next=path[k],dx=next[0]-x,dy=next[1]-y,dz=next[2]-z;
  const d=lengths[k-1];
  if(s<=d||k===path.length-1){
   const u=Math.min(1,s/d);
   w.x+=x+u*dx;w.y+=y+u*dy;w.z+=z+u*dz;
   return;
  }
  s-=d;
 }
}

// Supermicro CBL-PWEX-0962Y-30, IT Creations 153980 views 0–4.
// One independent three-pair loom per 8-position plug. The last strip of
// woven tape at the card covers both combs. This is an exterior model only.
const gpuParkAngle=-1.16;
function gpuFold(p,x0,turn,pull){
 // Rotate about the vertical riser, taking in 6*(1-cos) mm of slack.
 const c=Math.cos(turn),s=Math.sin(turn),x=p.x-x0,z=p.z+86-pull;
 p.x+=(c-1)*x+s*z;
 p.z+=(c-1)*(z+6)-s*x;
}
function gpuPowerRoute(x,z,to){
 // Stay behind the fully raised SP5 force frame, then return above
 // the T20 screw. The turn has a straight lead-in before the GPU boot.
 const outer=Math.abs(to)>165,s=x<0?1:-1,u=to-1.18,w=s*65+(u-x)*.47,a=x+w;
 const b=to>-160&&to<-120?-4:0;
 const lane=({'-154':-149,'-134':-118,'-114':-107,'-94':-81,74:57,94:86,114:99,134:123})[x];
 return [[x,24,z],[x,28.4,z+6.5],[x,34,z+6.5],
  [x,47.9,-124.2],[lane,50.9,-118],[lane,51,-99],
  [lane,51,-89.5],[lane,56.8,-81.1],[lane,73,-81.3],
  [lane+(a-lane)*.59,83,-83.6],[(a+u)*.5,95,-85.6],
  [u+(a-u)*(outer ? .115 : .15),107,-86.1],[u+b,120.7,-87.68],
  [u+b,129.4,-85.6],[u+b,132.35,-79.4],[u+b,132.2,-75.8],
  [u+b,132.2,-70],[u+b,135.05,-63.1],[u+b,142,-60.2],
  [u+b*.8,148.95,-63.1],[u+b*.12,151.8,-70],
  [u,150,-77.85],[u,150,-78.4],
  [u,150,-79.7],[u,150,-81.7],[to,150,-84]];
}
function gpuPowerLoom(h){
 const points=h.points.slice(1,-1).map(p=>new I(...p)),axis=new I(1,0,0);
 // Sample the cubic B-spline and its tangent together. U and V span
 // the local cross-section, including the return bend by the card.
 const knot=n=>points[Math.max(0,Math.min(n,points.length-1))];
 const lanes=[],steps=(points.length-1)*5;
 for(const side of xe)for(const pair of [-1,0,1])for(const row of xe)lanes.push({side,pair,row,path:[]});
 for(let k=0;k<=steps;k++){
  const v=k/5,j=Math.floor(v),t=v-j,r=1-t,A=knot(j-1),B=knot(j),C=knot(j+1),D=knot(j+2);
  const here=A.clone().multiplyScalar(r*r*r/6).addScaledVector(B,(4-6*t*t+3*t*t*t)/6).addScaledVector(C,(1+3*t+3*t*t-3*t*t*t)/6).addScaledVector(D,t*t*t/6);
  const T=A.clone().multiplyScalar(-r*r).addScaledVector(B,3*t*t-4*t).addScaledVector(C,1+2*t-3*t*t).addScaledVector(D,t*t).normalize(),U=new I().crossVectors(T,axis).normalize(),V=new I().crossVectors(U,T);
  if(!k)here.copy(points[0]);if(k===steps)here.copy(points.at(-1));
  here.y-=.1*Ze(v,19,21);
  const narrow=Ze(v,.44,2.7),fan=Ze(v,17.3,19.6),end=Ze(v,17.3,19.6);
  const angle=Math.PI/2*Ze(v,6.6,10),c=Math.cos(angle),s=Math.sin(angle);
  const pitch=3-.54*narrow+.56*fan,span=1.5-.27*narrow+.33*fan;
  const turn=Ze(v,10,13)*(1-Ze(v,17.3,19.6));
  for(const {side,pair,row,path} of lanes){
   const du=side*(6.5-2.12*narrow+.15*end-.91*turn)+pair*(pitch-.19*turn)*s+row*span*c*side;
   const dv=side*1.5*(1-narrow)+pair*pitch*c*side-row*span*s;
   const p=here.clone().addScaledVector(U,du).addScaledVector(V,dv);
   // Give each conductor a tangent half-circle and a straight run into the sleeve.
   if(v>13.35&&v<=21){
    const bottom=side*3.120+pair*2.08,top=side*4.53+pair*3.02;
    const y=131.7+bottom,r=(149.9-top-y)/2,z=-70.7+0.13*bottom;
    const theta=Math.PI*Math.max(0,Math.min(1,(v-15)/4)),mix=Ze(v,13.35,15);
    const run=v<15?(v-15)*5:v>19?(v-19)*(-78.525-z)/2:0;
    p.y+=(y+r*(1-Math.cos(theta))-p.y)*mix;
    p.z+=(z+r*Math.sin(theta)+run-p.z)*mix;
    const exit=points.at(-1).x,entry=points[14].x;
    const f=Ze(v,bottom<0&&entry!==exit?17.55:14.5,19);
    p.x+=(entry+(exit-entry)*f-row*(1.23+.33*f)-p.x)*mix;
   }
   // Match the 7.6 mm RDIMM spacing. Keep the outer looms clear
   // of the vertical travel of P1-K1 and P2-D1 / P2-C1.
   if(Math.abs(h.points.at(-1)[0])>165){
    const left=h.points[0][0]<0,mid=left?-177:188.4;
    const x=mid-row*(left ? .976 : 3.05);
    p.x+=(x-p.x)*Ze(v,10.04,11.83)*(1-Ze(v,15.9,19));
   }
   path.push(p.toArray());
  }
 }
 return lanes;
}
// White stock and artwork from the photographed label, scaled to fit the
// straight section under the card. The displayed barcode is illustrative.
let yWrapMaterial;
function gpuWrapLabel(){
 return yWrapMaterial??=Ks(15.45,7.55,24,c=>{
  c.fillStyle='#edeae0';c.fillRect(0,0,15.45,7.55);c.fillStyle='#22252a';
  for(let j=0;j<74;j++)if(j%8!==4)c.fillRect(.48+j*.195,.43,[.06,.11,.08,.16,.08][j%5],1.59);
  c.font='bold 1.22px monospace';c.fillText('UPC:672042510733',.51,3.55);
  c.fillText('SUPER MICRO COO:CHN',.51,5.06);
  c.font='bold 1.34px monospace';c.fillText('CBL-PWEX-0962Y-30',.51,6.82);
 });
}

function gpuPowerBundle(g,h){
 const lanes=gpuPowerLoom(h),n=lanes[0].path.length,rings=7,count=n*rings*lanes.length;
 const geo=new Ye(),pos=new Fe(new Float32Array(count*3),3),normal=new Fe(new Float32Array(count*3),3),rgb=new Fe(new Float32Array(count*3),3);
 const index=[],mat=kt(0xffffff,.08,.53).clone();mat.vertexColors=true;
 // Let the return take up the last tenth of the pull before the boot.
 // Cache both poses here so each strand only interpolates during motion.
 const shift=Array.from({length:n},(_,k)=>{
  const v=k/5,draw=.9*Ze(v,11,16.4)+.1*Ze(v,17.2,19.2);
  return [Ze(v,11,14),draw,Ze(v,5.83,7.3)-Ze(v,7.3,10),Ze(v,10.35,13.95)-draw];
 });
 const cs=Array.from({length:rings},(_,i)=>[Math.cos(2*Math.PI*i/rings),Math.sin(2*Math.PI*i/rings)]);
 for(const [i,lane] of lanes.entries()){
  // Jacket colours follow the photographed sample, not an electrical pinout.
  const tone=new Qt(lane.row>0?0xe8b631:0x24252a);
  lane.base=lane.path.map(p=>new I(...p));lane.path=lane.base.map(p=>p.clone());
  for(let k=0;k<n;k++)for(let j=0;j<rings;j++){
   const a=(i*n+k)*rings+j,b=(i*n+k)*rings+(j+1)%rings;
   if(k>=104)rgb.setXYZ(a,.017,.018,.021);else rgb.setXYZ(a,tone.r,tone.g,tone.b);
   if(k<n-1)index.push(a,b,a+rings,a+rings,b,b+rings);
  }
 }
 geo.setAttribute('position',pos);geo.setAttribute('normal',normal);geo.setAttribute('color',rgb);geo.setIndex(index);
 const bundle=sl(g,geo,mat,0,0,0);
 const ranges=[];
 for(let i=0;i<lanes.length;i++)for(let k=0;k<n-1;k+=6){
  const len=Math.min(6,n-1-k);
  ranges.push({box:new ln(),first:(i*n+k)*rings,last:(i*n+k+len+1)*rings,
               start:(i*(n-1)+k)*rings*6,count:len*rings*6});
 }
 bundle.userData.pickRanges=ranges;
 const T=new I(),U=new I(),V=new I();
 const wraps=[];
 let pose=null;
 function bend(delta,turn=0,a=0,b=0,flat=0){
  if(flat&&!pose)pose=gpuBenchPose(h,lanes);
  if(pose)pose.align(flat);
  const pull=turn?13:delta.z,lift=turn/gpuParkAngle,x0=h.points.at(-1)[0]-1.18;
  // Ease the horizontal run earlier, keeping the same 6.695 mm parked offset.
  const takeUp=/gpu-[2367]$/.test(h.device)?0:Math.sign(h.points[0][0])*(.5*pull+.06*delta.y);
  for(const [i,{base,path}] of lanes.entries()){
   for(let k=0;k<n;k++){
    const p=path[k].copy(base[k]);
    const rise=lanes[i].side===1?a:b;
    if(rise&&k<20){
     const s=k/5;
     p.y+=rise*(1-Ze(s,.75,3.18));
     p.z-=rise*.23*Ze(s,.45,1.94)*(1-Ze(s,1.95,3.44));
    }
    // Flex the left bank shallowly apart as each disconnected card end parks.
    if(lift&&k>=29&&k<45){
     const lane=h.id==='wire-22'?-2.1:h.id==='wire-24'?1.65:0;
     p.x+=lane*lift*Ze(k,29,34)*(1-Ze(k,40,45));
    }
    p.x+=takeUp*shift[k][2];
    p.y+=delta.y*shift[k][0];
    const v=k/5,dz=pull*(shift[k][1]+lift*shift[k][3]);
    p.z+=dz;
    if(turn&&v>9.4){
     // Open the two rows slightly through the twist. The sleeve and
     // all twelve ends follow the same rigid transform as the plug.
     p.x-=lanes[i].row*.65*lift*(Ze(v,9.4,11.25)-Ze(v,12.1,15.85));
     gpuFold(p,x0,turn*Ze(v,10.2,11.9),dz);
    }
    if(flat)pose.move(p,i,k,flat);
   }
   U.set(1,0,0);
   if(flat&&Math.abs(T.subVectors(path[1],path[0]).normalize().x)>.92)U.set(0,1,0);
   for(let k=0;k<n;k++){
    T.subVectors(path[Math.min(k+1,n-1)],path[Math.max(k-1,0)]).normalize();
    V.crossVectors(T,U).normalize();U.crossVectors(V,T);
    const p=path[k];
    for(let j=0;j<rings;j++){
     const a=(i*n+k)*rings+j;
     const c=cs[j][0],s=cs[j][1],x=c*U.x+s*V.x,y=c*U.y+s*V.y,z=c*U.z+s*V.z;
     pos.setXYZ(a,p.x+.944*x,p.y+.944*y,p.z+.944*z);normal.setXYZ(a,x,y,z);
    }
   }
  }
  for(const setBand of wraps)setBand();
  // Each vertex belongs to a picking span. Reuse its local bounds so the
  // renderer and the picker share the same cable envelope after a bend.
  const bounds=geo.boundingBox??=new ln();
  bounds.makeEmpty();
  for(const q of ranges)bounds.union(q.box.setFromArray(pos.array.subarray(q.first*3,q.last*3)));
  pos.needsUpdate=normal.needsUpdate=true;
  if(!geo.boundingSphere){geo.computeBoundingSphere();return}
  const {x,y,z}=bounds.getCenter(geo.boundingSphere.center),vertices=pos.array;
  let r2=0;
  for(let j=0;j<vertices.length;j+=3){
   const dx=vertices[j]-x,dy=vertices[j+1]-y,dz=vertices[j+2]-z;
   r2=Math.max(r2,dx*dx+dy*dy+dz*dz);
  }
  geo.boundingSphere.radius=Math.sqrt(r2);
 }
 bend(new I());
 // Each tie follows its own moving conductor frame, including during refit.
 for(let i=0;i<2;i++){
  const row=lanes[i*6+2].path,other=lanes[i*6+3].path;
  const band=k=>{
   const p=Xe(g);p.userData.joint=true;
   const refresh=()=>{
   const T=new I().subVectors(row[k+1],row[k-1]).normalize();
   const U=new I().subVectors(lanes[i*6+4].path[k],lanes[i*6].path[k]).normalize(),V=new I().crossVectors(T,U).normalize();
   U.crossVectors(V,T);p.position.lerpVectors(row[k],other[k],.5);p.quaternion.setFromRotationMatrix(new ae().makeBasis(U,V,T));
   };wraps.push(refresh);refresh();return p;
  };
  const strap=band(i?24:25);
  C(strap,0xe7e5dc,0,0,0,7.64,5.18,2.15,.56);
  C(strap,0xd3d1c7,0,i?2.82:-2.82,0,2.86,1.29,2.78,.25);
  if(i){
   const tag=band(21);tag.userData.terminal=h.id+'/carry';
   target(tag,h.id+'/carry',0,2.61,0);
   C(tag,0xedeae0,0,0,0,7.86,5.06,15.8,.51);
   sl(tag,new gn(15.45,7.55),gpuWrapLabel(),0,2.546,0).rotation.set(-Math.PI/2,0,-Math.PI/2);
  }
 }
 return bend;
}
// CBL-PWEX-0962Y-30. The two 8-position shells face away from each other. Each
// moving rocker is pivoted on the pair of moulded posts at +0.92 mm.
// Laid on the mat with each release pad facing up. The board plugs retain
// their empty outside columns; the translucent ties still grip their own leg.
function gpuBenchPose(h,lanes){
 const pin=joints.get(h.device+'/plug').g;
 const holder=(g,position,u,v)=>{
  const frame=g.parent,q=frame.quaternion.clone().setFromRotationMatrix(new ae().makeBasis(u,v,new I().crossVectors(u,v)));
  const spin=q.clone(),inv=q.clone(),from=new I(),p=new I();
  return {from,position,spin,frame,align(t){
   from.copy(g.position);spin.copy(q).multiply(inv.copy(g.quaternion).invert());
   frame.quaternion.identity().slerp(spin,t);
   frame.position.lerpVectors(from,position,t).sub(p.copy(from).applyQuaternion(frame.quaternion));
   if(!t)frame.position.set(0,0,0);
  }};
 };
 const length=lanes.reduce((r,l)=>r+l.base.slice(1).reduce((d,p,k)=>d+p.distanceTo(l.base[k]),0),0)/lanes.length;
 const end=length*.5-6,card=holder(pin,new I(end,5.02,0),new I(0,-1,0),new I(0,0,1));
 const feeds=[1,-1].map(s=>holder(joints.get(h.id+(s>0?'/lift':'/liftB')).g,
   new I(end-length-4+5.4*s,3.58,-s*17.9+1.5),new I(0,0,-s),new I(1,0,0)));
 const laid=lanes.map(({side,pair,row,base})=>{
  const offset=feeds[side>0?0:1].position,arc=[0];
  for(let k=1;k<base.length;k++)arc.push(arc.at(-1)+base[k].distanceTo(base[k-1]));
  return arc.map((d,k)=>{
   const u=d/arc.at(-1),f=Ze(u,.035,.47),g=Ze(u,.75,.935);
   const cinch=Ze(u,.03,.156)*(1-Ze(u,.754,.92));
   const x=offset.x+4.4+(end-2.3-offset.x-4.4)*u;
   const y=(side<0 ? .79*Ze(u,.065,.13)*(1-Ze(u,.31,.4)):0)+3.58-.74*Ze(u,.035,.145)+3.36*g+row*(1.5-.25*cinch+.06*g);
   const z=-side*(17.9-13.37*f)-.1*g-pair*(3-.54*cinch+.02*g)+4.7*Math.sin(2*Math.PI*u)*Ze(u,.03,.22)*(1-Ze(u,.7,.95));
   return new I(x,y,z);
  });
 });
 const hooks=[...feeds,card],point=new I(),tip=new I();
 return {
  align(t){for(const m of hooks)m.align(t)},
  move(p,i,k,t){
   // Rigid lead-ins at all three crimps, easing into the slack run.
   const target=laid[i][k],n=laid[i].length-1;
   const mount=k<14?feeds[lanes[i].side>0?0:1]:k>n-14?card:null;
   if(!mount){p.lerp(target,t);return}
   point.copy(p).applyQuaternion(mount.frame.quaternion).add(mount.frame.position);
   tip.copy(p).sub(mount.from).applyQuaternion(mount.spin).add(mount.position);
   point.addScaledVector(tip.sub(target),-t);
   p.lerp(target,t).lerp(point,1-Ze(Math.min(k,n-k),1,14));
  }
 };
}

function gpuFeedPair(g,h){
 return [h.points[0],h.branch].map((base,i)=>{
  const key=h.id+(i?'/branch':'/a'),lever=h.id+(i?'/clipB':'/clipA');
  const frame=Xe(g);frame.userData.joint=true;
  const feed=joint(frame,h.id+(i?'/liftB':'/lift'),...base,(node,t)=>{
   node.position.y+=7*t;
   joints.get(lever)?.apply();
  });
  const end=harnessFrame(feed);if(i)end.rotation.z=Math.PI;
  end.userData.terminal=key;
  const catchArm=joint(end,lever,0,4.89,.92,(node,t)=>{
   const d=feed.position.y-base[1];
   // Hold the tooth clear through the first part of withdrawal. The
   // socket ramp lifts it automatically on the return stroke.
   node.rotation.x=Math.max(.223*t,.213*Ze(d,0,.066)*Math.min(1,Math.max(0,(3.19-d)/1.72)));
  },[0,.56,3]);
  const rocker=Xe(catchArm,0,-4.89,-.92);
  rocker.userData.terminal=lever;
  gpuFeedTail(end,rocker);
  target(feed,key,i?-3.82:3.82,2.44,i?2.98:-2.98);
  return feed;
 });
}

function gpuFeedTail(g,rocker){
 const {spigots,housing,lip,pins}=gpuFeedShapes();
 const black=0x25272c,edge=0x373a3f,spring=kt(0xc5c3bd,.71,.28);
 for(const spigot of spigots)sl(g,spigot,0x303238,0,0,-4.77);
 sl(g,housing,black,0,0,.02);sl(g,lip,edge,0,0,4.09);
 // The outside column on the photographed Y cable is open all the way through.
 for(const [u,v,d,j] of pins)if(j){
  for(const side of xe)C(g,spring,u+side*.398,v,-.37,.16,1.18,8.2);
  C(g,spring,u,v+d*.53,-.37,.94,.16,8.2);
  C(g,0x16181b,u,v,4.04,2.19,2.19,.72);
 }
 for(const d of xe){
  C(g,black,d*1.32,3.96,.92,.71,1.73,1.44);
  C(rocker,edge,d*1.61,4.88,-.85,.55,.65,4.14);
  for(const y of xe)yt(g,0x101215,d*6.33,y*1.52,1.92,.34,.038,'x',8);
 }
 g=rocker;
 // Recessed tooth catches behind the ramp with .07 mm axial free play.
 C(g,black,0,4.89,-2.57,3.78,.69,1.23);
 C(g,black,0,4.95,-.88,2.68,.61,2.35);
 C(g,edge,0,4.32,-2.58,3.49,.84,.90);
 C(g,black,0,4.97,2.09,3.83,.78,3.98).rotation.x=-.064;
 C(g,edge,0,5.45,3.92,3.87,.86,.92,.09);
}
// Both mating faces use the same 3 mm grid and single keyed corner.
function hpwrKey(d,j){return j===(d<0?3:4)?-1:1}
function hpwrProfile(group,points,y,width,material){
 const p=new Zs();
 points.forEach(([x,z],i)=>i?p.lineTo(x,-z):p.moveTo(x,-z));p.closePath();
 const m=sl(group,new vs(p,{depth:width,bevelEnabled:false}),material,0,y-width/2,0);
 m.rotation.x=-Math.PI/2;
 return m;
}
function hpwrTail(plug,id){
 // The shoulder stops 0.02 mm short of the card face. Keep the original exit and sleeve.
 const black=0x24262a,rim=0x383c42,spring=0xbfbab1;
 C(plug,black,-1.18,0,-4.465,7.62,19.5,13.47,.18);
 C(plug,rim,-1.18,0,2.07,8.02,19.97,.94,.18);
 C(plug,black,3.41,0,-4.575,2.69,11.48,13.25,.18);
 const noses=xe.map(q=>{
  const p=new Zs(),hole=new Gs();
  [[-1.115,-1.115*q],[1.115,-1.115*q],[1.115,.505*q],[.505,1.115*q],[-1.115,1.115*q]].forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));
  p.closePath();hole.moveTo(-.74,-.74);hole.lineTo(-.74,.74);hole.lineTo(.74,.74);hole.lineTo(.74,-.74);hole.closePath();p.holes.push(hole);
  return new vs(p,{depth:6.03,bevelEnabled:false});
 });
 for(const d of xe)for(let i=0;i<6;i++){
  const x=-1.18+1.5*d,y=-7.5+i*3;
  sl(plug,noses[(hpwrKey(d,i)+1)/2],0x33353b,x,y,-17.19);
  C(plug,0x111316,x,y,-11.24,1.49,1.49,.15);
  for(const r of xe)C(plug,spring,x,y+.403*r,-14.04,1.1,.15,5.58);
  C(plug,spring,x-.48,y,-14.04,.14,.93,5.58);
 }
 // One shallow tongue with four through-openings on 2 mm centres opposite the clip.
 const tongue=new Zs();tongue.moveTo(2.11,-4.51);tongue.lineTo(3.82,-4.51);tongue.lineTo(3.82,4.51);tongue.lineTo(2.11,4.51);tongue.closePath();
 for(let i=0;i<4;i++){
  const y=-3+i*2,hole=new Gs();
  hole.moveTo(2.35,y-.45);hole.lineTo(2.35,y+.45);hole.lineTo(3.19,y+.45);hole.lineTo(3.19,y-.45);hole.closePath();tongue.holes.push(hole);
  for(const r of xe)C(plug,spring,2.77,y+r*.211,-13.09,.65,.106,3.86);
  C(plug,0x1b1e22,4.83,y,-9.64,.23,1.30,2.39);
 }
 sl(plug,new vs(tongue,{depth:4.14,bevelEnabled:false}),rim,0,0,-15.3);
 // Fabric sleeve stays straight with the plug. The wires continue inside it.
 C(plug,0x212225,-1.18,0,6.27,5.99,18.04,8.49,.78);
 for(const r of xe)for(let i=0;i<6;i++)C(plug,0x26272b,-1.18+2.74*r,-7.65+i*3.02,6.25,.75,2.48,8.12,.37);
 C(plug,0x2d2e30,-1.18,0,10.02,6.08,18.14,1.09,.39);
 // Pinch the cable end to lift the hook. During insertion the moulded ramp
 // lifts the same tooth until it snaps behind the retaining face.
 const seatedZ=plug.position.z;
 const clip=joint(plug,id+'/clip',-6.64,0,-7.25,(g,t)=>{
  const dz=plug.position.z-seatedZ;
  const cam=.129*Ze(dz,0,.065)*Math.min(1,Math.max(0,(1.905-dz)/1.195));
  g.rotation.y=Math.max(.156*t,cam);
 },[.01,0,3.75]);
 for(const r of xe){
  C(plug,rim,-5.83,2.03*r,-7.25,1.87,.94,1.13,.12);
  C(clip,0x373a40,-.32,2.03*r,-1.02,.69,.93,12.86,.13);
 }
 hpwrProfile(clip,[[-.65,-7.89],[-.05,-7.89],[1.12,-7.13],[1.12,-6.98],[.01,-6.98],[.01,-6.65],[-.65,-6.65]],0,4.96,0x41454c);
 C(clip,0x42464e,-.26,0,2.95,.98,5.19,5.30,.18);
 C(clip,0x50535a,-.86,0,5.34,.78,5.19,.96,.13);
}
// Both families use a narrow pull strip through the eye of a stamped latch.
// +Z goes out of the socket, independent of the motherboard / RA / S6 pose.
// Stroke and spring deflection are fitted to the model's retaining windows.
function mcioPullTab(g,source,index,single,teeth){
 const h=harness[index],key=h.id+(source?'/clipA':'/clipB');
 const tape=single?0x237dc6:0xe6e3da,neck=single?0x226db2:0xd9dbd2;
 const fold=source&&!single,half=single?4.74:5.82,depth=single?2.45:2.69;
 let held=0,travel=0;
 const pad=joint(g,key,0,3.84,7.65,(_,t)=>{held=t;pose()},[0,.194,0]);
 // The broad, rounded grip and its branch mark are one moving surface.
 const edge=[],r=single?.68:1.08;
 for(let i=0;i<4;i++)for(let j=0;j<=4;j++){
  const a=(i+j/4)*Math.PI/2;
  edge.push([(i===0||i===3?1:-1)*(half-r)+r*Math.cos(a),
             (i<2?1:-1)*(depth-r)+r*Math.sin(a)]);
 }
 netSheet(pad,tape,0,0,0,edge,[],[],.36,'y');
 const mark=Nn(pad,single?String(index+1).padStart(2,'0'):'AB'[index%2],
  '#18222b',0,.194,0,single?5.81:5.7,single?3.15:3.7,'top','#f7f5ed');
 if(source)mark.rotation.z=Math.PI;
 // Only the length of strip exposed beyond the eye changes. The eye
 // stays on the plug. No part of the silver cable or braid is a grip.
 C(g,neck,0,3.51,2.51,3.04,.23,1.21).rotation.x=-.52;
 const strip=C(g,neck,0,0,0,3.04,.22,1);
 strip.userData.joint=true;strip.userData.control=key;
 function pose(){
  const d=travel,clear=1-Ze(d,2.6,3.4);
  // On insertion the rim depresses the spring without pulling the tab.
  // Holding a tab while seated also works when the other end is loose.
  const spring=Math.max(Ze(held,.2,.89),Ze(d,0,.24))*clear;
  teeth.position.y=2.83-.28*spring;
  const draw=Math.max(held,Ze(held,0,.2)*Ze(d,0,.75))*(1-Ze(d,2.6,4.25));
  // The short motherboard tabs have to tuck under the neighbouring fold.
  const bend=fold?(index%2?.45*Ze(d,0,3.2):.62*d/5.65):0;
  const angle=bend-(fold?.065:.14)*draw;
  const length=4.85+2.35*draw,show=length-depth+.14;
  const c=Math.cos(angle),s=Math.sin(angle);
  pad.position.set(0,3.84-length*s,2.8+length*c);
  strip.position.set(0,3.84-show*s/2,2.8+show*c/2);
  strip.scale.z=show;
  strip.rotation.x=pad.rotation.x=angle;
 }
 h[source?'nearCatch':'farCatch']=d=>{if(travel!==d){travel=d;pose()}};
 pose();
 return mark;
}
function mcioTail(frame,source,index){
 frame.userData.terminal=harness[index].id+(source?'/a':'/b');
 // The board frame already supplies the exit axis. The mainboard key
 // faces +X, the downward-mounted S6 key faces -X, and both RA keys face up.
 const root=Xe(frame),g=Xe(root);
 if(source)root.rotation.z=Math.PI;
 const single=harness[index].type==='aiom'||harness[index].to.includes('S6 ·');
 const teeth=Xe(g,0,2.83,0);
 teeth.userData.joint=true;teeth.userData.terminal=frame.userData.terminal;
 harness[index][source?'nearTeeth':'farTeeth']=teeth;
 const resin=single?0xe6e3da:0x23282e,lip=single?0xb6b5b0:0x393f47,steel=kt(0xbfc6c8,.67,.3);
 C(g,0x345c47,0,0,-4.47,22.42,1.54,5.03,.1);
 for(const d of xe)for(let j=0;j<37;j++){
  const length=j%3===0?3.76:3.16;
  C(g,0xc8a354,(j-18)*.6,d*.78,-2.79-length/2,.35,.02,length);
 }
 // Moulded shoulders stop on the socket rim; the PCB passes inside it.
 C(g,resin,0,-.13,.64,24.36,5.07,6.2,.25);
 C(g,lip,0,-.13,2.93,24.55,5.18,.35);
 C(g,resin,0,-.06,3.67,22.89,4.56,.7,.13);
 for(const d of xe){
  C(g,resin,d*12.35,-.11,.46,.9,5.41,5.81,.16);
  C(g,lip,d*11.32,2.47,.44,.54,.26,5.08);
  C(g,lip,d*4.3,2.49,.95,1.02,.54,3.24);
  yt(g,0x11151a,d*8.71,2.435,1.29,.66,.1,'y',12);
  yt(g,lip,d*8.71,2.5,1.29,.43,.07,'y',12);
  // Two prongs under the stamped guide. The bumps rise into its windows.
  C(teeth,steel,d*2.42,.12,-2.45,1.4,.2,5.5);
  C(teeth,steel,d*2.42,.35,-4.45,1.13,.55,1.11,.1);
  C(g,steel,d*2.42,2.59,-.75,1.25,.29,2.14);
 }
 C(g,steel,0,2.82,-.84,6.2,.3,2.62);
 C(g,steel,0,3.21,.99,5.65,.31,1.69).rotation.x=-.49;
 for(const d of xe){
  C(g,steel,d*2.4,3.59,2.31,.84,.3,1.46);
  yt(g,0xe0e2dc,d*2.37,3,-1.22,.42,.12,'y',10);
 }
 C(g,steel,0,3.59,3.18,5.66,.31,.58);
 const mark=mcioPullTab(g,source,index,single,teeth);
 if(!single){
  C(g,0x161b21,0,0,4.02,21.5,3.29,.34,.12);
  return;
 }
 harness[index].fitLongEnd(root,source,mark);
 // The pairs converge into one braided sleeve behind the plug.
 C(g,0x12191f,0,0,4.04,20.51,3.55,.18);
 for(const d of xe)for(let j=0;j<8;j++){
  const x=(j-3.5)*2.46;
  tailStrand(root,[0x9eaeb3,0x637e90,0xb6c3c8,0x7893a2][j%4],x,d*.71,3.94,(j-3.5)*.9,d*.52,8.4,.49);
 }
 C(root,0x171c22,0,0,9.17,8.57,3.02,2.87,.33);
 C(root,0x363c42,0,0,8.17,8.72,3.2,.51,.17);
 C(root,0x262b31,0,0,10.28,8.59,3.07,.33,.08);
}
// CBL-0071L. Local -Z is the insertion direction. Pin 1 is at (-X,-Y).
// A shallow square lead-in opens onto a deeper cavity with two spring leaves.
function panelTail(g,exit){
 const black=kt(0x202328,.09,.48),edge=kt(0x33373c,.11,.43);
 const alloy=kt(0xc0a363,.69,.32),pockets=[];
 const outline=[[-10.42,-2.77],[10.42,-2.77],[10.54,-2.65],[10.54,2.65],[10.42,2.77],[-10.42,2.77],[-10.54,2.65],[-10.54,-2.65]];
 for(let j=0;j<8;j++)for(const d of xe){
  const x=(j-3.5)*2.54,y=d*1.27;
  pockets.push([x,y,1.22,1.22]);
  for(const s of xe)C(g,alloy,x+s*.395,y,.315,.19,.81,5.05);
 }
 netSheet(g,edge,0,0,-2.98,outline,pockets.map(([x,y])=>[x,y,1.62,1.62]),[],.44);
 netSheet(g,black,0,0,.04,outline,pockets,[],5.6);
 C(g,black,0,0,2.94,21.08,5.54,.2);
 C(g,black,0,-3.24,-.01,3.42,.96,5.97,.08);
 netSheet(g,edge,-8.89,-2.81,-.95,[[-.77,.78],[.77,.78],[0,-.78]],[],[],.09,'y');
 // The ribbon crosses under the black cap. Its sixteen trimmed ends show
 // on the opposite side. The red tracer follows the first edge of the ribbon.
 C(g,0xb6b5af,0,0,3.55,19.75,5.5,.51);
 for(let j=0;j<16;j++){
  const x=(j-7.5)*1.27;
  yt(g,j?0xd1cdc0:0xb83356,x,0,3.55,.49,5.56,'y',9);
  yt(g,0xe3dbc9,x,-exit*2.795,3.55,.41,.036,'y',9);
  yt(g,0x95806a,x,-exit*2.82,3.55,.135,.02,'y',7);
 }
 C(g,black,0,0,5.13,21.55,5.69,2.18,.12);
 C(g,edge,0,0,6.23,21.49,5.64,.23,.09);
 for(const d of xe){
  C(g,black,10.38*d,0,3.55,.51,5.52,1.06);
  for(const s of xe)C(g,black,10.76*d,s*2.19,4.34,.42,1.25,3.78,.08);
  C(g,edge,10.75*d,0,3.04,.39,3.23,.69,.055);
 }
}
// Two flat IDC tails roll into a common black sleeve. The visible portion
// depicts the side channel only. Excess cable and tie locations are unknown.
function panelBundle(g,h){
 const spine=h.points.slice(1,-1).map(p=>new I(...p)),curve=new Qa(spine);
 const weave=hi(4,4,24,c=>{
  c.fillStyle='#18191d';c.fillRect(0,0,4,4);
  for(let j=-1;j<=8;j++)for(let k=-1;k<=8;k++){
   c.save();c.translate(j*.5,k*.5);c.rotate(((j+k)%2?1:-1)*.7854);
   c.fillStyle='#2c2e32';c.fillRect(-.33,-.14,.66,.28);
   c.fillStyle='#414346';c.fillRect(-.27,-.08,.54,.07);c.restore();
  }
 });
 weave.map.repeat.set(curve.getLength()/4,4);
 const panel=panelEnds(g,h),[px,py,pz]=h.points.at(-1);
 panel.sleeve(new Zr(curve,72,2.63,16,false),weave,curve.getLength());
 // The square-to-round packing is illustrative. The ribbon cores stay
 // ordered at the IDC clamps and disappear just inside the opaque sleeve.
 for(const side of [0,1]){
  const end=spine[side?spine.length-1:0],ribbon=[],flat=[],tail=panel.ends[side].tail;
  for(let j=0;j<16;j++){
   const s=(j-7.5)*1.27,col=(j%4-1.5)*(j&4?-.95:.95),row=((j>>2)-1.5)*.98,pts=[];
   // Turn back towards the sidewall early enough to clear FAN8 on withdrawal.
   const bend=side?2.75:3.65;
   for(let k=0;k<=9;k++){
    const a=k*Math.PI/18,w=bend*Math.sin(a),v=bend*(1-Math.cos(a));
    pts.push(side?[px+2.78+w,py+s,pz-3.55-v]:[-209.78-w,24.25+v,21.46+s]);
   }
   if(!side){
    for(let k=1;k<=13;k++){
     const a=k*Math.PI/26,r=33.6-(21.46+s);
     pts.push([-213.43,27.90+.78*r*Math.sin(a),33.6-r*Math.cos(a)]);
    }
   }
   const [x,y,z]=pts.at(-1);
   for(let k=1;k<=16;k++){
    const t=k/16,f=Ze(t,0,side?.69:1),u=Ze(t,.01,.67),v=Ze(t,.125,1);
    pts.push([x+(end.x-x)*f+col*u,y+(end.y+(side?row:-row)-y)*v,z+(end.z-z)*t]);
   }
   pts.push([end.x+col,end.y+(side?row:-row),end.z+(side?-1:1)*.65]);
   function core(line){
    const path=new Qa(line.map(p=>new I(...p)));path.getPointAt=path.getPoint;path.getTangentAt=path.getTangent;
    return new Zr(path,line.length-1,.45,8,false);
   }
   ribbon.push(pts);flat.push(panel.flatRibbon(side,j,pts.length));
   panel.piece(tail,core(pts),kt(j?0xcecabc:0xb32e51,.045,.59),()=>core(flat[j]));
  }
  const resin=kt(0xbebbad,.04,.62).clone();resin.side=2;
  function web(lines){
   const n=lines[0].length,verts=[],faces=[];
   for(let j=0;j<16;j++)for(let k=0;k<n;k++){
    const a=j*n+k;verts.push(...lines[j][k]);
    if(j&&k)faces.push(a-n-1,a-n,a,a-n-1,a,a-1);
   }
   const mesh=new Ye();
   mesh.setAttribute('position',new he(verts,3));mesh.setIndex(faces);mesh.computeVertexNormals();
   return mesh;
  }
  panel.piece(tail,web(ribbon),resin,()=>web(flat));
 }
}

// CBL-SAST-1272-100. The two straight plugs share their mating geometry.
// Local +Z follows the cable, +Y faces the spring. Dimensions are in mm.
function slimFrame(g,point,back){
 const socket=Xe(g,...point);
 if(back)socket.rotation.set(0,Math.PI,Math.PI/2);
 else socket.rotation.x=-Math.PI/2;
 return socket;
}
function slimSocket(g,depth){
 tagTerminal(g);
 const dark=kt(0x232831,.13,.53),rim=kt(0x3c434c,.19,.42),metal=kt(0xbac2c8,.64,.33);
 const fixed=3.61;
 // Recessed base, side cheeks and an unobstructed 1.61 mm throat.
 C(g,dark,0,0,-(depth+fixed)/2,16.14,8.27,depth-fixed);
 for(const d of xe){
  C(g,dark,d*7.245,0,-fixed/2,1.65,8.27,fixed);
  C(g,metal,d*8.19,0,-2.22,.24,6.94,2.74);
  C(g,rim,d*5.03,3.48,-fixed/2,2.78,1.31,fixed);
 }
 C(g,dark,0,-2.47,-fixed/2,12.84,3.33,fixed);
 C(g,dark,0,1.815,-fixed/2,12.84,2.02,fixed);
 C(g,dark,0,3.48,-2.805,7.28,1.31,1.61);
 C(g,metal,0,3.9875,-.25,7.28,.295,.5);
 // 38 contact springs meet the two faces of the paddle at |Y| = .47.
 for(const d of xe){
  const strip=[[-3.61,.805],[-3.2,.70],[-2.21,.47],[-1.83,.47],[-.86,.65],[-.28,.805],[-.64,.805],[-1.91,.585],[-2.19,.585],[-3.12,.805]];
  const leaf=netSheet(g,0xcfa760,-5.4,0,0,strip.map(([z,y])=>[z,y*d]),[],[],.29,'x');
  for(let j=1;j<19;j++){const pin=leaf.clone();pin.position.x+=j*.6;g.add(pin)}
 }
}
function slimTail(g,leaf,pad){
 tagTerminal(g);
 const dark=kt(0x181d28,.09,.54),rim=kt(0x303643,.08,.46),steel=kt(0xb9c4ce,.65,.27);
 // Staggered contacts on the edge card, physically separate from the overmould.
 C(g,0x66704c,0,0,-1.625,11.63,.84,3.25,.06);
 for(const d of xe)for(let j=0;j<19;j++){
  const length=j%3===1?3.09:2.36;
  C(g,0xd7b36b,(j-9)*.6,d*.445,-.07-length/2,.34,.05,length);
 }
 C(g,dark,0,0,1.76,12.46,4.9,3.52,.15);
 C(g,dark,0,0,6.51,14.76,5.94,5.98,.34);
 for(const d of xe){
  C(g,rim,d*6.32,0,1.34,.18,3.83,1.65,.06);
  C(g,rim,d*3.94,2.95,2.26,.96,1,2.52,.11);
  C(g,rim,d*3.94,3.21,5.06,.96,.48,3.08,.1);
  yt(g,0x0b0f14,d*6.19,2.99,7.86,.49,.04,'y',12);
  yt(g,0x0b0f14,d*6.19,-2.99,7.86,.49,.04,'y',12);
  C(leaf,steel,d*2.06,3.59,-1.1,1.05,.58,.86,.07);
  C(g,rim,d*2.06,2.67,.96,1.54,.44,1.09);
 }
 // Split latch under the transverse keeper, with a folded, ribbed thumb pad.
 netSheet(leaf,steel,0,3.18,0,[[-3.1,-1.79],[-1.05,-1.79],[-1.05,.22],[-.7,.59],[.7,.59],[1.05,.22],[1.05,-1.79],[3.1,-1.79],[3.1,2.32],[2.57,2.85],[-2.57,2.85],[-3.1,2.32]],[],[],.24,'y');
 netSheet(pad,steel,0,0,0,[[2.85,3.06],[4.32,4.15],[7.35,4.15],[7.64,4.03],[7.71,4.25],[7.43,4.39],[4.24,4.39],[2.85,3.3]],[],[],5.14,'x');
 for(const z of [5.15,6.54])C(pad,kt(0xe2e8ee,.72,.24),0,4.511,z,3.82,.24,.69,.115);
}
function slimLabel(g){
 // Folded paper wrap on the straight inspection span. The inside is hollow.
 const paper=kt(0xf2f3ed,.01,.73),tag=Xe(g,-143,49,210);
 const profile=[[-4.8,2.86],[4.8,2.86],[4.8,2.57],[3.18,-2.86],[-3.18,-2.86],[-4.8,2.57]];
 const sheet=new Zs(),slot=new Gs();
 for(const [shape,inset] of [[sheet,0],[slot,.1]]){
  profile.forEach(([z,y],k)=>shape[k?'lineTo':'moveTo'](z-inset*Math.sign(z),y-inset*Math.sign(y)));
  shape.closePath();
 }
 sheet.holes.push(slot);
 sl(tag,new vs(sheet,{depth:29.3,bevelEnabled:false}),paper,14.65,0,0).rotation.y=-Math.PI/2;
 const print=Js(29.3,9.6,22,p=>{
  p.fillStyle='#f6f7f4';p.fillRect(0,0,29.3,9.6);p.fillStyle='#141e2a';
  p.font='bold 1.63px sans-serif';p.fillText('SUPER MICRO',.8,1.93);
  p.font='bold 2.53px monospace';p.fillText('CBL-SAST-1272-100',.72,4.81,27.8);
  p.font='bold 1.56px monospace';p.fillText('72 cm   100 Ω   Slimline ×4',.8,6.68,27.7);
  // UPC-A on the photographed Supermicro label.
  const digits=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
  const encode=v=>[...v].map(c=>digits[+c]).join('');
  const bars='101'+encode('672042')+'01010'+encode('427208').replace(/[01]/g,v=>v==='0'?'1':'0')+'101';
  for(let j=0;j<bars.length;j++)if(bars[j]==='1')p.fillRect(.8+j*.29,7.28,.29,1.68);
 },.02,.69);
 Wr(tag,print,0,2.871,0,29.3,9.6).rotation.x=-Math.PI/2;
 return tag;
}
function slimHarness(g,h){
 const sections=[];
 const points=ribbonPath(h.points.slice(1,-1),12);
 const rings=jacketRings(points,.023),curve=new Qa(rings);
 curve.getPointAt=curve.getPoint;
 curve.getTangentAt=t=>t===0?new I(0,1,0):t===1?new I(0,0,1):curve.getTangent(t);
 // One braided sleeve. Set U from arclength, independent of local ring density.
 const sides=16,geo=new Zr(curve,rings.length-1,2.73,sides,false),uv=geo.attributes.uv;
 const braid=Js(12,18,20,p=>{
  p.fillStyle='#142130';p.fillRect(0,0,12,18);p.lineCap='round';
  for(let i=-1;i<=13;i++)for(let j=-1;j<=19;j++){
   const d=(i+j)%2?1:-1;
   for(const [w,color] of [[.66,'#0d1622'],[.46,d>0?'#344960':'#273747'],[.11,d>0?'#7391a8':'#44596c']]){
    p.strokeStyle=color;p.lineWidth=w;p.beginPath();p.moveTo(i-.43,j-d*.43);p.lineTo(i+.43,j+d*.43);p.stroke();
   }
  }
 },.12,.54);
 braid.map.wrapS=1000;
 const distance=[0],last=rings.length-1,pos=geo.attributes.position;
 for(let i=1;i<=last;i++)distance.push(distance[i-1]+rings[i].distanceTo(rings[i-1]));
 // The flat heat-shrink boots taper into the same jacket rings, without
 // an overlapping inner cylinder. Both end rings are flush with the moulding.
 for(let i=0;i<=last;i++){
  const tail=distance[last]-distance[i],blend=1-Ze(Math.min(distance[i],tail),0,11);
  const n=geo.tangents[i],wide=tail<distance[i]?new I(0,1,0):new I(1,0,0);
  wide.addScaledVector(n,-n.dot(wide)).normalize();
  const thin=n.clone().cross(wide),delta=new I();
  for(let k=0;k<=sides;k++){
   const index=i*(sides+1)+k;uv.setX(index,distance[i]/12);
   if(!blend)continue;
   delta.fromBufferAttribute(pos,index).sub(rings[i]);
   const a=delta.dot(wide),b=delta.dot(thin);
   delta.addScaledVector(wide,a*blend*.98).addScaledVector(thin,-b*blend*.24).add(rings[i]);
   pos.setXYZ(index,delta.x,delta.y,delta.z);
  }
 }
 geo.computeVertexNormals();
 // Share a boundary ring, but each facet belongs to one material only.
 const from=distance.findIndex(v=>v>=12),to=distance.findIndex(v=>v>=distance[last]-12);
 const indices=geo.index.array;
 function boot(a,b){
  const piece=new Ye(),lo=a*(sides+1),hi=(b+1)*(sides+1);
  for(const key of ['position','normal'])piece.setAttribute(key,new Fe(geo.attributes[key].array.slice(lo*3,hi*3),3));
  piece.setIndex(new Fe(indices.slice(a*sides*6,b*sides*6).map(v=>v-lo),1));
  sections.push([sl(g,piece,kt(0x202534,.06,.72),0,0,0),a]);
 }
 boot(0,from);boot(to,last);
 geo.setIndex(new Fe(indices.slice(from*sides*6,to*sides*6),1));
 sections.push([sl(g,geo,braid,0,0,0),0]);
 slimMovingEnds(g,h,slimLabel(g),sections,rings,distance,sides);
}

function standbyTail(g,rocker){
 const shell=0xf2ead6,shade=0xd7cdb4,metal=kt(0xbdbab0,.69,.33),holes=[];
 const rim=[[-4.8,-4.65],[4.8,-4.65],[4.8,4.65],[-4.8,4.65]];
 for(const x of [-2.1,2.1])for(const y of [-2.1,2.1]){
  holes.push([x,y,3.28,3.28]);
  netSheet(g,shade,0,0,-4.8,standbyKey(x,y,1.69),[[x,y,1.88,1.88]],[],9.6);
  for(const d of xe)C(g,metal,x+d*.61,y,-3.65,.18,1.36,8.1);
  C(g,metal,x,y-.78,-3.65,1.4,.2,8.1);
  C(g,metal,x,y,.96,1.4,1.4,1.12);
  yt(g,metal,x,y,4.06,1.29,5.08,'z',10);
 }
 netSheet(g,shell,0,0,.22,rim,holes.map(([x,y])=>[x,y,1.88,1.88]),[],.44);
 netSheet(g,shell,0,0,4.8,rim,holes,[],8.72);
 netSheet(g,shade,0,0,9.58,rim.map(([x,y])=>[x*1.035,y*1.025]),holes,[],.84);
 for(const d of xe)C(g,shade,d*1.63,5.38,2.1,.7,1.46,1.34);
 // The bridge and release pad pivot together on the two fixed posts.
 if(rocker){
  const arm=Xe(rocker,0,-6.26,-2.1);
  arm.userData.terminal=g.userData.terminal;g=arm;
 }
 for(const d of xe)C(g,shell,d*1.63,6.26,1.59,.7,.76,12.9,.085);
 C(g,shell,0,6.26,-4.41,3.96,.76,.9,.09);
 C(g,shade,0,5.52,-4.18,3.6,.81,.87,.07);
 C(g,shell,0,6.41,6.18,3.98,.8,4.65,.13).rotation.x=-.115;
 for(const z of [5.91,6.9,7.89])C(g,shade,0,6.84+(z-6)*.115,z,3.82,.34,.38,.07);
}
let flexStandby;
function standbyBundle(owner,h){
 const g=joint(owner,h.id+'/lift',0,0,0,(p,t)=>{
  boardRocker.rotation.x=.16*Ze(t,0,.18)*(1-Ze(t,.72,1));
  p.position.y=16*Ze(t,.18,.87);
 });
 joint(owner,h.id+'/pull',0,0,0,()=>{});
 joints.get(h.id+'/pull').duration=.8;
 const slide=Xe(g),a=standbyFrame(g,0),b=standbyFrame(slide,1);
 const boardRocker=Xe(a,0,6.26,2.1),rocker=Xe(b,0,6.26,2.1);
 slide.userData.joint=boardRocker.userData.joint=rocker.userData.joint=true;
 standbyTail(a,boardRocker);standbyTail(b,rocker);
 for(const [part,key] of [[a,'/a'],[b,'/b']]){
  part.updateMatrix();
  const latch=new I(part===a?-3.85:3.85,5.13,5.7).applyMatrix4(part.matrix);
  target(part.parent,h.id+key,latch.x,latch.y,latch.z);
 }
 const holder=Xe(g),paper=0xf7f4e8;
 holder.userData.joint=true;
 const loop=[[3.13,-2.6],[3.31,-2.6],[3.31,2.6],[3.13,2.6],[3.13,-2.6]];
 sl(holder,new $r(loop.map(v=>new it(...v)),28),paper,0,0,0).rotation.z=Math.PI/2;
 const flag=Xe(holder,0,2.74,-1.83);
 flag.rotation.set(.336,.135,-.07,'ZYX');
 C(flag,paper,0,0,-8.15,24.2,.19,16.3,.075);
 const mark=Ks(24,16,14,c=>{
  c.fillStyle='#f7f4e8';c.fillRect(0,0,24,16);
  c.fillStyle='#242420';c.textAlign='center';c.font='bold 1.76px monospace';
  c.fillText('CBL-PWEX-1080-10',12,6.7);
  c.font='1.45px monospace';c.fillText('MINIFIT 2×2',12,9.45);
  c.fillText('16 AWG   10 cm',12,12.12);
  for(let k=0;k<69;k++)if(k%5!==1)c.fillRect(2.4+.279*k,1.37,k%3===1?.22:.12,3.38);
 });
 qs(flag,mark,0,.098,-8.15,24,16);
 const cores=[],rings=9,radius=1.16;
 let last=-1;
 flexStandby=prep=>{
  rocker.rotation.x=.16*Ze(prep,0,.18)*(1-Ze(prep,.72,1));
  const q=Ze(prep,.18,.87);
  if(q===last)return;
  last=q;
  // The 9.6 mm noses must clear both the header and the PCB edge
  // 16.13 mm ahead of it before the board can move vertically.
  const d=q*(1+q)/2,step=q*(standbyBends.length-1),j=Math.min(standbyBends.length-2,Math.floor(step));
  const [bow,near,far]=standbyBends[j].map((v,k)=>fi.lerp(v,standbyBends[j+1][k],step-j));
  slide.position.z=28*d;
  const p=ribbonPath(standbyRoute(d,bow),10),n=p.length-1,arc=[0],u=[new I(1,0,0)];
  const tangent=(line,k)=>line[Math.min(k+1,n)].clone().sub(line[Math.max(0,k-1)]).normalize();
  const t=p.map((v,k)=>tangent(p,k));
  for(let k=1;k<=n;k++){
   const x=u[k-1].clone(),w=t[k-1].clone().add(t[k]);
   u.push(x.addScaledVector(w,-x.dot(t[k])/(1+t[k-1].dot(t[k]))).normalize());
   arc.push(arc[k-1]+p[k].distanceTo(p[k-1]));
  }
  // Unwrap on the same branch through -pi so no wire jumps sides.
  const end=new I(1,0,0),roll=-Math.PI-Math.atan2(u[n].clone().cross(end).dot(t[n]),-u[n].dot(end));
  for(let k=0;k<=n;k++){
   const s=arc[k];
   u[k].applyAxisAngle(t[k],roll*Ze(s,9,arc[n]-9)
    +near*Ze(s,6,18)*(1-Ze(s,28,57))+far*Ze(s,42,70)*(1-Ze(s,80,100)));
  }
  const mid=p.findIndex(v=>v.x>=-42);
  holder.position.copy(p[mid]);
  holder.rotation.set(0,-Math.atan2(t[mid].z,t[mid].x),Math.asin(t[mid].y),'YXZ');
  let index=0;
  for(const x of xe)for(const y of xe){
   const line=p.map((v,k)=>{
    const s=2.1-.76*Ze(Math.min(arc[k],arc[n]-arc[k]),3.6,17);
    return v.clone().addScaledVector(u[k],x*s).addScaledVector(t[k].clone().cross(u[k]),y*s);
   });
   if(!cores[index]){
    const geo=new Zr(new Qa(line),n,radius,rings,false);
    const mesh=sl(g,geo,kt(x>0?0xedbc24:0x1d2025,.06,.49),0,0,0);
    mesh.userData.joint=true;cores.push(geo);
   }
   const geo=cores[index++],{position,normal}=geo.attributes;
   const U=new I(1,0,0),V=new I(),A=new I();
   for(let k=0;k<=n;k++){
    const T=tangent(line,k);
    V.crossVectors(T,U).normalize();U.crossVectors(V,T);
    for(let m=0;m<=rings;m++){
     const idx=k*(rings+1)+m,angle=-m*2*Math.PI/rings;
     A.copy(U).multiplyScalar(Math.cos(angle)).addScaledVector(V,Math.sin(angle));
     position.setXYZ(idx,line[k].x+radius*A.x,line[k].y+radius*A.y,line[k].z+radius*A.z);
     normal.setXYZ(idx,A.x,A.y,A.z);
    }
   }
   position.needsUpdate=normal.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();
  }
 };
 flexStandby(0);
}

// RackLab / model/mciodesk.js
// One loose U per long MCIO lead. Units are mm. Reuse the connector joints,
// numbered tabs, hit targets and original braid material in both poses.
function longMcioDesk(h,sleeve,length,N){
 const installed=sleeve.geometry,ends=[],seat=2.815,rise=1.01;
 const id=Number(h.id.slice(5)),R=43.5,offset=(id%2?1:-1)*(id<11?18:23);
 let laid,travel,parked=0;
 // Capture the actual terminal frame before Fo batches the connector meshes.
 // The carrier cancels the current extraction stroke only while on the mat.
 h.fitLongEnd=(root,source,mark)=>{
  const head=source?h.cpuHead:h.ioHead,carrier=head.parent;
  carrier.userData.joint=true;
  const key=root.quaternion.clone();
  for(let q=root.parent;q!==head;q=q.parent)key.premultiply(q.quaternion);
  carrier.rotation.y=Math.PI;
  const turn=carrier.quaternion.clone().multiply(key.invert());
  carrier.rotation.set(0,0,0);
  const home=new I(...h.points.at(source?0:-1)),exit=new I(...h.points.at(source?1:-2));
  ends[source?0:1]={head,home,mark,tip:wireTipFrame(carrier,turn),turn,flatTurn:turn.clone(),tail:exit.distanceTo(home)};
 };
 function rest(){
  // Each end has a straight lead-in through its crimp. The thinner sleeve
  // falls onto the mat over the next 30 mm. Vary the two runs independently.
  function path(run){
   const points=[],arm=(side,L)=>{
    const count=Math.ceil(L/3),inset=side<0?12:9;
    for(let i=0;i<=count;i++){
     const t=side<0?i/count:1-i/count,s=t*L;
     const x=R-inset*(1-Ze(t,.09,1))+(side<0?2:-3)*Math.sin(Math.PI*Ze(t,.1,.94))**2;
     points.push(new I(side*x,seat+(rise-seat)*Ze(s,3,33),L-s));
    }
   };
   arm(-1,run+offset);
   for(let j=1;j<64;j++){
    const a=Math.PI*j/64;
    points.push(new I(-R*Math.cos(a),rise,-R*Math.sin(a)));
   }
   arm(1,run-offset);
   return points;
  }
  let run=(length-Math.PI*R)/2,points,arc;
  // Compensate for lateral slack and the drop instead of stretching the braid.
  for(let n=0;n<4;n++){
   points=path(run);arc=[0];
   for(let j=1;j<points.length;j++)arc.push(arc.at(-1)+points[j].distanceTo(points[j-1]));
   run+=(length-arc.at(-1))/2;
  }
  const pos=[],uv=[],normal=[],ix=[],last=points.length-1;
  for(let j=0;j<=last;j++){
   const p=points[j],t=points[Math.min(j+1,last)].clone().sub(points[Math.max(0,j-1)]).normalize();
   const u=new I(-t.z,0,t.x).normalize(),v=u.clone().cross(t).normalize();
   for(let i=0;i<=N;i++){
    const a=2*Math.PI*i/N,c=Math.cos(a),s=Math.sin(a);
    pos.push(...p.clone().addScaledVector(u,3.76*c).addScaledVector(v,rise*s).toArray());
    normal.push(...u.clone().multiplyScalar(c/3.76).addScaledVector(v,s/rise).normalize().toArray());
    uv.push(i/N,arc[j]/12);
    const x=j*(N+1)+i;
    if(i&&j)ix.push(x-N-2,x-1,x,x-N-2,x,x-N-1);
   }
  }
  const geo=new Ye();
  geo.setAttribute('position',new Fe(new Float32Array(pos),3));
  geo.setAttribute('normal',new Fe(new Float32Array(normal),3));
  geo.setAttribute('uv',new Fe(new Float32Array(uv),2));geo.setIndex(ix);
  geo.computeBoundingBox();geo.computeBoundingSphere();
  for(const [i,end] of ends.entries()){
   end.rest=points[i?last:0].clone();end.rest.z+=end.tail;
  }
  return geo;
 }
 // The installed route and the U have different ring counts. Preserve
 // every bend in both by sampling the union of their arclength stations.
 function transition(){
  const stride=N+1,stations=geo=>{
   const a=geo.attributes.uv,out=[];
   for(let i=0;i<a.count;i+=stride)out.push(a.getY(i));
   return out.map(x=>x/out.at(-1));
  };
  const a=stations(installed),b=stations(laid);
  const knots=[...new Set([...a,...b])].sort((x,y)=>x-y);
  const geo=new Ye(),uv=[],ix=[],rings=[];
  let j=0,k=0;
  for(const [r,u] of knots.entries()){
   while(j+2<a.length&&a[j+1]<u)j++;
   while(k+2<b.length&&b[k+1]<u)k++;
   const d=Math.min(u,1-u)*length;
   rings.push({j:j*stride,k:k*stride,f:(u-a[j])/(a[j+1]-a[j]),g:(u-b[k])/(b[k+1]-b[k]),
    tip:ends[u<.5?0:1].tip,weight:1-Ze(d,3,34)});
   for(let i=0;i<=N;i++){
    const x=r*stride+i;
    uv.push(i/N,u*length/12);
    if(i&&r)ix.push(x-N-2,x-1,x,x-N-2,x,x-N-1);
   }
  }
  const pos=new Fe(new Float32Array(knots.length*stride*3),3);
  geo.setAttribute('position',pos);geo.setAttribute('uv',new Fe(new Float32Array(uv),2));geo.setIndex(ix);
  const src=installed.attributes.position,dst=laid.attributes.position,p=new I(),q=new I(),v=new I();
  // During the hand-off the S6 plugs are both free. A direct blend of
  // corresponding rings shortens the U and pinches the elliptical braid.
  // Restore the measured centreline length about its midpoint, carry both
  // shoulders with the end rings and leave the plug bodies at true scale.
  const centers=id===9||id===10?knots.map(()=>new I()):null;
  const middle=new I(),wide=new I(),thin=new I();
  const rim=Array.from({length:stride},(_,i)=>[3.76*Math.cos(i*2*Math.PI/N),rise*Math.sin(i*2*Math.PI/N)]);
  function fair(){
   let span=0;
   for(let i=0;i<centers.length;i++){
    const u=i*stride;
    centers[i].fromBufferAttribute(pos,u).add(v.fromBufferAttribute(pos,u+N/2)).multiplyScalar(.5);
    if(i)span+=centers[i].distanceTo(centers[i-1]);
   }
   const scale=length/span;
   middle.lerpVectors(centers[0],centers.at(-1),.5);
   for(let i=0;i<2;i++){
    const end=centers[i?centers.length-1:0];
    ends[i].head.parent.position.addScaledVector(v.subVectors(end,middle),scale-1);
   }
   let n=0;
   for(const center of centers){
    wide.fromBufferAttribute(pos,n).sub(center).normalize();
    thin.fromBufferAttribute(pos,n+N/4).sub(center);
    thin.addScaledVector(wide,-thin.dot(wide)).normalize();
    center.sub(middle).multiplyScalar(scale).add(middle);
    for(const [x,y] of rim){
     v.copy(center).addScaledVector(wide,x).addScaledVector(thin,y);
     pos.setXYZ(n++,v.x,v.y,v.z);
    }
   }
  }
  return t=>{
   let index=0;
   for(const {j,k,f,g,tip,weight} of rings)for(let i=0;i<=N;i++){
    p.fromBufferAttribute(src,j+i).lerp(v.fromBufferAttribute(src,j+i+stride),f);
    q.fromBufferAttribute(dst,k+i).lerp(v.fromBufferAttribute(dst,k+i+stride),g);
    if(weight)tip.follow(p,weight);
    p.lerp(q,t);pos.setXYZ(index++,p.x,p.y,p.z);
   }
   if(centers)fair();
   sleeve.geometry=geo;finishWireShape(sleeve);
  };
 }
 const origin=new I(),inverse=new Ci();
 return flat=>{
  if(!flat&&!parked)return;
  if(flat)laid??=rest();
  for(const {head,tip,home,rest,turn,flatTurn} of ends){
   // Rotate about the actual shoulder as the lead settles into its flat U.
   turn.copy(flatTurn).multiply(inverse.copy(head.quaternion).invert());
   tip.align(flat,origin.copy(home).applyQuaternion(head.quaternion).add(head.position),rest);
  }
  if(flat&&flat<1)(travel??=transition())(flat);
  else sleeve.geometry=flat?laid:installed;
  if(flat!==parked){
   ends[1].mark.rotation.z=Math.PI*flat;
   sleeve.userData.pickRanges=null;parked=flat;
  }
 };
}

// RackLab / model/ac.js
// AS-4125GS-TNRT optional CBL-PWCD-0579, C13 end at the PWS-2K08A-1R.
// Only the server-side run is in view. Jacket OD is a 14/3 SJT approximation.
function drawPowerCords(frame){
 const resin=kt(0x24262a,.045,.52), grip=kt(0x313338,.045,.52);
 const insert=kt(0x191b1f,.045,.52), cord=kt(0x181b20,.025,.43);
 const head=new Oe(), inletZ=-270-92.4-4.12-.25+1.18;
 // The keyed side faces the fan (+X). Use the same three blade centres as N_.
 // The C13 nose remains rigid through the entire stroke. The plug
 // shoulder stops at the bezel, with a little clearance at the floor.
 const face=new Zs();
 face.moveTo(-8.44,-10.74);face.lineTo(3.78,-10.74);face.lineTo(8.44,-6.08);
 face.lineTo(8.44,5.5);face.lineTo(3.78,10.16);face.lineTo(-8.44,10.16);face.closePath();
 for(const y of [-7,0,7]){
   const x=y===0?3.1:-2.9,hole=new Gs();
   hole.moveTo(x-2.88,y-1.04);hole.lineTo(x-2.88,y+1.04);
   hole.lineTo(x+2.88,y+1.04);hole.lineTo(x+2.88,y-1.04);hole.closePath();
   face.holes.push(hole);
   C(head,0x090b0f,x,y,-1.65,5.8,2.2,.28);
   // Opposite spring faces inside each blade opening, set back from the mouth.
   for(const d of xe){
    C(head,0xad915c,x,y+d*.737,5.03,4.45,.174,13.18,.068);
    C(head,0xbea06a,x,y+d*.794,11.81,4.39,.163,.53,.045).rotation.x=-d*.21;
   }
 }
 const nose=new vs(face,{depth:15.24,bevelThickness:.13,bevelSize:.13,bevelSegments:2});
 nose.translate(0,0,.13);
 sl(head,nose,insert,0,0,-1.88);
 // Rounded, drafted overmould, with a stop at the mating end and a flared heel.
 const rings=[
   [1.4,10.46,12.2,2],[1.66,10.96,12.7,2.41],[2.1,11.15,12.92,2.5],
   [3.1,11.15,12.92,2.5],[3.64,10.81,12.6,2.32],[4.1,10.55,12.36,2.2],
   [12.8,10.55,12.36,2.2],[14.2,10.53,12.32,2.3],[25.7,9.1,10.05,2.9],
   [26.7,9.03,9.95,2.9],[27.22,9.87,10.68,2.8],[27.65,10,10.76,2.84],
   [29.18,10,10.76,2.84],[29.92,9.45,10.24,2.91],[31.93,7.31,7.42,5.33],
   [32.3,7.13,7.2,5.35]
 ];
 const vertices=[],indices=[],steps=4,count=4*(steps+1);
 for(const [k,[z,w,h,r]] of rings.entries())for(let corner=0;corner<4;corner++){
   const dx=corner===0||corner===3?1:-1,dy=corner<2?1:-1;
   for(let a=0;a<=steps;a++){
     const t=(corner+a/steps)*Math.PI/2,j=k*count+corner*(steps+1)+a;
     vertices.push(dx*(w-r)+r*Math.cos(t),dy*(h-r)+r*Math.sin(t),-z);
     if(k){
       const next=k*count+(j+1)%count;
       indices.push(j-count,j,next,next,next-count,j-count);
     }
   }
 }
 const last=(rings.length-1)*count;
 for(let j=1;j<count-1;j++)indices.push(0,j,j+1,last,last+j+1,last+j);
 const shell=new Ye();shell.setAttribute('position',new Fe(new Float32Array(vertices),3));
 shell.setIndex(indices);shell.computeVertexNormals();sl(head,shell,resin,0,0,0);
 for(const d of [-1,1]){
   // Fine traction ribs on the two broad sloping faces.
   for(let j=-4;j<=4;j++){
     const dep=20.3+j*1.03,w=10.53-(dep-14.2)*1.43/11.5;
     C(head,grip,d*(w+.07),0,-dep,.34,10.9-j*j*.223,.5,.15).rotation.y=d*.124;
   }
 }
 // A continuous flexible boot under the split collars leaves no air gaps.
 const boot=(a,b,ra,rb,mat)=>sl(head,new ja(ra,rb,b-a,20),mat,0,0,-(a+b)/2).rotation.x=Math.PI/2;
 boot(31.4,49.2,5.78,5.02,insert);
 for(let j=0;j<4;j++){
   const z=31.9+j*4.56,r=7.19-.42*j;
   boot(z,z+3.25,r,r-.28,resin);
   if(j<3)for(const d of [-1,1]){
     const v=(r-.98)*d;
     C(head,resin,j%2?v:0,j%2?0:v,-z-3.82,j%2?1.54:3.2,j%2?3.2:1.54,1.9,.34);
   }
 }
 // Stagger the two runs on each side. AC 3 clears the two adjacent AIOM leads.
 const paths=[
   [[-3,-1,-86],[-16,-6.7,-112],[-41,-15.2,-136],[-78,-20.9,-159],[-134,-22,-188],[-176,-22,-211]],
   [[-1.1,-.42,-88],[-7,-4.7,-119],[-26,-13,-153],[-56,-20.2,-177],[-95,-21.9,-203],[-146,-22,-224],[-189,-21.87,-253],[-218,-21.86,-285]],
   [[2.2,2.34,-88],[10.5,5.2,-111],[24,1.1,-138],[52,-11.3,-171],[90,-20.4,-200],[143,-22,-226]],
   [[2.7,-.51,-86],[15,-5.4,-114],[37,-14.3,-139],[72,-20.8,-163],[118,-22,-188],[174,-22,-216]]
 ];
 // Smooth the tangent into the bend without kinks at the routing points.
 function route(path){
   const p=[[0,0,-48],[0,0,-60],[0,0,-70],...path].map(v=>new I(...v));
   const q=[p[0],...p,p[p.length-1]],samples=[p[0]];
   for(let j=0;j<q.length-3;j++)for(let k=0;k<6;k++){
     const t=k/6,s=1-t,v=new I();
     [s*s*s,4-6*t*t+3*t*t*t,4-6*s*s+3*s*s*s,t*t*t].forEach((w,m)=>v.addScaledVector(q[j+m],w/6));
     samples.push(v);
   }
   samples.push(p[p.length-1]);return new Qa(samples);
 }
 const wrap=i=>hi(30,13,12,c=>{
   c.fillStyle='#e7e7e2';c.fillRect(0,0,30,13);c.fillStyle='#2d2f31';
   c.font='bold 3.5px sans-serif';c.textAlign='center';c.fillText('AC '+(i+1),15,6.96,10.4);
   for(let j=0;j<30;j++){
     const x=7.9+j*.48;
     c.fillRect(x,.68,j%4===2?.35:.19,2.48);
   }
   c.font='bold 1.82px sans-serif';c.fillText('14 AWG',15,9.27,10.8);
   c.font='1.68px sans-serif';c.fillText('L=183CM',15,11.34,10.8);
 });
 for(const [i,x] of psuCentres.entries()){
   const lead=joint(frame,'ac/'+(i+1),x-16.3,26.8,inletZ,(g,t)=>{
     g.position.z-=44*t;g.visible=t<1;
     if(i===2)g.position.y+=3.2*Ze(44*t,16,40);
   },[-4.6,10.82,-21.3]);
   lead.add(head.clone());
   Nn(lead,'AC '+(i+1),'#e4e7e9',0,12.43,-8.6,12.5,4.7,'top').rotation.z=Math.PI;
   yt(lead,wrap(i),0,0,-57.5,4.9,13,'z',24);
   const curve=route(paths[i]);
   externalLead(lead,new Zr(curve,56,4.75,16,false),cord,.76);
 }
}

// RackLab / training/motions.js
// Moving pieces keep local pivots when static geometry is batched.
const joints=new Map(), targets=new Map(), procedures=new Map();
function joint(parent,key,x,y,z,animate,tip=[0,0,0]){
 const g=Xe(parent,x,y,z);g.userData.joint=true;g.userData.control=key;
 const home=g.position.clone();
 const link={g,key,t:0,target:0,apply(t=this.t){this.pose=t;g.position.copy(home);animate(g,Ze(t,0,1))}};
 joints.set(key,link);targets.set(key,{g,point:new I(...tip)});return g;
}
function target(parent,key,x,y,z){targets.set(key,{g:parent,point:new I(x,y,z)})}
function setJoints(s,instant){
 for(const j of joints.values()){
  j.target=s.flags[j.key]??0;
  if(instant){j.t=j.target;j.apply()}
 }
}
function tickJoints(dt){
 let moved=false;
 for(const j of joints.values())if(Rr(j,j.target,dt/(j.duration??.39))){j.apply();moved=true}
 return moved;
}
function actionOp(label,text,key,flags={},move=0){return {label,text,key,flags,move}}
function define(id,out,back){
 const ops=[...out,...back].map((step,index)=>({...step,part:id,index,remove:index<out.length,title:step.label}));
 procedures.set(id,{ops,split:out.length});return ops;
}
function currentOp(s){
 if(s.busy&&s.playing)return s.playing;
 if(rackItem(s))return rackAct(s);
 if(!s.selected)return;
 if(s.step!==null)return An[s.step]?.part===s.selected?An[s.step]:undefined;
 return cableOperation(s)??fastStep(s,serviceOperation(s,procedures.get(s.selected)));
}
function operate(s,a){
 if(a.demo){
  const state={...s};
  for(const pass of a.demo.passes)for(const op of pass)Object.assign(state,operate(state,op));
  const {cursor,removed,flags}=state;
  return {cursor,removed,flags,exploded:false};
 }
 if(a.inspection)return {removed:s.removed,cursor:s.cursor,flags:s.flags,exploded:false};
 const id=a.part,changed=!!a.move||(!a.safety&&a.index==null);
 const removed=changed?new Set(s.removed):s.removed,cursor={...s.cursor};
 const flags=Object.keys(a.flags??{}).length?{...s.flags,...a.flags}:s.flags;
 if(a.move===1)removed.add(id);
 if(a.move===-1)removed.delete(id);
 if(a.safety){}else if(a.index!=null)cursor[id]=a.nextIndex??(a.index+1)%procedures.get(id).ops.length;
 else if(a.remove)removed.add(id);else removed.delete(id);
 if(a.patch){
  const link=rackItem(s);
  // The next card operation follows the live sockets, in either patch order.
  if(link?.near&&plugOnly(s,link.item))cursor[id]=0;
 }
 if(a.index!=null&&/^sink-[12]\/plug$/.test(a.key)){
  const sid=a.key.split('/')[0],wid=harness.find(h=>h.device===sid).id;
  if(id===sid)cursor[wid]=flags[a.key]?1:0;
  if(id===wid)cursor[sid]=flags[a.key]?1:0;
 }
 if(a.index!=null&&/^(?:gpu-[1-8]|wire-2[1-8])$/.test(id))syncYProgress(a,cursor,flags);
 cableProgress(s,a,cursor,flags,removed);
 return {removed,cursor,flags,exploded:false};
}
// A cutaway can expose the socket on a different part. Constrain the hit
// to the intended connector in its own coordinates and the visible surface.
function fittingSurface(id,key,hit,action,point,parts,flags,ray){
 const part=parts.get(id),mark=targets.get(key);
 if(!part||!mark)return false;
 const item=hit===id,op=key.split('/')[1],local=g=>g.worldToLocal(point.clone());
 const delta=()=>local(mark.g).sub(mark.point);
 const {abs}=Math;
 if(id==='cover-1'&&item){
  if(key==='lid/release')return action==='lid/release'||action==='lid/release2';
  if(key==='lid/track')return true;
 }
 if(blankControls.has(key))return blankSurface(key,action,point,flags,ray);
 if(id===batteryId){
  if(op==='clip')return action===key;
  return item&&(op!=='press'||local(part).x<0);
 }
 if(id==='daughter-1')return daughterSurface(key,hit,action,point,mark,flags,ray);
 if(id==='riser-1')return ptgHit(op,item,hit,action,point,parts,ray);
 if(id===mainId){
  if(op==='clear'||op==='carry')return item;
  if(!op.startsWith('bolt'))return false;
  if(!flags[key])return action===key;
  const r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
  const t=(mainY-r.origin.y)/r.direction.y;
  if(t<0||t>local(mark.g).distanceTo(r.origin)+.1)return false;
  const v=r.at(t,new I()).sub(mark.point);return Math.hypot(v.x,v.z)<2.4;
 }
 if(id.startsWith('trim-'))return trimSurface(key,hit,action,point,mark,flags,ray);
 if(intakeIds.includes(id))return op==='grip'?item:action===key;
 if(id===frontFrameId||id===frontBoardId||id===cageId)
  return frontBackplaneSurface(key,hit,action,point,mark,flags,ray);
 if(id===fanFrameId)return fanFrameSurface(key,hit,action,point,mark,flags,ray);
 if(id==='brace-1'){
  if(op==='grip')return item;
  if(op==='rest'){
   const q=local(mark.g);
   return item||(!hit&&abs(abs(q.x)-217.6)<.92&&abs(q.y-171.76)<.11&&abs(q.z-braceZ)<19.04);
  }
  if(op.startsWith('bolt')){
   if(!flags[key])return action===key;
   // On refit a ray through the open hole can end on the tab or inside the case.
   const r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
   const t=(Math.sign(mark.point.x)*218.5-r.origin.x)/r.direction.x;
   if(t<=0||t>local(mark.g).distanceTo(r.origin)+.05)return false;
   const q=r.at(t,new I()).sub(mark.point);
   return Math.hypot(q.y,q.z)<1.69;
  }
 }
 // The alignment gap itself has no triangles. Test the narrow opening
 // on the true board plane, rejecting any closer intervening surface.
 if(op==='key'||op==='fingers'||op==='edge'&&id==='nic-1'){
  const dimm=id.startsWith('dimm-'),gpu=id.startsWith('gpu-');
  const plane=dimm?0:gpu?13.5:7.6;
  const r=ray.clone().applyMatrix4(new ae().copy(part.matrixWorld).invert());
  const t=(plane-r.origin.x)/r.direction.x;
  if(t>0&&t<=local(part).distanceTo(r.origin)+.9){
   const q=r.at(t,new I());
   if(dimm?abs(q.z-rdimmKey)<1.2&&q.y>=-15.46&&q.y<=-11.2:
      abs(q.z+(gpu?46:0)-pcieKey)<1.16&&q.y>=pcieTip-.15&&q.y<=-47)return true;
  }
 }
 if(id.startsWith('drive-')){
  const drive=id+'/ssd',shell=id+'/face',lever=id+'/handle';
  if(op==='number'&&item)return true;
  if(op==='bench'||op==='face')return item&&(action===drive||action===shell);
  if(op==='ssd')return item&&action===drive;
  if(op==='inspect')return item&&(action===drive||action===shell);
  if(op==='connector'&&item&&action===drive){
    // Only the plug lips, contact blades and two guide wells, in the SSD frame.
    const q=local(mark.g);
    return q.z<-44.76&&q.z>=-51.46&&abs(q.x+2.94)<2.59&&abs(q.y+4.8)<20.58;
  }
  if(op==='bay'||op==='frame')return item&&(action===shell||action===drive||action===lever);
  if(key.endsWith('/hole')&&item){
    const q=delta();
    return abs(q.x)<4.6&&Math.hypot(q.y,q.z)<3.85;
  }
 }
 if(id==='ocp-1'&&op==='seat'&&!hit){
  const q=local(mark.g);
  if(abs(abs(q.x+18)-38.2)<2.56&&q.z<-249&&q.z>-365&&abs(q.y-12.2)<5.2)return true;
  // A point visible through the entrance can be on the chassis floor.
  // Accept it only inside the two rail mouths, in the plane of the rear opening.
  const r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
  const t=(-363.50-r.origin.z)/r.direction.z;
  if(t>0&&t<q.distanceTo(r.origin)+.05){
   const edge=r.at(t,new I());return abs(edge.x+18)<39.35&&edge.y>4.3&&edge.y<23.55;
  }
 }
 if(id==='ocp-1'&&/^(tab|plug|bail|optic|cage|jack)[12]$/.test(op))return sfpSurface(key,action,item,point);
 if(id==='nic-1'&&op==='port'){
  const cable=id+'/plug';
  if(action===cable||action===cable.replace('plug','tab'))return true;
  if(item){
   const q=delta();
   return abs(q.x)<8.4&&abs(q.y)<13.7&&q.z<18&&q.z>-4;
  }
 }
 if(id.startsWith('fan-')){
  if(op==='release')return action===key+'2';
  if(op==='seat'||op==='grip'){
   if(item){
    const q=local(part);
    return q.y>39.5||abs(q.x)>41&&q.y>18;
   }
   if(op==='seat'){
    const q=delta();
    return (!hit||hit===fanFrameId||hit.startsWith('wire-'))&&abs(q.x)<5.6&&abs(q.z)<8.4&&abs(q.y)<8;
   }
  }
 }
 if(id.startsWith('cpu-')){
  if(op==='rail'&&action===key){
   const q=local(mark.g);
   return abs(abs(q.x)-41)<2.8&&q.z>94.9&&q.z<100.7;
  }
  if(op==='force')return action===key;
  if(op==='handle'&&item){
   const q=local(part);
   return abs(q.x)<20.2&&q.z>=37.4&&q.z<44.8;
  }
  if(op==='guide')return action===id+'/rail'||item&&local(part).z>35;
 }
 if(id.startsWith('sink-')){
  const cpu='cpu-'+id.slice(5);
  if(item&&(op==='body'||op==='seat')){
   const q=local(part);
   // Keep the centre of the fan clear. Hold the fixed frame and fins.
   return q.z<32||Math.hypot(q.x,q.y)>28;
  }
  if(op==='tim'&&hit===cpu){
   const q=local(parts.get(cpu));
   return abs(q.x)<28.7&&abs(q.z)<35.8&&q.y>-.1;
  }
  if(op==='seat'){
   if(hit===cpu)return true;
   if(hit==='main-1'){
    const q=local(parts.get(cpu));
    return abs(q.x)<46.4&&abs(q.z)<59;
   }
  }
 }
 if(id.startsWith('sink-')&&op==='plug'&&flags[key]&&hit==='main-1'){
  const fan=harness.find(h=>h.device===id),q=local(parts.get('main-1'));
  return fan&&abs(q.x-fan.points[0][0])<3.24&&abs(q.z-fan.points[0][2])<5.48&&q.y>=mainY&&q.y<mainY+8.3;
 }
 if(id.startsWith('dimm-')&&['edge','key','slot'].includes(op)){
  if(item){
   const q=local(part);
   if(op==='key')return abs(q.z-rdimmKey)<9&&q.y<-6;
   return q.y>10||abs(q.z)>57&&q.y>0;
  }
  if(hit==='main-1'&&op!=='edge'){
   const slot=targets.get(id+'/slot'),q=local(slot.g).sub(slot.point);
   return abs(q.x-Math.sign(slot.point.x)*2.03)<3.02&&abs(q.z+rdimmMark-rdimmKey)<67&&q.y>-4&&q.y<12;
  }
 }
 if(id.startsWith('bridge-')&&/^cap[12]$/.test(op))return nvCapHit(key,hit,action,point,parts,flags);
 if(id.startsWith('bridge-')&&(op==='seat'||op==='grip')){
  if(item)return true;
  if(op==='seat'&&hit?.startsWith('gpu-')){
   const q=local(part),p=local(parts.get(hit));
   return abs(abs(q.x)-20.32)<4.1&&abs(q.z)<22.5&&p.y>46;
  }
 }
 if(id.startsWith('gpu-')||id==='nic-1'){
  const gpu=id!=='nic-1',seat=targets.get(id+'/seat');
  if(hit==='daughter-1'&&['seat','tab','lift','depth'].includes(op)){
   const q=local(seat.g).sub(seat.point);q.z-=gpu?0:29;
   return abs(q.x)<4.1&&q.y>=-9.1&&q.y<=.25&&abs(q.z-.73)<44.6&&(op!=='tab'||q.z>30);
  }
  if(item){
   if(['lift','seat','grip','body'].includes(op))return true;
   const q=local(part);
   if(op==='edge'&&!gpu)return q.y<-43.45&&abs(q.z-pcieKey)<7.45;
   if(op==='fingers')return q.y<=-46.62&&abs(q.z+46)<43.1;
   if(op==='depth')return q.y<-33;
   if(op==='hole')return delta().lengthSq()<34;
  }
  if(op==='hole'&&action===id+'/bolt')return true;
 }
 if(id==='ocp-1'&&item){
  const q=local(part);
  if(op==='grip')return q.x>35&&q.z<-56;
  if(op==='release')return q.z<-56&&action!==id+'/bolt';
  if(op==='edge')return q.z>48||abs(q.x)>34;
  if(op==='seat')return q.z<-55||abs(q.x)>34;
 }
 return false;
}
function projectAction(s,camera,width,height,picker,bar){
 const btn=document.getElementById('hotspot'),a=currentOp(s),mark=targets.get(a?.key);
 btn.hidden=true;
 const second=btn.querySelector('.lid-pair');if(second)second.hidden=true;
 if(!mark||s.busy||s.solo||s.blocked||s.exploded||!s.labels||browsingMat(s))return;
 const anchor=mark.g.localToWorld(mark.point.clone()),distance=anchor.distanceTo(camera.position);
 const pos=anchor.project(camera);
 const x=(1+pos.x)*width*.5,y=(1-pos.y)*height*.5;
 if(Math.abs(pos.z)>1||x<18||x>width-18||y<25||y>height-48)return;
 // A recess may be empty, so a hit beyond it is valid. A closer wall is not.
 // Reuse the scene picker and its per-batch bounds, only when reprojection is due.
 picker.pick(x,y,width,height);
 const drive=s.selected?.startsWith('drive-'),action=picker.surfaceKey();
 if(drive&&/\/(?:bolt[1-4]|retainer-?1|release|handle)$/.test(a.key)&&action!==a.key)return;
 if(a.key.endsWith('/rail')&&s.selected?.startsWith('cpu-')&&action!==a.key)return;
 const depth=drive?1.6:/\/(?:bolt-?\d*|front|rear|clip|tab[12]?)$/.test(a.key)?3:6;
 if(distance-picker.hitDistance()>depth&&!(a.patch&&action===a.key))return;
 // Keep the two screws on one ear independently hittable even after zooming out.
 const pair=a.key.startsWith('brace-1/bolt')&&targets.get(a.key.replace(/(front|rear)$/,v=>v==='front'?'rear':'front'));
 let diameter='';
 if(pair){
   const p=pair.g.localToWorld(pair.point.clone()).project(camera);
   const separation=Math.hypot((p.x-pos.x)*width,(p.y-pos.y)*height)*.5;
   if(separation<10)return;
   diameter=Math.min(32,separation*.86)+'px';
 }
 const narrow=drive&&(a.key.endsWith('/bay')||a.key.endsWith('/handle')&&a.move===1);
 if(narrow){
   const next=mark.g.localToWorld(mark.point.clone());
   next.x+=Da;next.project(camera);
   diameter=fi.clamp(Math.abs(next.x-pos.x)*width*.43,14,32)+'px';
 }
 const shortSeat=height<360&&s.selected?.startsWith('fan-')&&a.key.endsWith('/seat');
 if(shortSeat)diameter='20px';
 const underBar=(u,v,r)=>bar&&v+r>bar.y&&u+r>bar.x&&u-r<width-bar.x;
 if(underBar(x,y,(parseFloat(diameter)||32)/2))return;
 btn.classList.toggle('paired',!!pair||narrow||shortSeat);

 btn.style.width=btn.style.height=diameter;
 btn.classList.toggle("keyed",a.key.endsWith("/key"));btn.style.left=x+'px';btn.style.top=y+'px';btn.hidden=false;
 btn.setAttribute('aria-label',a.label);btn.title=a.label;
 if(a.key==='lid/release'){
  // A single accessible action drives both hands. Either visible ring triggers it.
  const rhs=targets.get('lid/release2'),q=rhs.g.localToWorld(rhs.point.clone()),dist=q.distanceTo(camera.position);
  q.project(camera);
  const u=(1+q.x)*width*.5,v=(1-q.y)*height*.5;
  if(u<18||u>width-18||v<25||v>height-48||Math.abs(q.z)>1||underBar(u,v,16))return;
  picker.pick(u,v,width,height);
  if(dist-picker.hitDistance()>2||picker.surfaceKey()!=='lid/release2')return;
  const other=second||btn.appendChild(document.createElement('span'));
  other.className='lid-pair';other.hidden=false;other.setAttribute('aria-hidden','true');
  other.style.cssText='position:absolute;box-sizing:border-box;left:50%;top:50%;width:32px;height:32px;border:inherit;border-radius:50%;box-shadow:inherit;background:inherit;transform:translate(-50%,-50%) translate('+(u-x)+'px,'+(v-y)+'px)';
 }

}
const psuCentres=[-176.5,-101.5,101.5,176.5];
function screw(parent,key,x,y,z,r=3,kind='cross',captive=false){
 const g=joint(parent,key,x,y,z,(node,t)=>{
   node.rotation.y=t*Math.PI*5;
   node.position.y+=t*(captive?4:14);
   node.visible=captive||t<.99;
 });
 if(!captive)target(parent,key,x,y,z);
 yt(g,Ce,0,-3,0,r*.52,5.4);ds(g,0,0,0,r,kind);
}
function fanTabs(fan,i){
  // The two spring arms flex toward the centre of the cartridge.
  const resin=kt(0xe2cfa5,.09,.51);
  for(const side of [1,-1]){
    const broad=side===1, width=broad?24:18;
    const tab=joint(fan,'fan-'+i+(broad?'/release':'/release2'),side*46.9,21.4,0,
      (arm,t)=>{
       const lift=fan.position.y-116;
       const flex=Math.max(t,Ze(lift,.12,2.32)*(1-Ze(lift,9.2,14.4)));
       // Limit the inward stroke so the wide thumb pad clears the corner web.
       arm.rotation.z=side*.122*flex;arm.position.y-=.48*flex;
      },
      [-side*(broad?5.4:3),28.3,0]);
    C(tab,resin,0,11.7,0,1.85,24.6,width,.65);
    // A ramp on the lower face cams the latch inward on insertion.
    // The top ledge catches the aperture in the shared metal divider.
    netSheet(tab,resin,0,0,0,[[.65,16.9],[4.35,19.56],[4.35,21.04],[.65,21.04]].map(([x,y])=>[x*side,y]),[],[],7.5);
    // Folded lip with a rounded thumb pad, deeper on the wide side.
    const span=broad?6.5:4;
    C(tab,resin,-side*span*.49,25.2,0,span+1.6,2.2,width,.76).rotation.z=-side*.55;
    C(tab,resin,-side*span,27.5,0,3.4,4.1,width-.8,1.14);
    C(tab,resin,-side*(span+.85),29.2,0,4.65,1.65,width-1.6,.77);
    for(const z of xe)C(tab,resin,-side*(span*.48),26.9,z*(width/2-.89),span+.9,2.8,1.4,.44).rotation.z=-side*.57;
  }
}

// Low-profile flanged heads. The driver recess has side walls and a floor.
function lidBolts(lid){
 const head=new Zs(),drive=new Gs(),r=.47;
 head.absarc(0,0,2.94,0,2*Math.PI,false);
 for(const [i,[u,v]] of [[-r,-2.03],[r,-2.03],[r,-.8],[.8,-r],[2.03,-r],[2.03,r],[.8,r],[r,.8],
   [r,2.03],[-r,2.03],[-r,.8],[-.8,r],[-2.03,r],[-2.03,-r],[-.8,-r],[-r,-.8]].entries()){
   drive[i?'lineTo':'moveTo'](u,v);
 }
 drive.closePath();head.holes.push(drive);
 const crown=new vs(head,{depth:.72,curveSegments:14,bevelEnabled:false});
 const rim=new $r([[1.742,-.9],[3.84,-.9],[4.07,-.84],[4.15,-.7],[4.09,-.57],[3.53,-.57],
   [3.42,-.4],[3.36,.08],[3.22,.3],[2.94,.43],[2.94,-.29],[2.19,-.29],[2.19,-.39],[1.742,-.39],[1.742,-.9]].map(p=>new it(...p)),28);
 for(const side of xe){
  const key='lid/bolt'+side;
  const pivot=joint(lid,key,side*221.295,-3.9,292.8,(node,t)=>{
    node.rotation.x=side*(.4+5*Math.PI*Math.min(1,t/.67));
    node.position.x+=side*(1.5*Math.min(1,t/.67)+12.5*Ze(t,.67,1));
    node.visible=t<.99;
  });
  joints.get(key).duration=1.12;
  target(lid,key,side*221.295,-3.9,292.8);
  const g=Xe(pivot);g.rotation.z=-side*Math.PI/2;
  yt(g,Ce,0,-2.76,0,1.19,3.72,'y',20);
  yt(g,Ce,0,-.65,0,1.742,.54,'y',20);
  sl(g,rim,Ce,0,0,0);
  yt(g,Pe,0,-.34,0,2.19,.1,'y',20);
  sl(g,crown,Ln,0,-.29,0).rotation.x=-Math.PI/2;
 }
}
// Twin spring latches. The hidden leaf geometry and travel illustrate the action.
// The plungers run just behind the apron, with only the noses inside its windows.
function lidButtons(lid){
 for(const side of xe){
  const x=side*167,key=side<0?'lid/release':'lid/release2';
  const leaf=Xe(lid,x,-3.84,268.6);leaf.userData.joint=true;
  const cap=joint(lid,key,x,0,292.8,(node,t)=>{
    node.position.y-=1.68*t;
    leaf.rotation.x=Math.asin(1.68*t/17.75);
  },[0,1.78,0]);
  joints.get(key).duration=.55;
  const dark=kt(0x303b44,.24,.44),grip=kt(0x78858c,.61,.36);
  const profile=[[0,1.10],[6.37,1.10],[6.69,1.25],[6.73,1.52],[6.51,1.78],[5.96,1.88],[5.48,1.76],[4.76,1.58],[0,1.58]];
  sl(cap,new $r(profile.map(p=>new it(...p)),40),dark,0,0,0);
  yt(cap,qn,0,1.65,0,5.12,.16,'y',40);
  for(let i=-2;i<=2;i++)C(cap,grip,0,1.765,i*1.55,7.5-.65*i*i,.09,.51,.044);
  C(cap,Re,0,-1.24,-6.45,2.28,4.68,.64,.15);
  // The two rivets retain the fixed end of the leaf under the sheet.
  for(const z of [258.8,268.6])yt(lid,Re,x,-2.16,z,1.37,2.82,'y',16);
  C(lid,Re,x,-3.84,263.13,7.9,.52,10.86,.18);
  C(leaf,Re,0,0,12.58,6.18,.52,25.16,.2);
  netSheet(leaf,qn,0,0,0,[[23.53,.26],[23.53,2.56],[24.08,2.56],[25.09,.74],[25.09,.26]],[],[],5.84,'x');
 }
}
function serviceHardware(frame,parts){
 networkHardware(frame,parts);
 nvCapHardware(parts);
 const lid=parts.get('cover-1');
 joint(frame,"lid/slide",0,0,0,()=>{});
 lidBolts(lid);lidButtons(lid);
 joints.get('lid/slide').duration=1.04;
 target(lid,'lid/slide',0,.75,252);target(frame,'lid/home',0,177,60);
 target(lid,'lid/track',167,.75,292.8);
 drawPowerCords(frame);
 for(let i=1;i<=4;i++)target(joints.get('ac/'+i).g,'ac/label'+i,-1.9,4.98,-47.8);
 for(let i=1;i<=8;i++){
  const id='gpu-'+i,g=parts.get(id);
  for(const d of xe)screw(frame,id+'/bolt'+d,Ia[i-1]+d*10,165.83,-367.3,2.5);
  target(g,id+'/fingers',13.5,-51.55,-46+pcieKey);
  target(g,id+'/body',0,55,61);target(g,id+'/depth',16.65,-50,-66.5);target(frame,id+'/seat',Ia[i-1]+13.5,59,-276);
  const fan=parts.get('fan-'+i);
  fanTabs(fan,i);
  target(fan,'fan-'+i+'/grip',0,47,0);
  target(frame,'fan-'+i+'/seat',fan.position.x-40.3,67.2,fan.position.z);
 }
 for(let i=1;i<=12;i++){
  const id='bridge-'+i,bridge=parts.get(id);
  target(bridge,id+'/grip',0,7.01,0);
  targets.set(id+'/seat',{g:bridge,get point(){return new I(0,re.flags[id+'/seat']?7.01:4.71,0)}});
 }
}
function cameraAtStep(id,box,extension){
 const action=currentOp(re),k=action?.key,mark=targets.get(k);
 if(action?.patch)return rackLinkCamera(re,box);
 if(action?.rails)return rackLessonCamera(action,box);
 if(action?.safety&&(action.demo||!k&&re.flags['ac/4'])&&!re.exploded&&!re.blocked){
  const middle=joints.get('ac/1').g.parent.localToWorld(new I(0,39,-365));
  box.setFromCenterAndSize(middle,new I(457,107,74));
  return {yaw:on(180),tilt:on(7)};
 }
 if(!mark||re.exploded||re.blocked||id!==re.selected||!mark.g.parent)return null;
 if(/^(drive|psu)-/.test(id))return storageCamera(id,box,extension);
 const center=mark.g.localToWorld(mark.point.clone());
 if(id.startsWith('trim-')){
  if(k.endsWith('/grip'))center.z+=re.removed.has(id)?-19:19;
  box.setFromCenterAndSize(center,k.endsWith('/grip')?new I(60,85,66):new I(39,36,24));
  return {yaw:on(Math.sign(center.x)*12),tilt:on(7)};
 }
 if(bayAccess.has(id))return frontCamera(id,k,center,box);
 if(id===fanFrameId)return fanFrameCamera(k,center,box);
 if(id===mainId)return mainCamera(k,center,box);
 if(id==='wire-41')return slimCamera(action,center,box);
 if(fanLoomIds.includes(id))return fanLoomCamera(id,action,center,box);
 if(blankControls.has(k))return blankCamera(k,center,box);
 if(id===batteryId)return batteryCamera(k,center,box);
 if(id==='daughter-1')return daughterCamera(k,center,box);
 if(id==='riser-1')return ptgCamera(k,center,box);
 if(id==='nic-1'||id==='ocp-1')return networkCamera(k,center,box,extension);
 let width=130,height=78,depth=88,yaw=18,tilt=64;
 if(k.startsWith('ac/')){const label=k.includes('label');yaw=label?191:re.rack&&k==='ac/1'?166:207;tilt=label?51:32;width=label?86:72;depth=label?74:63;height=label?46:44;if(label)center.z+=2}
 else if(k.startsWith('lid/bolt')||k==='lid/track'){
   const scale=fi.clamp(Math.min(we.stage.clientWidth/320,we.stage.clientHeight/291),1,2.15);
   if(k==='lid/track'){
     center.z-=4;width=61*scale;depth=69*scale;height=24*scale;yaw=18;tilt=39;
   }else{
     const d=Math.sign(center.x);center.x+=d*3;center.y+=2;
     width=39*scale;height=43*scale;depth=68*scale;yaw=78*d;tilt=18;
   }
 }
 else if(k==='lid/release'){
   center.x=0;center.z+=1;width=406;depth=103;height=40;yaw=0;tilt=59;
 }
 else if(k==='lid/slide'||k==='lid/home'){
   if(action.move){
     center.z-=k==='lid/slide'?224:131;center.y+=60;
     width=464;height=240;depth=641;yaw=22;tilt=32;
   }else{
     center.z-=131;center.y-=42;width=458;height=128;depth=630;yaw=2;tilt=77;
   }
 }
 else if(k.startsWith('cpu-')||k.startsWith('sink-')){
   width=156;depth=151;yaw=0;tilt=86;
   if(k.endsWith('/guide')||k.endsWith('/handle')){
    const held=k.endsWith('/handle')&&re.removed.has(id);
    yaw=id==='cpu-1'?13:-13;tilt=32;depth=119;height=217;
    center.y+=held?-99:k.endsWith('/guide')?40:47;
    if(k.endsWith('/guide'))center.x-=39;
   }
   else if(k.endsWith('/rail')||k.endsWith('/force')){yaw=10;tilt=re.flags[k]?48:82;depth=165;height=132}
   else if(k.endsWith('/plug')){
    const side=k.startsWith('sink-1/')?1:-1;
    yaw=side*(re.flags[k]?43:47);tilt=re.flags[k]?34:42;width=65;depth=54;height=48;
    center.x+=side*(re.flags[k]?7:-4);center.y+=re.flags[k]?-2:4;center.z+=re.flags[k]?0:4;
   }
   else if(k.endsWith('/body')&&id.startsWith('sink-')){
     // Allow for the upward lift followed by the sideways move off the socket.
     const side=id==='sink-1'?1:-1;
     center.x+=side*109;center.y+=31;
     yaw=side*6;tilt=57;width=349;height=277;depth=154;
   }
   else if(k.endsWith('/seat')&&id.startsWith('sink-')){
    const side=id==='sink-1'?1:-1;
    if(re.flags[k]){
     center.y-=49;center.z-=10.64;
     yaw=side*23;tilt=32;width=135;height=122;depth=137;
    }else{
     center.x+=side*109;center.y+=98;center.z+=5;
     yaw=side*6;tilt=58;width=337;height=274;depth=131;
    }
   }
   else if(k.includes('/bolt')&&id.startsWith('sink-')&&Th()?.demo){
    // Keep all six numbered captive screws in view as the driver crosses
    // the heatsink. The fan housing obscures the far pair at a low angle.
    const mark=targets.get(id+'/body');
    center.copy(mark.g.localToWorld(mark.point.clone()));center.y-=35;
    width=134;depth=146;height=89;tilt=88;
   }
   else if(k.includes('/bolt')){width=105;depth=108}
 }
 else if(k.startsWith('wire-')){
  const index=Number(id.slice(5))-1,h=harness[index],near=k.endsWith('/a')||k.endsWith('/branch')||isMcioLead(id)&&k.endsWith('/clipA');
  // Use the actual endpoints of the A/B pair, including the reversed front banks.
  const paired=h.type==='signal'||h.type==='aiom',mate=paired?harness[index^1]:null;
  width=142;depth=135;tilt=near?74:69;yaw=near?6:-15;
  if(action.move&&Th()?.demo?.kind==='sequence'&&(paired||h.type==='standby')){
   // The loose cable travels 183 mm between the bench and its connector.
   center.y+=action.move*91.5;width=209;depth=238;height=220;yaw=39;tilt=43;
  }else if(h.poseY&&/\/(a|branch|clipA|clipB)$/.test(k)){
   const second=/\/(branch|clipB)$/.test(k);
   yaw=second?-65:158;tilt=second?22:40;width=50;height=39;depth=50;
  }else if(h.poseY&&k.endsWith('/carry')){
   yaw=-140;tilt=40;width=130;height=206;depth=120;center.y+=45;
  }else if(paired&&!near&&index%2&&h.type==='signal'&&!h.to.includes('S6 ·')){
   yaw=66;tilt=16;width=50;height=24;depth=62;
   center.x-=6;center.z-=7;center.y+=2;
  }else if(paired&&near){
   yaw=38;tilt=42;width=58;depth=51;height=37;
   // The raised B fold masks the shorter A strap at a steep angle.
   if(!(index%2)&&cardLeads.includes(id)){yaw=30;tilt=25;}
   center.x+=(mate.points[0][0]-h.points[0][0])/2;center.z-=5.8;center.y+=2.7;
  }else if(paired&&!near&&h.to.includes('S6 ·')){
   // Aim from the accessible side of the raised module, above the CPU bays.
   const board=targets.get(daughterKey+'prelift').g;
   center.copy(board.localToWorld(new I(-15.5,34,-271)));
   yaw=-64;tilt=-24;width=52;depth=46;height=62;
  }else if(paired){
   const a=h.points.at(-1),b=mate.points.at(-1);
   yaw=h.type==='aiom'?-10:20;tilt=64;width=70;depth=h.type==='aiom'?67:88;height=38;
   center.x+=(b[0]-a[0])/2-6;center.z+=(b[2]-a[2])/2+(h.type==='aiom'?1.4:-5.7);
  }
  else if(h.posePanel&&k.endsWith('/carry')){
   yaw=-65;tilt=35;width=230;depth=228;height=233;center.z+=7;center.y+=re.removed.has(id)?-86:86;
  }
  else if(h.poseBP){
   const board=near||k.endsWith('/clipA');
   if(k.endsWith('/carry')){
    yaw=-44;tilt=49;width=284;depth=375;height=230;
    center.x-=h.from==='BP_PWR1'?68:101;center.z+=h.from==='BP_PWR1'?60:-17;
    center.y+=re.removed.has(id)?-86:86;
   }else{
    yaw=board?-64:-119;tilt=board?46:43;width=47;depth=48;height=34;
    center.x+=2.4;center.y+=board?1.5:0;
   }
  }
  else if(h.type==='standby'){if(near){width=51;depth=47;height=35;tilt=35;yaw=22;center.z-=3.5}else{width=66;depth=62;height=33;tilt=66;yaw=-12;center.z+=10;center.y-=3;center.x-=12}}
  else if(h.type==='control'&&near){yaw=-65;tilt=20;width=44;depth=48;height=30;center.z+=3;center.y+=3}
  else if(h.type==='storage'&&near){if(k.endsWith('/branch')){yaw=0;tilt=66;width=48;depth=29;height=24;center.x-=12.75;center.z+=3.62}else{yaw=224;tilt=43;width=46;depth=38;height=36;center.x-=4.7}}
  else if(h.device?.startsWith('sink-')){
   const side=h.points[0][0]>0?1:-1;
   if(near){yaw=side*122;tilt=38;width=61;height=46;depth=52;center.x-=side*4;center.y+=4;center.z+=4}
   else{yaw=side*33;tilt=17;width=66;depth=62;height=56;center.x-=side*6;center.y+=7}
  }
  else if(h.type==='fan'&&near){yaw=174;tilt=72;width=101;depth=80}
  else if(h.type==='fan'&&!near&&!h.device){yaw=-84;tilt=-45;width=75;depth=71;height=52}
  else if(near&&h.device?.startsWith('gpu-')){
   const side=h.points[0][0]>0?-1:1,second=k.endsWith('/branch');
   yaw=side*(second?23:158);tilt=second?31:40;
   width=56;height=35;depth=53;center.z+=second?-5.3:5.1;
  }
  else if(!near&&h.type==='power'&&h.device){yaw=-66;tilt=24;width=74;depth=66;height=54;center.z-=3}
  else if(!near&&h.type==='control'){yaw=-139;tilt=17;depth=43;height=47;width=56}
  else if(!near&&h.type==='storage'){yaw=108;tilt=19;width=44;depth=44;height=38;center.y-=4.7}
  else if(!near&&h.type==='power'){yaw=165;tilt=32;width=100;depth=75;height=62}
 }
 else if(k.startsWith('brace-')){
  if(k.endsWith('/rest')){center.x=0;center.z+=13.8}
  if(k.includes('bolt')){yaw=center.x>0?76:-76;tilt=19;width=40;depth=35;height=29}
  else{yaw=4;tilt=78;width=473;depth=112}
 }
 else if(k.startsWith('dimm-')){
  if(k.endsWith('/key')||k.endsWith('/slot')){
   const seat=targets.get(id+'/slot');
   center.copy(seat.g.localToWorld(seat.point.clone()));
   const down=k.endsWith('/slot');
   center.x+=Math.sign(center.x)*2.03;center.y+=down?16:41;center.z-=rdimmKey+rdimmMark;
   yaw=center.x>0?-89:89;tilt=down?18:37;width=13;height=down?62:100;depth=down?151:166;
  }else if(k.endsWith('/edge')){yaw=-8;tilt=82;depth=183;width=130}
  else if(k.endsWith('/rear')){width=58;depth=49;height=38;tilt=57;yaw=186}
  else{width=65;depth=61;height=50;tilt=87;yaw=0}
 }else if(k.startsWith('gpu-')){
  if(k.includes('/bolt')){yaw=164;tilt=51;width=102;depth=62}
  else if(k.endsWith('/plug')||k.endsWith('/clip')){yaw=-64;tilt=22;width=64;depth=62;height=47;center.z-=2}
  else if(k.endsWith('/seat')){
   const down=re.flags[k];yaw=down?-83:-71;tilt=down?5:10;
   width=down?39:75;height=down?66:191;depth=down?140:196;
   center.y+=down?7:68;center.z-=down?9:28;
  }
  else if(k.endsWith('/depth')){yaw=82;tilt=11;width=36;height=52;depth=167;center.z-=5;center.y+=5}
  else if(k.endsWith('/fingers')){yaw=-82;tilt=-8;width=39;depth=120;height=54;center.z+=23.52;center.y+=4.87}
  else return null;
 }else if(k.startsWith('bridge-')){
  if(k.endsWith('/seat')){
    const down=re.flags[k];width=down?53:48;depth=down?50:48;height=down?35:74;tilt=down?14:-6;yaw=down?66:10;
    center.y-=down?9.01:36;
    if(!down){
     box.setFromCenterAndSize(center,new I(width,height,depth));
     return {yaw:on(yaw),tilt:on(tilt),fov:81};
    }
  }
  else if(/^bridge-\d+\/cap[12]$/.test(k)){
    center.y+=re.flags[k]?4.2:8.3;center.z-=re.flags[k]?4:5.4;
    width=19;depth=64;height=34;yaw=80;tilt=k.endsWith('cap1')?53:29;
  }
  else if(action.index===procedures.get(id).ops.length-1){
    // Look across the two end stops after pressing, before returning to the overview.
    yaw=4;tilt=12;width=68;height=32;depth=73;center.y-=7;
  }
  else{width=116;depth=102;tilt=66}
 }
 else if(k.startsWith('fan-')){
    width=167;depth=153;tilt=67;
    if(k.endsWith('/grip')&&!action.move){
     const x=103.5-mark.g.position.x;
     center.x+=x*.5;center.z-=Math.sign(mark.g.position.z-148)*13;
     width=Math.abs(x)+110;depth=145;tilt=73;yaw=2;
    }
    if(k.endsWith('/seat')){
      // Place the eye between the four sockets and their fixed pins.
      const down=re.flags[k],front=Number(id.slice(4))<=4;
      center.add(new I(down?22:24,down?73:92,down||!front?0:51));
      box.setFromCenterAndSize(center,down?new I(93,157,72):new I(116,204,106));
      return {yaw:on(-64),tilt:on(5),fov:56};
    }
    if(k.endsWith('/release'))center.x-=36;
 }
 else return null;
 box.setFromCenterAndSize(center,new I(width,height,depth));
 return {yaw:on(yaw),tilt:on(tilt)};
}
function splitOps(id,remove=true){
 const p=procedures.get(id);
 return remove?p.ops.slice(0,p.split):p.ops.slice(p.split);
}

function portrait(id,box){
 const kind=es(id).kind;
 const [yaw,tilt]=({trim:[24,11],intake:[24,15],bpframe:[12,18],backplane:[14,21],cage:[32,26],blank:[214,22],riser:[-104,13],main:[3,76],battery:[-12,56],daughter:[-7,73],gpu:[-57,26],nic:[-139,-14],dimm:[78,10],wire:[17,53],ocp:[215,36],bridge:[96,-69],fanframe:[21,23],fan:[22,17],drive:[53,20],psu:[212,22],cover:[34,46]})[kind]??[32,36];
 box.expandByScalar(1.7);
 return {yaw:on(yaw),tilt:on(tilt)};
}
function cutaway(s){
 if(s.solo||!s.selected||s.exploded||s.transition||s.blocked||s.patch||s.batchMotion||browsingMat(s))return '';
 if(currentOp(s)?.key?.endsWith('/pins'))return 'pins';
 if(s.rack&&s.extended&&s.selected.startsWith('psu-'))return 'supplyAccess';
 if(!s.removed.has('cover-1'))return '';
 const kind=es(s.selected).kind;
 if(kind==='riser'&&!/\/(tab|plug|jack)[12]$/.test(currentOp(s)?.key??''))return 'riser';
 if(kind==='nic'){
  const key=currentOp(s)?.key??'';
  if(key.endsWith('/edge'))return 'edge';
  if(key.endsWith('/seat')||key.endsWith('/lift')&&s.flags[key])return 'cardSeat';
 }
 if(kind==='bridge'){
  const op=currentOp(s),i=Number(s.selected.slice(7));
  if(/\/(seat|cap[12])$/.test(op?.key)||op?.index===procedures.get(s.selected).ops.length-1&&i%3!==0&&!s.removed.has('bridge-'+(i+1)))return 'bridgeSeat';
 }
 if(kind==='fanframe'&&currentOp(s)?.key?.endsWith('/guide'))return 'fanFrameGuide';
 if(kind==='fan'&&currentOp(s)?.key?.endsWith('/seat'))return 'fanSeat';
 if(kind==='gpu'&&/\/(seat|depth)$/.test(currentOp(s)?.key??''))return 'cardSeat';
 if(kind==='gpu'&&/\/(plug|clip)$/.test(currentOp(s)?.key??''))return 'powerPlug';
 if(kind==='sink'&&currentOp(s)?.key?.endsWith('/seat')&&!s.blocked)return 'cpuPlug';
 if(kind==='sink'&&currentOp(s)?.key?.endsWith('/plug')&&!s.blocked)return 'cpuPlug';
 if(kind==='cpu'&&/\/(handle|guide)$/.test(currentOp(s)?.key??''))return 'frame';
 if(kind==='cpu'&&currentOp(s)?.key?.endsWith('/force')&&s.flags[currentOp(s).key]&&!s.blocked)return 'frame';
 if(kind==='gpu'&&currentOp(s)?.key?.endsWith('/fingers'))return 'edge';
 if(kind==='dimm'&&/\/(front|rear|key|slot)$/.test(currentOp(s)?.key??'')&&!s.blocked)return 'memory';
 if(lowerLeads.includes(s.selected)&&/\/(b|clipB)$/.test(currentOp(s)?.key)||
    kind==='daughter'&&/\/(prelift|lift|seat)$/.test(currentOp(s)?.key))return 'underside';
 if(['wire','main','daughter'].includes(kind))return kind;
 return '';
}

// RackLab / training/demos.js
// A lesson can demonstrate a bank without changing the manual procedures.
// Preserve the actual operations for installation-only starts, reduced motion
// and both passes of the animated example.
const demoNames={
 intake:['前进风网罩','片','按住左右弹片，向机头平直拉出两处下插舌。','对准下插舌，按住弹片平推到位，确认两侧扣紧。'],
 bridge:['NVLink 桥','片','握住两端同步拔起，盖回两张卡的保护帽。','先取下两端护帽，对正同一桥位，平稳压到底。'],
 gpuFeed:['H100 卡端供电','路','按住锁舌，握住 16 针插头朝机头拔出。','按原线签对准防呆键，插到底并复查锁舌。'],
 gpu:['H100 加速卡','张','卸下两颗固定螺钉，垂直拔卡，再用原螺钉固定补位挡板。','先卸补位挡板，对准槽键压入，再用原螺钉固定。'],
 power:['GPU 主板端供电','组','按线签解锁两支 8 针插头，依次拔出，再移开 Y 线。','按原路径放回 Y 线，对照两支线签，分别接回 8 针插头。'],
 signal:['PCIe 信号线','根','先拉紧拉带，再握壳退出插头。两端离座后移开排线。','按原线号理顺折返段，依次接回主板和子板端。'],
 drive:['硬盘托架','个','按释放钮，打开把手，沿导轨抽出。盘体和占位件留在架内。','对准原盘位推入，压合把手，检查面板齐平。'],
 u2Disk:['U.2 SSD','块','翻至标签朝上，依次掰开左轨两枚蓝色卡扣。抬起左侧，向左移出右侧定位柱。','先将右侧孔套上定位柱，放平左侧，再依次扣回两枚蓝色卡扣。'],
 sataDisk:['SATA SSD','块','托稳盘体，卸下底部四颗螺钉。翻至标签朝上，垂直提起盘体。','对准底部四个孔位放平盘体，托稳后翻至底面，装回四颗螺钉。'],
 fan:['系统风扇','只','捏住两侧释放片，竖直提离盲插座。','核对风向，对准导向槽压入，确认两侧锁片回弹。'],
 loom:['风扇线座','组','拔出主板插头，松开线座压片螺钉，向下取出线座。','从下方装回线座，锁紧压片螺钉，按线签接回主板端。'],
 bp:['背板供电线','根','按下锁舌，握住插壳，分两端拔出。','核对两端标号和键位，逐端插回并确认锁止。'],
};
function demoKind(a){
 const id=a.part;
 if(id.startsWith('gpu-')&&/\/(clip|plug)$/.test(a.key))return 'gpuFeed';
 if(yLeads.includes(id)&&a.key.startsWith('gpu-'))return 'gpuFeed';
 if(id.startsWith('wire-')&&cardLeads.includes(id))return 'signal';
 if(yLeads.includes(id))return 'power';
 if(fanLoomIds.includes(id))return 'loom';
 if(frontLeads.slice(0,2).includes(id))return 'bp';
 if(id.startsWith('drive-')){
  // Only operations between parking and picking up the tray service the SSD.
  // A filler has no such operations, even in the full backplane lesson.
  const {ops}=procedures.get(id),bench=op=>op.key===id+'/bench';
  return a.index>ops.findIndex(bench)&&a.index<ops.findLastIndex(bench)?pinFamily(id):'drive';
 }
 return /^(bridge|gpu|fan|intake)-/.test(id)?id.split('-')[0]:null;
}
function demoStep(kind,items){
 const first=items[0][0],out=first.remove;
 const [noun,unit,remove,install]=first.bpEndOnly?
  ['背板端供电插头','只','按住锁舌，握壳向机尾拔出并避开支架。39、40 号线的主板端留在原位。','核对 39、40 号线的线签，将插头向机头推到底，确认锁舌扣紧。']:demoNames[kind];
 const connector=kind==='gpuFeed'||kind==='signal'||kind==='power'||kind==='bp';
 const verb=connector?(out?'断开':'接回'):(out?'拆下':'装回');
 const label=verb+(/^[A-Z]/.test(noun)?' ':'')+noun+' × '+items.length;
 const sample=Dn(first.part),repeat='其余 '+(items.length-1)+' '+unit+'同步操作';
 return {...first,move:0,flags:{},label,title:label,button:'示范并完成本组',
  text:'先示范 '+sample+'。'+(out?remove:install)+repeat+'。',
  demo:{kind,sample,repeat,passes:[items[0],items.slice(1).flat()]}};
}
function compactLesson(steps){
 // Unplug the cards before moving them. Likewise withdraw the complete
 // carriers together, then handle each type of SSD on the bench.
 for(const [prefix,firstKind] of [['gpu-','gpuFeed'],['drive-','drive']]){
  const bank=steps.filter(a=>a.part.startsWith(prefix));
  if(new Set(bank.map(a=>a.part)).size<2)continue;
  const first=steps.indexOf(bank[0]);
  if(steps.indexOf(bank.at(-1))-first===bank.length-1){
   const before=[],after=[];
   for(const op of bank)(demoKind(op)===firstKind?before:after).push(op);
   steps.splice(first,bank.length,...(bank[0].remove?[...before,...after]:[...after,...before]));
  }
 }
 const result=[];
 for(let i=0;i<steps.length;){
  const a=steps[i],kind=demoKind(a);
  if(!kind){result.push(a);i++;continue}
  const items=[];
  while(i<steps.length&&demoKind(steps[i])===kind&&steps[i].remove===a.remove){
   const op=steps[i++];
   if(items.at(-1)?.[0].part!==op.part)items.push([]);
   items.at(-1).push(op);
  }
  if(items.length===1)result.push(...items[0]);
  else result.push(demoStep(kind,items));
 }
 return compactOperations(result);
}
function powerDemo(){
 const isolate=[],unplug=[];
 for(let i=1;i<=4;i++){
  const step=flags=>({part:'cover-1',safety:true,remove:true,flags});
  isolate.push(step({['isolated/'+i]:1,['patch/ac'+i+'/far']:1}));
  unplug.push(step({['ac/'+i]:1}));
 }
 return {...act('断开四路交流电源','先核对并断开四路供电端。握住机尾插头本体，沿轴线拔出 AC 1，再同样拔出 AC 2、3、4。','ac/1'),
  button:'示范并断开四路电源',demo:{kind:'ac',sample:'AC 1',repeat:'AC 2、3、4 同步拔出',
   passes:[[...isolate,unplug[0]],unplug.slice(1)]}};
}

// RackLab / training/stages.js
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
 powerDemo(),
 act('检查断电与防静电','逐一确认四个交流入口均为空，风扇已停，等待部件冷却。戴好接地防静电腕带，准备防静电垫。')
].map((a,i)=>({...a,part:'cover-1',remove:true,safety:true,
  returnLabel:['返回关机确认','返回交流电源线','返回断电与防静电检查'][i],
  reminder:['本步先确认操作系统已关机，设备已停机。','本步要断开四路交流电源。请握住电源线插头，暂时保留电源模块。','本步要检查四个交流入口、风扇停转和防静电措施。'][i]
}));

// RackLab / training/storage.js
// MNL-2614 §3.4. The lab starts with the AC cables removed; safety owns their individual joints.
function storageOps(slot){
  const id='drive-'+(slot+1),sata=slot>=4,nvme=slot<4;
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
  define(id,[
    act('核对 '+bay+' 号盘位','面对机头，从左到右为 00–23 号。'+(!loaded?
      '这是一个'+(nvme?' U.2 免工具':' SATA ')+'空托架，内有导风占位件。记录编号，保留占位件和固定件以维持风道。':
      (nvme?'本位为 Solidigm D7-PS1010，左轨有两枚蓝色卡扣。':'本位装有 Solidigm D3-S4620 3.84 TB SATA SSD。')+
      ([20,21].includes(slot)?'本例已接入数据线，记录盘号和槽位。':'本盘仅供装配，未连数据通道。'))+'确认已停机并断电。',key('number')),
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
    act('压合把手并锁定','向内压紧把手直到锁扣咬合。'+(loaded&&sata?'托架最后一段行程让 SATA 插头完全进入背板。':'确认把手贴合面板。'),lever,{[lever]:0,[slide]:0}),
    act('复核 '+bay+' 号托架','确认释放钮回弹、把手没有翘起且与相邻面板平齐。轻拉检查锁定，保持整机断电。',button)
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
    act('推到底并听锁扣回弹','按压模块金属边框，推至盲插接口完全接合，观察释放片回弹并锁住。',e,{[e]:0,[l]:0}),
    act('轻拉确认锁定','握住拉环轻拉，模块不应退出。确认释放片已复位，再将拉环折回风扇护网外侧。',h,{[h]:0}),
    act('复核电源 '+i+' 已就位','确认电源面板与相邻模块平齐。此训练保持所有交流线断开，待整机复核结束后再按现场流程恢复供电。',l)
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
    if(key==='bay'||key==='frame'){
      const pivot=pos('bay').lerp(deck.localToWorld(new I(0,0,20)),.55);
      return key==='frame'?fit(pivot,112,106,178,38,23):fit(pivot,111,110,223,closeAngle?13:49,28);
    }
    if(key==='bench'){
      // The open handle travels another 191 mm before the tray rolls flat.
      const side=Number(id.slice(6))<=12?1:-1;
      if(!joints.has(id+'/ssd')&&joints.get(id+'/bench').t>.5)
        return fit(center,116,66,148,26,51);
      return fit(pos('slide').add(new I(side*21.5,2,78)),154,116,364,36,41);
    }
    if(key.startsWith('retainer'))return fit(center.lerp(p,.62),76,40,98,key.endsWith('-1')?-70:-110,39);
    if(Number(id.slice(6))<=4&&(key==='ssd'||key==='inspect')){
      return fit(center.add(new I(0,23,0)),104,76,128,-125,24);
    }
    if(key.includes('bolt')&&Th()?.demo)return fit(center,100,35,128,4,76);
    if(key.includes('bolt')){
      const sign=mark.g===deck?mark.point.y:mark.g.position.y;
      return fit(center.lerp(p,.71),66,26,78,sign<0?15:-15,68);
    }
    if(key==='connector'){
      const drive=targets.get(id+'/ssd').g;
      const nvme=Number(id.slice(6))<=4;
      const plug=drive.localToWorld(new I(-3,-4.8,-48));
      return nvme?fit(plug,42,18,19,180,-41):fit(plug,66,24,28,184,-26);
    }
    if(key==='inspect')return fit(center.lerp(pos('ssd'),.48),112,89,154,49,26);
    if(key==='face'||key==='ssd'){
      const pivot=center.lerp(pos('ssd'),.50);
      if(key==='face'&&Number(id.slice(6))<=4&&joints.get(id+'/face').t>.5)return fit(pivot,121,84,151,-52,33);
      return fit(pivot,121,84,151,22,key==='face'?63:43);
    }
    if(key==='handle'&&a.move===1)return fit(pos('slide').add(new I(0,5,97)),102,118,265,42,20);
    if(key==='handle')return fit(pos('slide').add(new I(0,3,29)),101,113,83,closeAngle?7:35,15);
  }
  if(id.startsWith('psu-')){
    // See the inner supply from below the two hanging LC pairs.
    const inner=re.rack&&id==='psu-2';
    // Keep the full stroke in frame and the S6 lead clear of the third bay.
    if((key==='handle'&&a.move===1)||key==='bay'||key==='rail')
      return fit(pos('bay').add(new I(0,8,-144)),128,94,267,re.rack&&id==='psu-1'?154:inner?203:212,inner?24:31);
    if(key==='pins')return fit(p.add(new I(-7,14,-100)),73,43,208,-43,54);
    if(key==='release')return fit(p.add(new I(10,10,0)),96,58,38,184,inner?0:9);
    return fit(pos('input').add(new I(15,-2,-8)),114,65,46,183,inner?0:7);
  }
  return null;
}

// RackLab / model/brace.js
// AS-4125GS-TNRT: MNL-2614 figs. 1-5, 3-1 and the StorageReview installed close-up.
// The drawing shows a side attachment. EPEAT §7 specifies two screws at each
// end. Their spacing, the inner nut plates and the pads are illustrative.
Nr.splice(Nr.findIndex(v=>v.kind==='cover')+1,0,{kind:'brace',name:'GPU 固定横梁',count:1,spec:'冲孔折边钢梁 · 每端两颗螺钉',description:'横梁压在 GPU 靠机头的一端。两边的折耳落在机箱侧壁的缺口内，固定螺钉从侧面装入。梁顶的八个翻孔保持敞开。',tip:'按拆解说明第 7 节演示每端两颗螺钉。侧面孔距和底部衬垫为示意，操作前请核对实机。'});
const braceZ=-128,bracePitch=3.35,braceAxis=164.95;
const braceBolt=(dir,end)=>'brace-1/bolt'+dir+(end<0?'-rear':'-front');
// Continue the original lid guides on both sides of the two raised ears.
// The upper edge of the relieved wall is the bearing surface of the ears.
function braceWall(n,finish,d){
 const a=braceZ-19.5,b=braceZ+19.5;
 // Openings left by the six pairs of tabs struck out of the side panel.
 const slots=[333,183,59,-88,-151,-253].flatMap(z=>xe.map(k=>[z-4.08,89+k*11.5-88.7,7.06,7.38]));
 if(d<0)slots.push([348.5,39.5-88.7,5,13]);
 netSheet(n,finish,d*217.6,88.7,0,
   [[-368.5,-87.1],[368.5,-87.1],[368.5,87.1],[b+.46,87.1],[b,86.64],
    [b,83.53],[b-.47,83.06],[a+.47,83.06],[a,83.53],[a,86.64],[a-.46,87.1],[-368.5,87.1]],
   slots,[...fanFrameBores,[238,154.5-88.7,1.85],...cageHoles,...xe.map(k=>[braceZ+k*bracePitch,braceAxis-88.7,1.69]),[209.8,173.1-88.7,1.24],[225,89-88.7,2.16],[41,89-88.7,2.16]],1.8,'x');
 for(const [lo,hi] of [[-368,a],[b,141.35],[154.65,204]]){
  C(n,Re,d*217.34,175.1,(lo+hi)/2,2.12,1.45,hi-lo);
  C(n,qn,d*216.53,173.1,(lo+hi)/2,.5,3.3,hi-lo);
 }
}
function braceFastener(frame,d,k){
 const key=braceBolt(d,k),z=braceZ+k*bracePitch;
 const pivot=joint(frame,key,d*218.5,braceAxis,z,(node,t)=>{
  // A short turn against the threaded insert, then withdraw along the axis.
  node.rotation.x=d*(.32+5*Math.PI*Math.min(1,t/.68));
  node.position.x+=d*(1.55*Math.min(1,t/.68)+11.5*Ze(t,.68,1));
  node.visible=t<.99;
 });
 target(frame,key,d*219.91,braceAxis,z);
 const body=Xe(pivot);body.rotation.z=-d*Math.PI/2;
 const head=new Zs(),slot=new Gs(),w=.37;
 head.absarc(0,0,2.15,0,2*Math.PI,false);
 const cross=[[-w,-1.63],[w,-1.63],[w,-.59],[.59,-w],[1.63,-w],[1.63,w],[.59,w],[w,.59],
             [w,1.63],[-w,1.63],[-w,.59],[-.59,w],[-1.63,w],[-1.63,-w],[-.59,-w],[-w,-.59]];
 cross.forEach(([x,y],i)=>i?slot.lineTo(x,y):slot.moveTo(x,y));slot.closePath();head.holes.push(slot);
 const rim=[[1.28,0],[2.69,0],[2.83,.1],[2.83,.32],[2.71,.4],[2.52,.4],[2.49,1.03],
            [2.39,1.26],[2.15,1.41],[2.15,.69],[1.76,.69],[1.76,.54],[1.28,.54],[1.28,0]];
 sl(body,new $r(rim.map(p=>new it(...p)),24),Ce,0,0,0);
 sl(body,new vs(head,{depth:.72,curveSegments:12,bevelEnabled:false}),Ln,0,.69,0).rotation.x=-Math.PI/2;
 yt(body,Pe,0,.615,0,1.76,.15,'y',20);
 yt(body,Ce,0,-2.75,0,1.28,6.58,'y',20);
}
function gpuBar(frame,parts){
 frame=cutGroup(frame,'braceMounts');
 const g=makePart(parts,'brace-1',0,169,braceZ),tau=Math.PI*2;
 const sheet=new Zs(),side=209.25,lip=8.9,top=1.5,base=.26;
 const outline=[[-210.7,-6.46],[-side,-6.46],[-side,-lip],[side,-lip],[side,-6.46],[210.7,-6.46],
                [210.7,6.46],[side,6.46],[side,lip],[-side,lip],[-side,6.46],[-210.7,6.46]];
 outline.forEach(([x,z],i)=>i?sheet.lineTo(x,-z):sheet.moveTo(x,-z));sheet.closePath();
 const pierce=(x,z,r)=>{
  const cut=new Gs();cut.absarc(x,-z,r,0,tau,false);sheet.holes.push(cut);
 };
 const station=pixel=>(pixel-406)*.53;
 for(let i=0;i<21;i++)for(const d of xe)pierce(station(38+37.89*i),d*4.38,1.73);
 for(const p of [86,103,162,179,654,671,730,746])pierce(station(p),0,1.61);
 // The drawn upper wall and the reverse flare meet the cut on the same 24-gon.
 const section=[[4.49,top],[4.11,1.65],[3.57,2.28],[3.27,2.51],[3.22,3.07],[3.08,3.21],[2.63,3.21],
                [2.43,3.04],[2.43,1.05],[2.61,.61],[3.16,.25],[3.8,.17],[4.49,base]];
 const verts=[],faces=[],sides=24;
 for(const [r,y] of section)for(let j=0;j<sides;j++)verts.push(r*Math.cos(tau*j/sides),y,r*Math.sin(tau*j/sides));
 for(let row=0;row<section.length-1;row++)for(let j=0;j<sides;j++){
  const a=row*sides+j,b=row*sides+(j+1)%sides;
  faces.push(a,a+sides,b,b,a+sides,b+sides);
 }
 const collar=new Ye();collar.setAttribute('position',new he(verts,3));collar.setIndex(faces);collar.computeVertexNormals();
 for(const p of [26,216,291,366,442,518,594,787]){
  const x=station(p);pierce(x,0,4.49);sl(g,collar,Ln,x,0,0);
 }
 sl(g,new vs(sheet,{depth:top-base,bevelEnabled:false,curveSegments:12}),kt(0x929ba6,.59,.34),0,base,0).rotation.x=-Math.PI/2;
 // 70 px outside, 34 px between folds, on the unmarked 812 px factory photo.
 // The returns stop short of the end seats, leaving two open reliefs per end.
 for(const d of xe){
  const fold=[[lip,top],[9.22,1.62],[9.45,1.95],[9.63,3.02],[9.87,3.51],[10.30,3.86],[10.86,4],
              [16.8,4],[17.51,3.85],[18.08,3.44],[18.43,2.88],[18.55,2.21],[18.55,.04],
              [17.31,.04],[17.31,2.21],[17.17,2.58],[16.8,2.76],[10.86,2.76],[10.79,2.69],
              [10.63,1.66],[10.38,1.09],[9.97,.64],[9.45,.36],[lip,base]];
  netSheet(g,an,0,0,0,fold.map(([z,y])=>[d*z,y]),[],[],2*side,'x');
  // A short raised saddle turns down inside the wall. Its centre web clears
  // the two outside ears while the screw holes stay aligned through all layers.
  const bend=[[210.7,top],[211.11,1.79],[211.57,3.02],[212.05,3.65],[212.89,4],
              [214.88,4],[215.64,3.84],[216.22,3.46],[216.59,2.81],[216.7,2.18],
              [216.7,1.8],[215.46,1.8],[215.46,2.18],[215.29,2.58],[214.88,2.76],
              [212.89,2.76],[212.61,2.56],[212.23,1.37],[211.81,.76],[211.26,.4],[210.7,base]];
  netSheet(g,an,0,0,0,bend.map(([x,y])=>[d*x,y]),[],[],12.92);
  netSheet(g,an,d*216.08,0,0,[[-6.46,1.8],[6.46,1.8],[6.46,-6.42],[5.42,-7.46],[-5.42,-7.46],[-6.46,-6.42]],
    [],xe.map(k=>[k*bracePitch,braceAxis-169,1.61]),1.24,'x');
  for(const k of xe){
   const ear=[[side,10.86],[217.57,10.86],[218.26,11.55],[218.26,16.11],[217.57,16.8],[side,16.8]];
   netSheet(g,an,0,3.38,0,ear.map(([x,z])=>[d*x,k*z]),[],[],1.24,'y');
   const hex=Array.from({length:6},(_,j)=>[2.86*Math.cos(tau*j/6),2.86*Math.sin(tau*j/6)]);
   netSheet(g,Ce,d*214.15,braceAxis-169,k*bracePitch,hex,[],[[0,0,1.43]],2.62,'x');
   braceFastener(frame,d,k);
  }
 }
 // Seat on the rib peaks of the gold shroud, clear of the spine and hole rows.
 for(const x of Ia)for(const d of xe){
  C(g,Ce,x-6.7,-.48,d*7.66,22.7,1.48,2.26,.27);
  C(g,Pe,x-6.7,-3.2815,d*7.66,21.6,4.123,2.15,.28);
 }
 target(g,'brace-1/grip',0,2,0);target(frame,'brace-1/rest',-217.6,171.76,braceZ-13.8);
}
const beamScrew=(dir,end,out)=>{
 const key=braceBolt(dir,end),where=(dir<0?'左端':'右端')+(end<0?'靠机尾':'靠机头');
 return act((out?'卸下':'装回')+where+'的螺钉','面向机头辨认左右，在机箱侧面找到横梁'+where+'的固定点。'+(out?'扶稳横梁，逆时针卸下这颗螺钉，按原孔位收好。':'从侧面对准折耳原孔，确认没有夹住线束，顺时针装回这颗螺钉。'),key,{[key]:+out});
};
define('brace-1',[
 beamScrew(-1,1,true),beamScrew(-1,-1,true),beamScrew(1,1,true),beamScrew(1,-1,true),
 act('提起 GPU 固定横梁','确认两端共四颗螺钉都已取下。握住横梁两端，垂直抬起，避开 GPU 供电线。','brace-1/grip',{},1)
],[
 act('放回 GPU 固定横梁','检查板卡和线束已复位。衬垫朝下，将折舌贴着侧壁内面放入，两端折耳落入缺口，侧面四孔对齐。','brace-1/rest',{},-1),
 beamScrew(1,-1,false),beamScrew(1,1,false),beamScrew(-1,-1,false),beamScrew(-1,1,false)
]);

// RackLab / training/slimservice.js
// The two SATA connectors share the original sleeve and have independent spring catches.
{
 const id='wire-41',a=id+'/a',b=id+'/b',ca=id+'/clipA',cb=id+'/clipB',up=id+'/liftA',back=id+'/liftB',hold=id+'/carry';
 define(id,[
  act('41 · 按住背板端锁片','核对原线签。找到背板 20–23 端口组的 Slimline ×4 插头，本例仅用 20、21 号盘位。按下插壳侧面带两道压筋的金属弹片。',cb,{[cb]:1}),
  act('41 · 拔下背板端插头','保持按压，握住黑色插壳，沿插座轴线向机尾水平退出。插片完全离座后再松开锁片。',b,{[back]:1,[cb]:0}),
  act('41 · 按住主板端锁片','沿编织护套找到主板 SATA0–1。两路 SATA 共用这一只直头。按住金属弹片，让两只卡齿脱离挡边。',ca,{[ca]:1}),
  act('41 · 拔下主板端插头','捏住插壳两侧，沿主板插座轴线垂直向上提起。待金手指完全露出再松手，不要拉扯护套。',a,{[up]:1,[ca]:0}),
  act('41 · 取出 SATA 线','两端都已脱开。托住线身，沿左侧理出风扇架旁的线段。将整条线平放在防静电垫上。画面分段展示理线和取出后的姿态。',hold,{},1)
 ],[
  act('41 · 取回 SATA 线','核对白签 CBL-SAST-1272-100。托住两只直头，沿原路布线。保持护套平顺，避开风扇架的折边和叶轮。',hold,{},-1),
  act('41 · 插回主板端','按原线签对准 SATA0–1 的键位。握住插壳垂直压入，勿碰触金手指。',a,{[up]:0}),
  act('41 · 复查主板端锁片','确认弹片回弹、双叉卡齿扣住插座挡边，插壳两侧平齐。',ca),
  act('41 · 插回背板端','按线签对准原端口组，沿插座轴线向机头水平推入。保持出线根部平直。',b,{[back]:0}),
  act('41 · 复查背板端锁片','确认金属锁片已回弹，插壳与座口贴合。复核两端线签和风扇架旁的净空。',cb)
 ]);
}
function slimCamera(action,center,box){
 const k=action.key,clip=k.includes('/clip'),near=k.endsWith('/a')||k.endsWith('/clipA');
 if(k.endsWith('/carry')){
  box.setFromObject(harness[40].slimRoot,true).expandByScalar(12);
  return {yaw:on(-10),tilt:on(64)};
 }
 if(k.endsWith('/branch')){
  center.x-=12.75;center.z+=3.62;
  box.setFromCenterAndSize(center,new I(48,24,29));
  return {yaw:0,tilt:on(66)};
 }
 if(near){
  center.x-=clip?0:4.7;center.y-=re.flags['wire-41/liftA']?5:1;center.z+=2;
  box.setFromCenterAndSize(center,clip?new I(31,24,28):new I(45,38,40));
  return {yaw:on(clip?214:224),tilt:on(clip?41:43)};
 }
 center.y-=clip?0:4.7;center.z+=re.flags['wire-41/liftB']?5:1;center.x-=1.6;
 box.setFromCenterAndSize(center,clip?new I(27,25,31):new I(44,38,44));
 return {yaw:on(108),tilt:on(19)};
}
function slimMovingEnds(g,h,label,sections,rings,arc,sides){
 const id=h.id,L=arc.at(-1);
 h.slimRoot=g;
 function plug(second){
  const key=id+(second?'/b':'/a'),lock=id+(second?'/clipB':'/clipA'),axis=id+(second?'/liftB':'/liftA');
  const origin=second?h.points.at(-1):h.points[0],carrier=Xe(g);carrier.userData.joint=true;
  const head=joint(carrier,axis,...origin,(n,t)=>{
   if(second)n.position.z-=6.4*t;else n.position.y+=5.2*t;
   joints.get(lock).apply();
  });
  head.userData.control=key;
  const frame=slimFrame(head,[0,0,0],second);
  const leaf=joint(frame,lock,0,0,0,(n,t)=>{
   const d=second?origin[2]-head.position.z:head.position.y-origin[1];
   // Keep both teeth below the keeper throughout the crossing, in either direction.
   const q=Math.max(t,Ze(d,0,.11)*(1-Ze(d,1.66,2.74)));
   n.position.y=-.15*q;hinge.rotation.x=.135*q;
  });
  const hinge=Xe(leaf,0,3.06,2.85),pad=Xe(hinge,0,-3.06,-2.85);
  hinge.userData.joint=pad.userData.joint=true;
  slimTail(frame,leaf,pad);
  target(pad,lock,0,4.63,5.15);target(frame,key,5.24,2.97,7.54);
  carrier.rotation.set(0,second?-Math.PI/2:Math.PI/2,0);
  const turn=carrier.quaternion.clone().multiply(frame.quaternion.clone().invert());
  carrier.quaternion.identity();
  const tip=wireTipFrame(carrier,turn),rest=new I((second?1:-1)*(L/2+9.5),0,0);
  return {head,tip,align(t){tip.align(t,head.position,rest)}};
 }
 const A=plug(false),B=plug(true),tag=label.position.clone();
 label.userData.joint=true;label.userData.control=id+'/branch';
 target(label,id+'/branch',12.75,2.873,-3.62);
 const grip=Xe(g,-68,49.6,211);grip.userData.joint=true;
 target(grip,id+'/carry',0,2.7,0);
 // Keep distances in the installed sleeve's own coordinates. The same UVs,
 // three material spans and common end rings are reused on the bench.
 const tagSection=rings.findIndex(p=>p.x>=tag.x),tagX=arc[tagSection]+tag.x-rings[tagSection].x-L/2;
 const channels=sections.map(([mesh,start])=>{
  mesh.userData.joint=true;mesh.userData.control=id+'/carry';
  const geo=mesh.geometry,pos=geo.attributes.position,home=pos.array.slice();
  const flat=home.slice(),weight=[];
  for(let j=0;j<pos.count;j++){
   const r=start+Math.floor(j/(sides+1)),s=arc[r],p=rings[r],v=2*Math.PI*(j%(sides+1))/sides;
   const d=Math.min(s,L-s),blend=1-Ze(d,0,11);
   flat[j*3]=s-L/2;
   flat[j*3+1]=-2.73*(1-.24*blend)*Math.cos(v)-.15*Ze(d,12,40);
   flat[j*3+2]=2.73*(1+.98*blend)*Math.sin(v);
   weight[j]=[1-Ze(s,7,32),1-Ze(L-s,14,52),Ze(p.x,-100,-48)*(1-Ze(p.x,59,134))];
  }
  const point=new I();
  return (laid,lift,pull,gather)=>{
   pos.array.set(laid===1?flat:home);
   if(laid!==1)for(let j=0;j<pos.count;j++){
    const [a,b,c]=weight[j];pos.array[3*j+1]+=a*lift+c*gather;pos.array[3*j+2]-=b*pull;
    if(laid){
     point.fromBufferAttribute(pos,j);
     if(a)A.tip.follow(point,a);else if(b)B.tip.follow(point,b);
     pos.setXYZ(j,fs(point.x,flat[3*j],laid),fs(point.y,flat[3*j+1],laid),fs(point.z,flat[3*j+2],laid));
    }
   }
   mesh.userData.pickRanges=null;pos.needsUpdate=true;
   geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
  };
 });
 let gather=0,detached=false,prior='';
 h.moveSlim=(w,t,preview)=>{
  // Do not sweep the left run through the fixed fan rails. Lift the exposed
  // span, then show the detached pose above the chassis as a separate view.
  gather=preview?0:10*Ze(t,0,1);
  detached=t===1;
  if(!preview&&t===1)w.y+=183;
 };
 h.poseSlim=flat=>{
  const lift=A.head.position.y-h.points[0][1],pull=h.points.at(-1)[2]-B.head.position.z;
  const slack=detached&&!flat?0:gather;
  const state=[flat,lift,pull,slack].join();
  if(prior===state)return;prior=state;
  A.align(flat);B.align(flat);
  label.position.set(fs(tag.x,tagX,flat),fs(tag.y,-.15,flat),fs(tag.z,0,flat));
  grip.position.set(-68*(1-flat),fs(49.6+slack,-.15,flat),211*(1-flat));
  for(const bend of channels)bend(flat,lift,pull,slack);
 };
}

// RackLab / training/panelservice.js
// IDC caps retain the ribbon. The keyed shroud at JP1 has no release lever.
const panelLead=harness.find(h=>h.type==='control');
{
 const id=panelLead.id,a=id+'/a',b=id+'/b',hold=id+'/carry',up=id+'/lift',back=id+'/pull';
 define(id,[
  act('42 · 拔下主板 JF1 插头','记住红边与板上 1 脚的对应方向。捏住黑色插壳两端，沿排针垂直提起。不要拉排线或撬开压盖。',a,{[up]:1}),
  act('42 · 拔下 TB826 的 JP1 插头','扶稳转接板，握住双排插壳，沿导向槽向机尾平直退出。旁边的 JP2 软排线留在原位。',b,{[back]:1}),
  act('42 · 取出前面板排线','确认两端都已离座。托起黑色编织套，沿侧壁理出排线，平放到 42 号位。画面分段展示理线和移出后的状态。',hold,{},1)
 ],[
  act('42 · 放回前面板排线','核对 CBL-0071L 和原走向。理顺两端灰色排线，沿侧壁放回，避免压在风扇架或托架下面。',hold,{},-1),
  act('42 · 接回 TB826 的 JP1 插头','对照红边和 1 脚标记，把插头定位筋对准槽口。向机头平推至贴合，确认压盖平齐。',b,{[back]:0}),
  act('42 · 接回主板 JF1 插头','将红边对准 JF1 的 1 脚，两排孔对正后压到底。插头覆盖 1–16 位，17、18 位无针，19、20 针留在插头外。',a,{[up]:0})
 ]);
}
function panelEnds(g,h){
 const id=h.id,hold=id+'/carry',span=[-372.155,371.28],stops=[-318,329];
 const ends=[0,1].map(side=>{
  const key=id+(side?'/b':'/a'),home=new I(...h.points.at(side?-1:0));
  if(!side)home.y-=3.3;
  const carrier=Xe(g),tail=Xe(g);
  carrier.userData.joint=tail.userData.joint=true;tail.userData.control=hold;
  const head=joint(carrier,id+(side?'/pull':'/lift'),...home.toArray(),(n,t)=>{
   if(side)n.position.z-=7.5*t;else n.position.y+=7.5*t;
  });
  head.userData.control=key;
  const plug=Xe(head);
  if(side)plug.rotation.set(0,Math.PI,Math.PI/2);
  else plug.rotation.set(-Math.PI/2,0,-Math.PI/2);
  panelTail(plug,side?1:-1);
  target(head,key,...(side?[-1.6,0,-6.345]:[-2.77,-.3,-2.76]));
  carrier.rotation.set(-Math.PI/2,0,Math.PI/2);
  const turn=carrier.quaternion.clone().multiply(plug.quaternion.clone().invert());
  carrier.quaternion.identity();
  const tip=wireTipFrame(carrier,turn),rest=new I(span[side],3.2,0),shift=new I();
  return {tail,head,home,tip,shift,place(t,offset){
   const rise=side?0:offset;
   tip.align(t,head.position,rest,rise);
   shift.copy(head.position).sub(home);shift.y+=rise;
   tail.position.copy(shift).multiplyScalar(1-t);
  }};
 });
 const swap=[];
 function piece(parent,geo,material,laid){
  const mesh=sl(parent,geo,material,0,0,0);mesh.userData.joint=true;mesh.userData.control=hold;
  const end=ends.find(v=>v.tail===parent),point=new I(),tmp=new I();
  let flatGeo,moving;
  swap.push(t=>{
   if(t)flatGeo??=laid();
   if(t>0&&t<1){
    mesh.geometry=moving??=geo.clone();
    const pos=moving.attributes.position,src=geo.attributes.position,dst=flatGeo.attributes.position;
    for(let j=0;j<pos.count;j++){
     point.fromBufferAttribute(src,j);
     if(end){
      const d=point.distanceTo(end.home);
      if(d<19){
       point.add(end.shift);end.tip.follow(point,1-Ze(d,11,19));point.sub(end.shift);
      }
     }
     point.lerp(tmp.fromBufferAttribute(dst,j),t);
     pos.setXYZ(j,point.x,point.y,point.z);
    }
    finishWireShape(mesh);
   }else mesh.geometry=t?flatGeo:geo;
   mesh.userData.pickRanges=null;
  });
  return mesh;
 }
 function flatRibbon(side,j,n){
  const x=span[side],d=side?-1:1,z=(7.5-j)*1.27,col=(1.5-j%4)*.98,row=((j>>2)-1.5)*.98;
  return Array.from({length:n},(_,k)=>{
   const t=Math.min(k/(n-2),1),roll=Ze(t,.04,.50),fold=Ze(t,.22,1);
   return [x+d*2.78+(stops[side]-x-d*2.78)*t+(k===n-1?d*.65:0),
    6.75-4.12*Ze(t,.04,.97)+row*roll,z+(col-z)*fold];
  });
 }
 function sleeve(geo,mat,length){
  const mesh=piece(g,geo,mat,()=>new Zr(new Qa(stops.map(x=>new I(x,2.63,0))),72,2.63,16,false));
  const p=geo.attributes.position,base=p.array.slice(),v=new I(),w=new I();
  // The ends of the braid follow their own IDC tails. Leave a short straight
  // section at each collar and blend both strokes over the remaining run.
  const first=h.points[1][2]+4,last=h.points.at(-2)[2]-4;
  const weight=Array.from({length:p.count},(_,i)=>Ze(p.getZ(i),first,last));
  // Aim through the middle ring so the ray hits the braid away from a seam.
  const {radialSegments,tubularSegments}=geo.parameters;
  const mid=(radialSegments+1)*Math.floor(tubularSegments/2);
  const grip=()=>v.fromBufferAttribute(p,mid).lerp(w.fromBufferAttribute(p,mid+radialSegments/2),.5);
  target(mesh,hold,...grip().toArray());
  let detached=false,parked=0,prevA=0,prevB=0,prevGather=0,gather=0;
  h.posePanel=(w,t)=>{
   // The fixed shelf closes the direct vertical path. Take up slack at the
   // exposed end, then cut to the detached view after the channel is clear.
   gather=3*t;detached=t===1;
   if(t===1)w.y+=183;
  };
  h.parkPanel=flat=>{
   const a=ends[0].head.position.y-ends[0].home.y,b=ends[1].head.position.z-ends[1].home.z;
   const slack=detached&&!flat?0:gather;
   if(parked===flat&&a===prevA&&b===prevB&&prevGather===slack)return;
   for(const end of ends)end.place(flat,slack);
   if(flat!==1){
    for(let i=0;i<p.count;i++){
     p.setY(i,base[i*3+1]+(a+slack)*(1-weight[i]));
     p.setZ(i,base[i*3+2]+b*weight[i]);
    }
    p.needsUpdate=true;mesh.userData.pickRanges=null;
    if(!flat){geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere()}
    targets.get(hold).point.copy(grip());
   }else targets.get(hold).point.set(0,5.26,0);
   if(parked!==flat||flat&&flat<1){
    for(const apply of swap)apply(flat);
    mat.map.repeat.x=fs(length,stops[1]-stops[0],flat)/4;
   }
   parked=flat;prevA=a;prevB=b;prevGather=slack;
  };
 }
 return {ends,piece,flatRibbon,sleeve};
}

// RackLab / training/sp5.js
// MNL-2614 rev. 1.0c, pp. 29–36. The +Z (fan) edge faces the drives.
// Dimensions and contact fields are illustrative. This is the single-screw SP5 frame.
function buildSP5(main,parts,fanTemplate){
 const carrier=kt(0xe67420,.11,.46),blue=kt(0x2383d1,.13,.42);
 const bolts=[[-41.1,0],[41.1,0],[-25,-52],[25,53],[25,-52],[-25,53]];
 // Same visual grid on both halves of the joint. The +Z edge carries the grip.
 // Row staggering, perimeter gaps and centre relief follow Genoa photographs.
 // Approximate dimensions for the trainer, not an electrical pinout.
 const contactY=3.24;
 function landPattern(visit){
  for(const dx of xe)for(const dz of xe){
   for(let r=0;r<44;r++)for(let j=0;j<36;j++){
    if(r<6&&j<9-r%2)continue;
    if(r===42&&j===35||r===43&&(j>33||j%6===0))continue;
    visit(dx*.86*(1+j+.5*(r%2)),dz*.81*(1+r),dx,dz);
   }
  }
 }
 function centreParts(visit){
  for(let r=-2;r<=2;r++)for(let j=-3;j<=3;j++)
   visit(j*1.9,r*1.64,j*r===6);
 }
 function markCorner(c){
  c.fillStyle='#edd287';c.beginPath();c.moveTo(32.31,36.83);
  c.lineTo(30.41,36.83);c.lineTo(32.31,34.93);c.fill();
 }
 const cpuLands=Ks(65,74,16,c=>{
  c.fillStyle='#102d38';c.fillRect(0,0,65,74);
  c.translate(32.5,37);c.scale(1,-1); // +X rotation of the underside plane
  landPattern((x,z)=>{
   c.fillStyle='#b99755';c.fillRect(x-.288,z-.358,.576,.716);
   c.fillStyle='#f3d89d';c.fillRect(x-.262,z-.324,.524,.648);
   c.fillStyle='#fff1c4';c.fillRect(x-.262,z+.247,.524,.078);
  });
  centreParts((x,z,ring)=>{
   if(!ring){c.fillStyle='#061d27';c.fillRect(x-.72,z-.38,1.44,.76);return}
   c.lineWidth=x>0?.16:.20;c.strokeStyle='#d2bd88';c.beginPath();
   c.arc(x,z,x>0?.29:.42,0,Math.PI*2);c.stroke();
  });
  markCorner(c);
 });
 cpuLands.metalness=.42;cpuLands.roughness=.34;
 // A single indexed strip collection, shared by both sockets. Every formed
 // contact bends up from its pocket to the matching land, then turns down.
 const beams=new Ye(),beamHits=[],beamMetal=new Ri({vertexColors:true,metalness:.66,roughness:.32});
 {
  const pos=[],colors=[],indices=[];
  landPattern((x,z,dx,dz)=>{
   const i=pos.length/3;
   function edge(t,y,w,v){
    const X=x-t*.24*dx,Z=z+t*dz,b=.24*w*dx*dz;
    pos.push(X-w,y,Z-b,X+w,y,Z+b);
    for(let k=0;k<2;k++)colors.push(v,v*.88,v*.66);
   }
   edge(.45,2.92,.168,.41);edge(0,contactY,.109,.99);edge(-.116,3.16,.074,.71);
   for(let n=i;n<i+4;n+=2){
    if(dz>0)indices.push(n,n+1,n+3,n,n+3,n+2);
    else indices.push(n,n+3,n+1,n,n+2,n+3);
   }
  });
  beams.setAttribute('position',new Fe(new Float32Array(pos),3));
  beams.setAttribute('color',new Fe(new Float32Array(colors),3));
  beams.setIndex(indices);beams.computeVertexNormals();
  // Skip distant strips in the viewer’s existing ray/box test.
  const all=beams.attributes.position.array;
  for(let k=0;k<all.length;k+=18*48){
   const strip=all.subarray(k,k+18*48);
   beamHits.push({box:new ln().setFromArray(strip),start:k/18*12,count:strip.length/18*12});
  }
 }
 const lands=Ks(74,82,12,c=>{
  c.fillStyle='#373940';c.fillRect(0,0,74,82);c.translate(37,41);
  c.strokeStyle='#191a21';c.lineWidth=.22;c.strokeRect(-32.84,-37.43,65.68,74.86);
  c.strokeStyle='#616169';c.lineWidth=.15;c.strokeRect(-32.59,-37.19,65.18,74.38);
  landPattern((x,z,dx,dz)=>{
   c.fillStyle='#191a1d';c.fillRect(x-.09*dx-.25,z+.33*dz-.263,.5,.526);
   c.fillStyle='#665543';c.fillRect(x-.09*dx-.17,z+.35*dz-.14,.34,.28);
  });
  markCorner(c);
 });
 lands.metalness=.12;lands.roughness=.58;lands.polygonOffset=false;
 const opening=(x,z,w,h)=>[[x-w/2,z-h/2],[x+w/2,z-h/2],[x+w/2,z+h/2],[x-w/2,z+h/2]];
 const relief=[opening(0,0,13.72,8.08)];
 for(const d of xe){
  for(let k=0;k<5;k++)relief.push(opening(d*(9.04+5.33*k),0,2.64,1.62));
  for(let k=0;k<11;k++)relief.push(opening(0,d*(5.64+2.91*k),.60,k%2?.78:1.14));
 }
 const bedCorner=[[21.1,39.21],[21.1,40.7],[25.7,40.7],[25.7,39.21],
  [35.41,39.21],[36.69,37.93],[36.69,2.94],[35.52,2.94]];
 const bedRight=[...bedCorner,...bedCorner.slice().reverse().map(([x,z])=>[x,-z])];
 const bedOutline=[...bedRight,...bedRight.slice().reverse().map(([x,z])=>[-x,z])];
 const bores=[];
 for(const a of xe)for(const b of xe)bores.push([a*23.4,b*39,.8]);
 const bed=stamp(bedOutline,.76,.055,relief,bores);
 const bedPos=bed.attributes.position,bedUV=bed.attributes.uv;
 for(let n=0;n<bedPos.count;n++)bedUV.setXY(n,.5+bedPos.getX(n)/74,.5+bedPos.getY(n)/82);
 const collar=stamp(opening(0,0,15.24,9.58),.21,.05,[relief[0]]);
 function passive(g,x,y,z,vertical=false,chip=false){
  const a=chip?1.23:1.05,b=chip?.56:.59,t=chip?-.16:.16;
  C(g,Ln,x,y+t,z,vertical?b:a,.25,vertical?a:b);
  C(g,chip?0x66564b:0xab9a82,x,y+t,z,vertical?b+.03:a*.57,.32,vertical?a*.57:b+.03);
 }
 function pinBed(g){
  // The shoulders sit on the base plate, with a real opening to the PCB.
  C(g,0x102631,0,2.118,0,66,.045,75);
  flat(g,bed,lands,0,2.145,0);
  flat(g,collar,Pe,0,2.94,0);
  sl(g,beams,beamMetal,0,0,0).userData.pickRanges=beamHits;
  for(const [x,z] of bores)yt(g,Ae,x,2.12,z,.93,.05,'y',14);
  for(const d of xe){
   for(let k=0;k<8;k++)passive(g,d*5.68,2.14,(k-3.5)*.85);
   for(let k=0;k<10;k++)passive(g,(k-4.5)*.885,2.14,d*2.76,true);
   for(let k=0;k<4;k++){
    C(g,Pe,d*(11.7+5.33*k),2.995,0,2.5,.12,1.24);
    C(g,In,d*(11.7+5.33*k),3.056,0,2.46,.07,.19);
   }
   for(const k of xe){
    // Lower the rim under the three carrier tabs along each side.
    C(g,In,d*33.19,3.036,k*16.8,.52,.22,30.84);
    C(g,Pe,d*34.6,3.036,k*19.1,1.87,.22,24.47);
    C(g,In,d*35.1,3.105,k*19.1,.51,.14,21.3);
    C(g,Pe,d*33.46,3.03,k*36.05,1.24,.21,2.48);
    C(g,In,d*16.5,3.036,k*37.84,31.82,.22,.48);
    C(g,Pe,d*9.51,3.041,k*38.36,15.27,.22,.76);
   }
  }
  for(let x=-3.3;x<=3.31;x+=2.2)for(const z of [-.95,0,.95])passive(g,x,2.14,z);
 }
 // The top face is brushed nickel. Labelling intentionally omits traceability codes.
 const lid=Ks(58,68,12,c=>{
  const satin=c.createLinearGradient(0,0,58,68);
  ['#d1d0c8','#e1e1db','#c9caca','#d9dad7','#c6c8c7'].forEach((v,i)=>satin.addColorStop(i*.25,v));
  c.fillStyle=satin;c.fillRect(0,0,58,68);
  for(let j=0;j<696;j++){
   c.fillStyle='rgba(80,76,72,'+(.013+.011*Math.sin(42.5*j))+')';
   c.fillRect(j/12,0,.078,68);
  }
  c.translate(29,34);c.rotate(-Math.PI/2);c.translate(-34,-29);
  c.fillStyle='#41454a';c.font='900 5.35px Arial,sans-serif';c.fillText('AMD',15.8,15.45);
  function mark(points){
   c.beginPath();for(const [i,[u,v]] of points.entries())c[i?'lineTo':'moveTo'](u,v);c.closePath();c.fill();
  }
  mark([[28.6,11.5],[32.8,11.5],[32.8,15.7],[31.6,14.5],[31.6,12.7],[29.8,12.7]]);
  mark([[28.6,15.7],[28.6,14.1],[29.8,12.9],[29.8,14.5],[31.4,14.5],[30.2,15.7]]);
  c.fillRect(16,17.5,8.1,1.58);
  mark([[16,20.62],[24.1,20.62],[24.1,22.2],[17.72,22.2],[17.72,23.76],[24.1,23.76],[24.1,25.4],[16,25.4]]);
  mark([[26.1,17.5],[32.98,17.5],[34,18.5],[34,21.26],[33,22.25],[27.8,22.25],[27.8,25.4],[26.1,25.4],[26.1,20.6],[32.3,20.6],[32.3,19.08],[26.1,19.08]]);
  mark([[35,17.5],[37.27,17.5],[39.42,20.34],[41.63,17.5],[43.8,17.5],[40.31,22.05],[40.31,25.4],[38.56,25.4],[38.56,22.05]]);
  mark([[53,17.5],[53,19.08],[46.6,19.08],[46.6,23.76],[53,23.76],[53,25.4],[45.96,25.4],[44.93,24.36],[44.93,18.53],[45.96,17.5]]);
  c.font='2.4px monospace';c.fillText('9 0 0 4',16,31);
  c.font='1.55px monospace';c.fillText('AMD EPYC™',16,38.9);c.fillText('SOCKET SP5',30.8,38.9);
 });
 lid.metalness=.45;lid.roughness=.39;
 function packagePlate(outline,depth,r=.12,hole){
  const shape=new Zs();
  for(const [i,[u,v]] of outline.entries())shape[i?'lineTo':'moveTo'](u,-v);
  shape.closePath();
  if(hole){
   const slot=new Gs();slot.absellipse(0,-41.39,2.67,1.91,0,Math.PI*2,true);shape.holes.push(slot);
  }
  return new vs(shape,{depth,bevelEnabled:true,bevelSegments:2,bevelThickness:r,bevelSize:r,curveSegments:12});
 }
 // The keyed shoulders remain below the lid's contact plane.
 const ihs=packagePlate([[-27.96,-34.05],[-27.2,-34.42],[-13.6,-34.42],[-13.05,-35.12],[13.05,-35.12],[13.6,-34.42],[27.2,-34.42],[27.96,-34.05],[28.86,-33.12],[28.86,33.12],[27.96,34.05],[27.2,34.42],[13.6,34.42],[13.05,35.12],[-13.05,35.12],[-13.6,34.42],[-27.2,34.42],[-27.96,34.05],[-28.86,33.12],[-28.86,-33.12]],2.26,.22);
 // Project the same grain over the contact face and across its bevels.
 const coords=ihs.attributes.position,uv=ihs.attributes.uv;
 for(let n=0;n<coords.count;n++)uv.setXY(n,.5+coords.getX(n)/58,.5+coords.getY(n)/68);
 const grip=packagePlate([[-20,37.64],[20,37.64],[20,38.8],[14.3,40.05],[14.3,42.95],[17.4,42.95],[17.4,44.25],[-17.4,44.25],[-17.4,42.95],[-14.3,42.95],[-14.3,40.05],[-20,38.8]],1.68,.13,true);
 const rim=packagePlate([[33.2,-38.9],[34.12,-38.9],[34.12,-32.9],[35.63,-32.9],[35.63,-2.95],[34.52,-2.95],[33.81,-2.25],[33.47,-1.24],[33.47,1.24],[33.81,2.25],[34.52,2.95],[35.63,2.95],[35.63,39.39],[35.13,39.89],[32.75,39.89],[32.75,37.23],[33.2,36.38]],1.86);
 const order=Ks(34,29,12,c=>{
  c.fillStyle='#e5e6df';c.fillRect(0,0,34,29);
  c.strokeStyle='#30383c';c.lineWidth=.27;c.strokeRect(.4,.4,33.2,28.2);
  c.textAlign='center';c.fillStyle='#1f2529';c.font='bold 2.65px sans-serif';
  c.fillText('TORX  T20',17,4.3);c.font='bold 1.93px sans-serif';
  c.fillText('12.5–15 kgf·cm',17,7.3);c.fillText('10.8–13 in·lbf',17,9.8);
  c.fillText('IN   1 2 3 4 5 6',17,15.1);c.fillText('OUT   6 5 4 3 2 1',17,18.3);
  c.font='bold 3.7px sans-serif';
  for(const [i,[x,z]] of bolts.entries())c.fillText(String(i+1),17+Math.sign(x)*13.4,16.1+Math.sign(z)*10.9);
  c.fillStyle='#3d535b';c.fillText('↑',17,23.7);c.font='bold 1.9px sans-serif';c.fillText('AIR FLOW',17,26.4);
 });
 // A recessed, six-lobed drive remains readable when viewed along the tool axis.
 const head=new Zs(),drive=new Gs();
 head.absarc(0,0,3.02,0,2*Math.PI,false);
 for(let j=0;j<36;j++){
  const a=j*Math.PI/18,r=1.61+.32*Math.cos(6*a);
  drive[j?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);
 }
 drive.closePath();head.holes.push(drive);
 const torx=new vs(head,{depth:.82,bevelEnabled:false,curveSegments:10});
 function spindle(g,length){
  yt(g,Ce,0,-length/2,0,1.63,length,'y',12);
  yt(g,Ce,0,-.21,0,3.46,.5,'y',20);
  yt(g,In,0,.05,0,2.41,.12,'y',14);
  sl(g,torx,Ln,0,.08,0).rotation.x=-Math.PI/2;
  C(g,Ce,2.46,.918,0,.83,.055,.38);
  Fo(g);
 }
 // Stamped SP5 retention frame. The four inward lands bear on the low
 // shoulders of the package. The IHS and the middle heatsink studs stay clear.
 function outlinePath(path,points){
  for(const [i,[x,z]] of points.entries())path[i?'lineTo':'moveTo'](x,-z);
  path.closePath();return path;
 }
 function stamp(outline,depth,r,windows=[],bores=[]){
  const s=outlinePath(new Zs(),outline);
  for(const w of windows)s.holes.push(outlinePath(new Gs(),w));
  for(const [x,z,radius] of bores){
   const h=new Gs();h.absarc(x,-z,radius,0,Math.PI*2,true);s.holes.push(h);
  }
  return new vs(s,{depth,bevelEnabled:!!r,bevelSegments:1,bevelSize:r,bevelThickness:r,curveSegments:10});
 }
 function flat(parent,geo,mat,x,y,z,side=1){
  const mesh=sl(parent,geo,mat,x,y,z);mesh.rotation.x=-Math.PI/2;mesh.scale.x=side;return mesh;
 }
 function sleeve(outer,inner,length){
  const s=new Zs(),bore=new Gs();s.absarc(0,0,outer,0,Math.PI*2,false);
  bore.absarc(0,0,inner,0,Math.PI*2,true);s.holes.push(bore);
  return new vs(s,{depth:length,bevelEnabled:false,curveSegments:10});
 }
 const symmetric=half=>[...half,...half.slice().reverse().map(([x,z])=>[-x,z])];
 const frameShape=stamp(symmetric([[3.72,-44.86],[3.72,-48.23],[7.51,-48.23],[7.51,-45.93],[8.89,-44.55],
  [40.8,-44.55],[41.92,-43.43],[41.92,-4.63],[41.34,-4.05],[40.18,-4.05],[38.35,-3.56],[36.89,-2.1],[36.45,-.68],[36.45,.68],[36.89,2.1],[38.35,3.56],[40.18,4.05],[41.34,4.05],[41.92,4.63],
  [41.92,41.58],[40.84,42.66],[22.18,42.66],[20.38,43.53],[13.8,52.58],[11.62,53.72]]),1.32,.13,
  [symmetric([[14.8,-35.84],[16.3,-36.78],[29.7,-36.78],[30.65,-35.83],[30.65,-29.6],[29.56,-28.54],[29.56,-12.06],[30.65,-11],[30.65,11],[29.56,12.06],[29.56,28.54],[30.65,29.6],[30.65,35.83],[29.7,36.78],[16.3,36.78],[14.8,35.84]])],
  [[0,49,2.18]]);
 const frameFoot=stamp([[29.44,-7.65],[30.29,-7.65],[30.57,-7.24],[30.57,7.24],[30.29,7.65],[29.44,7.65]],.31,.055);
 // Stamped ribs follow the window corners, with a shorter rib at each stud.
 const cornerRib=stamp([[31.19,16.25],[31.84,15.6],[32.85,15.6],[33.57,16.32],[33.57,37.61],
  [32.36,38.82],[22.18,38.82],[21.46,38.1],[21.46,37.49],[29.94,37.49],[31.19,36.24]],.14,.09,
  [[[31.78,16.85],[32.14,16.49],[32.48,16.49],[32.9,16.91],[32.9,37.21],
  [31.94,38.17],[30.6,38.17],[31.78,37.03]]]);
 const centerRib=stamp([[31.34,-8.16],[32.84,-8.16],[33.53,-7.47],[33.53,7.47],[32.84,8.16],[31.34,8.16]],.14,.09,
  [[[31.95,-7.54],[32.55,-7.54],[32.91,-7.18],[32.91,7.18],[32.55,7.54],[31.95,7.54]]]);
 const boss=sleeve(4.2,2.02,2.76),washer=sleeve(4.05,2.01,.19),retainer=sleeve(3.22,1.93,.54);
 const hinge=sleeve(2.1,1.3,3.84),guideHinge=sleeve(1.22,.82,5.9);
 const spring=new Zr(new Qa(Array.from({length:105},(_,n)=>{
  const a=n*Math.PI/8;return new I(-3.09+6.18*n/104,1.8*Math.cos(a),1.8*Math.sin(a));
 })),104,.39,6,false);
 const ear=stamp([[35.94,85.38],[37.54,85.38],[41.85,89.02],[43.18,90.74],[43.18,95.89],[38.72,95.89],[38.72,92.11],[35.94,90.33]],.95,.095);
 const pull=stamp([[38.47,95.57],[39.08,94.96],[42.92,94.96],[43.53,95.57],[43.53,100.02],[42.97,100.58],[39.03,100.58],[38.47,100.02]],1.71,.24);
 // MNL-2614 pp. 30–33 show the lift tabs and the separate projections
 // under the rails. This snap profile and its deflection are illustrative.
 const snap=stamp([[-.18,-.15],[.41,-.15],[.41,2.48],[.13,2.72],
  [-.25,2.58],[-.30,2.56],[-.30,2.49],[.04,2.38],[.04,.23],[-.18,.23]],3.16,.025);
 // A second return spring surrounds the rail spindle. Both axles lie on
 // their joint origins, so neither pin sweeps an arc as its frame opens.
 const railCoil=new Zr(new Qa(Array.from({length:81},(_,n)=>{
  const a=n*Math.PI/8;return new I(-2.24+4.48*n/80,.99*Math.cos(a),.99*Math.sin(a));
 })),80,.19,6,false);
 const thread=new Zr(new Qa(Array.from({length:49},(_,n)=>{
  const a=n*Math.PI/8;return new I(1.64*Math.cos(a),-6.28+n*3.42/48,-1.64*Math.sin(a));
 })),48,.13,6,false);
 // MNL-2614 pp. 29, 34–35 show fixed, male studs with a reduced pilot.
 // The captive T20 barrel has the mating thread. Heights below are measured
 // from the board, with both ends of the 4 mm stroke on the same screw lead.
 const nickel=kt(0xd7cbb6,.61,.32),polished=kt(0xede6d5,.65,.25),
  steel=kt(0xa4a196,.61,.32),insulator=kt(0xe4e2da,.11,.48);
 const turned=points=>{
  const g=new $r(points.map(p=>new it(...p)),20),idx=[];
  // At a cap the latitude collapses to one point. Keep one triangle per face.
  for(let i=0;i<g.index.count;i+=3){
   const face=g.index.array.subarray(i,i+3);
   if(face.filter(v=>points[v%points.length][0]===0).length<2)idx.push(...face);
  }
  g.setIndex(idx);return g;
 };
 const studFoot=turned([[0,2.095],[3.31,2.095],[3.47,2.25],[3.47,2.57],
  [3.27,2.75],[2.34,2.75],[2.22,2.89],[2.22,3.15],[1.38,3.15]]);
 const pilot=turned([[1.38,9.14],[1.13,9.34],[1.13,10.04],[.98,10.19],[0,10.19]]);
 const lift=4,turns=3.25,headY=23.19,lip=6.34;
 // Two starts give a finer visible pitch without altering the prescribed
 // rotation. The crest and root run out to full clearance at the ends.
 function helix(low,high,female){
  const pos=[],idx=[],n=20,pitch=lift/(2*turns),first=Math.floor(4*low/pitch)-8;
  for(let k=first;k<=Math.ceil(4*high/pitch);k++){
   for(let i=0;i<=n;i++){
    const a=i*2*Math.PI/n,h=Math.min(high,Math.max(low,pitch*(k/4+2*i/n)));
    const fade=Math.min(1,(h-low)/.32,(high-h)/.32),crest=(k&2)!==0;
    const r=female?1.82-(crest?0:.30*fade):1.38+(crest?.30*fade:0);
    const v=pos.length/3;
    pos.push(r*Math.sin(a),h-(female?headY:0),r*Math.cos(a));
    if(k===first||!i)continue;
    const b=v-n-2;
    if(pos[3*(b+1)+1]!==pos[3*v+1])idx.push(...(female?[b,v,b+1]:[b,b+1,v]));
    if(pos[3*b+1]!==pos[3*(v-1)+1])idx.push(...(female?[b,v-1,v]:[b,v,v-1]));
   }
  }
  const geo=new Ye();
  geo.setAttribute('position',new Fe(new Float32Array(pos),3));
  geo.setIndex(idx);geo.computeVertexNormals();return geo;
 }
 const male=helix(3.15,9.14,false),female=helix(lip,10.49,true);
 // The lower flange retains the barrel against the underside of the shoe
 // when released. Its upper face rises from 6.88 to 10.88 mm.
 const barrel=turned([[1.82,lip],[2.84,lip],[3.02,6.52],[3.02,6.81],
  [2.95,6.88],[2.22,6.88],[2.22,22.73],[3.66,22.73],[3.77,22.84],
  [3.77,23.10],[3.63,23.22],[0,23.22],[0,10.49],[1.82,10.49]]
  .map(([r,h])=>[r,h-headY]));
 const driveCap=new vs(head,{depth:.71,bevelEnabled:true,bevelSegments:1,
  bevelSize:.105,bevelThickness:.105,curveSegments:12});
 const risingSeat=turned([[2.49,12.875],[3.96,12.875],[4.07,12.985],
  [4.07,13.82],[3.96,13.93],[2.49,13.93],[2.49,12.875]]);
 const sole=stamp(symmetric([[17.64,-41.5],[19.28,-43.14],[19.28,-55.86],
  [20.89,-57.47],[30.24,-57.47],[32.08,-55.63],[32.08,-41.5],
  [34.17,-39.41],[34.17,-7.55],[35.62,-6.1],[43.98,-6.1],[45.24,-4.84],
  [45.24,4.84],[43.98,6.1],[35.62,6.1],[34.17,7.55],[34.17,39.41],
  [32.08,41.5],[32.08,56.22],[30.24,58.06]]),1.755,.12,[],
  bolts.map(([x,z])=>[x,z,2.60]));
 // The wire keeps its diameter as the pitch opens. A slightly closer winding
 // at either end bears against the washer below and the screw head above.
 const rings=100,sides=8,wire=[],rise=[],faces=[];
 for(let j=0;j<=rings;j++){
  const a=j*Math.PI/10,t=j/rings,h=t*(.65+.35*t*(3-2*t));
  for(let k=0;k<sides;k++){
   const b=k*Math.PI/4,r=3.09+.45*Math.cos(b);
   wire.push(r*Math.sin(a),.45*(1+Math.sin(b))+7.9*h,r*Math.cos(a));
   rise.push(h);
   if(j){
    const v=(j-1)*sides+k,w=(j-1)*sides+(k+1)%sides;
    faces.push(v,v+sides,w,w,v+sides,w+sides);
   }
  }
 }
 for(let k=1,end=rings*sides;k<sides-1;k++)faces.push(0,k,k+1,end,end+k+1,end+k);
 function wind(parent,x,z){
  const geo=new Ye(),pos=new Fe(new Float32Array(wire),3);
  geo.setAttribute('position',pos);geo.setIndex(faces);
  const spring=sl(parent,geo,polished,x,13.93-56,z);
  spring.userData.joint=true;
  let last;
  function adjust(t){
   if(t===last)return;
   last=t;
   for(let n=0;n<pos.count;n++)pos.setY(n,wire[n*3+1]+lift*t*rise[n]);
   pos.needsUpdate=true;geo.computeVertexNormals();
   geo.computeBoundingBox();geo.computeBoundingSphere();
  }
  adjust(0);return adjust;
 }
 const driveFloor=new vs(new Zs(drive.getPoints()),{depth:.008,bevelEnabled:false});
 function captive(g){
  sl(g,barrel,nickel,0,0,0);
  sl(g,female,steel,0,0,0);
  flat(g,driveFloor,In,0,.03,0);
  flat(g,driveCap,polished,0,.135,0);
  Fo(g);
 }
 for(const [index,x] of [104,-104].entries()){
  const i=index+1,cpu='cpu-'+i,sink='sink-'+i;
  const socket=Xe(main,x,mainY,-4),chip=makePart(parts,cpu,x,mainY+6.25,-4);
  C(socket,Ce,0,.85,0,90.2,1.7,116.8,1.14);
  C(socket,an,0,1.82,0,89.1,.55,115.6);
  pinBed(socket);
  for(const [u,v] of bolts){
   sl(socket,studFoot,steel,u,0,v);
   sl(socket,male,polished,u,0,v);
   sl(socket,pilot,nickel,u,0,v);
  }
  for(const d of xe){
   for(const z of [-50.75,49.5])ds(socket,33.2*d,3.2,z,2.18,'torx');
   // Two fixed clevises for each rail hinge and a separate force-frame axle.
   C(socket,Ce,d*9.41,4.34,-50,3.14,4.57,5.25,.54);
   yt(socket,an,d*9.41,6.25,-50,2.26,3.14,'x',16);
   yt(socket,Ln,d*11.1,6.25,-50,1.49,.47,'x',16);
   C(socket,an,d*14.13,2.66,-50,6.91,1.14,9.28,.46);
   ds(socket,d*14.35,3.64,-50,1.3,'torx');
   for(const w of [26.35,34.15]){
    C(socket,Ce,d*w,4.19,-46,1.54,4.19,2.68,.38);
    yt(socket,an,d*w,6.25,-46,1.27,1.54,'x',14);
   }
   yt(socket,Ce,d*23.31,6.25,-46,.74,23.6,'x',16);
   C(socket,Ce,d*12.62,4.19,-46,1.54,4.19,2.27,.38);
   yt(socket,an,d*12.62,6.25,-46,1.12,1.54,'x',14);
   sl(socket,railCoil,an,d*17.7,6.25,-46);
   C(socket,Ce,d*19.93,4.15,-46.99,.38,4.18,.39,.12);
   // The raised shoulder is on the socket housing, inboard of the grip.
   C(socket,Pe,d*36.86,2.81,26,.48,.32,4.54,.05);
  }
  yt(socket,Ln,0,6.25,-50,1.16,22,'x',16);
  sl(socket,spring,Ce,0,6.25,-50);
  for(const d of xe)C(socket,Ce,d*3.05,4.7,-51.94,.7,4.97,.72,.2);
  flat(socket,boss,Ce,0,2.11,49);
  yt(socket,Ae,0,2.14,49,2,.1,'y',16);
  const force=joint(main,cpu+'/force',x,mainY+6.25,-54,(g,t)=>g.rotation.x=-1.74*t,[0,1.8,93]);
  flat(force,frameShape,Ln,0,.41,50);
  for(const d of xe){
   for(const v of [-20.3,20.3]){
    flat(force,frameFoot,an,0,.065,50+v,d);
    for(const y of [.185,1.84])flat(force,cornerRib,an,0,y,50,d).scale.y=Math.sign(v);
   }
   for(const y of [.185,1.84])flat(force,centerRib,an,0,y,50,d);
   // The hinge rolls turn with the plate, concentric with the fixed pin.
   sl(force,hinge,Ln,d*5.63-1.92,0,0).rotation.y=Math.PI/2;
   C(force,Ln,d*5.63,.84,2.38,3.8,1.72,2.03,.31);
   C(force,an,d*8.63,1.89,94.3,16.79,.26,.84,.12);
  }
  Nn(force,'SP5   •   CPU '+i,'#354550',0,1.91,9,24,4,'top');
  Nn(force,'T20','#243a44',8.6,1.91,99,6.7,3.15,'top');
  flat(force,washer,Ce,0,1.86,99);
  flat(force,retainer,an,0,-.23,99);
  const lock=joint(force,cpu+'/bolt',0,2.51,99,(g,t)=>{g.rotation.y=6.5*Math.PI*t;g.position.y+=3.7*t},[0,1.1,0]);
  sl(lock,thread,Ln,0,0,0);
  spindle(lock,6.47);Fo(force);
  const catches=[];
  const rail=joint(main,cpu+'/rail',x,mainY+6.25,-50,(g,t)=>{
   g.rotation.x=-Math.PI*.5*t;
   // The two short arms spring clear as the toes climb over the rim.
   const rise=-72*Math.sin(g.rotation.x);
   const flex=.118*Math.max(0,Math.min(1,rise/.17,(.92-rise)/.34));
   for(const arm of catches)arm.rotation.z=arm.scale.x*flex;
  },[41,0,97]);
  C(rail,an,0,-1.33,2.82,74.05,2.04,2.51,.43);
  for(const d of xe){
   sl(rail,guideHinge,Ln,d*30.25-2.95,0,0).rotation.y=Math.PI/2;
   C(rail,Ln,d*30.25,-.62,1.84,5.82,1.6,1.86,.24);
   // Open U-channels guide both edges of the carrier. Their lower lip is
   // below the carrier rim, and the upper lip stops short of the CPU clips.
   C(rail,an,d*36.64,-1.41,46.19,1.26,3.2,89.02,.27);
   C(rail,Ce,d*35.16,-2.83,46.19,3.02,.42,86.5,.11);
   for(const [a,b] of [[3,16],[19,42],[50,73],[76,89.5]]){
    C(rail,Ln,d*35.27,-.006,(a+b)/2,2.78,.4,b-a,.12);
   }
   flat(rail,ear,Ln,0,-1.92,0,d);
   C(rail,Ce,d*40.95,-.81,92.04,3.3,.47,5.89,.19);
   flat(rail,pull,blue,0,-1.79,0,d);
   for(const v of [-1.46,0,1.46])C(rail,0x519bda,d*41,.28,97.75+v,4.05,.39,.59,.17);
   const arm=sl(rail,snap,Pe,d*37.19,-1.26,70.42);
   arm.scale.x=d;arm.userData.joint=true;catches.push(arm);
  }
  target(rail,cpu+'/guide',39,-.69,92.1);Fo(rail);
  // Grip, carrier and CPU move as one shipping assembly in the two rail channels.
  C(chip,0x123844,0,-2.1,0,66.5,1.8,75.4,.32);
  qs(chip,cpuLands,0,contactY-6.25,0,65,74).rotation.x=Math.PI/2;
  centreParts((x,z,ring)=>{if(!ring)passive(chip,x,contactY-6.25,z,false,true)});
  for(const d of xe)for(const z of [-33.5,0,33.5]){
   C(chip,carrier,d*32.86,-3.105,z,1.45,.19,1.75,.04);
   C(chip,carrier,d*33.43,-2.745,z,.32,.87,1.75,.05);
  }
  C(chip,0x343638,0,-1.08,0,60.1,.31,70.1,.13);
  C(chip,Ce,0,-.55,0,57.2,.81,70.6,.34);
  for(const d of xe)for(const k of xe)
   C(chip,Ln,29.24*d,-.58,k*20.95,2.48,1.18,27.2,.29);
  sl(chip,ihs,lid,0,.1,0).rotation.x=-Math.PI/2;
  for(const d of xe){
   const side=sl(chip,rim,carrier,0,-2.41,0);
   side.rotation.x=-Math.PI/2;side.scale.x=d;
   C(chip,carrier,0,-1.39,d*38.45,67.1,2.27,2.26,.3);
   C(chip,carrier,d*32.39,-.59,0,2.8,1.08,10.2,.22);
   C(chip,carrier,d*22.2,-1.43,-40.6,3.6,1.58,2.56,.25);
   for(const k of xe){
    C(chip,carrier,d*32.14,-.57,k*32.2,2.95,1.24,5.35,.26);
    C(chip,carrier,d*34.87,-.41,k*17.38,1.36,.28,25.12,.1);
   }
   const arrow=Nn(chip,'➜','#853913',d*34.3,-.195,27.7,3.27,1.99,'top');
   arrow.rotation.z=-Math.PI/2;
  }
  sl(chip,grip,carrier,0,-2.26,0).rotation.x=-Math.PI/2;
  C(chip,carrier,0,-1.17,43.79,34.95,2.71,1.22,.27);
  Nn(chip,'DO NOT REMOVE','#9e481a',0,-.224,38.41,16.4,1.41,'top');
  Nn(chip,'CARRIER FRAME SP5','#9e481a',0,-.224,-38.41,19.3,1.45,'top');
  target(chip,cpu+'/handle',0,-1.12,43.91);
  const paste=joint(chip,sink+'/tim',0,2.6525,0,(g,t)=>{
   g.visible=t<.995;g.scale.z=1-t;g.position.z=-30.4*t;
  });
  C(paste,kt(0x909799,.13,.72),0,0,0,52,.145,60.8);
  // Scaled fin pack leaves an unobstructed vertical path to each of the six drivers.
  const cooler=makePart(parts,sink,x,mainY+56,-4),pack=Xe(cooler);
  m_(pack,fanTemplate);pack.scale.set(.816,1,.78);
  C(cooler,nickel,0,-45.9175,0,57.6,1.595,67.8,.44);
  flat(cooler,sole,nickel,0,-45,0);
  C(cooler,Ln,0,42.84,11.02,34.5,.76,29.5,.25);qs(cooler,order,0,43.26,11.02,34,29);
  for(const [j,[u,v]] of bolts.entries()){
   const key=sink+'/bolt'+(j+1);
   sl(cooler,risingSeat,insulator,u,-56,v);
   const adjust=wind(cooler,u,v);
   const fastener=joint(cooler,key,u,headY-56,v,(g,t)=>{
    g.position.y+=lift*t;g.rotation.y=2*Math.PI*turns*t;
    adjust(t);
   },[0,1,0]);
   captive(fastener);
  }
  target(cooler,sink+'/body',0,44,0);targets.set(sink+'/seat',{get g(){return re.flags[sink+'/seat']?cooler:main},
    get point(){return re.flags[sink+'/seat']?new I(0,43.32,10.64):new I(x,mainY+9,-4)}});
 }
}
function moveSP5(node,home,travel,explode,index){
 // The carrier pivots about the rail hinge, then exits along the upright guides.
 const angle=joints.get('cpu-'+index+'/rail').g.rotation.x;
 node.rotation.x=angle*(1-explode);
 node.position.y=home.y-46*Math.sin(angle)*(1-explode)+146*Ze(travel,0,1)+106*explode;
 node.position.z=home.z+46*(Math.cos(angle)-1)*(1-explode);
}
function sp5Ops(i){
 const cpu='cpu-'+i,sink='sink-'+i,plug=sink+'/plug',tim=sink+'/tim';
 const lock=cpu+'/bolt',frame=cpu+'/force',rail=cpu+'/rail',handle=cpu+'/handle';
 const torque='12.5–15 kgf·cm（10.8–13 in·lbf）';
 const turn=(n,out)=>{
  const key=sink+'/bolt'+n,location=['左中','右中','左后','右前','右后','左前'][n-1];
  return actionOp((out?'松开':'锁紧')+'散热器螺钉 '+n,
   '机头朝向自己，找到'+location+'方的 '+n+' 号螺钉。'+(out?
    'T20 批头垂直插到底，逆时针完全松开这一颗。螺钉留在弹簧座内。':
    '用 T20 扭力起子顺时针锁至 '+torque+'。每次锁好一颗。'),key,{[key]:+out});
 };
 define(sink,[
  actionOp('拔下 CPU '+i+' 风扇线','确认电源线已全部断开、风扇停转、散热器冷却。记录插座位置，握住插头外壳拔出，勿拉导线。',plug,{[plug]:1}),
  ...[6,5,4,3,2,1].map(n=>turn(n,true)),
  actionOp('提起 CPU '+i+' 散热器','确认六颗螺钉都已松脱。双手托住散热器两侧，水平持稳后垂直提起，避开内存和线束。勿按压风扇中心。',sink+'/body',{},1),
  actionOp('清除旧导热材料','插座保持锁紧。用合适的无绒清洁材料清理 CPU 顶盖和散热器底面，防止残留物落入插座。待表面干燥。',tim,{[tim]:1})
 ],[
  actionOp('检查并更新导热材料','确认压框已锁好、接触面清洁干燥。本例按散热器说明使用新的导热材料。若底面已预涂，则勿重复添加。',tim,{[tim]:0}),
  actionOp('对齐六个固定点','风扇朝机头，气流箭头指向机尾。核对两侧各三个固定点，留出风扇线，勿让线缆压在底座下。',sink+'/seat',presentToSlot(sink)),
  actionOp('放下 CPU '+i+' 散热器','握住两侧，对正六个固定点垂直放平。确认底面贴合，不要靠螺钉拉正。按顶面标记从 1 到 6 依次锁紧。',sink+'/seat',pressToStop(sink),-1),
  ...[1,2,3,4,5,6].map(n=>turn(n,false)),
  actionOp('接回 CPU '+i+' 风扇线','确认六颗螺钉均已锁紧。将插头对准原插座的导向键并插到底，检查线缆避开叶轮和盖板。',plug,{[plug]:0})
 ]);
 define(cpu,[
  actionOp('松开 SP5 压框螺钉','轻扶弹簧压框。用 T20 起子逆时针松开机头侧中央的 1 号螺钉。本例为单螺钉 SP5 压框。',lock,{[lock]:1}),
  actionOp('扶稳并打开压框','控制弹簧回弹，让外侧金属压框缓慢翻起至止挡。内层导轨框暂时保持水平。',frame,{[frame]:1}),
  actionOp('握住两个蓝色提片','两手握住导轨框前端的蓝色提片，缓慢抬起至直立。保持握稳，不要让弹簧带动导轨框突然弹起。',rail,{[rail]:1}),
  actionOp('沿导轨抽出 CPU '+i,'握住橙色载架提手，沿两侧导轨向上抽出整套载架和处理器，放回原包装托盘。切勿触碰插座触点或处理器焊盘。',handle,{},1)
 ],[
  actionOp('核对载架方向','本例随即装回原处理器。握住载架提手，提手朝上，两侧凸缘对准导轨，合框后触点面应朝下。',handle),
  actionOp('沿双轨放入 CPU '+i,'保持载架两侧都在导轨内，平稳向下滑至止挡。勿拆开处理器和载架，遇阻时退出重新对准。',cpu+'/guide',{},-1),
  actionOp('合下导轨框','确认插座触点区无异物。握住两个蓝色提片，缓慢合下导轨框直至两侧卡扣咬合。不能平稳闭合时切勿强压。',rail,{[rail]:0}),
  actionOp('压住弹簧压框','将外侧压框缓慢放回水平，确认中央螺钉与螺孔对正。按住压框，保持到螺钉锁紧。',frame,{[frame]:0}),
  actionOp('锁紧 SP5 压框螺钉','用 T20 扭力起子顺时针锁紧中央 1 号螺钉，扭矩为 '+torque+'。复查压框四周贴合。',lock,{[lock]:0})
 ]);
}

// RackLab / model/battery.js
// AS-4125GS-TNRT WEEE §8, figures on PDF pp.15–16 and 19.
// Fastener order follows the four screwdriver symbols on the AOM.
// The six remaining fasteners retain the bracket throughout this operation.
// MNL-2614, Fig 3-4. One datum for the clearance bore, latch barrel and
// underlying bracket. The same list drives PCB holes and metal seats.
const daughterBore=[.59,-342.99,6.01];
const daughterMounts=[
 [-189.24,-354.81],[-80.74,-354.81,-45],[80.74,-354.81,-45],[194.80,-354.81],
 [-177.04,-205.67,-135],[185.44,-205.67,-45],[-55.10,-176.47],[66.83,-176.47],
 [-198.4,-162],[198.4,-162]
];
const batteryId='battery-1',batteryKey=batteryId+'/',cellTray=[185.5,4.30,754.5];
const daughterKey='daughter-1/',bt1Datum=[37.1,mainY,-225];
function daughterBolt(fixing,n,x,y,z){
 const key=daughterKey+'bolt'+n;
 const bolt=joint(fixing,key,x,y,z,(g,t)=>{
  g.rotation.y=x*.19+6*Math.PI*Math.min(t/.72,1);
  g.position.y+=6*t+13*Ze(t,.52,1);
  g.visible=t<1;
 });
 joints.get(key).duration=.66;
 // Project onto the original bore both with and without the screw.
 target(fixing,key,x,y+.58,z);
 return bolt;
}
// Six support bosses stay with the bracket. The four chassis bosses
// and the tongue below the release pin stay behind on the PSU deck.
function daughterSeat(g,x,z){
 g=Xe(g);g.name='AOM mount';
 const hex=Array.from({length:6},(_,i)=>[3.6*Math.cos(i*Math.PI/3),3.6*Math.sin(i*Math.PI/3)]);
 netSheet(g,Ce,x,46.5,z,hex,[],[[0,0,1.54]],3,'y');
}
function daughterCatch(roof){
 roof=Xe(roof);roof.name='AOM catch';
 const [x,z]=daughterBore;
 // Form the receiver on the fixed shelf. Its bottom edge is the ledge
 // caught by the two feet. The plate directly meets the shelf at z=-350.
 netSheet(roof,Be,x,44.5,z,[[-8.25,-7.01],[8.25,-7.01],[8.25,4.15],[5.55,6.85],[-5.55,6.85],[-8.25,4.15]],[],[[0,0,2.36]],1,'y');
 for(const [r,h,d,m] of [[4.05,45,1.48,Ce],[3.82,46.48,.30,Ln]]){
  const tab=new Zs(),bore=new Gs();
  tab.absarc(0,0,r,0,Math.PI*2,false);bore.absarc(0,0,2.36,0,Math.PI*2,true);tab.holes.push(bore);
  sl(roof,new vs(tab,{depth:d,bevelEnabled:false,curveSegments:16}),m,x,h,z).rotation.x=-Math.PI/2;
 }
}
function daughterLatch(g,y){
 // WEEE §8 shows the long black lever lying diagonally on the board
 // (p.15) and the exposed pale collar with the lever upright (p.16).
 // The concealed cam and split retainer illustrate how the catch releases.
 const foot=Xe(g,daughterBore[0],y,daughterBore[1]),key=daughterKey+'lock';
 foot.rotation.y=.50;foot.name='AOM latch';
 const pivotY=4.97,offset=1.20,camR=1.90,padY=pivotY-offset-camR;
 const grip=kt(0x191b1e,.1,.44),edge=kt(0x303338,.14,.46),steel=kt(0xbec0ba,.65,.35);
 for(const [radius,base,height,finish] of [[5.69,-3.22,3.22,In],[6.31,0,.57,In],[5.54,.57,.62,Ln],[4.59,1.19,.45,In]]){
  const sleeve=new Zs(),throat=new Gs();
  sleeve.absarc(0,0,radius,0,Math.PI*2,false);throat.absarc(0,0,2.28,0,Math.PI*2,true);
  sleeve.holes.push(throat);
  sl(foot,new vs(sleeve,{depth:height,bevelEnabled:false,curveSegments:20}),finish,0,base,0).rotation.x=-Math.PI/2;
 }
 const pin=Xe(foot),arms=[];
 pin.name='AOM pin';pin.userData.joint=true;
 // An eccentric between the two cheeks bears against the follower.
 // When lifted, its taper withdraws and the feet can pass the shelf.
 C(pin,steel,0,padY-.23,0,3.48,.46,2.06,.09);
 yt(pin,steel,0,(padY-.46-3.95)/2,0,1.058,padY-.46+3.95,'y',24);
 sl(pin,new ja(1.058,.16,1.65,24),steel,0,-4.775,0);
 for(const sign of xe){
  const cheek=[[-2.77,-3.76],[-2.77,.12]];
  for(let j=1;j<=16;j++)cheek.push([-2.77*Math.cos(Math.PI*j/16),.12+2.77*Math.sin(Math.PI*j/16)]);
  cheek.push([2.77,-3.76]);
  netSheet(foot,grip,0,pivotY,4.04*sign,cheek,[],[[0,0,1.06]],1.52);
  yt(foot,steel,0,pivotY,3.23*sign,.97,3.86,'z',24);
  yt(foot,Ce,0,pivotY,5.22*sign,1.34,.22,'z',24);
  yt(foot,edge,0,pivotY,5.34*sign,.55,.05,'z',18);
  const arm=Xe(foot,1.52*sign,-2.72,0);
  arm.name='AOM retaining foot';arm.userData.joint=true;
  const path=[[-.36,.33],[.35,.33],[.35,-3.34],[1.38,-3.34],[1.38,-3.71],[.36,-4.69],[-.36,-4.69]];
  netSheet(arm,steel,0,0,0,path.map(([x,h])=>[x*sign,h]),[],[[0,0,.25]],1.42);
  yt(foot,Ce,1.52*sign,-2.72,0,.235,4.32,'z',18);
  arms.push([arm,sign]);
 }
 const handle=joint(foot,key,0,pivotY,0,(v,t)=>{
  const angle=v.rotation.z=Math.PI*.5*t,release=1-Math.cos(angle);
  pin.position.y=offset*release;
  for(const [arm,sign] of arms)arm.rotation.z=-sign*.238*release;
 },[15.85,1.80,0]);
 joints.get(key).duration=.94;
 handle.name='AOM release lever';
 yt(handle,edge,0,-offset,0,camR,2.54,'z',48);
 const drum=new Zs(),bore=new Gs();
 drum.absarc(0,0,3.07,0,Math.PI*2,false);bore.absarc(0,0,1.05,0,Math.PI*2,true);drum.holes.push(bore);
 const barrel=new vs(drum,{depth:2.02,bevelEnabled:false,curveSegments:18});
 for(const sign of xe)sl(handle,barrel,grip,0,0,2.23*sign-1.01);
 // The neck flares into the paddle. A lip underneath gives a fingertip
 // purchase at the free end, away from the captive axle and the PCB.
 C(handle,grip,6.8,0,0,10.03,3.10,6.27,.49);
 C(handle,grip,13.73,0,0,11.81,3.35,8.08,.52);
 C(handle,edge,13.65,1.66,0,10.64,.23,6.79,.10);
 C(handle,grip,18.54,-1.70,0,1.96,1.18,7.73,.40);
 for(let n=0;n<4;n++)C(handle,grip,16.48+n*.60,1.84,0,.34,.25,5.95,.095);
 Nn(handle,'PULL','#a1a2a0',12.17,1.788,0,6.43,2.65,'top');
 joint(g,daughterKey+'prelift',0,0,0,()=>{});
 joints.get(daughterKey+'prelift').duration=1.12;
 joints.get(daughterKey+'prelift').apply();
 // The central front edge remains visible between the two banks
 // of GPU power leads. On return, aim at the lifted board itself.
 target(g,daughterKey+'prelift',40,y,-164);
 target(g,daughterKey+'seat',157,y,-164);
 target(g,daughterKey+'lift',157,y,-164);
}
// H13DSG-O-CPU photo (MNL-2560 fig.1-1) places the metal release on
// the -X side. Local Y=0 is the top of the PCB. All dimensions in mm.
function fitBT1(main,coin){
 const socket=Xe(main,...bt1Datum);
 socket.userData.joint=true;
 socket.name='BT1';
 const resin=kt(0x212224,.13,.55),rim=kt(0x33363a,.10,.5),nickel=kt(0xc8c6ba,.57,.33);
 const key=op=>batteryKey+op;
 yt(socket,resin,0,.43,0,11.65,.86,'y',72);
 yt(socket,rim,0,.93,0,9.94,.14,'y',64);
 // Keep both ends open for the contact spring and the fixed overhang.
 function arc(a,b){
  const shape=new Zs();
  shape.absarc(0,0,11.68,a,b,false);shape.absarc(0,0,10.24,b,a,true);shape.closePath();
  const m=new vs(shape,{depth:3.12,curveSegments:36,bevelEnabled:true,bevelSize:.075,bevelThickness:.075,bevelSegments:2});
  sl(socket,m,resin,0,.93,0).rotation.x=-Math.PI/2;
 }
 for(const d of [0,Math.PI])arc(d+.34,d+Math.PI-.34);
 const leaves=joint(socket,key('spring'),5.8,1.11,0,(g,t)=>g.rotation.z=-.267*t);
 for(const x of [-4.1,4.1])for(const z of [-5.56,5.56])yt(socket,resin,x,1.045,z,1.28,.09,'y',22);
 // The fixed lip on +X catches one rim before the opposite edge is pressed.
 netSheet(socket,resin,0,0,0,[[10.25,.81],[11.84,.81],[11.84,5.29],[11.42,5.71],[9.42,5.71],[8.98,5.32],[8.98,5.21],[10.25,4.82]],[],[],6.63);
 for(const d of xe){
  C(socket,resin,-11.04,2.36,d*3.59,2.35,3.47,1.03,.12);
  C(socket,Ce,-11.69,.17,d*2.46,3.57,.30,.89,.07);
  // Bowed contact fingers beneath the negative terminal.
  netSheet(leaves,nickel,-5.8,-1.11,d*1.41,[[5.8,1.01],[3,1.01],[-2.3,1.3],[-3.43,1.27],[-4.24,1.04],[-4.35,1.17],[-3.52,1.46],[-2.31,1.5],[3,1.21],[5.8,1.21]],[],[],1.42);
 }
 C(socket,nickel,6.03,1.11,0,1.14,.20,5.88,.05);
 C(socket,Ce,-11.21,.88,0,3.63,.26,5.86,.1);
 for(const d of xe)C(socket,Pe,d*7.27,1.21,0,1.72,.44,4.7,.11);
 const clip=joint(socket,key('clip'),-11.62,1.01,0,(g,t)=>{
  g.rotation.z=.49*t;
  // Keep the outside heel on the stationary solder foot while flexing.
  g.position.x+=.26*(Math.cos(g.rotation.z)-1);
  g.position.y+=.26*Math.sin(g.rotation.z);
 },[.13,4.46,0]);
 for(const side of xe)netSheet(clip,nickel,0,0,side*1.74,[[-.26,0],[.08,0],[.73,2.64],[1.03,3.25],[2.47,3.91],[2.5,4.14],[1.42,4.62],[-.15,4.62],[-.15,4.29],[1.34,4.29],[1.77,4.08],[.76,3.58],[.39,2.77]],[],[],1.22);
 C(clip,nickel,.09,1.07,0,.33,2.05,2.29,.04).rotation.z=-.24;
 C(clip,nickel,1.75,3.71,0,1.52,.25,2.29,.04).rotation.z=.43;
 C(clip,nickel,.13,4.46,0,.56,.32,2.29,.045);
 for(const d of xe)C(clip,Ce,.43,4.65,d*1.98,.92,.1,.26,.04);
 Nn(socket,'BT1','#edf7e5',9.61,.09,9.87,6.74,2.99,'top','#096142');
 Nn(socket,'+','#edf7e5',13.04,.09,6.5,2.84,2.84,'top','#096142');
 const shell=kt(0xcdd1ce,.67,.30);
 // Rolled rim, insulating gasket, negative button and printed positive cap.
 const profile=[[0,-1.60],[8.04,-1.60],[8.24,-1.48],[8.5,-1.22],[8.53,-1.10],[9.52,-1.10],[9.78,-.94],[9.96,-.63],[10,-.32],[10,1.11],[9.92,1.34],[9.76,1.50],[9.38,1.6],[0,1.6]];
 const metal=new $r(profile.map(p=>new it(...p)),72);
 // Discard the zero-area triangles at the two lathe poles.
 const stride=(profile.length-1)*6;
 metal.setIndex(Array.from(metal.index.array).filter((_,j)=>j%stride>=3&&j%stride<stride-3));
 const artwork=Ks(20,20,24,c=>{
  const gloss=c.createLinearGradient(0,2,20,16);
  for(const [p,v] of [[0,'#9ba2a8'],[.32,'#d4d6d1'],[.54,'#b4bcbe'],[.84,'#d6d8d2'],[1,'#abb2b5']])gloss.addColorStop(p,v);
  c.fillStyle=gloss;c.fillRect(0,0,20,20);
  c.textAlign='center';c.fillStyle='#41494b';c.strokeStyle='#868f93';c.lineWidth=.11;
  c.beginPath();c.arc(10,10,8.92,0,Math.PI*2);c.stroke();
  c.font='600 1.24px Arial,sans-serif';c.fillText('LITHIUM CELL',10,5.04,11.6);
  c.font='600 2.35px Arial,sans-serif';c.fillText('CR2032',10,8.02,12.6);
  c.font='bold 1.95px Arial,sans-serif';c.fillText('3V',10,10.69);
  c.fillRect(7.75,13.64,4.5,.48);c.fillRect(9.76,11.63,.48,4.5);
 });
 artwork.metalness=.57;artwork.roughness=.32;
 const negative=Ks(20,20,24,c=>{
  c.fillStyle='#8f9395';c.fillRect(0,0,20,20);
  c.strokeStyle='#d8dbd9';c.lineWidth=.12;c.beginPath();c.arc(10,10,8.84,0,2*Math.PI);c.stroke();
  c.translate(10,10);c.rotate(.25);
  for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++){
   const x=i*.56,y=j*.56;if(x*x+y*y>65)continue;
   c.fillStyle='#505659';c.beginPath();c.arc(x,y,.206,0,2*Math.PI);c.fill();
   c.fillStyle='#dfe1dd';c.beginPath();c.arc(x-.063,y-.056,.148,0,2*Math.PI);c.fill();
  }
 });
 negative.metalness=.61;negative.roughness=.33;
 const pos=[0,0,0],uv=[.5,.5],ix=[];
 for(let j=0;j<72;j++){
  const a=-j*Math.PI/36,x=9.32*Math.cos(a),z=9.32*Math.sin(a);
  pos.push(x,0,z);uv.push(.5+x/20,.5-z/20);ix.push(0,j+1,1+(j+1)%72);
 }
 const cap=new Ye();
 cap.setAttribute('position',new Fe(new Float32Array(pos),3));cap.setAttribute('uv',new Fe(new Float32Array(uv),2));
 cap.setIndex(ix);cap.computeVertexNormals();
 function cell(g){
  sl(g,metal,shell,0,0,0);sl(g,cap,artwork,0,1.605,0);
  const bottom=sl(g,cap,negative,0,-1.604,0);
  bottom.rotation.x=Math.PI;bottom.scale.setScalar(.846);
  yt(g,Ae,0,-1.156,0,9.27,.11,'y',60);
 }
 cell(coin);coin.position.y+=3.10;
 for(const op of ['take','pick','insert','press','check'])
  target(coin,key(op),op==='press'?-6.22:op==='pick'?4.6:0,1.605,op==='check'?3.83:op==='pick'?2.55:0);
 joint(socket,key('tilt'),0,0,0,()=>{});
 joints.get(key('clip')).duration=.59;
 joints.get(key('tilt')).duration=.59;
 target(main,daughterKey+'align',190,52.38,postZ);
}
// The holder belongs to the motherboard. Only the cell travels to the tray.
// The used cell stays on the left during the replacement lesson.
function batteryPose(node,t,state,preview){
 const clip=joints.get(batteryKey+'clip'),tilt=joints.get(batteryKey+'tilt'),spring=joints.get(batteryKey+'spring');
 const w=node.position;
 node.rotation.z=0;
 if(state.solo)return;
 if(preview&&state.exploded){w.y+=238*t;w.x+=74*t;return}

 const opening=.64*Ze(clip.t,0,.26)*(1-Ze(clip.t,.62,1))*(1-Ze(t,0,.12));
 const pop=Ze(clip.t,.27,.61);
 const lifted=Ze(t,0,.14),level=1-Ze(t,.51,.69);
 const angle=Math.max(.207*pop*(1-lifted)+.337*lifted,.337*(tilt.target?Ze(tilt.t,0,.42):Ze(tilt.t,0,1)))*level;
 const flex=t<.15?.5*Math.min(angle/.045,1)*(1-Ze(angle,.177,.205)):0;
 // apply() smooths its input. Invert that easing to follow the actual rim.
 const follow=s=>.5-Math.sin(Math.asin(1-2*s)/3);
 clip.apply(follow(Math.max(opening,flex)));
 spring.apply(follow(Math.min(1,angle/.203+Ze(t,.34,.51))));
 // Pivot under the +X retaining lip, clear it before lifting away.
 w.x+=10-10*Math.cos(angle)-1.6*Math.sin(angle)-3.4*Ze(t,.15,.26)-14*Ze(t,.32,.5);
 w.y+=1.60+10*Math.sin(angle)-1.6*Math.cos(angle)+10*Ze(t,.27,.50);
 w.z-=4.46*Ze(t,.35,.5);node.rotation.z=-angle;
 if(t>.5){
  const swap=state.step!==null&&state.lesson==='battery';
  const x=cellTray[0]+(swap?(state.phase==='back'?12.5:-12.5):0);
  const cross=Ze(t,.63,.90);
  // On the way out of rack mode the chassis is still sliding, but the
  // organizer has already returned to the stationary work surface.
  const deskZ=cellTray[2]-(state.rack?0:node.parent.position.z);
  w.x=fs(w.x,x,cross);w.z=fs(w.z,deskZ,cross);
  w.y=fs(fs(w.y,235,Ze(t,.5,.63)),cellTray[1],Ze(t,.90,1));
 }
}
function batteryCamera(k,center,box){
 const op=k.slice(batteryKey.length),moving=op==='take'||op==='insert';
 if(op==='pick')center.copy(targets.get(k).g.localToWorld(new I(re.phase==='back'&&re.step!==null?-12.5:0,1.6,0)));
 else center.copy(targets.get(batteryKey+'clip').g.parent.localToWorld(new I(moving?-9:0,moving?8.7:3.56,0)));
 const size=op==='pick'?[59,22,42]:moving?[55,25,36]:[37,15,31];
 box.setFromCenterAndSize(center,new I(...size));
 return {yaw:on(op==='pick'?0:-16),tilt:on(op==='press'?42:op==='clip'?54:op==='pick'?69:63)};
}
function batteryOps(){
 const k=batteryKey;
 define(batteryId,[
  act('拨开 BT1 金属弹片','扶住 CR2032，轻轻向外拨开左侧金属弹片，等电池边缘弹起。不要撬动塑料座。',k+'clip',{[k+'clip']:1}),
  act('取出 CR2032','捏住弹起的边缘，向左退出右侧固定唇，再提起电池，单独放到 BT1 格。',k+'take',{[k+'clip']:0},1)
 ],[
  act('从 BT1 格取回电池','捏住电池边缘，核对型号为 CR2032、额定电压为 3 V，标有「+」的一面朝上。',k+'pick',{[k+'seat']:1}),
  act('正极朝上，斜插右缘','保持「+」朝上，先将电池右缘斜插到黑色固定唇下，左缘保持抬起。',k+'insert',{[k+'seat']:0,[k+'tilt']:1},-1),
  act('按下弹片侧边缘','保持右缘在固定唇下，轻压另一侧至电池平放，让金属弹片回扣。',k+'press',{[k+'tilt']:0}),
  act('复核极性和弹片','确认「+」朝上，电池平整，左右边缘分别由弹片和固定唇扣牢。',k+'check')
 ]);
}
batteryOps();
function daughterOps(){
 const id='daughter-1',k=op=>daughterKey+op;
 const fastener=(n,open)=>{
  const where=['机尾左侧','机尾右侧','板中左侧','板中右侧'][n-1];
  return act((open?'卸下':'装回')+where+'螺钉',open?
   '面向机尾，沿白色起子丝印找到对应螺钉。用匹配的十字起子旋出并按孔位收好。保留固定支架的另六颗螺钉。':
   '确认子板与支架平贴，按原孔位顺时针旋入。螺钉应能轻松起牙，遇阻请重新对孔。',k('bolt'+n),{[k('bolt'+n)]:+open});
 };
 const out=[
  ...[1,2,3,4].map(i=>fastener(i,true)),
  act('扳起机尾中央锁柄','扶稳子板，勾住机尾中央黑色锁柄的活动端，绕转轴向上扳开，确认锁钩已脱离固定座。',k('lock'),{[k('lock')]:1}),
  act('保持水平，垂直提起整块子板','双手托住两侧板边，前后同时向上提，让套筒沿前缘四根定位销垂直退出。保持子板水平悬空，请同伴理顺底面的 09、10 号线。遇阻即停，不可掀起一边或拉扯线身。',k('prelift'),{[k('prelift')]:1}),
  act('移走扩展子板','确认底面两根线均已移开。握住两侧板边，连同支架一起向上提离机箱，平放到防静电垫上。',k('lift'),{},1)
 ];
 const back=[
  act('核对四根直柱','对照两侧 GND 和 12V 丝印，检查主板四根直柱和子板套筒。确认没有偏斜、变形或异物。',k('align')),
  act('水平托稳子板，露出底面','双手托住两侧板边，将整块子板水平悬在安装位正上方。请同伴先将 10、09 号线接回 S6 底面插座，再落板。',k('seat'),{},-1),
  act('沿四根直柱垂直落板','确认 09、10 号插头均已扣牢。一人理顺线束，另一人将前缘四个套筒对准直柱，保持整板水平，前后同步垂直落下，避免夹线。',k('prelift'),{[k('prelift')]:0}),
  act('扳回机尾中央锁柄','确认支架已坐平。握住黑色锁柄的活动端，绕轴向下扳平，确认锁钩扣牢，子板无翘起。',k('lock'),{[k('lock')]:0}),
  ...[4,3,2,1].map(i=>fastener(i,false))
 ];
 return define(id,out,back);
}
daughterOps();

function daughterCamera(k,center,box){
 const op=k.slice(daughterKey.length);
 let size,yaw=0,tilt=69;
 if(op.startsWith('bolt')){
  center.y+=4.4;size=[65,26,49];yaw=center.x<0?9:-9;tilt=76;
 }else if(op==='lock'){
  // Frame both ends of the arc with the same camera for opening and seating.
  center.copy(targets.get(k).g.parent.localToWorld(new I(6.3,11.75,0)));
  size=[42,30,30];yaw=-7;tilt=37;
 }else if(op==='prelift'||op==='lift'||op==='seat'){
  const travel=op!=='prelift';
  center.copy(targets.get(daughterKey+'prelift').g.parent.localToWorld(new I(0,travel?200:141,-213)));
  size=[459,travel?380:270,270];yaw=-26;tilt=travel?23:27;
 }else if(op==='align'){
  center.x-=190;center.z-=24;center.y-=7;
  size=[461,57,133];yaw=-4;tilt=64;
 }else return null;
 box.setFromCenterAndSize(center,new I(...size));
 return {yaw:on(yaw),tilt:on(tilt)};
}
function daughterSurface(key,hit,action,point,mark,flags,ray){
 const op=key.slice(daughterKey.length);
 if(op.startsWith('bolt')){
  if(!flags[key])return action===key;
  // Refitting targets the empty screw hole, not whatever is visible below.
  const local=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
  if(Math.abs(local.direction.y)<1e-6)return false;
  const t=(slotY-local.origin.y)/local.direction.y;
  if(t<=0||t>mark.g.worldToLocal(point.clone()).distanceTo(local.origin)+1.2)return false;
  const q=local.at(t,new I()).sub(mark.point);
  return Math.hypot(q.x,q.z)<3.76;
 }
 if(op==='lock'){
  // Only the moving paddle can be flipped. The axle and socket stay put.
  return hit==='daughter-1'&&action===key&&mark.g.worldToLocal(point.clone()).x>3.1;
 }
 if(op==='seat')return hit==='daughter-1';
 if(op==='align'){
  const q=mark.g.worldToLocal(point.clone());
  return hit==='main-1'&&q.y>16&&Math.abs(q.z-postZ)<4.2&&boardPosts.some(x=>Math.abs(x-q.x)<4.2);
 }
 if(op==='lift'||op==='prelift'){
  const q=mark.g.worldToLocal(point.clone());
  return hit==='daughter-1'&&(Math.abs(q.x)>149||q.z>-180)&&q.y>=slotY-2.4&&q.y<=slotY+.12;
 }
 return false;
}

// RackLab / model/riser.js
// AS-4125GS-TNRT, WEEE §4 (PDF p.12), MNL-2614 pp.15–16 and
// H13DSG-O-CPU MNL-2560 p.12. AOM-PTG-I2T, photographed Rev.1.03.
// Release the three component-side screws only after the complete module is out.
Nr.splice(Nr.findIndex(v=>v.kind==='ocp'),0,{
 kind:'riser',name:'后置 I/O 转接板',count:1,spec:'AOM-PTG-I2T · JSLOT1 · 双 10GBASE-T',
 description:'这块竖板插在 CPU 主板的 JSLOT1。LAN1、LAN2 是两路万兆以太网口，分别接蓝色、青色双绞线。下排独立的千兆 BMC 管理口用于远程管理，旁边有两个 USB 3.0 口。板上的两组排针通过短线连接机尾的 VGA 和 COM 串口。',
 tip:'先断开两根网线，清空上方空间，再握住插头拔下 COM 排线和 VGA 短线。托住支架两端垂直提板。整板提出后，再卸下固定支架的三颗螺钉。'
});
const ptgLan=[[50.45,34.42,-362.41],[35.96,34.42,-362.41]],ptgBanks=[];
function ptgPorts(cage){
 // Recess all five mouths behind the fixed rear shield. They leave with the
 // board. The COM and VGA D-sub shells stay bolted to the chassis.
 const bmc=Xe(cage,0,0,-362.41+.55*(17.06/20.4));
 bmc.scale.z=17.06/20.4;Ua(bmc,31.58,15.58,-1,true);
 const usb=Xe(cage,0,0,-362.41+.58*(13.79/17.16));
 usb.scale.z=13.79/17.16;
 for(const x of [43.76,52.33])ioUSB(usb,x);
 for(const [j,[x,y,z]] of ptgLan.entries()){
  const p=Xe(cage,x,y,z);p.rotation.z=(j?1:-1)*Math.PI/2;
  p.userData.terminal='riser-1/jack'+(j+1);
  for(const d of xe){
   C(p,Qe,d*6.82,0,8.53,.96,11.52,17.06,.15);
   C(p,Qe,0,d*5.61,8.53,12.68,.30,17.06);
   C(p,We,d*4.75,4.32,5.79,3.18,2.26,11.58);
   C(p,d>0?0x7a691b:0x29654e,d*4.73,4.46,.31,2.78,1.58,.48,.12);
   C(p,In,d*6.05,-.5,7.39,.46,8.94,14.78);
  }
  ptgBanks[j]=ptgRJContactBank(p);
  C(p,ps,0,0,15.89,12.67,10.92,2.34);
 }
}
function ptgShortPlug(frame,key,loom,x,y,z){
 // Only the shell, strain relief and last flexible span move. Both panel
 // ends are fixed. Axial retreat clears the header before the board rises.
 let spans;
 return joint(frame,'riser-1/'+key,0,0,0,(g,t)=>{
  const shift=-9.65*t;g.position.x+=shift;
  if(!spans){
   spans=[];
   loom.traverse(m=>{
    if(!m.geometry)return;
    const attr=m.geometry.attributes.position,rest=attr.array.slice(),run=[];
    for(let i=0;i<attr.count;i++){
     const u=rest[3*i],v=rest[3*i+2];
     if(u>1&&v>-314.8)run.push([i,u,Ze(u,1,35.8)*Ze(v,-314.8,-310.2)]);
    }
    spans.push({attr,run,geo:m.geometry});
   });
  }
  for(const {attr,run,geo} of spans){
   for(const [i,u,d] of run)attr.setX(i,u+shift*d);
   attr.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();
  }
 },[x+3.41,y+(key==='vga'?2.41:2.99),z+3.7]);
}
let ptgTray;
function riserHardware(frame,parts){
 ptgTray=parts.get("daughter-1");
 const g=makePart(parts,'riser-1');
 ptgAssembly(g);ptgLeads(frame,g);
 for(const [j,[x,y,z]] of ptgLan.entries()){
  ptgLanLead(frame,j,ptgBanks[j]);target(g,'riser-1/jack'+(j+1),x,y,z+.01);
 }
 target(g,'riser-1/grip',54.82,41.84,-223.55);
 target(g,'riser-1/edge',56.301,20.32,-148.53);
 target(parts.get('main-1'),'riser-1/seat',55.06,23.71,-159.33);
}
function ptgPose(w,t,f){
 // Pause just over 7 mm above the seated height to expose the key.
 // The exploded layout leaves room for the upper PCIe tray.
 const lift=75*Ze(t,0,.855);
 // Let the upper tray lead the motion in both directions of a preview.
 // During physical removal the tray is already clear of the work area.
 const preview=(ptgPreview.active||f||re.exploded)&&!re.removed.has('riser-1');
 w.y+=preview?Math.min(lift,Math.max(0,ptgTray.position.y)*.93):lift;
}
function ptgVisibility(state,key){
 for(const i of [1,2]){
  const p=joints.get('riser-1/plug'+i);
  p.g.visible=p.pose<.999||(!state.exploded&&key==='riser-1/jack'+i);
 }
}
function ptgPreview(t){
 ptgPreview.active=t>0;
 // As in the other cable previews, keep lesson state and preview pose separate.
 for(const name of ['com','vga','tab1','tab2','plug1','plug2']){
  const j=joints.get('riser-1/'+name);
  const q=name.startsWith('tab')?Ze(t,0,.17)*(1-Ze(t,.78,.98)):Ze(t,.17,1);
  if(j.pose!==Math.max(j.t,q))j.apply(Math.max(j.t,q));
 }
}
function ptgHit(op,item,hit,action,point,parts,ray){
 const key='riser-1/'+op;
 if(op==='bracket')return action===key;
 if(op.startsWith('bolt')){
  if(!re.flags[key]||action===key)return action===key;
  const mark=targets.get(key),g=mark.g;
  if(!ray)return false;
  const r=ray.clone().applyMatrix4(new ae().copy(g.matrixWorld).invert());
  const d=(ptgEdge.x-.8-r.origin.x)/r.direction.x;
  if(!(d>0)||d>g.worldToLocal(point.clone()).distanceTo(r.origin)+.2)return false;
  const hole=r.at(d,new I()).sub(mark.point);
  return Math.hypot(hole.y,hole.z)<1.76;
 }
 if(op==='com'||op==='vga')return action===key||!!re.flags[key]&&action===key+'Socket';
 if(/^(tab|plug)/.test(op))return action===key;
 if(op.startsWith('jack')){
  const j=Number(op.at(-1)),[x,y,z]=ptgLan[j-1];
  if(action==='riser-1/plug'+j||action==='riser-1/tab'+j)return true;
  const q=parts.get('riser-1').worldToLocal(point.clone());
  return item&&Math.abs(q.x-x)<5.83&&Math.abs(q.y-y)<7.35&&q.z>=z-.02&&q.z<z+17.07;
 }
 if(op==='seat'&&hit==='main-1'){
  const q=parts.get('main-1').worldToLocal(point.clone());
  return Math.abs(q.x-ptgEdge.x)<3.65&&Math.abs(q.z+146.9)<32.3&&q.y>=15&&q.y<24;
 }
 if(!item)return false;
 if(op==='edge'){
  const q=parts.get('riser-1').worldToLocal(point.clone());
  return Math.abs(q.z+146.9)<31.7&&q.y<=24.7;
 }
 return op==='seat'||op==='grip';
}
function ptgCamera(key,c,b){
 const op=key.slice(8),focus=(yaw,tilt,w,h,d)=>{
  b.setFromCenterAndSize(c,new I(w,h,d));return {yaw:on(yaw),tilt:on(tilt)};
 };
 if(/^(tab|plug|jack)/.test(op)){
  const line=+op.at(-1),port=targets.get('riser-1/jack'+line);
  c.copy(port.g.localToWorld(port.point.clone()));c.z-=op.startsWith('jack')?14:12;
  c.x+=line===1?-2:2;
  if(op.startsWith('jack'))return focus(line===1?156:224,24,52,36,60);
  return focus(line===1?133:227,29,45,30,42);
 }
 if(op==='com'||op==='vga'){
  c.x+=re.flags[key]?5:-1;c.y+=.8;c.z-=3.7;
  return focus(op==='com'?-52:-54,op==='com'?32:29,46,28,45);
 }
 if(op.startsWith('bolt'))return focus(op==='bolt1'?-81:-89,7,35,28,52);
 if(op==='bracket'){
  const off=!!re.flags[key];c.x+=off?-24:11;c.y+=off?-25:-2;c.z-=off?70:74;
  return focus(-71,32,92,86,253);
 }
 if(op==='grip'){c.y+=12;c.z-=14;return focus(-95,17,67,117,273)}
 if(op==='edge'){c.z-=8;c.y+=8;return focus(-96,9,26,40,105)}
 const down=re.flags[key];c.y+=down?12:43;c.z+=10;
 if(down){c.z-=114;c.y+=8;return focus(-113,34,123,86,287)}
 return focus(-84,23,54,117,132);
}
{
 const id='riser-1',k=id+'/';
 const unplug=i=>[
  act('按下 LAN'+i+' 网线弹片','核对'+(i===1?'蓝色 LAN1':'青色 LAN2')+' 线标。找到机尾上排的万兆电口，向插头内侧压住弹片。下排 IPMI 口用于远程管理。',k+'tab'+i,{[k+'tab'+i]:1}),
  act('拔出 LAN'+i+' 双绞线','保持弹片压下，握住水晶头护套，沿端口轴线向机尾直拔。等插头完全退出，再松开弹片，把网线移开。',k+'plug'+i,{[k+'plug'+i]:1,[k+'tab'+i]:0})
 ];
 const plug=i=>act('接回 LAN'+i+' 双绞线','将'+(i===1?'蓝色':'青色')+'水晶头对准上排 LAN'+i+'。两只插头的弹片都朝外，平推到弹片回弹，再轻拉护套确认锁止。',k+'jack'+i,{[k+'plug'+i]:0});
 const bolt=(n,out)=>{
  const label=['机尾端','中部','金手指端'][n-1],key=k+'bolt'+n;
  return act((out?'卸下':'装回')+label+'支架螺钉',
    out?'扶住已取出的转接板和支架。用合适的十字起子逆时针旋出'+label+'的螺钉，按孔位收好。':
    '让支架紧贴板背。对准'+label+'的孔位，顺时针装回原螺钉。确认支架贴合，避免压弯电路板。',key,{[key]:+out});
 };
 define('riser-1',[
  ...unplug(1),...unplug(2),
  act('拔下 COM 串口排线','确认机尾外接线缆已移开，上层空间已清空。找到灰色扁排线，握住上方的黑色插头，沿排针方向平直拔出。',k+'com',{[k+'com']:1}),
  act('拔下 VGA 视频短线','在散热片旁找到下方的黑色圆线。捏住插头外壳，沿排针方向退出。机尾的 VGA 和串口插座留在挡板上。',k+'vga',{[k+'vga']:1}),
  act('提起后置 I/O 转接板','托住金属支架两端，保持竖板平直，垂直提离主板 JSLOT1。网口和 USB 口随板离开。三颗板侧螺钉留在支架上。',k+'grip',{},1),
  bolt(1,true),bolt(2,true),bolt(3,true),
  act('取下转接板支架','确认三颗螺钉都已收好。一手托住板边，另一手将金属支架从板背移开。避开散热片、排针和金手指。',k+'bracket',{[k+'bracket']:1})
 ],[
  act('核对板型与定位缺口','核对 AOM-PTG-I2T 丝印。观察短、长两段金手指之间的缺口，检查触点是否干净、完好。只拿板边和支架。',k+'edge'),
  act('将支架贴回板背','核对支架长边的朝向。把折边搭在转接板上沿，对齐机尾端、中部和金手指端的三个固定孔。',k+'bracket',{[k+'bracket']:0}),
  bolt(3,false),bolt(2,false),bolt(1,false),
  act('将转接板对准 JSLOT1','让网口和 USB 口朝机尾，短段金手指靠近机尾。把缺口对准 JSLOT1 的定位键，沿竖直方向落到槽口上方。',k+'seat',presentToSlot(id)),
  act('将转接板压入插槽','核对两排后置接口与机尾开孔对齐。双手在支架两端均匀下压，检查金手指两端均已就位，板卡没有倾斜。',k+'seat',pressToStop(id),-1),
  act('接回 VGA 视频短线','先接下方的黑色圆线。核对插头方向，让两排针脚逐一对正，握住插头外壳平直推到底。',k+'vga',{[k+'vga']:0}),
  act('接回 COM 串口排线','将灰色排线的插头对正上方双排针座，平推到底。沿原路径收好折返段，复查两根线都没有压在板边下。',k+'com',{[k+'com']:0}),
  plug(2),plug(1)
 ]);
}
// The field photograph establishes the screw centres, not the hidden
// bracket profile. Its formed return and tapped bosses are illustrative.
function ptgBracket(board){
 const key='riser-1/bracket';
 const support=joint(board,key,0,0,0,(g,t)=>{
  g.position.x+=38*Ze(t,0,.71);g.position.y+=29*Ze(t,.54,1);
 },[50.27,41.84,-146.5]);
 support.name='PTG/support';return support;
}
function ptgBacking(board,support,holes){
 const outline=[[-321.78,15.15],[-320.08,13.45],[-316.39,13.45],[-313.58,16.26],[-313.58,32.61],
  [-228.37,32.61],[-226.16,29.92],[-220.85,29.92],[-218.16,32.61],[-121.25,32.61],
  [-120.13,33.73],[-120.13,40.74],[-316.8,40.74],[-316.8,33.92],[-321.78,29.1]];
 netSheet(support,Ce,58.47,0,0,outline,[],holes.map(([z,y])=>[z,y,1.62]),1.1,'x');
 const rim=[[1.27,0],[2.89,0],[3.05,.1],[3.05,.34],[2.9,.41],[2.59,.41],[2.53,1.1],
            [2.4,1.34],[2.15,1.43],[2.15,.71],[1.74,.71],[1.74,.56],[1.27,.56],[1.27,0]];
 const head=new Zs(),slot=new Gs(),w=.38;
 head.absarc(0,0,2.15,0,2*Math.PI,false);
 const cross=[[-w,-1.68],[w,-1.68],[w,-.59],[.59,-w],[1.68,-w],[1.68,w],[.59,w],[w,.59],
             [w,1.68],[-w,1.68],[-w,.59],[-.59,w],[-1.68,w],[-1.68,-w],[-.59,-w],[-w,-.59]];
 cross.forEach(([x,y],i)=>i?slot.lineTo(x,y):slot.moveTo(x,y));slot.closePath();head.holes.push(slot);
 const crown=new vs(head,{depth:.72,curveSegments:12,bevelEnabled:false});
 const skirt=new $r(rim.map(p=>new it(...p)),24);
 for(const [i,[z,y]] of holes.entries()){
  const key='riser-1/bolt'+(i+1),face=ptgEdge.x-.8;
  const hex=Array.from({length:6},(_,n)=>[2.78*Math.cos(n*Math.PI/3),2.78*Math.sin(n*Math.PI/3)]);
  netSheet(support,Ce,59.88,y,z,hex,[],[[0,0,1.35]],1.72,'x');
  const pivot=joint(board,key,face,y,z,(node,t)=>{
   const turn=Math.min(1,t/.66);
   node.rotation.x=-.6-turn*5*Math.PI;
   node.position.x-=2.13*turn+12.6*Ze(t,.66,1);
   node.visible=t<.999;
  });
  target(board,key,face-.68,y,z);
  const body=Xe(pivot);body.rotation.z=Math.PI/2;
  sl(body,skirt,Ce,0,0,0);
  sl(body,crown,Ln,0,.71,0).rotation.x=-Math.PI/2;
  yt(body,Pe,0,.635,0,1.74,.15,'y',20);
  yt(body,Ce,0,-1.91,0,1.27,4.94,'y',20);
 }
}
// The two RJ45 contact banks pivot independently about their folded roots.
// Coordinates on the loaded leaf measure depth and rise from the bend.
const ptgRJCrown=[[0,0],[3.72,.39],[5.63,.582],[6.03,.612],[6.3,.62],[6.5,.62],[6.75,.61],[7.3,.57],[11.9,.2]];
const ptgRJPin=k=>(k-3.5)*1.02;
function ptgRJContactBank(p){
 const bank=Xe(p,0,-4.72,1.8);bank.userData.joint=true;
 // Return run under the eight open slots. Guide ribs lie between pins.
 C(p,In,0,-5.37,7.25,12.35,.10,14.90);
 C(p,In,0,-4.9325,.39,12.35,.775,1.22);
 for(const d of xe){
  C(p,In,d*4.945,-4.9325,7.85,1.9,.775,13.7);
  // Stop the transparent side walls at full stroke, clear of the blades.
  C(p,In,d*5.0475,0,13.14,1.575,4.84,3.16);
  // Shoulders retain the two broad latch ears but clear the narrow neck.
  C(p,In,d*2.3875,4.765,.6025,1.135,1.31,1.685);
 }
 const back=ptgRJCrown.slice().reverse().map(([z,y])=>[z,y-.25]);
 const fold=[[1.8,-4.72],[1.6,-4.76],[1.46,-4.87],[1.42,-5.01],[1.46,-5.17],
  [1.61,-5.28],[1.8,-5.32],[14.72,-5.32],[14.72,-5.105],[1.8,-5.105],
  [1.71,-5.075],[1.68,-5.02],[1.72,-4.985],[1.8,-4.97]];
 for(let k=0;k<8;k++){
  const u=ptgRJPin(k);
  if(k)C(p,In,u-.51,-4.9325,7.85,.31,.775,13.7);
  netSheet(p,Ns,u,0,0,fold,[],[],.43,'x');
  netSheet(bank,Ns,u,0,0,[...ptgRJCrown,...back],[],[],.43,'x');
 }
 return bank;
}
function ptgRJDeflection(travel){
 // The blade's 45-degree nose is steeper than the leaf. Its lower corner
 // first rides the rising flank, then wipes the horizontal crown.
 const z=11.05-travel-1.8,h=.62;
 if(z>=6.3)return 0;
 if(z<=0)return .132;
 const r=Math.hypot(z,h);
 for(let i=1;i<ptgRJCrown.length;i++){
  const [b,v]=ptgRJCrown[i];
  if(Math.hypot(b,v)<r)continue;
  const [a,u]=ptgRJCrown[i-1],m=(v-u)/(b-a);
  return Math.min(.132,Math.atan2(h,z)-Math.atan(m)-Math.asin((u-m*a)/(r*Math.hypot(1,m))));
 }
 return 0;
}
// The inclined ears ride the lip on insertion. For a given tip angle,
// transform the front lower edge of the catch back into the ear profile.
function ptgRJLatch(travel){
 // The ear rests against the lip until its rear face clears the stop.
 const sliding=Math.asin(1.06/Math.hypot(7.57,.53))-Math.atan2(.53,7.57);
 if(travel<.095)return Ze(travel,.01,.095)*(.188-sliding)/.13;
 const z=travel-.24-9.06,y=4.11-3.05,m=(.33-.53)/6.17;
 const angle=Math.atan2(y,-z)-Math.asin((.53+7.57*m)/(Math.hypot(z,y)*Math.hypot(1,m)))+Math.atan(m);
 return Math.max(0,(.188-Math.max(sliding,angle))/.13);
}
function ptgLanLead(frame,j,bank){
 const [x,y,z]=ptgLan[j],id='riser-1/',line=j+1,side=j?-1:1;
 let held=0;
 const p=joint(frame,id+'plug'+line,x,y,z,(g,t)=>{
  const dz=-26.5*Ze(t,0,.58),dx=side*6*Ze(t,.58,1);
  g.position.z+=dz;g.position.x+=dx;
  const leaving=joints.get(id+'plug'+line).target===1;
  bank.rotation.x=-ptgRJDeflection(-dz);
  held=leaving?1-Ze(-dz,12,17.5):ptgRJLatch(-dz);
  if(t===0)held=0;
  joints.get(id+'tab'+line)?.apply();
  let ox=0,oy=0,oz=0;
  for(let k=1;k<=94;k++){
   const [u,v,w,len,weight]=segments[k-1],z=w-dz*weight,scale=len/Math.hypot(u,v,z);
   ox+=u*(scale-1);oy+=v*(scale-1);oz+=z*scale-w;
   for(let l=k*19;l<(k+1)*19;l++){
    const q=3*l;attr.setXYZ(l,rest[q]+ox,rest[q+1]+oy,rest[q+2]+oz);
   }
  }
  attr.needsUpdate=true;lead.computeBoundingSphere();lead.computeBoundingBox();
 },[0,2.94,-16.52]);
 p.rotation.z=-side*Math.PI/2;
 const boot=kt(j?0x188b90:0x246eb6,.045,.49),jacket=kt(j?0x1c8d93:0x266db1,.035,.43);
 const rim=kt(0xbdd6dc,.065,.24),edge=kt(0xe0eef0,.065,.24);
 const clear=new Ri({color:0xcde9f4,metalness:.035,roughness:.17,transparent:true,opacity:.285,depthWrite:false});
 // Polycarbonate body, crimp bridge and the contact comb on the underside.
 C(p,clear,0,-.13,-1.43,11.52,5.69,13.06,.36).userData.clearGrip=true;
 C(p,clear,0,-3.49,-3.39,11.51,1.79,8.95,.28).userData.clearGrip=true;
 // An open underside exposes each blade. The clear roof sits above the
 // conductor row and the two thick side walls flank the comb.
 netSheet(p,clear,0,0,8.33,[[-5.76,-2.975],[-5.76,2.42],[-5.465,2.715],[5.465,2.715],
  [5.76,2.42],[5.76,-2.975],[4.28,-2.975],[4.28,-.62],[-4.28,-.62],[-4.28,-2.975]],[],[],6.46).userData.clearGrip=true;
 C(p,boot,0,-.69,-5.77,6.29,5.08,6.95,1.05);
 C(p,rim,0,-3.93,-4.33,8.93,.92,1.54,.16);
 for(const d of xe){
  C(p,rim,d*5.43,-2.69,1.94,.54,.38,18.73,.14);
  C(p,rim,d*5.43,-.13,10.98,.54,5.34,.58,.16);
  C(p,edge,d*5.16,2.58,1.95,.61,.31,18.47,.1);
  C(p,rim,d*4.98,-3.45,8.26,1.4,1.78,6.38,.17);
 }
 const insulation=[0xf4e8d4,0xf98227,0xe5ebdb,0x2169af,0xe4edf1,0x23844c,0xefe7d9,0x805035];
 const gold=kt(0xe0b451,.68,.25);
 const knife=[[6.56,-1.71],[6.56,-3.89],[6.77,-4.10],[11.05,-4.10],[11.36,-3.79],
  [11.36,-1.71],[10.28,-1.71],[10,-1.16],[9.72,-1.71],[8.24,-1.71],[7.96,-1.16],[7.68,-1.71]];
 for(let k=0;k<8;k++){
  const u=ptgRJPin(k),dy=k%2?.36:-.36;
  const path=[[.61*u,-.67+dy,-3.36],[.75*u,-.53+dy,-1.3],[u,-.74,2.43],[u,-1.19,5.29],[u,-1.19,10.87]];
  tube(p,path,insulation[k],.44,13);
  if(k%2===0)tube(p,path.map(([a,b,c])=>[a,b+.389,c]),insulation[k===2?5:k===4?3:k+1],.083,12);
  netSheet(p,gold,u,0,0,knife,[],[],.51,'x');
  C(p,rim,u,-.87,11.21,.86,1.19,.41,.13);
  if(k<7)C(p,rim,u+.51,-3.035,8.33,.27,2.70,6.46,.08);
 }
 // A raised shoulder on the clear spring engages the central recess above the jack.
 const hood=Xe(p,0,3.28,0);hood.userData.joint=true;hood.userData.control=id+'tab'+line;
 const tab=joint(p,id+'tab'+line,0,3.05,9.06,(g,t)=>{
  const angle=.188-.13*Math.max(held,t);g.rotation.x=angle;
  // The flat inside of the guard rests on the tangent of the rounded pad.
  hood.scale.y=(17.365*Math.sin(angle)+.395*Math.cos(angle)-.23)/3.50;
 },[0,1.1,-16.85]);
 C(p,rim,0,2.82,9.56,5.22,1.27,2.27,.31);
 C(tab,rim,0,0,-8.57,3.37,.68,17.84,.24);
 for(const d of xe)netSheet(tab,edge,d*2.21,0,0,
  [[-7.57,-.29],[-7.57,.53],[-1.4,.33],[-1.4,-.29]],[],[],1.05,'x');
 C(tab,edge,0,.035,-16.68,3.89,.72,1.79,.21);
 // Moulded snag guard, with an open front over the moving spring.
 const arch=[[-6.3,3.50],[-6.3,4.24],[-7.55,4.29],[-8.53,4.25],[-9.4,4.06],[-10.17,3.59],[-10.7,3.05],[-11.5,1.72],[-12.18,.44],[-12.25,-.16],[-10.13,-.16],[-9.94,1.28],[-9.66,2.28],[-9.28,3.08],[-8.76,3.50]];
 netSheet(hood,boot,0,0,0,arch,[],[],6.58,'x');
 for(const d of xe){
  netSheet(hood,boot,d*2.94,0,0,[[-6.3,3.72],[-8.5,3.98],[-10.4,2.95],[-11.9,-.06],[-7.95,-.06],[-6.3,1.13]],[],[],.69,'x');
 }
 for(let k=0;k<3;k++)C(hood,boot,0,4.26-k*.056,-6.96-k*.84,5.59,.29,.38,.13);
 C(p,boot,0,-.7,-13.08,11.92,8.02,10.6,.64);
 Nn(p,'LAN'+line,'#fff',0,3.345,-15.18,7.64,3.58,'top').rotation.z=Math.PI;
 // Four relieved collars and alternating webs over a continuous inner sleeve.
 yt(p,boot,0,-.7,-23.05,3.14,10.4,'z',24);
 for(let k=0;k<4;k++){
  const w=11.84-.72*k,h=8.02-.29*k,q=-19.96-2.38*k;
  C(p,boot,0,-.7,q,w,h,1.54,.44);
  C(p,boot,0,-.7,q+1.2,k%2?2.03:w-.38,k%2?h-.22:1.61,1.42,.23);
 }
 // Follow the central I/O corridor until both PSU handles have cleared
 // their travel, including the exploded view. Keep the far ends inside the rear rack posts.
 const r=39+14*j,s=306+30*j;
 const points=[[0,-.7,-27.4],[0,-.7,-33],[0,-1.2,-51],[0,-3.9,-89],
  [0,-7.57,-140],[0,-9.52,-194],[0,-9.9,22-s],[0,-9.97,6-s],[0,-9.97,-s]];
 for(let k=1;k<=10;k++){
  const a=k*Math.PI/20;
  points.push([r*(1-Math.cos(a)),-9.97,-s-r*Math.sin(a)]);
 }
 for(const [u,d] of [[8,.06],[26,.77],[54,2.32],[91,5.8],[138,12.6]])
  points.push([r+u,-9.97,-s-r-d]);
 // Both tails leave the PSU corridor at the far end. Sideways-facing
 // latches rotate in opposite directions, while both cables turn to +X.
 const curve=new Qa(points.map(([a,b,z])=>new I(side*(-b-.7)*.42,-.7+side*a,z)));
 const lead=new Zr(curve,94,2.79,18,false),attr=lead.attributes.position,rest=attr.array.slice();
 const segments=[];
 for(let i=1;i<=94;i++){
  const a=curve.getPointAt((i-1)/94),b=curve.getPointAt(i/94);
  segments.push([b.x-a.x,b.y-a.y,b.z-a.z,a.distanceTo(b),Ze(side*b.y,9,151)-Ze(side*a.y,9,151)]);
 }
 externalLead(p,lead,jacket,.7);
}


// RackLab / training/service.js
// In free service, removing the actual loom requires releasing both ends.
const cardLeads=harness.slice(0,18).filter(w=>!w.to.includes('S6 ·')).map(w=>w.id);
const lowerLeads=['wire-9','wire-10'],upperLeads=[...cardLeads,'wire-43'];
const aiomLeads=['wire-19','wire-20'];
for(const id of [...upperLeads,...lowerLeads,...aiomLeads]){
 const h=harness[Number(id.slice(5))-1],standby=h.type==='standby',low=lowerLeads.includes(id);
 const n=String(Number(id.slice(5))).padStart(2,'0')+' · ',source=h.from,tip=standby?'STBY PWR':h.to;
 const lift=id+'/lift',pull=id+'/pull',a=id+'/a',b=id+'/b';
 if(standby){
  define(id,[
   act(n+'拔下 '+tip,'握住白色壳体，压下锁舌，沿机头方向水平退出，直到插头完全让开板边。',b,{[pull]:1}),
   act(n+'拔下 '+source,'按住主板侧白色插头的卡钩，捏住壳体垂直拔出。',a,{[lift]:1}),
   act(n+'移开线束','确认两端完全脱开，再托住线身放到防静电工作区，按标号分组。',a,{},1)
  ],[
   act(n+'取回原线束','对照线标 '+source+' → '+tip+'，握住两端壳体，恢复原来的走向。',a,{},-1),
   act(n+'接回 '+source,'对正主板防呆筋，按入至锁扣回弹。',a,{[lift]:0}),
   act(n+'接回 '+tip,'对正原插座，沿板面推至止挡，确认插头平贴、锁舌回弹。',b,{[pull]:0})
  ]);
  continue;
 }
 const ca=id+'/clipA',cb=id+'/clipB',folded=cardLeads.includes(id);
 const color=folded?'白色':'蓝色',care=low?'请同伴水平托稳子板。':'';
 const exit=low?'垂直于底面向外':'沿板面向机头';
 const steps=define(id,[
  act(n+'拉带解锁 · '+tip,care+'核对 '+source+' 的线号，握稳插壳。捏住'+color+'拉带，'+exit+'拉到锁齿释放，保持拉力。切勿拉线身。',cb,{[cb]:1}),
  act(n+'拔下 '+tip,care+'保持拉带拉紧，捏住插壳，'+exit+'直退。插壳离座后松开拉带。',b,{[pull]:1,[cb]:0}),
  act(n+'拉带解锁 · '+source,'扶稳主板端插壳，抓住'+color+'拉带向上拉，直到卡齿退出。保持拉带张紧，勿提拉线身。',ca,{[ca]:1}),
  act(n+'拔下 '+source,'保持拉带拉紧，抓住插壳沿插座轴线垂直拔出，离座后松开拉带。',a,{[lift]:1,[ca]:0}),
  act(n+'移开线束',folded?'握住两端插壳，沿原来的弯折方向理出排线，避开邻线并保留 A、B 叠放顺序。':'确认两端完全脱开，再托住线身放到防静电工作区，按标号分组。',a,{},1)
 ],[
  act(n+'取回原线束',care+'对照线标 '+source+' → '+tip+(folded?'，按 A、B 叠放顺序理回折返段。':'，握住两端壳体，恢复原来的走向，保持弯曲半径。'),a,{},-1),
  act(n+'接回 '+source,'对正主板防呆筋，按住插壳垂直推入至锁齿回弹。让拉带露在外面。',a,{[lift]:0}),
  act(n+'接回 '+tip,care+(low?'子板仍须悬空。对准底面插座键位，垂直于板面推入插壳，确认两侧卡齿扣住，再理顺拉带。':'对正插座，沿板面推入插壳至止挡，确认锁齿回弹，拉带未被夹住。'),b,{[pull]:0})
 ]);
 for(const step of steps)if(step.key===ca||step.key===cb)step.button=n+'拉带解锁';
}
// WEEE §8. The S6 pair moves up with the tray.
// The AIOM leads on the motherboard stay in place until the tray is away.
function addBoardLessons(){
 const cards=Array.from({length:8},(_,i)=>'gpu-'+(i+1)),escalation=['cover-1','brace-1',...bridgeSet,...cards,'nic-1',...upperLeads];
 const out=ids=>ids.flatMap(id=>splitOps(id)),back=ids=>ids.slice().reverse().flatMap(id=>splitOps(id,false));
 const board=procedures.get('daughter-1').ops;
 const off=[...out(escalation),...board.slice(0,6),...out(lowerLeads),board[6]];
 const on=[...board.slice(7,9),...back(lowerLeads),...board.slice(9),...back(escalation)];
 const riser=procedures.get('riser-1').ops;
 lesson('battery','更换主板纽扣电池',batteryId,'移开扩展子板，释放 BT1 弹片，换装 CR2032',
   [...safety,...off,...procedures.get(batteryId).ops.map(a=>a.key===batteryKey+'pick'?
    {...a,title:'取用新 CR2032',label:'取用新 CR2032',text:'左侧旧电池单独留存，按当地规定回收。取右侧的新 CR2032，核对 3 V 和正极标记。'}:a),...on]);
 lesson('riser','拆装后置 I/O 转接板','riser-1','双绞线、COM、VGA 与 JSLOT1',
   [...safety,...riser.slice(0,4),...off,...out(aiomLeads),...riser.slice(4,20),...back(aiomLeads),...on,...riser.slice(20)]);
}
function looseMcio(state,w){
 return state.removed.has(w)||state.cursor[w]||['pull','lift','clipA','clipB'].some(k=>state.flags[w+'/'+k]);
}
function isMcioLead(id){return /^wire-(?:[1-9]|1[0-9]|20)$/.test(id)}
function serviceBlock(state,id){
 const off=k=>state.removed.has(k),k=currentOp(state)?.key||'',phase=currentOp(state)?.index??state.cursor[id]??0;
 if(captiveFanIds.includes(id)&&!currentOp(state)?.inspection){
  const host=harness[+id.slice(5)-1].device,step=state.cursor[host]||0;
  if(off(host)||step>1&&step<procedures.get(host).ops.length-1)
   return '风扇线固定在散热器上。先将 '+Dn(host)+' 放平并锁紧六颗弹簧螺钉，再接回主板。';
 }
 if(!currentOp(state)?.inspection){
  if(id==='wire-42'&&k!=='wire-42/b'&&!off('wire-41'))return '请先移开 41 号 SATA 线。它经过 JF1 上方，挡住排线插头的拔出路径。';
  if(id==='wire-41'&&off(id)&&(off('wire-42')||state.flags['wire-42/lift']))return '先接好 42 号前面板排线的主板端，再恢复上方的 SATA 线。';
 }
 const frameBlock=fanFrameBlock(state,id);if(frameBlock)return frameBlock;
 const fanBlock=fanLoomBlock(state,id);if(fanBlock)return fanBlock;
 const bpBlock=bpServiceBlock(state,id,phase);if(bpBlock)return bpBlock;
 const feedBlock=yServiceBlock(state,id,phase);if(feedBlock)return feedBlock;
 if(aiomLeads.includes(id)&&!off('daughter-1'))return '请先移走 PCIe 扩展子板。19、20 号 AIOM 排线接在下方的主板上，托起子板时仍不能拔插。';
 if(id==='riser-1'&&phase>=4&&phase<20){
  if(!off('daughter-1'))return '先移走上方的 PCIe 扩展子板，留出竖板上提空间。';
  if(aiomLeads.some(v=>!off(v)))return '先移开横跨竖板上方的 19、20 号 MCIO 线。';
 }
 if(isMcioLead(id)&&!currentOp(state)?.inspection){
  const f=state.flags,op=currentOp(state);
  if(op?.flags?.[id+'/lift']&&!f[id+'/clipA']||op?.flags?.[id+'/pull']&&!f[id+'/clipB'])
   return '先握稳插壳，拉动这个接头上的拉带解锁。';
 }
 if(id===batteryId&&!off('daughter-1'))return '先移走 PCIe 扩展子板，露出主板机尾的 BT1 电池座。';
 if(id==='daughter-1'){
  if(off(batteryId)||state.cursor[batteryId])return '请先装好 BT1 纽扣电池，确认正极朝上且弹片扣牢。';
  if(phase===5&&!state.flags[daughterKey+'lock'])return '先扳起机尾中央锁柄，释放子板。';
  if(!off('brace-1'))return '请先拆除 GPU 固定横梁。';
  if(!off('nic-1'))return '请先拆除 S6 的 ConnectX-7 网卡。';
  for(let i=1;i<=8;i++)if(!off('gpu-'+i))return '请先拆除 H100 '+i+' 及其桥片。';
  for(const w of upperLeads)if(!off(w))return '请先拆下 '+w.slice(5).padStart(2,'0')+' 号线束，复核板面全部插头。';
  if((phase===6||phase===8)&&lowerLeads.some(w=>!off(w)))return '托稳子板，先断开并移走底面 S6 的 09、10 号线。';
  if(off(id)&&aiomLeads.some(w=>looseMcio(state,w)))return '先接牢主板上的 19、20 号 AIOM 排线，确认两端均已锁紧，再装回上方的子板。';
  if(phase===9&&lowerLeads.some(w=>looseMcio(state,w)))return '水平托稳子板，先接牢 09、10 号线的两端，确认底面锁齿回弹后再落板。';
  if(off('riser-1')||state.cursor['riser-1']>=5&&state.cursor['riser-1']<20)return '先装回后置 I/O 转接板并接好两根短线。';
 }
 if(/^(gpu|nic)-/.test(id)&&(off('daughter-1')||state.cursor['daughter-1']))return '先将扩展子板装回并锁定。';
 if(/^(gpu|nic)-/.test(id)&&off(id)){
   const slot=+id.slice(4)+(id.startsWith('gpu')&&+id.slice(4)>4?4:0);
   const needed=id==='nic-1'?['wire-43']:cardLeads.filter(w=>harness[+w.slice(5)-1].to.includes('S'+slot+' ·'));
   const loose=needed.find(w=>off(w)||state.cursor[w]||state.flags[w+'/lift']||state.flags[w+'/pull']);
   if(loose)return '先接好 '+loose.slice(5).padStart(2,'0')+' 号线束的两端，装卡后会挡住插座。';
 }
 if(lowerLeads.includes(id)&&!currentOp(state)?.inspection){
  if(off('daughter-1'))return '请先取回扩展子板，在机箱上方水平托稳，露出 S6 底面插座。';
  if(!state.flags['daughter-1/prelift'])return '先卸四颗螺钉，扳起机尾中央锁柄，再保持整板水平，沿前缘四根直柱垂直上提。';
 }
 if(id==='wire-10'&&currentOp(state)?.move===1&&!off('wire-9'))return '09 号线压在上层。请先把 09 号线移到工作台，再取出 10 号线。';
 if(id==='wire-9'&&currentOp(state)?.move===-1&&off('wire-10'))return '请先取回下层的 10 号线，再把 09 号线放在上层。';
 if(upperLeads.includes(id)&&!currentOp(state)?.inspection){
   if(off('daughter-1')||state.cursor['daughter-1']||state.flags['daughter-1/prelift'])return '请先放平并锁定扩展子板。';
   const h=harness[Number(id.slice(5))-1],slot=Number(h.to.match(/S(\d+)/)?.[1]);
   if(slot&&!onMat(state,'gpu-'+(slot>8?slot-4:slot)))return '请先移除上方挡住插头的 H100 '+(slot>8?slot-4:slot)+'。';
   if(id==='wire-43'&&!onMat(state,'nic-1'))return '请先移走 S6 网卡，留出待机电源插头的操作空间。';
 }
 return null;
}

// RackLab / training/yservice.js
// The GPU procedure and its Y harness deliberately operate the same two joints.
const yLeads=harness.filter(h=>h.device?.startsWith('gpu-')).map(h=>h.id);
for(const id of yLeads){
 const h=harness[+id.slice(5)-1],gpu=h.device;
 const [a,b]=h.from.split(' / '),second='GPU_PWR'+b,num=id.slice(5)+' · ';
 const cap=gpu+'/clip',plug=gpu+'/plug',ca=id+'/clipA',cb=id+'/clipB',la=id+'/lift',lb=id+'/liftB';
 const press=(label,clip)=>act(num+'按下 '+label+' 锁舌','核对 CBL-PWEX-0962Y-30 的两支线标和 '+label+' 原位。捏住黑色壳体，按住靠出线侧的锁舌，使卡钩离开座体凸缘。',clip,{[clip]:1});
 const pull=(label,key,clip,lift)=>act(num+'拔下 '+label,'保持按压，握住 8 针插壳两边，沿插座轴线向上拔至针脚完全分离，再松开锁舌。不要拉拽导线。',id+key,{[lift]:1,[clip]:0});
 const connect=(label,key,lift)=>act(num+'插回 '+label,'按原线签辨认 '+label+'。检查键位和锁舌朝向，握住壳体垂直压入到底，确认锁舌回弹。',id+key,{[lift]:0});
 define(id,[
  act(num+'按住 H100 '+gpu.slice(4)+' 供电锁舌','核对原线签 '+h.from+'。托住卡尾 12+4 针插头，按下侧面锁舌。',cap,{[cap]:1}),
  act(num+'退出卡端 12+4 针插头','捏住插壳，沿接口轴线朝机头拉出。完全脱开后再将线束转向一侧，留出拔卡空间。',plug,{[plug]:1,[cap]:0}),
  press(a,ca),pull(a,'/a',ca,la),press(second,cb),pull(second,'/branch',cb,lb),
  act(num+'取出整条 Y 形线束','确认两只主板插头和卡端插头都已离座。托住分支和护套，沿原路移出，按卡号放在供电线区。',id+'/carry',{},1)
 ],[
  act(num+'取回原卡供电线','核对 '+h.from+' → '+h.to+' 和原线签。分开两支，托住线身沿原走向放回，避免折弯插头根部。',id+'/carry',{},-1),
  connect(second,'/branch',lb),connect(a,'/a',la),
  act(num+'接回 H100 '+gpu.slice(4)+' 供电','核对线签及防呆键，沿卡尾接口轴线推入 12+4 针插壳。保持护套平直，不要侧拉线束。',plug,{[plug]:0,[cap]:0}),
  act(num+'复查卡端锁舌','确认卡扣回弹，接合面贴平，两个主板插头均已扣紧。确认线身低于盖板且未受夹压。',cap)
 ]);
}
// One physical card plug is shared by the card and its numbered lead.
function syncYProgress(op,cursor,flags){
 const isCard=op.part.startsWith('gpu-'),id=isCard?'wire-'+(20+Number(op.part.slice(4))):op.part;
 const card=harness[+id.slice(5)-1].device,other=isCard?id:card,stage=cursor[other]||0;
 // If only the card end was unplugged, tightening the last ear screw
 // makes that same loose end ready for insertion from either panel.
 if(isCard&&stage===2&&cursor[card]===procedures.get(card).ops.length-2&&flags[card+'/plug'])
  cursor[id]=procedures.get(id).ops.length-2;
 if(op.key!==card+'/clip'&&op.key!==card+'/plug')return;
 const end=procedures.get(other).ops.length;
 // Both paths share the last two actions, inserting and checking the latch.
 if(stage<=2||stage>=end-2)
   cursor[other]=flags[card+'/plug']?2:flags[card+'/clip']?1:op.key===card+'/plug'?end-1:0;
}
function cardReady(s,gpu){
 return !s.removed.has(gpu)&&!s.flags[gpu+'/seat']&&
   !s.flags[gpu+'/bolt-1']&&!s.flags[gpu+'/bolt1']&&
   ((s.cursor[gpu]||0)<=2||s.cursor[gpu]>=procedures.get(gpu).ops.length-2);
}
function yServiceBlock(s,id,i){
 if(currentOp(s)?.inspection)return;
 const off=k=>s.removed.has(k);
 if(yLeads.includes(id)){
  const gpu=harness[+id.slice(5)-1].device;
  if(i>=2&&i<10){
   if(!off('daughter-1'))return '请先移开 PCIe 扩展子板，再操作下方的两只 8 针插头。';
   if(+id.slice(5)>=25&&!off('wire-20'))return '先移走横跨供电口的 20 号 MCIO 排线。';
  }else if(!cardReady(s,gpu))
   return '先将 '+Dn(gpu)+' 插到底并固定挡板，再连接卡端供电。';
 }
 if(id.startsWith('gpu-')&&currentOp(s)?.move===1&&!s.flags[id+'/plug'])return '请先拔下这张卡的 12+4 针插头。';
 const missing=w=>off(w)||(s.cursor[w]||0)>2&&s.cursor[w]<10;
 if(id==='daughter-1'&&off(id)){
  const loose=yLeads.find(missing);
  if(loose)return '先复位 '+loose.slice(5)+' 号供电线的两支 8 针插头，子板会挡住插座。';
 }
 if(id==='wire-20'&&off(id)&&yLeads.slice(4).some(missing))return '先复位 25–28 号供电线的主板插头。';
}

// RackLab / training/bpfeed.js
// CBL-PWEX-1142-60 photographs show a broad catch at each end of the ribbon.
const bpFeeds=harness.filter(h=>/^BP_PWR[12]$/.test(h.from));
const bpEnds=new Map();
for(const {id,from,to} of bpFeeds){
 const n=id.slice(5)+' · ',a=id+'/a',b=id+'/b',ca=id+'/clipA',cb=id+'/clipB',up=id+'/lift',back=id+'/pull',hold=id+'/carry';
 const ops=define(id,[
  act(n+'按下 '+from+' 锁舌','核对主板丝印和原线签。捏住黑色双排插壳，按下靠出线端的宽锁舌，让前端卡钩抬离座体。',ca,{[ca]:1}),
  act(n+'拔下 '+from,'保持按压，握紧插壳两侧，沿主板插座轴线向上直拔。插头脱开后再松手，避免拉拽导线。',a,{[up]:1,[ca]:0}),
  act(n+'按下'+to+'锁舌','沿四黄四黑的扁平线束找到背板端。按住插壳侧面的宽锁舌，确认卡钩已经离开止挡。',cb,{[cb]:1}),
  act(n+'拔下'+to,'握住壳体沿插座轴线向机尾平直退出，脱开后松开锁舌。不要侧扭背板插座。',b,{[back]:1,[cb]:0}),
  act(n+'移出背板供电线','两端都已脱开。托住线身，沿右侧理出风扇架下的余线，按原线号平放。画面分段展示理线和移出后的位置。',hold,{},1)
 ],[
  act(n+'取回背板供电线','核对 CBL-PWEX-1142-60 和原机线签。沿右侧恢复走线，将余线放回风扇架旁，避免折弯根部。',hold,{},-1),
  act(n+'接回'+to,'核对背板端键位。向机头平推插壳至接合面贴合，确认锁舌越过止挡并回弹。',b,{[back]:0}),
  act(n+'接回 '+from,'按线签对准 '+from+'，垂直压入，确认锁舌回弹。检查两端接合面和风扇净空。勿与 GPU 供电线混接。',a,{[up]:0})
 ]);
 // A bracket swap leaves both motherboard plugs and the long right-hand
 // runs in the chassis. Use the same socket joints as direct end selection.
 const direct=op=>({...op,cableDirect:true,bpEndOnly:true});
 bpEnds.set(id,{flag:back,out:[direct(ops[2]),direct(ops[3])],back:[direct(ops[6])]});
}
function bpServiceBlock(s,id,phase){
 if(currentOp(s)?.inspection)return;
 const over=['wire-19','wire-20','wire-41'].filter(k=>procedures.get(k).ops.some(a=>a.move===1));
 if(bpFeeds.some(h=>h.id===id)&&phase>=4&&phase<=5){
  const w=over.find(k=>!s.removed.has(k));
  if(w)return '先移开横跨背板供电线的 '+w.slice(5)+' 号线，再托起或放回整根线束。';
 }
 if(over.includes(id)&&s.removed.has(id)){
  const h=bpFeeds.find(h=>s.removed.has(h.id));
  if(h)return '先将 '+h.id.slice(5)+' 号背板供电线沿原路径放回，再装上方的线束。';
 }
}
function bpMovingEnds(g,h,lanes,label){
 const id=h.id,stroke=6.4,half=295.29,lower=h.from==='BP_PWR2';
 // On the lower run, the exposed portion behind the label rises first.
 // Leave the front return under the fixed fan shelf until the off-case view.
 const slack=z=>lower?1-Ze(z,-48,59):1-Ze(z,28,134);
 // Both mating shoulders use local +Z toward the outgoing wires, +Y toward the latch.
 function plug(second){
  const key=id+(second?'/b':'/a'),lever=id+(second?'/clipB':'/clipA'),axis=id+(second?'/pull':'/lift');
  const home=new I(...(second?h.points.at(-1):h.points[0]));
  const carrier=Xe(g);carrier.userData.joint=true;
  const head=joint(carrier,axis,...home.toArray(),(n,t)=>{
   if(second)n.position.z-=stroke*t;else n.position.y+=stroke*t;
   joints.get(lever)?.apply();
  });
  head.userData.control=key;
  const face=second?Xe(head):harnessFrame(head,true);
  if(second)face.rotation.set(0,Math.PI,-Math.PI/2);
  const arm=joint(face,lever,0,4.79,.92,(n,t)=>{
   const d=second?home.z-head.position.z:head.position.y-home.y;
   // The tooth stays raised until past the shoulder. On return the socket ramp
   // lifts it during the last few millimetres and it snaps back behind the stop.
   n.rotation.x=Math.max(.214*t,.214*Ze(d,0,.085)*(1-Ze(d,2.3,3.55)));
  },[0,1.015,3.22]);
  const rocker=Xe(arm,0,-4.79,-.92);rocker.userData.terminal=lever;
  bpPlug(face,rocker);
  target(head,key,-3.09,second?4.19:2.36,second?-2.36:-4.19);
  carrier.rotation.set(0,second?-Math.PI/2:Math.PI/2,0);
  const turn=carrier.quaternion.clone().multiply(face.quaternion.clone().invert());
  carrier.quaternion.identity();
  const tip=wireTipFrame(carrier,turn),rest=new I(second?half:-half,3.11,0);
  return {head,home,tip,align(t,carry){tip.align(t,head.position,rest,second?0:carry)}};
 }
 const a=plug(false),b=plug(true),base=label.position.clone();
 label.userData.joint=true;label.userData.control=id+'/carry';
 target(label,id+'/carry',-1.124,0,0);
 // Keep one mesh per jacket and one wrap. Both poses share the same pickable
 // geometry. Store the original section centres so repeated cycles cannot drift.
 const wires=lanes.map((path,j)=>{
  const rings=jacketRings(path,.024),samples=[rings[0]];
  for(let k=1;k<rings.length;k++){
   const a=rings[k-1],b=rings[k],n=Math.ceil(a.distanceTo(b)/4.5);
   for(let t=1;t<=n;t++)samples.push(a.clone().lerp(b,t/n));
  }
  const last=samples.length-1;
  const length=[0];
  for(let k=1;k<=last;k++)length[k]=length[k-1]+samples[k].distanceTo(samples[k-1]);
  const L=length[last],d=j<4?-1:1;
  const laid=samples.map((_,k)=>{
   const t=length[k]/L,s=Math.min(t,1-t)*581.7;
   const row=Ze(s,12,42),merge=Ze(s,36,56);
   return new I((2*t-1)*(half-4.44),1.125+(3.11+d*1.5-1.125)*(1-merge),
    -((j%4-1.5)*(3-.98*row)+d*4.04*row));
  });
  function jacket(points){
   const curve=new Qa(points);curve.getPointAt=curve.getPoint;curve.getTangentAt=curve.getTangent;
   return new Zr(curve,last,.89,7,false);
  }
  const geo=jacket(samples),mesh=sl(g,geo,kt(j<4?0x23262b:0xeabb34,.075,.48),0,0,0);
  mesh.userData.joint=true;mesh.userData.control=id+'/carry';
  const {position:pos,normal}=geo.attributes,installed=pos.array.slice(),normals=normal.array.slice();
  let mat;
  const point=new I(),tmp=new I();
  const source=samples.map(p=>1-Ze(p.z,-74,-17));
  const dest=samples.map(p=>!lower?Ze(p.z,200,211)*Ze(p.x,77,116):Ze(p.z,193,211));
  const slackRun=samples.map(p=>Ze(p.z,70,185));
  return (flat,lift,pull,carry,aside)=>{
   if(flat===1){
    mat??=jacket(laid).attributes;
    pos.array.set(mat.position.array);normal.array.set(mat.normal.array);
   }else{
    if(flat)mat??=jacket(laid).attributes;
    pos.array.set(installed);normal.array.set(normals);
    for(let k=0;k<=last;k++){
     const y=source[k]*lift+slack(samples[k].z)*carry,z=-dest[k]*pull-aside*slackRun[k];
     for(let i=k*8;i<k*8+8;i++){
      pos.setY(i,pos.getY(i)+y);
      pos.setZ(i,pos.getZ(i)+z);
      if(flat){
       point.fromBufferAttribute(pos,i);
       const d=length[k];
       if(d<32)a.tip.follow(point,1-Ze(d,3,32));
       if(L-d<32)b.tip.follow(point,1-Ze(L-d,3,32));
       point.lerp(tmp.fromBufferAttribute(mat.position,i),flat);
       pos.setXYZ(i,point.x,point.y,point.z);
      }
     }
    }
   }
   if(flat&&flat<1)geo.computeVertexNormals();
   mesh.userData.pickRanges=null;pos.needsUpdate=normal.needsUpdate=true;
   geo.computeBoundingBox();geo.computeBoundingSphere();
  };
 });
 let detached=false,flatBefore=0,lastA=0,lastB=0,lastGather=0,gather=0,aside=0,lastAside=0;
 h.poseBP=(w,t,frame)=>{
  // A loose backplane head follows the empty fan bay away from the
  // withdrawing bracket. Keep the motherboard head seated throughout.
  const pull=Ze(joints.get(id+'/pull').pose??0,0,1);
  aside=74*Ze(frame,0,.18)*pull*(1-t);
  b.head.position.z=b.home.z-stroke*pull-aside;
  // The drive deck and fan shelf close off the vertical path. Show the
  // extraction grip, then switch to the detached presentation on completion.
  gather=18*t;detached=t===1;
  w.y+=t===1?183:(lower?1.5:7)*t;
 };
 const mark=label.quaternion.clone(),rest=mark.clone();
 label.rotation.set(-Math.PI/2,Math.PI/2,0);rest.copy(label.quaternion);label.quaternion.copy(mark);
 h.parkBP=flat=>{
  const lift=a.head.position.y-a.home.y,pull=b.home.z-b.head.position.z-aside;
  const carry=detached&&!flat?0:gather;
  if(flat===flatBefore&&lift===lastA&&pull===lastB&&carry===lastGather&&aside===lastAside)return;
  a.align(flat,carry);b.align(flat,carry);
  label.quaternion.copy(mark).slerp(rest,flat);
  label.position.set(fs(base.x,lower?-87:-189,flat),fs(base.y+carry*slack(base.z),1.125,flat),(base.z-aside*Ze(base.z,70,185))*(1-flat));
  for(const wire of wires)wire(flat,lift,pull,carry,aside);
  flatBefore=flat;lastA=lift;lastB=pull;lastGather=carry;lastAside=aside;
 };
}

// RackLab / model/fanloom.js
// FAN1…8 are chassis looms. FAN9/10 remain captive on the processor coolers.
const fanLoomIds=harness.filter(h=>h.type==='fan'&&!h.device).map(h=>h.id);
function fanLoomFan(id){return 'fan-'+harness[+id.slice(5)-1].to.split(' ').at(-1)}
function fanLoomBlock(state,id){
 if(currentOp(state)?.inspection)return null;
 if(fanLoomIds.includes(id)){
  const fan=fanLoomFan(id),n=+fan.slice(4);
  if(!state.removed.has(fan)||state.flags[fan+'/seat'])return '先提离系统风扇 '+n+'，让模块底部完全脱开盲插座。';
 }
 if(id.startsWith('fan-')&&state.removed.has(id)){
  const wire=fanLoomIds.find(w=>fanLoomFan(w)===id);
  if(wire&&(state.removed.has(wire)||state.cursor[wire]||state.flags[wire+'/pull']||state.flags[wire+'/lift']||state.flags[wire+'/lock/b']))
   return '先装回 '+wire.slice(5)+' 号延长线，锁好风扇架内的盲插座并接回 '+harness[+wire.slice(5)-1].from+'。';
 }
 return null;
}
for(const id of fanLoomIds){
 const h=harness[+id.slice(5)-1],n=id.slice(5)+' · ',a=id+'/a',b=id+'/b',grip=id+'/grip';
 const lift=id+'/lift',pull=id+'/pull',lock=id+'/lock/b';
 h.desc='四芯风扇延长线。风扇拔出时，盲插座留在架上。单独拆线时，盲插座随线束取出，金属托架留在机箱内。座号、压片动作和余线走向为教学示意，操作前核对实机线签和固定方式。';
 define(id,[
  act(n+'拔下 '+h.from,'核对 '+h.to+' 的线签。捏住主板端灰色插壳，沿四根针脚垂直提起。不要拉导线或撬动板上的针座。',a,{[lift]:1}),
  act(n+'松开线座压片','从风扇架下方托住'+h.to+'。用十字起子逆时针松开侧面的压片螺钉，托稳压片，避免螺钉掉入机箱。',lock,{[lock]:1}),
  act(n+'取下'+h.to,'压片松开后，握住灰色线座，沿托架导槽向下移出。四根压接端子留在插壳内，切勿逐根抽线。',b,{[pull]:1}),
  act(n+'取出风扇延长线','两端脱开后，顺原穿线孔送出小插头，托住余线和盲插座，一起放到防静电垫上。',grip,{},1)
 ],[
  act(n+'取回风扇延长线','核对 '+h.from+' 和'+h.to+'。沿原路穿回小插头，余线贴在风扇架下方，避开叶轮和导向槽。',grip,{},-1),
  act(n+'装回'+h.to,'让四根插针对准上方开口，托住灰色座体向上推入导槽。确认座肩平贴、出线位置居中，继续托稳座体。',b,{[pull]:0}),
  act(n+'固定线座压片','复位金属压片，确认没有压住导线。对正原孔，顺时针拧紧侧面的十字螺钉，轻拉插壳确认不松脱。',lock,{[lock]:0}),
  act(n+'接回 '+h.from,'将偏置导向筋对准主板针座，确认四个孔都与针脚对齐。垂直按下插壳，检查底边贴平，再装回风扇。',a,{[lift]:0})
 ]);
}
function fanLoomCamera(id,action,center,box){
 const h=harness[+id.slice(5)-1],k=action.key;
 if(k.endsWith('/grip')){
  // Follow the same part through the lift and its return, including a rack offset.
  const node=h.trayRoot;
  box.setFromObject(node,true).expandByScalar(9);
  return {yaw:on(19),tilt:on(48)};
 }
 const front=h.points.at(-1)[2]>148;
 if(k.endsWith('/lock/b')){
  center.y-=.6;center.z+=(front?1:-1)*(re.flags[k]?-3:1);
  // The front row sits just behind the disk backplane. Keep the eye in
  // the gap even on a tall phone instead of shooting through the board.
  box.setFromCenterAndSize(center,new I(22,19,19));
  return {yaw:on(front?-44:-153),tilt:on(-22),fov:49};
 }
 const near=k.endsWith('/a');
 if(near){
  center.y+=re.flags[id+'/lift']?-4.1:4.1;
  center.z+=1.7;
  box.setFromCenterAndSize(center,new I(40,34,34));
  return {yaw:on(151),tilt:on(31)};
 }
 center.x+=1.48;
 center.y+=re.flags[id+'/pull']?9.8:-3;
 box.setFromCenterAndSize(center,new I(38,38,41));
 return {yaw:on(front?-67:-113),tilt:on(-25)};
}
// Round each fold inside its adjacent segments, preserving both entry tangents.
function fanLoomSpine(points){
 const path=points.slice(1,-1).map(p=>new I(...p)),spine=[path[0]];
 const line=p=>{
  const a=spine.at(-1),n=Math.ceil(a.distanceTo(p)/2.1);
  for(let j=1;j<=n;j++)spine.push(a.clone().lerp(p,j/n));
 };
 for(let i=1;i<path.length-1;i++){
  const p=path[i],a=p.clone().sub(path[i-1]),b=path[i+1].clone().sub(p);
  const limit=.493*Math.min(a.length(),b.length());a.normalize();b.normalize();
  const axis=a.clone().cross(b),angle=Math.atan2(axis.length(),a.dot(b));
  if(angle<.001)continue;
  const slope=Math.tan(angle/2),r=Math.min(13,limit/slope),n=Math.ceil(angle/.15);
  const q=p.clone().addScaledVector(a,-r*slope),d=axis.normalize().clone().cross(a).multiplyScalar(r),c=q.clone().add(d);
  line(q);
  for(let j=1;j<=n;j++)spine.push(c.clone().sub(d.clone().applyAxisAngle(axis,angle*j/n)));
 }
 line(path.at(-1));return spine;
}
// Keep the exact four crimps on both moving housings. A transported frame
// stops the bundle from rolling over when its two end axes become parallel.
function fanLoomFlex(g,h,board,socket,tag){
 const base=fanLoomSpine(h.points),n=base.length-1,arc=[0];
 for(let i=1;i<=n;i++)arc.push(arc.at(-1)+base[i].distanceTo(base[i-1]));
 const L=arc[n],R=14.5,len=(L-R*Math.PI)/2,front=141+len/2;
 const cx=h.points.at(-1)[0]+39.8;
 const loose=arc.map(d=>{
  const a=fi.clamp((d-len)/R,0,Math.PI),z=front-Math.min(d,len,L-d)-R*Math.sin(a);
  const y=31.67+.59*(1-Ze(d,6,20))+2.92*(1-Ze(L-d,7,26));
  return new I(cx+R*Math.cos(a),y,z);
 });
 const labelPos=new I(...h.points[5]).lerp(new I(...h.points[6]),.5);
 labelPos.x-=2.65;
 let idx=0;
 for(let i=1;i<n;i++)if(base[i].distanceToSquared(labelPos)<base[idx].distanceToSquared(labelPos))idx=i;
 // Set the sleeve on a straight section on the mat, clear of the return.
 const collarAt=fi.clamp(arc[idx],24,len-19);
 for(let i=0;i<=n;i++)loose[i].y+=.72*(1-Ze(Math.abs(arc[i]-collarAt-2),11,22));
 // These rear leads pass under the front leads. As the plug rises, shorten
 // the straight exit before the first bend, then taper back to the old path.
 const relief=['FAN2','FAN4','FAN6'].includes(h.from)
  ?arc.map(d=>.32*Math.min(d/5.4,1)*(1-Ze(d,15,35))):null;
 // Feed slack into the outside bend of the service loop. This keeps the
 // two entries and the rubber-grommet crossings stationary under the tray.
 const turn=new I(...h.points[6]);
 let bend=0;
 for(let k=1;k<n;k++)if(base[k].distanceToSquared(turn)<base[bend].distanceToSquared(turn))bend=k;
 const weights=arc.map(d=>Ze(d,arc[bend]-27,arc[bend]-4)*(1-Ze(d,arc[bend]+19,arc[bend]+43)));
 const cords=trayColors.map(color=>{
  const mesh=sl(g,new Zr(new Qa([new I(),new I(0,1,0)]),n,.67,7,false),kt(color,.075,.47),0,0,0);
  mesh.userData.joint=true;return mesh;
 });
 const copy=()=>base.map(()=>new I()),line=copy(),tan=copy(),wide=copy(),strands=cords.map(copy);
 const X=new I(1,0,0),Y=new I(0,1,0),Z=new I(0,0,1),T=new I(),U=new I(),V=new I(),W=new I(),B=new I();
 const up=new I(),tail=new I(),axis=new I(),normal=new I();
 const destination=loose.map((v,i)=>i?v.clone().sub(loose[i-1]):new I());
 const start=new I(),finish=new I(),endOffset=new I(),steps=copy(),spans=new Float64Array(n+1);
 // During extraction both ends are free. Blend the segment directions and
 // integrate the original arc length, so an unfolding bend cannot collapse.
 function unfold(flat){
  if(!flat)return;
  const arch=Math.sin(flat*Math.PI);
  start.copy(line[0]).lerp(loose[0],flat);finish.copy(line[n]).lerp(loose[n],flat);

  for(let k=1;k<=n;k++){
   const d=(arc[k]+arc[k-1])*.5,s=d/L;
   T.subVectors(line[k],line[k-1]);
   const len=T.length(),exit=destination[k];
   T.lerp(exit,flat);
   const load=arch*len*Ze(Math.min(d,L-d),7,27);
   T.y-=load*.94*Math.cos(Math.PI*s);
   T.x-=load*.32*Math.cos(2*Math.PI*s);
   T.z-=load*.24*Math.sin(2*Math.PI*s);
   if(d<8)T.lerp(U.copy(up).multiplyScalar(len),1-Ze(d,2,8));
   if(L-d<9)T.lerp(U.copy(tail).multiplyScalar(len),1-Ze(L-d,2,9));
   spans[k]=fs(len,exit.length(),flat);steps[k].copy(T).normalize();
  }
  // Relax the folds as the hands draw the service loop out. Keep both
  // terminal tangents clamped and retain the length of every segment.
  for(let pass=0;pass<8;pass++){
   U.copy(steps[1]);
   for(let k=2;k<n;k++){
    T.copy(steps[k]);steps[k].lerp(U.add(steps[k+1]).multiplyScalar(.5),.55*arch).normalize();U.copy(T);
   }
  }
  line[0].copy(start);
  for(let k=1;k<=n;k++){
   line[k].copy(line[k-1]).addScaledVector(steps[k],spans[k]);
  }
  endOffset.subVectors(finish,line[n]).multiplyScalar(.5);
  for(const v of line)v.add(endOffset);
 }
 // At rest the common fan plug key faces upwards on the mat. The taller
 // blind housing rests on its broad side, with its pins still in the shroud.
 let lastA,lastB,lastT;
 return function pose(w,t,dirty){
  const lift=joints.get(h.id+'/lift').t,pull=joints.get(h.id+'/pull').t;
  const carrying=lift===1&&pull===1?t:0,flat=Ze(carrying,.28,1);
  w.y+=168*Ze(carrying,0,.79);
  if(!dirty&&lastA===lift&&lastB===pull&&lastT===flat)return;
  lastA=lift;lastB=pull;lastT=flat;
  const a=11.2*Ze(lift,0,1),b=-14.8*Ze(pull,0,1);
  board.rotation.set(-flat*Math.PI/2,0,0);
  socket.rotation.set(flat*Math.PI/2,-flat*Math.PI/2,0);
  up.copy(Y).applyQuaternion(board.quaternion);tail.copy(Y).applyQuaternion(socket.quaternion);
  for(let k=0;k<=n;k++){
   const d=arc[k],e=L-d,p=line[k].copy(base[k]);
   p.y+=a*(1-Ze(d,5,40))+b*(1-Ze(e,7,46));
  }
  // Retain a short straight section inside the insulation supports.
  for(let k=0;k<=n;k++){
   const d=arc[k],e=L-d;
   if(d<8)line[k].lerp(T.copy(line[0]).addScaledVector(Y,d),1-Ze(d,2,8));
   if(e<9)line[k].lerp(T.copy(line[n]).addScaledVector(Y,-e),1-Ze(e,2,9));
   if(relief)line[k].y-=a*relief[k];
  }
  if(a||b)for(let pass=0;pass<3;pass++){
   let span=0,slope=0;
   for(let k=1;k<=n;k++){
    const len=T.subVectors(line[k],line[k-1]).length();
    span+=len;slope+=T.x*(weights[k]-weights[k-1])/len;
   }
   if(Math.abs(span-L)<.001||Math.abs(slope)<.2)break;
   const offset=fi.clamp((L-span)/slope,-6,6);
   for(let k=1;k<n;k++)line[k].x+=weights[k]*offset;
  }
  unfold(flat);
  board.position.copy(line[0]).addScaledVector(up,-4.2);
  socket.position.copy(line[n]).addScaledVector(tail,5.85);
  let at=idx;
  const labelDistance=fs(arc[idx],collarAt,flat);
  while(at>1&&arc[at]>labelDistance)at--;
  const between=(labelDistance-arc[at])/(arc[at+1]-arc[at]);
  tag.position.copy(line[at]).lerp(line[at+1],between);
  tag.quaternion.setFromUnitVectors(Y,T.subVectors(line[at+2],line[at-2]).normalize());
  for(let k=0;k<=n;k++){
   const t=tan[k].subVectors(line[Math.min(n,k+1)],line[Math.max(0,k-1)]).normalize();
   if(k===0){wide[k].copy(X);continue}
   const prev=tan[k-1],v=wide[k].copy(wide[k-1]);
   v.addScaledVector(T.copy(prev).add(t),-v.dot(t)/Math.max(.000001,1+prev.dot(t))).normalize();
  }
  const end=normal.copy(Z).applyQuaternion(socket.quaternion),last=wide[n];
  const roll=Math.atan2(axis.crossVectors(last,end).dot(tan[n]),last.dot(end));
  for(let k=0;k<=n;k++){
   // Gather the four wires by their distance from the moving crimp face.
   const d=arc[k],e=L-d,exit=relief?d-a*relief[k]*(1-flat):d;
   const pack=Ze(Math.min(exit,e),.75,13),step=e<d?2.50:2.54;
   const v=wide[k].applyAxisAngle(tan[k],roll*Ze(d,8,L-8));
   B.crossVectors(tan[k],v);
   for(let j=0;j<4;j++){
    const x=(j-1.5)*step*(1-pack)+(j<2?-.94:.94)*pack,y=(j&1?1:-1)*.94*pack;
    strands[j][k].copy(line[k]).addScaledVector(v,x).addScaledVector(B,y);
   }
  }
  for(let j=0;j<4;j++){
   const mesh=cords[j],geo=mesh.geometry,run=strands[j],{position:pos,normal:nrm}=geo.attributes;
   U.copy(X);
   for(let k=0;k<=n;k++){
    T.subVectors(run[Math.min(n,k+1)],run[Math.max(0,k-1)]).normalize();
    V.crossVectors(T,U);if(V.lengthSq()<1e-8)V.crossVectors(T,Math.abs(T.z)<.8?Z:Y);
    V.normalize();U.crossVectors(V,T).normalize();
    const q=run[k];
    for(let m=0;m<=7;m++){
     const i=k*8+m,angle=-m*2*Math.PI/7;
     W.copy(U).multiplyScalar(Math.cos(angle)).addScaledVector(V,Math.sin(angle));
     pos.setXYZ(i,q.x+.67*W.x,q.y+.67*W.y,q.z+.67*W.z);nrm.setXYZ(i,W.x,W.y,W.z);
    }
   }
   pos.needsUpdate=nrm.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();
  }
 };
}
// The stamped retainer is a chassis part. Only the grey header, four wires,
// crimp housings and sleeve belong to the removable CBL-PWEX-1069.
function trayHarness(g,h,body){
 const {id,points}=h,[x,,z]=points.at(-1);
 h.trayRoot=g;
 // Joint positions are the two housing datums. An instant reset must also
 // reapply the current shape, even when the mechanical flags did not change.
 let dirty=true;
 const reset=()=>{dirty=true},plug=joint(g,id+'/lift',...points[0],reset),
       head=joint(g,id+'/pull',x,62,z,reset),tag=Xe(g);
 plug.userData.control=id+'/a';head.userData.control=id+'/b';
 plug.userData.joint=head.userData.joint=tag.userData.joint=true;tag.userData.control=id+'/grip';
 joints.get(id+'/pull').duration=.47;
 const ivory=0xaaa99e,edge=0x878981,base=0x696e69,resin=0x3f403d,tin=0xc5b487;
 const outline=(a,b)=>[[-a,-b],[a,-b],[a,b],[-a,b]];
 const slots=Array.from({length:4},(_,j)=>[(j-1.5)*2.54,0,1.74,1.8]);
 netSheet(plug,ivory,0,-.78,0,outline(5.31,2.19),slots,[],10.16,'y');
 for(const [a] of slots){
  C(plug,resin,a,1.65,0,1.74,4.9,1.8);
  for(const side of xe)C(plug,tin,a+side*.41,-2.87,0,.21,4.65,1.15);
  C(plug,base,a,.95,-2.21,1.22,3.34,.07);
  C(plug,tin,a,1.64,-2.26,.72,1.25,.05);
  C(plug,edge,a,4.18,0,1.88,.22,1.94);
 }
 for(const a of [-4.8,2.26])C(plug,ivory,a,-.68,2.81,.74,9.96,1.31,.12);
 C(plug,edge,-1.27,2.51,2.74,7.54,1.23,1.12,.13);
 const holder=Xe(cutGroup(body,id+'/blind'),x,0,z),leaves=[];
 C(head,edge,0,-2.35,0,8.6,6.7,14.74,.36);
 C(head,ivory,0,-5.38,0,9.18,.78,15.22,.22);
 C(head,base,0,.89,0,6.64,.29,11.84);
 for(let j=0;j<4;j++){
  const a=(j-1.5)*2.5;
  C(head,resin,0,-5.81,a,1.98,.16,1.86);
  C(head,resin,0,1.07,a,1.83,.13,1.75);
  C(head,tin,0,3.12,a,.66,4.06,.64,.07);
 }
 for(const d of xe){
  C(head,ivory,3.91*d,3.4,0,1.04,5.24,12.73,.17);
  C(head,ivory,0,3.4,6.61*d,8.86,5.24,1.1,.17);
  // CSE-418G2TS cage photographs show an outward-facing Phillips screw
  // and folded keeper. How far the loosened edges relax is illustrative.
  C(holder,Ce,5.69*d,66.23,0,2.16,.74,15.58);
  const tab=Xe(holder,4.98*d,65.88,0);tab.userData.joint=true;tab.userData.control=id+'/keeper';
  leaves.push([tab,d]);
  C(tab,an,0,-4.91,0,.54,9.84,15.55,.09);
  C(tab,Ln,-d*.46,-9.94,0,1.43,.49,15.55,.11);
  C(tab,Ce,-d*.56,-10.17,0,1.25,.11,14.67,.05);
 }
 const side=z>148?1:-1,lock=id+'/lock/b';
 const face=[[-5.29,-3.22],[-3.84,-4.73],[3.84,-4.73],[5.29,-3.22],[5.29,4.81],[-5.29,4.81]];
 netSheet(holder,an,0,60.93,side*8.12,face,[],[[0,-.55,1.33]],.75);
 yt(holder,Ln,0,60.38,side*8.62,2.74,.31,'z',28);
 const bolt=joint(holder,lock,0,60.38,side*9.29,(node,t)=>{
  // The retaining screw stays with its keeper in this service sequence.
  node.position.z+=side*3.45*t;node.rotation.z=side*4.6*Math.PI*t;
  for(const [tab,d] of leaves)tab.rotation.z=.154*d*Ze(t,.62,1);
 },[0,0,side*.66]);
 joints.get(lock).duration=.68;
 yt(bolt,Ce,0,0,0,2.31,1.03,'z',32);
 yt(bolt,Ln,0,0,side*.54,1.97,.18,'z',32);
 yt(bolt,an,0,0,-side*2.53,1.02,4.14,'z',16);
 for(let j=0;j<8;j++)yt(bolt,Ce,0,0,-side*(.82+.48*j),1.13,.19,'z',16);
 for(const angle of [.24,.24+Math.PI/2])C(bolt,Ae,0,0,side*.644,3.06,.62,.062,.03).rotation.z=angle;
 const sleeve=Ks(13.62,14.6,16,c=>{
  c.fillStyle='#eae9df';c.fillRect(0,0,13.62,14.6);c.fillStyle='#383a3b';
  c.font='bold 1.35px sans-serif';c.textAlign='center';
  for(const off of [3.4,10.21]){
   c.save();c.translate(off-.28,7.3);c.rotate(Math.PI/2);c.fillText('CBL-PWEX-1069',0,.06);
   c.font='bold 1.24px sans-serif';c.fillText(off<7?'REV D':h.from,0,1.47);c.restore();
  }
 });
 sl(tag,new ja(2.17,2.17,14.6,20,1,true),sleeve,0,0,0);
 const collar=[[2.03,-1.12],[2.39,-1.12],[2.39,1.12],[2.03,1.12],[2.03,-1.12]];
 sl(tag,new $r(collar.map(p=>new it(...p)),16),In,0,10.65,0);
 C(tag,In,2.47,10.65,0,1.22,2.81,2.42,.19);
 target(plug,id+'/a',0,1.15,-2.24);target(head,id+'/b',-3.81,-5.61,1.18);target(tag,id+'/grip',0,0,0);
 const flex=fanLoomFlex(g,h,plug,head,tag);
 h.trayPose=(w,t)=>{
  flex(w,t,dirty);dirty=false;
 };
 h.trayPose(g.position,0);
}

// RackLab / model/trayframe.js
// CSE-418G2TS mid-chassis fan cage. MNL-2614 fig. 3-9 / WEEE §5
// document the cartridges. The side seats and drop-in guide are a training
// reconstruction of the AS-4124GS-TNR cage end view, not a factory procedure.
const fanFrameId='fanframe-1',fanFrameZ=148,fanFramePin=83.6,fanFrameStroke=22;
const fanFrameScrews=[[-1,112.6],[-1,154.5],[1,112.6],[1,154.5]];
const fanFrameKey=i=>fanFrameId+'/bolt'+(i+1);
const fanFrameBores=fanFrameScrews.slice(0,2).map(([,y])=>[fanFrameZ,y-88.7,1.85]);
const fanFrameModules=fanLoomIds.map(fanLoomFan);
function fanFrameBlock(state,id){
 if(currentOp(state)?.inspection)return null;
 if(id===fanFrameId){
  const away=n=>state.removed.has(n)&&!state.flags[n+'/seat'];
  const fan=fanFrameModules.find(n=>!away(n));
  if(fan)return '先提离系统风扇 '+fan.slice(4)+'。两排共八只风扇都取出后，才能拆空架。';
  const line=fanLoomIds.find(n=>!away(n));
  if(line)return '先取出 '+line.slice(5)+' 号风扇延长线和盲插座，确认护线圈内不再穿线。';
  if(state.removed.has('main-1')||state.cursor['main-1'])return '先装好并固定 CPU 主板，再落下风扇架。';
 }
 if((fanLoomIds.includes(id)||fanFrameModules.includes(id))&&
    (state.removed.has(fanFrameId)||state.cursor[fanFrameId]||state.flags[fanFrameId+'/guide']))
  return '先将系统风扇架沿左右定位销放到底，并装好两侧固定螺钉。';
 return null;
}
function fanFrameBoltOp(i,out){
 const [d,y]=fanFrameScrews[i],key=fanFrameKey(i);
 const site=(d<0?'左侧':'右侧')+(y>140?'上孔':'下孔');
 const note=i===0&&out?'面向机头判断左右。本例按每侧两颗螺钉演示，先核对实机固定方式。':'';
 return act((out?'卸下':'装回')+'风扇架'+site+'螺钉',note+(out?
   '扶稳中梁，从机箱外侧逆时针旋出'+site+'的十字螺钉，按原孔位收好。保留顶梁上的四颗螺钉。':
   '扶稳中梁，确认'+site+'与架端螺孔同心。从侧面顺时针装回原螺钉，勿靠螺钉强拉对位。'+(i===0?'轻提两端，确认支架已固定。':'')),key,{[key]:+out});
}
define(fanFrameId,[
 ...[0,1,2,3].map(i=>fanFrameBoltOp(i,true)),
 act('提起两端，退出定位销','剖面展示左端，右端同步。双手托住中梁两端，竖直抬起，让两侧开口槽越过机箱内壁的定位销。若有牵扯，放回原位检查线束。',fanFrameId+'/guide',{[fanFrameId+'/guide']:1}),
 act('移出双排风扇架','保持两端等高，避开前方硬盘背板与后方主板。连同八处金属夹座和底部护线圈一起提离机箱。',fanFrameId+'/grip',{},1)
],[
 act('按气流方向放回空架','让隔板上的 FRONT 朝向硬盘，黄色气流箭头指向机尾。托稳两端，对正侧壁导入口，垂直下放至定位销上方。',fanFrameId+'/grip',{},-1),
 act('将开口槽落到定位销上','从左端剖面查看槽口。两端同步垂直放下，确认定位销进入槽顶，两端平齐，护线圈完整，底部无导线受压。',fanFrameId+'/guide',{[fanFrameId+'/guide']:0}),
 ...[3,2,1,0].map(i=>fanFrameBoltOp(i,false))
]);
// Punched and folded cheeks. The top windows line up with the two ivory
// latch ramps at y=157.7. Leave the tips of the fan thumb levers exposed.
function fanFrameGuide(g,x){
 const silver=kt(0xb9c0c4,.60,.34);
 const plate=[[-52.5,66.6],[-37.6,66.6],[-37.6,60.7],[-36.4,59.5],[-21.6,59.5],[-20.4,60.7],[-20.4,66.6],
  [20.4,66.6],[20.4,60.7],[21.6,59.5],[36.4,59.5],[37.6,60.7],[37.6,66.6],[52.5,66.6],
  [52.5,162.9],[51.3,164.1],[41.1,164.1],[40.2,163.2],[40.2,162.23],[17.8,162.23],[17.8,163.2],
  [16.9,164.1],[6.2,164.1],[5.45,163.4],[5.45,156.8],[-5.45,156.8],[-5.45,163.4],[-6.2,164.1],
  [-16.9,164.1],[-17.8,163.2],[-17.8,162.23],[-40.2,162.23],[-40.2,163.2],[-41.1,164.1],
  [-51.3,164.1],[-52.5,162.9]];
 const slots=xe.map(d=>[29*d,157.7,10.4,7.8]);
 for(const d of xe)for(const s of xe)slots.push([d*29+s*3.65,65.1,2.5,4.4]);
 netSheet(g,silver,x,0,148,plate,slots,[],1.74,'x');
 for(const z of [119,177])for(const d of xe){
  // Stopped hems at the outer corners, a shallow lead-in, and two
  // small spring lands on the bottom tab of each bay.
  C(g,an,x,164.66,z+d*17.52,5.34,1.2,11.95,.23);
  C(g,Ln,x,115,z+d*22.88,5.94,97.1,1.54,.21);
  for(const dir of xe){
   const lip=[[0,66.6],[2.97,66.6],[2.97,160.2],[2.31,163.36],[.87,163.36],[.87,67.56],[0,67.56]];
   netSheet(g,an,x,0,z+d*21.91,lip.map(([a,b])=>[a*dir,b]),[],[],1.04);
   C(g,Ce,x+dir*1.16,65.12,z+d*3.65,.74,3.23,1.94,.21).rotation.z=dir*.12;
  }
 }
 // This short folded web connects the deck to both guide rails.
 for(const d of xe)C(g,an,x,67.34,148+29*d,8.4,1.42,45.72);
}
function fanFrameBolt(base,index){
 const key=fanFrameKey(index),[d,y]=fanFrameScrews[index];
 const pivot=joint(base,key,d*218.5,y,fanFrameZ,(node,t)=>{
  const turn=Math.min(1,t/.72);
  node.rotation.x=d*(.42+turn*6*Math.PI);
  node.position.x+=d*(turn*1.8+11.1*Ze(t,.72,1));
  node.visible=t<.997;
 });
 joints.get(key).duration=.72;
 target(base,key,d*220.12,y,fanFrameZ);
 const body=Xe(pivot);body.rotation.z=-d*Math.PI/2;
 const crown=new Zs(),cut=new Gs(),w=.43;
 crown.absarc(0,0,2.48,0,Math.PI*2,false);
 for(let j=0;j<4;j++)for(const [u,v] of [[1.95,-w],[1.95,w],[.88,w],[.61,.61],[w,.88]]){
  const a=j*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
  cut[j===0&&u===1.95&&v<0?'moveTo':'lineTo'](u*c-v*s,u*s+v*c);
 }
 cut.closePath();crown.holes.push(cut);
 const profile=[[0,-6.1],[1.2,-6.1],[1.37,-5.87],[1.37,0],[3.11,0],[3.26,.13],[3.26,.32],
  [3.14,.44],[2.96,.44],[2.93,1.06],[2.78,1.38],[2.48,1.62],[2.48,.77],[0,.77]];
 sl(body,new $r(profile.map(q=>new it(...q)),32),an,0,0,0);
 sl(body,new vs(crown,{depth:.85,bevelEnabled:false,curveSegments:12}),Ln,0,.77,0).rotation.x=-Math.PI/2;
 yt(body,Pe,0,.78,0,2.17,.05,'y',24);
 // Shallow rolled thread. One turn advances 0.6 mm during release.
 const verts=[],indices=[];
 for(let k=0;k<=176;k++){
  const theta=k*Math.PI/10;
  for(const [r,h] of [[1.34,-.16],[1.59,0],[1.34,.16]])verts.push(r*Math.cos(theta),-5.7+k*.03+h,-r*Math.sin(theta));
  if(k<176)for(let l=0;l<2;l++){const a=k*3+l;indices.push(a,a+3,a+1,a+3,a+4,a+1)}
 }
 const helix=new Ye();helix.setAttribute('position',new he(verts,3));helix.setIndex(indices);helix.computeVertexNormals();sl(body,helix,Ce,0,0,0);
}
function buildFanFrame(body,parts){
 const group=makePart(parts,fanFrameId),shelf=cutGroups.get('fanShelf'),supports=cutGroup(body,'fanFramePins');
 group.add(shelf);
 // The folded feet, keeper screws and both leaves belong to the frame.
 // The grey pin housings are still separate cable parts, as before.
 for(const id of fanLoomIds)group.add(cutGroups.get(id+'/blind'));
 const stamp=Ks(34,8.5,12,c=>{
  c.lineWidth=.26;c.font='bold 8px Arial,sans-serif';c.textAlign='center';
  for(const [dy,col] of [[.22,'#e5e8e9'],[0,'#717980']]){c.strokeStyle=col;c.strokeText('FRONT',17,7.03+dy)}
 });
 stamp.alphaTest=.38;
 Wr(shelf,stamp,-17.7,26.2,148.78,34,8.5);
 const dividers=cutGroups.get('fanDividers');
 // Matching turned returns at the two ends of the centre rail.
 for(const d of xe){
  const end=cutGroups.get('fanWall/'+(207*d));
  const slot=[[-5.95,65.3],[-3.15,65.3],[-2.32,68.5],[-2.32,77.7],[-2.78,79],[-2.78,80],
    [-2.32,81.5],[-2.32,fanFramePin]];
  for(let j=1;j<=12;j++)slot.push([-2.32*Math.cos(j*Math.PI/12),fanFramePin+2.32*Math.sin(j*Math.PI/12)]);
  slot.push([2.32,81.5],[2.78,80],[2.78,79],[2.32,77.7],[2.32,68.5],[3.15,65.3],[5.95,65.3],
   [5.95,163.4],[4.64,165.3],[-4.64,165.3],[-5.95,163.4]);
  netSheet(end,Ln,d*215.85,0,148,slot,[],[[0,112.6,1.84],[0,133.7,2.38],[0,154.5,1.84]],1.42,'x');
  for(const a of xe){
   const fold=[[207.87,65.3],[214.7,65.3],[215.2,65.8],[215.2,163.11],[214.55,163.74],[207.87,163.74]];
   netSheet(end,an,0,0,148+a*5.48,fold.map(([x,y])=>[d*x,y]),[],[],.92);
   C(end,Ce,d*214.96,114.7,148+a*5.16,.47,97.44,.41,.12);
  }
  const hex=Array.from({length:6},(_,j)=>[3.29*Math.cos(j*Math.PI/3),3.29*Math.sin(j*Math.PI/3)]);
  for(const y of [112.6,154.5]){
   netSheet(end,Ce,d*213.88,y,148,hex,[],[[0,0,1.58]],2.52,'x');
   const rim=[[1.61,0],[2.73,0],[2.73,.11],[2.35,.22],[1.79,.22],[1.61,0]];
   sl(end,new $r(rim.map(q=>new it(...q)),24),an,216.45*d,y,148).rotation.z=-d*Math.PI/2;
  }
  // The mushroom head stays on the case. The shoulder fits the open slot.
  const peg=[[0,0],[2.15,0],[2.15,1.98],[3.48,1.98],[3.67,2.14],[3.67,3.32],[3.04,3.78],[0,3.78]];
  sl(supports,new $r(peg.map(q=>new it(...q)),28),Ce,d*216.69,fanFramePin,148).rotation.z=d*Math.PI/2;
  yt(supports,Ln,d*212.91,fanFramePin,148,1.43,.17,'x',20);
 }
 for(let i=0;i<4;i++)fanFrameBolt(supports,i);
 // The guide joint moves the entire shelf and all eight retainers together.
 joint(group,fanFrameId+'/guide',0,0,0,()=>{});
 joints.get(fanFrameId+'/guide').duration=.57;
 target(group,fanFrameId+'/guide',-216.69,fanFramePin,148);
 target(group,fanFrameId+'/grip',0,166.45,148);
}
function fanFramePose(w,t,f,prep){
 // An exploded preview leaves connected looms and their holder in register.
 const guide=joints.get(fanFrameId+'/guide').t;
 const travel=re.removed.has(fanFrameId)||!prep?t:0;
 w.y+=fanFrameStroke*Ze(guide,0,1)+171*Ze(travel,0,1);
 if(travel&&f)w.z+=331*f;
}
function fanFrameCamera(key,center,box){
 if(key.includes('/bolt')){
  center.y+=2.35;
  box.setFromCenterAndSize(center,new I(32,31,38));
  return {yaw:on(Math.sign(center.x)*77),tilt:on(16)};
 }
 if(key.endsWith('/guide')){
  center.y+=re.flags[key]?-10:4;
  box.setFromCenterAndSize(center,new I(31,71,51));
  return {yaw:on(-79),tilt:on(9)};
 }
 center.y+=re.removed.has(fanFrameId)?-151:7;
 box.setFromCenterAndSize(center,new I(451,339,154));
 return {yaw:on(11),tilt:on(37)};
}
function fanFrameSurface(key,hit,action,point,mark,flags,ray){
 if(key.endsWith('/grip'))return hit===fanFrameId;
 if(key.endsWith('/guide')){
  const q=mark.g.worldToLocal(point.clone());
  return hit===fanFrameId&&Math.abs(q.x)>206&&Math.abs(q.z-148)<7&&q.y<165;
 }
 if(!flags[key])return action===key;
 const r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
 if(Math.abs(r.direction.x)<1e-6)return false;
 const t=(Math.sign(mark.point.x)*218.5-r.origin.x)/r.direction.x;
 if(t<0||t>r.origin.distanceTo(mark.g.worldToLocal(point.clone()))+.07)return false;
 const p=r.at(t,new I()).sub(mark.point);
 return Math.hypot(p.y,p.z)<=1.85;
}

// RackLab / training/mainservice.js
// MNL-2560 Fig. 2-1 marks ten attachment holes. The numbering below is
// the tutorial's locator order. The four power posts move with the PCB.
const mainId='main-1',mainHoles=[[-206,102],[-63,102],[63,102],[205,102],[-205,-137.5],[205,-137.5],[-53,-222],[55,-184],[-52.5,-91],[51.6,-91]];
const mainSites=['前缘左角','前缘左内','前缘右内','前缘右角','左侧电源座旁','右侧电源座旁','后伸区左侧','后伸区右侧','中央左侧','中央右侧'];
const mainKey=i=>mainId+'/bolt'+(i+1);
function mainFixings(g,pan){
 const mount=cutGroup(pan,'spacers');
 for(const [i,[x,z]] of mainHoles.entries()){
  const key=mainKey(i);
  // Hollow supports stay on the lower pan when the board leaves.
  const hex=Array.from({length:6},(_,k)=>[3.43*Math.cos(k*Math.PI/3),3.43*Math.sin(k*Math.PI/3)]);
  netSheet(mount,Ce,x,7.15,z,hex,[],[[0,0,1.58]],10.70,'y');
  yt(mount,Be,x,8.85,z,1.54,.15,'y',16);
  const q=joint(g,key,x,15.9,z,(node,t)=>{
   node.rotation.y=5.5*Math.PI*Ze(t,0,.86);node.position.y+=6.2*t+10*Ze(t,.59,1);node.visible=t<1;
  });
  joints.get(key).duration=.58;
  yt(q,an,0,-3.46,0,1.43,5.16,'y',16);ds(q,0,0,0,2.69);
  for(let j=0;j<6;j++)yt(q,Ce,0,-5.79+j*.54,0,1.52,.19,'y',16);
  target(g,key,x,16.35,z);
 }
 joint(g,mainId+'/clear',0,0,0,()=>{});joints.get(mainId+'/clear').duration=.83;
 target(g,mainId+'/clear',-187,15.1,106.35);
 target(g,mainId+'/carry',185,15.1,106.35);
}
function mainPose(w,t,preview){
 if(preview&&!re.removed.has(mainId))return;
 const open=joints.get(mainId+'/clear').t;
 // Clear the locating shoulders before easing the four PSU receptacles
 // from beneath the projecting shelf. Then lift the assembly evenly.
 w.y+=5.2*Ze(open,0,.32)+204*Ze(t,0,1);
 w.z+=26*Ze(open,.30,1);
}
function mainScrew(i,out){
 const key=mainKey(i),text=(i+1)+' · '+mainSites[i];
 return act((out?'卸下':'装回')+'主板螺钉 '+text,
  (out?'托住板边，用匹配的十字批头垂直咬合这颗螺钉。逆时针旋出并放进主板螺钉格，六角支柱留在底盘上。':
  '对正镀环和底盘支柱，放回同孔取出的螺钉。先用手起扣，再均匀拧紧。不要靠螺钉拉动电路板。')+
  (i===0?'图中编号便于练习定位，装配顺序和扭矩以实机资料为准。':''),key,{[key]:+out});
}
{
 const clear=mainId+'/clear',grip=mainId+'/carry',holes=mainHoles.map((_,i)=>i);
 define(mainId,[
  ...holes.map(i=>mainScrew(i,true)),
  act('托起板边，避开电源仓','确认十颗螺钉已取下，排线、接头和周边板卡都已移开。握住电路板两侧，稍微提起，向机头移开电源插座。遇阻即停。',clear,{[clear]:1}),
  act('双手水平提离主板','四只电源座完全露出后垂直提起。不要抓电源立柱或扳动处理器压框。平放在防静电垫上，保护插座触点。',grip,{},1)
 ],[
  act('放回 H13DSG-O-CPU','检查底盘没有多余支柱或遗落螺钉。四只电源座朝向机尾，保持主板水平，先下放到支柱上方。',grip,{},-1),
  act('对准十个主板安装孔','将四只电源座引入机尾仓下方，托住板边沿支柱落下，核对十个镀环中心。不要把底部元件压在支柱上。',clear,{[clear]:0}),
  ...holes.reverse().map(i=>mainScrew(i,false))
 ]);
}
function mainDependencies(){
 return [fanFrameId,batteryId,'riser-1','daughter-1','ocp-1',...['psu','sink','cpu','dimm'].flatMap(k=>Eh(Nr.find(v=>v.kind===k))),
  ...harness.filter(h=>!h.device?.startsWith('sink-')).map(h=>h.id)];
}
function mainBlock(s,id){
 if(id===mainId){
  const required=mainDependencies().find(k=>!onMat(s,k));
  if(required)return '请先移开'+Dn(required)+'。主板需在上层组件、接线和插接件全部脱开后才能取出。';

 }else if((s.removed.has(mainId)||s.cursor[mainId])&&!bayAccess.has(id)&&!/^(drive|blank|cover|trim)-/.test(id)){
  return '先把 CPU 主板放回底盘，装齐十颗固定螺钉。';
 }
}
function mainCamera(key,c,box){
 if(key.startsWith(mainId+'/bolt')){
  c.y-=1.2;
  box.setFromCenterAndSize(c,new I(43,37,45));
  return {yaw:on(0),tilt:on(86)};
 }
 c.x=0;c.z-=174;c.y+=key.endsWith('/carry')?(re.removed.has(mainId)?-69:110):28;
 box.setFromCenterAndSize(c,new I(473,key.endsWith('/carry')?326:161,433));
 return {yaw:on(8),tilt:on(66)};
}

// RackLab / training/fanservice.js
// The cooler end is crimped into the fan assembly. Its only detachable end
// is the keyed PWM plug. Both entry points therefore operate the same joint.
const captiveFanIds=harness.filter(h=>h.device?.startsWith('sink-')).map(h=>h.id);
for(const id of captiveFanIds){
 const h=harness[+id.slice(5)-1],dev=h.device,key=dev+'/plug',board=h.from;
 define(id,[
   act('拔下 '+board+' 风扇插头','确认断电并等风扇停转。捏住插壳垂直脱开主板排针。风扇端是固定引线，留在 '+Dn(dev)+' 上，随散热器一同移走。',key,{[key]:1})
 ],[
   act('接回 '+board+' 风扇插头','确认散热器已锁紧。沿原路径理线，核对 '+board+' 旁的偏置导向筋，对正四根针脚垂直压入。检查引线没有碰到风扇。',key,{[key]:0})
 ]);
}

// RackLab / model/blank.js
// Supermicro AS-4125GS-TNRT_callout_rear.JPG. 21 shield positions map to
// 13 daughterboard slots. The three punched slots sit above the midline.
// The folds, guides and screw clearances follow the modelled rear rail.
const blankHomes=[[-37.54,16.51,5],[5.04,18.9,7],[25.36,18.9,8],[207.47,17.2,13]];
const blankControls=new Map(),blankPieces=[];
Nr.splice(Nr.findIndex(v=>v.kind==='nic')+1,0,{
 kind:'blank',name:'PCIe 空槽挡板',count:blankHomes.length,spec:blankHomes.map(([,,slot])=>'S'+slot).join('、')+' · 全高单槽',
 description:'每个空槽都预装一块带三个通风长孔的金属挡板。整机拆解时保留这些挡板，也可以单独选择槽位拆装。每取下一张双宽 H100，用两块备用挡板补位。取下 ConnectX-7 时用一块。',
 tip:'先扶住挡板，卸下折耳螺钉，再沿导槽向上提。装回时先插入下舌，确认折耳平贴后再锁紧。切勿用螺钉强行拉入。'
});
function slotFiller(g,b){
 const {w,gpu,side,nic}=b,a=w/2,steel=kt(0xd5dadd,.57,.37),edge=kt(0xb7bec2,.56,.39);
 const heel=nic?.65:0,top=55.34+heel,base=gpu?-55.65:-62.23,offset=gpu?.95*side:0;
 const path=new Zs();
 path.moveTo(-a,top);path.lineTo(-a,-48.4);path.lineTo(-a+1.2,-49.6);
 path.lineTo(offset-5.36,-49.6);path.lineTo(offset-5.36,base+1.45);
 path.lineTo(offset-4.03,base);path.lineTo(offset+4.03,base);
 path.lineTo(offset+5.36,base+1.45);path.lineTo(offset+5.36,-49.6);
 path.lineTo(a-1.2,-49.6);path.lineTo(a,-48.4);path.lineTo(a,top);path.closePath();
 // True pierced oblongs. A shallow drawn lip catches light along each edge.
 function vent(s,y,r){
  s.moveTo(-r,y-5.42);s.absarc(0,y-5.42,r,Math.PI,2*Math.PI,false);
  s.lineTo(r,y+5.42);s.absarc(0,y+5.42,r,0,Math.PI,false);
  s.closePath();return s;
 }
 for(const y of [-12.64,6.56,25.76]){
  path.holes.push(vent(new Gs(),y,2.11));
  const lip=vent(new Zs(),y,2.46);lip.holes.push(vent(new Gs(),y,2.11));
  sl(g,new vs(lip,{depth:.07,curveSegments:7,bevelEnabled:true,bevelSegments:1,bevelThickness:.04,bevelSize:.055}),edge,0,0,-.65);
 }
 sl(g,new vs(path,{depth:1.08,curveSegments:7,bevelEnabled:false}),steel,0,0,-.54);
 // Long pressed beads are inside the clear aperture and stop before the foot.
 for(const d of xe){
  const x=d*(a-3.47);
  C(g,edge,x,3.7,-.556,.96,91.4,.13,.063);
  C(g,steel,x,3.7,-.62,.63,90.94,.21,.1);
 }
 // Roll the upper edge into a 90-degree flange. The screw hole is open
 // through the ear and concentric with the existing nut below the rail.
 const bend=[];
 for(const r of [1.59,.51])for(let k=0;k<=8;k++){
  const a=(r>1?k:8-k)*Math.PI/16;
  bend.push([-1.05+r*Math.cos(a),top+r*Math.sin(a)]);
 }
 netSheet(g,steel,0,0,0,bend,[],[],w,'x');
 const z=b.z+364,far=nic?-8.52:-8.65;
 const lip=[[-a,-1.05],[a,-1.05],[a,-3.07],[a-2.17,-3.07],[a-2.98,-3.9],
   [a-2.98,-5.1],[a-2.13,-5.91],[a,-5.91],[a,far+1.12],[a-1.12,far],[-a+1.08,far],[-a,far+1.08]];
 netSheet(g,steel,0,top+1.05,0,lip,[],[[0,z,nic?1.87:1.72]],1.08,'y');
}
// One physical fastener per window is transferred between the card's bracket
// and its matching blank. Never draw a second shank in an occupied bore.
function blankLayout(){
 const all=[];
 function add(id,slot,x,w,side=0){
  const gpu=id.startsWith('gpu-'),nic=id.startsWith('nic-'),resident=!gpu&&!nic;
  const tag=gpu?(side<0?'A':'B'):'',z=nic?-368:-367.3;
  all.push({id,slot,x,w,side,gpu,nic,resident,tag,z,
   plate:id+'/blank'+tag,insert:id+'/blankIn'+tag,fasten:id+'/blankBolt'+tag,bolt:id+'/bolt'+(gpu?side:'')});
 }
 for(const [i,[x,w,slot]] of blankHomes.entries())add('blank-'+(i+1),slot,x,w);
 for(const [i,x] of Ia.entries())for(const d of xe)add('gpu-'+(i+1),i<4?i+1:i+5,x+10*d,18.9,d);
 add('nic-1',6,slotsX[5]-7.6,18.42);
 return all.sort((a,b)=>a.x-b.x);
}
// A flanged cross-recess head with a cut driving socket and threaded shank.
// Keeping the original joint also preserves the fastener's tray assignment.
function blankScrewHead(group,nic){
 const r=nic?1.38:1.16;
 const steel=kt(0xc0c4c6,.66,.35),rim=kt(0x90979d,.66,.38);
 yt(group,rim,0,-3.2,0,r-.08,4.73,'y',20);
 const flank=new $r([[r-.1,-.15],[r+.16,-.02],[r+.16,.023],[r-.1,.15],[r-.1,-.15]].map(p=>new it(...p)),16);
 for(let i=0;i<9;i++)sl(group,flank,steel,0,-5.25+i*.48,0);
 const profile=[[0,-.9],[2.89,-.9],[3.05,-.82],[3.1,-.7],[3.1,-.56],[3.03,-.48],[2.71,-.48],
  [2.65,-.23],[2.58,.03],[2.42,.26],[2.19,.4],[2.03,.46],[2.03,-.24],[0,-.24],[0,-.9]];
 sl(group,new $r(profile.map(p=>new it(...p)),28),steel,0,0,0);
 const head=new Zs(),drive=new Gs();
 head.absarc(0,0,2.03,0,2*Math.PI,false);
 for(let q=0;q<4;q++){
  const u=q*Math.PI/2,c=Math.cos(u),s=Math.sin(u);
  for(const [x,z] of [[.35,.66],[.35,1.64],[-.35,1.64],[-.35,.66]]){
   const X=x*c-z*s,Z=x*s+z*c;
   if(!q&&x>0&&z<1)drive.moveTo(X,Z);else drive.lineTo(X,Z);
  }
 }
 drive.closePath();head.holes.push(drive);
 yt(group,Pe,0,-.196,0,1.84,.09,'y',24);
 sl(group,new vs(head,{depth:.66,curveSegments:14,bevelEnabled:false}),Ln,0,-.2,0).rotation.x=-Math.PI/2;
}
function installBlanks(frame,parts){
 const templates=new Map();
 blankPieces.length=0;blankControls.clear();
 for(const [i,b] of blankLayout().entries()){
  const {id,x,z,resident,plate,insert,fasten,bolt}=b;
  const parent=resident?new Oe():frame;
  if(resident){
   parts.set(id,parent);
   screw(frame,bolt,x,165.83,z,2.5);
  }
  const screwGroup=joints.get(bolt).g;
  if(!templates.has(b.nic)){
   const head=new Oe();blankScrewHead(head,b.nic);templates.set(b.nic,head);
  }
  screwGroup.clear();screwGroup.add(templates.get(b.nic).clone());
  // Lift out of the lower guide before clearing the rear lip. Lay the sheet
  // flat with the flange up. All 21 locations fit a 442 × 194 mm parts mat.
  const g=joint(parent,plate,x,108,-364,(node,t)=>{
   const loose=resident?t:1-t,raise=Ze(loose,0,.29),slide=Ze(loose,.28,.5);
   const move=Ze(loose,.45,.91),lay=Ze(loose,.55,.91),down=Ze(loose,.77,1);
   node.position.x=fs(x,-1139+21*i,move);
   node.position.y=108+136*raise-243.42*down;
   node.position.z=-364-106*slide-181*move;
   node.rotation.x=Math.PI*.5*lay;
  },[3.58,17.34,-.54]);
  b.g=g;blankPieces.push(b);joints.get(plate).duration=1.08;
  slotFiller(g,b);
  target(frame,insert,x,54,-368.34);
  target(frame,fasten,x,b.nic?165.61:164.94,z);
  for(const key of [plate,insert,fasten,bolt])blankControls.set(key,b);
 }
}
function blankVisibility(state,layer){
 const overview=!!(!state.rack&&!state.solo&&!layer&&!state.exploded&&!state.railLab&&!state.transition);
 for(const b of blankPieces){
  const joint=joints.get(b.plate),parked=joint.t===(b.resident?1:0);
  const solo=state.solo&&b.resident&&state.selected===b.id;
  if(b.g.userData.onDesk!==parked){b.g.userData.onDesk=parked;b.g.traverse(n=>n.userData.deskLoose=parked)}
  b.g.visible=solo||(!state.solo&&(!parked||overview)&&!['pins','edge','bridgeSeat'].includes(layer));
 }
}
function blankCamera(key,c,box){
 const b=blankControls.get(key);
 if(key===b.plate||key===b.insert){
  c.x=b.x;c.y=110;
  box.setFromCenterAndSize(c,new I(79,132,36));
  return {yaw:on(180+(b.x>160?7:-7)),tilt:on(13)};
 }
 // View the fold from the top rear, keeping the shank and hole concentric.
 box.setFromCenterAndSize(c,new I(54,34,48));
 return {yaw:on(b.x>130?166:197),tilt:on(61)};
}
function blankSurface(key,action,point,flags,ray){
 const b=blankControls.get(key);
 if(key===b.plate)return action===key;
 if(key===b.insert&&action===b.plate)return true;
 if(key!==b.insert&&!flags[b.bolt])return action===b.bolt;
 // Check the open window or bore in the fixed frame. A ray ending on a
 // foreground obstruction cannot select a plate or screw through that wall.
 const mark=targets.get(key),r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
 const axis=key===b.insert?'z':'y';
 const t=(mark.point[axis]-r.origin[axis])/r.direction[axis];
 if(t<=0||t>mark.g.worldToLocal(point.clone()).distanceTo(r.origin)+.5)return false;
 const q=r.at(t,new I()).sub(mark.point);
 return key===b.insert?Math.abs(q.x)<7.4&&q.y>-2.2&&q.y<108.7:Math.hypot(q.x,q.z)<3.38;
}
function blankOps(){
 const rows=new Map();
 for(const b of blankLayout()){
  if(!rows.has(b.id))rows.set(b.id,[]);
  const {slot,tag,plate,insert,fasten,bolt,resident}=b;
  const label='S'+slot+(tag?' 后窗 '+tag:'');
  const fit=act('装入 '+label+' 空槽挡板','从台面取一块全高挡板。让折耳朝向机尾，将下端定位舌对准 '+label+' 下方导槽，竖直放入，直到折耳与螺孔对齐。',insert,{[plate]:resident?0:1},resident?-1:0);
  const secure=act('锁紧 '+label+' 挡板螺钉','扶住挡板，确认定位舌已入槽、折耳平贴。将该孔位的原螺钉顺时针拧紧，轻推挡板确认不松动。',fasten,{[bolt]:0});
  const release=act('卸下 '+label+' 挡板螺钉','一手扶稳空槽挡板，用十字起子逆时针旋出折耳上的固定螺钉，按原孔位收好。',fasten,{[bolt]:1});
  const lift=act('取下 '+label+' 空槽挡板','捏住挡板上沿，沿机尾导槽竖直上提。等下舌完全退出后，将挡板平放在台面上。',plate,{[plate]:resident?1:0},resident?1:0);
  rows.get(b.id).push({install:[fit,secure],remove:[release,lift]});
 }
 for(const [id,plates] of rows){
  const add=plates.flatMap(b=>b.install),take=plates.slice().reverse().flatMap(b=>b.remove);
  if(id.startsWith('blank-')){define(id,take,add);continue}
  const out=splitOps(id),back=splitOps(id,false);
  out.splice(out.findIndex(a=>a.move===1)+1,0,...add);
  back.unshift(...take);
  define(id,out,back);
 }
}

// RackLab / model/hood.js
// The short sheet stays on the chassis with the lid and the backplane
// removed (AS-4125GS-TNRT WEEE pp. 4, 9, 13). The rounded heads follow
// the top photograph. The internal channels and rivet tails are illustrative.
const hoodY=177,hoodZ=307,hoodLand=-1.15;
const hoodColumns=[-172,-50,90,174],hoodRows=[277.6,328.6];
const hoodSites=hoodRows.flatMap(z=>hoodColumns.map(x=>[x,z]));
// The two broad faces share the same pierced sheet. Revolve both sides of
// each drawn cup, including the cut edge of the clearance hole at its centre.
function buildHood(frame,finish){
 const panel=Xe(frame,0,hoodY,hoodZ),sheet=new Zs();
 const outline=[[-217.5,-61.5],[217.5,-61.5],[218.3,-60.7],[218.3,60.7],
   [217.5,61.5],[-217.5,61.5],[-218.3,60.7],[-218.3,-60.7]];
 outline.forEach(([x,z],i)=>sheet[i?'lineTo':'moveTo'](x,-z));sheet.closePath();
 const cup=new $r([[10.8,1],[10.18,.92],[9.62,.56],[8.3,-.77],[7.56,-1.08],[6.8,hoodLand],
   [2.03,hoodLand],[1.88,-1.30],[1.88,-2.46],[2.02,-2.6],[6.8,-2.6],[7.95,-2.47],
   [9.09,-1.98],[10.43,-.64],[10.8,-.45]].map(p=>new it(...p)),40);
 const rivet=new $r([[.7,-5.25],[1.75,-5.25],[1.75,0],[2.72,0],[2.87,.18],
   [2.76,.55],[2.32,.82],[1.2,.93],[.78,.77],[.7,.55],[.7,-5.25]].map(p=>new it(...p)),32);
 for(const [x,station] of hoodSites){
  const z=station-hoodZ,cut=new Gs();
  cut.absarc(x,-z,10.8,0,2*Math.PI,false);sheet.holes.push(cut);
  sl(panel,cup,kt(0xa4b2ba,.57,.32),x,0,z);
  sl(panel,rivet,Ce,x,hoodLand,z);
  yt(panel,Pe,x,hoodLand+.31,z,.71,.28,'y',16);
 }
 const plate=new vs(sheet,{depth:1.45,bevelEnabled:false,curveSegments:20});
 const {position,uv}=plate.attributes;
 for(let i=0;i<position.count;i++)
  uv.setXY(i,position.getX(i)/436.6+.5,position.getY(i)/123+.5);
 sl(panel,plate,finish,0,-.45,0).rotation.x=-Math.PI/2;
 // Folded edges land on the side skins and the upper edge of the grille.
 for(const d of Li)C(panel,Re,d*217.48,-.82,0,1.42,.74,120,.24);
 C(panel,Re,0,-.72,60.64,432,.54,1.45,.18);
 C(panel,Re,0,-1.43,-60.78,426,1.96,1.26,.22);
 hoodChannels(frame);
}

// WEEE §6 shows the longitudinal ribs and dividers behind the intake.
// Start the shelf in front of the removable backplane's upper and side rails.
function hoodSupports(cage){
 // The shelf is shaded deep behind the black honeycomb. Keep the crowns
 // of its raised ribs a little lighter, as seen through the front mesh.
 const deck=kt(0x313a42,.59,.34),ridge=kt(0x57636c,.59,.34);
 C(cage,deck,0,87.3,302.15,429,3.4,110.3,.38);
 const rib=u2Shape('intake:rib',[[-2.55,0],[-2.02,1.83],[-1.58,2.34],[1.58,2.34],[2.02,1.83],[2.55,0]],98);
 for(let j=0;j<24;j++)sl(cage,rib,ridge,(j-11.5)*Da,89,251.8);
 for(const d of Li){
  const x=d*4*Da;
  netSheet(cage,Re,x,0,0,[[248.5,89],[348.5,89],[348.5,166.6],[347.3,167.8],
    [249.7,167.8],[248.5,166.6]],[],[],1.25,'x');
  C(cage,qn,x+d*2.59,89.6,298.5,4.02,1.2,99.7,.2);
  C(cage,qn,x-d*2.59,167.2,298.5,4.02,1.2,99.7,.2);
 }
}
function hoodChannels(frame){
 const tail=new $r([[.7,170.6],[1.75,170.6],[2.04,170.84],[2.47,171.56],
   [2.5,172.47],[2.26,173.2],[1.75,173.2],[1.75,170.6]].map(p=>new it(...p)),24);
 for(const z of hoodRows){
  netSheet(frame,qn,0,173.8,z,[[-216.25,-8.6],[216.25,-8.6],[216.25,8.6],[-216.25,8.6]],
    [],hoodColumns.map(x=>[x,0,1.9]),1.2,'y');
  for(const d of Li)
   C(frame,Re,0,170.5,z+8*d,426.4,5.4,1.2,.18);
  for(const x of hoodColumns)sl(frame,tail,Ce,x,0,z);
 }
}

// RackLab / model/trim.js
// A low head fits entirely inside the pressing. A real cross-shaped cutout
// leaves a dark floor below the crown. The rolled thread advances 0.6 mm/turn.
function trimHardware(){
 if(trimHardware.geometry)return trimHardware.geometry;
 const cap=new Zs(),drive=new Gs(),w=.39;
 cap.absarc(0,0,2.37,0,2*Math.PI,false);
 const quarter=[[1.81,-w],[1.81,w],[.86,w],[.57,.57],[w,.86]];
 for(let j=0;j<4;j++){
  const a=j*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
  quarter.forEach(([x,y],i)=>drive[i||j?'lineTo':'moveTo'](c*x-s*y,s*x+c*y));
 }
 drive.closePath();cap.holes.push(drive);
 const crown=new vs(cap,{depth:.83,bevelEnabled:false,curveSegments:12});
 const body=new $r([[0,-5.45],[1.18,-5.45],[1.32,-5.20],[1.32,0],[3.04,0],[3.20,.12],
  [3.20,.29],[3.10,.39],[2.84,.39],[2.81,1.02],[2.62,1.31],[2.37,1.48],
  [2.37,.65],[0,.65]].map(p=>new it(...p)),32);
 const points=[],indices=[];
 for(let k=0;k<=164;k++){
  const a=k*Math.PI/10;
  for(const [r,h] of [[1.31,-.15],[1.55,0],[1.31,.15]])
   points.push(r*Math.cos(a),-5.09+k*.03+h,-r*Math.sin(a));
  if(k<164)for(let i=3*k;i<3*k+2;i++)indices.push(i,i+3,i+1,i+3,i+4,i+1);
 }
 const thread=new Ye();thread.setAttribute('position',new he(points,3));
 thread.setIndex(indices);thread.computeVertexNormals();
 return trimHardware.geometry={body,crown,thread};
}

// WEEE §13, pp. 17–18. The two lower covers have separate front fasteners.
// The ears, handles and control electronics stay on the chassis. Internal
// guide pins, threaded seats and the clearance notch are illustrative.
for(const [id,side,name] of [['trim-1','左','控制面板盖'],['trim-2','右','标牌盖']]){
 const bolt=id+'/bolt1',grip=id+'/grip',left=side==='左';
 define(id,[
  act('卸下'+side+'侧面盖螺钉','面向机头，扶住'+side+'侧手柄下方的'+name+'。逆时针旋出面盖底端的螺钉，单独收好。',bolt,{[bolt]:1}),
  act('取下'+side+'侧'+name,'捏住面盖两侧边缘，向机头正前方平直拉出。'+
   (left?'让开孔平稳越过按键和六个导光柱，开关板和排线留在机箱上。':'让背面两根定位柱完全退出支架，手柄和支架留在机箱上。'),grip,{},1)
 ],[
  act('装回'+side+'侧'+name,(left?'把电源键孔、复位键孔和六个灯窗分别对正，勿压住按键。':'让标牌朝外，背面两根定位柱对准支架孔。')+
   '托住面盖，沿两侧导边平推到位。',grip,{},-1),
  act('锁回'+side+'侧面盖螺钉','扶稳面盖，对准底端螺孔，顺时针旋紧原螺钉。'+
   (left?'检查灯窗对齐，按键可自由回弹。':'检查标牌平整，边缘无翘起。'),bolt,{[bolt]:0})
 ]);
}

function buildEarTrim(parts,ear,side,silver,lamps,lx){
 const left=side<0,id=left?'trim-1':'trim-2',bolt=id+'/bolt1';
 const panel=makePart(parts,id,side*229.9,30,365.35);
 // Keep the ear drawing's Y and Z datums for the cutouts and lettering.
 const trim=Xe(panel,0,-30,-365.35),seatY=5.75;
 const holes=[[0,seatY,1.84]];
 if(left)holes.push([0,51.45,3.59],[0,44.44,1.34]);
 const face=netSheet(trim,silver,0,0,365.35,
  [[-9,2.96],[-8.25,2.2],[8.25,2.2],[9,2.96],[9,56.97],[8.25,57.72],[-8.25,57.72],[-9,56.97]],
  left?lamps.map(y=>[lx,y,3.52,2.16]):[],holes,1.37);
 for(const d of Li){
  C(trim,Re,d*8.54,29.96,363.4,.72,53.94,2.53,.19);
  C(trim,Re,0,29.96+d*27.17,363.4,16.82,.72,2.53,.19);
 }
 // A metal bridge supports the blind threaded seat, independent of the PCB.
 const top=left?8.91:57.18,locators=[18.87,46.92];
 netSheet(ear,Re,0,0,356.62,[[-9.1,2.35],[9.1,2.35],[9.1,top],[-9.1,top]],
  [],left?[]:locators.map(y=>[0,y,1.86]),1.24);
 const insert=new $r([[0,0],[2.45,0],[2.45,7.21],[2.29,7.42],[1.87,7.42],
  [1.6,7.18],[1.6,1.33],[0,1.33]].map(p=>new it(...p)),28);
 sl(ear,insert,Ce,0,seatY,357.24).rotation.x=Math.PI/2;
 yt(ear,Pe,0,seatY,358.62,1.59,.08,'z',28);
 if(left)trimBoardDetail(ear,lamps);
 else{
  Nn(ear,'R','#dae0e3',0,32.9,357.27,5.3,7.2);
  for(const y of locators){
   C(trim,Re,0,y,363.63,16.4,.76,2.07,.18);
   yt(trim,Re,0,y,361.02,2.65,7.28,'z',24);
   yt(trim,qn,0,y,356.54,1.58,1.74,'z',24);
  }
 }
 // Rotate the shank onto +Z, leaving the moving joint's origin at the bore.
 const screw=joint(panel,bolt,0,seatY-30,.685,(g,u)=>{
  const turn=Math.min(1,u/.76);
  g.rotation.z=.27*side+14*Math.PI*turn;
  g.position.z+=4.2*turn+9.5*Ze(u,.76,1);
  g.visible=u<.997;
 });
 joints.get(bolt).duration=.88;
 const {body,crown,thread}=trimHardware();
 sl(screw,body,Ce,0,0,0).rotation.x=Math.PI/2;
 sl(screw,thread,an,0,0,0).rotation.x=Math.PI/2;
 sl(screw,crown,Ln,0,0,.65);
 yt(screw,Pe,0,0,.66,2.06,.055,'z',24);
 target(panel,bolt,0,seatY-30,.685);
 target(panel,id+'/grip',0,0,.685);
 return {trim,face};
}

// On the fixed card, each indicator has solder lands and a chip resistor.
// Leave a gap around the connector and the bottom fastener clearance.
function trimBoardDetail(ear,lamps){
 const traces=Js(15.8,30.8,22,c=>{
  c.fillStyle='#145340';c.fillRect(0,0,15.8,30.8);
  for(const [i,y] of lamps.entries()){
   const v=39.9-y,x=1.33+(lamps.length-1-i)*.76;
   c.beginPath();c.moveTo(x,.57);c.lineTo(x,v-1.32);c.lineTo(x+1.32,v);
   c.lineTo(7.5,v);c.moveTo(9.06,v);c.lineTo(12.32,v);
   c.strokeStyle='#297059';c.lineWidth=.21;c.stroke();
   c.strokeStyle='#c2d9bd';c.lineWidth=.09;
   c.strokeRect(10.67,v-1.57,4.54,3.14);c.strokeRect(7.03,v-.64,2.43,1.28);
   c.fillStyle='#bc9959';c.beginPath();c.arc(x,.57,.29,0,2*Math.PI);c.fill();
   c.fillStyle='#162c20';c.beginPath();c.arc(x,.57,.14,0,2*Math.PI);c.fill();
  }
 },.15,.49);
 Wr(ear,traces,0,24.5,359.79,15.8,30.8);
 for(const y of lamps){
  for(const d of Li){
   C(ear,qn,.35+d*.82,y,359.89,.53,.91,.21,.05);
   C(ear,qn,5.04+d*2.04,y,359.88,.57,1.24,.18,.05);
  }
  C(ear,ai,.35,y,360.04,1.25,.84,.45,.07);
 }
}

// Print only the outward triangles. The back and the cut edges stay bare
// metal when the detached panel is turned over on the workbench.
function trimLegend(face,material){
 const {position,normal,uv}=face.geometry.attributes,front=new Ye(),indices=[];
 for(let i=0;i<position.count;i++){
  if(normal.getZ(i)<.999)continue;
  uv.setXY(i,position.getX(i)/18+.5,(position.getY(i)-2)/56);
  indices.push(i);
 }
 front.setAttribute('position',position);front.setAttribute('normal',normal);
 front.setAttribute('uv',uv);front.setIndex(indices);
 sl(face.parent,front,material,0,0,face.position.z+.015);
}

function trimSurface(key,hit,action,point,mark,flags,ray){
 if(key.endsWith('/grip'))return hit===key.split('/')[0];
 if(!flags[key])return action===key;
 // On refit the ray may terminate on the threaded seat behind the face.
 const r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
 if(r.direction.z>=-1e-6)return false;
 const t=(mark.point.z-r.origin.z)/r.direction.z;
 if(t<0||t>mark.g.worldToLocal(point.clone()).distanceTo(r.origin)+.06)return false;
 const q=r.at(t,new I()).sub(mark.point);
 return Math.hypot(q.x,q.y)<=1.84;
}

// RackLab / model/front.js
// The intake, folded cage rails and front trim are a service reconstruction.
// Backplane fastener positions follow Supermicro's AS-4125GS-TNRT WEEE §6.
const cageId='cage-1',intakeId='intake-1';
const intakeIds=[intakeId,'intake-2','intake-3'];
const intakeX=i=>(i-1)*142;
const intakeSlot=i=>470+(i-1)*152;
const baySides=[[-1,264],[-1,340],[1,264],[1,340]];
const cageHoles=baySides.slice(0,2).map(([,z])=>[z,145-88.7,1.84]);
frontMounts[cageId]=baySides.map(([d,z])=>[d*218.5,145,z,'x']);
// Each panel owns both folded side returns, the two upper springs and the
// lower tangs. Only the guide saddles and hook stops stay in the drive bay.
function intakeParts(cage,parts,screen){
 for(const [i,id] of intakeIds.entries()){
  const cx=intakeX(i),mesh=makePart(parts,id,cx);
  // A small reveal separates adjacent pairs of folded edges. The dark
  // face sits forward of the recessed honeycomb on each individual panel.
  Wr(mesh,screen,0,125.12,367.3,135.4,68.26);
  C(mesh,pn,0,90.51,363.16,138,2.28,10.34,.48);
  C(mesh,ai,0,90.58,367.87,138,2.2,1.18,.38);
  C(mesh,pn,0,159.32,361.47,137,.68,12.26,.21);
  C(mesh,ai,0,163.54,367.43,82.3,7.86,2.02,.57);
  C(mesh,pn,0,165.28,355.05,137.3,2.34,1.2,.26);
  for(const d of Li){
   C(mesh,pn,d*68.96,128.45,360.85,2.72,78.2,14.54,.53);
   C(mesh,ai,d*68.95,128.45,367.48,2.78,78.12,1.98,.65);
   C(mesh,ai,d*61.54,163.54,367.43,13.16,7.86,2.02,.57);
   C(mesh,pn,d*27,163.16,360.94,1.35,6.44,10.79,.24);
   const x=d*48,key=id+(d<0?'/left':'/right');
   // The sprung hook clears the underside of the fixed stop as its
   // textured nose depresses. The bent end is tucked behind the top rail.
   const finger=joint(mesh,key,x,164.26,355.58,(p,u)=>{
    p.rotation.x=.176*u;
   },[0,.02,13.36]);
   C(finger,Ke,0,0,5.8,11.96,.84,11.86,.24);
   C(finger,Ke,0,1.64,8.48,11.86,3.31,1.18,.24);
   C(finger,Ke,0,.82,-.03,11.96,1.73,.92,.21);
   C(finger,pn,0,0,12.16,12.4,4.43,2.21,.46);
   for(const y of [-1,0,1])C(finger,Ke,0,y,13.3,9.6,.4,.31,.14);
   C(cage,pn,cx+x,167.3,365.7,12.54,1.16,1.42,.15);
   C(mesh,Ke,x,90.16,356.34,10,1.13,9.16,.26);
   C(cage,qn,cx+x,91.33,353.7,13,1,5);
   for(const u of Li)C(cage,Re,cx+x+u*6.06,90.16,353.7,1,2.32,5);
  }
  target(mesh,id+'/grip',0,163.54,368.44);
 }
 for(const [d,z] of baySides){
  netSheet(cage,Re,d*216,145,z,[[-5,-6],[5,-6],[5,6],[-5,6]],[],[[0,0,1.64]],1.3,'x');
  const nut=Array.from({length:6},(_,i)=>[2.92*Math.cos(i*Math.PI/3),2.92*Math.sin(i*Math.PI/3)]);
  netSheet(cage,Ke,d*214.15,145,z,nut,[],[[0,0,1.58]],2.4,'x');
 }
 target(cage,cageId+'/grip',0,171.5,368.4);
}
function intakeOps(){
 for(const [i,id] of intakeIds.entries()){
  const left=id+'/left',right=id+'/right',grip=id+'/grip',name=intakeNames[i]+'网罩';
  define(id,[
   act('压下'+name+'左侧弹片','面向机头，扶稳'+name+'上沿。按下左侧弹片，使卡舌退出挡边。',left,{[left]:1}),
   act('压下'+name+'右侧弹片','保持左侧弹片压下，再按下同一块网罩的右侧弹片。',right,{[right]:1}),
   act('取下'+name,'握住两侧边框，朝机头平直拉出两处下插舌。托稳网罩再松开弹片，按原位置分开放好。',grip,{[left]:0,[right]:0},1)
  ],[
   act('对正'+name+'下插舌','网面朝外，将两处下插舌滑入对应的导向片，按住弹片并平推到位。',grip,{[left]:1,[right]:1},-1),
   act('扣回'+name+'右侧弹片','保持边框贴合，松开右侧弹片使其回弹。',right,{[right]:0}),
   act('扣回'+name+'左侧弹片','松开左侧弹片，检查两边等高，确认这块网罩已扣牢。',left,{[left]:0})
  ]);
 }
 const turn=(i,remove)=>{
  const key=frontBoltKey(cageId,i),at=['左后','左前','右后','右前'][i];
  return act((remove?'卸下':'装回')+'盘笼'+at+'螺钉',
   '面向机头辨认左右。'+(remove?'托住空盘笼，从外侧旋出螺钉，放入对应分格。':'对齐盘笼侧耳和机箱孔，使用原螺钉轻拧到位。'),key,{[key]:+remove});
 };
 define(cageId,[
  ...[0,1,2,3].map(i=>turn(i,true)),
  act('沿机头方向取出空盘笼','双手握住两侧折边，平直拉出导轨总成，确认完全脱离机箱再抬起。',cageId+'/grip',{},1)
 ],[
  act('滑入空盘笼','槽号朝外，托平盘笼沿机箱底面推入，对准两侧安装孔。',cageId+'/grip',{},-1),
  ...[3,2,1,0].map(i=>turn(i,false))
 ]);
}

// RackLab / training/front.js
frontBackplaneOps();
intakeOps();
const frontTrays=Array.from({length:24},(_,i)=>'drive-'+(i+1));
const frontLeads=['wire-39','wire-40','wire-41'];
// Edges mean that the items in the list clear the named part first.
// The PCB is serviced on the bench, after the complete carrier is out.
const bayAccess=new Map([
 [frontFrameId,[...frontTrays,...frontLeads,fanFrameId]],
 [frontBoardId,[frontFrameId]],
 [cageId,[...intakeIds,frontFrameId,...frontTrays,'wire-42']],
]);
function frontBlock(s,id){
 const off=k=>onMat(s,k);
 const ready=k=>!s.removed.has(k)&&!s.cursor[k];
 // A withdrawn carrier can be serviced on the mat with the cage absent.
 // Only the step that brings it back to the guide needs a complete bay.
 if(id.startsWith('drive-')&&off(id)&&!currentOp(s)?.key?.endsWith('/bay'))return null;
 const need=bayAccess.get(id)?.find(k=>!off(k)&&!(bpEnds.has(k)&&s.flags[bpEnds.get(k).flag]));
 if(bpEnds.has(need))return '请先拔下 '+need.slice(5)+' 号供电线的背板端，主板端留在原位。';
 if(need)return '先移开'+Dn(need)+'。'+(id===frontBoardId?'背板要随支架取出，在工作台上拆分。':
   need.startsWith('drive-')?'所有托架都要退出导轨，盘体和占位件可留在架内。':'留出拆装空间，避免牵拉线束或撞到相邻部件。');
 for(const [later,earlier] of bayAccess){
  if(!earlier.includes(id)||ready(later))continue;
  if(bpEnds.has(id)&&currentOp(s)?.key!==id+'/b')continue;
  return '先装回并固定'+Dn(later)+'，再复位'+Dn(id)+'。';
 }
 return null;
}
function frontCamera(id,key,center,box){
 let yaw=0,tilt=22,size=[452,206,203];
 if(key.includes('/bolt')){
  const side=id===cageId||id===frontFrameId&&/bolt[12]$/.test(key);
  yaw=side?Math.sign(center.x)*84:id===frontFrameId?179:0;
  tilt=side?9:id===frontFrameId?59:76;
  size=side?[47,36,42]:[46,40,47];
 }else if(id===frontFrameId){
  // The bracket's horizontal grip is on the far side of the latch strip.
  yaw=168;tilt=47;size=[485,236,215];
  if(re.removed.has(id)){yaw=13;tilt=66}
 }else if(id===frontBoardId){
  size=[467,88,181];tilt=68;
 }else if(intakeIds.includes(id)){
  if(key.endsWith('/grip')){
   center.y-=35;center.z+=re.removed.has(id)?-58:44;
   size=[179,110,137];tilt=14;yaw=Math.sign(center.x)*12;
  }else{
   size=[66,48,45];tilt=18;yaw=Math.sign(center.x)*9;
  }
 }else if(id===cageId){
  center.y-=80;center.z-=58;size=[486,222,260];yaw=-16;tilt=29;
 }
 box.setFromCenterAndSize(center,new I(...size));
 return {yaw:on(yaw),tilt:on(tilt)};
}
// Both objects use the same chassis coordinates and transform. The PCB only
// leaves the bracket along its normal once the four bench screws are free.
function carrierPose(node,partT,frameT,board,spread,prep){
 const t=frameT,turn=Ze(t,.5,.86),move=Ze(t,.42,.89),land=Ze(t,.82,1);
 const separate=board?partT:0;
 const angle=-Math.PI/2*turn*(1-prep);
 node.rotation.set(angle,0,0);
 const pivot=new I(0,86,238);
 const at=new I(-974*move,86+231*Ze(t,.21,.43)-301.3*land,
   238-63*Ze(t,0,.21)+981*move);
 if(separate){
  at.y+=105*Ze(separate,0,.22)-(105+11.45)*Ze(separate,.78,1);
  at.x+=482*Ze(separate,.23,.77);
 }
 // The overview lifts the assembled pair in the clearance behind the cage.
 // Spread only after the lift. Blend from the bench for a partially stripped server.
 if(prep){
  const lift=new I(0,86+230*Ze(t,.21,1),238-63*Ze(t,0,.21)+(board?592:445)*spread);
  at.lerp(lift,prep);
 }
 node.position.copy(at).sub(pivot.applyQuaternion(node.quaternion));
}

// RackLab / training/sequences.js
// Adjacent operations in ONE phase of a guided lesson. Keep the actual
// procedure objects for native pivots, reverse starts and exit mid-example.
// A pass is simultaneous. Consecutive passes wait for mechanical settlement.
function sequenceStep(passes,label,text,captions,button=label){
 const first=passes[0][0];
 return {...first,label,title:label,button,text,
  demo:{kind:'sequence',passes,captions:captions??passes.map(([a])=>a.label)}};
}

const fastenerZones={
 cover:'上盖两侧',brace:'GPU 横梁',gpu:'H100 挡板',drive:'SATA 托架底部',
 fanframe:'风扇架',daughter:'PCIe 子板',riser:'转接板支架',backplane:'背板',
 side:'背板支架侧面',foot:'背板支架底部',sink:'散热器'
};
function screwZone(op){
 if(!op||op.demo||!op.key?.includes('/bolt'))return;
 const kind=op.part.split('-')[0];
 if(kind==='bpframe')return /bolt[12]$/.test(op.key)?'side':'foot';
 if(fastenerZones[kind])return kind;
}
function screwSequence(zone,ops){
 const first=ops[0],out=first.remove,n=ops.length;
 if(zone==='sink'){
  const numbers=ops.map(a=>a.key.slice(-1)).join(' → ');
  const label=(out?'松开':'锁紧')+'散热器螺钉 × '+n;
  const text='按顶面编号 '+numbers+' 逐颗操作。'+first.text.slice(first.text.indexOf('。')+1);
  return sequenceStep(ops.map(a=>[a]),label,text,undefined,'按编号依次'+(out?'松开':'锁紧'));
 }
 const name=fastenerZones[zone],verb=out?'卸下':'装回';
 const label=verb+(/^[A-Z]/.test(name)?' ':'')+name+'螺钉 × '+n;
 const sample='示范 · '+first.label;
 const rest=zone==='brace'?'同侧另一颗与对侧两颗同步操作':n===2?ops[1].label:'其余 '+(n-1)+' 颗同步'+(out?'旋出':'旋入');
 const notice=zone==='drive'&&!out?'复查螺头没有高出导轨。':'';
 return sequenceStep([[first],ops.slice(1)],label,first.text+'随后自动'+verb+'其余 '+(n-1)+' 颗。'+notice,
  [sample,rest],'示范并'+verb+' '+n+' 颗螺钉');
}

// Match exact runs of joint keys, not translated labels or numeric procedure
// indices. Never group across another component, a task split or a bank demo.
const lessonRuns={
 cover:[
  ['release track','按住双钮，向机尾滑开','同时按住两个按钮，平推上盖。锁舌滑出固定边后松手，遇阻先检查两侧螺钉和按钮。'],
  ['track release','推回上盖并检查双扣']
 ],
 gpu:[
  ['clip plug','解锁并拔出 H100 供电线'],
  ['plug clip','插回 H100 供电线并检查锁舌'],
  ['blankInA blankBoltA blankInB blankBoltB','装好两块补位挡板','先示范后窗 A。定位舌入槽，压平折耳，用原螺钉固定。后窗 B 同理，确认两块都不松动。'],
  ['blankBoltB blankB blankBoltA blankA','拆下两块补位挡板','先扶住 B 挡板，卸下原螺钉，再向上提离导槽。随后同样取下 A 挡板，按孔位保留螺钉。'],
  ['seat depth','垂直插回 H100 并检查深度']
 ],
 dimm:[
  ['rear front','打开内存两端卡扣','先向外翻开机尾侧白扣，再打开机头侧。确认两端完全释放后才能拔出内存。','锁定内存两端卡扣','依次扣住两端侧槽。确认卡扣等高，金手指均匀入槽。']
 ],
 drive:[
  ['release handle','释放并打开托架把手'],
  ['retainer1 retainer-1','掰开 U.2 托架的两枚蓝色卡扣','托住盘体，先操作左轨把手端，再操作接口端。捏住蓝色卡扣的斜纹端向外掰，让锁销退出侧孔。不要掰金属导轨。'],
  ['retainer-1 retainer1','扣回 U.2 托架的两枚蓝色卡扣','托稳盘体，先对准接口端侧孔，再对准把手端。逐个向内按回卡扣，检查两枚蓝色拨片贴合导轨。'],
  ['handle release','压合把手并检查锁定']
 ],
 fan:[['release grip','捏住释放片，提离风扇座'],['seat release','放回风扇并检查锁片']],
 nic:[['tab plug','拉环解锁并拔出 OSFP 插头'],
  ['blankIn blankBolt','装入并固定 S6 空槽挡板'],['blankBolt blank','卸下 S6 空槽挡板']],
 ocp:[
  ['tab1 plug1 bail1 optic1 tab2 plug2 bail2 optic2','拔下两路光纤和光模块','确认本端和对端光源都已关闭，勿直视光口或光纤端面。先按住 P1 双工 LC 弹片，握壳直拔，套上防尘帽。再翻开拉环抽出 SFP28 模块。P2 同理。'],
  ['bail2 cage2 jack2 bail1 cage1 jack1','装回两路光模块和光纤','核对原端口与 850 nm 多模规格。先将 P2 拉环合上，标签朝上推入光模块至锁紧。确认端面清洁，按原极性接回双工 LC。P1 同理。']
 ],
 riser:[
  ['tab1 plug1 tab2 plug2','断开 LAN1、LAN2 网线','按下 LAN1 插头弹片，握住插头直拔，勿拉线身。再用同样方法拔下 LAN2，按原端口标记。'],
  ['jack2 jack1','接回 LAN2、LAN1 网线','核对线签，先接回 LAN2，再接回 LAN1。让弹片对准缺口，推至卡住，轻拉确认。'],
  ['com vga','断开 COM 和 VGA 短线'],['vga com','接回 VGA 和 COM 短线']
 ],
 psu:[['handle release','提起拉环并按住电源释放片',undefined,'检查锁定并收回拉环']],
 battery:[['press check','按下弹片侧边缘并复核极性']]
};
function orderedSequence(ops,label,text){
 const passes=[];
 for(const op of ops){
  // A final visual check shares the movement's caption and camera. Do not
  // advance the operator to a separate frame with no physical action.
  if(passes.length&&!op.move&&!Object.keys(op.flags).length)passes.at(-1).push(op);
  else passes.push([op]);
 }
 return sequenceStep(passes,label,text??ops.map(op=>op.text).join(''));
}

function cableRun(a){
 if(!a||a.demo)return;
 if(lowerLeads.includes(a.part))return 'under';
 if(aiomLeads.includes(a.part))return 'aiom';
 if(captiveFanIds.includes(a.part))return 'tails';
 if(['wire-41','wire-42','wire-43'].includes(a.part))return a.part;
}
function cableSequence(run,ops){
 const out=ops[0].remove,verb=out?'断开':'接回';
 const [name,text]={
  under:['子板底面线 '+(out?'09、10':'10、09'),
   '请同伴始终水平托稳子板。09 对应 P2-PCIe5A_VPP 与 S6 A，10 对应 P2-PCIe5B 与 S6 B。'+
   (out?'先 09 后 10。每根先拔子板端，再拔主板端，先拉紧拉带再握壳直退。':'先 10 后 09。每根先接主板端，再从板底垂直插紧，拉带留在外侧。')],
  aiom:['AIOM 信号线 '+(out?'19、20':'20、19'),
   '移走 PCIe 子板后才能操作下方的排线。19 对应 P1-PCIe5A_VPP 与 JMCIO-RA1，20 对应 P1-PCIe5B 与 JMCIO-RA2。'+
   (out?'各端先拉紧拉带，再握壳拔出。先拔 RA 端，再拔 P1 端。':'理顺排线，依次接回 P1 端和 RA 端，确认卡齿扣住。')],
  tails:['FAN9 和 FAN10 引线',out?'确认风扇停转，分别握住插壳垂直拔出。引线另一端留在散热器上。':'核对 FAN10、FAN9 的导向筋，分别垂直压入，检查线缆避开叶轮。'],
  'wire-41':['41 号 SATA 线',out?'从背板端开始，再到主板端。每端按住锁片、握壳拔出，最后移走线束。':'按原路径放回线束。先插主板端，再插背板端，两端都要确认锁片回弹。'],
  'wire-42':['42 号前面板排线',ops.map(op=>op.text).join('')],
  'wire-43':['43 号待机供电线',ops.map(op=>op.text).join('')]
 }[run];
 return orderedSequence(ops,verb+(run==='under'?'':' ')+name,text);
}
function compactOperations(steps){
 const result=[];
 for(let i=0;i<steps.length;){
  const first=steps[i],zone=screwZone(first),cable=cableRun(first);
  if(zone||cable){
   let j=i+1;
   while(j<steps.length&&steps[j].remove===first.remove&&
    (zone?steps[j].part===first.part&&screwZone(steps[j])===zone:cableRun(steps[j])===cable))j++;
   const ops=steps.slice(i,j);
   result.push(ops.length===1?first:zone?screwSequence(zone,ops):cableSequence(cable,ops));i=j;continue;
  }
  let match;
  if(!first.demo)for(const [pattern,label,text,back,backText] of lessonRuns[first.part.split('-')[0]]??[]){
   const keys=pattern.split(' '),ops=steps.slice(i,i+keys.length);
   if(keys.every((key,n)=>ops[n]?.part===first.part&&!ops[n].demo&&ops[n].remove===first.remove&&ops[n].key?.endsWith('/'+key))){
    match=orderedSequence(ops,first.remove?label:back??label,first.remove?text:backText??text);
    i+=keys.length;break;
   }
  }
  if(match)result.push(match);
  else{result.push(first);i++}
 }
 return result;
}

// RackLab / training/course.js
for(let i=1;i<=24;i++)memoryOps(i);
for(let i=1;i<=2;i++)sp5Ops(i);
networkOps();
blankOps();
const An=[];
// Tasks share the same live parts, pivots and prerequisite checks as free exploration.
const lessons=new Map();
function lesson(id,name,part,detail,steps,initial={}){
 lessons.set(id,{id,name,part,detail,steps,initial});
}
function cycle(ids){
 return [...ids.flatMap(id=>splitOps(id)),...ids.slice().reverse().flatMap(id=>splitOps(id,false))];
}
function inside(...ids){return [...safety,...cycle(['cover-1',...ids])]}
function outside(id){return [...safety,...procedures.get(id).ops]}
const bridgeSet=Array.from({length:12},(_,i)=>'bridge-'+(i+1));
lesson('gpu','更换 H100','gpu-1','横梁、三片 NVLink 桥与 16 针供电',inside('brace-1',...bridgeSet.slice(0,3),'gpu-1'));
lesson('u2','更换 U.2 SSD','drive-1','00 号盘位 · 免工具侧扣与定位柱',outside('drive-1'));
lesson('paste','更换导热硅脂','sink-1','CPU 1 · 保持 SP5 压框锁紧',inside('sink-1'));
lesson('memory','更换 DDR5 内存','dimm-11','双端锁扣、缺口与插槽复核',inside('dimm-11'));
lesson('fan','更换风扇','fan-1','两侧释放片与底部盲插接口',inside('fan-1'));
lesson('sata','更换 SATA SSD','drive-21','20 号盘位 · 托架底部四颗螺钉',outside('drive-21'));
lesson('front','拆装前进风网罩',intakeIds.at(-1),'左、中、右三片网罩和各自的弹片',[...safety,...cycle(intakeIds)]);
// Backplane replacement withdraws complete carriers. Keep the disks, blanking
// inserts and their fasteners attached throughout the service procedure.
function backplaneLesson(){
 const out=[...safety],back=[];
 function add(id){
  const pr=procedures.get(id),tray=id.startsWith('drive-');
  const last=tray?pr.ops.findIndex(a=>a.key===id+'/bench')+1:pr.split;
  const from=tray?pr.ops.findLastIndex(a=>a.key===id+'/bench'):pr.split;
  out.push(...pr.ops.slice(0,last));
  back.unshift(...pr.ops.slice(from));
 }
 ['cover-1',...frontTrays,...fanFrameModules,...fanLoomIds,fanFrameId,'wire-41'].forEach(add);
 for(const end of bpEnds.values()){
  out.push(...end.out);back.unshift(...end.back);
 }
 [frontFrameId,frontBoardId].forEach(add);
 lesson('backplane','更换硬盘背板',frontBoardId,'整架退盘、断开背板端、取出支架并分离背板',[...out,...back]);
}
backplaneLesson();
lesson('nic','更换 ConnectX-7','nic-1','S6 单口网卡与 OSFP 直连铜缆',inside('nic-1'));
lesson('ocp','更换 OCP 光纤网卡','ocp-1','双芯 LC、两只 SFP28 模块与 AIOM 卡',outside('ocp-1'));
lesson('blank','拆装 PCIe 空槽挡板','blank-1','S5 后窗 · 定位舌、折耳与固定螺钉',inside('blank-1'));
lesson('cpu','更换 EPYC 处理器','cpu-1','散热器、压框、载架与 SP5 插座',inside('sink-1','cpu-1'));
lesson('psu','更换电源模块','psu-1','断电后操作释放扣与助拔把手',outside('psu-1'));
lesson('lid','拆装机箱上盖','cover-1','侧面螺钉、双按钮和滑动锁舌',inside());
// The two S6 leads stay attached until the daughterboard is supported.
// Each card-end operation belongs to the numbered Y lead and updates the GPU's
// existing shared cursor. The two lower 8-pin heads are handled after access.
function cableLesson(){
 const out=[...safety],back=[];
 const pair=(remove,restore)=>{out.push(...remove);back.unshift(...restore)};
 const part=id=>pair(splitOps(id),splitOps(id,false));
 const riser=procedures.get('riser-1').ops,board=procedures.get('daughter-1').ops;
 pair(riser.slice(0,4),riser.slice(20));
 part('cover-1');part('brace-1');bridgeSet.forEach(part);
 for(const id of yLeads)pair(splitOps(id).slice(0,2),splitOps(id,false).slice(-2));
 for(const id of yLeads){
  const gpu=harness[+id.slice(5)-1].device;
  pair(splitOps(gpu).slice(2),splitOps(gpu,false).slice(0,-2));
 }
 part('nic-1');upperLeads.forEach(part);
 pair(board.slice(0,6),board.slice(9));
 lowerLeads.forEach(part);
 pair([board[6]],board.slice(7,9));
 aiomLeads.forEach(part);
 pair([riser[4],{...riser[5],nextIndex:18}],riser.slice(18,20));
 for(const id of yLeads)pair(splitOps(id).slice(2),splitOps(id,false).slice(0,-2));
 fanLoomIds.map(fanLoomFan).forEach(part);fanLoomIds.forEach(part);
 captiveFanIds.forEach(part);
 ['wire-41','wire-42',...bpFeeds.map(h=>h.id)].forEach(part);
 lesson('wiring','拆装机内线缆','wire-19','43 根线缆分组示范，含 Y 线分支与风扇盲插座',[...out,...back]);
 lessons.get('wiring').split=out.length;
}
cableLesson();
addBoardLessons();
const assembly=['fan-1','brace-1',...bridgeSet.slice(0,3),'gpu-1','nic-1','ocp-1','dimm-11','sink-1','cpu-1','drive-1','drive-21','psu-1'];
lesson('all','整机综合拆装','main-1','多类硬件、线缆、U.2 侧扣和 SATA 底部螺钉',inside(...assembly));
for(const item of lessons.values()){
 const {steps,id,part}=item;
 item.split??=steps.findIndex(a=>
   a.part===(id==='all'?'psu-1':part)&&a.remove===false);
 if(item.split<1)throw Error('Invalid task boundary '+id);
 // Keep the original phase boundary even when a group spans many parts.
 const out=compactLesson(steps.slice(0,item.split)),back=compactLesson(steps.slice(item.split));
 item.steps=[...out,...back];item.split=out.length;
}
An.push(...lessons.get('all').steps);
function taskTitle(s){
 const name=lessons.get(s.lesson)?.name||'拆装训练';
 return name+({out:' · 拆卸',back:' · 安装'}[s.phase]||'');
}
function lessonState(task,phase,keep){
 const {steps,split,id}=task;
 const start=phase==='back'?split:0,end=phase==='out'?split:steps.length;
 // Check the old sequence before the longer installation replaces it.
 const continuing=keep&&re.lesson===id&&re.phase==='out'&&!Th();
 An.splice(0,An.length,...steps.slice(start,end));
 let x={...Na(),flags:{},cursor:{},removed:new Set(),...task.initial};
 if(continuing)x={...x,cursor:re.cursor,flags:re.flags,removed:re.removed,rack:re.rack,extended:re.extended,railStage:re.railStage};
 else for(let i=0;i<start;i++)Object.assign(x,operate(x,steps[i]));
 return {...x,lesson:id,phase,step:0,selected:An[0].part};
}

// RackLab / model/inner.js
// AS-4125GS-TNRT included 4U kit MCP-290-00057-0N. Figs. 2-1, 2-2, 2-5 in MNL-2614.
// Distances are illustrative, in mm. The server front is +Z. L/R are read from the front.
function buildInnerSlides(parent) {
  const sides = [-1,1], bySide = {}, tau = Math.PI*2;
  const stations = [333,183,59,-88,-151,-253], holes = [225,41], faces = [221.4,220.95];
  const travel = 8, offset = 52, height = 89, hingeZ = -51, hingeY = -9, throwAngle = .125;
  const zinc = kt(0xc8d1d8,.59,.34), edge = kt(0xe3e7e9,.59,.34), satin = kt(0x9faebc,.59,.34);
  const shadow = kt(0x51606f,.59,.34), inset = kt(0x242d35,.59,.34), spring = kt(0x8798ab,.59,.34);
  const cap = kt(0x272c33,.12,.56), dark = kt(0x141b22,.12,.56);
  const moving = (p,x,y,z) => {const n = Xe(p,x,y,z); n.userData.joint = true; return n};
  const turn = (p,d,mat,x,y,z,profile,steps=24) =>
    sl(p,new $r(profile.map(v => new it(...v)),steps),mat,d*x,y,z).rotation.z = -d*Math.PI/2;
  const ring = (p,d,mat,x,y,z,r,inside,t) =>
    turn(p,d,mat,x,y,z,[[r-.14,0],[r,.1],[r,t-.11],[r-.14,t],[inside,t],[inside,0],[r-.14,0]],20);
  const outline = (path,pts) => {
    for (let i=0;i<pts.length;i++) i ? path.lineTo(...pts[i]) : path.moveTo(...pts[i]);
    path.closePath(); return path;
  };
  function rounded(s,u,v,w,h,b) {
    const l=u-w/2,r=u+w/2,a=v-h/2,t=v+h/2,q=new Gs();
    q.moveTo(l+b,a); q.lineTo(r-b,a); q.quadraticCurveTo(r,a,r,a+b);
    q.lineTo(r,t-b); q.quadraticCurveTo(r,t,r-b,t); q.lineTo(l+b,t);
    q.quadraticCurveTo(l,t,l,t-b); q.lineTo(l,a+b); q.quadraticCurveTo(l,a,l+b,a);
    q.closePath(); s.holes.push(q);
  }
  function bore(s,u,v,r) {
    const q = new Gs(); q.absarc(u,v,r,0,tau,false); s.holes.push(q);
  }
  // A single punched strip, including the two unused windows near its rear.
  const web = outline(new Zs(),[[-316,-15.36],[-314.72,-16.64],[344.6,-16.64],[344.6,16.64],
    [-314.72,16.64],[-316,15.36]]);
  for (const z of [...stations,-228]) for (const k of sides) rounded(web,z+4.4,k*11.5,10.8,8.5,.78);
  for (const z of [319.8,41,-57,-91,-251.4,-271.8,225]) bore(web,z,0,holes.includes(z)?4.54:4.18);
  for (const [z,y,w,h] of [[311.4,0,2.7,2.7],[61,0,6.4,3.55],[2,6.38,14.2,4.1],
       [-177.4,5.85,10.7,4.25],[234.6,0,5.7,6.3],[333.4,0,8.68,8.8]]) rounded(web,z,y,w,h,1.05);
  const webGeo = new vs(web,{depth:1.46,bevelEnabled:false,curveSegments:12});
  const coords=webGeo.attributes.position, uv=webGeo.attributes.uv;
  for (let j=0;j<coords.count;j++) uv.setXY(j,(coords.getX(j)+316)/660.6,(coords.getY(j)+16.64)/33.28);
  const finish=Js(660.6,33.28,5,(ctx)=>{
    const g=ctx.createLinearGradient(0,2,657,29);
    for(const [p,c] of [[0,'#b4bfc8'],[.18,'#cdd4db'],[.42,'#b7c4ce'],[.7,'#d5dce1'],[1,'#bac5ce']])g.addColorStop(p,c);
    ctx.fillStyle=g;ctx.fillRect(0,0,661,34);
    for(let i=1;i<1320;i++){
      ctx.fillStyle=i%2?'#2738450b':'#ffffff1a';
      ctx.fillRect((i*187.373)%693-30,(i*12.59)%33.28,2+(i*17.39)%33,.09+(i%4)*.043);
    }
    // The dark sheared edge and the bright burnished lip follow the real cut paths.
    const roll=ctx.createLinearGradient(0,0,0,33.28);
    for(const [v,c] of [[0,'#1b2d3c8c'],[.037,'#43526340'],[.13,'#23364600'],[.87,'#23364600'],[.97,'#43526335'],[1,'#243747a1']])
      roll.addColorStop(v,c);
    ctx.fillStyle=roll;ctx.fillRect(0,0,661,33.28);
    for(const hole of web.holes){
      const points=hole.getPoints(8);ctx.beginPath();
      points.forEach(({x,y},j)=>j?ctx.lineTo(x+316,16.64-y):ctx.moveTo(x+316,16.64-y));ctx.closePath();
      ctx.save();ctx.translate(0,.32);ctx.lineWidth=.94;ctx.strokeStyle='#ffffffac';ctx.stroke();ctx.restore();
      ctx.strokeStyle='#405369ce';ctx.lineWidth=.69;ctx.stroke();
    }
  },.59,.34);
  // Handed label from the 4U rail. Keep both pictograms upright when viewed from the outside.
  function decal(d) {
    const panel = Ks(88,33,9,g=>{
      const ink='#181d22', gold='#f4ca27', white='#f7f6ea', red='#bd2427';
      function path(points,fill,stroke=ink,w=.45) {
        g.beginPath();for(let j=0;j<points.length;j++)j?g.lineTo(...points[j]):g.moveTo(...points[j]);
        if(fill){g.closePath();g.fillStyle=fill;g.fill()}
        if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
      }
      function rect(x,y,w,h,r,fill){
        g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();
      }
      function word(text,x,y,w,font){
        g.fillStyle=ink;g.font=font+' Arial,sans-serif';g.textAlign='center';g.fillText(text,x,y,w);
      }
      g.lineJoin='round';g.lineCap='round';
      rect(.08,.08,87.84,32.84,1.9,ink);
      const a=d>0?1:48.5,b=d>0?40:10.5;
      rect(a,1,38.5,31,1.34,gold);rect(b,1,37.5,31,1.34,gold);
      rect(d>0?78:1,1,9,31,1.34,gold);
      word(d>0?'R':'L',d>0?82.5:5.5,19.4,7.8,'bold 9px');
      g.save();g.translate(a,0);
      path([[2.1,14.6],[9.2,2.7],[16.3,14.6]],red,ink,.75);
      word('!',9.2,13,4.4,'bold 8.2px');
      path([[18,7.7],[28,4],[35,7.7],[25,11.6]],white);
      path([[18,7.7],[25,11.6],[25,14.3],[18,10.4]],'#99a0a5');
      path([[25,11.6],[35,7.7],[35,10.4],[25,14.3]],white);
      for(const k of [-1,1]){
        const x=26.6+8.6*k;
        g.beginPath();g.arc(x,4.4,1.65,0,tau);g.fillStyle=white;g.fill();g.stroke();
        path([[x-1.55,15.6],[x-1.55,8.8],[x-2,7.3],[x-1.1,6.3],[x+.97,6.3],
          [x+1.47,7.35],[x+1.47,15.6]],white);
        path([[x,8.4],[x-k*1.2,10.2],[x-k*3.3,10.3]],null,ink,.75);
      }
      word('CAUTION!',19.25,21.45,35,'bold 5.65px');
      word('Heavy chassis. Use a lift',19.25,25.75,35,'bold 2.73px');
      word('and adequate assistance.',19.25,29.35,35,'bold 2.73px');
      g.restore();
      g.save();g.translate(b,0);
      if(d<0){g.translate(37.5,0);g.scale(-1,1)}
      path([[1.7,14.2],[30.5,2.2],[35.5,4.5],[6.8,16.6]],white);
      path([[6.8,16.6],[35.5,4.5],[35.5,7.1],[6.8,19.4]],'#b3b8c1');
      path([[1.7,14.2],[6.8,16.6],[6.8,19.4],[1.7,16.95]],'#d2d6d8');
      path([[8.8,16.98],[32.2,7.12]],null,ink,.36);
      path([[10.6,16.18],[16.5,13.42],[21.6,11.67],[22.8,12.41],[14.9,15.72]],ink);
      path([[16.2,5.4],[16.2,10.18],[14.54,10.18],[17.6,13.3],[20.68,10.18],[19,10.18],[19,5.4]],red);
      path([[7.25,21.63],[11.89,18.15],[11.89,19.04],[19.64,15.59],[19.64,16.98],[11.89,20.52],[11.89,21.37]],red);
      g.restore();
      word('PRESS   DOWN',b+18.75,25.25,34,'bold 3.8px');
      word('then slide forward',b+18.75,29.6,33,'bold 3.05px');
    });
    panel.alphaTest=.55;
    return panel;
  }
  // 4 mm is the entire length of the countersunk screw, including the head.
  const headShape=new Zs();headShape.absarc(0,0,2.84,0,tau,false);
  const slot=[],w=.47;
  for(let j=0;j<4;j++)for(const [u,v] of [[2.42,-w],[2.42,w],[.94,w],[.64,.64],[w,.94]]){
    const c=Math.cos(j*Math.PI/2),s=Math.sin(j*Math.PI/2);slot.push([u*c-v*s,u*s+v*c]);
  }
  headShape.holes.push(outline(new Gs(),slot));
  const driveGeo=new vs(headShape,{depth:.77,curveSegments:12,bevelEnabled:false});
  // A three-turn helical crest, clockwise when the head advances into the chassis.
  const threadGeo = (()=>{
    const pos=[],indices=[],n=60;
    for(let i=0;i<=n;i++){
      const a=i*tau/22,h=-3.87+.7*i/22;
      for(const [r,k] of [[1.64,-.12],[1.96,0],[1.64,.12]])pos.push(r*Math.cos(a),h+k,-r*Math.sin(a));
      if(i<n)for(let k=0;k<2;k++){
        const j=i*3+k; indices.push(j,j+3,j+1,j+3,j+4,j+1);
      }
    }
    const m=new Ye();m.setAttribute('position',new he(pos,3));m.setIndex(indices);m.computeVertexNormals();return m;
  })();
  function screw(group,d,x,z) {
    const pivot=moving(group,d*x,0,z),body=Xe(pivot);
    body.rotation.z=-d*Math.PI/2;
    const section=[[0,-4],[1.48,-4],[1.66,-3.83],[1.66,-1.98],[1.96,-1.81],[3.9,-.16],
      [3.9,-.06],[3.78,0],[2.84,0],[2.84,-.78],[0,-.78]];
    sl(body,new $r(section.map(p=>new it(...p)),24),zinc,0,0,0);
    sl(body,threadGeo,satin,0,0,0);
    sl(body,driveGeo,edge,0,-.77,0).rotation.x=-Math.PI/2;
    yt(body,inset,0,-.8,0,2.72,.06,'y',20);
    return pivot;
  }
  for(const d of sides) {
    const base=moving(parent,0,height,0), rail=moving(base,0,0,0);
    base.name=d>0?'inner-slide-R':'inner-slide-L'; rail.name=base.name+'/runner';
    const fixed=Xe(base);
    // A pierced, lanced hook. Its rearward lip enters the opening first.
    // The rail then slides +Z, trapping the web under the overhanging lip.
    for(const z of stations)for(const k of sides){
      const y=k*11.5;
      const bend=[[218.5,.46],[220.74,.46],[221.12,.38],[221.51,.12],[221.75,-.25],
        [221.84,-.68],[221.84,-2],[220.82,-2],[220.82,-.91],[220.7,-.67],[220.5,-.55],[218.5,-.55]];
      netSheet(fixed,satin,0,y,z,bend.map(([x,u])=>[d*x,u]),[],[],7.24,'y');
      netSheet(fixed,zinc,d*221.33,y,z,[[-2,-3.62],[-5.74,-3.62],[-6.45,-3.18],
        [-7.2,-2.19],[-7.2,2.19],[-6.45,3.18],[-5.74,3.62],[-2,3.62]],[],[],1.02,'x');
      C(fixed,edge,d*221.86,y,z-1.18,.055,6.9,.48);
    }
    for(const z of holes)turn(fixed,d,shadow,216.72,0,z,[[2.1,0],[2.1,1.77],[1.99,1.77],[1.99,0],[2.1,0]]);
    sl(rail,webGeo,finish,d*219.75+.73,0,0).rotation.y=-Math.PI/2;
    // Roll formed races. Open ends and two return bends remain visible in section.
    for(const k of sides) {
      const fold=[[219.02,16.64],[219.13,17.38],[219.46,17.94],[219.93,18.47],[220.48,18.8],
        [221.06,18.97],[221.64,19],[222.14,18.92],[222.74,18.63],[222.43,17.51],
        [221.89,17.68],[221.44,17.69],[220.98,17.58],[220.65,17.32],[220.48,16.96],[220.48,16.64]];
      netSheet(rail,zinc,0,0,15.1,fold.map(([x,y])=>[d*x,k*y]),[],[],659);
      C(rail,satin,d*222.52,k*18.02,15.1,.21,.98,658.9).rotation.z=-d*k*.26;
      C(rail,edge,d*220.53,k*16.58,15.1,.08,.16,658.9);
      for(const z of [...stations,-228]){
        ring(rail,d,satin,220.48,k*11.5,z-3.65,1.47,.82,.26);
        yt(rail,shadow,d*220.53,k*11.5,z-3.65,.82,.1,'x',12);
      }
    }
    // End bumper, stop tongue and embossed orientation mark.
    C(rail,cap,d*220.83,0,346.25,3.5,37.92,3.5,.62);
    C(rail,dark,d*222.585,0,346,.14,31.8,1.58,.065);
    for(const k of sides)C(rail,shadow,d*222.59,k*15.62,346,.16,1.28,1.34);
    for(const [z,y,wid,h] of [[333.4,0,8.68,8.8],[2,6.38,14.2,4.1],[-177.4,5.85,10.7,4.25]]){
      const lip=[[219.02,-.5],[220.48,-.5],[221.91,-.31],[221.91,.32],[221.55,.47],[220.87,.47],[220.87,-.24],[219.02,-.4]];
      netSheet(rail,zinc,0,y,z,lip.map(([x,u])=>[d*x,wid*u]),[],[],h-.78,'y');
    }
    const mark=Ks(52,7,12,g=>{
      g.textAlign='center';g.textBaseline='middle';g.font='bold 5.38px Arial,sans-serif';
      for(const [off,c] of [[.32,'#f3f6f9'],[0,'#526372']]){
        g.fillStyle=c;g.fillText(d>0?'←  FRONT     R':'L     FRONT  →',26,3.5+off,51);
      }
    });
    mark.alphaTest=.32;
    Wr(rail,mark,d*220.55,0,270.5,52,7).rotation.y=d*Math.PI/2;
    Wr(rail,decal(d),d*220.545,0,118,88,33).rotation.y=d*Math.PI/2;
    // Front retainer with two pressed reinforcing beads. Leave the hook windows free.
    const plate=outline(new Zs(),[[186,-6.18],[193,-6.18],[193,-10.92],[230.05,-10.92],[231.6,-9.3],
      [231.6,9.3],[230.05,10.92],[193,10.92],[193,6.18],[186,6.18]]);
    bore(plate,225,0,4.54);
    sl(rail,new vs(plate,{depth:.86,bevelEnabled:false,curveSegments:6}),satin,d*220.91+.43,0,0).rotation.y=-Math.PI/2;
    C(rail,spring,d*220.93,0,233.1,.86,5.32,3.02,.36);
    for(const k of sides){
      C(rail,shadow,d*221.35,k*7.34,205.78,.12,1.83,23.18,.055);
      C(rail,zinc,d*221.62,k*7.34,205.78,.54,1.46,22.92,.26);
      ring(rail,d,shadow,221.34,k*7.09,224.1,2.31,1.46,.35);
      yt(rail,zinc,d*221.62,k*7.09,224.1,1.47,.53,'x',14);
    }
    // Recesses match the head at both sheet thicknesses.
    const bolts = holes.map((z,j)=>{
      const x=faces[j],h=x-219.02;
      // A formed seat supports the runner on the sidewall under clamping load.
      turn(rail,d,satin,218.51,0,z,[[4.19,0],[4.76,.14],[5.27,.51],[2.12,.51],[2.12,0],[4.19,0]]);
      turn(rail,d,satin,x,0,z,[[4.54,-h],[4.54,-.13],[4.42,-.04],[4.08,-.04],
        [2.12,-1.85],[2.12,-h],[4.54,-h]]);
      const bolt=screw(rail,d,x,z);bolt.userData.control=slideKey(d,'bolt'+(j+1));return bolt;
    });
    // Downward actuation on both sides. The pin stays fixed in the runner.
    const lever=moving(rail,0,hingeY,hingeZ);
    lever.name=base.name+'/release';
    const blade=[[-19.6,-4.64],[-19.6,1.45],[-18.9,2.8],[-16.55,4.12],[9,5.91],
      [27.2,6.56],[27.2,9.61],[42.24,9.61],[42.24,11.1],[44.4,11.53],[68.5,10.43],
      [75.06,9.84],[75.93,9.25],[75.93,7.6],[75.37,7.04],[69.88,6.51],[37.2,3.1],
      [37.2,6.28],[34.88,6.28],[34.88,2.51],[11.38,-2.95],[-10.36,-5.42],[-10.36,-4.64]];
    netSheet(lever,spring,d*221.61,0,0,blade,[],[[0,0,3.08],[-15.1,.07,1.05],[48.4,7.34,1.03],[59.6,8.29,1.01]],.94,'x');
    const landing=[[49.4,5.2],[66.16,6.94],[68.02,7.64],[68.02,9.47],[66.86,10.14],[49.4,10.65],
      [49.4,9.47],[59.6,9.47],[60.96,9.05],[60.96,7.38],[59.6,6.89],[49.4,6.19]];
    netSheet(lever,zinc,d*222.27,0,0,landing,[],[],.38,'x');
    for(const [u,v] of [[-15.1,.07],[48.4,7.34],[59.6,8.29]])ring(lever,d,zinc,222.08,v,u,1.52,1.03,.29);
    yt(rail,satin,d*221.29,hingeY,hingeZ,3,1.62,'x',22);
    ring(rail,d,zinc,222.1,hingeY,hingeZ,4.15,2.58,.55);
    yt(rail,shadow,d*222.27,hingeY,hingeZ,2.6,.33,'x',22);
    yt(rail,zinc,d*222.35,hingeY,hingeZ,1.4,.43,'x',18);
    // Profile of the return spring behind the lever.
    const strip=[[-67,-14.86],[-47.6,-14.56],[-32.2,-12.58],[-20.3,-9.53],[-12.6,-6.69],
      [-10.28,-5.13],[-10.82,-4.42],[-13.25,-5.81],[-20.96,-8.65],[-32.4,-11.6],[-47.8,-13.63],[-67,-13.92]];
    netSheet(rail,shadow,d*220.85,0,0,strip,[],[],.54,'x');
    bySide[d]={base,rail,lever,bolts};
    Fo(base);
  }
  function pose(side,align,slide,bolt1,bolt2,release) {
    const {rail,lever,bolts}=bySide[side];
    const unit=t=>Math.min(1,Math.max(0,t||0));
    rail.position.set(side*offset*(1-unit(align)),0,travel*(unit(slide)-1));
    lever.rotation.x=throwAngle*unit(release);
    for(let j=0;j<2;j++){
      const t=unit(j?bolt2:bolt1), b=bolts[j];
      b.visible=t>0;
      // Present the screw along its axis, then engage a 0.7 mm pitch thread.
      const u=Math.max(0,(t-.44)/.56), depth=j?1.55:1.1;
      b.position.x=side*(faces[j]+13*Math.max(0,1-t/.44)+depth*(1-u));
      b.rotation.x=side*(.28-(depth/.7)*tau*u);
    }
  }
  pose.nodes=bySide;
  pose.points=side=>{
    const {rail,lever,bolts}=bySide[side], dx=rail.position.x, dz=rail.position.z;
    const point=(x,y,z)=>[side*x+dx,height+y,z+dz];
    const screwPoint=j=>point(bolts[j].visible?Math.abs(bolts[j].position.x):faces[j],0,holes[j]);
    const a=lever.rotation.x,c=Math.cos(a),s=Math.sin(a);
    return {
      align:point(220.54,11.5,63.4),slide:point(220.54,0,118),center:point(220.54,0,16),
      front:point(222.58,0,348),rear:point(220.48,0,-316),engraving:point(220.56,0,270.5),
      bolt1:screwPoint(0),bolt2:screwPoint(1),pivot:point(222.65,hingeY,hingeZ),
      release:point(222.46,hingeY+8.4*c-61*s,hingeZ+8.4*s+61*c),
      hooks:stations.flatMap(z=>sides.map(k=>[side*221.84,height+k*11.5,z-3.6]))
    };
  };
  for(const d of sides)pose(d,0,0,0,0,0);
  return pose;
}

// RackLab / model/outer.js
// AS-4125GS-TNRT • supplied 4U slides MCP-290-00057-0N • MNL-2614 figs. 2-3/4.
// Millimetres. The post faces, not the outside of the cabinet, define depth.
// Dimensions of the formed parts and the service stroke are illustrative.
function buildOuterSlides(parent) {
  const D=[-1,1], parts={}, height=89, holeX=232.55, pitch=22.225, lift=3.7;
  const frontFace=350,rearFace=-420,step=96.9,stroke=370, pivot=-263;
  const steel=kt(0xbac7d2,.59,.34),satin=kt(0x94a7b8,.59,.34),silver=kt(0xd9e1e7,.59,.34);
  const cool=kt(0x74879a,.59,.34),edge=kt(0xe7edf0,.59,.34),shade=kt(0x495968,.59,.34);
  const dark=kt(0x252d36,.14,.54),poly=kt(0x11171c,.14,.54),pad=kt(0xf1c13a,.14,.54);
  const moving=(p,name,x=0,y=0,z=0)=>{
    const g=Xe(p,x,y,z);g.name=name;g.userData.joint=true;return g;
  };
  const outline=(q,loop)=>{
    loop.forEach((v,i)=>i?q.lineTo(...v):q.moveTo(...v));q.closePath();return q;
  };
  const rounded=(q,u,v,w,h,b)=>{
    const l=u-w/2,r=u+w/2,a=v-h/2,t=v+h/2;
    q.moveTo(l+b,a);q.lineTo(r-b,a);q.quadraticCurveTo(r,a,r,a+b);
    q.lineTo(r,t-b);q.quadraticCurveTo(r,t,r-b,t);q.lineTo(l+b,t);
    q.quadraticCurveTo(l,t,l,t-b);q.lineTo(l,a+b);q.quadraticCurveTo(l,a,l+b,a);q.closePath();
    return q;
  };
  // Slotted sheet in the YZ plane. Mount every plate by its midplane.
  function web(g,m,x,z,loop,depth,holes=[],circles=[]) {
    const shape=outline(new Zs(),loop);
    for(const h of holes)shape.holes.push(rounded(new Gs(),...h));
    for(const [u,v,r] of circles){
      const q=new Gs();q.absarc(u,v,r,0,2*Math.PI,false);shape.holes.push(q);
    }
    const geo=new vs(shape,{depth,bevelEnabled:false,curveSegments:5});
    const mesh=sl(g,geo,m,x+depth/2,0,z);mesh.rotation.y=-Math.PI/2;return mesh;
  }
  // Zinc finish continues over the two faces of the stamped middle web.
  // Use a single map for both hands and leave the punched edges geometric.
  const zinc=Js(658,42.1,2.5,c=>{
    const g=c.createLinearGradient(0,0,32,47);
    for(const [t,col] of [[0,'#a4b3c1'],[.16,'#c5d0db'],[.37,'#b7c4cf'],
      [.6,'#c1ced7'],[.81,'#b7c6d1'],[1,'#a8b7c4']])g.addColorStop(t,col);
    c.fillStyle=g;c.fillRect(0,0,659,43);
    for(let j=0;j<2100;j++){
      c.fillStyle=j%2?'rgba(39,57,78,.046)':'rgba(243,249,252,.12)';
      c.fillRect((j*197.541)%696-38,(j*12.877)%42.1,4+(j*7.01)%36,.08+(j%5)*.028);
    }
  },.59,.34);
  const applyZinc=mesh=>{
    const a=mesh.geometry.attributes;
    for(let i=0;i<a.position.count;i++)a.uv.setXY(i,(a.position.getX(i)+315)/658,(a.position.getY(i)+21.05)/42.1);
  };
  const turn=(profile,n=16)=>new $r(profile.map(p=>new it(...p)),n);
  const dome=turn([[0,0],[3.38,0],[3.62,.22],[3.62,.47],[3.44,.76],[2.78,1.06],[1.5,1.22],[0,1.25]]);
  const rivet=(p,d,x,y,z,r=1)=>{
    const m=sl(p,dome,silver,d*x,y,z);m.rotation.z=-d*Math.PI/2;m.scale.setScalar(r);
    yt(p,shade,d*(x+1.245*r),y,z,.74*r,.085*r,'x',10);
  };
  const ball=turn([[0,-1],[.5878,-.809],[.951,-.309],[.951,.309],[.5878,.809],[0,1]],8);
  // The two cages move by half the relative travel of the adjoining members.
  function bearings(g,d,inner) {
    const radius=inner?1.39:1.21, x=inner?221.37:222.16, cy=inner?20.51:24.55;
    const n=28,dz=10;
    for (const k of D) {
      const y=k*cy;
      C(g,shade,d*(x+radius*.87),y,12,.44,1.83,280);
      for(const e of D)C(g,cool,d*(x-.42),y+e*.96,12,1.4,.25,280);
      for(let j=0;j<n;j++) {
        const z=12+(j-(n-1)/2)*dz;
        sl(g,ball,edge,d*x,y,z).scale.setScalar(radius);
        C(g,satin,d*(x-.31),y,z+4.9,1.72,1.92,4.3);
      }
    }
  }
  // Silk-screen of the PUSH tab. Arrows and front-view pictograms face
  // the correct way on the two handed front brackets.
  function label(d) {
    const m=Ks(47,47,8,c=>{
      const ink='#2b3540',red='#be322c',white='#f2f3ef';
      c.lineJoin='round';c.lineCap='round';
      const line=(points,fill='',color=ink,width=.42)=>{
        c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));
        if(fill){c.closePath();c.fillStyle=fill;c.fill()}
        c.lineWidth=width;c.strokeStyle=color;c.stroke();
      };
      c.fillStyle='#b4dae1';c.fillRect(0,0,47,47);
      c.lineWidth=.41;c.strokeStyle=ink;c.strokeRect(.3,.3,46.4,46.4);
      c.save();
      if(d<0){c.translate(47,0);c.scale(-1,1)}
      line([[20,11],[40,1.6],[44.5,4.3],[24.3,14.2]],white);
      line([[24.3,14.2],[44.5,4.3],[44.5,16.3],[24.3,26.5]],'#a4b1b9');
      line([[20,11],[24.3,14.2],[24.3,26.5],[20,22.7]],white);
      for(const u of [5.3,7,14.8])line([[25.2,u+9.6],[43.8,u+.3]],'',ink,.37);
      for(const u of [12.9,21.2]){
        line([[19.72,u],[22.1,u+1.5],[22.1,u+3.7],[19.72,u+2.2]],ink);
        line([[13,u+1.2],[17.1,u-1],[17.1,u-2.6],[20,u-.8],[17.1,u+3.3],
          [17.1,u+1.8],[13,u+4.05]],red,ink,.31);
      }
      c.restore();
      c.font='bold 3.35px Arial,sans-serif';c.fillStyle=ink;c.textAlign='center';
      c.fillText('PUSH',d>0?7.3:39.7,20.1,10.6);
      for(const a of D){
        c.save();c.translate(23.5,0);c.scale(a,1);
        line([[.6,28.5],[21.7,28.5],[21.7,45.4],[.6,45.4]],white);
        line([[13.9,28.8],[20.5,28.8],[20.5,45.2],[13.9,45.2]],'#70808d');
        for(let j=0;j<4;j++){
          c.fillStyle=ink;c.fillRect(15,29.58+j*4,2.1,2.1);
          c.fillStyle='#cfdee3';c.fillRect(18.4,29.58+j*4,1.2,2.1);
        }
        line([[2,42],[13.55,33.3],[13.55,37.45],[2,45]],'#a5b2bc');
        line([[4,32],[9.6,32],[9.6,30.5],[12.5,33.2],[9.6,35.7],[9.6,34.4],[4,34.4]],red,ink,.34);
        c.restore();
      }
    });
    return m;
  }
  // One hooked post flange. The vertical clearance at insertion is different
  // from the small clearance of the stem resting on the bottom of the hole.
  function shoe(g,d,end) {
    const face=end>0?frontFace:rearFace;
    const z=t=>face+end*t;
    const plate=[[225.05,-41],[227.05,-43],[238.45,-43],[239.65,-41.8],[239.65,27.35],
      [238.35,28.65],[226.35,28.65],[225.05,27.35]];
    const punched=D.map(k=>[d*holeX,k*pitch-2.18,8.18,6.6]);
    const bores=D.map(k=>[d*holeX,k*6.35,2.93]);
    bores.push([d*232.55,-37.9,2.52]);
    netSheet(g,steel,0,0,z(-3.49),plate.map(([x,y])=>[d*x,y]),punched,bores,1.42);
    // The fold behind the face, a hemmed window and two tapered reinforcing ribs.
    const wing=[[-4.2,28.65],[-69.2,28.65],[-71.4,26.45],[-71.4,25.8],
      [-91,25.8],[-93,23.8],[-93,-26.4],[-88,-26.7],[-84,-27.2],[-80.2,-28.8],
      [-76.7,-31.5],[-70.2,-37.84],[-65.7,-40.82],[-60.8,-42.44],[-55.7,-43],[-4.2,-43]];
    web(g,satin,d*230.43,face,wing.map(([u,v])=>[u*end,v]),1.4,
      [[-34*end,-31.65,27.4,7.2,2.25]]);
    // Rolled lower lip follows the change of section on each punched skirt.
    const tail=wing.slice(6);
    for(let j=0;j<tail.length-1;j++){
      const [u,y]=tail[j],[v,h]=tail[j+1],l=Math.hypot(v-u,h-y);
      C(g,steel,d*228.92,(y+h)/2+.55,z((u+v)/2),2.3,1.1,l+.1).rotation.x=-Math.atan2(h-y,end*(v-u));
    }
    C(g,silver,d*228.44,28.05,z(-36.7),3.85,1.2,65);
    C(g,shade,d*232.6,.67,z(-36.35),3.02,52.5,64.3);
    C(g,steel,d*234.6,.67,z(-36.35),1.24,52.6,63.9,.55);
    for(const [u,w] of [[-9.58,10.7],[-64.1,7.9]]){
      C(g,satin,d*235.82,.67,z(u),1.2,51.9,w,.53);
      for(const k of D)rivet(g,d,236.42,14.45*k+.67,z(u),.54);
    }
    C(g,silver,d*236.02,26.08,z(-36.45),1.54,1.34,63.15);
    C(g,silver,d*236.02,-24.75,z(-36.45),1.54,1.34,63.15);
    for(const k of D){
      const y=k*pitch;
      // A hooked nose is undercut, not a peg painted on the face.
      const nose=[[-7.21,.24],[2.58,.24],[3.64,-.2],[4.56,-1.4],[4.94,-2.51],
        [4.94,-6.58],[4.46,-7.56],[3.58,-8.07],[.54,-8.07],[.43,-7.8],
        [.43,-4.67],[-7.21,-4.67]];
      netSheet(g,dark,d*holeX,y,face,nose.map(([a,b])=>[a*end,b]),[],[],7.3,'x');
      for(const a of D) {
        const cheek=[[-7.2,-.16],[1.94,-.16],[3.15,-1.1],[3.15,-3.88],
          [2.26,-4.58],[-7.2,-4.58]];
        netSheet(g,silver,d*holeX+a*3.78,y,face,cheek.map(([b,c])=>[b*end,c]),[],[],.34,'x');
      }
      C(g,poly,d*holeX,y-3.91,z(4.99),4.61,4.46,.16,.07);
      C(g,cool,d*holeX,y-.42,z(.42),4.78,.21,5.3);
      C(g,dark,d*231.7,y-1.74,z(-7.1),10.2,7.09,5.8,.6);
      C(g,dark,d*233.47,y-1.78,z(-65),2.05,5.32,8.4);
    }
    for(const k of D){
      const ring=turn([[3.88,0],[3.88,1.97],[3.43,2.31],[2.72,2.31],[2.54,2.1],[2.54,0],[3.88,0]],20);
      sl(g,ring,cool,d*holeX,k*6.35,z(-4.2)).rotation.x=-end*Math.PI/2;
    }
    yt(g,shade,d*holeX,-37.9,z(-4.48),3.73,.57,'z');
    yt(g,silver,d*holeX,-37.9,z(-3.66),2.39,1.35,'z');
    yt(g,cool,d*holeX,-37.9,z(-2.93),1.48,.16,'z',6);
    if(end>0)Wr(g,label(d),d*235.27,.55,z(-37.94),45.5,47.7).rotation.y=d*Math.PI/2;
  }
  function outerMembers(fixed,tail,d) {
    // The outer ball race is rolled from both sides of a single heavy strip.
    web(fixed,satin,d*226.88,0,[[-312,-24.7],[344.2,-24.7],[344.2,24.7],[-312,24.7]],1.36,
       [[325.4,0,18.8,17.2,1.35],[294,0,17,10,1.4],[-297.4,0,15.8,11.9,1.6]]);
    for(const k of D) {
      const c=[[226.2,24.7],[226,25.25],[225.5,25.7],[224.9,25.8],[221.2,25.8],
        [220.51,25.59],[220.22,25.1],[220.22,23.44],[219.03,23.44],[219.03,25.1],
        [219.19,25.94],[219.69,26.6],[220.47,27.03],[221.2,27.19],[225.01,27.19],
        [225.94,27.04],[226.81,26.52],[227.35,25.71],[227.56,24.7]];
      netSheet(fixed,steel,0,0,16.1,c.map(([x,y])=>[d*x,k*y]),[],[],656.2);
      C(fixed,edge,d*219.15,k*25.61,16.1,.18,.36,656.1);
      C(fixed,shade,d*225.92,k*23.63,16.1,.49,1.27,655.66);
      C(fixed,steel,d*228.6,k*23.1,45.9,2.08,3.04,580.5);
      // Two hemmed edges capture the sliding plate at the rear.
      C(fixed,silver,d*230.22,k*25.5,15.65,5.4,1.3,487.9);
      C(fixed,cool,d*228.83,k*24.33,16.3,1.65,1.04,486.5);
    }
    // Spring catches the shoulder only when the slide reaches its stop.
    web(fixed,cool,d*225.53,0,[[64.2,-5.6],[73.82,-5.6],[73.82,-.6],
      [72.4,-.6],[65.48,-3.77],[64.2,-4.76]],1.35);
    // Stepped outer cover. The roots run under the two raised bands.
    const cover=[[-229.7,-23.02],[-228.1,-24.64],[268.88,-24.64],[271.5,-22.4],
      [271.5,22.4],[268.88,24.64],[-228.1,24.64],[-229.7,23.02]];
    web(fixed,satin,d*231.98,0,cover,1.28);
    const fold=[[232.61,-9.32],[233.12,-9.09],[233.64,-8.62],[233.9,-7.93],
      [233.92,8.3],[233.7,8.97],[233.08,9.51],[232.61,9.69]];
    for(const k of D) {
      netSheet(fixed,steel,0,k*15.04,20.28,fold.map(([x,y])=>[d*x,k*y]),[],[],499.86);
      C(fixed,edge,d*233.59,k*6.16,20.25,.38,.4,499.3).rotation.z=k*d*.74;
      C(fixed,shade,d*232.71,k*5.39,20.25,.16,.59,499.72);
      for(const z of [-211.1,-117.4,134.28,253.46])rivet(fixed,d,233.92,k*14.5,z,1);
    }
    // Slotted extension nests inside that cover. The slots go through the steel.
    const runner=[[-327,-24.4],[45,-24.4],[49.8,-19.6],[49.8,19.6],[45,24.4],[-327,24.4]];
    web(tail,steel,d*230.43,0,runner,1.4,
      [[-169,-15.66,307.3,7.82,3.91],[-169,15.66,307.3,7.82,3.91]]);
    const bead=[[-322.1,-1.4],[-321.27,-3.44],[-319.52,-5.17],[-317.46,-6.12],
      [-314.75,-6.44],[38.67,-6.44],[42.1,-4.5],[43.3,-2],[43.3,2],[42.1,4.5],
      [38.67,6.44],[-314.75,6.44],[-317.46,6.12],[-319.52,5.17],[-321.27,3.44],[-322.1,1.4]];
    web(tail,cool,d*229.25,0,bead,.96);
    web(tail,satin,d*231.19,0,bead,.12);
    for(const k of D){
      C(tail,silver,d*231.16,k*6.57,-138.55,.2,.44,352.6);
      C(tail,edge,d*231.19,k*20.04,-169,.13,.63,299.7);
      for(const z of [-211.1,-117.4]) {
        // Shoulder studs remain inside the long slots throughout the stroke.
        yt(fixed,cool,d*229.52,k*15.66,z,3.36,3.68,'x');
        yt(fixed,shade,d*228.38,k*15.66,z,5.15,.75,'x');
      }
    }
    shoe(fixed,d,1);shoe(tail,d,-1);
  }
  function movingMember(g,d) {
    const sheet=[[-315,-19.34],[-313.31,-21.03],[340.3,-21.03],[343,-18.33],
      [343,18.33],[340.3,21.03],[-313.31,21.03],[-315,19.34]];
    const windows=[[-290,3.3,34.9,22.5,1.54],[-243,-3.5,10.19,12,1.03],
      [-228,-3.3,7.83,9.22,1.04],[313.28,0,14.05,10.27,.68],[294.2,0,13.77,3.75,.73]];
    for (const k of D)windows.push([306.3,k*8.8,8.7,4.58,.62],[333.9,k*12.1,9.1,7.5,1.14]);
    applyZinc(web(g,zinc,d*224.19,0,sheet,.98,windows,
      [[pivot,6.2,2.86],[-275.32,-12.7,1.34],[-254.2,-4,1.21],[284,0,1.26],[275,0,1.26]]));
    // Formed return on the outboard face. This is the surface exposed when
    // the chassis is pulled out past the front post.
    for(const k of D){
      C(g,satin,d*224.765,k*18.17,13,.17,2.06,648.6);
      C(g,edge,d*224.861,k*17.24,13,.05,.22,648.6);
      C(g,cool,d*224.745,k*19.68,13,.13,.45,648.6);
      C(g,silver,d*224.74,k*9.46,28.4,.12,.42,475.4);
      for(const z of [301.4,316.52])C(g,cool,d*224.782,k*8.8,z,.2,2.25,2.2);
    }
    // The rear-hand roundel is visible from the service aisle.
    const roundel=Ks(12.6,12.6,12,c=>{
      c.fillStyle='#f2f3ec';c.beginPath();c.arc(6.3,6.3,6.17,0,2*Math.PI);c.fill();
      c.fillStyle='#212a34';c.textAlign='center';c.font='bold 8.6px Arial,sans-serif';
      c.fillText(d>0?'R':'L',6.3,9.4,8.7);
    });
    roundel.alphaTest=.54;
    Wr(g,roundel,d*223.646,0,-204.4,12.6,12.6).rotation.y=-d*Math.PI/2;
    for(const k of D) {
      // Turned edges embrace the inner race, leaving space for its rolled lip.
      const fold=[[223.7,21.03],[223.43,21.56],[222.94,21.96],[220.98,21.96],
        [220.36,21.78],[219.98,21.35],[219.93,19.34],[218.96,19.34],[218.96,21.35],
        [219.08,21.92],[219.49,22.47],[220.13,22.88],[220.97,23.07],[222.94,23.07],
        [223.63,22.99],[224.22,22.57],[224.57,21.95],[224.68,21.03]];
      netSheet(g,steel,0,0,13.79,fold.map(([x,y])=>[x*d,k*y]),[],[],654.2);
      C(g,edge,d*219.07,k*21.48,13.79,.18,.22,654.16);
      C(g,cool,d*223.5,k*17.1,17.82,.4,1.6,645.74);
      C(g,silver,d*223.26,k*16.74,17.82,.09,.41,645.57);
      C(g,shade,d*223.58,k*18.58,17.82,.23,.7,645.58);
      C(g,satin,d*223.56,k*9.66,29,.28,.65,475.96);
      C(g,silver,d*223.44,k*9.24,29,.11,.26,475.9);
      // Pressed bumpers stop the cage at the flared entry.
      const clip=[[318.73,5.96],[323,5.96],[323,3.27],[340.94,3.27],[342.52,4.85],
        [342.52,16.23],[339.82,18.93],[315.42,18.93],[315.42,13.27],[318.73,13.27]];
      web(g,dark,d*223.31,0,clip.map(([z,y])=>[z,k*y]),.76,[[333.9,k*12.1,6.54,5.41,.84]]);
      C(g,shade,d*222.97,k*6.31,332.6,.12,.71,14.2);
      C(g,cool,d*223.18,k*7.77,307.2,.87,2.12,6.82);
      C(g,silver,d*223.41,k*10.82,313.43,.57,.51,11.23);
    }
    const tongue=[[304.08,-1.3],[306.92,-2.28],[320.28,-2.28],[320.28,2.28],[306.92,2.28],[304.08,1.3]];
    web(g,silver,d*223.38,0,tongue,.72);
    C(g,cool,d*223.34,0,321.7,.71,3.51,3.14);
    for(const z of [284,275]){
      yt(g,shade,d*223.59,0,z,1.92,.44,'x',12);
      yt(g,silver,d*223.29,0,z,1.28,.33,'x',12);
    }
    C(g,satin,d*223.36,-4.04,-254.3,.67,5.5,9.16,.32);
    C(g,cool,d*223.4,-4.12,-235.8,.59,3,4.62);
    C(g,shade,d*223.3,-4.06,-254.3,.74,3.64,7.45);
    // Black, sprung rear lock on the aisle face. Its rearward toe rotates
    // upwards. The catch on the other face goes through the punched window.
    const lever=moving(g,'middle-lock',0,6.2,pivot);
    const blade=[[-37.21,-9.25],[-36.3,-10.72],[-33.3,-11.56],[-23.09,-10.99],
      [-18.05,-7.87],[-6.23,-4.7],[1.4,-3.88],[3.9,-2.15],[4.42,.1],
      [3.63,2.46],[1.32,4],[-2.29,4.19],[-18.63,1.28],[-24.01,-1.84],
      [-28.24,-4.17],[-35.03,-4.72],[-37.21,-5.6]];
    web(lever,dark,d*223.21,0,blade,.42,[[-12.7,-1.39,8.42,1.95,.92]],[[0,0,2.49]]);
    C(lever,poly,d*223.17,-7.81,-29.9,.52,7.45,12.79,.25);
    const yellow=[[-36.68,-6.71],[-35.8,-5.74],[-25.21,-5.74],[-24.27,-6.68],
      [-24.27,-10.91],[-25.18,-11.84],[-35.69,-11.84],[-36.68,-10.81]];
    web(lever,pad,d*222.91,0,yellow,.14);
    for(const j of [-34.5,-32.74,-28.3,-26.54])C(lever,cool,d*222.852,-8.74,j,.08,3.09,.45);
    C(lever,dark,d*224.9,-8.94,-28.32,2.45,4.1,4.82,.31);
    yt(lever,dark,d*223.57,-8.64,-30.06,.42,.57,'x',10);
    const pin=turn([[0,0],[2.29,0],[2.29,1.96],[3.15,1.96],[3.15,1.99],[2.85,2.04],[0,2.04]]);
    sl(g,pin,satin,d*224.91,6.2,pivot).rotation.z=d*Math.PI/2;
    yt(g,shade,d*222.91,6.2,pivot,1.81,.12,'x',16);
    yt(g,silver,d*222.905,6.2,pivot,.91,.15,'x',12);
    // The spring stays attached to the lower rivet while its free leg flexes.
    const spring=moving(g,'middle-spring',0,-12.7,-275.32);
    const leaf=[[-1.47,.39],[-6.5,.48],[-11.2,1.43],[-14.17,3.02],[-16.08,5.06],
      [-16.75,7.72],[-15.67,10.79],[-14.92,10.6],[-15.92,7.67],[-15.36,5.59],
      [-13.63,3.59],[-10.84,2.14],[-6.33,1.26],[-1.47,1.15]];
    web(spring,cool,d*223.55,0,leaf,.19);
    yt(g,satin,d*223.79,-12.7,-275.32,1.35,1.53,'x',12);
    yt(g,shade,d*223.17,-12.7,-275.32,2.38,.42,'x',12);
    return {lever,spring};
  }
  for (const d of D) {
    const hand=d>0?'R':'L';
    const base=moving(parent,'outer-slide-'+hand);
    const fixed=moving(base,'front-member-'+hand);
    const tail=moving(base,'rear-member-'+hand);
    const middle=moving(base,'middle-slide-'+hand);
    const cage=moving(base,'outer-cage-'+hand);
    const race=moving(middle,'inner-cage-'+hand);
    outerMembers(fixed,tail,d);
    const {lever,spring}=movingMember(middle,d);
    bearings(cage,d,false);bearings(race,d,true);
    parts[d]={base,fixed,tail,middle,cage,race,lever,spring,front:fixed,rear:tail,lock:lever};
    Fo(base);
  }
  const unit=t=>Math.max(0,Math.min(1,t||0));
  const phase=(t,a,b)=>unit((t-a)/(b-a));
  function pose(side,lock,stow,front,reach,rear,extend,chassisZ) {
    const {base,tail,middle,cage,race,lever,spring}=parts[side];
    const f=unit(front),r=unit(rear),s=unit(stow),e=unit(extend);
    // First move sideways inside the posts, then feed the hooks through the
    // holes and lower the front. The rear is still raised on the front pivot.
    const sideways=phase(f,0,.46),thread=phase(f,.46,.75),seat=phase(f,.75,1);
    const feed=phase(r,0,.58),level=phase(r,.58,1);
    const slack=(step-11.5)*(1-unit(reach))+11.5*(1-feed);
    const a=Math.asin(lift*seat*(1-level)/(frontFace-rearFace-slack));
    base.rotation.x=a;
    base.position.set(side*86*(sideways-1),height+lift*(1-seat)+frontFace*Math.sin(a),
      30*(thread-1)+frontFace*(1-Math.cos(a)));
    tail.position.z=slack;
    const travel=stroke*(1-s*(1-e));
    middle.position.z=travel;cage.position.z=travel/2;
    // The inboard cage rolls relative to the inner rail. Its front detent
    // holds it at the mouth after the chassis is lifted clear.
    const relative=chassisZ==null?travel:Math.max(0,chassisZ-travel);
    race.position.z=Math.min(stroke,relative)/2;
    // Once the pawl clears the stationary shoulder it can spring back.
    const cam=phase(travel,348,355)*(1-phase(travel,369.63,370));
    // A seated inner member cams the rear catch clear as the slides nest.
    // On an empty, extended member the user must lift the pawl by hand.
    const liftByInner=chassisZ==null?0:(1-phase(relative,5,22))*phase(travel,345,366);
    const pressed=Math.max(cam,liftByInner,unit(lock)*phase(travel,349,365));
    lever.rotation.x=pressed*.343;
    spring.scale.y=1+pressed*.876;
  }
  pose.nodes=parts;
  // Return rack-local points. Do not depend on matrixWorld or camera updates.
  pose.points=side=>{
    const {base,middle,tail,lever,race}=parts[side],a=base.rotation.x,c=Math.cos(a),s=Math.sin(a);
    const pt=(x,y,z)=>[base.position.x+side*x,base.position.y+c*y-s*z,base.position.z+s*y+c*z];
    const l=lever.rotation.x,m=middle.position.z,t=tail.position.z;
    const toe=(v,u)=>pt(222.87,6.2+v*Math.cos(l)-u*Math.sin(l),pivot+m+v*Math.sin(l)+u*Math.cos(l));
    const hooks=(end,z)=>D.map(k=>pt(holeX,k*pitch-3.77,z+end*4.98));
    return {
      shuttle:pt(221.37,-20.51,m+race.position.z+147),
      lock:toe(-8.71,-30.46),pivot:pt(222.87,6.2,pivot+m),
      stow:pt(223.05,0,329+m),mouth:pt(222.92,0,343+m),
      middle:pt(223.69,0,14+m),middleRear:pt(223.69,0,-315+m),
      outer:pt(227.55,0,0),center:pt(227.55,0,(-70+t)/2),
      extend:pt(223.05,0,329+m),front:pt(holeX,-2.1,frontFace+3.2),
      reach:pt(234.12,0,rearFace+38+t),rear:pt(holeX,-2.1,rearFace-3.2+t),
      frontHooks:hooks(1,frontFace),rearHooks:hooks(-1,rearFace+t),
      frontPost:D.map(k=>[side*holeX,height+k*pitch,frontFace]),
      rearPost:D.map(k=>[side*holeX,height+k*pitch,rearFace]),
      label:pt(235.27,.55,frontFace-37.94)
    };
  };
  for(const side of D)pose(side,0,1,1,1,1,0);
  return pose;
}

// RackLab / training/rails.js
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
  add('确认机耳贴合与双侧锁定','检查两侧机耳和前柱贴合，锁止机构已啮合。本例演示挂钩固定的外轨，若配有附加紧固件，按所用套件说明固定。',0,'flush');
 }else{
  for(const d of xe)for(const k of ['align','slide','bolt1','bolt2','stow','front','reach','rear'])Object.assign(intact,slideFlags(d,k));
  Object.assign(intact,pull(1),feed(1));
  add('水平拉出，带动两侧中轨','确认所有外接线和机耳紧固件已解除。握前把手水平拉出，观察左右中轨从外轨同步伸出，切勿用把手提起机箱。',0,'push',{...pull(.5),...both('extend',1)},55);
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
 const deck=-860;
 C(support,step,0,-20,0,390,12,652,2.5);
 C(support,step,0,deck+42,0,382,24,728,2);
 for(const d of xe){
   for(const dir of xe){
    for(const layer of [0,1]){
     const arm=C(support,dir<0?0x9a7324:0xce9224,d*(155+13*dir),-236-378*layer,0,16,35,694,3);
     arm.rotation.x=dir*.577;
     yt(support,Gn,178*d,-236-378*layer,0,15,37,'x',16);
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
   const v=(k,defaultV=1)=>active?Ze(value(slideKey(d,k)),0,1):defaultV;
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
 if(k==='push')return frame(570,357,1115,53,19,-230,-18,p.z>675?-460:-106);
 if(k==='support')return frame(560,224,407,37,10,-162,72,-176);
 if(k==='flush')return frame(135,211,135,12,20,-12,-7,-33);
 return frame(594,380,1530,53,19,-232,-18,p.z>675?-674:-14);
}

// RackLab / model/bench.js
// World millimetres. Slots on the left hold plates and cards. Drives
// and cables return to their own numbered places on the right.
const deskW=2520,deskD=2560;
function fixtureBoard(root,parts){
 const table=Xe(root),top=Xe(table),tray=Xe(table),trayBody=Xe(tray),hardware=Xe(tray),loose=Xe(table);
 const edge=kt(0x54737b,.39,.54),al=kt(0xbac7cb,.51,.37),feet=kt(0x353e45,.08,.59);
 const W=deskW,D=deskD;
 const m=Ks(W,D,1,c=>{
  c.translate(W/2,D/2);
  c.fillStyle='#b2cbcb';c.fillRect(-W/2,-D/2,W,D);
  for(let i=-24;i<=24;i++){
   c.fillStyle=i%2?'#ffffff14':'#ffffff22';
   c.fillRect(i*50,-D/2,.7,D);c.fillRect(-W/2,i*50,W,.7);
  }
  c.lineWidth=1.5;
  const rule=(x,z,w,d,name)=>{
   c.beginPath();c.roundRect(x,z,w,d,13);c.fillStyle='#123d4310';c.fill();
   c.strokeStyle='#f4fffdb3';c.stroke();c.fillStyle='#234d53';
   c.font='600 16px sans-serif';c.textAlign='left';c.fillText(name,x+15,z+22,w-28);
  };
  rule(-1218,-818,526,247,'01    PCIe  /  后窗挡板');
  rule(-1218,-552,526,678,'02    H100  /  加速卡');
  rule(-1218,146,526,300,'03    FAN  /  风扇');
  rule(-1218,467,526,270,'04    PSU  /  供电与网卡');
  rule(-674,-817,416,280,'05    NIC  /  接口与板卡');
  c.font='bold 11px sans-serif';c.fillText('P1     P2',-315,-742);
  for(let i=0;i<2;i++)c.strokeRect(-319+i*22,-733,20,86);
  rule(-687,-517,450,962,'06    LID  /  上盖');
  rule(-1218,753,526,267,'07    AOM  /  扩展子板');
  rule(-674,465,500,555,'19    H13DSG-O-CPU  /  CPU 主板');
  rule(-158,863,462,167,'20    FAN  /  双排风扇架');
  rule(-1218,1040,484,206,'21    FRAME  /  背板支架');
  rule(-719,1040,458,206,'22    BPN  /  硬盘背板');
  rule(-245,1040,463,206,'23    CAGE  /  前置硬盘笼');
  rule(235,1040,470,206,'24    INTAKE  /  前进风网罩');
  c.save();c.textAlign='center';c.font='bold 13px sans-serif';c.strokeStyle='#d7f3f094';
  for(const [i,name] of intakeNames.entries()){
   const x=intakeSlot(i);
   c.strokeRect(x-73,1086,146,135);
   c.fillText(name,x,1106);
  }
  c.restore();
  rule(-1218,-1242,226,201,'25    L  /  R   前面板盖');
  rule(-238,-817,476,324,'08    NVLink  /  桥片与护盖');
  rule(-153,497,393,354,'09    FASTENERS  /  分类紧固件');
  rule(260,-817,450,487,'10    MCIO  /  信号排线');
  rule(260,-312,450,475,'11    CPU  /  散热器与处理器');
  rule(260,182,450,633,'12    DDR5  /  内存条');
  rule(728,-817,484,1048,'13    SSD  /  硬盘与托架');
  rule(728,248,484,567,'14    MCIO  /  STBY PWR');
  rule(-1218,-1018,1220,183,'15    GPU PWR  /  H100 供电线');
  rule(320,837,892,183,'18    SATA  /  前面板排线');
  for(let i=0;i<2;i++){
   c.strokeStyle='#d7f3f094';c.strokeRect(333,868+78*i,865,66);
   c.fillStyle='#47696b';c.font='bold 11px sans-serif';c.fillText(String(41+i),341,894+i*78);
  }
  rule(746,-1018,466,183,'17    FAN1–8  /  风扇延长线');
  rule(24,-1018,700,183,'16    BP PWR  /  背板供电线');
  for(let i=0;i<2;i++){
   c.strokeStyle='#d7f3f094';c.strokeRect(40,-983+70*i,668,65);
   c.fillStyle='#47696b';c.font='bold 11px sans-serif';c.fillText(String(39+i),46,-969+70*i);
  }
  for(let i=0;i<8;i++){
   const x=-1206+i%4*299,z=-983+Math.floor(i/4)*70;
   c.strokeStyle='#d7f3f094';c.strokeRect(x,z,293,65);
   c.fillStyle='#47696b';c.font='bold 11px sans-serif';c.fillText(String(i+21),x+4,z+13);
  }
  c.lineWidth=2;c.strokeStyle='#e1faf2b3';c.strokeRect(16-W/2,16-D/2,W-32,D-32);
  c.fillStyle='#567a7e';c.font='bold 13px sans-serif';
  c.fillText('ESD    /    防静电工作区',-232,464);
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
   c.strokeStyle='#d7f3f094';c.strokeRect(-1208+i*128,-503+j*302,118,296);
   if(j<2){c.fillStyle='#e6faf3a3';c.fillText(String(i+j*4+1).padStart(2,'0'),-1199+i*128,-484+j*302)}
  }
 });
 m.metalness=.02;m.roughness=.94;m.polygonOffset=false;
 const surface=qs(top,m,0,-.16,0,W,D);surface.receiveShadow=true;
 C(top,0x5d8385,0,-3.2,0,W,5.92,D,2.7);
 C(top,al,0,-21,0,W+6,30,D+6,5);
 for(const d of xe){
  C(top,edge,0,-66,d*(D/2-73),W-99,64,37,2);
  C(top,edge,d*1182,-66,0,38,64,D-178,2);
  for(const z of [124-D/2,D/2-124]){
   C(top,al,d*1182,-393,z,63,718,63,3);
   C(top,edge,d*1182,-730,z,68,55,68,4);
   yt(top,feet,d*1182,-772,z,32,32,'y',12);
   for(const y of [-58,-86])yt(top,feet,d*1182,y,z+Math.sign(z)*75,5,3,'z',6);
  }
  C(top,al,d*1182,-597,0,38,55,D-290,1.5);
  for(const z of [37-D/2,D/2-37]){
   yt(top,edge,1225*d,.05,z,10,.85,'y',20);yt(top,al,1225*d,.55,z,6.8,.75,'y',20);
   yt(top,feet,1225*d,.97,z,2.7,.15,'y',16);
  }
 }
 // One pocket per physical screw, in the same order as the service controls.
 // Cards reuse their two holes when a blank is fitted. Captive screws stay put.
 const sites=new Map(),fast=[],covers=[];
 const screws=id=>fastHardware.parts.get(id).list;
 const board=screws(mainId);
 const driveBays=Array.from(fastHardware.parts.keys()).filter(id=>id.startsWith('drive-'))
  .map(id=>Number(id.slice(6))-1).sort((a,b)=>a-b)
  .map(i=>['SATA '+String(i).padStart(2,'0'),screws('drive-'+(i+1))]);
 const bays=[
  ['上盖',screws('cover-1'),['左','右']],['横梁',screws('brace-1')],
  ['风扇架',screws(fanFrameId)],['竖板',screws('riser-1')],['扩展子板',screws('daughter-1')],['主板 1–5',board.slice(0,5)],
  ...[1,3,5,7].map(i=>['GPU '+i+'–'+(i+1),[...screws('gpu-'+i),...screws('gpu-'+(i+1))],[i+'A',i+'B',(i+1)+'A',(i+1)+'B']]),
  ['网卡',screws('nic-1'),['S6']],['主板 6–10',board.slice(5),[6,7,8,9,10]],
  ...driveBays.slice(0,5),['空槽挡板',blankHomes.flatMap((_,i)=>screws('blank-'+(i+1))),blankHomes.map(b=>'S'+b[2])],
  ...driveBays.slice(5),['BT1',[]],
  ['背板支架',screws(frontFrameId),['左','右','底1','底2','底3','底4']],
  ['硬盘背板',screws(frontBoardId)],['盘笼',screws(cageId),['左后','左前','右后','右前']],
  ['面板盖',[...screws('trim-1'),...screws('trim-2')],['左','右']]
 ];
 // Print the dividers, hole numbers and socket guides on a single liner.
 const bins=kt(0x2c515d,.12,.58);
 const rows=Math.ceil(bays.length/6),depth=rows*61,trayZ=541+depth/2;
 C(trayBody,bins,38,1.3,trayZ,358,2.56,depth+4,2);
 const liner=Ks(354,depth,4,c=>{
  c.fillStyle='#203f4c';c.fillRect(0,0,354,depth);
  c.textAlign='center';c.textBaseline='middle';
  for(const [slot,[title,rows,labels]] of bays.entries()){
   const x=29.5+59*(slot%6),z=30.5+61*Math.floor(slot/6);
   c.fillStyle=rows.length?'#375e6a':'#726548';
   c.fillRect(x-28,z-29,56,15);
   c.fillStyle='#effffb';c.font='bold 7.6px sans-serif';c.fillText(title,x,z-20.6,47);
   if(!rows.length){
    c.strokeStyle='#e4c484';c.lineWidth=.5;c.beginPath();c.roundRect(x-24,z-11.7,48,23.4,10);c.stroke();
    c.fillStyle='#ffe8bb';c.font='bold 5.6px sans-serif';c.fillText('CR2032',x,z+19);
    continue;
   }
   for(const [n,{key}] of rows.entries()){
    const cols=rows.length===4?2:3,r=Math.floor(n/cols),width=Math.min(cols,rows.length-r*cols);
    const u=x+(n%cols-(width-1)/2)*(width===2?22:15),v=z+(rows.length<=3?3:r*20-5);
    sites.set(key,[u-139,v+541]);
    c.strokeStyle='#638d90';c.lineWidth=.52;c.beginPath();c.arc(u,v,4.95,0,2*Math.PI);c.stroke();
    c.fillStyle='#c0dedb';c.font='bold 5.2px sans-serif';c.fillText(labels?.[n]??n+1,u,v+8.3);
   }
  }
 });
 liner.metalness=.02;liner.roughness=.86;
 qs(trayBody,liner,38,2.62,trayZ,354,depth);
 // Short sockets keep each screw upright. Even the shallow SATA heads
 // clear the rim so its cross recess stays visible from an angle.
 const sleeve=new $r([[2.72,0],[2.61,1.53],[2.46,1.72],[1.98,1.72],[1.8,1.53],[1.8,0]]
   .map(p=>new it(...p)),16);
 for(const [x,z] of sites.values())sl(trayBody,sleeve,bins,x,2.6,z);
 // Low retaining lips leave the row labels and short SATA heads in view.
 for(let j=0;j<=rows;j++)C(trayBody,edge,38,4.7,541+61*j,358,6.6,3,.8);
 for(let i=0;i<=6;i++)C(trayBody,edge,-139+59*i,4.7,trayZ,3,6.6,depth+4,.8);
 Fo(top);
 top.traverse(v=>{v.userData.workSurface=true;v.receiveShadow=true});
 // The same numbered organizer rests on a compact stand in front of the
 // extended rack, preserving the BT1 pocket when changing work environments.
 const stand=Xe(tray);
 C(stand,al,38,-6,trayZ,378,12,depth+25,3);
 for(const d of xe)for(const z of [556,526+depth]){
  C(stand,edge,38+d*162,-426,z,24,836,24,2);
  yt(stand,feet,38+d*162,-851,z,16,15,'y',16);
 }
 C(stand,al,38,-683,trayZ,350,12,depth-2,2);
 // A removed backplane uses the same two resting places in rack service.
 // Its support follows the extended chassis coordinates, as does the BT1 tray.
 const sideCart=Xe(parts.get(frontFrameId).parent,-734,0,1156);
 C(sideCart,al,0,-13,0,1000,21,356,4);
 C(sideCart,0x9bbdbb,0,-1.34,0,994,2.4,350,1.1);
 C(sideCart,edge,-1,-.06,0,1.2,.12,314);
 for(const side of xe)for(const z of [-140,140]){
  C(sideCart,edge,side*456,-432,z,28,825,28,2);
  yt(sideCart,feet,side*456,-851,z,19,15,'y',16);
 }
 C(sideCart,al,0,-685,0,926,12,293,2);
 Fo(sideCart);sideCart.visible=false;
 Fo(stand);Fo(trayBody);stand.visible=false;
 for(const g of [stand,trayBody,sideCart])g.traverse(v=>{v.userData.workSurface=true;v.receiveShadow=true});
 function copy(src,parent){
  const mesh=src.clone(true);mesh.traverse(v=>{v.userData={deskLoose:true};v.castShadow=v.receiveShadow=true});
  mesh.visible=true;mesh.position.set(0,0,0);mesh.rotation.set(0,0,0);parent.add(mesh);return mesh;
 }
 const capSample=nvCapMesh();Fo(capSample);
 for(const [key,j] of joints){
  const cap=nvCapInfo(key);
  if(cap){
    const q=copy(capSample,loose),i=(cap.i-1)*2+cap.side-1;
    q.position.set(-209+18*(i%24),.1,-543);covers.push({q,key});continue;
  }
  const site=sites.get(key);
  if(!site)continue;
  const q=copy(j.g,hardware);
  // Side-mounted screws face opposite ways on the left and right walls.
  // The SATA pivot itself carried the rotation, already cleared by copy().
  if(key.startsWith('riser-'))q.rotation.z=-Math.PI/2;
  else if(key.startsWith('backplane-')||key.startsWith('trim-'))q.rotation.x=-Math.PI/2;
  else if(/^(lid|brace-1|fanframe-1|cage-1)\//.test(key)||/^bpframe-1\/bolt[12]$/.test(key))q.rotation.z=Math.sign(j.g.position.x)*Math.PI/2;
  const b=new ln().setFromObject(q),c=b.getCenter(new I());
  q.position.set(site[0]-c.x,2.7-b.min.y,site[1]-c.z);
  q.traverse(v=>{v.userData.control=key;v.userData.binScrew=true});
  fast.push({key,q});
 }
 
 trayScrewKeys=fast.map(row=>row.key);
 for(const group of [hardware,loose])group.traverse(v=>v.userData.deskLoose=true);
 // The two optical modules have their own keyed slots on the mat.
 // Their hinged bails and dust plugs are the actual parts on the card.
 // A selection lifts the existing model slightly above its own footprint.
 // Project the offset from an absolute base, including interrupted changes.
 const optics=[],raised=new Map();
 function height(id){return (id===batteryId?5:12)*Ze(raised.get(id)?.t??0,0,1)}
 function tick(dt){
  let moved=false;
  for(const [id,r] of raised){
   if(!Rr(r,r.target,dt/.17))continue;
   for(const [node,y] of r.items)node.position.y=y+height(id);
   if(!r.t)raised.delete(id);
   moved=true;
  }
  return moved;
 }
 function lift(s,choice){
  if(choice&&!raised.has(choice))raised.set(choice,{t:0});
  for(const [id,r] of raised){
   const node=parts.get(id);
   if(!visible||!onMat(s,id)||!node?.visible||!(node.userData.parked||id.startsWith('blank-'))){
    raised.delete(id);continue;
   }
   r.target=+(id===choice);
   const nodes=[node];
   if(id===frontFrameId&&!s.removed.has(frontBoardId))nodes.push(parts.get(frontBoardId));
   if(id.startsWith('sink-'))nodes.push(parts.get('wire-'+(36+Number(id.slice(5)))));
   r.items=nodes.map(n=>[n,n.position.y]);
   for(const [n,y] of r.items)n.position.y=y+height(id);
  }
 }
 let visible=true,parkedCell=null;
 const moved=[],drives=[];
 function restore(){
  for(const p of moved){p.node.userData.parked=false;p.node.rotation.copy(p.onLift)}
  for(const j of optics){j.g.userData.parked=false;j.apply()}
  optics.length=0;
  for(const j of drives)j.apply();
  drives.length=0;
  moved.length=0;
 }
 function landing(kind,i){
  const ix=i-1;
  switch(kind){
   case 'cover':return [-462,-32];
   case 'gpu':return [-1149+128*(ix%4),-354+Math.floor(ix/4)*302,Math.PI/2];
   case 'fan':return [-1149+128*(ix%4),362-Math.floor(ix/4)*122,0,Math.PI/2];
   case 'nic':return [-572,-662,Math.PI/2];
   case 'riser':return [-374,-670,Math.PI/2];
   case 'psu':return [-1160+96*ix,615];
   case 'ocp':return [-773,615];
   case 'daughter':return [-955,901];
   case 'main':return [-424,769];
   case 'fanframe':return [73,956,0,Math.PI/2];
   case 'cage':return [-14,1157];
   case 'intake':return [intakeSlot(ix),1157,0,-Math.PI/2];
   case 'trim':return [-1148+ix*85,-1134,0,-Math.PI/2];
   case 'bridge':return [-181+72*(ix%6),-733+85*Math.floor(ix/6)];
   case 'brace':return [0,-456];
   case 'cpu':return [377+214*ix,83];
   case 'sink':return [377+214*ix,-156];
   case 'dimm':return [297+(ix%8)*53,300+Math.floor(ix/8)*196,Math.PI/2];
   case 'drive':return [781+(ix%5)*94,-713+Math.floor(ix/5)*161];
   case 'wire':{
    if(i>=21&&i<=28)return [-1058+299*((i-21)%4),-950+70*Math.floor((i-21)/4)];
    if(i>=29&&i<=36)return [793+(i-29)*53,-914];
    if(i===39||i===40)return [374,-950+70*(i-39)];
    if(i===41||i===42)return [770,i===41?905:985];
    if(i===43)return [1106,318];
    if(i===9||i===10||i===19||i===20)return [793+[9,10,19,20].indexOf(i)*119,550];
    const j=ix-(i>10?2:0);return [296+j%8*54,-676+Math.floor(j/8)*222,Math.PI/2];
   }
  }
 }
 // Parked leads and drives can be visited for every frame of a neighbouring
 // operation. Reuse precise vertex bounds while both pose and shape match.
 const placedBounds=new WeakMap(),scratchBounds=new ln();
 function preciseBounds(root,out){
  root.traverseVisible(m=>{
   if(!m.isMesh)return;
   const geo=m.geometry,attr=geo.attributes.position;
   let old=placedBounds.get(m);
   if(!old){old={box:new ln(),pose:new ae()};placedBounds.set(m,old)}
   if(old.attr!==attr||old.version!==attr.version||!old.pose.equals(m.matrixWorld)){
    old.attr=attr;old.version=attr.version;old.pose.copy(m.matrixWorld);
    old.box.makeEmpty().expandByObject(m,true);
   }
   out.union(old.box);
  });
  return out;
 }
 function storePart(part,x,z,rz=0,rx=0){
  const node=part.node;
  (part.onLift??=node.rotation.clone()).copy(node.rotation);
  moved.push(part);node.userData.parked=true;node.visible=true;
  if(rx||rz||part.kind==='cpu')node.rotation.set(rx,0,rz);
  node.position.set(0,0,0);node.updateWorldMatrix(true,true);
  const bounds=new ln().makeEmpty();
  if(part.kind==='wire'||part.kind==='drive')preciseBounds(node,bounds);
  else node.traverseVisible(m=>{
   if(!m.isMesh)return;
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
   bounds.union(scratchBounds.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld));
  });
  if(bounds.isEmpty())return;
  const c=bounds.getCenter(new I());
  node.position.set(x-c.x,.26-bounds.min.y,z-c.z);
 }
 const set=(state,layer,all,choice)=>{
  visible=!state.solo&&!state.rack&&!state.exploded&&!state.transition&&
   !['pins','edge','bridgeSeat','riser'].includes(layer);
  table.visible=visible;
  const rackBin=state.rack&&!state.solo&&!state.railLab&&!state.exploded&&
    (state.selected===batteryId||!state.selected&&state.removed.has(batteryId));
  const base=rackBin?parts.get(batteryId).parent:table;
  if(tray.parent!==base)base.add(tray);
  stand.visible=!!rackBin;
  sideCart.visible=state.rack&&!state.solo&&!state.railLab&&!state.exploded&&
   (state.selected===frontFrameId||state.selected===frontBoardId)&&
   (state.removed.has(frontFrameId)||all.find(p=>p.id===frontFrameId).t>0);
  const short=visible&&(state.table||state.removed.size>1&&bridgeSet.some(id=>state.removed.has(id)));
  for(const update of deskCordEnds)update(short);

  // During a transfer the cable shape and the travelling pivot share one
  // continuous parameter. Ordinary service still uses the exact two poses.
  const lay=h=>{
   const p=all.find(p=>p.id===h.id);
   return p.wireBlend??+(visible&&!layer&&state.removed.has(h.id)&&p.t===1&&(state.selected!==h.id||state.table));
  };
  for(const id of yLeads){const h=harness[+id.slice(5)-1];h.poseY(lay(h))}
  for(const h of harness)if(h.parkLong)h.parkLong(lay(h));
  for(const h of bpFeeds)h.parkBP(lay(h));
  harness[40].poseSlim(lay(harness[40]));
  panelLead.parkPanel(lay(panelLead));
  flexTail();
  // Keep the removed cell with the tray when the user inspects a different
  // part. The socket and the two contacts still belong to the motherboard.
  const cell=all.find(p=>p.id===batteryId);
  parkedCell=null;
  if(cell.t===1&&state.removed.has(batteryId)&&!state.solo&&!state.exploded&&!state.transition){
   const node=cell.node;
   node.visible=visible||!!rackBin;
   if(node.visible){
    parkedCell=node;
    (cell.onLift??=node.rotation.clone()).copy(node.rotation);
    moved.push(cell);node.userData.parked=true;
   }
  }
  if(visible&&!layer)for(const p of all){
   if(p.t<1||!state.removed.has(p.id)||p.kind==='blank'||p.id===batteryId)continue;
   if(p.kind!=='cover'&&p.id===state.selected&&!state.table)continue;
   const slot=landing(p.kind,Number(p.id.split('-')[1]));
   if(!slot)continue;
   const disk=p.kind==='drive'&&joints.get(p.id+'/ssd');
   if(disk&&(disk.t===1||p.separating)){
    // Keep the drive in the same hierarchy, with its own mat location.
    const order=[1,2,5,6,7,8,9,10,11,12,21,22].indexOf(+p.id.slice(6));
    const g=disk.g;
    g.visible=false;storePart(p,...slot);g.visible=true;
    if(p.separating){disk.apply();continue}
    g.rotation.set(0,0,0);g.position.set(0,0,0);g.updateWorldMatrix(true,true);
    const d=preciseBounds(g,new ln()),c=d.getCenter(new I());
    const to=new I(772+(order%6)*79-c.x,.28-d.min.y,70+Math.floor(order/6)*106-c.z);
    g.position.copy(g.parent.worldToLocal(to.add(g.getWorldPosition(new I()))));
    drives.push(disk);
   }else storePart(p,...slot);
  }
  for(const p of all)if(p.kind==='wire'&&p.id.match(/^wire-(37|38)$/)){
   const device=harness[Number(p.id.slice(5))-1].device,host=parts.get(device);
   if(host?.userData.parked){
    const base=all.find(a=>a.id===device);
    p.node.position.copy(host.position).sub(base.home).add(p.home);p.node.userData.parked=true;p.node.visible=true;
   }else p.node.userData.parked=false;
  }
  // While bolted together the bracket and PCB share one footprint.
  for(const id of [frontFrameId,frontBoardId]){
   const node=parts.get(id),attached=id===frontBoardId&&!state.removed.has(id);
   const owner=attached?frontFrameId:id;
   node.userData.parked=visible&&state.removed.has(owner)&&
    state.selected!==frontBoardId&&state.selected!==frontFrameId;
  }
  if(visible&&!layer)for(const n of [1,2]){
   const key='ocp-1/optic'+n,j=joints.get(key),g=j.g;
   if(j.t<1||!state.flags[key]||g.visible)continue;
   g.visible=true;g.userData.parked=true;
   g.position.set(0,0,0);g.updateWorldMatrix(true,true);
   const b=new ln().setFromObject(g,true),c=b.getCenter(new I());
   g.position.set(-309+(n-1)*22-c.x,.28-b.min.y,-690-c.z);
   optics.push(j);
  }
  hardware.visible=visible||!!rackBin;loose.visible=visible&&!layer;
  // Each fastener has its own release travel. Keep either the screw in its
  // bore or its tray copy visible, including the first frame of reinsertion.
  for(const {key,q} of fast){
   const joint=joints.get(key);
   q.visible=hardware.visible&&joint.t>0&&!joint.g.visible;
  }
  for(const {key,q} of covers)q.visible=!state.flags[key]&&joints.get(key).t===0;
  lift(state,choice);
 };
 return {set,table,tray,fast,covers,restore,tick,height,clear:()=>raised.clear(),display(camera){
  table.visible=visible&&camera.position.y>0;
  if(parkedCell)parkedCell.visible=table.visible||stand.visible;
 }};
}

// RackLab / model/pdu.js
// APC AP7553, 0 U, 1619 × 56 × 44 mm. All dimensions are millimetres.
// Viewed from the aisle (-Z), the C13 earth slot is below the other two.
// A common profile keeps the C14 shroud, C13 island and socket well aligned.
function pduProfile(width,height,key,radius,cut=false,x=0,y=0){
 const a=width/2,b=height/2,path=cut?new Gs():new Zs();
 const p=key?[[-a,b],[a,b],[a,-b+key],[a-key,-b],[-a+key,-b],[-a,-b+key]]:
             [[-a,b],[a,b],[a,-b],[-a,-b]];
 if(cut)p.reverse();
 if(!radius){
  path.moveTo(p[0][0]+x,p[0][1]+y);
  for(const [u,v] of p.slice(1))path.lineTo(x+u,y+v);
  path.closePath();return path;
 }
 const corner=(u,v)=>{
   const d=radius/Math.hypot(v[0]-u[0],v[1]-u[1]);
   return [x+u[0]+(v[0]-u[0])*d,y+u[1]+(v[1]-u[1])*d];
 };
 for(let i=0;i<p.length;i++){
   const v=p[i],before=corner(v,p[(i+p.length-1)%p.length]);
   if(i===0)path.moveTo(...before);else path.lineTo(...before);
   path.quadraticCurveTo(x+v[0],y+v[1],...corner(v,p[(i+1)%p.length]));
 }
 path.closePath();return path;
}
function pduPart(g,profile,mat,start,end,bevel=0){
 const geo=new vs(profile,{depth:end-start-2*bevel,curveSegments:2,
  bevelEnabled:!!bevel,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel});
 return sl(g,geo,mat,0,0,start+bevel);
}
function rackPower(parent){
 const ports={ac1:null,ac2:null,ac3:null,ac4:null},coat=kt(0x292d33,.38,.49),edge=kt(0x393d43,.38,.49),
  shadow=kt(0x090a0e,.07,.51),resin=kt(0x202329,.07,.51),
  core=kt(0x3a3c40,.07,.51),metal=kt(0x94979c,.63,.38),brass=kt(0x986b39,.63,.38);
 // Prototype sockets are cloned and merged once with the static rail.
 function socket(big){
  const g=new Oe();
  const body=pduProfile(big?32.6:33.8,big?41:24.1,0,2.15);
  const well=()=>pduProfile(big?25.5:29.8,big?34.7:21.75,big?0:6.7,1.95,true);
  body.holes.push(well());
  pduPart(g,body,resin,.03,3.35,.19);
  const liner=pduProfile(big?29:31.2,big?38:23.1,0,1.9);
  liner.holes.push(well());pduPart(g,liner,shadow,3.32,17.03);
  const tongue=pduProfile(big?19.5:22.72,big?27.5:15.58,big?0:5.7,1.14);
  const pins=big?[[2.9,-9],[2.9,9],[-3.1,0]]:[[-7,2],[7,2],[0,-2]];
  for(const [x,y] of pins){
   tongue.holes.push(pduProfile(big?2.8:2.56,big?6.2:4.78,0,0,true,x,y));
   for(const d of xe)C(g,brass,x+d*(big?1.26:1.16),y,10.5,.16,big?5:3.88,10.9);
  }
  pduPart(g,tongue,core,.58,17.04,.17);
  C(g,shadow,0,0,17.65,big?29:31.25,big?38:23.1,1.3);
  return g;
 }
 const outlets=[socket(false),socket(true)];
 // The two banks mirror their spacing around the central nameplate.
 // The sockets themselves keep the same key orientation in both banks.
 const offset=[0,25.5,76,127,152.5,191,216.5,267,317.5,343,380.5,406];
 const upper=offset.map((k,i)=>({y:506-k,big:i===2||i===7}));
 const slots=upper.concat(upper.slice().reverse().map(({y,big})=>({y:-56-y,big})));
 const face=pduProfile(53.6,1616,0,.85,false,0,135);
 for(const {y,big} of slots)face.holes.push(pduProfile(big?29.5:31.75,big?39:23.54,0,0,true,0,y));
 const faceGeo=new vs(face,{depth:1.24,curveSegments:2,bevelEnabled:false});
 const screw=(g,x,y,z)=>{
  yt(g,metal,x,y,z,2.23,1,'z',10);
  for(const i of [0,1])C(g,shadow,x,y,z-.51,2.7,.53,.09).rotation.z=i*Math.PI/2+.3;
 };
 // Numbering is one narrow shared print strip per bank. It leaves the front
 // panel perforations open all the way through the powder-coated steel.
 const print=(w,h,s,draw)=>{
   const mat=hi(w,h,s,draw);
   mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-8;
   return mat;
 };
 const strip=[0,1].map(bank=>print(8,444,7,c=>{
   c.fillStyle='#34383e';c.fillRect(0,0,8,444);
   c.fillStyle='#adb4bb';c.fillRect(.45,1,.25,442);
   c.font='bold 3.85px sans-serif';c.textAlign='center';c.textBaseline='middle';
   const group=slots.slice(bank*12,bank*12+12);
   group.forEach((slot,i)=>{
    const y=group[0].y-slot.y+19;
    c.fillStyle='#e2e4e6';c.fillText(String(12*bank+i+1),4.3,y,6.3);
    c.fillStyle='#889399';c.fillRect(.7,y-5.1,5.9,.23);
   });
 }));
 const nameplate=print(47,74,7,c=>{
  c.fillStyle='#292c31';c.fillRect(0,0,47,74);
  c.textAlign='center';c.translate(23.5,37);c.rotate(Math.PI/2);
  c.font='900 18px Arial';c.fillStyle='#eb4351';c.fillText('APC',0,-5);
  c.font='4px Arial';c.fillStyle='#d2d5d8';c.fillText('by Schneider Electric',0,1.6);
  c.font='bold 5px Arial';c.fillText('Basic Rack PDU',0,12.3);
 });
 const rating=print(42,76,7,c=>{
   c.fillStyle='#292c31';c.fillRect(0,0,42,76);
   c.translate(21,38);c.rotate(Math.PI/2);c.textAlign='left';c.fillStyle='#e4e6e7';
   c.font='bold 6.8px Arial';c.fillText('AP7553',-33,-10);
   c.font='4.3px Arial';c.fillText('230 V~   32 A   50/60 Hz',-33,-2);
   c.fillText('20 × C13        4 × C19',-33,5);
   c.fillText('32 A MAX TOTAL',-33,12);
 });
 const breakers=print(46,60,7,c=>{
  c.fillStyle='#22252b';c.fillRect(0,0,46,60);c.fillStyle='#eceded';c.textAlign='center';
  c.font='bold 5px Arial';
  for(const i of [0,1]){c.fillText('I',13+20*i,9);c.fillText('O',13+20*i,47);c.fillText('16 A',13+20*i,55)}
 });
 for(const side of xe){
  const x=side*272,g=Xe(parent,x,0,-544),a=side<0,feed=a?'A':'B';
  const tape=a?'#266394':'#bf651e';
  const wireNums=a?[1,2]:[4,3];
  g.name='AP7553 / '+feed;
  // Folded case, end caps, channel seams and rear mounting buttons.
  sl(g,faceGeo,coat,0,0,3);
  C(g,coat,0,135,46.25,55.8,1618,1.5);
  for(const d of xe){
   C(g,coat,d*27.25,135,25,1.5,1617,43.9,.48);
   C(g,edge,d*26.56,135,3.8,1.15,1616,1.38,.29);
   C(g,shadow,d*27.98,135,40,.14,1614,.89);
   C(g,edge,0,135+d*808.75,25,55.94,1.5,44,.32);
   for(const y of [-645,914])screw(g,d*19,y,2.6);
   for(const y of [-594,-132,76,538])yt(g,shadow,d*14.5,y,2.97,1.62,.2,'z',10);
   const py=135+692*d;
   C(g,edge,side*10,py,47.72,31,48,1.52,.45);
   yt(g,metal,side*10,py,48.84,5.2,4,'z',12);
  }
  for(const [i,{y,big}] of slots.entries()){
   const block=outlets[+big].clone();block.position.y=y;g.add(block);
   if(i===11||i===12){
    const id=wireNums[i-11];
    ports['ac'+id]=[x,y,-544];
    const yy=y+(i===11?-1:1)*37;
    // Service labels belong to this installation, separate from OEM silk.
    const marker=print(43,16,8,c=>{
      c.fillStyle='#e8ecec';c.fillRect(0,0,43,16);c.fillStyle=tape;c.fillRect(0,0,15,16);
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffffff';
      c.font='bold 11.2px Arial';c.fillText(feed,7.5,8.6);
      c.font='bold 8.2px Arial';c.fillStyle='#202930';c.fillText('AC '+id,29,8.5);
    });
    Le(g,marker,0,yy,2.86,43,16,'rear');
   }
  }
  for(const i of [0,1])Le(g,strip[i],21.35,slots[12*i].y-203,2.915,8,444,'rear');
  Le(g,nameplate,0,-28,2.905,47,74,'rear');
  Le(g,rating,0,687,2.905,42,76,'rear');
  // The two branch protectors sit on a raised enclosure at the head.
  C(g,coat,0,848,-16.7,55,104,39.5,1.32);
  C(g,edge,0,848,-36.9,54.6,103.6,1.2,.45);
  Le(g,breakers,0,839,-37.62,46,60,'rear');
  for(const d of xe){
   const cx=d*10;
   C(g,shadow,cx,841,-39.1,18.8,28,3.6,.75);
   C(g,resin,cx,841,-41.1,15.65,24,2.5,.65);
   C(g,edge,cx,841,-44.5,13.8,19,7.8,1.1).rotation.x=-.22;
   C(g,metal,cx,844.8,-49.4,7.9,1.32,.38);
   for(const y of [803,893])screw(g,d*19.5,y,-38);
  }
  // The input cord is shown only up to its grommet at the overhead tray.
  yt(g,resin,0,948,25,14.6,7,'y',8);
  yt(g,shadow,0,953,25,11.6,4,'y',16);
  sl(g,new ja(9.3,12.4,14,16),resin,0,961,25);
  yt(g,shadow,0,993,25,8.46,54,'y',16);
  yt(g,resin,0,1020,25,14.75,4.9,'y',16);
 }
 return ports;
}
// C14 male cord connector. At full engagement the stop is at local z=0,
// the 15 mm shroud is inside the PDU and the 9.5 mm jacket starts at z=-52.
function pduPlug(parent){
 if(pduPlug.model){
   const copy=pduPlug.model.clone();parent.add(copy);return copy;
 }
 const g=new Oe(),shell=kt(0x26292e,.07,.51),grip=kt(0x34373d,.07,.51),
  dark=kt(0x15171b,.07,.51),nickel=kt(0xc3bda9,.63,.38);
 const nose=pduProfile(28.76,20.76,6.64,1.69);
 nose.holes.push(pduProfile(24.3,16.32,6.04,1.48,true));
 pduPart(g,nose,shell,-.12,15,.1);
 for(const x of [-7,0,7]){
  const y=x?2:-2,z=x?12:13.45;
  C(g,nickel,x,y,(z-.2)*.5,2,4,z+.2,.22);
 }
 // Moulded shoulder, a rounded taper to the heel, and paired grip ribs.
 const loops=[[0,14.5,11.48,2.4],[1.7,14.5,11.48,2.4],[2.5,14.05,11.14,2.55],
   [4.9,13.85,10.83,2.6],[12.1,13.72,10.72,2.7],[24.8,12.07,9.75,3.55],
   [27.1,11.75,9.5,3.7],[27.6,12.25,9.9,3.9],[29.3,12.25,9.9,3.9],
   [30.4,11.48,9.22,4.2],[32.5,7.6,7.45,6.6]];
 const verts=[],indices=[],n=16;
 for(const [i,[z,w,h,r]] of loops.entries()){
   for(let j=0;j<n;j++){
    const q=Math.floor(j/4),angle=(q+(j%4)/3)*Math.PI/2;
    const k=i*n+j,l=i*n+(j+1)%n;
    verts.push((q===0||q===3?1:-1)*(w-r)+r*Math.cos(angle),
      (q<2?1:-1)*(h-r)+r*Math.sin(angle),-z);
    if(i)indices.push(k-n,k,l,l,l-n,k-n);
   }
 }
 for(let j=1,u=(loops.length-1)*n;j<n-1;j++)indices.push(0,j,j+1,u,u+j+1,u+j);
 const body=new Ye();body.setAttribute('position',new Fe(new Float32Array(verts),3));
 body.setIndex(indices);body.computeVertexNormals();sl(g,body,shell,0,0,0);
 for(const d of xe){
  for(let j=0;j<7;j++){
   const z=14.2+j*1.5;
   yt(g,grip,0,d*(10.74-(z-12.1)*.076),-z,.36,14.6,'x',8);
  }
  C(g,grip,d*13.94,0,-8.53,.4,11.94,6.68,.18);
 }
 function boot(begin,end,r1,r2,material){
  sl(g,new ja(r1,r2,end-begin,18),material,0,0,-(begin+end)*.5).rotation.x=Math.PI/2;
 }
 boot(31.4,52,5.9,4.91,dark);
 for(let j=0;j<5;j++){
  const z=32+j*4.12,r=7.46-j*.49;
  boot(z,z+3.25,r,r-.34,shell);
  if(j!==4)for(const d of xe){
   const v=d*(r-1.24);
   C(g,shell,j%2?v:0,j%2?0:v,-z-3.66,j%2?1.48:3.25,j%2?3.25:1.48,1.16);
  }
 }
 Fo(g);pduPlug.model=g;const result=g.clone();parent.add(result);return result;
}

// RackLab / model/switch.js
// Rack coordinates in mm. The port faces point towards -Z, so the readable
// left edge of each panel is on the +X side. No harness or moving plug here.
function switchStack(parent){
 const rack=Xe(parent),ports={},dies=new Map(),pitch=44.45;
 rack.name='U40–42 • Network switches';
 const zinc=kt(0xb9c1c4,.58,.39),nickel=kt(0x878e94,.58,.39),bright=kt(0xdee2e1,.58,.39);
 const paint=kt(0x333943,.26,.54),inner=kt(0x242a32,.26,.54),voidMat=kt(0x090c11,.26,.54);
 const brass=kt(0xcd9c4b,.58,.39),handle=kt(0x367496,.26,.54),amber=kt(0xd5a63b,.26,.54);
 const faceH=43.6,width=438;
 // Triangulate the rear-facing cap only. The same outlines drive sight lines,
 // ray picking and the socket liners, with no invisible sheet over a port.
 function panel(g,z,mat,holes){
  const shape=new Zs();
  shape.moveTo(-219,-21.8);shape.lineTo(-219,21.8);
  shape.lineTo(219,21.8);shape.lineTo(219,-21.8);shape.closePath();
  for(const [x,y,poly,s] of holes){
   const loop=new Gs(),path=s>0?poly:poly.slice().reverse();
   for(let i=0;i<path.length;i++){
    const a=x+path[i][0],b=y+s*path[i][1];
    if(i)loop.lineTo(a,b);else loop.moveTo(a,b);
   }
   loop.closePath();shape.holes.push(loop);
  }
  const source=new vs(shape,{depth:.25,bevelEnabled:false});
  const count=source.groups[0].count/2,xyz=source.attributes.position.array.slice(0,count*3);
  const geom=new Ye(),uv=new Float32Array(count*2);
  for(let i=0;i<count;i++){
   uv[2*i]=.5-xyz[3*i]/width;uv[2*i+1]=.5+xyz[3*i+1]/faceH;
  }
  geom.setAttribute('position',new Fe(xyz,3));geom.setAttribute('uv',new Fe(uv,2));
  geom.computeVertexNormals();source.dispose();sl(g,geom,mat,0,0,z);
 }
 const rect=(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
 const rj=[[-6.1,-4.48],[6.1,-4.48],[6.1,4.15],[3.65,4.15],[3.65,5.16],[2.65,5.16],[2.65,6.48],[-2.65,6.48],[-2.65,5.16],[-3.65,5.16],[-3.65,4.15],[-6.1,4.15]];
 const sfp=rect(13.75,9.35),qsfp=rect(18.4,9.7),osfp=rect(22.9,13.8);
 // Inward-facing, reusable sheet metal throat. Each aperture is physically
 // open, including the keyed step in the jacks and both LC ferrule centres.
 function sleeve(g,poly,d,mat,x,y,z,sign=1){
  const key=poly.join('/')+'@'+d;
  let geo=dies.get(key);
  if(!geo){
   const a=[];
   for(let j=0;j<poly.length;j++){
    const p=poly[j],q=poly[(j+1)%poly.length];
    a.push(...p,0,...p,d,...q,d,...p,0,...q,d,...q,0);
   }
   geo=new Ye();geo.setAttribute('position',new Fe(new Float32Array(a),3));geo.computeVertexNormals();
   dies.set(key,geo);
  }
  sl(g,geo,mat,x,y,z).scale.y=sign;
 }
 function hardware(g,x,y,z,d){
  yt(g,nickel,x,y,z+d*.43,4.5,.83,'z',12);
  yt(g,bright,x,y,z+d*1.74,3.45,1.9,'z',12);
  for(const a of [-.27,1.3])C(g,paint,x,y,z+d*2.72,4.1,.86,.12).rotation.z=a;
 }
 function mount(g,nv,end){
  const lid=nv?paint:zinc,depth=end+3.2;
  // Folded side walls, an unobstructed socket bay and a closed service bay.
  for(const d of xe){
   C(g,lid,0,d*21.32,end-depth/2,438,.96,depth);
   C(g,lid,d*218.4,0,end-depth/2,1.2,41.68,depth);
   C(g,nickel,d*221.3,0,450,4.6,26,640);
   C(g,nickel,d*221,0,270.5,4,34,541);
   for(const dy of [-11.55,11.55])C(g,zinc,d*223.6,dy,450,.4,1.55,640);
   for(const face of [-1,1]){
    const z=face<0?0:770;
    C(g,nickel,d*227.81,0,z+face*1.04,20.72,41.85,2.08);
    for(const k of xe)C(g,nickel,d*240.04,k*14.98,z+face*1.04,3.74,11.89,2.08);
    C(g,zinc,d*221,0,z-face*28,4.6,38,56);
    for(const y of [-15.875,15.875])hardware(g,d*232.55,y,z+face*2.08,face);
   }
   for(const z of [10,end*.37,end*.69,end-12])yt(g,nv?nickel:bright,d*205.8,21.8,z,2.1,.15,'y',8);
  }
  C(g,inner,0,0,(end+68)/2,435.6,41.68,end-68);
  for(const d of xe)C(g,inner,d*217.4,0,34,.4,41.7,72);
 }
 // A common fan/PSU atlas is used by both 7050s. The grilles and legends
 // are screen printed here, the fan carriers, latches and sockets are solid.
 const serviceSkins=[];
 function service(g,nv,end){
  const count=nv?7:4,step=nv?44.8:55.25,ps=nv?184.8:173.2;
  const tint=nv?amber:handle;
  const mat=serviceSkins[+nv]??=hi(436,42,4,c=>{
   c.translate(218,21);
   function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(x-w/2,y-h/2,w,h)}
   function dot(x,y,r,k){c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
   function mark(t,x,y,h,col){c.fillStyle=col;c.textAlign='center';c.font='bold '+h+'px sans-serif';c.fillText(t,x,y)}
   box(0,0,436,42,'#242a32');
   for(let j=0;j<count;j++){
    const x=(j-(count-1)/2)*step;
    box(x,0,step-1.4,40,nv?'#454950':'#979fa3');dot(x,-1,18.4,'#141a20');
    for(let k=0;k<7;k++){
     c.save();c.translate(x,-1);c.rotate(k*.8976);
     c.fillStyle='#333941';c.beginPath();c.moveTo(-2,0);c.quadraticCurveTo(-7,-6,-3,-17);
     c.lineTo(3,-16);c.quadraticCurveTo(-2,-6,2,0);c.fill();c.restore();
    }
    dot(x,-1,6,'#11171e');
    for(let k=-5;k<=5;k++)box(x,-1+k*3.15,Math.sqrt(343-k*k*9.93)*2,1.11,nv?'#55595f':'#a7b1b7');
    for(const d of xe)box(x+d*10,-1,1.12,31,nv?'#55595f':'#a7b1b7');
    box(x+step/2-4,14,6,7,'#242830');mark(j+1,x+step/2-4,15.3,3.7,'#e7f0f4');
    dot(x-step/2+4,15,1.24,'#56996e');
   }
   for(const d of xe){
    const x=d*ps;
    box(x,0,nv?54:79,40,nv?'#55585b':'#bac1c4');
    for(let j=0;j<10;j++)for(let k=0;k<(nv?14:20);k++)
     dot(x+(k-(nv?6.5:9.5))*3.67+(j%2)*1.63,-16.4+j*3.65,1.52,'#1c242a');
    box(x,14,23,5.5,'#262b32');mark('PSU '+(d<0?'1':'2'),x,15.4,3.5,'#e0e5e8');
   }
   if(!nv){
    for(const d of xe){
     const x=d*121.5;
     box(x,0,19.8,40,'#b4bcc3');
     box(x,-7,14.4,11.4,'#141c25');box(x,-12.8,5.9,3.5,'#141c25');
     for(let k=0;k<8;k++)box(x-3.5+k,-2.9,.53,1.61,'#d4b26c');
     mark(d<0?'CONSOLE':'MGMT',x,3.5,3.16,'#17283c');
     box(x,11,13.3,5.6,'#151e27');box(x,12,11.7,1.4,'#46769b');
    }
   }
  });
  Le(g,mat,0,0,end+.1,436,42,'front');
  for(let i=0;i<count;i++){
   const x=(i-(count-1)/2)*step;
   for(const d of xe)C(g,tint,x+d*16,0,end+4,2.6,6.8,8);
   C(g,tint,x,0,end+8.7,34.6,7.1,1.8);
   C(g,nv?paint:nickel,x,0,end+9.72,22,2.4,.39);
  }
  for(const d of xe){
   const x=d*ps;
   C(g,paint,x,1.7,end+1.8,28,20,3.6);
   C(g,voidMat,x,1.7,end+3.7,23,15,.65);
   for(const k of [-1,0,1])C(g,bright,x+7*k,k?.2:5.6,end+5.3,1.52,4.2,2.5);
   for(const k of xe)C(g,tint,x+d*20,k*11,end+5.5,2.2,2.3,11);
   C(g,tint,x+d*20,0,end+11.1,2.2,24,2.25);
  }
 }
 // SFP-25G-SR, matching the server's 6.25 mm duplex LC pitch and ferrule
 // offset. The bail stays parked above the two fully open keyed bores.
 function optics(g,x,y){
  const p=Xe(g,x,y,-18);
  // The LC face stands 14 mm proud of the U41 panel. Continue the
  // module to its edge connector at the back of the 45 mm cage.
  C(p,nickel,0,0,31.4,13.48,8.45,43.2);
  C(p,handle,0,0,55.43,9.54,1,4.86);
  C(p,paint,0,0,58.5,13.45,8.4,1);
  for(const d of xe){
   C(p,inner,0,d*2.67,55.78,13.45,3.72,4.44);
   C(p,inner,d*5.8,0,55.78,1.85,1.62,4.44);
   const leaf=[[53.89,.81],[55.42,.532],[56.1,.532],[58,.69],[58,.8],[56.1,.65],[55.42,.65],[53.89,.92]];
   for(let k=0;k<10;k++){
    const u=(k-4.5)*.8;
    C(p,brass,u,d*.516,55.27,.51,.032,3.62);
    netSheet(p,brass,u,0,0,leaf.map(([z,h])=>[z,h*d]),[],[],.32,'x');
   }
  }
  C(p,bright,0,-3.85,4.95,13.47,.75,9.9);
  C(p,zinc,0,.25,4.95,.72,7.64,9.9);
  for(const d of xe){
   const u=d*3.125;
   C(p,zinc,d*6.39,.24,4.95,.72,8,9.9);
   for(const s of xe){
    C(p,bright,u+s*1.97,3.55,4.95,1.5,1.31,9.9);
    C(p,inner,u+s*2.535,-.37,5.6,.21,6.1,8.43);
   }
   C(p,voidMat,u,-.47,9.59,5.52,6.21,.4);
   const ring=Array.from({length:12},(_,i)=>[1.37*Math.cos(i*Math.PI/6),1.37*Math.sin(i*Math.PI/6)]);
   netSheet(p,zinc,u,-.51,8.25,ring,[],[[0,0,.71]],1.73);
   yt(p,voidMat,u,-.51,9.25,.69,.27,'z',12);
   C(p,nickel,d*6.86,1.1,2.53,.38,7.55,1.1).rotation.x=-.29;
   for(const s of xe)C(p,nickel,u+s*2.47,-.4,.66,.27,5.82,1.46);
   C(p,inner,u,-3.42,5.48,4.87,.12,8.24);
   C(p,bright,u,-3.57,.09,4.86,.41,.23);
   yt(p,bright,d*6.86,-2.18,3.51,.66,.64,'x',10);
   for(let k=0;k<4;k++)C(p,bright,d*(.91+k*1.55),4.23,12.15,1.09,.43,3.26);
  }
  C(p,handle,0,4.72,1.15,14,.84,2.32);
  C(p,bright,0,4.73,-.07,12.9,.56,.21);
  for(const d of xe){
   const x=d*3.125;
   netSheet(p,bright,x,5.16,1.12,[[-.87,.57*d],[.87,.57*d],[0,-.59*d]],[],[],.065,'y');
  }
 }
 // The finned plug's paddle is 2.6 mm below the cage centre. Its guard
 // lips pass above and below this socket, outside the two contact rows.
 const osfpSeat=new Oe();
 {
  C(osfpSeat,paint,0,0,64.76,20.64,4.9,2.48);
  const row=Xe(osfpSeat);
  C(row,inner,0,1.75,60.65,20.64,1.4,5.74);
  C(row,inner,9.91,0,60.65,.82,2.1,5.74);
  const leaf=[[58.54,1.05],[60.29,.535],[60.74,.535],[63.52,.92],
    [63.52,1.04],[60.74,.65],[60.29,.65],[58.54,1.17]];
  for(let j=0;j<30;j++)netSheet(row,brass,(j-14.5)*.6-.15,0,0,leaf,[],[],.23,'x');
  const lower=row.clone();lower.rotation.z=Math.PI;osfpSeat.add(lower);
 }
 function unit(kind,u,depth){
  const nv=kind==='ib',lan=kind==='lan',cy=-844.45+pitch*(u-.5),front=nv?-5:-4,end=depth+front;
  const g=Xe(rack,0,cy,-420),name=nv?'QM9700':lan?'7050TX3-48C8':'7050SX3-48YC8';
  g.name='U'+u+' '+name;
  mount(g,nv,end);service(g,nv,end);
  function locate(name,x,y,z){
   ports[name]=[x,cy+y,z-420].map(v=>Math.round(v*1000)/1000);
  }
  const holes=[];
  const face=hi(width,44,7,c=>{
   // Canvas axes face the observer. All dimensions below stay in rack axes.
   c.translate(219,22);c.scale(1,44/faceH);
   const text=(x,y,t,h,col,limit=100)=>{
    c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';
    c.font='bold '+h+'px Arial, sans-serif';c.fillText(t,-x,-y,limit);
   };
   const bar=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(-x-w*.5,-y-h*.5,w,h)};
   const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(-x,-y,r,0,7);c.fill()};
   const slot=(x,y,poly,sign=1,stroke='#d6dcde')=>{
    c.beginPath();
    for(let j=0;j<poly.length;j++){
     const a=-x-poly[j][0],b=-y-sign*poly[j][1];
     if(j)c.lineTo(a,b);else c.moveTo(a,b);
    }
    c.closePath();c.lineWidth=.7;c.strokeStyle=stroke;c.stroke();
    holes.push([x,y,poly,sign]);
   };
   const cut=(x,y,w,h)=>{
    bar(x,y,w,h,'#707881');bar(x-.13,y+.08,w-.35,h-.38,'#10161b');
    bar(x,y+h*.5-.3,w-.26,.45,'#22292e');
    bar(x,y-h*.5,w,.24,'#f4f5f6');
   };
   function jack(x,y,s,fitted=false){
    bar(x,y,13.4,9.6,'#24262a');
    slot(x,y,rj,s,'#171b20');
    sleeve(g,rj,1.25,inner,x,y,front,s);
    sleeve(g,rj,13.75,voidMat,x,y,front+1.25,s);
    C(g,voidMat,x,y+1.03*s,front+15.3,12.54,11.03,.6);
    for(let j=0;j<8;j++){
     // The two patched jacks have loaded springs under the exposed blades.
     if(fitted){
      const leaf=[[6.55,-4.27],[8.1,-4.1],[8.3,-4.1],[15,-4.23],
        [15,-4.43],[8.3,-4.3],[8.1,-4.3],[6.55,-4.47]];
      netSheet(g,brass,x+ptgRJPin(j),y,front,leaf,[],[],.43,'x');continue;
     }
     const a=x+(j-3.5)*1.016;
     const b=C(g,brass,a,y-3.34*s,front+10.55,.43,.29,7.62);
     b.rotation.x=-.158*s;
    }
    for(const d of xe){
     const a=x+d*4.96,b=y+s*5.49;
     bar(a,b,2.1,1.54,'#323638');bar(a,b,1.33,.93,'#838973');
     bar(a+.11,b+.26,.94,.19,'#bbc49e');
    }
   }
   function bay(x,y,poly,s,fitted=false){
    const big=poly===osfp,fiber=poly===sfp,w=poly[1][0]*2,h=poly[2][1]*2;
    const length=big?66:fiber?45:55;
    bar(x,y,w+.87,h+.96,big?'#87939e':'#aab4bb');
    slot(x,y,poly,s,big?'#9ea9b0':'#d0d5d3');
    sleeve(g,poly,1.5,nickel,x,y,front,s);
    sleeve(g,poly,6.1,paint,x,y,front+1.5,s);
    sleeve(g,poly,length-7.6,voidMat,x,y,front+7.6,s);
    C(g,voidMat,x,y,front+length+.2,w,h,.4);
    if(big){
     const seat=osfpSeat.clone();seat.position.set(x,y-2.6*s,front);
     if(s<0)seat.rotation.z=Math.PI;
     g.add(seat);
    }else if(!fitted){
     C(g,paint,x,y,front+length-.53,w-2.46,h*.42,.94);
     C(g,voidMat,x,y,front+length-1.08,w-3.3,1.23,.37);
    }
    // Flat spring fingers and stamped shield relief sit flush with the cage.
    if(big){
     for(const d of xe){
      C(g,nickel,x+d*8.23,y-6.88*s,front+5.18,2.83,.04,6.77);
      C(g,inner,x+d*8.23,y-6.83*s,front+5.18,2.31,.035,5.82);
      C(g,nickel,x+d*8.23,y-6.79*s,front+6.94,1.65,.03,1.54);
      C(g,nickel,x+d*11.41,y-2.64*s,front+5.1,.05,1.25,5.12);
     }
    }
    for(const d of xe){
     bar(x+d*(w/2-.48),y+s*(h/2+.46),.67,.46,'#222831');
     if(big)for(let i=0;i<2;i++){
      const f=x+d*(3.8+i*3.72);
      bar(f,y-s*7.32,2.34,.47,'#b9c0c2');bar(f,y-s*7.52,1.86,.26,'#606d78');
     }
     if(big){
      for(let j=0;j<4;j++)bar(x+d*(1.35+j*2.66),y+s*7.35,1.25,.44,'#d0d6db');
      C(g,nickel,x+d*(w/2-.05),y+s*2.1,front+4.6,.075,1.21,4.25);
     }
    }
   }
   const panelBase=c.createLinearGradient(0,-22,0,22);
   for(const [a,tone] of (nv?[[0,'#242b31'],[.18,'#171c20'],[.76,'#101317'],[1,'#20252b']]:
     [[0,'#e2e6e6'],[.24,'#bdc2c4'],[.58,'#ced2d2'],[.91,'#b3babc'],[1,'#d8dbdc']]))panelBase.addColorStop(a,tone);
   bar(0,0,438,43.6,panelBase);
   for(const d of xe)bar(0,d*21.48,438,.48,nv?'#2b3034':'#a1a8ac');
   if(!nv){
    const navy='#192f4d';
    for(let j=0;j<104;j++){
     const x=213.57-j*4.14;
     if(Math.abs(x)<192&&Math.abs(x)>43)cut(x,16.53,3.03,2.82);
     if(Math.abs(x)<192)cut(x,20.08,3.03,2.42);
     if(Math.abs(x)>41.8)cut(x,-20.1,3.27,2.1);
    }
    text(205.45,19.62,'ARISTA',4.36,navy,24.85);
    text(205.45,16.05,name,2.64,navy,25.1);
    for(let j=0;j<4;j++){
     const x=-195.98-j*5.93;
     text(x,19.56,['SYS','FAN','P1','P2'][j],2.08,navy,5.44);
     dot(x,16.7,1.12,'#21292a');dot(x,16.7,.74,j>1?'#475848':'#698675');
    }
    for(const d of xe){
     for(let b=0;b<2;b++){
      const x=d*(169.2-b*86.4);
      bar(x,0,86.25,29.55,'#484f56');bar(x,0,85.53,28.72,lan?'#aeb3b2':'#899396');
      if(!lan)bar(x,0,85.62,4.43,'#56c5c4');
     }
    }
    const arrow=(x,y,n,up)=>{
     text(x+1.42,y,n,2.65,'#101c29',3.82);
     c.fillStyle='#20324a';c.beginPath();c.moveTo(-x+1.17,-y-.91*up);
     c.lineTo(-x+.2,-y+.77*up);c.lineTo(-x+2.14,-y+.77*up);c.fill();
    };
    for(let j=0;j<24;j++){
     const x=+(j<12?205.2-14.4*j:-46.8-14.4*(j-12)).toFixed(2);
     for(const s of xe){
      const y=s*7.8,n=2*j+(s>0?1:2);
      if(lan){
       jack(x,y,s,s===1&&j<2);
       if(s===1&&j<2)locate(j?'lan2':'lan1',x,y,front);
      }else{
       bay(x,y,sfp,s,s===1&&j>=22);
       if(s===1&&j>=22){optics(g,x,y);locate(j===22?'lc1':'lc2',x,y,-18)}
       for(let a=-3;a<=3;a++)bar(x+1.75*a,y+s*5.32,1.1,.67,'#626e76');
      }
      arrow(x+s*3.42,lan?-16.58:0,n,s);
     }
    }
    bar(0,0,79.55,28.66,'#434a52');bar(0,lan?-16.58:0,79.63,4.06,'#8985bd');
    for(let j=0;j<4;j++){
     const x=(1.5-j)*19.56;
     for(const s of xe){
      bay(x,7.8*s,qsfp,s);
      arrow(x+s*4.33,lan?16.15:0,49+j*2+(s<0?1:0),s);
      for(let k=0;k<4;k++){
       const a=x+(k-1.5)*3.27,b=lan?-16.55:s*15.96;
       dot(a,b,.99,'#373e48');dot(a,b,.51,'#171f24');
      }
     }
    }
    if(lan)for(let j=0;j<43;j++)for(let k=0;k<3;k++)dot((j-21)*1.8+(k%2)*.9,(k-1)*1.36,.68,'#161c22');
    for(const x of [129.6,-129.6,40.2,-40.2]){
     const y=18.1;
     dot(x,y,2.14,'#90989c');dot(x,y,1.47,'#e0e3e3');bar(x,y,2.06,.4,'#626971');bar(x,y,.42,2.1,'#626971');
    }
   }else{
    const pale='#d6dcde';
    for(let i=0;i<16;i++){
     const x=+(192.6-23.65*i-2.2*Math.floor(i/4)).toFixed(2);
     for(const s of xe){
      bay(x,10*s,osfp,s);
      if(i===0&&s===1)locate('ib',x,10,front);
      text(x+4.97*s,.05,2*i+(s>0?1:2),2.96,pale);
      text(x+1.41*s,.05,s>0?'▲':'▼',2.39,pale);
      for(const d of xe){
       const a=x+2.28*d;
       dot(a,s*18.99,.81,'#697883');dot(a,s*18.99,.47,'#99a7a9');
       bar(x+6.82*d,s*19.18,5.67,.96,'#3b4245');
      }
     }
    }
    for(let j=0;j<7;j++)for(let k=0;k<2;k++)bar(209.2+5.76*k,6.15+j*2.22,4.41,1.19,'#51595b');
    for(let j=0;j<6;j++)for(let k=0;k<3;k++)bar(-182.8-5.9*k,-7.52-j*2.37,4.61,1.26,'#4c5559');
    dot(210,-6.2,1.87,'#6a7378');dot(210,.36,.76,'#708f35');text(210,-2.62,'UID',1.6,pale);
    for(let j=0;j<4;j++){
     const y=16-j*3.74;
     dot(-183.92,y,.87,'#83948c');text(-186.64,y,['!','↻','F','T'][j],2.13,pale);
    }
    bar(-192.08,10.25,5.64,13.2,'#87929a');bar(-192.08,10.25,4.33,12.1,'#10161d');
    bar(-193.12,10.25,1.33,10.73,'#677681');text(-192.15,1.45,'USB',1.83,pale);
    for(const s of xe)jack(-206.47,8.58+6.24*s,s);
    text(-206.44,-5.97,'MGMT   CON',2.13,pale);
    bar(-206.58,-14.85,17.89,9.77,'#282b2d');
    text(-206.58,-13.16,'NVIDIA',3.51,'#99c93d',15.94);text(-206.58,-17.06,name,2.47,pale,15.87);
   }
  });
  face.metalness=.29;face.roughness=.54;
  panel(g,front,face,holes);
  // Close the narrow exposed return of the faceplate outside the port field.
  for(const d of xe){
   C(g,nv?paint:nickel,d*218.45,0,(front-3.2)/2,1.1,43.6,-3.2-front);
   C(g,nv?paint:nickel,0,d*21.4,(front-3.2)/2,436,.8,-3.2-front);
  }
 }
 unit('lan',40,467);unit('lc',41,468);unit('ib',42,660);
 Fo(rack);
 return ports;
}

// RackLab / model/plug.js
// MCP7Y00-N01A P1, twin 400G, finned OSFP. Coordinates are millimetres
// from the QM9700 cage mouth. Move the supplied parent along -Z to withdraw.
// Slide tab.position.z from 0 to -4.5 before the axial stroke.
function rackIbPlug(parent){
 const body=Xe(parent),tab=Xe(parent);
 body.name='MCP7Y00-N01A · P1 · 2 × NDR';
 tab.name='OSFP · 800G release';
 tab.userData.joint=true; // Fo must preserve the independent slide.
 const metal=c=>kt(c,.63,.37),poly=c=>kt(c,.08,.54);
 const shell=metal(0xbac1c5),lip=metal(0xdde1e2),edge=metal(0x8a949d);
 const slide=metal(0x777f89),dark=metal(0x434b56),gold=metal(0xe4b75b);
 const boot=poly(0x24292e),rubber=poly(0x14181e),pcb=poly(0x155844);
 const amber=poly(0xeeb329),rib=poly(0xffcf54);
 const ends=[[-4.4,-1.25,-48],[4.4,-1.25,-48]];
 // A rounded loop in XZ. Extrusion runs downwards from the upper surface.
 function outline(s,w,a,b,r,x=0){
  s.moveTo(x-w+r,a);s.lineTo(x+w-r,a);s.quadraticCurveTo(x+w,a,x+w,a+r);
  s.lineTo(x+w,b-r);s.quadraticCurveTo(x+w,b,x+w-r,b);s.lineTo(x-w+r,b);
  s.quadraticCurveTo(x-w,b,x-w,b-r);s.lineTo(x-w,a+r);s.quadraticCurveTo(x-w,a,x-w+r,a);s.closePath();
 }
 function flat(g,s,m,y,t,b=0){
  const geom=new vs(s,{depth:t,curveSegments:5,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:2});
  sl(g,geom,m,0,y,0).rotation.x=Math.PI/2;
 }
 // Split die-cast halves. The edge channels are recessed for the moving
 // stamped latch strips. The lower case and fin crowns span 13.00 mm.
 C(body,shell,0,-2.44,10.15,21.94,7.96,92.7,.3);
 C(body,edge,0,-1.79,33.1,22.49,.25,48.72);
 C(body,shell,0,-4.16,33.1,22.58,4.68,48.72,.19);
 C(body,shell,0,.08,33.1,22.58,3.47,48.72,.16);
 C(body,lip,0,-5.55,-13.73,22.58,1.9,44.94,.18);
 C(body,shell,0,1.835,18.98,22.58,.41,76.06,.11);
 C(body,shell,0,1.57,-5.21,21.94,.24,27.84);
 C(body,edge,0,2.065,17.49,21.65,.08,72.86);
 for(let j=0;j<8;j++){
  const x=(j-3.5)*2.985;
  netSheet(body,lip,x,0,0,[[-19.05,1.86],[-18.74,2.79],[-16.16,5.95],[-15.28,6.5],
    [51.34,6.5],[52.58,6.19],[54.16,4.36],[55.56,3.34],[56.2,1.86]],[],[],1.04,'x');
 }
 // The end guard has four pierced air slots. Its sloped leading edge
 // shields the card without hiding the contact faces from the end view.
 const guard=new Zs();
 outline(guard,11.28,53.54,63.8,.52);
 for(const x of [-7.68,-3.2,3.2,7.68]){
  const cut=new Gs();outline(cut,1.49,54.81,62.37,1.45,x);
  guard.holes.push(cut);
 }
 const roof=new vs(guard,{depth:3.97,curveSegments:5,bevelEnabled:false});
 const v=roof.attributes.position;
 for(let i=0;i<v.count;i++)v.setZ(i,v.getZ(i)*(1-.48*(v.getY(i)-53.54)/10.26));
 roof.computeVertexNormals();
 const cover=sl(body,roof,shell,0,2.01,0);
 cover.rotation.x=-Math.PI/2;cover.scale.y=-1;
 C(body,boot,0,-1.9,57.22,21.9,7.68,.55);
 netSheet(body,lip,0,-6.01,0,[[-8.14,56.8],[8.14,56.8],[8.14,62.48],[7.4,63.21],
   [-7.4,63.21],[-8.14,62.48]],[],[[-5.5,61.42,.72],[5.5,61.42,.72]],.92,'y');
 // 1 mm paddle, 0.60 mm pitch, staggered rows and shared Vcc lands.
 const py=-2.6;
 netSheet(body,pcb,0,py,0,[[-9.385,57.32],[9.385,57.32],[9.385,62.64],[-9.385,62.64]],[],[],1,'y');
 const bevel=netSheet(body,poly(0xc2a668),0,py,0,[[-9.385,62.64],[9.385,62.64],[9.1,62.96],[-9.1,62.96]],[],[],1,'y');
 const p=bevel.geometry.attributes.position;
 for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+(p.getZ(i)>.5?-1:1)*(p.getY(i)-62.64)*.8);
 bevel.geometry.computeVertexNormals();
 for(const d of xe){
  for(let j=0;j<30;j++){
   if(j===15)continue;
   const power=j===14,ground=j<13&&j%3===0||j>16&&j%3===2;
   const x=((power?14.5:j)-14.5)*.6-d*.15,a=58.68,b=62.96-(ground?.55:power?.85:1.4);
   C(body,gold,x,py+d*.5175,(a+b)/2,power?.98:.38,.035,b-a);
  }
  // Two fixed guide shoes and the formed return at the end of the slide.
  C(body,edge,d*10.965,-.89,-4.11,.075,5.22,5.7);
  C(body,edge,d*10.965,-.89,-16.2,.075,5.22,3.15);
  netSheet(tab,slide,d*11.145,0,0,[[-36.06,-2.93],[-33.17,-2.93],[-32.42,-4.53],
    [7.23,-4.53],[8.38,-3.49],[8.38,.68],[7.02,1.47],[-23.74,1.47],
    [-25.54,2.1],[-26.68,3.84],[-26.68,5.38],[-35.97,5.38]],
    [[-11.5,-1.4,7.15,2.55]],[],.24,'x');
  C(body,lip,d*11.065,-1.4,-13.75,.31,1.65,1.72,.1);
  C(tab,dark,d*11.26,-1.49,3.8,.042,5.76,.19);
  yt(body,edge,d*8.98,3.84,-20.62,1.51,.42,'y',16);
  yt(body,lip,d*8.98,4.04,-20.62,1.21,.26,'y',16);
  yt(body,dark,d*8.98,4.18,-20.62,.76,.06,'y',6);
  yt(body,edge,d*9.14,-6.51,-23.32,1.5,.13,'y',16);
  yt(body,dark,d*9.14,-6.6,-23.32,.79,.07,'y',6);
 }
 // End cap, latch bridge and short twin strain relief (drawing option 2).
 C(body,shell,0,1.88,-27.42,21.76,4.16,17.56,.48);
 C(body,edge,0,4.12,-31.08,21.28,.36,9.62,.13);
 C(body,dark,0,3.43,-23.98,21.85,1.89,.87,.23);
 C(body,lip,0,3.29,-22.78,21.87,1.69,1.42,.27);
 C(body,boot,0,-1.15,-38.84,20.77,10.46,5.53,1.5);
 C(body,rubber,0,-1.25,-41.25,19.65,9.47,2.84,1.25);
 for(const [x,y,z] of ends){
  yt(body,boot,x,y,-44.17,4.31,6.92,'z',24);
  for(const at of [-42.92,-44.22,-45.52])yt(body,rubber,x,y,at,4.362,.5,'z',24);
  yt(body,rubber,x,y,z+.55,4.06,.96,'z',24);
  yt(body,boot,x,y,z+.16,3.8,.32,'z',24);
 }
 // Moulded pull loop with a through opening, ribbed flanks and 800G legend.
 C(tab,lip,0,5,-30.88,22.48,1.13,10.4,.34);
 C(tab,amber,0,5.51,-34.32,22.47,1.36,3.34,.31);
 const loop=new Zs(),window=new Gs();
 outline(loop,11.19,-74.4,-34.32,5.12);outline(window,8.31,-61.98,-38.16,2.49);
 loop.holes.push(window);flat(tab,loop,amber,6.01,1.09,.2);
 for(const d of xe)for(let j=0;j<6;j++)C(tab,rib,d*9.81,6.21,-43.2-2.39*j,2.69,.28,.92,.13);
 for(const z of [-63.66,-72.04])C(tab,rib,0,6.21,z,14.65,.24,.52,.11);
 const mark=hi(16,6,16,c=>{
  c.fillStyle='#eeb329';c.fillRect(0,0,16,6);c.fillStyle='#523b12';c.textAlign='center';
  c.font='bold 5.12px Arial, sans-serif';c.fillText('800G',8,4.85,15);
 });
 mark.metalness=.08;mark.roughness=.54;
 const stamp=sl(tab,new gn(16,6),mark,0,6.235,-67.83);
 stamp.rotation.set(-Math.PI/2,0,Math.PI);
 // Underside identification is readable when the plug is out of its cage.
 const plate=hi(29,15,12,c=>{
  c.fillStyle='#e1e2de';c.fillRect(0,0,29,15);c.fillStyle='#293038';
  c.font='bold 2.8px sans-serif';c.fillText('NVIDIA',1.35,3.42);
  c.font='bold 2.13px monospace';c.fillText('MCP7Y00-N01A',1.35,6.25);
  c.font='1.81px monospace';c.fillText('1.5 m   30 AWG   800G',1.35,8.72);
  for(let i=0;i<61;i++)c.fillRect(1.43+.421*i,10.18,.1+((i*7+2)%11)*.021,3.39);
 });
 const tag=sl(body,new gn(29,15),plate,0,-6.52,26.9);
 tag.rotation.set(Math.PI/2,0,Math.PI/2);
 Fo(body);Fo(tab);
 return {ends,tab};
}

// RackLab / model/rackcord.js
// Every connector has one logical joint. The remote end stays on the frame.
// Only the cabinet owns these long runs. The short service leads are retained
// for the unplugged, stand-alone workstation and for the wiring close-ups.
const rackLinks=[
 ...[1,2,3,4].map(n=>({id:'ac'+n,type:'ac',owner:'psu-'+n,name:'AC '+n,port:'PSU '+n,far:'PDU '+(n<3?'A':'B')+' · '+([1,4].includes(n)?12:13),nearKey:'ac/'+n,colour:0x26282e,r:4.75})),
 ...[1,2].map(n=>({id:'lan'+n,type:'lan',owner:'riser-1',name:'LAN '+n,port:'万兆电口 '+n,far:'U40 · '+(2*n-1)+' 口',nearKey:'riser-1/plug'+n,colour:n===1?0x286fbd:0x148695,r:2.79})),
 ...[1,2].map(n=>({id:'lc'+n,type:'lc',owner:'ocp-1',name:'LC '+n,port:'SFP28 · P'+n,far:'U41 · '+(43+2*n)+' 口',nearKey:'ocp-1/plug'+n,colour:n===1?0x23beba:0x47ccc8,r:1})),
 {id:'ib',type:'ib',owner:'nic-1',name:'IB DAC',port:'CX-7 · OSFP',far:'U42 · 1 号笼',nearKey:'nic-1/plug',colour:0x25272e,r:3.6}
];
for(const item of rackLinks){
 item.farKey='patch/'+item.id+'/far';
 item.n=Number(item.id.at(-1))||1;
}
const rackLinkById=id=>rackLinks.find(x=>x.id===id);
function rackItem(s){
 if(!s.patch||!s.rack||s.step!==null||s.exploded||s.solo)return;
 const [id,side]=s.patch.split('/'),item=rackLinkById(id);
 if(item?.owner!==s.selected)return;
 const near=side==='near',key=near?item.nearKey:item.farKey;
 return {item,near,key,off:!!s.flags[key],side};
}
function rackAct(s){
 const value=rackItem(s);if(!value)return;
 const {item:d,near,key,off,side}=value;
 const label=(off?'接回':'拔出')+(near?d.port:d.far);
 return {key:'patch/'+d.id+'/'+side,flags:{[key]:+!off,...(near&&d.type!=='ac'?{[key.replace('/plug','/tab')]:0}:{}),...(!near&&d.type==='ac'?{['isolated/'+d.n]:+!off}:{})},safety:true,patch:true,label,title:label,part:d.owner,remove:!off};
}
// A tab or plug can also be operated from the card panel. Once the
// module itself is disturbed, finish it there before patching at the rack.
function plugOnly(s,item){
 return item.type!=='ac'&&(s.cursor[item.owner]||0)<=(item.type==='lan'?4:2);
}
function rackBlock(s){
 const v=rackItem(s);if(!v)return null;
 const {item,near,off}=v;
 if(!near)return null;
 if(s.extended||s.railStage)return '先盖好上盖，沿导轨将机箱推至两侧机耳贴合，再操作服务器端。';
 if(s.removed.has(item.owner))return '请先装回'+Dn(item.owner)+'。';
 if(item.type==='lc'&&s.flags['ocp-1/optic'+item.n])return '请先将 P'+item.n+' 的光模块插入笼中。';
 if(off&&s.cursor[item.owner]&&!plugOnly(s,item))
  return '该部件尚在拆装中。请先在部件面板复原接口。';
 return null;
}
// A lead already removed at the rack must not be released a second time
// when the corresponding card is subsequently opened from the inventory.
function serviceOperation(s,pr){
 if(!pr)return;
 let i=s.cursor[s.selected]||0;
 const id=s.selected;
 if(id==='nic-1'||id==='ocp-1'||id==='riser-1'){
  while(i<pr.split){
   const act=pr.ops[i],p=act.key.replace('/tab','/plug');
   if(!/\/plug[12]?$/.test(p)||!s.flags[p]&&!s.flags[act.key])break;
   i++;
  }
 }
 return pr.ops[i];
}
function freeRackAdvance(state,next,id){
 if(!state.rack||!(state.extended||state.railStage)||state.step!==null||state.patch||!['nic-1','riser-1','ocp-1'].includes(id))return;
 const pr=procedures.get(id);
 for(let index=next.cursor[id];index>=pr.split;index=next.cursor[id]){
  const a=pr.ops[index];
  if(!/\/(jack[12]|port)$/.test(a.key))break;
  next.cursor[id]=(index+1)%pr.ops.length;
 }
}
function rackLinkCamera(s,box){
 const {item,near,off,side}=rackItem(s),key='patch/'+item.id+'/'+side;
 const mark=targets.get(key),v=mark.g.localToWorld(mark.point.clone()),face=mark.face;
 const ib=item.type==='ib',ac=item.type==='ac',lc=item.type==='lc';
 let yaw=near?ib?216:ac?156:lc?158:138:ib?154:ac?204:164;
 let tilt=near?ib?18:ac?34:lc?43:27:ib?31:ac?29:42;
 if(near&&item.type==='lan'&&item.n===1)yaw=222;
 if(!near&&lc){yaw=189;tilt=13}
 if(!near&&ib){yaw=209;tilt=-13}
 if(near&&ac&&item.n>2)yaw=204;
 if(near&&off&&ac){tilt=5;yaw=180}
 if(near&&off&&item.type==='lan'){yaw=item.n===1?175:185;tilt=5}
 if(!near&&ac&&item.n>2)yaw=156;
 if(!near&&ac&&(item.n===2||item.n===3)){yaw=item.n===2?158:202;tilt=19}
 if(!near&&off&&ac){yaw=[204,165,190,156][item.n-1];tilt=35}
 if(!near&&off&&lc){yaw=188;tilt=25}
 if(!near&&off&&ib){yaw=235;tilt=-20}
 const w=ib?123:ac?96:lc?64:62,h=ib?78:ac?65:43,d=ib?135:ac?98:73;
 const bounds=new ln().setFromCenterAndSize(v,new I(w,h,d));
 if(!s.blocked||!near)bounds.expandByPoint(face);
 box.copy(bounds);
 return {yaw:on(yaw),tilt:on(tilt)};
}
function rackLinksPanel(s){
 const {item,near,off}=rackItem(s),a=rackAct(s),where=near?'服务器端':item.type==='ac'?'PDU 端':'交换机端';
 const a11y=(side,flag)=>`<small>${side} · ${flag?'已拔':'已接'}</small>`;
 const note=item.type==='ac'?'本例上游已隔离。握住绝缘壳体，沿轴线操作。PDU 侧是 C14 公头，电源模块侧是 C13 母头。':
  item.type==='lan'?'握住水晶头护套。拔线时先压下弹片，插入时沿导向平推至弹片回弹。':
  item.type==='lc'?'双芯 LC 的两个插芯同时进退。压住双联弹片拔出，接回前确认极性和端面清洁。勿直视光口。':
  '交换机端为带散热鳍片的双口 OSFP。平顶分支接单口 CX-7，另一股带防尘保护。先拉解锁带，再沿轴线拔出。';
 const focus=off?'已断开':'已接入';
 return `<div class="panel-head"><button id="back">${Te('back')}部件清单</button><span class="status ${off?'out':''}">${focus}</span></div>
 <div class="panel-scroll patch-scroll">
 <h2>机柜线缆</h2><div class="patch-picker">${rackLinks.map(d=>`<button data-plug="${d.id}/${near?'near':'far'}" aria-pressed="${item===d}"><i style="background:#${d.colour.toString(16).padStart(6,'0')}"></i>${d.name}</button>`).join('')}</div>
 <div class="patch-ends">${['near','far'].map((side,j)=>`<button data-plug="${item.id}/${side}" aria-pressed="${near!==!!j}">${a11y(j?(item.type==='ac'?'PDU':'交换机'):'服务器',s.flags[j?item.farKey:item.nearKey])}<b>${j?item.far:item.port}</b></button>`).join('')}</div>
 <section class="live-op"><h3>${item.name} · ${where}</h3><p>${note}</p></section></div>
 <div class="actions">${s.blocked?`<p class="warning">${Te('info')}${s.blocked}</p>`:''}<div><button class="secondary" id="focus">${Te('focus')}定位</button><button id="toggle" class="primary" ${s.blocked||s.busy?'disabled':''}>${Te(off?'install':'remove')}${a.label}</button></div></div>`;
}
// Cubic uniform splines keep jacket tangents parallel to the strain relief.
// The arc normals are parallel-transported so a shallow S bend cannot flip.
function patchTube(root,colour,r,key){
 // Keep the free vertical run at its cut length when a connector is
 // released. Both ends and the straight lead-ins stay on their own axis.
 const nominal={'patch/lan1/near':1342,'patch/lan2/near':1388,
   'patch/lc1/near':1470,'patch/lc1/far':1470.5,'patch/lc2/near':1416,'patch/lc2/far':1417}[key];
 function dress(path){
  if(!nominal)return path;
  const samples=[path[0]],fall=[0];
  for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j],count=Math.max(1,Math.ceil(Math.abs(b.y-a.y)/14));
   for(let k=1;k<=count;k++){
    const p=k===count?b:a.clone().lerp(b,k/count);
    samples.push(p);fall.push(p.y>160&&p.y<802?Math.sin(Math.PI*(p.y-160)/642)**2:0);
   }
  }
  let lo=0,hi=146;
  for(let i=0;i<13;i++){
   const a=(lo+hi)*.5;let length=0;
   for(let j=1;j<samples.length;j++){
    const p=samples[j-1],q=samples[j],x=q.x-p.x,y=q.y-p.y,z=q.z-p.z+a*(fall[j]-fall[j-1]);
    length+=Math.sqrt(x*x+y*y+z*z);
   }
   if(length>nominal)hi=a;else lo=a;
  }
  for(let j=0;j<samples.length;j++)samples[j].z+=fall[j]*(lo+hi)*.5;
  return samples;
 }
 const geo=new Ye(),rings=nominal?210:154,sides=r<=1?8:12,stride=sides+1;
 const mesh=sl(root,geo,kt(colour,.04,.52),0,0,0);mesh.userData.control=key;
 const pos=new Fe(new Float32Array(rings*stride*3),3),norm=new Fe(new Float32Array(rings*stride*3),3);
 geo.setAttribute('position',pos);geo.setAttribute('normal',norm);
 const index=[],circle=[];
 for(let j=0;j<=sides;j++)circle.push([Math.cos(j*2*Math.PI/sides),Math.sin(j*2*Math.PI/sides)]);
 for(let k=1;k<rings;k++)for(let j=0;j<sides;j++){
  const a=stride*(k-1)+j,b=a+stride;
  index.push(a,a+1,b,b,a+1,b+1);
 }
 geo.setIndex(index);
 const d=new I(),e=new I(),b=new I();
 return pts=>{
  const samples=dress(ribbonPath(pts,7)),n=samples.length;
  if(n>rings)throw Error('Rack cable exceeds ring capacity');
  e.set(1,0,0);
  let len=0;
  for(let k=0;k<n;k++){
   const p=samples[k];if(k)len+=p.distanceTo(samples[k-1]);
   d.subVectors(samples[Math.min(k+1,n-1)],samples[Math.max(k-1,0)]).normalize();
   if(Math.abs(e.dot(d))>.999)e.set(0,1,0);
   e.addScaledVector(d,-e.dot(d)).normalize();b.crossVectors(d,e).normalize();
   for(let j=0;j<stride;j++){
    const [c,s]=circle[j],u=e.x*c+b.x*s,v=e.y*c+b.y*s,w=e.z*c+b.z*s,t=k*stride+j;
    norm.setXYZ(t,u,v,w);pos.setXYZ(t,p.x+u*r,p.y+v*r,p.z+w*r);
   }
  }
  for(let j=n*stride;j<pos.count;j++)pos.setXYZ(j,...samples[n-1].toArray());
  geo.setDrawRange(0,(n-1)*sides*6);pos.needsUpdate=norm.needsUpdate=true;
  geo.computeBoundingBox();geo.computeBoundingSphere();
  mesh.userData.mm=len;mesh.userData.route=samples;
 };
}
function cloneCordHead(source,parent,control){
 const q=source.clone(true),omit=[],tabs=[];
 q.traverse(node=>{
  if(node.userData.rackTail){omit.push(node);return}
  if(/\/tab[12]?$/.test(node.userData.control||''))tabs.push(node);
  // Keep the device-side identity on clones so the physical tab can
  // still be pressed during an individual card procedure.
  const panelKey=node.userData.control??node.parent?.userData.panelKey;
  node.userData={control,panelKey};
 });
 for(const node of omit)node.removeFromParent();
 q.position.set(0,0,0);q.rotation.set(0,0,0);q.visible=true;parent.add(q);
 return tabs;
}
function cableHarness(frame,host,ports){
 const rack=Xe(frame),items=[];
 for(const item of rackLinks){
  const {id,type,n,nearKey,farKey}=item,j=joints.get(nearKey);
  const nose=j.g,origin=nose.getWorldPosition(new I()),axis=nose.rotation.z;
  const near=Xe(rack),far=joint(rack,farKey,...ports[id],()=>{});
  const nearId='patch/'+id+'/near',farId=farKey;
  j.g.traverse(obj=>{if(obj.userData.rackTail)obj.userData.control=''});
  const nearTabs=cloneCordHead(nose,near,nearId);near.rotation.z=axis;
  let farTabs=[],ends,spare;
  if(type==='ac')pduPlug(far);
  else if(type==='ib'){
   const q=rackIbPlug(far);farTabs=[q.tab];ends=q.ends;
   spare=Xe(rack,211,-71,-528);cloneCordHead(nose,spare,'patch/ib/far');spare.rotation.z=Math.PI/2;
   const secondStamp=hi(23,10,12,c=>{
    c.fillStyle='#edece8';c.fillRect(0,0,23,10);c.fillStyle='#292827';c.textAlign='center';
    for(const x of [5.75,17.25]){
     c.font='bold 3.36px sans-serif';c.fillText('B',x,4.59);
     c.font='1.87px monospace';c.fillText('400G',x,7.67);
    }
   });
   const red={frame:kt(0xa72732,.1,.46),rib:kt(0xcf3940,.1,.46)};
   const spareFinish=m=>m.userData.dacWrap?secondStamp:red[m.userData.dacLoop]||m;
   spare.traverse(v=>{if(v.isMesh)v.material=Array.isArray(v.material)?v.material.map(spareFinish):spareFinish(v.material)});
   C(spare,0x2b3640,0,0,29.83,12.1,24.64,61.68,.94);
   C(spare,0x3b4650,0,0,1.21,13.25,25.66,3.1,.35);
   C(spare,0x90a4b2,0,0,27,12.34,24.84,5,.63);
   // Clip the protected unused branch to the side rail, clear of the PDU.
   const support=Xe(rack),rubber=kt(0x2e363b,.12,.68);
   C(support,Rs,234.7,-81,-497,74.2,3.1,21,1);
   C(support,Rs,262,-81,-467,18,3.1,46,1);
   C(support,Rs,262,-69,-445,17.7,25.4,2.1,.6);
   for(const side of xe){
    C(support,rubber,211+side*14.6,-70.9,-501,3.45,17.3,11,.85);
    C(support,rubber,211+side*12.7,-62.5,-501,7.2,3.1,11,.68);
   }
   C(support,rubber,211,-78.1,-501,27,1.5,11,.41);Fo(support);
  }else farTabs=cloneCordHead(nose,far,farKey);
  near.userData.control=nearId;far.userData.control=farId;
  const farJ=joints.get(farKey);
  farJ.duration=type==='ib'?1.15:.79;
  const serverTip=type==='ib'?[-5.01,3.85,-20]:type==='ac'?[0,11,-17]:type==='lc'?[0,2.78,-13]:[0,5.55,-12];
  const supplyTip=type==='ib'?[6,-5.3,-22]:type==='ac'?[0,10.2,-17]:serverTip;
  targets.set(nearId,{g:near,point:new I(...serverTip),face:origin});
  targets.set(farId,{g:far,point:new I(...supplyTip),face:new I(...ports[id])});
  const run=patchTube(rack,item.colour,item.r,nearId);
  const second=type==='lc'||type==='ib'?patchTube(rack,type==='lc'?0x42d1c9:0x36383b,item.r,farId):null;
  const prior={};
  const release=(nodes,t,tab=0)=>{
    const pressed=Math.max(tab,Ze(t,0,.16)*(1-Ze(t,.51,.81)));
    for(const g of nodes){
     if(type==='ib')g.position.z=(nearTabs.includes(g)?-13:0)-4.5*pressed;
     if(type==='lan'&&g.position.z===0)g.scale.y=(17.365*Math.sin(.188-.13*pressed)+.395*Math.cos(.188-.13*pressed)-.23)/3.5;
     else if(type==='lan'||type==='lc')g.rotation.x=type==='lan'?.188-.13*pressed:.217-.133*pressed;
    }
  };
  const pose=(s,ext)=>{
   const off=ext||s.removed.has(item.owner)||s.railLab;
   const a=off?1:j.t,b=farJ.t;
   const button=joints.get(item.nearKey.replace('/plug','/tab'));
   const tab=off||button===j?0:button?.t??0;
   if(a===prior.a&&b===prior.b&&tab===prior.tab)return;
   prior.tab=tab;
   prior.a=a;prior.b=b;
   const drive=t=>Ze(t,type==='ac'?0:.13,.76);
   const pull=drive(a),end=drive(b),move=Ze(a,.71,1);
   near.position.copy(origin);
   near.position.z-=pull*({ib:89,ac:72,lc:42,lan:45})[type];
   near.position.y+=({ib:55,ac:-110,lc:-29,lan:41})[type]*move;
   if(type==='ac')near.position.x+=(n<=2?-1:1)*move*13;
   far.position.set(...ports[id]);far.position.z-=end*({ib:79,ac:44,lc:29,lan:34})[type];
   release(nearTabs,a,tab);release(farTabs,b);
   const tip=(p,x,y,z)=>new I(x,y,z).applyQuaternion(p.quaternion).add(p.position).toArray();
   if(type==='ac'){
    const [x,y,z]=tip(near,0,0,-48),[u,v,w]=tip(far,0,0,-51),side=Math.sign(u),outer=n===1||n===4;
    const drop=[-564,-653,-655,-566][n-1]-34*pull-55*move-2*end,channel=outer?282:214,exit=outer?-692:-752;
    const down=side*(outer?148:69),mid=(down+side*channel)/2;
    run([[x,y,z],[x,y,z-18],[x,y,z-60],[x,y,exit+92],[x+side*4,y-4,exit],[down,y-148,exit],
     [down,drop+181,exit],[down,drop+61,exit],[down,drop,exit],[mid,drop-19,exit],
     [side*channel,drop,exit],[side*channel,drop+61,exit],[side*channel,v-204,exit],
     [side*channel,v-93,w-136],[u,v,w-136],[u,v,w-62],[u,v,w-15],[u,v,w]]);
   }else if(type==='ib'){
    for(const [i,p] of [near,spare].entries()){
     const [x,y,z]=tip(p,0,0,-38),[u,v,w]=tip(far,...ends[i]);
     const t=i?211:171,back=(i?-798:-735)-36*end-(i?0:45*pull+35*move);
     (i?second:run)([[x,y,z],[x,y,z-28],[x,y,z-71],[x,y,z-(i?110:150)],
      [x+(t-x)*.47,y+(i?51:5),back],[t,y+(i?151:83),back],[t,y+272,back],[t,626,back],[t,790,back],
      [u,v-92,back],[u,v,w-158],[u,v,w-75],[u,v,w-35],[u,v,w-11],[u,v,w]]);
    }
   }else{
    const fibre=type==='lc',sign=fibre?-1:1;
    for(const d of fibre?[-1,1]:[0]){
     const [x,y,z]=tip(near,d*3.125,fibre?-.51:-.7,fibre?-28.6:-27.4);
     const [u,v,w]=tip(far,-d*3.125,fibre?-.51:-.7,fibre?-28.6:-27.4);
     const lane=sign*(fibre?231+(n===2?12:0):218+(n===2?10:0)),rear=fibre?-661+n*17:-596-n*18;
     const bottom=rear-3*pull-2*move,top=rear-(fibre?25:n===1?8:32)*end;
     const runHeight=(fibre?57:58)+(n-1)*15;
     const offset=d*1.32,farX=u+d*3.125,nearX=x-d*3.125;
     (d===1?second:run)([[x,y,z],[x,y,z-12],[x,y,z-27],[nearX+offset,y,z-61],
       [nearX+offset,runHeight+offset,bottom+55],[nearX+20*sign,runHeight+offset,bottom],[lane-sign*57,runHeight+offset,bottom+offset],
       [lane+offset,runHeight+4,bottom+offset],[lane+offset,runHeight+104,bottom+offset],[lane+offset,476,rear],[lane+offset,721,top],
       [lane+offset,v-86,top],[farX+offset,v-16,top],[farX+offset,v+offset*1.94,w-106],
       [farX-offset,v+offset*1.82,w-59],[u,v,w-25],[u,v,w-10],[u,v,w]]);
    }
   }
  };
  items.push({original:nose,pose,j,item,near,far});
 }
 function set(s,layer){
  const show=s.rack&&!s.solo&&!s.exploded&&(!layer||!!s.patch)&&s.step===null;
  rack.visible=!!show;
  for(const p of items){
   if(show){
    p.original.visible=false;p.pose(s,!!s.extended||!!s.railStage);
   }else if(p.item.type==='ac')p.original.visible=p.j.t<1;
  }
 }
 return {set,rack,items};
}

// RackLab / runtime/choreography.js
// Windows are fractions of one mechanical sequence, in removal order.
// They set the tempo only. Which joints actually move, and to what value,
// comes from the same operations as manual service (including brief presses).
// A four-value window describes press/hold/release or two turns of one screw.
const pairedMCIO={ms:1790,travel:[.56,1],at:{
 clipB:[0,.09,.21,.27],pull:[.10,.25],clipA:[.275,.36,.49,.55],lift:[.37,.54]
}};
const twoBranches={ms:1810,travel:[.56,1],at:{
 clipA:[0,.09,.21,.27],lift:[.10,.25],clipB:[.275,.36,.49,.55],pull:[.37,.54],liftB:[.37,.54]
}};
const batchPrograms={
 cover:{ms:1690,travel:[.55,1],at:{'bolt-1':[0,.135],bolt1:[.14,.275],
  release:[.29,.39,.51,.56],release2:[.29,.39,.51,.56],slide:[.4,.54]}},
 trim:{ms:1050,travel:[.31,1]},
 brace:{ms:1560,travel:[.49,1]},
 intake:{ms:1280,travel:[.32,1],at:{left:[0,.15,.56,.67],right:[.15,.30,.56,.67]}},
 drive:{stages:[['drive',.5,1790],['disk',1,1920]],travel:[.13,.5],at:{
  release:[0,.038,.045,.08],handle:[0,.048,.048,.108],slide:[.062,.123],bench:[.365,.492],
  ssd:[.805,.937]},
  u2Disk:{face:[.5,.605],retainer1:[.61,.7],'retainer-1':[.705,.8]},
  sataDisk:{face:[.685,.8]}},
 fan:{ms:1380,travel:[.24,1],at:{release:[0,.16,.4,.51],release2:[0,.16,.4,.51]}},
 fanframe:{ms:1840,travel:[.585,1],at:{guide:[.415,.565]}},
 bridge:{ms:1590,travel:[0,.63],at:{cap1:[.71,.84],cap2:[.85,.99]}},
 // The same two screws secure the replacement shields after the card leaves.
 gpu:{stages:[['gpuFeed',.28,1140],['gpu',.68,1770],['gpuBlank',1,1580]],travel:[.435,.68],at:{
  clip:[0,.075,.202,.263],plug:[.087,.265],
  'bolt-1':[.28,.35,.773,.839],bolt1:[.355,.428,.934,1],
  blankA:[.68,.77],blankB:[.84,.931]}},
 nic:{stages:[['nic',.68,1930],['nicBlank',1,1050]],travel:[.38,.68],at:{
  tab:[0,.055,.144,.18],plug:[.06,.17],bolt:[.18,.274,.886,1],
  lift:[.28,.363],blank:[.68,.88]}},
 ocp:{stages:[['optics',.56,1820],['ocp',1,1430]],travel:[.728,1],at:{
  tab1:[0,.04,.085,.11],tab2:[0,.04,.085,.11],plug1:[.045,.14],plug2:[.045,.14],
  bail1:[.15,.24],bail2:[.15,.24],optic1:[.25,.395],optic2:[.25,.395],
  bolt:[.56,.65],release:[.652,.719]}},
 psu:{ms:1480,travel:[.41,1],at:{handle:[0,.14],release:[.15,.26,.48,.59],engage:[.27,.4]}},
 bpframe:{ms:1940,travel:[.47,1]},backplane:{ms:1590,travel:[.46,1]},cage:{ms:1560,travel:[.46,1]},
 support:{ms:1840,at:{lock:[.43,.63],prelift:[.64,1]}},
 daughter:{ms:1340,travel:[0,1]},
 dimm:{ms:1950,travel:[.4,1],at:{rear:[.01,.166],front:[.18,.345]}},
 riser:{stages:[['riser',.60,1920],['ioPlate',1,1220]],travel:[.31,.60],at:{
  tab1:[0,.035,.085,.12],tab2:[0,.035,.085,.12],plug1:[.04,.118],plug2:[.04,.118],
  com:[.125,.207],vga:[.212,.30],bracket:[.836,1]}},
 cooling:{ms:830,at:{plug:[.08,.93]}},
 sink:{ms:1980,travel:[.607,.89],at:{plug:[0,.111],tim:[.9,1]}},
 cpu:{ms:1940,travel:[.56,1],at:{bolt:[0,.175],force:[.181,.362],rail:[.37,.548]}},
 main:{ms:1990,travel:[.60,1],at:{clear:[.44,.59]}},
 battery:{ms:1410,travel:[.18,.99],at:{clip:[0,.17,.46,.55],tilt:[.02,.16,.17,.26]}},
 blank:{ms:1290,at:{bolt:[0,.24],blank:[.27,.995]}},
 signal:pairedMCIO,under:pairedMCIO,underB:pairedMCIO,aiom:pairedMCIO,power:twoBranches,bp:twoBranches,
 sata:{...pairedMCIO,at:{...pairedMCIO.at,liftB:[.10,.25],liftA:[.37,.54]}},
 panel:{ms:1450,travel:[.45,1],at:{lift:[0,.205],pull:[.22,.43]}},
 standby:{ms:1450,travel:[.45,1],at:{pull:[0,.205],lift:[.22,.43]}},
 loom:{ms:1710,travel:[.59,1],at:{lift:[0,.17],'lock/b':[.18,.375],pull:[.39,.569]}}
};
const stageOwners=new Map();
for(const [group,plan] of Object.entries(batchPrograms))
 for(const [stage] of plan.stages??[])stageOwners.set(stage,group);
function stageOwner(stage){return stageOwners.get(stage)??stage}
function batchMark(w,at,until,key){
 (w.spans??=[]).push({at,until,key});
 const stages=batchPrograms[deskNode(w.id)]?.stages;
 if(stages)(w.stages??=new Set()).add(stages.find(([,end])=>at<end)[0]);
}
// Resolving a partially completed procedure may cross its end and wrap
// around to the initial cursor. Keep only the mechanical change. A latch
// can return to its starting position while releasing its moving partner.
function batchPulse(key,path,install,changed,travelling){
 if(!path)return false;
 const slot=blankControls.get(key);
 if(slot)return !slot.resident&&key===slot.bolt&&changed(slot.plate);
 // Only momentary controls may spring back. A permanent slide, handle,
 // paddle or plate never travels just because it shares a procedure step.
 if(!/\/(?:clip[AB]?|tab[12]?|release2?|left|right|tilt)$/.test(key))return false;
 return path.some(({op})=>op.remove!==install&&(
  op.move?travelling.has(op.part):
  Object.keys(op.flags).some(k=>k!==key&&changed(k))
 ));
}
function batchJoint(w,key,j,a,b,install){
 const name=deskNode(w.id),plan=batchPrograms[name],local=key.slice(key.indexOf('/')+1);
 if(!plan)throw Error('没有对应的拆装动作 '+name);
 let span=plan.at?.[local];
 if(!span&&name==='drive')span=plan[pinFamily(w.id)]?.[local];
 if(name==='ocp'&&install){
  // Close the bails on the mat before carrying either module to its cage.
  if(local.startsWith('bail'))span=[.47,.55];
  if(local.startsWith('optic'))span=[.203,.337];
 }
 if(!span&&local.startsWith('bolt')){
  // The order comes from the particular bracket, including SP5's 6 → 1.
  const pr=procedures.get(w.id==='support-1'?'daughter-1':w.id);
  const keys=pr.ops.slice(0,pr.split).map(op=>op.key).filter(k=>k?.includes('/bolt'));
  const [start,end]=({drive:[.502,.68],riser:[.605,.83],main:[0,.43],support:[0,.416],
   fanframe:[0,.401],sink:[.12,.596]})[name]??[0,plan.travel[0]-.016];
  const index=keys.indexOf(key),width=(end-start)/keys.length;
  if(index>=0)span=[start+index*width,start+(index+.97)*width];
 }
 if(!span)throw Error('缺少关节时序 '+key+' / '+name);
 // Canonical time always runs from seated to loose. Clamp the handle's
 // spring-open waypoint to the actual travel left after a manual operation.
 const lever=name==='drive'&&local==='handle',mid=install?.46:.34;
 const values=a===b?[0,1,0]:lever&&a<mid&&mid<b?[a,mid,b]:[a,b];
 const segments=values.slice(1).map((value,index)=>{
  const from=values[index];
  let n=0;
  if(span.length===4)n=(lever?from>=mid:value===0)?2:0;
  const start=span[n],end=span[n+1];
  batchMark(w,start,end,local);
  return {start,end,from,value};
 });
 return {j,key,a,b,clock:w,segments,start:segments[0].start,end:segments.at(-1).end};
}
function batchValue(c,smooth){
 let value=c.a;
 for(const s of c.segments){
  const u=c.clock.u;
  if(u<s.start)break;
  if(u<s.end)return fs(s.from,s.value,smooth(u,s.start,s.end));
  value=s.value;
 }
 return value;
}
// The progress line names the action being shown, not an arbitrary slice
// of a bank. Use the same time windows in reverse during installation.
const batchCues={
 support:[[.42,'卸下四颗螺钉','装回四颗螺钉'],[.64,'扳起机尾锁柄','扣紧机尾锁柄'],[1,'保持整板水平，沿四根直柱上提','保持整板水平，对准直柱落板']],
 dimm:[[.17,'打开机尾侧卡扣','锁紧机尾侧卡扣'],[.4,'打开机头侧卡扣','锁紧机头侧卡扣'],[1,'垂直提离插槽','对正缺口并压入插槽']],
 gpuFeed:[[.087,'按下 16 针锁舌','确认锁舌回弹'],[.28,'拔出 16 针供电插头','插回 16 针供电插头']],
 gpu:[[.351,'卸下挡板螺钉 A','锁紧挡板螺钉 A'],[.435,'卸下挡板螺钉 B','锁紧挡板螺钉 B'],[.68,'垂直拔卡并放至工作台','对正金手指并压入插槽']],
 gpuBlank:[[.775,'插入挡板 A','取下挡板 A'],[.84,'用原螺钉 A 固定','卸下螺钉 A'],[.935,'插入挡板 B','取下挡板 B'],[1,'用原螺钉 B 固定','卸下螺钉 B']],
 nic:[[.18,'解锁并拔出 DAC','插回 DAC'],[.28,'卸下固定螺钉','锁紧固定螺钉'],[1,'垂直拔出网卡','对正插槽压入网卡']],
 drive:[[.13,'释放把手并退出连接器','推入托架并扣回把手'],[.365,'沿导轨抽出','沿导轨推入'],[.5,'移到工作台','拿起并对正导轨']],
 u2Disk:[[.61,'翻至标签朝上','复核侧扣后翻至底面'],[.705,'掰开把手端蓝色卡扣','扣回把手端蓝色卡扣'],[.805,'掰开接口端蓝色卡扣','扣回接口端蓝色卡扣'],[1,'抬起左侧，向左移出定位柱','右侧孔套上定位柱，再放平左侧']],
 sataDisk:[[.685,'卸下底部螺钉','装回底部螺钉'],[.805,'托住盘体翻至标签朝上','托稳盘体翻至底面'],[1,'垂直提离托架','对准底部四孔，垂直放入']],
 optics:[[.15,'释放并拔出 LC 接头','接回 LC 光纤'],[.25,'打开拉环','核对模块就位'],[.56,'沿轴线取下光模块','对正并插入光模块']],
 cpu:[[.18,'松开压框螺钉','锁紧压框螺钉'],[.37,'打开压框','合上压框'],[.56,'竖起导轨','放平导轨'],[1,'沿导轨取出载架','沿导轨插入载架']],
 sink:[[.12,'拔出风扇线','接回风扇线'],[.607,'依次松开 6 → 1 号螺钉','依次锁紧 1 → 6 号螺钉'],[.90,'垂直抬离插座','对准固定孔落座'],[1,'清除导热材料','更新导热材料']],
 loom:[[.175,'垂直拔下主板插头','对正并压入主板插头'],[.383,'松开线座压片螺钉','拧紧线座压片螺钉'],[.59,'向下取出盲插座','从下方装回盲插座'],[1,'取出风扇延长线','按原路径放回风扇延长线']],
 fan:[[.24,'捏住双侧释放片','确认锁片回弹'],[1,'沿导向槽提起','沿导向槽压入']],
 intake:[[.32,'按下各自的左右弹片','松开左右弹片'],[1,'分片退出下方插舌','对正各自的插舌']],
 bridge:[[.635,'两端同步取下','两端对正压入'],[1,'盖回保护帽','取下保护帽']],
 cover:[[.28,'卸下两侧螺钉','锁紧两侧螺钉'],[.55,'按住双钮向机尾滑动','前推至双钮复位'],[1,'提起上盖','放回上盖']]
};
function batchCaption(step,install){
 const {stage,peers}=step;
 const controls=step.spans;
 const active=key=>controls.some(s=>s.key===key);
 const id=peers[0].id;
 const disk=stage==='disk'&&pinFamily(id),list=batchCues[disk||stage];
 const row=list?.find(([end])=>peers[0].u<=end);
 const title=disk?pinTitles[disk]:stageName(stage,install);
 const index=id.startsWith('cooling-')?'FAN'+(8+Number(id.slice(8))):step.role==='sample'?pinIndex(id):'';
 const label=step.role==='sample'?'示范 · '+title+' '+index:
  step.role==='rest'?'其余 '+peers.length+(disk?' 块':' 件')+' · '+title:title;
 if(stage==='optics'&&install&&peers[0].u>.47)return label+' · 在工作台合上拉环';
 const moved=active(undefined);
 if(stage==='bp'&&!moved&&active('pull')&&!active('lift'))return label+' · '+(install?'插回背板端':'只拔背板端');
 if(stage==='intake'&&!moved){
  const side=active('left')&&active('right')?'两侧':active('left')?'左侧':'右侧';
  return label+' · '+(install?'松开':'压下')+side+'弹片';
 }
 if(stage==='drive'&&!moved&&!active('slide'))return label+' · '+(install?'扣回把手':'释放把手');
 if(stage==='gpuFeed'&&!active('plug'))return label+' · '+(install?'松开供电锁舌':'按下供电锁舌');
 // Skip any instructions for substeps already performed by hand.
 if(row){
  const lo=list[list.indexOf(row)-1]?.[0]??0;
  if(!controls.some(s=>s.at<row[0]&&s.until>lo))return label;
 }
 return row?label+' · '+row[install?2:1]:label;
}

// RackLab / runtime/servicecamera.js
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

// RackLab / runtime/batchmotion.js
// A shared clock drives the existing parts and their hardware in parallel.
// Times are offsets within the teardown. Installation runs the same paths
// in reverse, using the actual positions at the start and end of this batch.
function makeBatchMotion(state,parts,solve,pose,desk){
 const {before,install,log,single}=state.batchMotion;
 const benchLift=desk.height(before.benchChoice);
 const neutral=s=>({...s,selected:null,solo:false,patch:null,batchMotion:null,
  table:true,exploded:false,busy:false,transition:false});
 const seated=neutral(install?state:before),loose=neutral(install?before:state);
 const changes=new Map(),controls=[],spares=[],caps=[],modules=[],tmp=new I(),delta=new I();
 const owner=key=>key.startsWith('lid/')?'cover-1':key.split('/')[0];
 const lane=id=>{
  if(!changes.has(id))changes.set(id,{id,u:0});
  return changes.get(id);
 };
 // Keep the visible pose of a part held at the inspection point. Switching
 // into a batch must not first teleport it to the storage mat.
 const inHand=!before.table&&!browsingMat(before)&&before.removed.has(before.selected);
 const expanded=before.exploded||inHand?parts.filter(p=>p.node.visible&&
  (before.exploded||p.id===before.selected||p.id===frontBoardId&&before.selected===frontFrameId)).map(p=>({
  id:p.id,node:p.node,start:p.node.position.clone(),turn:p.node.quaternion.clone(),
  base:p.node.quaternion.clone(),leads:p.leads,leadStart:p.leads?.position.clone()
 })):[];
 const tracks=[];
 for(const part of parts){
  const {id,kind,node}=part;
  if(kind==='blank')continue; // Folded rear plates have their own keyed paths.
  // Capture both the handoff to the mat and a partial insertion at a guide.
  if(onMat(seated,id)!==onMat(loose,id)||seated.removed.has(id)!==loose.removed.has(id)){
   const plan=batchPrograms[deskNode(id)];
   batchMark(lane(id),...plan.travel);
   tracks.push({part,id,kind,node,clock:lane(id),deck:kind==='drive'?joints.get(id+'/face').g:null});
  }
 }
 for(const item of expanded){
  const host=captiveFanIds.includes(item.id)?harness[+item.id.slice(5)-1].device:item.id;
  item.clock=changes.get(host);
 }
 const travelling=new Set(tracks.map(t=>t.id));
 const changed=k=>(seated.flags[k]??0)!==(loose.flags[k]??0);
 for(const [key,j] of joints){
  const a=seated.flags[key]??0,b=loose.flags[key]??0;
  if(a===b&&(a||!batchPulse(key,log.get(key),install,changed,travelling)))continue;
  let id=owner(key);
  if(/^sink-[12]\/plug$/.test(key)&&!changes.has(id))id='cooling-'+id.slice(5);
  if(/^daughter-1\/(bolt|lock|prelift)/.test(key))id='support-1';
  controls.push(batchJoint(lane(id),key,j,a,b,install));
 }
 const waves=[...changes.values()],levels=batchSchedule(waves);
 const {steps,duration}=batchTimeline(waves,levels,install,state.batchMotion.example,single);
 if(state.batchMotion.example)for(const step of steps)step.role=state.batchMotion.lessonRole;
 state.batchMotion.levels=levels;
 // The standing Y leads mask the motherboard sockets. In the same
 // close-up as manual training, expose the connector without unplugging
 // anything else. The next pose restores normal part visibility.
 const feeds=parts.filter(p=>yLeads.includes(p.id));
 const hold=before.table&&!before.selected?0:90;
 let elapsed=-hold,last,current,caption;
 function report(step,played){
  const batch=state.batchMotion;
  const since=played-(install?duration-step.end:step.start);
  batch.entry=fi.clamp(since/step.approach,0,1);
  const bar=document.getElementById('batch-progress');
  if(bar)bar.value=played/duration;
  const {level,peers,stage}=step;
  if(step!==current){
   current=batch.step=step;
   step.section=step.role!=='rest'&&['signal','sata','aiom'].includes(stage);
   const i=state.batchMotion.phase=install?levels.length-1-level:level;
   document.getElementById("flow-dialog")?.updateFlow?.(i);
   state.batchMotion.stage=stage;
   state.batchMotion.role=step.role;
   state.batchMotion.activeIds=[...new Set(peers.map(({id})=>
     id==='support-1'?'daughter-1':id.startsWith('cooling-')?captiveFanIds[Number(id.slice(8))-1]:id))];
   if(bar&&!single)document.getElementById('batch-phase').textContent='第 '+(i+1)+' / '+levels.length+' 批';
  }
  if(!bar)return;
  const text=(step.section||step.stage==='loom'&&peers[0].u<.59?'局部剖视 · ':'')+batchCaption(step,install);
  if(text!==caption)document.getElementById('batch-names').textContent=caption=text;
 }
 // Capture the two real solved endpoints, including raised trays, parked
 // harnesses, the current partially seated joint and the installed bracket.
 const box=new ln(),localBox=new ln();
 function capture(t){
  const {part,node,deck}=t;
  node.updateWorldMatrix(true,true);
  const center=new I();
  if(deck)deck.getWorldPosition(center);
  else{
   box.makeEmpty();
   node.traverseVisible(m=>{
    if(!m.isMesh)return;
    if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
    box.union(localBox.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld));
   });
   if(box.isEmpty())node.getWorldPosition(center);else box.getCenter(center);
  }
  return {t:part.t,c:node.parent.worldToLocal(center.clone()),q:node.quaternion.clone(),
   offset:node.worldToLocal(center),origin:node.position.clone()};
 }
 solve(seated);
 for(const step of steps)if(!['disk','ioPlate'].includes(step.stage))step.frames=serviceFrames(step);
 for(const t of tracks){
  t.on=capture(t);
  if(t.kind==='sink')t.tail=parts.find(p=>p.id==='wire-'+(36+Number(t.id.slice(5)))).node;
 }
 for(const entry of desk.fast){
  const c=controls.find(c=>c.key===entry.key);
  if(!c)continue;
  spares.push({node:entry.q,c,to:entry.q.position.clone()});
 }
 for(const entry of desk.covers){
  const c=controls.find(c=>c.key===entry.key);
  if(c)caps.push({node:entry.q,c,home:entry.q.position.clone()});
 }
 for(const c of controls)if(/^ocp-1\/optic[12]$/.test(c.key)&&c.b){
  modules.push({c,node:c.j.g});
 }
 // The tray and network riser arrive as a unit. Their later disassembly
 // changes the centre of the remaining assembly on the mat. Capture the
 // landing pose with the disk or bracket still attached, in both directions.
 const units=tracks.filter(t=>t.kind==='drive'&&t.clock.stages.has('disk')||
  t.kind==='riser'&&t.clock.stages.has('ioPlate'));
 if(units.length||steps.some(s=>s.stage==='disk'||s.stage==='ioPlate')){
  const flags={...loose.flags};
  for(const t of units){
   const end=batchPrograms[t.kind].travel[1];
   for(const c of controls)if(c.clock===t.clock&&c.start>=end)flags[c.key]=c.a;
  }
  solve({...loose,flags});
  for(const step of steps)if(['disk','ioPlate'].includes(step.stage))step.frames=serviceFrames(step);
  for(const t of units)t.off=capture(t);
 }
 solve(loose);
 for(const t of tracks){
  t.off??=capture(t);
  if(install&&t.id===before.benchChoice)t.off.c.y+=benchLift;
  t.rot=t.node.quaternion.clone();
 }
 for(const item of modules)item.to=item.node.getWorldPosition(new I());
 // On refit, the bails close while both optical modules are still
 // on the bench. Follow them to the cages only after that close-up.
 const optics=install&&steps.find(s=>s.stage==='optics');
 if(optics&&modules.length){
  const center=modules.reduce((p,m)=>p.add(m.to),new I()).multiplyScalar(1/modules.length);
  optics.frames[0].time=.335;
  optics.frames.push({time:.465,yaw:on(178),tilt:on(64),
   bounds:[new ln().setFromCenterAndSize(center,new I(86,48,103))]});
 }
 for(const c of controls)c.j.target=install?c.a:c.b;
 // A disk may still need separate travel after its carrier is already parked.
 const disks=[];
 for(const c of controls)if(c.key.endsWith('/ssd')&&c.b){
  const id=c.clock.id,part=parts.find(p=>p.id===id);
  disks.push({part,c,node:c.j.g,to:c.j.g.getWorldPosition(new I())});
 }
 // Restore temporary presentation transforms before a reset or the next
 // native solve. No animated pose is used as a new mechanical datum.
 function restore(){
  for(const h of spares)h.node.position.copy(h.to);
  for(const h of caps)h.node.position.copy(h.home);
  for(const item of expanded)item.node.quaternion.copy(item.base);
  // The expanded view is applied after transfer(). Unwind it first, then
  // restore the native joint pose, before solving the next frame.
  for(const t of tracks)t.node.quaternion.copy(t.rot);
  if(before.exploded)desk.table.position.y=0;
 }
 const smooth=(t,a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
 function transfer(t){
  const {kind,node,part,travel:u,on,off,deck}=t;
  t.rot.copy(node.quaternion);
  if(kind==='backplane'||kind==='bpframe'||kind==='battery'){
   // Their native solvers own the whole track, including the tray end.
   // Blend the small selection lift into that track before leaving the mat.
   if(install&&t.id===before.benchChoice){
    const dy=benchLift*smooth(u,.84,1);
    node.position.y+=dy;
    if(kind==='bpframe'&&!before.removed.has(frontBoardId))parts.find(p=>p.id===frontBoardId).node.position.y+=dy;
   }
   return;
  }
  if(u>=1||off.t<1){
   if(install&&t.id===before.benchChoice){
    node.position.y+=benchLift;
    if(t.tail)t.tail.position.y+=benchLift;
   }
   return;
  }
  // Keep the tray level and at its actual height on partial starts.
  const board=kind==='daughter',low=lowerLeads.includes(t.id);
  if(u<=0)return;
  // Start from the released guide, not the fully seated position. The CPU
  // carrier is still vertical as it leaves the hinged SP5 rail.
  const cpu=kind==='cpu';
  const startQ=cpu?t.rot:on.q;
  const drive=kind==='drive',rear=kind==='psu'||kind==='ocp',slide=rear||drive||kind==='trim'||kind==='cage'||kind==='intake';
  // Pull bays along their rails before turning them. A card first clears
  // its socket vertically. Side travel is deliberately shared across a row.
  const clearVertical=board||['dimm','gpu','fan','cpu','sink','riser','nic'].includes(kind);
  const run=smooth(u,low?.42:clearVertical?.406:slide?.35:.295,low?.9:.86);
  const lift=smooth(u,slide?.26:.015,slide?.51:.405);
  const land=smooth(u,.76,1),turn=smooth(u,low?.42:.4,.78);
  const index=Number(t.id.split('-')[1])-1;
  const height=({cover:394,brace:388,bridge:330,main:252,daughter:298,drive:225,
    fanframe:349,psu:308,dimm:232,sink:332,gpu:300,wire:259}[kind]??275)+(index%4)*12;
  const at=tmp.copy(on.c);
  if(board){
   at.copy(on.offset).add(part.home);
   at.y+=aomServiceRise(joints.get(daughterKey+'prelift').pose);
  }
  else if(cpu){
   const angle=joints.get(t.id+'/rail').g.rotation.x;
   at.copy(on.offset).applyQuaternion(startQ).add(part.home);
   at.y-=46*Math.sin(angle);at.z+=46*(Math.cos(angle)-1);
  }else if(!on.t){
   // A manual release may already have moved the part to its guide stop.
   // Only add travel that was not present in the captured starting pose.
   const remaining=k=>1-(seated.flags[k]??0);
   if(kind==='main'){
    const r=remaining(t.id+'/clear');at.y+=5.2*r;at.z+=26*r;
   }else if(kind==='nic')at.y+=13*remaining(t.id+'/lift');
   else if(kind==='fanframe')at.y+=fanFrameStroke*remaining(t.id+'/guide');
   else if(kind==='ocp')at.z-=12*remaining(t.id+'/release');
   else if(kind==='cover')at.z-=lidStroke*remaining('lid/slide');
   else if(drive)at.z+=7*remaining(t.id+'/slide');
  }
  const initialY=at.y;
  if(drive){
   // Withdraw clear of the cage, then carry the bank toward the centre of
   // the mat. Separate rows above the chassis before folding into columns.
   const z=fs(at.z,part.home.z+174,smooth(u,.012,.27));
   const rows=smooth(u,.44,.65),columns=smooth(u,.65,.85);
   at.z=fs(z,-410,smooth(u,.44,.86))+(off.c.z+410)*rows;
   at.x=fs(at.x,off.c.x-960,columns)+960*run;
  }else{
   at.lerp(off.c,run);
   // Spread the two banks as soon as they clear the guide walls. The
   // housings need more fore-aft room while rolling onto their faces.
   if(kind==='fan')at.z=fs(on.c.z,off.c.z,smooth(u,.39,.59));
  }
  // The two free S6 heads clear different obstacles. Their local travel
  // is handled by the braid solver before any sideways desk movement.
  at.y=fs(low?initialY+s6CarryRise(part.wireCarry):fs(initialY,height,lift),off.c.y,land);
  const clear=kind==='trim'?53:kind==='cage'?158:kind==='intake'?71:rear?(kind==='psu'?-258:-183):0;
  at.z+=clear*smooth(u,.012,.27)*(1-run);
  const original=delta.copy(node.position);
  // Rotations are around the piece itself, not the origin of the chassis.
  if(deck){
   const offset=deck.getWorldPosition(new I()).sub(node.getWorldPosition(new I()));
   node.position.copy(at).sub(offset);
  }else{
   node.quaternion.copy(startQ).slerp(off.q,turn);
   const pivot=on.offset.clone().lerp(off.offset,kind==='wire'?part.wireBlend:turn);
   node.position.copy(at).sub(pivot.applyQuaternion(node.quaternion));
  }
  if(t.tail)t.tail.position.add(delta.sub(node.position).negate());
 }
 let opened;
 function tick(){
  const now=performance.now();
  // Integrate changes of speed without seeking or restarting a node.
  if(last!==undefined)elapsed+=(now-last)*animationRate();
  last=now;
  const time=elapsed;
  if(!duration||time>=duration||matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
  const played=Math.max(0,time),at=install?duration-played:played;
  restore();
  for(const a of waves)a.u=batchClock(a,at);
  report(steps.find(s=>install?at<=s.end:at<s.end),played);
  if(single)state.batchMotion.carry=null;
  for(const c of controls){
   const j=c.j,value=batchValue(c,smooth);
   if(j.t!==value||j.pose!==value){j.t=value;j.apply()}
  }
  for(const row of tracks){
   const {part,clock,on,off}=row;
   const [from,to]=batchPrograms[deskNode(row.id)].travel;
   const u=row.travel=fi.clamp((clock.u-from)/(to-from),0,1);
   part.t=fs(on.t,off.t,u);
   if(row.kind==='wire'){
    const low=lowerLeads.includes(row.id);
    if(low)part.wireCarry=smooth(u,0,.42);
    part.wireBlend=smooth(u,low?.42:.38,.86);
   }
  }
  for(const {part,c} of disks)part.separating=c.j.t>0&&c.clock.u<1;
  let detail;
  const {stage,role,peers}=current,first=peers[0];
  const fanSocket=stage==='loom'&&first.u>=.175&&first.u<.59;
  state.batchMotion.underside=fanSocket;
  if(stage==='loom'&&first.u<.59){
   const id=first.id;
   detail={part:id,key:id+(!fanSocket?'/a':first.u<.3825?'/lock/b':'/b'),
    bank:role==='rest'?peers.map(p=>p.id):null};
  }else if((stage==='cooling'||stage==='sink'&&first.u<=.112)&&role!=='rest'){
   const id=first.id.replace(/^cooling-/,'sink-');
   detail={part:id,key:id+'/plug'};
  }
  pose(detail);
  if(install&&benchLift&&before.benchChoice?.startsWith('blank-')){
   const id=before.benchChoice,b=blankPieces.find(b=>b.id===id);
   parts.find(p=>p.id===id).node.position.y+=benchLift*smooth(joints.get(b.plate).t,.8,1);
  }
  if(current.section)for(const p of feeds)p.node.visible=false;
  for(const {part,c,node,to} of disks){
   if(!part.separating)continue;
   delete part.separating;
   const p=node.getWorldPosition(tmp).lerp(to,smooth(c.clock.u,.937,1));
   node.position.copy(node.parent.worldToLocal(p));
  }
  for(const row of tracks){
   transfer(row);
   if(row.id===single&&row.travel>0&&row.clock===current.peers[0]){
    // Track the actual pivot as the part leaves its guide and reaches
    // the mat. Both directions use the same journey and the same camera.
    const pivot=row.on.offset.clone().lerp(row.off.offset,row.travel);
    const point=row.deck?row.deck.getWorldPosition(pivot):row.node.localToWorld(pivot);
    state.batchMotion.carry={point,u:row.travel};
   }
   if(row.kind==='wire'){delete row.part.wireBlend;delete row.part.wireCarry}
  }
  // Parts being serviced travel directly from the exploded position.
  // Other components settle together during the camera pullback.
  if(expanded.length){
   opened??=Math.min(time+hold,140);
   const merge=smooth(time+hold,opened,555);
   if(before.exploded)desk.table.position.y=-170*(1-merge);
   for(const item of expanded){
    const {node,start,turn,clock,base,leads,leadStart}=item;
    const blend=!before.exploded?smooth(time,0,Math.min(515,duration*.65)):clock&&((install?levels.length-1-clock.level:clock.level)===0)?smooth(install?1-clock.u:clock.u,.005,.68):merge;
    base.copy(node.quaternion);
    if(blend<1){
     node.position.lerp(start,1-blend);node.quaternion.slerp(turn,1-blend);
     if(leads)leads.position.lerp(leadStart,1-blend);
    }
   }
  }
  // The stationary tray copy takes over exactly when the moving screw
  // leaves its bore. A carrier may itself already be above the workbench.
  for(const bolt of spares){
   const {node,c,to}=bolt,screw=c.j.g;
   node.visible=!screw.visible;
   if(!node.visible){bolt.exit=null;continue}
   const u=c.clock.u,[out,back]=c.segments;
   const from=out.value===1?out.end:null,until=(back??out).value===0?(back??out).start:null;
   const rise=from==null?1:smooth(u,from,Math.min(1,from+.14));
   const drop=until==null?1:1-smooth(u,Math.max(0,until-.115),until);
   const open=rise*drop;
   if(open>=1){bolt.exit=null;continue}
   // Record the bore when the head clears it so a moving card or rail
   // cannot drag a released screw through the air on the way to its bin.
   bolt.exit??=node.parent.worldToLocal(screw.getWorldPosition(new I()));
   const src=bolt.exit;
   node.position.copy(src).lerp(to,open);
   node.position.y+=Math.max(65,343-src.y)*4*open*(1-open);
  }
  // Caps start in the numbered organizer. Travel above the bridge before
  // entering the last 22 mm of the GPU-mounted joint, with one copy visible.
  for(const {node,c,home} of caps){
   const cap=c.j.g;
   node.visible=!cap.visible;
   if(!node.visible)continue;
   const lift=smooth(c.clock.u,.28,c.start);
   if(lift===0)continue;
   const dest=node.parent.worldToLocal(cap.getWorldPosition(tmp));
   node.position.copy(home).lerp(dest,lift);
   node.position.y+=185*4*lift*(1-lift);
  }
  for(const {c,node,to} of modules){
   // Keep the optical paddle on the cage axis until it is fully clear.
   if(c.clock.u<c.end)continue;
   const u=smooth(c.clock.u,c.end,install?.465:.552);
   c.j.apply();
   const p=node.getWorldPosition(tmp).lerp(to,u);
   p.y+=212*Math.sin(Math.PI*u);
   node.visible=true;node.position.copy(node.parent.worldToLocal(p));
  }
  return true;
 }
 return {tick,restore};
}

// RackLab / runtime/scene.js
const Fs = 42,
  Mh = 44.45,
  si = Fs * Mh,
  Tn = 89 - si / 2,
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
   yt(n,Gn,foot,Tn-54,face,24.5,5,'y',20);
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
    trim:.45,cage:.98,intake:.62,backplane:.94,bpframe:1.39,battery:1.36,fanframe:.84,blank:.82,riser:.86,brace:.48,wire:.5,dimm:.56, main: .94,daughter: .55,cover: 0.62,
    drive: 0.4,
    psu: 0.52,
    fan: 0.55,
    gpu: 0.5,bridge:.44,
    nic: 0.46,ocp:.52,
    sink: 0.62,
    cpu: 0.62,
  };
function Rr(n, t, e) {
  const i = n.t;
  return ((n.t = i < t ? Math.min(i + e, t) : Math.max(i - e, t)), n.t !== i);
}
function V_() {
  const n = new Oe(),
    t = Xe(n),
    e = Xe(t),
    i = new Map();
  (T_(e, i), g_(e, i), O_(e, i),drawHarness(i,e),buildFanFrame(e,i),gpuBar(e,i),serviceHardware(e,i),riserHardware(e,i),installBlanks(e,i), Fo(e));
  const s = Array.from(i, ([f, S]) => {
      (Fo(S), (S.userData.partId = f), t.add(S));
      const E = f.split("-")[0];
      // Rear plugs start in chassis coordinates. Carry them with the module
      // while its local joints keep their own insertion and release stroke.
      let leads;
      if(E==='ocp'||E==='psu'){
        leads=Xe(e);
        if(E==='ocp')sfpCarrier(leads);
        else leads.add(joints.get('ac/'+f.slice(4)).g);
      }
      return {
        id: f,leads,
        kind: E,
        internal: E !== "intake" && E !== "trim" && E !== "ocp" && E !== "drive" && E !== "psu" && E !== "cover",
        node: S,
        home: S.position.clone(),
        entry: E==='battery'?.5:E==='riser' ? .162 : E==='gpu' ? .18 : E==='bridge' ? .23 : E==='dimm' ? .26 : E==='sink' ? .142 : E==='drive' ? .58 :
          E==='fan' ? (S.position.z>148 ? .425 : .59) : undefined,
        t: 0,
        target: 0,
      };
    }),
    r = s.find((f) => f.kind === "cover"),
    o = k_();
  const ports={...rackPower(o),...switchStack(o)};
  const rackVisual=Xe(n);(Fo(o),rackVisual.add(o));
  const patchwork=cableHarness(o,t,ports);
  const workbench=fixtureBoard(n,i),lever={t:0,target:0};
  const usedCell=i.get(batteryId).clone(true);
  usedCell.position.set(cellTray[0]-12.5,cellTray[1],cellTray[2]);
  usedCell.traverse(m=>m.userData={workSurface:true});
  workbench.tray.add(usedCell);
  const slides=mountingKit(n,t,o,e),
    c = { t: 0, target: 0 },
    l = { t: 0 };
  let h = !1,
    u = !1,
    p = !1,
    d = !1;
  // Exploded views use the installed fasteners and plug paths without
  // advancing the user's teardown. Replay in reverse only after seating.
  const prep={t:0},fasteners=[],cords=[],clips=[];
  for(const [key,j] of joints){
    if(/^(?:gpu-\d+\/bolt-?1|nic-1\/bolt|ocp-1\/bolt)$/.test(key))fasteners.push(j);
    if(/^(?:gpu|sink)-\d+\/plug$/.test(key))cords.push(j);
    if(/^gpu-\d+\/clip$/.test(key))clips.push(j);
  }
  const frontPair=s.find(part=>part.id===frontFrameId),cage=s.find(part=>part.id===cageId);
  const daughterPart=s.find(part=>part.kind==='daughter');
  const flatLeads=harness.filter(w=>w.follow);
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
    present(clips,Ze(prep.t,0,.18)*(1-Ze(prep.t,.66,.87)));
    for(const h of flatLeads){
      if(h.long)continue;
      const j=joints.get(h.id+'/lift');
      const strap=joints.get(h.id+'/clipA');
      const release=Ze(prep.t,0,.22)*(1-Ze(prep.t,.56,1));
      strap.apply(Math.max(strap.t,release));
      j.apply(Math.max(j.t,Ze(prep.t,.24,1)));
    }
    ptgPreview(prep.t);
  }
  let inspectState,choice;
  function occlusion(state=inspectState){
    const solo=state.solo,layer=cutaway(state);
    const k=currentOp(state)?.key??'',isWire=layer==='wire';
    const showModule=layer==='memory'&&/\/(key|slot)$/.test(k);
    e.visible=!solo&&!(layer==='riser'&&!/\/(com|vga)$/.test(k)&&!(k==='riser-1/seat'&&state.flags[k]))&&layer!=='bridgeSeat'&&layer!=='pins'&&layer!=='edge'&&!showModule;
    rackVisual.visible=e.visible&&layer!=='fanFrameGuide'&&!isWire&&layer!=='riser'&&!['supplyAccess','cpuPlug','powerPlug','cardSeat'].includes(layer);
    ptgVisibility(state,k);
    const shownWire=isWire?harness[+state.selected.split('-')[1]-1]:null;
    // A and B are separate x8 looms. Leave the paired loom in place
    // for comparison, including when looking up at the underside of S6.
    const pairedWire=(shownWire?.type==='signal'||shownWire?.type==='aiom')?harness[(Number(state.selected.slice(5))-1)^1].id:null;
    const fanBay=shownWire?.to.startsWith('风扇座')&&k.endsWith('/b');
    cutGroups.get('ears').visible=layer!=='fanSeat'&&(!isWire||shownWire?.type==='control');
    cutGroups.get('fanShelf').visible=(!isWire||fanBay)&&layer!=='cpuPlug';
    cutGroups.get('fanFramePins').visible=layer!=='cpuPlug'&&!isWire&&layer!=='fanSeat';
    cutGroups.get('shell').visible=layer!=='fanFrameGuide'&&!isWire&&!['cpuPlug','cardSeat','fanSeat','powerPlug'].includes(layer);
    cutGroups.get('fanDividers').visible=!fanBay;
    // Peel back the near partitions only. Retain the far guide and its latch slot.
    const fanCut=layer==='fanSeat',fanWall=fanCut?i.get(state.selected).position.x:-Infinity;
    for(const x of [-207,-103.5,0,103.5,207])cutGroups.get('fanWall/'+x).visible=x>fanWall;
    cutGroups.get('fanChannel').visible=!fanCut;
    cutGroups.get('braceMounts').visible=!isWire&&layer!=='cardSeat'&&layer!=='cpuPlug'&&layer!=='fanSeat';
    for(const h of harness)if(h.to.startsWith('风扇座'))cutGroups.get(h.id+'/blind').visible=layer!=='cpuPlug'&&(!isWire||fanBay&&h.id===state.selected);
    cutGroups.get('driveRails').visible=!isWire;
    cutGroups.get('rearShelf').visible=!isWire&&layer!=='main'&&layer!=='riser';
    cutGroups.get('boardPosts').visible=!solo||state.selected===mainId;
    // Show the loose cell only while aiming it at the socket.
    cutGroups.get('daughterScrews').visible=!solo&&i.get('daughter-1').position.y===0;
    const dac=joints.get('nic-1/plug');
    dac.g.visible=dac.t<1||(!state.exploded&&k==='nic-1/port');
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
     const benchPair=(id===frontFrameId&&state.selected===frontBoardId||id===frontBoardId&&state.selected===frontFrameId)&&state.removed.has(frontFrameId);
     const carried=id===frontBoardId&&state.removed.has(frontFrameId)&&!state.removed.has(frontBoardId);
     const setAside=carried?frontPair.t===1:state.removed.has(id)&&(part.t===1||otherGuide);
     if(!benchPair&&!state.exploded&&setAside&&id!==state.selected&&(state.rack||state.selected)){node.visible=false;continue}
     if(!layer)continue;
     // Cut through the front bay only in the fan wiring and guide close-ups.
     if((isWire||fanCut)&&['intake','cage','trim'].includes(kind))node.visible=false;
     if((fanCut||shownWire?.to.startsWith('风扇座'))&&(id===frontFrameId||id===frontBoardId))node.visible=false;
     if(layer==='riser'){
       node.visible=kind==='riser'||kind==='main'&&!/\/(edge|bracket|bolt[123])$/.test(k);continue;
     }
     if(layer==='bridgeSeat'){
      const pair=Math.floor((Number(state.selected.slice(7))-1)/3);
      const cover=nvCapInfo(k);
      node.visible=kind==='gpu'&&pairOf(Number(id.slice(4)))===pair||
       (cover?kind==='bridge'&&!state.removed.has(id)&&Math.floor((Number(id.slice(7))-1)/3)===pair:id===state.selected);
      continue;
     }
     if(layer==='pins'){node.visible=id===state.selected;continue}
     if(layer==='powerPlug'){
      if(kind==='gpu'||kind==='bridge'||kind==='nic')node.visible=id===state.selected;
      if(kind==='wire')node.visible=harness[+id.split('-')[1]-1].device===state.selected;
      continue;
     }
     if(layer==='cardSeat'){if(kind==='gpu'||kind==='wire'||kind==='bridge'||kind==='nic')node.visible=id===state.selected;continue}
     if(layer==='fanSeat'){if(kind==='fan'&&id!==state.selected||kind==='wire'&&harness[+id.split('-')[1]-1].to!=='风扇座 '+state.selected.split('-')[1])node.visible=false;continue}
     if(layer==='edge'){node.visible=id===state.selected||kind==='daughter';continue}
     if(layer==='memory'){if(kind==='wire'||kind==='gpu'||kind==='bridge'||/\/(key|slot)$/.test(k)&&id!==state.selected&&['dimm','sink','fan'].includes(kind))node.visible=false;continue}
     if(layer==='cpuPlug'){if(kind==='fan'||kind==='wire'&&harness[+id.split('-')[1]-1].device!==state.selected)node.visible=false;continue}
     if(layer==='frame'){if(kind==='wire'||kind==='fan')node.visible=false;continue}
     if(layer==='latch'){if(id===state.selected)node.visible=false;continue}
     if(layer==='wire'){
       if(fanBay&&['main','cpu','daughter','psu','drive','ocp'].includes(kind))node.visible=false;
       if(kind==='wire')node.visible=id===state.selected||id===pairedWire;
       const h=harness[+state.selected.split('-')[1]-1];
       if(['gpu','bridge','nic','sink','dimm','fan','brace'].includes(kind))node.visible=id===h.device&&(k===h.id+'/b'||k.startsWith(h.device+'/'));
       if(h.type==='control'||h.type==='storage'||h.from.startsWith('BP_PWR'))if(kind==='drive')node.visible=false;
       if((h.type==='aiom'||h.to.includes('S6 ·')||h.device?.startsWith('gpu-')&&!k.endsWith('/b'))&&kind==='daughter')node.visible=false;
     }else if(layer==='main'&&['gpu','bridge','nic','sink','cpu','dimm','daughter','wire','brace','fanframe','fan'].includes(kind))node.visible=false;
     else if(layer==='daughter'){
       if(['gpu','bridge','nic','brace'].includes(kind)||kind==='wire'&&!lowerLeads.includes(id))node.visible=false;
     }
    }
    if(!i.get('nic-1').visible||k.startsWith('ocp-1/')&&!state.exploded)joints.get('nic-1/plug').g.visible=false;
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
  const parked=[];
  function spaceTrays(){
    const state=inspectState;
    if(state.solo||state.selected&&!state.exploded||state.removed.size<2)return;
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
  function g(detail) {
    workbench.restore();slides.pose(inspectState,Ze(c.t,0,1),Ze(lever.t,0,1));
    const f = Ze(l.t, 0, 1),
      S = o.visible && c.t === 0;
    previewRelease();
    // In the exploded overview the drives first withdraw along their slots.
    // Keep both the carriers and the grille ahead of the moving guide rails,
    // including on the return stroke when the smaller parts finish first.
    const guideShift=172*Ze(cage.t,0,1),followGuide=guideShift*Ze(prep.t,0,1);
    const trayLift=inspectState.removed.has('daughter-1')?0:58*Ze(daughterPart.t,0,1)*Ze(prep.t,0,.1);
    flexStandby(Math.max(prep.t,joints.get('wire-43/pull').t));
    for (const { kind: E, node: v, t: T, home: A, leads, wireCarry } of s) {
      const w = v.position.copy(A),
        P = Ze(T, 0, 1);
      switch (E) {
        case "wire": {
          const lead=harness[Number(v.userData.partId.split('-')[1])-1],device=lead?.device;
          const carry=wireCarry??(prep.t?0:P);
          if(lead.long&&lead.follow)lead.follow(carry);
          if(lead.follow&&!lead.long){
            // Nested A/B turns cannot lift through each other. Show the
            // free grip first, then cut to the separate, cleared pose.
            lead.follow(prep.t?0:4*P*(1-P));
            w.y+=!prep.t&&T>=.5?183:trayLift;
            break;
          }
          if(lead.trayPose){lead.trayPose(w,T,prep.t);break}
          if(lead.moveSlim){lead.moveSlim(w,T,prep.t);break}
          if(lead.posePanel){lead.posePanel(w,prep.t?0:P);break}
          if(lead.poseBP){lead.poseBP(w,prep.t?0:P,prep.t?0:Ze(frontPair.t,0,1));break}
          if(lead.poseY&&!prep.t&&T>0){moveYLead(lead,w,P);break}
          if((lead.follow||lead.type==='standby')&&!prep.t&&T>0){
            w.y+=lowerLeads.includes(lead.id)?s6CarryRise(carry):183*carry;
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
            const unloading=rail.target===1||T>0;
            button.apply(travel>0||slide>0&&unloading?(unloading?1-Ze(travel,.57,.86):
              (1-Ze(travel,.5,.72))*Ze(travel,0,.082)):Math.max(button.t,T>0?Ze(T,.03,.10):0));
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
          w.x*=1+.56*f;w.z-=63*f;break;
        }
        case "gpu": {
          const y = (Math.abs(A.x) - 68) / 42;
          ((w.y += 141 * P),w.z+=6*Ze(T,.49,.66),
            S
              ? (w.x += Math.sign(A.x) * (9 * y - 20) * f)
              : ((w.y += (46 + 12 * y) * f), (w.x *= 1 + 0.66 * f)),
            c.t === 0 && (w.z -= (36 + 14 * y) * f));
          break;
        }
        case "bpframe":case "backplane":
          carrierPose(v,P,Ze(frontPair.t,0,1),E==='backplane',f,Ze(prep.t,0,1));break;
        case "trim":w.z+=44*P+124*f;w.x+=Math.sign(A.x)*118*f;break;
        case "intake":w.z+=102*P+followGuide+343*f;w.y+=116*f;break;
        case "cage":w.z+=guideShift+160*f;break;
        case "fanframe":fanFramePose(w,T,f,prep.t);break;
        case "fan": {
          const y = A.z > 148;
          ((w.y += 133 * Ze(T, 0, y ? 0.72 : 1) + (y ? 4 : 53) * f),
            (w.z += y ? 70 * Ze(T, 0.64, 1) + 97 * f : 95 * f),
            (w.x *= 1 + (S ? 0.1 : 0.3) * f));
          const key=v.userData.partId+'/release';
          joints.get(key).apply();joints.get(key+'2').apply();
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
        i.get(id).visible=true;
        cutGroups.get(id+'/blind').visible=detail.key.endsWith('/b');
      }
    }else occlusion();
    workbench.set(inspectState,cutaway(inspectState),s,choice);patchwork.set(inspectState,cutaway(inspectState));
  }
  let flight=null;
  function _(f,reset=false) {
    if(flight){flight.restore();flight=null}
    if(f.batchMotion){
      flight=makeBatchMotion(f,s,state=>_(state,true),g,workbench);
      return;
    }
    // A reset replaces the assembly. Interpolating every independent joint
    // back at once would turn still-horizontal drives inside occupied bays.
    if(reset)p=false;
    if(reset)workbench.clear();
    choice=browsingMat(f)?f.selected:null;
    inspectState=choice?{...f,selected:null}:f;
    setJoints(f,!p);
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
  function m(f,gestureDt=f) {
    if(flight)return flight.tick();
    const S = c.t === c.target && o.visible === h,
      E = u && S && s.every((T) => T.t === 1);
    let v = Rr(l, Number(E), f / 0.46);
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
          (Rr(A,A.target,f/(A.entry&&A.t<=A.entry&&A.target===0 ? .39/A.entry : wc[A.kind]))&&(v=!0));
    }
    v=Rr(lever,lever.target,f/.36)||v;v=tickJoints(f)||v;if(v)g();return workbench.tick(gestureDt)||v;
  }
  return { root: n, parts: i, update: _, tick: m,workbench,patchwork };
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
      const ground=!re.solo&&!re.batchMotion?.underside&&!/wire-(29|3[0-6])\/(?:lock\/)?b/.test(currentOp(re)?.key??'')&&cutaway(re)!=='pins';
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
  const l = V_();
  r.add(l.root);
  // Budget multisample storage before reducing display resolution. A sample
  // of the HDR color and depth pair costs up to 12 bytes per pixel.
  const compactGPU = navigator.deviceMemory <= 4 || matchMedia("(pointer: coarse)").matches,
    maxPixels = (compactGPU ? 12 : 24) * 1024 ** 2,
    maxBufferSize = Math.min(i.getParameter(i.MAX_TEXTURE_SIZE),
      i.getParameter(i.MAX_RENDERBUFFER_SIZE), ...i.getParameter(i.MAX_VIEWPORT_DIMS));
  const h = W_(r, s),
    u = jg(s, r, o, l.parts, maxPixels),
    p = n_(l.root, l.parts, o, s);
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
  function k() {
    M || (M = requestAnimationFrame(St));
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
    ((y = !0),
      a.target.copy(ut.center),o.fov=ut.fov,
      o.position
        .setFromSphericalCoords(ut.distance, Math.PI / 2 - ut.tilt, ut.yaw)
        .add(ut.center),
      a.update(),
      (y = !1),
      (v = A = !0));
  }
  function G() {
    ((z = null),
      U && ((U = null), t.hover(null), (T = !0), k()),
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
    stride.multiplyScalar(travel);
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
    if (shortcutsBlocked(event)) return stopWalk();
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
    const frame={yaw:on(yaw),tilt:on(tilt),bounds:[new ln(new I(...low),new I(...high))]};
    for(const name of names.split(' '))shots.set(name,frame);
  }
  shot('trim intake drive',14,26,[-252,0,225],[252,238,451]);
  shot('disk',-81,71,[730,-5,-803],[1207,109,218]);
  shot('fan loom fanframe',20,49,[-224,14,8],[224,233,246]);
  shot('brace bridge gpuFeed',15,54,[-214,65,-363],[214,215,-26]);
  shot('gpu gpuBlank nic nicBlank blank',155,47,[-225,45,-398],[225,260,-90]);
  shot('optics ocp psu',170,19,[-229,-12,-534],[229,165,-294]);
  shot('standby signal aiom sata panel bp',58,58,[-228,0,-359],[228,192,251]);
  shot('bpframe',159,61,[-231,0,125],[231,207,279]);
  shot('cage',28,46,[-231,0,114],[231,238,395]);
  shot('backplane',10,66,[-1211,0,1047],[-709,176,1260]);
  shot('support under underB daughter power riser',124,46,[-230,0,-374],[230,264,-36]);
  shot('ioPlate',27,45,[-460,0,-778],[-249,134,-562]);
  shot('dimm cooling sink cpu',9,61,[-220,4,-119],[220,168,115]);
  shot('battery main',35,55,[-218,0,-378],[218,177,125]);
  function serviceView(view,follow=false) {
    const {yaw,tilt}=view==="free"?W():yc(view,o.aspect);
    return {yaw,tilt,service:true,follow};
  }
  let framedStep=null,workView=null;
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
      w.poses=frames.map(frame=>Qg({...frame,shot:true},o,_,m,frame.bounds,g,p.partBounds,toolbarClearance));
    }
    const time=step.peers[0].u;
    let dest=w.poses[0];
    for(let q=1;q<frames.length;q++){
      const start=frames[q-1].time,end=frames[q].time;
      if(time<=start)break;
      const previous=w.poses[q-1],next=w.poses[q],mix=(time-start)/(end-start);
      // Do not sweep a macro lens through a wall or the opposite side of
      // a board. Cut between faces and blend nearby views.
      const cut=step.stage==='loom'&&end-start<.05||previous.center.distanceTo(next.center)>325||
        Math.cos(next.yaw-previous.yaw)<-.45;
      dest=time>=end?next:cut?(mix<.5?previous:next):t_(previous,next,mix);
      if(time<end)break;
    }
    if(batch.carry&&step.spans.some(s=>!s.key)){
      const {point,u}=batch.carry;
      const reach=Ze(u,.025,.36);
      const range=({cover:2770,brace:1390,fanframe:1550,main:1740,daughter:1580,wire:1710,
        gpu:1260,bpframe:1650,backplane:1650,cage:1650,psu:1110,battery:295,bridge:430}[step.name]??815);
      dest=t_(dest,{...dest,center:point,tilt:on(51),distance:range},reach);
    }
    if(entry<1&&w.from){
      const origin=w.from,travel=origin.center.distanceTo(dest.center);
      // A cut between distant work areas avoids looking through the
      // chassis. For a short pan, clear the intervening components.
      if(travel<610){
        dest=t_(origin,dest,entry);
        dest.distance+=Math.max(0,travel-56)*.82*Math.sin(Math.PI*entry)**2;
      }
    }
    w.pose=dest;E=true;
  }
  function St(ut) {
    if (((M = 0), !d || !_ || !m)) return;
    const H = L ? Math.min((ut - L) / 1e3, 0.1) : 1 / 60;
    L = ut;
    let j=l.tick(H*animationRate(),H); if(c.matches && j){for(let iter=0;iter<8 && l.tick(2);iter++){} }
    if (j || S) {
      p.update();
      const Jt = h(p.bodies);
      (g !== Jt && f && !P && w && !w.service && st(w), (g = Jt), (S = !1), (E = v = A = !0));
    }
    if(j&&d.batchMotion?.step)followService(d.batchMotion);
    const pt = (walkCamera(H) || !P && !w) && a.update(H);
    if (P || (E && w)) {
      // Returning the last part changes the contact shadow and desk bounds.
      // Keep the chosen framing until the viewport or the preset changes.
      const Jt = P?.zoom ?? (w?.service
        ? (w.pose ??= Qg(w, o, _, m, w.bounds??serviceBounds, g, p.partBounds, toolbarClearance))
        : Qg(w, o, _, m, p.bodies, g, p.partBounds, toolbarClearance));
      // Two ports on opposite faces of a board use different cutaways.
      // Crossing the board with a close camera would leave only a blank plane.
      const inspecting=P&&!P.zoom&&w?.focus?.startsWith('wire-')&&!d.solo;
      const opposite=inspecting&&P.from.tilt*Jt.tilt<0;
      if(P&&!opposite&&ut<P.start+P.duration){
       const progress=fi.clamp((ut-P.start)/P.duration,0,1);
       const pose=t_(P.from,Jt,progress);
       if(inspecting){
        const travel=P.from.center.distanceTo(Jt.center);
        pose.distance+=Math.min(310,Math.max(0,travel-42)*1.65)*Math.sin(Math.PI*progress)**2;
       }
       Z(pose);
      }else{P=null;Z(Jt)}
    }
    if (
      ((E = !1),
      v &&
        ((o.near = Math.max(0.3, a.getDistance() * 0.025)),
        (o.far = a.getDistance() + 6e3),
        o.updateProjectionMatrix(),
        o.updateMatrixWorld(),l.workbench.display(o),
        n.classList.toggle("inside", !w && !P && a.getDistance() < 700)),
      z && !d.batchMotion && !P && !j && !pt)
    ) {
      const { x: Jt, y: D } = z;
      z = null;
      const et = t.pin(Jt,D)??cableOwner(p.pick(Jt, D, _, m));
      (et !== U && (T = !0),
        (U = et),
        (e.style.cursor = et ? "pointer" : "grab"),
        t.hover(et ? { id: et, x: Jt, y: D } : null));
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
    (v || T) && (u(d.solo||d.step!==null||cutaway(d)==="latch"||currentOp(d)&&!browsingMat(d)&&!d.blocked&&!d.exploded?null:d.selected,d.solo?null:U,v), (v = T = !1), (f = !0));
    if(A || refineAnchors && !moving){
      const hide=!d.batchMotion&&!browsingMat(d)&&currentOp(d)?.key&&!d.blocked&&!d.exploded;
      t.project(hide?[]:p.anchors(d, _, m, moving));
      projectAction(d,o,_,m,p,barBounds);
      refineAnchors=moving&&!hide;
      A=false;
    }
    Et && k();
    M || (L = 0);
    if(d.busy&&!j)t.settled(revealDesk);
  }
  // The detachable cable shells are chassis children. Resolve their owning
  // cards for browsing only, after physical service hits have been evaluated.
  function cableOwner(id){
    if(d.step===null&&!d.solo&&nvCapInfo(p.surfaceKey()))return p.surfaceKey().split('/')[0];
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
  const ring=document.getElementById('hotspot');
  let pressed=null;
  ring.addEventListener('pointerdown',ev=>{pressed=ev});
  ring.addEventListener('pointercancel',()=>{pressed=null});
  ring.addEventListener('click',ev=>{
    const source=pressed??ev;pressed=null;
    if(ev.detail&&d?.patch){
      // A neighboring plug can lie inside the selected ring on a small screen.
      const q=Ot(source);p.pick(q.x,q.y,_,m);
      const key=p.surfaceKey();
      if(key.startsWith('patch/')&&key!=='patch/'+d.patch){
        ev.stopImmediatePropagation();
        if(key.split('/')[1]!==d.patch.split('/')[0])t.patch(key.slice(6));
      }
      return;
    }
    if(!ev.detail||!d?.selected)return;
    const key=currentOp(d)?.key,slot=blankControls.get(key);
    const screw=/\/bolt/.test(key);
    const frame=/^cpu-[12]\/(rail|force)$/.test(key);
    const lead=d.selected.startsWith('wire-')?d.selected:null;
    const ac=key?.startsWith('ac/')?key.at(-1):null;
    if(!slot&&!screw&&!frame&&!lead&&!ac&&!/^(?:intake|battery|drive|fan|dimm|bridge|psu|gpu|nic|ocp|sink)-/.test(d.selected))return;
    const q=Ot(source),hit=p.pick(q.x,q.y,_,m);
    // At low zoom the ring can cover a different rear screw, link or cap.
    const surface=p.surfaceKey(),other=blankControls.get(surface),cap=nvCapInfo(key);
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
        /^(nic|ocp)-/.test(d.selected)&&hit?.startsWith('blank-')){
      ev.stopImmediatePropagation();return;
    }
    if(surface!==key&&(frame||screw&&hit&&hit!==d.selected&&!slot)){
      const box=ring.getBoundingClientRect();
      if(Math.hypot(source.clientX-box.x-box.width/2,source.clientY-box.y-box.height/2)>4){
        ev.stopImmediatePropagation();return;
      }
    }
    // On a zoomed-out six-point heatsink the next screw fits inside
    // the same touch target. Keep empty refit holes tappable.
    if(screw&&/\/bolt/.test(surface)&&surface!==key.replace('/hole','')&&(!slot||slot!==other)){
      ev.stopImmediatePropagation();return;
    }
    if(slot&&other&&slot!==other||d.selected.startsWith('bridge-')&&(
       hit?.startsWith('bridge-')&&hit!==d.selected||
       nvCapInfo(surface)&&surface!==key||
       cap&&hit?.startsWith('gpu-')&&hit!==cap.id)){
      ev.stopImmediatePropagation();return;
    }
    if(d.selected.startsWith('dimm-')&&key?.endsWith('/slot')&&hit==='main-1'&&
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
      const pin=t.pin(H.x,H.y);
      if(pin&&!d.busy&&d.step===null&&!d.railLab&&!d.fastRails){
        const owner=deskOwner(d,pin);$t=null;t.select(owner,!onMat(d,owner));return;
      }
      const pt = p.pick(H.x, H.y, _, m),
        Et = ut.timeStamp;
      // Use the first visible surface. A plug belongs to its cable in the
      // model, but operating it must keep the device selected for this step.
      const op=currentOp(d),key=op?.key;
      if(d.rack&&d.step===null&&!d.busy&&!d.exploded&&!d.solo&&p.surfaceKey().startsWith('patch/')){
       const jack=p.surfaceKey().slice(6);
       const link=rackLinkById(jack.split('/')[0]);
       if(!d.patch&&d.labels&&!d.blocked&&link?.owner===d.selected&&jack.endsWith('/near')&&
          /\/(tab|plug|jack)[12]$/.test(key)){
         const target=key.replace(/\/(tab|jack)/,'/plug');
         const surface=p.panelKey();
         if(link.nearKey===target&&(surface===key||key.includes('/jack')&&surface===target))t.perform(ut);
         $t=null;return;
       }
       if(d.patch===jack&&d.labels&&!d.blocked&&p.hitPoint().distanceTo(targets.get('patch/'+jack).g.localToWorld(targets.get('patch/'+jack).point.clone()))<29)t.perform(ut);
       else t.patch(jack);
       $t=null;return;
      }
      // When the mat is visible, picking a loose piece must not activate
      // the next chassis-side socket, fastener or switch under the cursor.
      if(!d.busy&&d.step===null&&!d.exploded&&!d.rack&&!d.solo&&!d.fastRails){
       const item=deskOwner(d,pt);
       if(item&&onMat(d,item)&&(l.parts.get(item)?.userData.parked||item.startsWith('blank-'))){
        $t=null;t.select(item);return;
       }
      }
      const physical=fastPhysical(p.surfaceKey());
      if(physical&&(physical!==fastPhysical(key)||!d.labels||d.table)&&fastSelect(physical)){$t=null;return}
      if(cableHit(d,p.surfaceKey(),pt)){$t=null;return}
      if(key&&!browsingMat(d)&&!d.solo&&!d.busy&&!d.blocked&&!d.exploded&&d.labels){
       if(op.patch){$t=null;return}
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
        if(key===actionKey){$t=null;t.perform(ut);return}
        if(isMcioLead(d.selected)&&pt===d.selected){$t=null;return}
        if(d.step!==null){$t=null;return}
       }
       // The S6 tag, cable collar and release loop are not handles for the plug.
       if((key==='nic-1/plug'||key==='nic-1/port')&&(actionKey==='nic-1/tab'||
          actionKey==='nic-1/plug'&&targets.get(actionKey).g.worldToLocal(p.hitPoint().clone()).z < -32.53)){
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
      // A missed rail tab belongs to the socket. Keep the current CPU step active.
      if(d.step!==null&&key?.endsWith('/rail')&&d.selected?.startsWith('cpu-')&&pt==='main-1'){$t=null;return}
      if(op&&d.step!==null&&!d.blocked&&pt?.startsWith('wire-')&&key?.startsWith('wire-')){
       const idx=Number(d.selected.slice(5))-1;
       if(idx>=0&&idx<20&&harness[idx^1].id===pt){$t=null;return}
      }
      const selected=p.surfaceKey()===batteryKey+'clip'?batteryId:cableOwner(pt);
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
        const H = d;
        d=ut;
        if(!H?.selected&&d.selected&&d.step===null&&!d.rack&&!d.exploded&&!d.fastRails)
          workView={pose:W(),state:{view:H?.view??'iso',table:!!H?.table,nearWork:!!H?.nearWork,autoOverhead:!!H?.autoOverhead}};
        else if(d.rack||d.step!==null||d.exploded||reset&&!H?.selected&&!d.selected)workView=null;
        if(browsingMat(d)&&(!browsingMat(H)||H.selected!==d.selected))P=w=null;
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
           H.selected!==d.selected||H.benchChoice!==d.benchChoice||H.step!==d.step||H.cursor!==d.cursor||
           H.busy!==d.busy||H.transition!==d.transition||H.blocked!==d.blocked||
           H.railLab!==d.railLab||H.lesson!==d.lesson||H.phase!==d.phase){
          l.update(d,reset);G();S=A=true;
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
            st(serviceView('iso',true));
          }
        }
        else if(H?.batchMotion&&H.removed===d.removed){
          // Completing a batch swaps the final mechanical pose only. Offer
          // one wider end view for an uninterrupted default teardown.
          if(revealDesk||w?.follow)st(d.view);
          revealDesk=false;
        }
        else if(d.transition){
          if(H?.exploded!==d.exploded&&d.exploded)st(d.view);
        }
        else if(d.busy){
          // Cut directly to the next joint before it moves. A long camera
          // flight across the case would hide a short latch or screw stroke.
          if(d.playing&&d.playing!==H?.playing)
            Z(Qg({focus:d.playing.part},o,_,m,p.bodies,g,p.partBounds,toolbarClearance));
          else if(P&&!P.zoom&&w?.focus==='cover-1'&&(currentOp(d)?.key?.startsWith('lid/')||currentOp(d)?.demo?.kind==='ac'))
            Z(Qg(w,o,_,m,p.bodies,g,p.partBounds,toolbarClearance));
          P=w=null;
        }
        else if (j || (pt && (!w || (Et && Et !== d.selected)))) {
          const { yaw: Tt, tilt: Wt } = W();
          d.view !== "free"
            ? st(d.view)
            : st(Et ? "iso" : { yaw: Tt, tilt: Wt });
        }
        ((!H || H.selected !== d.selected) && (T = A = !0),
          (!H || H.labels !== d.labels) && (A = !0),
          k());
      },
      view(ut) {
        stopWalk();
        revealDesk=false;
        st(d?.batchMotion?serviceView(ut):ut);
      },
      // Switching from the part list to its details changes the mobile viewport
      // before ResizeObserver delivers the new size. Project the first ring correctly.
      workState(){return workView?.state},
      resumeWork(){
        stopWalk();
        if(workView)st(null,workView.pose);
        else st(d.table?'top':'iso');
        workView=null;
      },
      focus(ut) {stopWalk();gt();st({ focus: ut })},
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

// RackLab / training/groups.js
// Dependency order for the table shortcuts. The cursor and fastener states
// come from the exact same procedures as the individual training steps.
function deskGroups(){
 const groups=Nr.map(e=>({...e,ids:Eh(e).filter(id=>{
  const pr=procedures.get(id);return pr&&pr.ops.some(a=>a.move===1);
 })})).filter(e=>e.ids.length);
 const all=groups.flatMap(e=>e.ids);
 return [{kind:'all',name:'全部可拆部件',ids:all},...groups];
}
// A part already aligned with its guide is no longer on the mat.
function onMat(s,id){return s.removed.has(id)&&!s.flags[id+'/seat']}
// A socket may have been changed independently from the card procedure.
// In particular unplugging port 2 first leaves the sequential cursor at 0.
function loosePort(s,id){
 return cableByPart.get(id)?.some(e=>e.link&&(s.flags[e.flag]||s.flags[e.catchKey]));
}
function captiveReady(s,id){
 const host=harness[+id.slice(5)-1].device;
 return !s.removed.has(host)&&((s.cursor[host]||0)<=1||s.cursor[host]===procedures.get(host).ops.length-1);
}
// The four factory fillers stay bolted to the empty chassis. They are
// individually serviceable and can still be restored by an all-parts refit.
const servicePart=id=>!id.startsWith('blank-');
function batchState(s,active){
 const ids=active.kind==='all'?active.ids.filter(servicePart):active.ids;
 const count=ids.filter(id=>onMat(s,id)).length;
 const aligned=ids.filter(id=>s.removed.has(id)&&!onMat(s,id)).length;
 const tails=active.kind==='wire'?captiveFanIds.filter(id=>captiveReady(s,id)):[];
 const out=count===ids.length&&ids.every(id=>s.cursor[id]===procedures.get(id).split)&&tails.every(id=>s.cursor[id]);
 const back=!count&&!aligned&&!active.ids.some(id=>s.cursor[id]||loosePort(s,id))&&!tails.some(id=>s.cursor[id]);
 return {count,aligned,out,back,total:ids.length};
}
function batchButtons(active,status,detail=false){
 const action=(mode,icon,word,off)=>`<button id="desk-${mode}" data-desk="${mode}" data-scope="${active.kind}" ${off?'disabled':''} title="${word}${active.name}，自动处理关联部件">${Te(icon)}全部${word}</button>`;
 return `<div class="batch-actions${detail?' group-actions':''}" role="group" aria-label="${active.name}快捷拆装">${action('out','remove','拆下',status.out)}${action('back','install','装回',status.back)}</div>`;
}
let trayScrewKeys=[];
function trayCount(s){
 const loose=trayScrewKeys.filter(k=>s.flags[k]).length;
 const reused=blankPieces.filter(b=>!b.resident&&s.flags[b.plate]&&!s.flags[b.bolt]).length;
 const retained=Object.keys(s.flags).filter(k=>s.flags[k]&&/^(?:(?:cpu|sink|ocp)-\d+\/bolt\d*|wire-\d+\/lock\/b)$/.test(k)).length;
 if(!loose&&!reused&&!retained)return '';
 const note='螺丝盘只计已取下并收好的螺丝。补位挡板复用显卡和网卡原螺丝。散热器、SP5 压框、OCP 和风扇线座压片的螺丝在本例中松开后仍留在部件上。';
 return `<div class="tray-count" title="${note}"><span>螺丝盘 <b>${loose}</b> 颗</span>${reused?`<span>补位挡板 <b>${reused}</b> 颗</span>`:''}${retained?`<span>随件保留 <b>${retained}</b> 颗</span>`:''}</div>`;
}
function groupBar(s,active,detail){
 const status=batchState(s,active),{count,aligned}=status;
 const progress=aligned&&!count?'待就位 '+aligned:'已拆 '+count+' / '+status.total;
 const group=active.kind!=='all';
 const reset=group&&!detail?'<button id="desk-all" title="返回整机拆装">'+Te('back')+'整机</button>':'';
 return `<div class="batch-range">${reset}<strong>${group?active.name:'整机拆装'}</strong><span>${progress}</span>${dagButton()}</div>
  ${batchButtons(active,status,detail)}${trayCount(s)}`;
}
function batchBar(s){
 const groups=deskGroups(),active=groups.find(g=>g.kind===s.batchKind)||groups[0];
 const b=s.batchMotion;
 return `<section class="work-tools" aria-label="工作台拆装">
  ${b?`<div class="batch-range"><strong>${b.install?'装回':'拆下'} · ${active.kind==='all'?'整机':active.name}</strong><span id="batch-phase"></span>${dagButton()}</div>
  <progress id="batch-progress" aria-label="拆装进度" max="1" value="0"></progress><div id="batch-names" role="status">准备拆装</div>`:groupBar(s,active,false)}
  ${stageBar(s)}
  <output class="work-result" id="desk-result" hidden></output>
 </section>`;
}
function detailBatch(s,kind){
 if(s.rack||s.solo||s.step!==null)return '';
 const group=deskGroups().find(g=>g.kind===kind);
 return group?`<section class="detail-batch">${groupBar(s,group,true)}${kind==='wire'?'<p class="batch-note">41 根可取出，另 2 根固定引线只拔插主板端。</p>':''}</section>`:'';
}
function deskLinks(groups){
 const all=groups[0].ids;
 const links=[];
 for(const id of all){
  const [kind,n]=id.split('-');
  const needs=(...prereqs)=>prereqs.filter(k=>all.includes(k)).forEach(k=>links.push([id,k]));
  if(!['drive','psu','ocp','cover','trim','intake'].includes(kind))needs('cover-1');
  if(bayAccess.has(id))needs(...bayAccess.get(id));
  if(id===mainId)needs(...mainDependencies());
  if(id===fanFrameId)needs(...fanLoomIds,...fanFrameModules);
  if(kind==='gpu')needs('brace-1',...bridgeSet.slice(3*pairOf(+n),3*pairOf(+n)+3));
  if(fanLoomIds.includes(id))needs(fanLoomFan(id));
  if(id==='wire-42')needs('wire-41');
  if(id==='wire-10')needs('wire-9');
  if(aiomLeads.includes(id))needs('daughter-1');
  if(bpEnds.has(id))needs(...aiomLeads,'wire-41');
  if(yLeads.includes(id))needs('daughter-1',...(+n>=25?['wire-20']:[]));
  if(kind==='cpu')needs('sink-'+n);
  if(kind==='daughter')needs('nic-1',...groups.find(g=>g.kind==='gpu').ids,...upperLeads,...lowerLeads);
  if(kind==='battery')needs('daughter-1');
  if(kind==='riser')needs('daughter-1',...aiomLeads);
  if(upperLeads.includes(id)){
   const slot=Number(harness[+n-1].to.match(/S(\d+)/)?.[1]);
   if(slot)needs('gpu-'+(slot>8?slot-4:slot));
   if(id==='wire-43')needs('nic-1');
  }
 }
 return links;
}
// The underside connectors can only be serviced while the board is supported.
// Link the service set here, leaving the physical precedence graph acyclic.
const boardBundle=['daughter-1',...lowerLeads];
function extendBatch(ids,links,install){
 let changed=true;
 while(changed){
  const size=ids.size;
  if(boardBundle.some(k=>ids.has(k)))for(const k of boardBundle)ids.add(k);
  for(const [a,b] of links){
   // Only the backplane socket must clear the bracket. Pulling an entire
   // lead still follows the separate path under the AIOM ribbons.
   if(!ids.has(install?b:a))continue;
   if(!install&&a===frontFrameId&&bpEnds.has(b)){
    if(!ids.has(b))ids.add(bpEnds.get(b).flag);
   }else ids.add(install?a:b);
  }
  changed=ids.size!==size;
 }
 return ids;
}
// Split the wiring category by access path. One node can move all peer
// parts in parallel, never a board and a connector that still holds it.
function deskNode(id){
 if(!id.startsWith('wire-'))return id.split('-')[0];
 const i=Number(id.slice(5));
 if(i===37||i===38)return 'sink';
 return i===9?'under':i===10?'underB':i<=18?'signal':i<=20?'aiom':i<=28?'power':
   i<=36?'loom':i<=40?'bp':i===41?'sata':i===42?'panel':'standby';
}
const batchNames={gpuFeed:'H100 供电',gpuBlank:'GPU 补位挡板',nicBlank:'网卡补位挡板',disk:'托架内 SSD',optics:'LC 与光模块',ioPlate:'竖板支架',trim:'前面板盖',intake:'进风网罩',bpframe:'背板支架',backplane:'硬盘背板',cage:'硬盘笼',battery:'BT1 电池',cover:'上盖',brace:'横梁',bridge:'NVLink 桥',gpu:'H100',nic:'CX-7',blank:'挡板',
 fan:'风扇',fanframe:'风扇架',main:'主板',riser:'后置转接板',daughter:'移走子板',support:'扳锁并托板',
 cpu:'CPU',sink:'散热器',dimm:'内存',ocp:'OCP',drive:'托架与盘',psu:'电源',
 cooling:'散热器引线',under:'底面 09 号线',underB:'底面 10 号线',signal:'PCIe 信号线',aiom:'AIOM 排线',power:'GPU 供电线',
 loom:'风扇线座',bp:'背板供电线',sata:'SATA 线',panel:'前面板排线',standby:'待机供电线'};
function serviceGraph(groups,links){
 const nodes=new Map();
 function node(name){
  if(!nodes.has(name))nodes.set(name,{name,ids:[],needs:new Set()});
  return nodes.get(name);
 }
 for(const id of groups[0].ids)node(deskNode(id)).ids.push(id);
 node('cooling').needs.add('cover');
 const support=node('support');
 node('under').needs.add('support');
 node('daughter').needs.add('underB');
 for(const [id,pre] of links){
  const name=deskNode(id),dep=deskNode(pre);
  if(name==='daughter'&&!lowerLeads.includes(pre))support.needs.add(dep);
  else if(dep!==name)node(name).needs.add(dep);
 }
 const order=[],left=new Set(nodes.keys());
 while(left.size){
  const ready=[...left].filter(name=>![...nodes.get(name).needs].some(k=>left.has(k)));
  if(!ready.length)throw Error('拆装依赖成环 '+[...left].join('、'));
  const name=ready.sort((a,b)=>workOrder.indexOf(a)-workOrder.indexOf(b))[0];
  order.push(nodes.get(name));left.delete(name);
 }
 return order;
}
// Follow one work area at a time. A later operation can move ahead only
// when all of its physical prerequisites have been satisfied.
const workOrder=('cover trim intake drive fan loom fanframe brace bridge gpu nic ocp psu '+
 'standby signal aiom sata panel bp bpframe backplane cage support under underB daughter '+
 'power riser dimm cooling sink cpu battery main blank').split(' ');
function deskNodeStages(name,peers){
 const stages=batchPrograms[name]?.stages;
 if(!stages)return [name];
 // When replacing the backplane, filled carriers stay assembled.
 return stages.filter(([part])=>!peers||peers.some(p=>!p.stages||p.stages.has(part))).map(([part])=>part);
}
function batchSchedule(waves){
 const groups=deskGroups(),order=serviceGraph(groups,deskLinks(groups)),levels=[];
 for(const {name} of order){
  const peers=waves.filter(w=>deskNode(w.id)===name);
  if(!peers.length)continue;
  for(const p of peers)p.level=levels.length;
  for(const stage of deskNodeStages(name,peers))levels.push([stage]);
 }
 return levels;
}
// One DAG row per mechanism. The sample completes the whole stroke before
// the remaining parts start. Installation reads the clock from right to left.
// A guided lesson already supplies its own sample and repeat passes.
function batchTimeline(waves,levels,install,example,single=false){
 const steps=[];
 let duration=0;
 for(const [level,[stage]] of levels.entries()){
  const name=stageOwner(stage),peers=waves.filter(w=>deskNode(w.id)===name&&(!w.stages||w.stages.has(stage)));
  const plan=batchPrograms[name],phases=plan?.stages??[[name,1,plan?.ms??1350]];
  const index=phases.findIndex(x=>x[0]===stage),[,end,span]=phases[index],start=phases[index-1]?.[1]??0;
  const spansOf=w=>w.spans.filter(s=>s.at>=start&&s.at<end);
  // All trays share the guide stroke. On the bench, teach the side pins
  // and the underside screws separately, with a sample of each mechanism.
  const banks=stage==='disk'?['u2Disk','sataDisk'].map(kind=>peers.filter(w=>pinFamily(w.id)===kind)).filter(bank=>bank.length):[peers];
  const passes=banks.flatMap(bank=>{
   if(example||bank.length===1)return [{peers:bank}];
   // Prefer a complete example over a partially serviced member. Use a
   // visible front-row fan when both rows are still present.
   const score=w=>{
    const strokes=spansOf(w);
    return (strokes.some(s=>!s.key)?100:0)+strokes.length+(w.id==='fan-4'?.5:0);
   };
   const first=bank.reduce((a,b)=>score(b)>score(a)?b:a);
   const pair=[{peers:[first],role:'sample'},{peers:bank.filter(w=>w!==first),role:'rest'}];
   return install?pair.reverse():pair;
  });
  for(const {peers:active,role} of passes){
   // Only trim time within this pass. A screw-only reversal in one lane
   // must never truncate the adjacent carrier's full extraction.
   const spans=active.flatMap(spansOf);
   const travel=plan.travel&&start<=plan.travel[0]&&plan.travel[0]<end;
   const partial=spans.length&&(single||stage==='disk'||travel&&spans.every(s=>s.key));
   const from=partial?Math.min(...spans.map(s=>s.at)):start;
   // The final part of the SSD stroke carries it from the tray to the mat.
   const to=partial&&!spans.some(s=>s.key==='ssd')?Math.max(...spans.map(s=>s.until)):end;
   const stroke=partial?Math.max(360,span*(to-from)/(end-start)):span;
   // Frame the mechanism before the first latch moves. Both the camera
   // and the stroke use playback time, including after a speed change.
   const approach=role==='rest'?260:340;
   const ms=Math.min(2000,approach+stroke*(role==='rest'?.74:1));
   const step={level,stage,name,peers:active,role,from,to,approach,start:duration,end:duration+ms,spans,
    begin:duration+(install?0:approach),finish:duration+ms-(install?approach:0)};
   for(const peer of active)(peer.steps??=[]).push(step);
   steps.push(step);duration+=ms;
  }
 }
 return {steps,duration};
}
function batchClock(w,time){
 for(const step of w.steps){
  if(time<=step.end){
   if(time<=step.begin)return step.from;
   if(time>=step.finish)return step.to;
   return fs(step.from,step.to,(time-step.begin)/(step.finish-step.begin));
  }
 }
 return w.steps.at(-1).to;
}
function logBatchAction(q,op,log){
 for(const [key,value] of Object.entries(op.flags??{})){
  const from=q.flags[key]??0;
  if(from===value||!joints.has(key))continue;
  if(!log.has(key))log.set(key,[]);
  log.get(key).push({from,value,op});
 }
}
function applyBatchAction(q,op,log){
 if(log)logBatchAction(q,op,log);
 Object.assign(q,operate(q,op));
}
function resolveBatch(q,ids,install,groups,links,keepDisks=false,log){
 const order=serviceGraph(groups,links);
 for(const node of install?order.reverse():order){
  const prep=node.name==='support';
  for(const id of prep?['daughter-1']:node.ids){
   if(!ids.has(id)){
    const end=bpEnds.get(id);
    if(end&&ids.has(end.flag)&&!q.removed.has(id)&&!!q.flags[end.flag]===install)
     for(const op of install?end.back:end.out)applyBatchAction(q,op,log);
    continue;
   }
   const pr=procedures.get(id);if(!pr)continue;
   const j0=q.cursor[id]||0,board=id==='daughter-1';
   if(board){
    if(!install&&prep&&j0>=6&&j0<=7)continue;
    if(install&&!prep&&(j0<7||j0>=9))continue;
   }
   const waitForCard=install&&yLeads.includes(id)&&!cardReady(q,harness[+id.slice(5)-1].device);
   // Access to the backplane only needs the complete carriers withdrawn.
   // Preserve drives and their fasteners unless the user explicitly strips them.
   const carrier=keepDisks&&id.startsWith('drive-');
   const parked=carrier?pr.ops.findIndex(a=>a.key===id+'/bench')+1:0;
   if(carrier&&!install&&onMat(q,id)&&j0>=parked)continue;
   if(carrier&&install&&j0===parked&&pr.split>parked)q.cursor[id]=pr.ops.findLastIndex(a=>a.key===id+'/bench');
   const target=install?(board&&!prep?9:waitForCard?10:0):prep?6:carrier?parked:pr.split;
   if(waitForCard&&j0<=2)continue;
   if(install&&yLeads.includes(id)&&j0>0&&j0<=2){
    for(const op of pr.ops.slice(-2))applyBatchAction(q,op,log);
    continue;
   }
   for(let n=0;n<=pr.ops.length&&(q.cursor[id]||0)!==target;n++){
    const j=q.cursor[id]||0;
    applyBatchAction(q,cableBatchOp(q,fastBatchOp(q,pr.ops[j]),install),log);
   }
   if(install&&loosePort(q,id)){
    for(const e of cableByPart.get(id))if(e.link&&(q.flags[e.flag]||q.flags[e.catchKey])){
     applyBatchAction(q,{...e.insert,flags:{[e.flag]:0,[e.catchKey]:0},nextIndex:0},log);
    }
   }
  }
 }
}
function deskBatch(mode,kind=re.batchKind){
 if(re.rack||re.busy||re.step!==null)return;
 if(mode!=='out'&&mode!=='back')return;
 const install=mode==='back';
 const groups=deskGroups(),all=groups[0].ids,active=groups.find(g=>g.kind===kind);
 if(!active)return;
 const log=new Map();
 const requested=new Set(kind==='all'&&mode==='out'?active.ids.filter(servicePart):active.ids),ids=new Set(requested);
 const q={...re};
 const autoParts=new Set(re.autoParts);
 // A cable batch unplugs the two captive tails but leaves the coolers in
 // place. A subsequent CPU operation may still own the cooler removal.
 let tailsOut=re.tailsOut;
 if(kind==='wire')tailsOut=!install;
 if(kind==='all'||kind==='sink')tailsOut=false;
 if(Object.keys(disconnected).some(k=>re.flags[k]!==1))return we.notify('先完成四路交流断电。');
 const links=deskLinks(groups);
 extendBatch(ids,links,install);
 if(!install){
  // A later group install may restore an automatically moved brace,
  // bridge or lid, but must leave previously detached parts on the mat.
  for(const id of ids){
   if(id.endsWith('/pull')&&re.flags[id])continue; // Already unplugged by hand.
   if(requested.has(id))autoParts.delete(id);
   else if(!re.removed.has(id)&&(!re.cursor[id]||
     re.tailsOut&&id.startsWith('sink-')&&re.cursor[id]===1||
     yLeads.includes(id)&&[2,10].includes(re.cursor[id])&&autoParts.has(harness[+id.slice(5)-1].device)))autoParts.add(id);
  }
 }else{
  // An automatic part stays out while a different unfinished group
  // still needs access. A shared card-end plug follows its GPU.
  const waiting=all.filter(id=>{
   if(ids.has(id)||autoParts.has(id))return false;
   if(re.removed.has(id))return true;
   if(!re.cursor[id])return false;
   if(bpEnds.has(id)&&autoParts.has(bpEnds.get(id).flag)&&!re.flags[id+'/lift']&&!re.flags[id+'/clipA'])return false;
   if(kind==='wire'&&id.startsWith('sink-')&&re.cursor[id]===1)return false;
   if(yLeads.includes(id)&&[2,10].includes(re.cursor[id])){
    const gpu=harness[+id.slice(5)-1].device;
    if(ids.has(gpu)||autoParts.has(gpu))return false;
   }
   return true;
  });
  // A partially unplugged backplane feed needs access through the cover,
  // but does not require that the AIOM and SATA leads stay on the mat.
  const keepOut=extendBatch(new Set(waiting.map(id=>bpEnds.has(id)&&!re.removed.has(id)?'cover-1':id)),links,false);
  for(const id of autoParts)if(!keepOut.has(id))ids.add(id);
  for(const id of ids)autoParts.delete(id);
 }
 if(kind==='wire'){
  // The two captive fan tails have no mat footprint. Operate their
  // motherboard plugs alone, without moving a heatsink or its screws.
  for(const id of captiveFanIds)if(captiveReady(q,id)&&!!q.cursor[id]===install)
   applyBatchAction(q,procedures.get(id).ops[+install],log);
 }
 resolveBatch(q,ids,install,groups,links,kind!=='all'&&kind!=='drive',log);
 if(install&&tailsOut&&!ids.has('cover-1')){
  for(const id of captiveFanIds)if(captiveReady(q,id)&&!q.cursor[id]&&ids.has(harness[+id.slice(5)-1].device))
   applyBatchAction(q,procedures.get(id).ops[0],log);
 }
 const related=[...ids].filter(k=>!requested.has(k)&&re.removed.has(k)!==q.removed.has(k));
 const table=!install||[...q.removed].some(k=>k!=='cover-1');
 // The top view used to lay out an instant preset is only a preview.
 // Honour an explicit top-view choice like any other camera gesture.
 const view=kind==='all'||re.autoOverhead&&re.view==='top'?'iso':re.view;

 const waiting=install?yLeads.filter(w=>ids.has(w)&&q.flags[harness[+w.slice(5)-1].device+'/plug']).length:0;
 const message=waiting?'固定 H100 后再接回 '+waiting+' 个卡端':install?'已装回并复位紧固件':'已拆下并分类放好';
 const result=message+(related.length?'，另处理 '+related.length+' 件关联部件':'');
 const next={cursor:q.cursor,flags:q.flags,removed:q.removed,autoParts,tailsOut:tailsOut&&!(install&&ids.has('cover-1')),table,view,nearWork:false,autoOverhead:false,batchKind:active.kind,
   patch:null,fastKey:null,cableEnd:null,selected:null,solo:false,exploded:false};
 if(we.stage&&we.stage.dataset.webgl!=='unavailable'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const batchMotion={before:re,install,result,table,log};
  rn({...next,batchMotion,busy:true,table:true},false,true);
 }else{
  rn(next,false,true);
  we.notify(result);
 }
}
// Exact service positions, independent of any half-finished manual action.
// Recreate the selected state using the same graph and procedural joints.
const deskStops=[
 ['完整装机',[]],['打开上盖',['cover']],['移除板卡',['gpu','nic']],
 ['移出子板',['daughter']],['仅留主板',null],['完全拆开',['all']]
];
let stopsCache;
function deskSignature(s){
 const active=o=>Object.keys(o).filter(k=>o[k]&&!k.startsWith('patch/')).sort().map(k=>k+'='+o[k]).join(',');
 return [[...s.removed].sort().join(','),active(s.flags),active(s.cursor)].join('|');
}
function stopStates(){
 if(stopsCache)return stopsCache;
 const groups=deskGroups(),links=deskLinks(groups);
 stopsCache=deskStops.map(([name,kinds])=>{
  const q={...Na(),cursor:{},flags:{...disconnected},removed:new Set()};
  const ids=new Set(kinds?groups.filter(g=>kinds.includes(g.kind)).flatMap(g=>g.ids).filter(servicePart):groups[0].ids.filter(id=>id!==mainId&&servicePart(id)));
  extendBatch(ids,links,false);
  resolveBatch(q,ids,false,groups,links);
  return {name,cursor:q.cursor,flags:q.flags,removed:q.removed,signature:deskSignature(q)};
 });
 return stopsCache;
}
function stageBar(s){
 const key=s.batchMotion?null:deskSignature(s);
 return `<div class="desk-stops"><div>直接切换拆装状态</div><div role="group" aria-label="直接切换拆装状态">${stopStates().map(({name,signature,removed},i)=>`<button id="desk-stop-${i}" data-stop="${i}" aria-pressed="${signature===key}" title="立即切换到${name}，已拆 ${removed.size} 件">${name}</button>`).join('')}</div></div>`;
}
function jumpToStop(index){
 const s=stopStates()[index];
 if(!s||re.rack||re.step!==null||re.busy&&!re.batchMotion)return;
 pending=null;
 const table=index>=2,view=table?'top':'iso';
 const remote=Object.fromEntries(Object.entries(re.flags).filter(([k])=>k.startsWith('patch/')));
 rn({...Na(),labels:re.labels,table,view,autoOverhead:table,cursor:{...s.cursor},flags:{...s.flags,...remote},removed:new Set(s.removed)},false,true);
 rs.view(view);we.notify('');
}

// RackLab / training/fasteners.js
// A screw is identified by its physical joint. A hole and a temporary PCIe
// blank can have different camera targets but always share the same screw.
const fastHardware=(()=>{
 const parts=new Map(),controls=new Map();
 for(const [id,pr] of procedures){
  const rows=new Map(),runs=new Map();
  let group;
  for(const op of pr.ops){
   const key=Object.keys(op.flags||{}).find(k=>k.includes('/bolt'));
   // A card and its temporary window plates exchange the original hardware.
   // Count both plate placement and screw turns in that part of the cycle.
   const spare=/^(?:nic|gpu)-/.test(id)&&op.key?.includes('/blank');
   if(!key&&!spare){group=null;continue}
   if(!group||group.remove!==op.remove||group.spare!==spare){
    group={start:op.index,remove:op.remove,spare,steps:[],length:pr.ops.length};
   }
   const flag=key||Object.keys(op.flags)[0];
   group.steps.push({op,flag,value:op.flags[flag]});
   runs.set(op.index,group);
   if(!key)continue;
   if(!rows.has(key))rows.set(key,{key,id,turn:[],spare:[]});
   const row=rows.get(key);
   (spare?row.spare:row.turn)[op.flags[key]]=op;
   if(spare)row.plate=op.key.replace('/blankBolt','/blank');
   controls.set(key,row);controls.set(op.key,row);
  }
  if(!rows.size)continue;
  const list=[...rows.values()];
  if(id.startsWith('sink-'))list.reverse();
  parts.set(id,{pr,list,runs});
 }
 return {parts,controls};
})();
function fastPhysical(key){
 if(fastRailKeys.includes(key))return key;
 if(/^wire-(?:29|3[0-6])\/lock\/b$/.test(key))return key;
 return fastHardware.controls.get(key)?.key||'';
}
// The cursor records HOW MANY operations are complete in the active group.
// The flags record WHICH ones. Never assume the first N holes are empty.
function fastAdvance(s,group,chosen){
 const pending=group.steps.filter(a=>(s.flags[a.flag]||0)!==a.value);
 let op=chosen||pending[0]?.op;
 if(!op)return;
 // Number 4 need not be the last SATA screw in free exploration.
 if(op.part.startsWith('drive-')&&(pending.length===1)!==Object.hasOwn(op.flags,op.part+'/bolt4')){
  const close=op.remove?(pending.length===1?'保持托架和盘体贴合，准备翻面。':'把螺钉放入零件盘，勿让盘体滑出。'):
   (pending.length===1?'检查四颗螺钉均贴合，螺头不可高出导轨。':'保持盘体平整，避免过紧。');
  op={...op,text:op.text.split('。')[0]+'。'+close};
 }
 if(op.part===fanFrameId&&!op.remove){
  const check='轻提两端，确认支架已固定。';
  if((pending.length===1)!==op.text.endsWith(check))op={...op,text:op.text.replace(check,'')+(pending.length===1?check:'')};
 }
 const nextIndex=(group.start+group.steps.length-pending.length+1)%group.length;
 return nextIndex===(op.index+1)%group.length?op:{...op,nextIndex};
}
function fastBatchOp(s,op){
 const group=op&&fastHardware.parts.get(op.part)?.runs.get(op.index);
 return group?fastAdvance(s,group)||op:op;
}
function fastCandidate(s,row,base){
 if(!base||!row||row.id!==base.part)return;
 const {id,key,plate}=row,open=s.flags[key]?0:1;
 if(plate&&s.removed.has(id))return s.flags[plate]?row.spare[open]:undefined;
 const data=fastHardware.parts.get(id),i=base.index;
 // Both directions remain available up to the next physical movement.
 // In particular a loose screw can go straight back before the part lifts.
 const reachable=row.turn.some(op=>{
  const group=data.runs.get(op.index);
  if(i>=group.start&&i<=group.start+group.steps.length)return true;
  // An aligned cover or card can be secured directly from its visual check.
  return i+1===group.start&&!base.remove&&!base.move&&!Object.keys(base.flags).length;
 });
 if(!reachable)return;
 return row.turn[open];
}
function fastStep(s,base){
 if(s.fastRails&&s.step===null)return fastRailOp(s);
 if(!base||s.step!==null)return base;
 if(s.fastKey){
  const row=fastHardware.controls.get(s.fastKey),chosen=fastCandidate(s,row,base);
  if(chosen){
   const group=fastHardware.parts.get(row.id).runs.get(chosen.index);
   return fastAdvance(s,group,chosen)||base;
  }
 }
 return fastBatchOp(s,base);
}
function fastSelect(key){
 if(re.busy||re.step!==null||re.exploded||re.solo)return false;
 if(re.fastRails){
  if(!fastRailKeys.includes(key))return false;
  rn({fastRails:{...re.fastRails,key},fastKey:key,cableEnd:null},true);
  return true;
 }
 if(re.railLab)return false;
 const physical=fastPhysical(key);
 if(!physical)return false;
 if(physical.startsWith('wire-')&&typeof cablePick==='function'){cablePick(physical);return true}
 const row=fastHardware.controls.get(physical);
 if(!row)return false;
 const id=row.id,base=serviceOperation({...re,selected:id},procedures.get(id));
 const available=fastCandidate(re,row,base);
 we.notify('');
 rn({selected:id,fastKey:available?physical:null,cableEnd:null,patch:null,table:false},true);
 if(re.blocked)we.notify(re.blocked);
 else if(!available)we.notify('请先完成「'+currentOp(re).label+'」。');
 return true;
}
function fastName(id,i){
 const n=i+1;
 if(id==='cover-1')return ['左侧','右侧'][i];
 if(id==='brace-1')return ['左端靠机头','左端靠机尾','右端靠机头','右端靠机尾'][i];
 if(id.startsWith('trim-'))return '正面下方';
 if(id===frontFrameId)return i<2?['左侧','右侧'][i]:'底部 '+(i-1);
 if(id===frontBoardId)return '从左 '+n;
 if(id===cageId)return ['左后','左前','右后','右前'][i];
 if(id==='fanframe-1')return ['左侧下孔','左侧上孔','右侧下孔','右侧上孔'][i];
 if(id==='riser-1')return ['机尾端','中部','金手指端'][i];
 if(id==='daughter-1')return ['机尾左侧','机尾右侧','板中左侧','板中右侧'][i];
 if(id===mainId)return mainSites[i];
 if(id.startsWith('drive-'))return ['左前','右后','右前','左后'][i];
 if(id.startsWith('sink-'))return ['左中','右中','左后','右前','右后','左前'][i];
 if(id.startsWith('cpu-'))return 'SP5 压框';
 if(id.startsWith('gpu-'))return '后窗 '+(n===1?'A':'B');
 if(id==='ocp-1')return '蓝色手拧螺钉';
 return '后窗挡板';
}
function fastPanel(s,id){
 const data=fastHardware.parts.get(id);
 if(!data||s.step!==null||s.solo||s.patch||s.railLab||s.table)return '';
 const {list,pr}=data,base=serviceOperation(s,pr);
 const active=fastPhysical(currentOp(s)?.key),captive=/^(sink|cpu|ocp)-/.test(id);
 const loose=list.filter(row=>s.flags[row.key]).length;
 let button='',any=false;
 const buttons=list.map((row,i)=>{
  const op=fastCandidate(s,row,base),off=!!s.flags[row.key],chosen=active===row.key;
  const place=fastName(id,i),label=id.startsWith('gpu-')?(i?'B':'A'):String(i+1);
  const state=off?(captive?'已松':'已取下'):row.plate&&s.flags[row.plate]?'锁在挡板':'已锁';
  const name=label+' 号螺钉 · '+place;
  if(op)any=true;
  const disabled=!op||s.busy||s.exploded||s.blocked;
  if(chosen&&op)button='<button type="button" id="fast-turn" class="fast-turn" '+(disabled?'disabled':'')+'>'+
   (off?'锁回':captive?'松开':'卸下')+name+'</button>';
  return '<button type="button" class="'+(off?'loose':'')+'" id="fast-pick-'+(i+1)+'" data-fast-key="'+row.key+
   '" title="'+name+' · '+state+'" aria-label="'+name+'，'+state+'" aria-pressed="'+chosen+'" '+(disabled?'disabled':'')+'><b>'+label+'</b><small>'+state+'</small></button>';
 }).join('');
 const notes=[];
 if(s.exploded)notes.push('合并视图后可操作螺钉。');
 else if(!s.blocked&&!any&&base)notes.push('请先完成「'+base.label+'」。');
 else if(!s.blocked&&any&&!button)notes.push('点选编号可单独松开或锁回螺钉。');
 if(id.startsWith('sink-')&&any)notes.push('散热器按 6 → 1 松开，按 1 → 6 锁紧。');
 const reset=s.fastKey&&fastPhysical(fastBatchOp(s,base)?.key)!==active?
  '<button type="button" id="fast-resume" class="fast-resume">继续原步骤</button>':'';
 return '<section class="fast-panel" aria-label="逐颗拆装螺钉"><h3>逐颗拆装 <span>'+(captive?'已松 ':'已取下 ')+loose+' / '+list.length+
  '</span></h3><div class="fast-grid">'+buttons+'</div>'+button+reset+
  (notes.length?'<p class="fast-note">'+notes.join('')+'</p>':'')+'</section>'+(id==='cover-1'?fastRailEntry(s):'');
}
function fastBind(element){
 const entry=element.querySelector('#fast-rail-enter'),exit=element.querySelector('#fast-rail-exit');
 if(entry)entry.onclick=fastRailStart;
 if(exit)exit.onclick=fastRailExit;
 for(const b of element.querySelectorAll('[data-fast-key]'))b.onclick=()=>fastSelect(b.dataset.fastKey);
 const turn=element.querySelector('#fast-turn');
 if(turn)turn.onclick=event=>{if(fastPhysical(currentOp(re)?.key))Ah.togglePart(event)};
 const resume=element.querySelector('#fast-resume');
 if(resume)resume.onclick=()=>{if(!re.busy)rn({fastKey:null},true)};
}

// Use the ungrouped operations for the unloaded pose and individual turns.
// The guided lesson may demonstrate all four screws with a single click.
const fastRailKeys=['rail/L/bolt1','rail/L/bolt2','rail/R/bolt1','rail/R/bolt2'];
function fastRailEntry(s){
 if(s.step!==null||s.railLab||s.solo||s.patch||s.table)return '';
 return '<section class="fast-panel rail-practice"><button id="fast-rail-enter" class="fast-turn" type="button" '+
  (s.busy||s.exploded?'disabled':'')+'>'+Te('rack')+'单练内轨螺钉 · 4 颗</button>'+
  '<p class="fast-note">在升降台上练习，保留当前拆装进度。</p></section>';
}
function fastRailStart(){
 if(re.busy||re.railLab||re.solo||re.exploded||re.step!==null||re.table)return;
 const task=lessons.get('rack-out'),flags={...task.initial.flags};
 for(const step of task.rawSteps){
  if(fastRailKeys.includes(step.key))break;
  Object.assign(flags,step.flags);
 }
 const key=fastRailKeys[0],source=re;
 we.notify('');
 rn({...Na(),...task.initial,flags,removed:new Set(),cursor:{},selected:'cover-1',lesson:task.id,
  step:null,railStage:null,labels:source.labels,fastRails:{source,key},fastKey:key},true,true);
}
function fastRailBlock(s){
 const f=s.flags;
 if(!s.rack||!s.railLab||s.extended||s.railStage||s.patch||s.selected!=='cover-1'||
    !f['rail/support']||f['rail/feed']||f['rail/pull']||rackLinks.some(d=>!f[d.nearKey]))
  return '内轨螺钉只可在机箱断开外接线、完全离架且升降台稳定支撑后操作。';
 if(['L','R'].some(side=>!f['rail/'+side+'/align']||!f['rail/'+side+'/slide']))
  return '先对准两侧内轨挂钩，滑到固定孔对齐的位置。';
 return null;
}
function fastRailOp(s){
 const key=s.fastRails.key,task=lessons.get(s.flags[key]?'rack-out':'rack-in');
 const op=task.rawSteps.find(a=>a.key===key);
 return {...op,remove:!!s.flags[key],text:op.text.replace('本例选装两颗','本例每侧选装两颗')};
}
function fastRailExit(){
 if(!re.fastRails||re.busy)return;
 const {source}=re.fastRails;
 we.notify('');
 const focus=!!source.selected&&source.view==='free';
 const view=source.view==='free'&&!focus?'iso':source.view;
 rn({...source,fastRails:null,view},focus,true);
 if(!focus)rs.view(view);
}
function fastRailPanel(s){
 const {key,source}=s.fastRails,op=fastRailOp(s);
 const remaining=fastRailKeys.filter(k=>s.flags[k]).length;
 const buttons=fastRailKeys.map((k,i)=>{
  const site=['左前','左后','右前','右后'][i],state=s.flags[k]?'已锁':'已取下';
  return '<button type="button" id="fast-rail-'+i+'" data-fast-key="'+k+'" aria-pressed="'+(k===key)+
   '" class="'+(s.flags[k]?'':'loose')+'" aria-label="'+site+'内轨螺钉，'+state+'" '+(s.busy?'disabled':'')+
   '><b>'+site+'</b><small>'+state+'</small></button>';
 }).join('');
 return '<div class="panel-head"><button id="fast-rail-exit" type="button">'+Te('back')+'返回'+(source.rack?'机架':'工作台')+
  '</button><span class="status">升降台支撑</span></div><div class="panel-scroll">'+
  '<h2>内轨螺钉</h2><span class="spec">离架单练 · M4 × 4 平头螺钉</span>'+
  '<section class="fast-panel"><h3>逐颗拆装 <span>已取下 '+(4-remaining)+' / 4</span></h3><div class="fast-grid">'+buttons+
  '</div><p class="fast-note">面向机头判断左右。机箱已断开外接线，完全离架，由升降台承托。</p></section>'+
  '<section class="live-op"><h3>'+op.label+'</h3><p>'+op.text+'</p></section>'+
  '<p class="description">本次单练独立于原机箱。返回后恢复进入前的拆装进度。</p></div>'+bh(s);
}

// RackLab / training/cableops.js
// Use the actual procedure steps, not duplicate joints. A code is the flag
// for a specific socket. A branch harness therefore has three distinct codes.
const cableByPart=new Map(), cableByCode=new Map(), cableBySurface=new Map();
function addCableEnd(id,name,flag,catchKey,link){
 const p=procedures.get(id),change=(key,value)=>p.ops.find(op=>op.flags?.[key]===value);
 const pull=change(flag,1),insert=change(flag,0);
 const release=catchKey&&change(catchKey,1),tighten=catchKey&&change(catchKey,0);
 const lock=tighten&&tighten!==pull?tighten:null;
 const end={id,name,flag,catchKey,pull,insert,release,lock,link};
 if(!cableByPart.has(id))cableByPart.set(id,[]);
 cableByPart.get(id).push(end);
 cableByCode.set(flag,end);
 for(const step of [pull,insert,release,lock])if(step)cableBySurface.set(step.key,end);
 cableBySurface.set(flag,end);
 if(lock)cableByCode.set(catchKey,end);
}
for(const h of harness){
 const {id,from,to,device}=h;
 if(captiveFanIds.includes(id)){
  addCableEnd(id,from,device+'/plug');
  cableBySurface.set(id+'/a',cableByCode.get(device+'/plug'));
 }else if(yLeads.includes(id)){
  const [a,b]=from.split(' / ');
  addCableEnd(id,a,id+'/lift',id+'/clipA');
  addCableEnd(id,'GPU_PWR'+b,id+'/liftB',id+'/clipB');
  addCableEnd(id,to,device+'/plug',device+'/clip');
  cableBySurface.set(id+'/b',cableByCode.get(device+'/plug'));
 }else{
  const slim=h.type==='storage',clip=slim||bpFeeds.includes(h)||isMcioLead(id);
  addCableEnd(id,from,id+(slim?'/liftA':'/lift'),clip?id+'/clipA':null);
  addCableEnd(id,to,id+(slim?'/liftB':'/pull'),clip?id+'/clipB':fanLoomIds.includes(id)?id+'/lock/b':null);
 }
}
for(const d of rackLinks)if(d.type!=='ac'){
 addCableEnd(d.owner,d.name,d.nearKey,d.nearKey.replace('/plug','/tab'),d);
}
for(const key of ['com','vga'])addCableEnd('riser-1',key.toUpperCase()+' 短线','riser-1/'+key);

// A single-end operation can leave a combination outside the original linear
// procedure (e.g. only the first of two connectors unplugged). Match the next
// real step against the live sockets before handing control back to that path.
function cableReturnIndex(ends,flags){
 const todo=[];
 for(const e of ends){
  if(flags[e.flag])todo.push(e.insert.index);
  if(e.lock&&flags[e.catchKey])todo.push(e.lock.index);
 }
 return todo.length?Math.min(...todo):0;
}
// A pull strap has no detent. Leaving that plug releases the spring.
// Returning to the same loom resumes from the actual seated ends.
function mcioNext(id,f){
 const ends=cableByPart.get(id),seated=ends.filter(e=>!f[e.flag]);
 const held=seated.find(e=>f[e.catchKey]);
 if(held)return held.pull.index;
 if(seated.length===ends.length)return 0;
 // A has been unplugged first. The carry step will request the missing
 // B release via cableOperation. Keep cursor zero for fully seated looms.
 return seated[0]?.release.index||procedures.get(id).split-1;
}
function releaseMcioGrip(prev,next){
 const id=prev.selected;
 if(!isMcioLead(id))return;
 const lesson=next.step!==null;
 if(lesson&&(prev.step!==next.step||prev.lesson!==next.lesson||prev.phase!==next.phase))return;
 for(const e of cableByPart.get(id)){
  if(!next.flags[e.catchKey])continue;
  if(prev.step===next.step&&next.selected===id&&(!next.cableEnd||next.cableEnd===e.flag)&&!next.solo&&!next.exploded)continue;
  // A mis-pick during training also lets go. Return to the immediately
  // preceding release step, without replaying the other end or its cable.
  if(lesson){
   if(An[next.step]?.key!==e.pull.key||An[next.step-1]?.key!==e.catchKey)continue;
   next.step--;
  }
  next.flags={...next.flags,[e.catchKey]:0};
  next.cursor={...next.cursor,[id]:mcioNext(id,next.flags)};
 }
}
function cableProgress(s,op,cursor,flags,removed){
 const id=op.part;
 if(isMcioLead(id)&&s.step===null&&op.remove&&!op.move&&op.index!=null){
  for(const e of cableByPart.get(id))if(e.catchKey!==op.key&&flags[e.catchKey])flags[e.catchKey]=0;
  cursor[id]=mcioNext(id,flags);
  return;
 }
 if(!op.cableDirect){
  // Returning to the standard procedure after servicing the opposite end
  // can finish the physical installation before its last numbered step.
  if(s.step!==null||op.remove||op.move||!id?.startsWith('wire-')||op.index==null)return;
  const ends=cableByPart.get(id),p=procedures.get(id);
  if(!ends.some(e=>flags[e.flag]||flags[e.catchKey])&&
     p.ops.slice(op.index+1).some(a=>Object.keys(a.flags).length))cursor[id]=0;
  return;
 }
 const ends=cableByPart.get(id),p=procedures.get(id);
 // A finger-operated latch returns when the user changes plugs. The
 // screwed fan retainer stays open until explicitly tightened.
 for(const e of ends)if(e.release&&!e.lock&&op.key!==e.release.key&&flags[e.catchKey])flags[e.catchKey]=0;
 if(id.startsWith('wire-')){
  if(removed.has(id)){cursor[id]=p.split;return}
  const openSeat=ends.find(e=>e.lock&&op.key===e.release.key&&op.remove);
  const caught=ends.find(e=>e.release&&!e.lock&&flags[e.catchKey]);
  const all=ends.every(e=>flags[e.flag]);
  if(openSeat)cursor[id]=openSeat.pull.index;
  else if(caught)cursor[id]=caught.pull.index;
  else if(all)cursor[id]=p.split-1||p.split;
  else if(op.remove&&ends.every(e=>!flags[e.flag]||e.pull.index<=op.index)&&
    ends.every(e=>e.pull.index>op.index||flags[e.flag])){
   cursor[id]=op.index+1;
  }else cursor[id]=cableReturnIndex(ends,flags);
  // Shared card-end progress must never imply an unseated or unlocked GPU.
  if(yLeads.includes(id)){
   const gpu=harness[+id.slice(5)-1].device;
   if(op.key===gpu+'/plug'&&!flags[op.key])cursor[gpu]=0;
   if(flags[gpu+'/plug']&&!ends.slice(0,2).some(e=>flags[e.flag]||flags[e.catchKey]))
    cursor[id]=op.remove?2:10;
  }
 }else{
  // LAN and optical sockets may be serviced in either order. Start the
  // owner's next normal service step at the first untouched connector.
  let i=0;
  while(i<p.split){
   const a=p.ops[i],e=cableBySurface.get(a.key);
   if(!e||!flags[e.flag]&&!(e.release===a&&flags[e.catchKey]))break;
   i++;
  }
  cursor[id]=id==='riser-1'&&flags[id+'/vga']&&!flags[id+'/com']?18:i;
 }
}
// Batch resolution may start with a non-standard subset already unplugged.
// Complete all physical joints before moving the loom. On return, connect only
// loose heads in the procedure's installation order and refit the retainer.
function cableBatchOp(s,op,install){
 const id=op?.part;
 if(!id?.startsWith('wire-')||s.removed.has(id))return op;
 const ends=cableByPart.get(id),p=procedures.get(id),f=s.flags;
 if(!install){
  const missing=ends.filter(e=>!f[e.flag]).sort((a,b)=>a.pull.index-b.pull.index)[0];
  if(!missing)return p.ops[p.split-1];
  return missing.release&&!f[missing.catchKey]?missing.release:missing.pull;
 }
 const next=cableReturnIndex(ends,f),pressed=ends.find(e=>e.release&&!e.lock&&f[e.catchKey]);
 if(pressed)return {...pressed.release,remove:false,flags:{[pressed.catchKey]:0},nextIndex:next};
 if(!next)return p.ops.at(-1);
 const reconnect=p.ops[next],remaining=cableReturnIndex(ends,{...f,...reconnect.flags});
 return remaining?{...reconnect,nextIndex:remaining}:reconnect;
}
function cableOperation(s){
 const id=s.selected,ends=cableByPart.get(id);
 if(!ends||s.step!==null||s.solo||s.patch)return;
 const p=procedures.get(id),f=s.flags,i=s.cursor[id]||0;
 if(s.removed.has(id))return;
 const e=cableByCode.get(s.cableEnd);
 if(e&&e.id===id){
  let a;
  if(e.lock&&s.cableEnd===e.catchKey)a=f[e.catchKey]?e.lock:e.release;
  else if(f[e.flag])a=e.insert;
  else if(e.release&&!f[e.catchKey])a=e.release;
  else if(e.lock&&i===e.lock.index)a=e.lock;
  else a=e.pull;
  return {...a,cableDirect:true};
 }
 if(id==='riser-1'&&i===18&&!f[id+'/com'])return {...p.ops[i],nextIndex:20};
 if(!id.startsWith('wire-'))return;
 // After one end was serviced out of order, skip returns for already seated
 // heads. Preserve the normal procedural checks and every training step.
 if(p.ops[i]?.move===1&&!ends.every(port=>f[port.flag])){
  return {...cableBatchOp(s,p.ops[i],false),cableDirect:true};
 }
 if(i>p.split&&p.ops[i]?.flags){
  const op=p.ops[i],port=ends.find(e=>e.insert===op||e.lock===op);
  if(port&&Object.keys(op.flags).every(k=>!f[k])){
   const next=cableReturnIndex(ends,f);
   return {...p.ops[next],cableDirect:true};
  }
 }
}
function cableBlock(s,id){
 if((id==='daughter-1'||aiomLeads.includes(id))&&s.removed.has(id)&&
    (s.flags['riser-1/com']||s.flags['riser-1/vga']))
  return '请先接回后置 I/O 转接板的 COM 和 VGA 短线，避免上方组件挡住插头。';
 const a=currentOp(s);
 if(!a?.cableDirect)return;
 const f=s.flags,i=s.cursor[id]||0,e=cableByCode.get(s.cableEnd);
 if(!e)return;
 if(e.lock&&s.cableEnd===e.catchKey&&f[e.flag])return '先把盲插座推回导槽，托稳座体后再固定压片。';
 if(id.startsWith('wire-'))return;
 if(e.link&&s.rack)return '请在机柜线缆中选择服务器端或对端。';
 if(id==='riser-1'&&!e.link){
  if(!f['riser-1/plug1']||!f['riser-1/plug2'])return '请先拔下 LAN 1、LAN 2 两根网线。';
  if(i>6&&i<18)return '请先装回并压紧后置 I/O 转接板。';
 }else if(id==='riser-1'&&(f[id+'/com']||f[id+'/vga']))return '请先接回 COM 和 VGA 两根短线。';
 else if(!plugOnly(s,e.link))return '请先在部件面板装回并固定接口。';
 if(e.link?.type==='lc'&&(f[id+'/optic'+e.link.n]||f[id+'/bail'+e.link.n]))return '请先装回相应的 SFP28 光模块并合上拉环。';
}
function cablePick(code){
 if(re.busy||re.railLab||re.solo||re.exploded||re.step!==null)return false;
 const e=cableByCode.get(code),id=e?.id??re.selected;
 if(!id||!cableByPart.has(id)||code&&!e)return false;
 if(re.rack&&e?.link){Ah.patch(e.link.id+'/near');return true}
 we.notify('');
 rn({selected:id,cableEnd:code||null,fastKey:null,patch:null,table:false,solo:false},true);
 if(re.blocked)we.notify(re.blocked);
 return true;
}
function cableHit(s,key,hit){
 if(s.step!==null||s.railLab||s.busy||s.solo||s.exploded||s.patch||!key)return false;
 const e=cableBySurface.get(key);
 if(!e||s.removed.has(e.id))return false;
 // Leave a matching live hotspot to the normal hit test. In particular, a
 // GPU's plug can be advanced from the GPU or from its numbered Y lead.
 const a=currentOp(s);
 if(a?.key===key||a&&cableBySurface.get(a.key)===e)return false;
 if(key.startsWith('wire-')&&hit?.startsWith('wire-')&&hit!==e.id)return false;
 return cablePick(e.lock&&key===e.catchKey?key:e.flag);
}
function cablePanel(s,id){
 if(s.solo||s.railLab||s.exploded||s.step!==null||s.patch)return '';
 const ends=cableByPart.get(id)||[],wire=id.startsWith('wire-'),f=s.flags;
 const items=[],removed=s.removed.has(id),active=currentOp(s);
 const choice=(key,title,state,pressed,off=false)=>{
  const dom='end-'+key.replaceAll('/','-');
  items.push(`<button type="button" id="${dom}" data-cable-end="${key}" aria-pressed="${pressed}" ${off?'disabled':''}><small>${state}</small><b style="overflow-wrap:anywhere;white-space:normal">${title}</b></button>`);
 };
 if(!removed)for(const e of ends){
  if(s.rack&&e.link)continue;
  const on=cableBySurface.get(active?.key)===e;
  const screw=e.lock&&active?.key===e.catchKey&&s.cableEnd===e.catchKey;
  const state=f[e.flag]?'已拔 · 接回':e.lock&&f[e.catchKey]&&s.cursor[id]===e.lock.index?'已接 · 固定压片':e.release&&f[e.catchKey]?'已解锁 · 拔下':isMcioLead(id)?'已接 · 拉带解锁':'已接 · 拔下';
  choice(e.flag,e.name,state,on&&!screw);
  if(e.lock)choice(e.catchKey,'线座压片螺钉',f[e.flag]?'先装回盲插座':f[e.catchKey]?'已松 · 拧紧':'已紧 · 松开',!!screw,!!f[e.flag]);
 }
 if(wire){
  if(captiveFanIds.includes(id))items.push(`<button type="button" disabled><small>固定引线</small><b>${harness[+id.slice(5)-1].to}</b></button>`);
  else if(removed||ends.every(e=>f[e.flag])&&s.cursor[id]===procedures.get(id).split-1){
   choice('',removed?'取回整根线':'取出整根线',removed?'已在桌面':'所有端点已拔',!!active?.move);
  }else if(s.cableEnd)choice('','按顺序操作','返回整线步骤',false);
 }else if(s.cableEnd&&ends.length&&!removed)choice('','部件拆装','返回部件步骤',false);
 if(s.rack)for(const d of rackLinks.filter(x=>x.owner===id)){
  for(const [side,name,key] of [['near',d.port,d.nearKey],['far',d.far,d.farKey]]){
   items.push(`<button type="button" data-plug="${d.id}/${side}"><small>${d.name} · ${f[key]?'已拔':'已接'}</small><b>${name}</b></button>`);
  }
 }
 if(!items.length)return '';
 return `<section class="selection cable-controls"><h3>${wire?'选择线缆端点':'选择接头'} · 通过下方按钮操作</h3><div class="patch-ends" style="margin-top:7px">${items.join('')}</div></section>`;
}
function cableBind(element){
 for(const b of element.querySelectorAll('[data-cable-end]'))b.onclick=()=>cablePick(b.dataset.cableEnd);
}


// RackLab / ui/dag.js
// Use the scheduler's actual waves, including the separate lift and
// underside access steps. Hidden intermediate nodes still carry order.
function dagButton(){
 return '<button type="button" data-dag aria-haspopup="dialog" aria-label="查看拆装依赖图" title="查看拆装依赖图（DAG）"><svg class="icon" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="7" y="1.5" width="6" height="5" rx="1.2"/><path d="M10 7v3M4 13v-3h12v3"/><rect x="1" y="13" width="6" height="5" rx="1.2"/><rect x="13" y="13" width="6" height="5" rx="1.2"/></svg>依赖图</button>';
}
function stageName(n,install){
 return install&&n==='daughter'?'水平托板':install&&n==='support'?'落板并锁紧':batchNames[n];
}
function flowData(motion,install,includeBlanks=false){
 const groups=deskGroups(),order=serviceGraph(groups,deskLinks(groups));
 const levels=motion?.levels||batchSchedule([...groups[0].ids.filter(id=>includeBlanks||servicePart(id)),'support-1'].map(id=>({id})));
 const present=new Set(levels.flat().map(stageOwner)),parents=new Map(),edges=[];
 const stages=name=>levels.flat().filter(k=>stageOwner(k)===name);
 const link=(from,to)=>edges.push(install?[to,from]:[from,to]);
 for(const {name,needs} of order){
  const ancestors=new Set();
  for(const pre of needs){
   if(present.has(pre))ancestors.add(pre);
   for(const k of parents.get(pre))ancestors.add(k);
  }
  parents.set(name,ancestors);
  if(!present.has(name))continue;
  const row=stages(name);
  for(let i=1;i<row.length;i++)link(row[i-1],row[i]);
  // Omit transitive shortcuts, keeping the same reachability.
  for(const from of ancestors)if(![...ancestors].some(v=>parents.get(v).has(from)))
   link(from==='drive'?stages(from)[0]:stages(from).at(-1),row[0]);
 }
 return {rows:install?levels.slice().reverse():levels,edges};
}
function openFlow(s){
 const motion=s.batchMotion;
 let install=motion?.install??(s.selected?onMat(s,s.selected):s.removed.size>0);
 let focus=motion?null:s.selected?deskNode(s.selected):s.batchKind!=='all'&&s.batchKind!=='wire'?s.batchKind:null;
 const dialog=document.createElement('dialog');
 dialog.id='flow-dialog';dialog.setAttribute('aria-labelledby','flow-title');
 dialog.innerHTML='<div class="flow-top"><h2 id="flow-title">拆装依赖图 <small>DAG</small></h2>'+
  (motion?'<strong id="flow-phase" role="status"></strong>':'<div class="flow-toggle" role="group" aria-label="查看顺序"><button>拆下</button><button>装回</button></div>')+
  '<button class="square" aria-label="关闭依赖图" autofocus>'+Te('close')+'</button></div>'+
  '<div class="flow-help">箭头指向后续操作，同类部件同步操作。点选节点查看关联。<span class="flow-pan" hidden>可左右滚动查看其他分支</span>'+
  (motion?'<span><i></i>已完成<i></i>进行中</span>':'')+'</div>'+
  '<div class="flow-scroll" tabindex="0" aria-label="依赖图，可滚动查看"><div class="flow-plot"></div></div>'+
  '<div class="flow-info" aria-live="polite"></div>';
 document.body.append(dialog);
 const plot=dialog.querySelector('.flow-plot'),info=dialog.querySelector('.flow-info'),scroll=plot.parentNode;
 const toggles=dialog.querySelectorAll('.flow-toggle button');
 const close=dialog.querySelector('.square');
 close.onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 dialog.onclose=()=>{dialog.remove();if(!document.activeElement||document.activeElement===document.body)document.querySelector('[data-dag]')?.focus({preventScroll:true})};
 const lane={gpuFeed:5,gpuBlank:5,nicBlank:5,disk:8,optics:9,ioPlate:5,trim:0,intake:8,cage:8,bpframe:7,backplane:7,psu:0,fan:1,loom:1,fanframe:1,dimm:2,sink:3,cpu:3,brace:4,nic:4,standby:4,
  cover:4.5,support:4.5,under:4.5,underB:4.5,daughter:4.5,main:4.5,battery:6,power:4,bridge:5,gpu:5,signal:5,riser:5,
  aiom:6,bp:7,sata:7,panel:8,drive:8,blank:8,cooling:9,ocp:9};
 const label=n=>stageName(n,install);
 function draw(){
  toggles.forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===install)));
  const {rows,edges}=flowData(motion,install,s.selected?.startsWith('blank-')||s.batchKind==='blank');
  // Keep chains in the same lane when a partially assembled machine
  // omits rows. Only independent leaves can share a preferred column.
  const used=new Set(rows.flat().map(n=>lane[n]));
  if(used.has(4.5)&&used.has(4)&&used.has(5))used.delete(4.5);
  const columns=[...used].sort((a,b)=>a-b);
  const lanes=new Map();
  let count=columns.length;
  for(const row of rows){
   const occupied=[];
   for(const n of [...row].sort((a,b)=>+['drive','blank','cooling'].includes(a)-+['drive','blank','cooling'].includes(b))){
    const original=columns.indexOf(lane[n]);
    let i=original===-1?columns.indexOf(4)+.5:original;
    while(occupied.some(k=>Math.abs(k-i)<1))i=Math.floor(i)+1;
    occupied.push(i);lanes.set(n,i);count=Math.max(count,Math.ceil(i+1));
   }
  }
  const height=rows.length*64,pos=new Map();
  let nodes='';
  rows.forEach((row,i)=>{
   const y=i*64+32;
   nodes+='<span class="flow-num" style="top:'+y+'px">'+Sh(i+1)+'</span>';
   [...row].sort((a,b)=>lane[a]-lane[b]).forEach((n,j)=>{
    const x=84+100*lanes.get(n);
    pos.set(n,{x,y});
    const txt=label(n);
    nodes+='<button data-node="'+n+'" data-row="'+i+'" style="left:'+x+'px;top:'+y+'px" title="'+label(n)+'">'+txt+'</button>';
   });
  });
  // Each scheduled operation occupies its own row. Keep incoming and
  // outgoing bends on opposite sides of the gap between adjacent rows.
  const trunks=[],turns=[],routes=[];
  const gaps=Array.from({length:count+1},(_,j)=>34+100*j);
  for(const [from,to] of edges){
   const a=pos.get(from),b=pos.get(to),y=a.y+16,z=b.y-19;
   const source=install?to:from,target=install?from:to;
   // Give adjacent fork/join pairs individual sockets. A shared line
   // between them would suggest an extra dependency in the reverse view.
   let dx=0,ex=0;
   if(source==='brace'&&target==='gpu'){dx=18;ex=-18}
   if(source==='aiom'&&target==='bp'){dx=18;ex=-18}
   if(source==='sata'&&target==='panel'){dx=18;ex=-12}
   const x=a.x+(install?ex:dx),end=b.x+(install?dx:ex);
   const route={from,to,d:'M'+x+' '+y};
   routes.push(route);
   if(b.y-a.y<=64){
    const mid=a.y+32;
    if(x!==end){
     turns.push({y:mid,x,end});
     route.d+='V'+mid+'H'+end;
    }
   }else{
    const top=a.y+26,bottom=b.y-26;
    const obstacles=[...pos.values()].filter(p=>p.y>a.y&&p.y<b.y);
    // Only a genuine fork or join may share a vertical run. Reserve the
    // full interval, including bends near the neighbouring rows.
    const clear=k=>obstacles.every(p=>Math.abs(p.x-k)>=49)&&trunks.every(t=>
     Math.abs(k-t.x)>=8||top>t.bottom||bottom<t.top||from===t.from||to===t.to);
    const center=install?end:x;
    const candidates=[center,install?x:end,...gaps.slice().sort((p,q)=>Math.abs(p-center)-Math.abs(q-center))];
    let trunk=candidates.find(clear);
    if(trunk===undefined){
     trunk=gaps.at(-1)+10;gaps.push(trunk);
    }
    trunks.push({x:trunk,top,bottom,from,to});
    turns.push({y:top,x,end:trunk},{y:bottom,x:trunk,end});
    route.run={x:trunk,top,bottom,offset:top-y+Math.abs(trunk-x)};
    route.d+='V'+top+'H'+trunk+'V'+bottom+'H'+end;
   }
   route.d+='V'+z;
  }
  const width=gaps.at(-1)+4;
  dialog.style.width=Math.max(670,width+48)+'px';
  plot.style.width=width+'px';plot.style.height=height+'px';
  // Break the vertical stroke only at true crossings. A T junction
  // remains continuous, and edge highlighting cannot erase the gaps.
  const paths=routes.map(({from,to,d,run})=>{
   let dash='';
   if(run){
    const {x,top,bottom,offset}=run;
    const cuts=new Set(turns.filter(t=>top<t.y&&t.y<bottom&&
     Math.min(t.x,t.end)<x&&x<Math.max(t.x,t.end)).map(t=>t.y));
    if(cuts.size){
     let prev=top-offset;
     for(const y of [...cuts].sort((a,b)=>a-b)){
      dash+=(y-prev-3)+' 6 ';prev=y+3;
     }
     dash=' stroke-dasharray="'+dash+(width+height)+' 0"';
    }
   }
   return '<path data-from="'+from+'" data-to="'+to+'" d="'+d+'"'+dash+'/>';
  }).join('');
  plot.innerHTML='<svg width="'+width+'" height="'+height+'" aria-hidden="true"><defs>'+
   ['#8a9db9','#205aea'].map((color,i)=>'<marker id="flow-tip'+i+'" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 8 4 0 8Z" fill="'+color+'"/></marker>').join('')+
   '</defs>'+paths+'</svg>'+nodes;
  const buttons=plot.querySelectorAll('button'),pathsEl=plot.querySelectorAll('path[data-from]');
  function mark(n){
   focus=n;
   const prev=edges.filter(e=>e[1]===n).map(e=>e[0]),next=edges.filter(e=>e[0]===n).map(e=>e[1]);
   for(const b of buttons){
    const k=b.dataset.node;
    b.setAttribute('aria-pressed',String(n===k));b.classList.toggle('linked',prev.includes(k)||next.includes(k));
   }
   const lit=[];
   for(const p of pathsEl){
    const hot=p.dataset.from===n||p.dataset.to===n;
    p.classList.toggle('lit',hot);if(hot)lit.push(p);
   }
   for(const p of lit)p.parentNode.append(p);
   info.innerHTML=n?'<strong>'+label(n)+'</strong><span>前置　'+(prev.map(label).join('、')||'无')+'</span><span>后续　'+(next.map(label).join('、')||'无')+'</span>':
    '<span>'+(motion?'本次操作':'完整流程')+'共 '+rows.length+' 批，包含 '+pos.size+' 个节点。'+(!motion?'仅显示直接依赖，已完成的操作会在实际播放时跳过。':'')+'</span>';
  }
  for(const b of buttons)b.onclick=()=>mark(focus===b.dataset.node?null:b.dataset.node);
  mark(focus);
  dialog.updateFlow=(phase,finished=false)=>{
   if(!motion)return;
   if(!focus&&!finished){
    const y=phase*64;
    if(y<scroll.scrollTop||y+64>scroll.scrollTop+scroll.clientHeight)scroll.scrollTop=y+32-scroll.clientHeight/2;
   }
   const name=install?'装回':'拆下';
   dialog.querySelector('#flow-phase').textContent=finished?name+'已完成':name+' · 第 '+(phase+1)+' / '+rows.length+' 批';
   for(const b of buttons){
    b.classList.toggle('passed',finished||+b.dataset.row<phase);
    b.classList.toggle('playing',!finished&&+b.dataset.row===phase);
   }
  };
  dialog.updateFlow(motion?.phase??0);
  dialog.querySelector('.flow-pan').hidden=width<=scroll.clientWidth;
  const center=pos.get(focus);
  scroll.scrollLeft=Math.max(0,(center?.x??width/2)-scroll.clientWidth/2);
  scroll.scrollTop=Math.max(0,(center?.y??(motion?.phase??0)*64+32)-scroll.clientHeight/2);
 }
 toggles.forEach((b,i)=>b.onclick=()=>{install=!!i;draw()});
 dialog.showModal();draw();
}

// RackLab / ui/labels.js
// Every confirmed surface keeps its own pin. Share one text leader for
// nearby peers with the same function, splitting cables and disk types.
function pinFamily(id){
 const [kind,k]=id.split('-');
 if(kind==='drive')return (+k<=4?'u2':'sata')+(driveLoaded(+k-1)?'Disk':'Tray');
 if(kind==='wire')return 'lead-'+(+k===37||+k===38?'cooling':deskNode(id));
 return kind;
}
const pinTitles={u2Disk:'U.2 SSD',u2Tray:'U.2 空托架',sataDisk:'SATA SSD',sataTray:'SATA 空托架',
 nic:'CX-7 网卡',ocp:'OCP 光纤网卡',riser:'后置转接板',blank:'PCIe 挡板',brace:'GPU 横梁',
 'lead-under':'子板底面线','lead-cooling':'散热器引线'};
const smallTitles={backplane:'背板',bpframe:'背板架',intake:'网罩',cage:'盘笼',battery:'纽扣电池',main:'主板',daughter:'子板',cover:'上盖',fanframe:'风扇架',gpu:'H100',bridge:'NVLink',
 dimm:'DDR5',sink:'散热器',nic:'CX-7',ocp:'OCP',riser:'转接板',blank:'挡板',brace:'横梁',
 fan:'风扇',psu:'电源',u2Tray:'U.2 空架',sataTray:'SATA 空架','lead-under':'底面线','lead-signal':'PCIe 线','lead-cooling':'散热器线'};
function pinTitle(family,id,compact){
 return compact&&smallTitles[family]||pinTitles[family]||
  (family.startsWith('lead-')?batchNames[family.slice(5)]:es(id).name);
}
function pinIndex(id){
 const [k,v]=id.split('-');
 if(k==='intake')return intakeNames[v-1][0];
 if(k==='drive')return Sh(+v-1);
 if(k==='wire')return Sh(v);
 if(k==='dimm')return dimmName(+v).replace('-DIMM','·');
 if(k==='blank')return 'S'+blankHomes[v-1][2];
 if(k==='bridge')return String(Math.floor((+v-1)/3)+1)+bridgeKey[(+v-1)%3];
 return es(id).count>1?v:'';
}
function nv(stage,select){
 const layer=document.getElementById('labels'),tip=document.getElementById('hover-name');
 const calls=new Map(),pins=new Map(),svgNS='http://www.w3.org/2000/svg';
 const dots=document.createElement('div');
 dots.className='pin-layer';dots.setAttribute('aria-hidden','true');layer.append(dots);
 let anchors=[],state,hot=null,highlight=null;
 const hits=[],safe=[];
 let boundsKey,mountBottom;
 // These are fixed overlay controls, measured only when layout changes.
 function exclusions(w,h){
  const key=[w,h,state.rack,state.railStage,state.extended,!!state.selected,!!state.railLab,stage.className].join('/');
  if(boundsKey===key)return;
  boundsKey=key;safe.length=0;mountBottom=0;
  for(const item of ['.model-title','.mount-controls','.toolbar','#context-view']){
   const el=document.querySelector(item);
   if(!el.offsetWidth||item==='.model-title'&&state.selected)continue;
   let x=el.offsetLeft,y=el.offsetTop;
   if(item==='.toolbar'){x=(w-el.offsetWidth)/2;y+=el.closest('.dock').offsetTop}
   const box=[x-5,y-5,x+el.offsetWidth+5,y+el.offsetHeight+5];
   if(item==='.mount-controls')mountBottom=box[3];
   safe.push(box);
  }
 }
 const under=(boxes,x,y,dx,dy)=>boxes.some(b=>x+dx>=b[0]&&x-dx<=b[2]&&y+dy>=b[1]&&y-dy<=b[3]);
 function light(family){
  if(highlight===family)return;
  highlight=family;
  for(const [key,v] of calls)v.root.classList.toggle('hot',family===key);
  for(const v of pins.values())v.classList.toggle('lit',!!family&&v.dataset.family===family);
 }
 function marker(family){
  let c=calls.get(family);
  if(c)return c;
  const root=document.createElement('div'),button=document.createElement('button');
  root.className='marker';
  const svg=document.createElementNS(svgNS,'svg'),path=document.createElementNS(svgNS,'path');
  svg.setAttribute('aria-hidden','true');svg.append(path);root.append(svg,button);
  button.onpointerenter=()=>light(family);
  button.onpointerleave=()=>light(null);
  button.onfocus=()=>light(family);
  button.onblur=()=>light(null);
  button.onclick=()=>{
   const id=deskOwner(state,button.dataset.pin);
   select(id,!onMat(state,id));
  };
  layer.insertBefore(root,dots);c={root,button,path};calls.set(family,c);
  return c;
 }
 function draw(){
  const w=stage.clientWidth,h=stage.clientHeight,small=w<935||h<490;
  exclusions(w,h);hits.length=0;
  const boxes=safe.slice();
  const portrait=w<585&&h>w*.76,phone=w<550||h<445;
  // Both portrait rows and side columns position labels by their centres.
  const halfHeight=small?13:15,baseTop=phone?78:h<510?83:112;
  const top=Math.max(baseTop,mountBottom+halfHeight);
  const bottom=h-(phone?76:h<510?94:126);
  // The safety preamble reuses the lid as a camera anchor only.
  const selected=currentOp(state)?.reminder?null:state.selected;
  const playing=!!state.batchMotion;
  const familyOf=id=>state.batchMotion?.stage==='drive'&&id.startsWith('drive-')?'drive':pinFamily(id);
  const visible=state.labels&&!state.solo&&(playing||browsingMat(state)||!(currentOp(state)?.key&&!state.blocked&&!state.exploded));
  const points=visible?anchors.filter(p=>p.x>=3&&p.x<=w-3&&p.y>=3&&p.y<=h-3&&!under(safe,p.x,p.y,2,2)):[];
  const families=new Map(),live=new Set(),leaders=new Set();
  dots.classList.toggle('dense',small||points.length>80);
  for(const p of points){
   const family=familyOf(p.id);
   if(!families.has(family))families.set(family,[]);
   families.get(family).push(p);
   live.add(p.id);
  }
  for(const [id,v] of pins)if(!live.has(id)){v.remove();pins.delete(id)}
  const entries=[];
  for(const [family,list] of families){
   const mean=list.reduce((v,p)=>v+p.x,0)/list.length;
   let best,score=-Infinity,area=0;
   for(const p of list){
    area+=p.area;
    const weight=p.id===selected?1e7:Math.log2(1+p.area)*8-Math.abs(mean-p.x)*.05+
      Math.abs(w*.5-p.x)*.09-Math.max(0,top-p.y,p.y-bottom)*.4;
    if(weight>score){best=p;score=weight}
   }
   entries.push({...best,family,size:list.length,rank:best.id===selected?1e9:area});
  }
  const gap=small?30:35;
  const columns=Math.max(2,Math.floor((w-10)/88));
  // Use the spare gap above the model before dropping a portrait row.
  const rowTop=Math.max(baseTop,top-gap);
  const rows=portrait?Math.max(1,Math.floor((bottom-rowTop-w*.56)/2/gap)):Math.max(0,Math.floor((bottom-top)/gap)+1);
  const capacity=rows*(portrait?columns:1);
  // Reserve a text callout for each visible hardware category before
  // filling remaining space with cable functions and individual bay types.
  const kinds=new Set(),unique=[],extra=[];
  for(const q of entries.sort((a,b)=>b.rank-a.rank)){
   const kind=q.id.split('-')[0];
   (kinds.has(kind)?extra:unique).push(q);kinds.add(kind);
  }
  const chosen=unique.concat(extra).slice(0,capacity*2);
  chosen.sort((a,b)=>portrait?a.y-b.y:a.x-b.x);
  const split=portrait?Math.ceil(chosen.length/2):Math.max(chosen.length-capacity,Math.min(capacity,chosen.filter(q=>q.x<w/2).length));
  const keys=new Set(chosen.map(q=>q.family));
  for(const [key,c] of calls)if(!keys.has(key)){c.root.remove();calls.delete(key)}
  function place(q,x,y,side){
   const {family,id,size}=q,c=marker(family),name=pinTitle(family,id,small);
   const title=Dn(id),role=state.batchMotion?.role;
   const text=role==='sample'?'示范 · '+name+' '+pinIndex(id):
    role==='rest'?name+' ×'+state.batchMotion.activeIds.length:name+(size>1&&!playing?' ×'+size:'');
   c.button.disabled=playing;
   const width=small?92:128;
   boxes.push([x-(side<0?width:side?0:width/2),y-halfHeight,x+(side>0?width:side?0:width/2),y+halfHeight]);
   if(c.button.textContent!==text)c.button.textContent=text;
   c.button.dataset.pin=id;c.button.title=title+(size>1?'，同类可见 '+size+' 件':'');
   c.button.setAttribute('aria-label','选择'+title);
   c.button.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate('+(side<0?'-100%':side===0?'-50%':'0')+',-50%)';
   c.root.classList.toggle('selected',id===selected);
   c.root.classList.toggle('compact',small);
   c.root.classList.toggle('hot',family===highlight);
   const reach=side===0||side*(q.x-x)>-12;
   const start=reach?'M'+(x+side*22)+' '+y+'v'+(q.y>y?16:-16):'M'+x+' '+y+'h'+Math.round(fi.clamp((q.x-x)*.3,-22,22));
   c.path.setAttribute('d',start+'L'+Math.round(q.x)+' '+Math.round(q.y));
   leaders.add(id);
  }
  for(const left of [true,false]){
   const col=left?chosen.slice(0,split):chosen.slice(split);
   if(!col.length)continue;
   if(portrait){
    const count=Math.ceil(col.length/columns);
    col.sort((a,b)=>a.x-b.x);
    const tracks=Array.from({length:Math.ceil(col.length/count)},(_,j)=>
      col.slice(j*count,(j+1)*count).sort((a,b)=>a.y-b.y));
    for(let row=0;row<count;row++){
     const list=tracks.map(a=>a[row]).filter(Boolean);
     const y=left?top+row*gap:bottom-(count-row-1)*gap;
     list.forEach((q,j)=>place(q,Math.round((j+.5)*w/list.length),y,0));
    }
    continue;
   }
   col.sort((a,b)=>a.y-b.y);
   const pitch=fi.clamp((bottom-top)/Math.max(1,col.length-1),gap,Math.min(h*.16,gap+15));
   let last=top-pitch;
   const inset=Math.min(w*.33,small?94:134);
   const aims=col.map((q,i)=>{
    const spread=(i-(col.length-1)/2)*Math.min(15,pitch/3);
    const y=fi.clamp(q.y+spread,last+pitch,bottom-(col.length-i-1)*pitch);
    last=y;
    return Math.round(y);
   });
   // A zoomed tray can extend into either label column. Find an ordered
   // arrangement that avoids covering the pin centres, without DOM reads.
   const near=points.filter(p=>(left?p.x:w-p.x)<inset+12);
   if(!playing&&near.length){
    const step=3,space=small?27:30,free=bottom-top-(col.length-1)*space;
    const slots=1+Math.max(0,Math.floor(free/step)),choices=[];
    let costs=new Float32Array(slots);
    for(let i=0;i<col.length;i++){
     const choice=new Int16Array(slots),next=new Float32Array(slots);
     let best=0;
     for(let j=0;j<slots;j++){
      const y=top+i*space+j*step;
      if(costs[j]<costs[best])best=j;
      choice[j]=best;
      let cost=costs[best]+Math.abs(aims[i]-y);
      for(const p of near){
       const dist=Math.abs(p.y-y);
       if(dist<(small?17:19))cost+=p.id===col[i].id?800:60;
       else if(dist<(small?22:24))cost+=9;
      }
      next[j]=cost;
     }
     choices.push(choice);costs=next;
    }
    let j=costs.indexOf(Math.min(...costs));
    for(let i=col.length-1;i>=0;i--){
     aims[i]=top+i*space+j*step;j=choices[i][j];
    }
   }
   col.forEach((q,i)=>place(q,left?inset:w-inset,aims[i],left?-1:1));
  }
  // Numeric pins are used only where the actual projected spacing permits.
  // They pass pointer gestures through to the ray-tested 3D surface.
  for(const p of points){
   const {id,x,y}=p,family=familyOf(id);
   let v=pins.get(id);
   if(!v){
    v=document.createElement('span');v.dataset.id=id;v.dataset.family=family;
    dots.append(v);pins.set(id,v);
   }
   let badge=playing?'':pinIndex(id);
   const half=badge.length*3.3+4.5;
   if(badge&&(w<700&&points.length>32||p.area<90||x<half||x>w-half||y<9||y>h-9||under(boxes,x,y,half+3,10)||points.some(a=>a!==p&&Math.abs(a.y-y)<18&&Math.abs(a.x-x)<half*2+1)))badge='';
   if(v.textContent!==badge)v.textContent=badge;
   if(!playing)hits.push({x,y,id,rx:badge?half:4,ry:badge?8:4});
   v.className='part-pin'+(badge?' indexed':leaders.has(id)?' pin-head':'')+
      (id===hot||id===selected?' active':'')+(family===highlight?' lit':'');
   v.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%)';
  }
 }
 return {
  render(s){
   if(s.batchMotion!==state?.batchMotion)anchors=[];
   state=s;tip.hidden=true;hot=highlight=null;draw()
  },
  pin(x,y){
   let d=Infinity,id=null;
   for(const q of hits){
    const dx=Math.abs(x-q.x),dy=Math.abs(y-q.y);
    if(dx<=q.rx&&dy<=q.ry&&dx*dx+dy*dy<d){d=dx*dx+dy*dy;id=q.id}
   }
   return id;
  },
  project(list){anchors=list;if(state)draw()},
  hover(hit){
   const id=hit?.id??null;
   if(hot!==id){
    pins.get(hot)?.classList.remove('active');hot=id;
    pins.get(id)?.classList.add('active');light(id?pinFamily(id):null);
   }
   tip.hidden=!hit;
   if(!hit)return;
   tip.textContent=Dn(id);
   const x=fi.clamp(hit.x+14,8,stage.clientWidth-tip.offsetWidth-8);
   tip.style.transform='translate('+x+'px,'+(hit.y>48?hit.y-42:hit.y+14)+'px)';
  }
 };
}

// RackLab / ui/ui.js
function yh(kind,id=''){
 let key=kind;
 if(kind==='wire'&&id){
  const h=harness[+id.split('-')[1]-1];
  key=({storage:'storage',standby:'standby',control:'panel',power:'power',fan:'cooling'})[h.type]??'wire';
  if(h.type==='fan'&&!h.device)key='fanLoom';
  if(h.type==='power'&&!h.device)key='bpFeed';
  if(h.type==='aiom'||h.to.includes('S6 ·'))key='longMcio';
 }
 if(kind==='drive'&&id){
  const slot=+id.split('-')[1]-1;
  key=slot<4?'drive':'sata';
  if(!driveLoaded(slot))key+='Empty';
 }
 return '<img class="hardware" alt="" draggable="false" width="320" height="224" src="'+modelThumbs[key]+'">';
}
const $_ = {
  compass:
    '<circle cx="12" cy="12" r="9.3"/><path d="m16.8 7.2-3 6.6-6.6 3 3-6.6z"/>',
  course: '<path d="m2 9 10-5 10 5-10 5zm4 2.2V17q6 5 12 0v-5.8M22 9v7"/>',
  reset: '<path d="M3.5 10a8.5 8.5 0 1 1 2 8M3.5 4.5V10H9"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  contract: '<path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/>',
  help: '<circle cx="12" cy="12" r="9.3"/><path d="M9.5 9a2.6 2.6 0 1 1 4.3 2c-1.2 1-1.8 1-1.8 2.5m0 3v.1"/>',
  server:
    '<path d="M3 11.5 5.6 6A2 2 0 0 1 7.4 5h9.2a2 2 0 0 1 1.8 1L21 11.5M6.5 15h.1m3 0h.1m5 0h3"/><rect x="2.5" y="11" width="19" height="8" rx="2"/>',
  rack: '<rect x="5" y="2.5" width="14" height="19" rx="1.5"/><path d="M5 9h14M5 15h14M8.5 6h.1m-.1 6h.1m-.1 6h.1"/>',
  cube: '<path d="m12 2.2 8.6 4.9V17L12 21.8 3.4 17V7.1zM3.7 7.3 12 12l8.3-4.7M12 12v9.6"/>',
  front:
    '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6 12h12m-8-4-4 4 4 4"/>',
  rear: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6 12h12m-4-4 4 4-4 4"/>',
  top: '<path d="M4 4v16h16V4H4Zm8 3v10m-4-4 4 4 4-4"/>',
  layers:
    '<path d="m2.5 7.5 9.5-5 9.5 5-9.5 5zM2.5 12l9.5 5 9.5-5m-19 4.5 9.5 5 9.5-5"/>',
  label:
    '<path d="M5.5 12.5V5.6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5.8a2 2 0 0 1-2 2h-9L5 18.5"/><path d="M10 8.5h7"/><circle cx="4.5" cy="19.5" r="1.9"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  fit: '<path d="M3 9V5a2 2 0 0 1 2-2h4m6 0h4a2 2 0 0 1 2 2v4m0 6v4a2 2 0 0 1-2 2h-4m-6 0H5a2 2 0 0 1-2-2v-4"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
  focus:
    '<circle cx="12" cy="12" r="7.75"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v4m10 6h-4m-6 10v-4M2 12h4"/>',
  drag: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 2v9H5v-1q0-7 7-8" fill="currentColor"/>',
  pan: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 2v9h7v-1q0-7-7-8" fill="currentColor"/>',
  scroll:
    '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4" stroke-width="2.8"/>',
  keyboard:
    '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M9 15h6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m5 12 4.6 4.8L19 7.2"/>',
  right: '<path d="m9.5 6 6 6-6 6"/>',
  back: '<path d="m14.5 6-6 6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  remove:
    '<path d="M12 15V3M7 8l5-5 5 5M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  install:
    '<path d="M12 3v12m-5-5 5 5 5-5M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  tip: '<path d="M9.5 20.5h5M9 16.5c0-3-3.7-3.5-3.7-8a6.7 6.7 0 0 1 13.4 0c0 4.5-3.7 5-3.7 8Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 8v.1m0 3.8V16"/>',
};
function Te(n) {
  return `<svg aria-hidden="true" class="icon icon-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${$_[n]}</svg>`;
}
const Z_ = Nr.reduce((n, t) => n + t.count, 0),
  Sh = (n) => String(n).padStart(2, "0");
function Eh(n) {
  return Array.from({ length: n.count }, (t, e) => `${n.kind}-${e + 1}`);
}
function j_(n) {
  const display=n.batchMotion?.before||n,overview=n.table&&!n.nearWork&&!n.batchMotion;
  const t = Nr.map((e) => {
    const n=display;
    const i = Eh(e).filter(r=>onMat(n,r)),align=Eh(e).find(r=>n.removed.has(r)&&!onMat(n,r)||!n.removed.has(r)&&pendingMount(n,r)),
      s =
        i.length === 0
          ? (align?`<small class="removed">${partStatus(n,align)}</small>`:"")
          : `<small class="removed">${i.length > 1 ? i.length + " 件" : ""}已拆下</small>`;
    return `<button class="part-row" data-part="${i[0] ?? align ?? e.kind + "-1"}"
      aria-label="${e.name}，共 ${e.count} 件${i.length ? "，已拆下 " + i.length + " 件" : align?"，"+partStatus(n,align):""}"
      title="查看${e.name}（共 ${e.count} 件）">
      ${yh(e.kind,i[0])}
      <span class="part-caption">
        <strong>${e.name}${s}</strong>
        <span class="spec">${e.spec}</span>
      </span>
      <span class="quantity">× ${e.count}</span>${Te("right")}
    </button>`;
  }).join("");
  return `<div class="panel-head">
      <h2>部件清单</h2><div class="table-head"><button id="table-view" ${n.rack?'hidden':''} aria-pressed="${!!overview}">${overview?'机箱近景':'桌面总览'}</button><span class="summary" title="含两条随散热器移动的固定引线">${Nr.length} 类 · ${Z_} 件</span></div>
    </div>
    <div class="part-list">${n.rack&&!n.exploded?'<button class="rack-patch" data-plug="lan1/far">'+Te('layers')+'机柜线缆<span>9 路 · 两端插拔</span>'+Te('right')+'</button>':''}${n.rack?fastRailEntry(n):batchBar(n)}${t}</div>
    <div class="lesson-invite">
      <div>
        <h3>拆装训练</h3>
        <p>${lessons.size} 项维修任务，按需练习</p>
        <button class="primary" id="start">选择任务${Te("arrow")}</button>
      </div>
    </div>`;
}
function actionIcon(a,back){
 const label=a?.label||'';
 if(a?.check||/^(确认|检查|复核|核对|查看|识别)/.test(label))return 'check';
 if(/^(取下|拆|卸|拔|抽|松开|取出|移开|拉出|提起|旋出|抬起)/.test(label))return 'remove';
 if(/^(装|插|接|推|拧紧|锁紧|扣回|盖|压入|放回|放入|压紧|合上|复位|将.*(?:装回|放回|压入|推入))/.test(label))return 'install';
 return (a?.move?a.move<0:a?.remove!==undefined?!a.remove:back)?'install':'remove';
}
function bh(n) {
  if(n.batchMotion?.single)return `<div class="actions">
    <div class="batch-range"><strong>${n.batchMotion.install?'正在装回':'正在拆下'} · ${Dn(n.selected)}</strong></div>
    <progress id="batch-progress" aria-label="当前部件拆装进度" max="1" value="0"></progress>
    <div id="batch-names" role="status">准备操作</div>
  </div>`;
  if(n.solo)return `<div class="actions"><div><button class="secondary" id="focus">${Te("focus")}居中</button><button class="primary" id="isolate">${Te("back")}${n.benchChoice?"返回桌面":"返回装配位置"}</button></div></div>`;
  if(es(n.selected)?.fixed && es(n.selected).kind!=="wire" && n.step===null)return `<div class="actions"><div><button class="secondary" id="focus">${Te("focus")}定位</button><button id="separate" class="primary">${Te("layers")}${n.exploded?"合并视图":"分解视图"}</button></div></div>`;
  const t = n.selected,
    e = n.step === null ? null : An[n.step],
    i = n.removed.has(t),
    s = i ? "装回" : "拆下",
    r = n.blocked ? `<p class="warning">${Te("info")}${n.blocked}</p>` : "",
    o =
      e && e.part !== t
        ? `<button class="primary" data-part="${e.part}">${Te("focus")}${e.returnLabel??"选择"+Dn(e.part)}</button>`
        : `<button id="toggle" class="primary" ${n.blocked||n.busy||n.exploded ? "disabled" : ""}>
        ${Te(actionIcon(currentOp(n),i))}${currentOp(n)?.button ?? currentOp(n)?.label ?? s+(e ? Dn(t) : "部件")}
      </button>`;
  const mode=pieceAction(n),install=mode==='back';
  const single=mode?`<button id="single-part" class="primary" ${n.blocked||n.busy?"disabled":""}
    title="只${install?'装回':'拆下'}${Dn(t)}，按顺序完成本件操作">${Te(install?'install':'remove')}${install?'装回原位':'拆下此件'}</button>`:'';
  return `<div class="actions">${r}
    <div>
      <button id="focus" class="secondary" title="定位所选部件 (F)">${Te("focus")}定位</button>
      ${single||o}
    </div>
    ${single?`<div class="piece-step"><span>逐步操作</span>${o}</div>`:''}
  </div>`;
}
function pendingMount(n,id){
 const f=n.flags;
 if(id==='cover-1'){
  if(f['lid/slide'])return '待就位';
  if(f['lid/release']||f['lid/release2'])return '待锁定';
  if(f['lid/bolt-1']||f['lid/bolt1'])return '待固定';
 }
 if(id.startsWith('psu-')&&f[id+'/engage'])return '待就位';
 if(/^(fan|psu)-/.test(id)&&f[id+'/release'])return '待锁定';
 if(id.startsWith('psu-')&&f[id+'/handle'])return '拉环打开';
 if(id.startsWith('drive-')&&(n.flags[id+'/handle']||n.flags[id+'/slide']))return '待锁定';
 if(intakeIds.includes(id)&&(f[id+'/left']||f[id+'/right']))return '待锁定';
 if(id.startsWith('dimm-')&&(n.flags[id+'/rear']||n.flags[id+'/front']))return '待锁定';
 if(n.flags[id+'/prelift'])return '已托起';
 if(n.flags[id+'/clear']||n.flags[id+'/guide'])return '待就位';
 if(id===batteryId&&n.flags[id+'/clip'])return '电池已弹起';
 if(id===batteryId&&n.flags[id+'/tilt'])return '待压平';
 if(id===batteryId&&n.cursor[id]===5)return '待复核';
 if(n.flags[id+'/lock']&&id==='daughter-1')return '待锁定';
 if(n.cursor[id]&&Object.keys(n.flags).some(k=>n.flags[k]&&k.startsWith(id+'/bolt')))return '待固定';
 if(id.startsWith('wire-')){
  if(isMcioLead(id)&&(f[id+'/clipA']||f[id+'/clipB']))return '已解锁';
  const host=harness[+id.slice(5)-1].device;
  if(f[id+'/lift']||f[id+'/pull']||f[id+'/liftA']||f[id+'/liftB']||host&&f[host+'/plug'])return '已断开';
  if(f[id+'/lock/b'])return '待固定';
  if(f[id+'/clipA']||f[id+'/clipB']||host&&f[host+'/clip'])return '待锁定';
 }
 if(/^(sink|gpu)-/.test(id)&&f[id+'/plug'])return '待接线';
 if(f[id+'/clip']||f[id+'/tab']||f[id+'/tab1']||f[id+'/tab2'])return '待锁定';
 if(/^(riser|nic|ocp)-/.test(id)&&(f[id+'/plug']||f[id+'/plug1']||f[id+'/plug2']||f[id+'/com']||f[id+'/vga']))return '待接线';
 return '';
}
function partStatus(n,id){
 if(id===frontBoardId&&n.removed.has(frontFrameId)&&!n.removed.has(id))return '随架取出';
 if(n.removed.has(id))return onMat(n,id)?'已拆下':'待就位';
 const mount=pendingMount(n,id);if(mount)return mount;
 if(disconnectedDevice(n,id))return '已断开';
 return '已安装';
}
function K_(n, t) {
  if(n.batchMotion?.single)n={...n.batchMotion.before,batchMotion:n.batchMotion,busy:true};
  if(n.fastRails)return fastRailPanel(n);
  if(rackItem(n))return rackLinksPanel(n);
  const e = es(t),
    unplugged=disconnectedDevice(n,t),
    i = n.removed.has(t),
    s = Eh(e)
      .map((r, o) => {
        const a=partStatus(n,r);
        return `${e.kind==="dimm"&&o%12===0?'<b class="bank">CPU '+(o/12+1)+'</b>':""}<button data-part="${r}" title="${Dn(r)}" aria-pressed="${t === r}" aria-label="${Dn(r)}，${a}"
      class="${a==="已安装"?"":"vacant"}">${e.kind==="intake"?intakeNames[o][0]:e.kind==="dimm"?slotNames[o%12]:e.kind==="blank"?"S"+blankHomes[o][2]:e.kind==="bridge"?((1+Math.floor(o/3))+"·"+bridgeKey[o%3]):Sh(e.kind==="drive"?o:o+1)+(e.kind==="drive"&&!driveLoaded(o)?" 空":"")}</button>`;
      })
      .join("");
  return `<div class="panel-head">
      <button id="back">${Te("back")}部件清单</button>
      <span class="status ${partStatus(n,t)==="已安装"?"":"out"}">${partStatus(n,t)}</span>
    </div>
    <div class="panel-scroll">
      <div class="detail-heading">
        <button class="part-art" id="inspect-model" title="单独旋转查看部件" aria-pressed="${n.solo}">${yh(e.kind,t)}<span>${n.solo?"返回整机":"单件细看"}${Te("right")}</span></button>
        <div><h2>${Dn(t)}</h2><span class="spec">${e.spec}</span></div>
      </div>
      ${detailBatch(n,e.kind)}
      ${cablePanel(n,t)}
      ${fastPanel(n,t)}
      ${
        e.count > 1
          ? `<div class="selection">
        <h3>${e.kind==="intake"?"面向机头选择位置":e.kind==="wire"?"选择线号":e.kind==="dimm"?"按主板丝印选槽":e.kind==="bridge"?"选择卡对与桥位":"选择编号"}</h3><div class="numbers ${e.kind}">${s}</div>
      </div>`
          : ""
      }
      ${!n.batchMotion&&!n.solo&&!unplugged&&currentOp(n)?.label?`<section class="live-op"><h3>${currentOp(n).label}</h3><p>${currentOp(n).text}</p></section>`:""}
      <div class="description">${e.kind==="drive"?'<div class="pathlabel">'+(!driveLoaded(+t.split('-')[1]-1)?'空托架 · 带导风占位件':+t.split('-')[1]<=4?'Solidigm D7-PS1010 · 3.84 TB · 未接数据线':'Solidigm D3-S4620 · 3.84 TB · '+([21,22].includes(+t.split('-')[1])?'已接 SATA':'未接数据线'))+'</div>':''}${e.kind==="wire"?wireInfo(+t.split("-")[1]):e.description}</div>
      <div class="tips"><h3>${Te("tip")}拆装要点</h3><p>${e.tip}</p></div>
    </div>
    ${bh(n)}`;
}
function pickLesson(actions){
 if(re.busy)return;
 let dialog=document.getElementById('lesson-dialog');
 if(!dialog){
  dialog=document.createElement('dialog');
  dialog.id='lesson-dialog';dialog.setAttribute('aria-labelledby','task-title');
  document.body.append(dialog);
  dialog.addEventListener('click',event=>{
   const row=event.target.closest('[data-task]');
   if(row){dialog.close();actions.training(true,row.dataset.task,row.dataset.phase)}
   else if(event.target===dialog||event.target.closest('[data-dismiss]'))dialog.close();
  });
 }
 dialog.innerHTML=`<div class="task-picker">
    <div class="task-heading"><div><h2 id="task-title">选择维修任务</h2>
     <p>可从拆卸开始，也可直接练安装。重新选择任务会重置部件状态，从所选阶段的第一步开始。</p></div>
     <button data-dismiss aria-label="关闭任务列表">×</button></div>
    <div class="task-list">${[...lessons.values()].map(task=>{
     const row=(phase,name,count)=>`<button data-task="${task.id}" data-phase="${phase}" aria-label="${task.name} · ${name}，${count} 步"><strong>${name}</strong><b>${count} 步</b></button>`;
     return `<section class="task-option">
       <span class="task-art">${task.initial.railLab?Te('rack'):yh(task.part.split('-')[0],task.part)}</span>
       <span class="task-info"><strong>${task.name}</strong><small>${task.detail}</small></span>
       <div class="task-actions">${task.split?row('out','拆卸',task.split)+row('back','安装',task.steps.length-task.split):row('both',task.id==='rack-in'?'上架':'下架',task.steps.length)}</div>
       </section>`}).join('')}</div></div>`;
 dialog.showModal();
}
function J_(n, t) {
  const e = An[t];
  if (!e)
    return `<div class="complete">
      <div class="success">${Te("check")}</div>
      <h2>${taskTitle(n)}完成</h2><p>已完成 ${An.length} 步。设备仍处于断电状态。</p>
      ${n.phase==='out'?'<button id="next-phase" class="primary">继续安装</button>':''}
      <button id="other-task" class="${n.phase==='out'?'':'primary'}">选择其他任务</button>
      <button id="start">${Te("reset")}再练一次</button>
      <button id="exit">返回自由探索</button>
    </div>`;
  const i = An.map(
    (s, r) => `<li class="${r === t ? "current" : r < t ? "done" : ""}">
      <span>${r < t ? Te("check") : Sh(r + 1)}</span>${s.title??s.label}
    </li>`,
  ).join("");
  return `<div class="panel-head">
      <h2 class="task-name">${taskTitle(n)}</h2><button id="exit" title="退出后再次选课，将从所选阶段的第一步开始">退出训练</button>
    </div>
    <div class="course-step">
      <div class="progress"><span>第 ${t + 1} 步</span> / ${An.length}
        <progress value="${t + 1}" max="${An.length}" aria-label="当前步骤"></progress>
      </div>
      <h3 aria-live="polite">${e.title??e.label}</h3><p>${e.text}</p>
    </div>
    <ol class="syllabus">${i}</ol>
    ${bh(n)}`;
}
function patchLesson(panel,state,step) {
 const syllabus=panel.querySelector('.syllabus'),index=Number(panel.dataset.lessonStep),op=An[step];
 if(!syllabus||!op||syllabus.children.length!==An.length||!Number.isInteger(index)||Math.abs(index-step)>1)return false;
 if(index!==step){
  for(const k of [index,step]){
   const row=syllabus.children[k];
   row.className=k===step?'current':k<step?'done':'';
   row.firstElementChild.innerHTML=k<step?Te('check'):Sh(k+1);
  }
  panel.querySelector('.progress span').textContent='第 '+(step+1)+' 步';
  panel.querySelector('progress').value=step+1;
  panel.querySelector('.course-step h3').textContent=op.title??op.label;
  panel.querySelector('.course-step p').textContent=op.text;
 }
 panel.querySelector('.actions').outerHTML=bh(state);
 return true;
}
function Q_(n, t) {
  const e = document.getElementById("inspector"),
    i = e.contains(document.activeElement) ? document.activeElement : null,
    s = e.dataset.detailPart===n.selected ? e.querySelector(".panel-scroll")?.scrollTop : 0,
    { selected: r, step: o } = n;
  ((e.className = o !== null ? "training" : r ? "detail" : "inventory"),
    (o===null||e.dataset.lessonId!==n.lesson+n.phase||!patchLesson(e,n,o)) && (e.innerHTML = o !== null ? J_(n, o) : r ? K_(n, r) : j_(n)),
    (e.dataset.detailPart=(o===null&&r)||''),
    (e.dataset.lessonId=n.lesson+n.phase),
    (e.dataset.lessonStep=o??''),
    (e.setAttribute('aria-busy',String(!!n.batchMotion))),
    e.querySelectorAll("[data-part]").forEach((c) => {
      c.onclick = () => t.select(c.dataset.part, !0);
    }),
    fastBind(e),cableBind(e),
    e.querySelectorAll('[data-plug]').forEach(btn=>btn.onclick=()=>t.patch(btn.dataset.plug)),
    e.querySelector('#desk-all')?.addEventListener('click',()=>rn({batchKind:'all'})),
    e.querySelectorAll('[data-stop]').forEach(btn=>btn.onclick=()=>jumpToStop(+btn.dataset.stop)),
    e.querySelector('[data-dag]')?.addEventListener('click',()=>openFlow(n)),
    e.querySelectorAll('[data-desk]').forEach(btn=>btn.onclick=()=>deskBatch(btn.dataset.desk,btn.dataset.scope)),
    e.querySelector("#table-view")?.addEventListener("click",t.tableView),
    e.querySelector("#back")?.addEventListener("click", () => t.select(null)),
    e.querySelector("#focus")?.addEventListener("click", () => n.patch?t.patch(n.patch):t.select(r, !0)),
    e.querySelector("#isolate")?.addEventListener("click",t.inspect),
    e.querySelector("#inspect-model")?.addEventListener("click",t.inspect),
    e.querySelector("#separate")?.addEventListener("click",t.toggleExploded),
    e.querySelector("#toggle")?.addEventListener("click", t.togglePart),
    e.querySelector("#single-part")?.addEventListener("click", t.singlePart),
    e.querySelector("#start")?.addEventListener("click", () => n.step===null?pickLesson(t):t.training(true,n.lesson,n.phase)),
    e.querySelector("#next-phase")?.addEventListener("click",()=>t.training(true,n.lesson,"back",true)),
    e.querySelector("#other-task")?.addEventListener("click", () => pickLesson(t)),
    (()=>{const exit=e.querySelector("#exit");if(exit)exit.onclick=()=>t.training(!1)})());
  if(n.batchMotion&&!n.batchMotion.example){
    for(const b of e.querySelectorAll('button:not([data-stop],[data-dag])'))b.disabled=true;
  }
  const a = e.querySelector(".current");
  (a && (a.parentElement.scrollTop = a.offsetTop - 44),
    s && r && o === null && (e.querySelector(".panel-scroll").scrollTop = s),
    i &&
      (
        (i.id
          ? (e.querySelector(`#${i.id}:not(:disabled)`) ??
             (i.dataset.desk?e.querySelector('[data-desk]:enabled'):null))
          : e.querySelector(`[data-part="${i.dataset.part}"]`)) ??
        e.querySelector("button")
      )?.focus({ preventScroll: !0 }));
}
const iv = `Copyright 2018 The Manrope Project Authors (https://github.com/googlefonts/manrope)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
`,
  sv = `Copyright 2014-2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source'

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
`,
  Cc = {
    iso: ["cube", "立体视角"],
    front: ["front", "正面视角"],
    rear: ["rear", "背面视角"],
    top: ["top", "俯视视角"],
    free: ["cube", "自由视角"],
  },
  Bo = ["iso", "front", "rear", "top"];
const speedChoices = [.25, .5, 1, 2];
// Mechanical timelines retain their authored offsets. The normal teaching
// pace now takes twice as long, independently of orbit and selection gestures.
let playbackRate = 1;
function animationRate(){return playbackRate*.5}
function setPlayRate(value) {
  if (!speedChoices.includes(value)) return;
  playbackRate = value;
  document.getElementById("speed-value").textContent = value + "×";
  document.getElementById("speed").setAttribute("aria-label", `拆装动画速度，当前 ${value} 倍`);
  document.querySelectorAll("#speed-menu [data-rate]").forEach(option =>
    option.setAttribute("aria-checked", String(+option.dataset.rate === value)));
}
function bindSpeedMenu() {
  const trigger = document.getElementById("speed"), menu = document.getElementById("speed-menu");
  menu.innerHTML = speedChoices.map(rate =>
    `<button type="button" role="menuitemradio" tabindex="-1" data-rate="${rate}">${rate}×${Te("check")}</button>`
  ).join("");
  setPlayRate(playbackRate);
  function toggle(open, index = speedChoices.indexOf(playbackRate)) {
    menu.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
    if (open) menu.children[index].focus();
  }
  function dismissOutside(event) {
    if (!menu.hidden && !trigger.parentElement.contains(event.target)) toggle(false);
  }
  document.addEventListener("pointerdown", dismissOutside);
  document.addEventListener("focusin", dismissOutside);
  trigger.onclick = () => toggle(menu.hidden);
  trigger.onkeydown = event => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    toggle(true, event.key === "ArrowUp" ? speedChoices.length - 1 : 0);
  };
  for (const option of menu.children) {
    option.onclick = () => {
      setPlayRate(+option.dataset.rate);
      toggle(false);
      trigger.focus();
    };
  }
  menu.onkeydown = event => {
    const index = speedChoices.indexOf(+event.target.dataset.rate), count = speedChoices.length;
    if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape") event.preventDefault();
      toggle(false);
      trigger.focus();
      return;
    }
    const next = { ArrowUp: (index + count - 1) % count, ArrowDown: (index + 1) % count,
      Home: 0, End: count - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    menu.children[next].focus();
  };
}
function shortcutsBlocked(event) {
  return event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
    event.target?.isContentEditable || event.target?.matches?.("input, textarea, select, #speed-menu button") ||
    document.querySelector("dialog[open]");
}
function rv(n) {
  const t = (_) => document.getElementById(_),
    e = t("stage"),
    i = t("help"),
    s = t("views"),
    r = t("view"),
    o = t("slide"),
    a = t("notice"),
    c = nv(e, n.select);
  let l, h;
  bindSpeedMenu();
  (document.querySelectorAll("[data-icon]").forEach((_) => {
      _.outerHTML = Te(_.dataset.icon);
    }),
    i
      .querySelector("form")
      .insertAdjacentHTML(
        "beforeend",
        "<details><summary>字体许可</summary><pre></pre></details>",
      ),
    (i.querySelector("pre").textContent = `${iv}
${sv}`));
  function u(_) {
    ((s.hidden = !_), r.setAttribute("aria-expanded", String(_)));
  }
  function p(_) {
    (u(!1), n.view(_));
  }
  if (
    (Bo.forEach((_, m) => {
      const f = document.createElement("button"),
        [S, E] = Cc[_];
      ((f.innerHTML = `${Te(S)}${E}<kbd>${m + 1}</kbd>`),
        (f.onclick = () => {
          (p(_), r.focus());
        }),
        s.append(f));
    }),
    (r.onclick = () => u(s.hidden)),
    document.addEventListener("pointerdown", (_) => {
      !s.hidden && !r.parentElement.contains(_.target) && u(!1);
    }),
    r.parentElement.addEventListener("focusout", (_) => {
      r.parentElement.contains(_.relatedTarget) || u(!1);
    }),
    (t("explore").onclick = () => {
      l.step !== null && n.training(!1);
    }),
    (t("train").onclick = () => {
      if(!l.busy)pickLesson(n);
    }),
    (t("guide").onclick = () => i.showModal()),
    (i.onclick = (_) => {
      _.target === i && i.close();
    }),
    document.fullscreenEnabled)
  ) {
    const _ = t("fullscreen");
    ((_.hidden = !1),
      (_.onclick = () => {
        (document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen()
        ).catch(() => g("浏览器未能切换全屏模式。"));
      }),
      document.addEventListener("fullscreenchange", () => {
        const m = !!document.fullscreenElement;
        ((_.title = m ? "退出全屏" : "进入全屏"),
          _.setAttribute("aria-label", _.title),
          (_.innerHTML = Te(m ? "contract" : "expand")));
      }));
  }
  ((t("reset").onclick = n.reset),
    (t("context-view").onclick=()=>l.solo?n.inspect():n.select(null)),
    (t("bench").onclick = () => {
      l.rack && n.toggleRack();
    }),
    (t("rack").onclick = () => {
      l.rack || n.toggleRack();
    }),
    (o.onclick = n.toggleExtended),
    (t("explode").onclick = n.toggleExploded),
    (t("label-switch").onclick = n.toggleLabels),
    (t("zoom-out").onclick = () => n.zoom(-1)),
    (t("zoom-in").onclick = () => n.zoom(1)),
    (t("fit").onclick = () => p("iso")),
    document.addEventListener("keydown", (_) => {
      // A held Enter key must not activate the next step or its completion action.
      if (_.repeat && (_.key === "Enter" || _.key === " ") &&
          _.target.matches?.("#inspector.training #toggle, #inspector.training .complete button")) _.preventDefault();
      if (_.repeat || shortcutsBlocked(_)) return;
      if (_.key === "Escape") {
        s.hidden
          ? l.selected && !document.fullscreenElement && n.select(null)
          : (u(!1), r.focus());
        return;
      }
      const m = _.key.toLowerCase();
      (/^[1-4]$/.test(m) && p(Bo[Number(m) - 1]),
        m === "l" && n.toggleLabels(),
        m === "x" && n.toggleExploded(),
        m === "f" && l.selected && (l.patch?n.patch(l.patch):n.select(l.selected, !0)));
    }));
  function d(_) {
    const m = l;
    l = _;
    if(m?.batchMotion&&!l.batchMotion)document.getElementById('flow-dialog')?.updateFlow?.(0,true);
    if(l.table&&!m?.table){clearTimeout(h);a.classList.remove('shown')}
    e.classList.toggle('close-table',!!l.batchMotion||!l.rack&&l.removed.size>1&&(!l.table||l.nearWork||l.view==='free'));
    const cue=t("context-view"), section=cutaway(l);
    cue.hidden=!l.solo&&!section;
    cue.disabled=!!section&&!l.solo;
    cue.innerHTML=l.solo?Te("back")+"返回整机":section==="underside"?"水平托板 · S6 底面":section?"局部剖视 · 隐去遮挡件":"";
    const f = (S, E) => t(S).setAttribute("aria-pressed", String(E));
    if (
      (f("explore", l.step === null),
      f("train", l.step !== null),
      f("bench", !l.rack),
      f("rack", l.rack),
      f("explode", l.exploded),
      f("label-switch", l.labels),
      (o.hidden = !l.rack||l.railLab),
      (t('bench').disabled=t('rack').disabled=t('explode').disabled=!!(l.railLab||l.batchMotion)),
      (t('train').disabled=!!l.batchMotion),
      l.rack &&
        (!m?.rack || m.extended !== l.extended||m.railStage!==l.railStage) &&
        (o.innerHTML=Te(l.railStage===1||!l.extended?'remove':'install')+['拉出中轨','拉至检修位','按下两侧释放杆','推过止挡','收回中轨'][l.railStage??(l.extended?2:0)]),
      m?.view !== l.view)
    ) {
      const [S, E] = Cc[l.view];
      ((r.innerHTML = `${Te(S)}<span>${E}</span>${Te("down")}`),
        (r.title = `${E} · 切换视角`),
        Bo.forEach((v, T) =>
          s.children[T].setAttribute("aria-pressed", String(v === l.view)),
        ));
    }
    ((!m ||
      m.batchMotion!==l.batchMotion||m.fastKey!==l.fastKey||m.cableEnd!==l.cableEnd||m.patch!==l.patch||m.flags!==l.flags||m.table!==l.table||m.nearWork!==l.nearWork||m.batchKind!==l.batchKind||m.rack!==l.rack||m.step !== l.step || m.lesson!==l.lesson || m.phase!==l.phase || m.transition!==l.transition ||
      m.selected !== l.selected ||
      m.removed !== l.removed || m.cursor!==l.cursor ||
      m.solo!==l.solo || m.exploded !== l.exploded || m.blocked !== l.blocked) &&
      Q_(l, n),
      c.render(l));
  }
  function g(_) {
    // Keep feedback with its controls. A toast over the mat obscures
    // loose screws and the two longest harnesses on compact displays.
    const feedback=l?.table&&t('desk-result');
    if(feedback){
     clearTimeout(h);a.classList.remove('shown');
     feedback.textContent=_||'';feedback.hidden=!_;return;
    }
    if(!_){clearTimeout(h);a.classList.remove("shown");return}
    (clearTimeout(h),
      (a.textContent = _),
      a.classList.add("shown"),
      (h = window.setTimeout(() => a.classList.remove("shown"), 2800)));
  }
  return { stage: e, render: d, project: c.project, pin:c.pin, hover: c.hover, notify: g };
}

// RackLab / runtime/state.js
function Na() {
  return {
    cursor:{},flags:{...disconnected},
    fastRails:null,fastKey:null,cableEnd:null,batchMotion:null,table:false,autoOverhead:false,nearWork:false,autoParts:new Set(),tailsOut:false,batchKind:"all",solo:false,busy:false,transition:false,lesson:null,phase:null,railLab:false,
    selected: null,playing:null,benchChoice:null,
    removed: new Set(),
    rack: !1,
    extended: !0,
    exploded: !1,
    railStage:null,patch:null,
    labels: !0,
    view: "iso",
    step: null,
    blocked: null,
  };
}
let re = Na();
function Th() {
  return re.step === null ? void 0 : An[re.step];
}
function disconnectedDevice(state,id){
 if(!id?.startsWith('wire-'))return null;
 const device=harness[Number(id.split('-')[1])-1].device;
 if(!device||(yLeads.includes(id)||captiveFanIds.includes(id))&&!currentOp(state)?.inspection)return null;
 return state.removed.has(device)||state.flags[device+'/plug']?device:null;
}
function partsOutOfPlace(state){
 // Read mechanical state, so a visual check alone cannot lock the cover.
 if([...state.removed].some(id=>! /^(cover|trim|intake|drive|psu|ocp)-/.test(id)))return true;
 return Object.entries(state.flags).some(([k,value])=>value&&!/^(ac|isolated|lid)\/|^(drive|psu|ocp|trim|intake)-|^riser-1\/(plug|tab)[12]$|^nic-1\/(plug|tab)$|^patch\//.test(k));
}
function ov(state=re) {
  if(state.fastRails)return fastRailBlock(state);
  const { selected: n, removed: t, rack: e, extended: i } = state;
  if (!n) return null;
  if(rackItem(state))return rackBlock(state);
  const s = state.step===null?undefined:An[state.step];
  if (state.step !== null && !s) return "训练已完成，退出训练后可自由拆装。";
  if (s && n !== s.part)
    return s.reminder??`本步请先选择${Dn(s.part)}。点击空白处可重新选中。`;
  const { kind: r } = es(n);

  const key=currentOp(state)?.key||'';
  // Rear jacks are reachable from the outside with the lid closed.
  const rearPort=r==='riser'&&/\/(tab|plug|jack)[12]$/.test(key)||
    r==='nic'&&/\/(tab|plug|port)$/.test(key);
  if (e && !i && !s?.safety && !rearPort && !["drive","psu","ocp","trim","intake"].includes(r)) return "请先沿滑轨拉出机箱，再操作上盖或内部部件。";
  if (!s?.safety && Object.keys(disconnected).some(k=>state.flags[k]!==1))return '请先从训练开头完成四路断电，或重置至已断电工作台。';
  const boardIssue=mainBlock(state,n);if(boardIssue)return boardIssue;
  const wireIssue=cableBlock(state,n);if(wireIssue)return wireIssue;
  if(rearPort)return null;
  if(!s?.safety){
    const frontIssue=frontBlock(state,n);if(frontIssue)return frontIssue;
  }
  if (r === "ocp" || r === "drive" || r === "psu" || r === "trim" || r === "intake") return null;
  if (r === "cover"){
   if(t.has(n)&&partsOutOfPlace(state))return '请先复原机内部件，检查所有桥接和接线后再合盖。';
   return null;
  }
  if (!t.has("cover-1")) return "请先拆下机箱上盖。";
  const conflict=serviceBlock(state,n);if(conflict)return conflict;
  const off=disconnectedDevice(state,n);
  if(off)return Dn(off)+' 的插头已断开。请先将部件装好并接回原线，再复查线缆。';
  const o = Number(n.split("-")[1]);
  if(r==='brace'&&t.has(n)&&Array.from(procedures.keys()).some(id=>id.startsWith('gpu-')&&state.cursor[id]))return '请先将 GPU 与辅助供电恢复到位。';
  if(r==='gpu'&&!t.has('brace-1'))return '请先拆下 GPU 固定横梁，留出向上取卡的空间。';
  if(r==="gpu"&&!t.has(n)&&currentOp(state)?.remove!==false){
    const k=pairOf(o)*3;
    for(let j=1;j<=3;j++)if(!t.has('bridge-'+(k+j))||state.cursor['bridge-'+(k+j)]!==procedures.get('bridge-'+(k+j)).split)return '请先取下 '+linkName(k+j)+'，盖回两张卡上的保护盖。';
  }
  if(r==="bridge"&&t.has(n)){
    const k=Math.floor((o-1)/3)*2;
    // The numbered Y lead can be disconnected while the card remains
    // bolted in. Its shared plug cursor is not a mechanical obstruction.
    if(!cardReady(state,'gpu-'+(k+1))||!cardReady(state,'gpu-'+(k+2)))return '请先装好并固定这一对 H100。';
  }
  return r === "cpu" && (!t.has(`sink-${o}`)||!state.flags[`sink-${o}/tim`])
    ? `请先拆下 CPU 散热器 ${o} 并清理旧导热材料。`
    : r === "sink" && (t.has(`cpu-${o}`)||state.cursor[`cpu-${o}`])
      ? `请先装回并锁紧 CPU ${o}。`
      : null;
}
function rn(n, t = !1,reset=false) {
  // At every partially extended stop the server-side heads are parked.
  // Leaving a lesson there must not reconnect the network behind the tray.
  if((n.step===undefined?re.step:n.step)===null&&(n.rack??re.rack)&&
    ((n.extended??re.extended)||(n.railStage===undefined?re.railStage:n.railStage))){
    const flags=n.flags??re.flags;
    const parked={};
    for(const {type,nearKey} of rackLinks){
      if(!flags[nearKey])parked[nearKey]=1;
      if(type!=='ac'){
        const tab=nearKey.replace('/plug','/tab');
        if(flags[tab])parked[tab]=0;
      }
    }
    if(Object.keys(parked).length)n={...n,flags:{...flags,...parked}};
  }
  const before=re;
  if(n.benchChoice===undefined&&(n.selected!==undefined&&n.selected!==re.selected||
     n.rack||n.exploded||n.busy||n.fastKey||n.cableEnd||n.step!=null))n={...n,benchChoice:null};
  ((re = { ...re, ...n }),
    releaseMcioGrip(before,re),
    (re.blocked = ov()),
    t && re.selected && (re.view = !browsingMat(re)&&re.blocked&&!re.solo&&!re.exploded&&!re.removed.has('cover-1')&&re.step===null&&!re.patch&&!re.railLab?'iso':'free'),
    rs.render(re,reset),
    we.render(re),
    t && re.selected && (re.view==='iso'?rs.view('iso'):rs.focus(re.selected)));
}
// Wait for the last rendered joint/part pose before showing the next target.
// A reset or a mode change cancels the continuation without leaving a timer behind.
let pending=null,lastPress=-Infinity;
// Disabling the step button moves focus to the document. Any subsequent
// focus or pointer choice belongs to the user, even if it ends on the page.
function cancelStepFocus(){
 if(pending)pending.restoreFocus=false;
}
document.addEventListener('focusin',cancelStepFocus);
document.addEventListener('pointerdown',cancelStepFocus,true);
// A single click runs all passes within the current syllabus row. Native
// operations retain the original camera and cutaway for each connector.
// Multi-part banks use the workbench timeline for each example and repeat.
function playExample(){
 const {demo}=pending,pass=pending.pass++;
 const ops=demo.passes[pass],native=demo.kind==='sequence',log=native?null:new Map();
 const q={...re,batchMotion:null};
 for(const op of ops)applyBatchAction(q,op,log);
 const heading=document.querySelector('.course-step h3');
 if(heading)heading.textContent=demo.captions?.[pass]??(pass?demo.repeat:'先示范 · '+demo.sample);
 const button=document.getElementById('toggle');
 if(button)button.disabled=true;
 document.getElementById('hotspot').hidden=true;
 if(native){
  q.playing=ops[0];q.selected=q.playing.part;
 }else if(demo.kind!=='ac')q.batchMotion={example:demo.kind,lessonRole:pass?'rest':'sample',before:{...re,batchMotion:null,selected:null},install:!ops[0].remove,log};
 re={...q,busy:true,exploded:false};
 rs.render(re);
}
// Selecting a stored part is a presentation change only. The procedure
// still knows the next real operation and checks the original prerequisites.
function browsingMat(s){
 return !!s.benchChoice&&s.benchChoice===s.selected&&onMat(s,s.selected)&&
   !s.solo&&!s.exploded&&!s.rack&&!s.busy&&s.step===null;
}
function deskOwner(s,id){
 if(s.step!==null||s.rack||s.solo||s.exploded)return id;
 if(captiveFanIds.includes(id)){
  const host=harness[Number(id.slice(5))-1].device;
  if(onMat(s,host))return host;
 }
 return id===frontBoardId&&onMat(s,frontFrameId)&&!s.removed.has(id)?frontFrameId:id;
}
function intactCarrier(s,id,pr){
 return id.startsWith('drive-')&&onMat(s,id)&&pr.ops[s.cursor[id]-1]?.key===id+'/bench'&&s.cursor[id]<pr.split;
}
function pieceAction(s){
 if(!s.selected||s.step!==null||s.rack||s.exploded||s.solo||s.fastRails||s.patch)return;
 const pr=procedures.get(s.selected);
 if(!pr?.ops.some(a=>a.move===1))return;
 if(intactCarrier(s,s.selected,pr))return 'back';
 return pr.ops[s.cursor[s.selected]||0]?.remove?'out':'back';
}
// Only this part's own procedure may run. In particular, a missing frame
// or an inaccessible cable cannot silently trigger a group disassembly.
function piecePlan(s){
 const mode=pieceAction(s);
 if(!mode)return;
 const id=s.selected,pr=procedures.get(id),install=mode==='back';
 const q={...s,fastKey:null,cableEnd:null,benchChoice:null},log=new Map();
 if(intactCarrier(s,id,pr))q.cursor={...q.cursor,[id]:pr.ops.findLastIndex(a=>a.key===id+'/bench')};
 for(let i=0;i<pr.ops.length*2;i++){
  const op=currentOp(q),reason=ov(q);
  if(reason){
   // A supported board or a lead with its board end seated must wait for
   // another component. Stop at the reachable state without moving its peer.
   if((id==='daughter-1'||yLeads.includes(id))&&i&&(log.size||q.removed!==s.removed))
    return {next:q,log,install,message:reason};
   return {reason};
  }
  if(!op||op.part!==id||op.remove===install||op.inspection)break;
  applyBatchAction(q,op,log);
  if(q.cursor[id]===(install?0:pr.split))return {next:q,log,install};
 }
 return {reason:'请先完成当前步骤，再操作这件部件。'};
}
function settlePiece(id,install,{stepOnly,message}={}){
 if(stepOnly){
  rn({busy:false,batchMotion:null,table:false},true,true);
  return;
 }
 const result=message||Dn(id)+(install?' 已装回原位':' 已放到桌面');
 rn({...rs.workState?.(),selected:null,busy:false,batchMotion:null,fastKey:null,cableEnd:null,benchChoice:null,batchKind:'all'},false,true);
 rs.resumeWork?.();
 we.notify(result);
}
function movePiece(next,log,install,finish){
 const id=re.selected,autoParts=new Set(re.autoParts);
 autoParts.delete(id);
 if(bpEnds.has(id))autoParts.delete(bpEnds.get(id).flag);
 const change={cursor:next.cursor,flags:next.flags,removed:next.removed,autoParts,
  fastKey:null,cableEnd:null,benchChoice:null,tailsOut:id.startsWith('sink-')?false:re.tailsOut};
 const animate=we.stage.dataset.webgl!=='unavailable'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!animate){
  re={...re,...change};
  settlePiece(id,install,finish);
  return;
 }
 const batchMotion={before:re,single:id,finish,install,log};
 rn({...change,batchMotion,busy:true},false,true);
}
function finishMove(wide=false){
 if(pending?.demo){
  if(pending.pass<pending.demo.passes.length)return playExample();
  re={...re,batchMotion:null,playing:null};
 }
 if(re.batchMotion?.single)return settlePiece(re.batchMotion.single,re.batchMotion.install,re.batchMotion.finish);
 if(re.batchMotion){
  const {table,result}=re.batchMotion;
  rn({busy:false,batchMotion:null,table,nearWork:table&&!wide},false,true);
  we.notify(result);return;
 }
 if(re.transition){
  const back=!re.exploded;
  rn({transition:false,busy:false},back&&!!re.selected);
  if(back&&!re.selected)rs.view(re.view==='free'?'iso':re.view);
  return;
 }
 if(!pending)return;
 const {next,step,id,pendingEnd,restoreFocus}=pending; pending=null;
 if(step===null){
  if(pendingEnd){
   re={...re,...next};
   settlePiece(id,pendingEnd==='back');return;
  }
  rn({...next,busy:false},true);return;
 }
 const upcoming=An[step+1];
 rn({...next,busy:false,step:step+1,selected:upcoming?.part??id},!!upcoming);
 if(restoreFocus&&document.activeElement===document.body){
  document.querySelector(upcoming?'#toggle:enabled':'.complete button:enabled')?.focus({preventScroll:true});
 }
 if(!upcoming)we.notify('已完成「'+taskTitle(re)+'」，保持断电。');
}
const Ah = {
    patch(code){
      if(re.busy||re.railLab||re.step!==null||!re.rack||re.exploded)return;
      const item=rackLinkById(code.split('/')[0]);if(!item)return;
      we.notify('');
      rn({patch:code,fastKey:null,cableEnd:null,selected:item.owner,solo:false,table:false},true);
    },
    tableView(){
      if(re.busy||re.rack||re.step!==null)return;
      const table=!re.table||re.nearWork;
      rn({table,autoOverhead:false,nearWork:false,fastKey:null,cableEnd:null,selected:null,solo:false,exploded:false,view:table?'top':'iso'},false,true);rs.view(re.view);
    },
    inspect(){
      if(re.busy)return;
      if(re.step!==null||!re.selected||re.patch)return;
      we.notify('');
      rn({solo:!re.solo,exploded:false},true);
    },
    select(n, t = !1) {
      if(re.busy)return;
      if(re.fastRails){if(!n)fastRailExit();else if(t&&n===re.selected)rn({},true);return}
      if(n!==re.selected)we.notify('');
      if(re.railLab&&n&&n!==re.selected)return;
      if(!n&&re.step===null&&(re.benchChoice||re.table)){
        if(re.selected){
          rn({...rs.workState?.(),selected:null,solo:false,fastKey:null,cableEnd:null,batchKind:'all'});
          rs.resumeWork?.();
        }
        return;
      }
      if(n&&re.step===null&&!re.rack&&!re.exploded&&!re.solo&&onMat(re,n)&&
         !(re.selected===n&&t&&!re.benchChoice)){
        rn({selected:n,benchChoice:n,patch:null,fastKey:null,cableEnd:null,solo:false},t);
        if(re.blocked)we.notify(re.blocked);
        return;
      }
      if(!n&&re.selected&&!Th()&&re.step===null){rn({patch:null,selected:null,fastKey:null,cableEnd:null,solo:false,view:'iso',batchKind:'all'});rs.view('iso');return}
      if(!n&&Th())t=true;

      (rn({ patch:null,benchChoice:null,fastKey:n===re.selected&&t?re.fastKey:null,cableEnd:n===re.selected?re.cableEnd:null,table:false,selected: n ?? Th()?.part ?? null }, t),
        re.blocked && we.notify(re.blocked));
    },
    singlePart(){
      if(re.busy||re.blocked)return;
      const plan=piecePlan(re);
      if(!plan)return;
      if(plan.reason)return we.notify(plan.reason);
      movePiece(plan.next,plan.log,plan.install,{message:plan.message});
    },
    togglePart(event) {
      if(re.busy)return;
      if(re.exploded)return we.notify("请先合并视图，待部件复位后再操作。");
      if(event?.isTrusted){
       const now=performance.now();
       if(now-lastPress<290)return;
       lastPress=now;
      }
      const { selected: n, step: t, blocked: e } = re;
      if (re.solo)return Ah.inspect();
      if (!n) return we.notify("请先选择要拆装的部件。");
      if (e) return we.notify(e);
      const a=currentOp(re)??{part:n,remove:!re.removed.has(n)};
      const next=operate(re,a);next.fastKey=null;
      if(captiveFanIds.includes(n)||n.startsWith('sink-'))next.tailsOut=false;
      freeRackAdvance(re,next,n);
      // Once handled individually, a previously automatic part belongs
      // to the user and must not be returned by an unrelated group.
      const end=bpEnds.get(n)?.flag;
      if ((re.autoParts.has(n)||re.autoParts.has(end))&&!a.inspection) {
        next.autoParts=new Set(re.autoParts);next.autoParts.delete(n);
        if(end&&a.flags?.[end]!==undefined)next.autoParts.delete(end);
      }
      const mode=pieceAction(re),pr=procedures.get(n);
      const pendingEnd=mode&&!a.inspection&&!a.cableDirect&&
        next.cursor[n]===(mode==='out'?pr.split:0)&&
        (mode==='out'?onMat(next,n):!next.removed.has(n))?mode:null;
      const returning=browsingMat(re)&&!onMat(next,n)&&!a.remove;
      if((pendingEnd==='out'&&a.move===1)||returning){
       const log=new Map();
       logBatchAction(re,a,log);
       return movePiece(next,log,returning,{stepOnly:!pendingEnd});
      }
      next.benchChoice=null;
      const restoreFocus=t!==null&&event?.detail===0&&event.currentTarget?.id==='toggle'&&
        document.activeElement===event.currentTarget;
      pending={next,step:t,id:n,pendingEnd,restoreFocus};
      if(a.demo){
       if(matchMedia('(prefers-reduced-motion: reduce)').matches||we.stage.dataset.webgl==='unavailable')return finishMove();
       pending.demo=a.demo;pending.pass=0;
       return playExample();
      }
      const moving=a.move||Object.keys(a.flags??{}).some(key=>(joints.has(key)||key.endsWith('/seat'))&&re.flags[key]!==a.flags[key]);
      if(!moving||matchMedia('(prefers-reduced-motion: reduce)').matches||we.stage.dataset.webgl==='unavailable'){
       finishMove();return;
      }
      re={...re,benchChoice:null,removed:next.removed,flags:next.flags,busy:true,exploded:false};
      const button=document.getElementById('toggle');
      if(button)button.disabled=true;
      document.getElementById('hotspot').hidden=true;
      rs.render(re);
    },
    toggleRack() {
      if(re.busy||re.railLab)return;
      const n = !re.rack,
        t = !n || re.removed.has("cover-1") || !!re.cursor["cover-1"];
      const flags={...re.flags};
      if(re.step===null){
       for(const item of rackLinks)if(!n&&item.type==='ac')flags[item.nearKey]=1;
      }
      // Enter the rack with a chassis view when leaving the parts mat.
      (rn({ flags,patch:null,view:re.table?'iso':re.view,selected:re.patch?null:re.selected,solo:false,table:false,rack:n,railStage:t?2:0,extended:t,exploded:!1 },!!re.selected&&!re.patch),
        we.notify(
          n
            ? t
              ? "已上架，机箱保持拉出"
              : "已上架，可沿滑轨拉出机箱"
            : "已返回工作台",
        ));
    },
    toggleExtended() {
      if(re.busy||re.railLab)return;
      if (!re.rack) return we.notify("请先切换到机架模式。");
      if (!re.extended && Object.keys(disconnected).some(k=>re.flags[k]!==1)){
        if(re.step===null)Ah.patch(rackLinks.find(x=>x.type==='ac'&&!re.flags[x.nearKey]).id+'/near');
        return we.notify('请先在机尾断开四路交流线，再按滑轨说明拉出机箱。');
      }
      if(!re.extended&&re.step===null&&(re.railStage??0)===0){
       const live=rackLinks.find(x=>!re.flags[x.nearKey]);
       if(live){Ah.patch(live.id+'/near');return we.notify('请先拔下 '+live.name+' 服务器端，再拉出机箱。')}
      }
      if (re.extended && (re.removed.has("cover-1")||re.cursor["cover-1"]))
        return we.notify("请先装回机箱上盖，再推入机架。");
      const stage=((re.railStage??(re.extended?2:0))+1)%5;
      const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches&&we.stage.dataset.webgl!=='unavailable';
      rn({patch:null,solo:false,railStage:stage,extended:stage===2,exploded:false,busy:animate,transition:animate,selected:re.step===null?null:re.selected,view:re.step===null?'iso':re.view});
      if(!animate){if(re.selected)rs.focus(re.selected);else rs.view('iso')}
      we.notify(['已推入机架','中轨伸出，继续拉出内轨。','已到检修止挡。','两侧释放杆已下压，保持托稳。','已越过止挡，继续向内推。'][stage]);
    },
    toggleExploded() {
      if(re.busy||re.railLab)return;
      const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches&&we.stage.dataset.webgl!=='unavailable';
      const expand=!re.exploded,selected=re.patch?null:re.selected;
      // The toolbar and the camera share the same preset when leaving the mat.
      const view=expand||(!selected&&re.view==='free')?'iso':re.view;
      (rn({ patch:null,selected,view,table:false,solo:false,exploded:expand,busy:animate,transition:animate },!animate&&!expand&&!!selected),
        we.notify(
          re.exploded
            ? "分解视图仅展示位置关系，不改变拆装状态。"
            : "已退出分解视图",
        ));
    },
    toggleLabels() {
      if(re.busy&&!re.batchMotion)return;
      rn({ labels: !re.labels });
    },
    view(n) {
      if(re.busy&&!re.batchMotion)return;
      (rn({ view: n,autoOverhead:false,nearWork:false }), rs.view(n));
    },
    zoom(n) {
      if(re.busy&&!re.batchMotion)return;
      rs.zoom(n);
    },
    reset() {
      pending=null;lastPress=-Infinity;
      (rn(Na(),false,true), rs.view("iso"), we.notify("已重置，全部部件已装回"));
    },
    training(n,id='all',phase='both',keep=false) {
      if(!n&&re.fastRails)return fastRailExit();
      const task=lessons.get(id);
      if(n&&!task)return;
      if(!n&&re.railLab){
       pending=null;lastPress=-Infinity;
       const mounted=re.lesson==='rack-in'&&!Th();
       rn({...Na(),rack:mounted,extended:!mounted,railStage:mounted?0:null,...(mounted?{removed:new Set(),cursor:{},flags:{...disconnected,...Object.fromEntries(rackLinks.map(d=>[d.nearKey,1]))}}:{})},false,true);
       rs.view('iso');we.notify(mounted?'机箱已就位，保持断电。':'已退出导轨操作。');return;
      }
      if(pending&&!n&&re.step!==null&&!Th()?.safety){
       const {next}=pending;pending=null;
       rn({...next,busy:false,batchMotion:null,playing:null,step:null},true,true);
       we.notify("已退出训练，保留部件状态。重新选课将从第一步开始。");return;
      }
      pending=null;lastPress=-Infinity;
      n
        ? (rn(
            lessonState(task,phase,keep),
            true,true,
          ),
          we.notify(we.stage.clientHeight<410?"":phase==="back"?"已断电，部件已拆出。按原孔位和线标装回。":task.name+" · 请按本步指引操作。"))
        : Th()?.safety ? (rn(Na(),false,true),rs.view("iso"),we.notify("已退出安全准备，返回断电工作台。")) : (rn({ step: null }), we.notify("已退出训练，保留部件状态。重新选课将从第一步开始。"));
    },
  },
  we = rv(Ah),
  rs = X_(we.stage, {
    patch: Ah.patch, select: Ah.select,
    perform: Ah.togglePart,
    settled: finishMove,
    project: (n) => we.project(n),
    hover: (n) => we.hover(n),
    pin:(x,y)=>we.pin(x,y),
    orbit() {
      (!re.busy||re.batchMotion) && re.view !== "free" && rn({ view: "free",autoOverhead:false });
    },
  });
document.getElementById("hotspot").onclick=Ah.togglePart;
rn({});
rs.view("iso");

})();
