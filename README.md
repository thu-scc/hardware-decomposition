# RackLab 硬件拆装实训

以 Supermicro AS-4125GS-TNRT 为教学机型，提供自由拆装、任务训练和机架操作。可以在工作台按部件组拆装，也可以逐一操作螺钉、线缆和卡扣。模型中的部分走线、行程和紧固方式为教学示意，实际维护请核对具体配置与原厂说明。

## 离线运行

在本地浏览器中打开 [supermicro-training.html](./supermicro-training.html)。单文件已包含三维运行库、模型、字体和缩略图，无须本地服务器。需要浏览器支持 WebGL 2。

## 开发与验证

使用 Node.js 20 或更新版本。仅构建和检查单文件时可以直接用 Node.js，不需要安装依赖。

```sh
npm run build
npm run check
```

修改源码后运行 `npm run build`，将更新后的 HTML 与源码一并提交，方便直接下载。检查命令会验证脚本语法，并在内存中重建页面，逐字节比较仓库中的 HTML。检查不会改写文件。

运行浏览器测试还需要本机装有 Google Chrome。首次执行 `npm ci` 安装锁定版本的 Playwright Core。

```sh
npm ci
npm test
```

测试以断网方式打开本地 HTML，覆盖桌面和手机视口、整机拆装、螺丝盘数、BT1 依赖关系及安装训练开头的步骤。

## 源码位置

| 路径 | 内容 |
| --- | --- |
| [src/template.html](./src/template.html)、[src/styles/](./src/styles/) | 页面骨架和样式 |
| [src/model/](./src/model/) | 机箱、板卡、线缆、托盘、机架模型及部分对应操作 |
| [src/training/](./src/training/) | 训练任务、依赖关系、部件动作和紧固件操作 |
| [src/runtime/](./src/runtime/) | 场景、相机、拾取、动画和状态管理 |
| [src/ui/](./src/ui/) | 部件目录、面板、标注、依赖图与缩略图清单 |
| [assets/](./assets/) | WOFF2 字体和 WebP 部件缩略图 |
| [scripts/build.mjs](./scripts/build.mjs) | 组装离线 HTML |
| [tests/offline.test.mjs](./tests/offline.test.mjs) | 离线冒烟测试 |

当前各脚本共享一个模块作用域。[src/entry.json](./src/entry.json) 决定加载顺序，添加或移动脚本时也要更新它。页面版本取自 [package.json](./package.json)，例如 `10.52.0` 显示为 `v10.52`。

## 第三方资源

- [预打包运行库](./src/vendor/vendor.js) 保留了原页面中的 three.js r180、OrbitControls 与配套代码。[HTML 模板](./src/template.html) 末尾保留 three.js 的 MIT 许可。
- Manrope 和 Noto SC 字体随页面嵌入。版权声明与 SIL Open Font License 1.1 全文保留在 [操作指南源码](./src/ui/ui.js) 和离线 HTML 内。
