# RackLab 硬件拆装实训

以 Supermicro AS-4125GS-TNRT 为教学机型，提供自由拆装、任务训练和机架操作。可以在工作台按部件组拆装，也可以逐一操作螺钉、线缆和卡扣。模型中的部分走线、行程和紧固方式为教学示意，实际维护请核对具体配置与原厂说明。

**[打开在线实训 →](https://thu-scc.github.io/hardware-decomposition/)**

## 前舱拆装

- 在部件清单中选择前舱短罩板、进风网罩、左右前面板盖、盘笼、背板支架或背板，可逐件操作，也可按组拆装。
- “更换硬盘背板”会将 24 个托架整架抽出，盘体和导风占位件随架保留。移开风扇架和相应线束后，先解除支架两侧和底部固定，再把背板连同支架移到工作台，卸下板上四颗螺钉。
- 整机拆装按依赖图分批播放，同一批最多两组。托架和内存等大组再分段移动。可选择 0.25×、0.5×、1× 或 2×，也可直接跳到指定装配状态。

背板和面板盖参考超微 [AS-4125GS-TNRT 拆解图第 6 节](https://www.supermicro.com/GreenComputing/EPEAT/Product_Disassembly_Instruction_AS-4125GS-TNRT.pdf#page=13)及[第 13 节](https://www.supermicro.com/GreenComputing/EPEAT/Product_Disassembly_Instruction_AS-4125GS-TNRT.pdf#page=19)。短罩紧固件、进风网罩弹片、盘笼固定孔和部分运动路径为教学示意。实际维护以[系统手册](https://www.supermicro.com/manuals/superserver/4U/MNL-2614.pdf)和实机为准。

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
| [tests/offline.test.mjs](./tests/offline.test.mjs) | 离线冒烟测试 |

应用脚本共享一个私有作用域，三维运行库通过 [导出清单](./src/vendor/exports.json) 提供接口。[src/entry.json](./src/entry.json) 决定加载顺序，添加或移动脚本时也要更新它。页面版本取自 [package.json](./package.json)，例如 `10.53.0` 显示为 `v10.53`。

## 第三方资源

- [预打包运行库](./src/vendor/vendor.js) 保留了原页面中的 three.js r180、OrbitControls 与配套代码。[HTML 模板](./src/template.html) 末尾保留 three.js 的 MIT 许可。
- Manrope 和 Noto SC 字体随站点分发。版权声明与 SIL Open Font License 1.1 全文保留在[操作指南源码](./src/ui/ui.js)中，页面的操作指南也可查看。
- [GitHub 标志](./assets/images/github.svg) 取自 [Primer Octicons](https://github.com/primer/octicons)，SVG 文件包含 MIT 许可。
