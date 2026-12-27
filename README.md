# RackLab 硬件拆装实训

以 Supermicro AS-4125GS-TNRT 为教学机型，提供自由拆装、任务训练和机架操作。可以在工作台按部件组拆装，也可以逐一操作螺钉、线缆和卡扣。模型中的部分走线、行程和紧固方式为教学示意，实际维护请核对具体配置与原厂说明。

**[打开在线实训 →](https://thu-scc.github.io/hardware-decomposition/)**

## 选择存储机型

顶栏可切换两种配线。切换会从完整装机重新开始，保留播放速度。没有指定机型时默认打开带阵列卡版本。盘位详情分别显示默认接法和当前接头状态。状态反映模拟器中的物理连接，无法判断上电后能否识盘。

| 机型 | NVMe | SATA | 余下盘位 |
| --- | --- | --- | --- |
| [主板直连](https://thu-scc.github.io/hardware-decomposition/?storage=direct) | 00–03，44、45 号线各接两盘 | 20、21，41 号线接主板 SATA0–1 | 18 个带导风占位件的空托架 |
| [带阵列卡](https://thu-scc.github.io/hardware-decomposition/?storage=raid) | 00、01，44 号线接 J17 | 02–23，45 号线接 J18，经 SAS 扩展器连接 22 盘 | 全部装盘，主板 SATA 口留空 |

[超微系统规格](https://www.supermicro.com/en/products/system/gpu/4u/as-4125gs-tnrt)列出标准 4 路 NVMe 和 2 路 SATA。[超微 FAQ 37876](https://www.supermicro.com/en/support/faqs/faq.php?faq=37876) 说明同时使用 S6、S8 与前置 NVMe 时的通道限制。本教学模型按以下假设展示两种配置。

- 直连版保留 S8 挡板，S6 的 ConnectX-7 使用一组 ×8。省下的 P2-PCIe5B 和 P1-PCIe5B 用于前置 NVMe。两种机型均保留 19 号 AIOM 排线。
- 阵列卡版将 S6 的两组 ×8 接给 ConnectX-7，另将一组 ×8 分给 S8 的 [MegaRAID 9560-16i](https://www.broadcom.com/products/storage/raid-controllers/megaraid-9560-16i)。该卡只有 16 条内部物理通道，因此模型在背板上增加 SAS 扩展器，J18 的两支 ×4 接上行 A、B。扩展拓扑参考[超微 SAS 扩展背板手册](https://www.supermicro.com/manuals/other/BPN-SAS3-216EL1-N4.pdf#page=15)。
- 具体背板型号、端口拆分、线束针脚、边带信号与固件兼容性未经实机验证。请勿据此直接配线或采购。

## 进风温度传感器

硬盘背板支架左上角的 FPB-TMP-004 随支架移动。它的四芯引线沿机箱左壁接到 CPU 主板 **JIPMB1**，即 SATA 0–1 和电源立柱之间靠板边的白座。开盖后可直接选中插壳或线身，单独拔插主板端。拔掉插头后，引线可以留在原位。要移走支架或主板，再移开风扇架，沿侧壁把引线收回支架。收放这条引线时，旁边的存储数据线可以留在原位。复装时先布线、再接回 JIPMB1。相邻的 JIPMB2 留空。

该落点依据 [AS-4125GS-TNRT 主板布局图](https://www.supermicro.com/manuals/superserver/4U/MNL-2614.pdf#page=15) 与 ServerFlow 实机拆解中的[传感器出线](https://www.youtube.com/watch?v=FFyfwFmEtgQ&t=491s)、[侧壁走线](https://www.youtube.com/watch?v=FFyfwFmEtgQ&t=430s)和[插座近景](https://www.youtube.com/watch?v=FFyfwFmEtgQ&t=851s)定位。[超微 FAQ 44912](https://www.supermicro.com/en/support/faqs/faq.php?faq=44912) 说明了同机箱系列 SYS-421GE-TNRT 的对应接法。余线收纳和动作行程为教学示意，线色不代表针脚定义。

## 使用方式

- 左键拖动旋转视角，右键拖动平移，滚轮缩放。按 1 恢复立体视角。在「单件细看」中按 2 或 3，从进风端或出风端沿鳍片间隙查看。热管、风扇和底座会遮住一部分光线。
- 按住 W/S 沿镜头视线前进或后退，A/D 沿画面向左或向右移动，Q 向下、E 向上。移动方向随镜头转动，可组合按键斜向移动，按住 Shift 可慢速微调。
- 在自由探索中，点模型选件，再用画面左上角的「拆下此件」或逐步操作。桌上部件第一次点选时会原地轻抬，再点同一件即可装回。点空白处会将它放下，改点相邻部件只会切换选择。遇到遮挡时，先按画面提示处理前置动作。
- 在桌上，线身和各端插壳可以分开选。换到另一只插壳只会改变握持位置，复点同一只插壳可以取线，再逐端接回。主板上的空插座也可直接选中。
- 取出 H100、ConnectX-7 或阵列卡后，可逐块点选后窗挡板。先卸下对应螺钉，再点挡板取下。点桌上的挡板可装回同一窗口，使用原孔的螺钉锁紧。H100 的两块挡板可分别操作。
- 取放下层 40 号供电线时，先松开上层 39 号线的背板端，主板端可以保持连接。42 号前面板排线的 JP1 插头位于风扇架下方，移开架体后才有握持空间。
- 直接点插头、释放片或螺钉可以单独操作。点螺丝盘里的螺钉会定位到原孔，装完后可继续补同组空孔。需要看清某个小部件时，按 L 隐藏名称和定位环，模型仍可点击。
- 在机架训练中，盘托和拆下的 SSD 分排放在小车上。退出后仍在机架时，可以继续点卡扣、底部螺钉或盘体。重新选中盘托后，用左上角的单步操作继续拆盘。
- 在机架上，点悬空的插头或目标空插座可选中这一端。再次点击接回。每路电源先接服务器侧，再接 PDU。拆光模块时，先拔对应的 LC，翻开拉环，再抽出模块。桌面点选只轻抬这一只模块，合环、插回原笼后再接 LC。
- 按组示范中途退出，已经完成的操作保留，当前未完成的动作回到开始位置。例如盘托首件已经拿出，其余盘托还在移动时退出，桌上只保留首件。
- 从机箱抽出完整盘托后，可以连盘装回。需要单拆盘体时继续逐步操作，U.2 掰开左轨卡扣，SATA 卸下四颗底部螺钉。空托架里的导风占位件随架保留。
- 顶栏「速度」可随时切换 0.25×、0.5×、1× 或 2×，自由探索和训练共用。正常速度 1× 相当于此前的 0.5×。
- 训练中，横梁四颗螺钉、内存两端卡扣、双路光纤等操作各点一次即可。螺丝刀在孔位附近进退，退刀后螺钉单独入盘。散热器螺钉按编号依次动作。手拧件保留手动操作。关机、断电和防静电单独确认。自由探索可单独操作线缆或螺钉。手动选中散热器螺钉时，橙色定位环表示偏离了推荐顺序，点「继续原步骤」可回到下一颗。
- 操作线缆时，镜头会从接头退至能看见走线的角度，再移向另一端。遮挡接口的固定钣金和相邻线缆会逐渐淡化，保留可见轮廓，结束后再恢复。开启系统「减少动态效果」会跳过动画。
- 工作台整机已拆开，或上盖未固定且机尾仍有外线连接时，切换到机架会展示独立样机。工作台上的接线和螺钉状态会保留。切回工作台即可继续组装。重置或切换机型会清空进度。
- 画布依据可见区域、屏幕像素比和缩放比例分配像素。移动设备及低显存设备限制在约 1,260 万像素，其他设备约 2,520 万像素，并受 WebGL 硬件上限约束。

## H100 本体拆装

在加速卡详情中点「H100 本体拆装」，或从训练列表直接选择拆卸或安装。演示从已经离机、断电的单卡开始，复用整机上的护盖、挡板、供电座和金手指。拆下来的紧固件分三组收纳。翻开 PCB 后可以对照焊接的供电短线、GPU 封装、四列电感和散热器接触面。退出时恢复进入前的自由探索状态。

外形参考 [NVIDIA H100 PCIe 产品简报](https://www.nvidia.com/content/dam/en-zz/Solutions/gtcs22/data-center/h100/PB-11133-001_v01.pdf)，内部以 [Comino 拆解实拍](https://vengineer.hatenablog.com/entry/2023/07/17/080000) 为依据。尺寸和器件布局按照片估算，拆装顺序、紧固件行程和导热材料仅作结构演示。请勿将此演示作为原厂维修或扭矩指南。

## 前舱、网络与整机拆装

- 整机拆解按 RJ45、双工 LC、DAC 依次展示机尾断线，综合训练在开盖前处理两根 RJ45。回装时对键推入，弹性锁舌自动回位。电源模块也只在拔出时手动解锁。
- NVLink 桥移走后可拆卡。离机后盖好各卡的三只保护盖。点卡上的保护盖或桌面收纳格里的实物，再点一次即可单独取放这一只。复装时先在防静电垫上取下护盖，再将卡插到底。每对 H100 先装齐三片 NVLink 桥，确认对位后再锁紧 PCIe 挡板螺钉，最后接回 16 针供电。
- 机架上方三台交换机各接两条电源线，分接左右 PDU。交换机供电作为固定布线保留。U42 保留 [MQM9700-NS2R](https://networking-docs.nvidia.com/qm97x0hw)，端口朝机柜前侧冷通道，电源朝后侧热通道。[3 米双股 DAC](https://networking-docs.nvidia.com/mcp7y00nxxx800pub/specifications) 从 U42 前侧绕过柜顶，沿机柜后方接到 CX-7，闲置分支封帽固定。
- 更换单只风扇时，按住两侧释放片，从盲插座竖直提出。若仅需够到主板端插头，可以取出挡住手位的风扇，也可以松开四颗侧钉，托稳并微抬风扇架。
- 维护硬盘背板时，先松侧钉、微抬整架，再从下方断开 FAN1–8 主板端。确认八个插头都已脱开后，连同风扇和线座水平移出整架。回装时先托住整架接好主板端，再沿定位销放下并锁紧。仅在整机拆解、线束训练或单独维修线座时继续拆分桌上的总成。风扇结构参考[超微拆解图第 5 节](https://www.supermicro.com/GreenComputing/EPEAT/Product_Disassembly_Instruction_AS-4125GS-TNRT.pdf#page=13)，微抬行程与理线空间为教学示意。
- 前舱短板和八处铆点固定在机箱上。进风网罩分左、中、右三片。选择任一网罩、左右前面板盖、盘笼、背板支架或背板，可逐件操作，也可按组拆装。
- 更换 BT1 纽扣电池或拆装后置 I/O 转接板时，风扇架保持在位。直连版的 44、45 号线不经过 PCIe 扩展子板。阵列卡版只解锁并拔出 J17、J18 卡端，理开插头后取下 S8 阵列卡，保留背板端。装回时先让子板落座并锁定，再取回插头。
- 更换硬盘背板时，抽出 24 个托架，盘体和导风占位件留在架内。移开风扇架，按 44、45 的顺序移出背板数据线。直连版还需移开 41 号线。随后拔下 39、40 号供电线的背板端，主板端留在原位。拔下并收好进风测温线，解除支架两侧和底部固定。把背板连同支架移到工作台，再拆板上四颗螺钉。
- 42 号前面板排线连接 JF1 与 TB826 的 JP1。两个插头可以独立操作。直连版的 41 号 SATA 线经过 JF1 上方，要先让开。整束取放还要留出风扇架通道，阵列卡版要移开横跨 JP1 的 44 号线。长度参考[超微 75 cm CBL-0071L 规格](https://store.supermicro.com/us_en/supermicro-front-control-panel-16-pin-to-16-pin-75cm-cable-cbl-0071l.html)，折返位置、线芯收束和手持姿势为示意。
- 打开「依赖图」选择批次，可查看具体动作的前置和后续步骤。拆下和装回分别计算。整组操作只移动挡路的部件，回装时保留原本就松开的螺钉和拔下的插头。遇到手托子板、插头临时停放等中间状态时，按提示完成当前动作。
- 整机播放先演示一件，再拉远镜头执行同类操作。例如先解锁并抽出一个盘架，再抽出其余 23 个。拆下的零件自动分类放到工作台。S5、S7、S13 的空槽挡板保留在后窗，直连版还保留 S8 挡板，均可单独拆装。单换 S6 的 ConnectX-7 网卡时，GPU 固定横梁留在机箱上。

- PCIe 扩展子板的拆卸顺序参考[超微拆解图第 8 节](https://www.supermicro.com/GreenComputing/EPEAT/Product_Disassembly_Instruction_AS-4125GS-TNRT.pdf#page=15)。先移除上方板卡与接线，松开四颗螺钉、扳起锁柄，整板水平上提并托稳。若只更换 BT1 纽扣电池，断开子板底面的插头即可保留主板端，回装时先托稳子板，再接回底面。若还要取出下方整束线缆，阵列卡版先拔完三只子板底面插头，再拔三只主板插头，按 20、09、10 号依次移出线束。装回时把子板托稳在定位柱正上方，按 10、09、20 号依次布线。先接好三只主板插头，再从板底插紧三只子板插头。直连版只有底面 09 号线。所有接头锁紧后才沿定位柱垂直落板。上提高度与线缆避让路径为教学示意。
- 训练和批量拆装按端演示成组线缆。子板底面线、上方的 16 根 PCIe 信号线、8 组 GPU 供电 Y 线的两支 8 针插头和 39、40 号背板供电线，每次先示范一个接头，同端其余接头同步完成后再换端。单独换背板时，两只主板供电插头留在原位。

背板和面板盖参考超微 [AS-4125GS-TNRT 拆解图第 6 节](https://www.supermicro.com/GreenComputing/EPEAT/Product_Disassembly_Instruction_AS-4125GS-TNRT.pdf#page=13)及[第 13 节](https://www.supermicro.com/GreenComputing/EPEAT/Product_Disassembly_Instruction_AS-4125GS-TNRT.pdf#page=19)。[整机分解图](https://www.supermicro.com/GreenComputing/EPEAT/Product_Disassembly_Instruction_AS-4125GS-TNRT.pdf#page=9)中短板随机箱保留，圆形铆点依据第 4 页实拍建模，原厂未注明铆接工艺。网罩弹片、盘笼固定孔和部分运动路径为教学示意。实际维护以[系统手册](https://www.supermicro.com/manuals/superserver/4U/MNL-2614.pdf)和实机为准。

## 本地构建

使用 Node.js 20 或更新版本。构建只依赖 Node.js 内置模块，无须先安装依赖。

```sh
npm run build
```

用支持 WebGL 2 的浏览器打开生成的 `dist/index.html` 即可离线运行，无须本地服务器。分发时请复制整个 `dist/` 目录，并保留文件夹结构。构建目录由 Git 忽略。

入口页通过相对路径加载独立的三维运行库、应用脚本、样式表、字体、图标和部件缩略图。资源名带内容哈希，更新模型时浏览器可以复用原来的运行库。

## 验证

`npm run check` 会在内存中组装页面并检查脚本语法和模板。运行浏览器测试还需要本机装有 Google Chrome。首次执行 `npm ci` 安装锁定版本的 Playwright Core。

```sh
npm ci
npm test
```

测试会重新构建页面，以断网方式在桌面和手机视口验证分解视图、整机拆装、螺丝盘计数、分批依赖、背板和托架联动、两种存储配线、机架切换、螺丝刀对位及 BT1 安装训练的起始步骤。

构建后执行 `node scripts/check-visibility.mjs`，可在离线副本中逐步检查两种机型的课程和自由操作标记。可用 `WIDTH`、`HEIGHT` 指定视口。这个检查覆盖默认镜头下的操作目标，无法证明所有手动视角和连续动画帧都无遮挡。

## GitHub Pages 发布

源码在 `main` 分支，GitHub Pages 从 `gh-pages` 分支的根目录部署。提交源码并推送到 `main` 后，在已配置 Git 写入权限的本地仓库运行以下命令。

```sh
npm run deploy
```

命令构建当前工作目录，将 `dist/` 中的 `index.html`、`assets/` 和 `.nojekyll` 同步到 `gh-pages` 分支根目录，保留自定义域名等站点配置。构建内容未变时跳过推送。仅推送 `main` 不会更新线上页面。

## 源码位置

| 路径 | 内容 |
| --- | --- |
| [src/template.html](./src/template.html)、[src/styles/](./src/styles/) | 页面骨架和样式 |
| [src/model/](./src/model/) | 机箱、板卡、线缆、托盘、机架模型及部分对应操作 |
| [src/training/](./src/training/) | 训练任务、[逐项动作与依赖图](./src/training/operationgraph.js)、[分组调度](./src/training/groups.js)与紧固件操作 |
| [src/runtime/](./src/runtime/) | 场景、相机、拾取、动画和状态管理 |
| [src/ui/](./src/ui/) | 部件目录、面板、标注、依赖图与缩略图清单 |
| [assets/](./assets/) | WOFF2 字体、SVG 图标和 WebP 部件缩略图 |
| [scripts/build.mjs](./scripts/build.mjs)、[scripts/deploy.mjs](./scripts/deploy.mjs) | 构建与发布 |
| [tests/](./tests/) | 离线流程、动画时序、键盘操作和绘制分辨率测试 |

应用脚本共享一个私有作用域，三维运行库通过 [导出清单](./src/vendor/exports.json) 提供接口。[src/entry.json](./src/entry.json) 决定加载顺序，添加或移动脚本时也要更新它。页面版本取自 [package.json](./package.json)，例如 `10.63.0` 显示为 `v10.63`。

## 第三方资源

- [预打包运行库](./src/vendor/vendor.js) 保留了原页面中的 three.js r180、OrbitControls 与配套代码。[HTML 模板](./src/template.html) 末尾保留 three.js 的 MIT 许可。
- Manrope 和 Noto SC 字体随站点分发。版权声明与 SIL Open Font License 1.1 全文保留在[操作指南源码](./src/ui/ui.js)中，页面的操作指南也可查看。
- [GitHub 标志](./assets/images/github.svg) 取自 [Primer Octicons](https://github.com/primer/octicons)，SVG 文件包含 MIT 许可。
