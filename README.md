# RackLab 硬件拆装实训

以 Supermicro AS-4125GS-TNRT 为教学机型，提供自由拆装、任务训练和机架操作。可以在工作台按部件组拆装，也可以逐一操作螺钉、线缆和卡扣。模型中的部分走线、行程和紧固方式为教学示意，实际维护请核对具体配置与原厂说明。

**[打开在线实训 →](https://thu-scc.github.io/hardware-decomposition/)**

## 使用方式

- 左键拖动旋转视角，右键拖动平移，滚轮缩放。按 1 恢复立体视角。在「单件细看」中按 2 或 3，从进风端或出风端沿鳍片间隙查看。热管、风扇和底座会遮住一部分光线。
- 按住 W/S 沿镜头视线前进或后退，A/D 沿画面向左或向右移动，Q 向下、E 向上。移动方向随镜头转动，可组合按键斜向移动，按住 Shift 可慢速微调。
- 在自由探索中选中一件部件，点「拆下此件」即可按顺序拆下并放到桌上。也可用「逐步操作」逐个松开卡扣或螺钉。点桌上部件会在原地轻抬，点空白处放下，点「装回原位」只装回这一件。遇到遮挡时，先按提示处理关联部件。
- 顶栏「速度」可随时切换 0.25×、0.5×、1× 或 2×，自由探索和训练共用。正常速度 1× 相当于此前的 0.5×。
- 训练中，横梁四颗螺钉、内存两端卡扣、双路光纤等操作各点一次即可。散热器螺钉按编号依次动作，子板整体水平上提后，保持托稳再按 20、09、10 的顺序拆底面线，回装先接下层的 10、09，再接上层的 20，最后才落板。关机、断电和防静电单独确认。自由探索保留单根线和单颗螺钉操作。
- 画布依据可见区域、屏幕像素比和缩放比例分配像素。移动设备及低显存设备限制在约 1,260 万像素，其他设备约 2,520 万像素，并受 WebGL 硬件上限约束。

## H100 本体拆装

在加速卡详情中点「H100 本体拆装」，或从训练列表直接选择拆卸或安装。演示从已经离机、断电的单卡开始，复用整机上的护盖、挡板、供电座和金手指。拆下来的紧固件分三组收纳。翻开 PCB 后可以对照焊接的供电短线、GPU 封装、四列电感和散热器接触面。退出时恢复进入前的自由探索状态。

外形参考 [NVIDIA H100 PCIe 产品简报](https://www.nvidia.com/content/dam/en-zz/Solutions/gtcs22/data-center/h100/PB-11133-001_v01.pdf)，内部以 [Comino 拆解实拍](https://vengineer.hatenablog.com/entry/2023/07/17/080000) 为依据。尺寸和器件布局按照片估算，拆装顺序、紧固件行程和导热材料仅作结构演示。请勿将此演示作为原厂维修或扭矩指南。

## 前舱、网络与整机拆装

- 整机拆解按 RJ45、双工 LC、DAC 依次展示机尾断线，综合训练在开盖前处理两根 RJ45。回装时对键推入，弹性锁舌自动回位。电源模块也只在拔出时手动解锁。
- NVLink 桥移走后可拆卡。离机后盖好各卡的三只保护盖。复装时先在防静电垫上取下护盖，再将卡插入槽内。
- [超微标准配置](https://www.supermicro.com/en/products/system/gpu/4u/as-4125gs-tnrt)提供 4 路前置 NVMe 和 2 路 SATA。[超微 FAQ 37876](https://www.supermicro.com/en/support/faqs/faq.php?faq=37876) 说明使用 S6 和 S8 时要让出原生 NVMe 通道。本例保留 S6 的 ConnectX-7，将另一组通道按 ×8 / ×8 分给 AIOM 和 S8。19 号接 JMCIO-RA1，20 号接 S8 A。
- S8 使用 [MegaRAID 9560-16i](https://www.broadcom.com/products/storage/raid-controllers/megaraid-9560-16i)。44 号线将 J17 接到 00、01 两块 U.2，45 号线将 J18 分给 04–07、08–11 八块 SATA。20、21 两块 SATA 经 41 号线接主板。另 12 位为带导风占位件的空托架。两种协议的盘分组使用。
- 这是教学改线方案。上述具体的通道拆分、线束针脚、背板边带信号及固件组合尚未经实机验证，不能据此直接配线采购。

- 前舱短板和八处铆点固定在机箱上。进风网罩分左、中、右三片。选择任一网罩、左右前面板盖、盘笼、背板支架或背板，可逐件操作，也可按组拆装。
- “更换硬盘背板”会将 24 个托架整架抽出，盘体和导风占位件随架保留。移开风扇架、44 号 U.2 线、45 号 SATA 分线和 41 号主板直连线，拔下 39、40 号供电线的背板端，主板端留在原位。解除支架两侧和底部固定后，把背板连同支架移到工作台，卸下板上四颗螺钉。
- 整机拆装按依赖图逐组播放。镜头先对准示范件，完成一次操作后再拉远，其余同组部件一起动作。比如先解锁并抽出一个盘架，再抽出另外 23 个。拆下的零件自动分类放到工作台。H100 的供电、固定螺钉、拔卡和补位挡板仍按顺序处理。S5、S7、S13 的三块空槽挡板保留在后窗，可单独拆装。单换 S6 的 ConnectX-7 网卡时，GPU 固定横梁留在机箱上。可直接跳到指定装配状态。托架抽出后，U.2 的两枚侧扣和 SATA 的四颗底部螺钉分别示范。

- PCIe 扩展子板的拆卸顺序参考[超微拆解图第 8 节](https://www.supermicro.com/GreenComputing/EPEAT/Product_Disassembly_Instruction_AS-4125GS-TNRT.pdf#page=15)。先移除上方板卡与接线，松开四颗螺钉、扳起锁柄，整板保持水平向上提，托稳再拔底面线。上提高度与线缆避让路径为教学示意。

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

测试会重新构建页面，以断网方式在桌面和手机视口验证分解视图、整机拆装、螺丝盘计数、分批依赖、背板和托架联动、两类空托架的占位件及 BT1 安装训练的起始步骤。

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
| [src/training/](./src/training/) | 训练任务、依赖关系、部件动作和紧固件操作 |
| [src/runtime/](./src/runtime/) | 场景、相机、拾取、动画和状态管理 |
| [src/ui/](./src/ui/) | 部件目录、面板、标注、依赖图与缩略图清单 |
| [assets/](./assets/) | WOFF2 字体、SVG 图标和 WebP 部件缩略图 |
| [scripts/build.mjs](./scripts/build.mjs)、[scripts/deploy.mjs](./scripts/deploy.mjs) | 构建与发布 |
| [tests/](./tests/) | 离线流程、动画时序、键盘操作和绘制分辨率测试 |

应用脚本共享一个私有作用域，三维运行库通过 [导出清单](./src/vendor/exports.json) 提供接口。[src/entry.json](./src/entry.json) 决定加载顺序，添加或移动脚本时也要更新它。页面版本取自 [package.json](./package.json)，例如 `10.54.0` 显示为 `v10.54`。

## 第三方资源

- [预打包运行库](./src/vendor/vendor.js) 保留了原页面中的 three.js r180、OrbitControls 与配套代码。[HTML 模板](./src/template.html) 末尾保留 three.js 的 MIT 许可。
- Manrope 和 Noto SC 字体随站点分发。版权声明与 SIL Open Font License 1.1 全文保留在[操作指南源码](./src/ui/ui.js)中，页面的操作指南也可查看。
- [GitHub 标志](./assets/images/github.svg) 取自 [Primer Octicons](https://github.com/primer/octicons)，SVG 文件包含 MIT 许可。
