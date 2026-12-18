# WEB-005 · 联合验证与交接

[联审说明](../README.md) · [截图](../screens/README.md) · [发布与回退](../release.md)

2026-12-17 UTC。候选代码 [3bfe507ad8d11441d22c0c5ae571c6ac5b17748e](https://github.com/uichat-mira/uichat-mira-docs/tree/3bfe507ad8d11441d22c0c5ae571c6ac5b17748e) 从 Git 独立导出。验证材料最后单独提交。按创始人指示结束扩展测试。所有结论均以已经取得的证据为限。

## 构建和代码卫生

| 记录 | 已完成的检查 |
| --- | --- |
| [安装与检查](checks.txt) | Node 22.24.0、pnpm 11.5.2 冻结安装，Folio 0.5.0、vite-plugin-pwa 2.0.0。TypeScript 构建及两个项目未使用变量和参数检查通过。漫画流程本地样例、时效语义 3 项、开发快照、Folio 18 项及 146 个内容路由、Benchmark 均通过。漫画流程记录中的 R2 命令仅为样例计划 |
| [Cloudflare 根路径](build-root.txt) · [GitHub Pages 子路径](build-pages.txt) | 各自验证 159 个规范页面与 404、12,770 次站内引用、4,685 个片段引用、48 个资源目标。检查 canonical、JSON-LD、sitemap、robots、重定向、归档和 Feed。两份构建均通过各自的静态和浏览器检查 |
| [分发与预览](delivery.txt) | 两种构建保留工作流依赖的首页与指南文字，未写入生产标记。预览端口 17 个 HTTP 响应与候选文件逐字节一致。发布工作流、环境约定未改 |
| [安全公告](dependencies.json) | 在原有兼容范围更新 Vite、React Router、Mermaid、Sharp 和受影响的间接依赖。高危与严重项降为 0。当前全量与生产依赖均余 4 个中危、1 个低危，涉及 Workbox 构建链的 glob、minimatch 与 Mermaid 的 KaTeX。修复版本跨主版本，留给依赖维护者评估。沿用受信仓库内容与构建配置的边界 |

站点改用共享目录、分页、署名和元数据，清除旧首页、独立 Mobile 布局、旧下载增强器与重复样式。保留无脚本阅读、历史 URL、订阅和离线访问所需的适配。见 [Folio 分工](../../FOLIO-ALIGNMENT.md)。

## 浏览器与内容

[浏览器记录](browser.json)中各组采用不同口径。页面遍历和无障碍扫描均包含同一个 404 场景，不能把重复访问累加为页面数。

- Chromium 156 在 320、390、820、1024、1440 像素共六组遍历，每组 160 次访问。覆盖浅色、深色及禁用脚本，无横向溢出、重复 ID、标题或元数据漂移。另比较每个基址 164 个静态和交互场景，目录、分页和文章链接顺序均一致。
- [仓库浏览器测试](../../../scripts/browser/verify.mjs)在每个基址以 1440、390、320 像素验证首次对话指南、手机独立、手机回连、生态入口、工程案例到 PR 和旧博客地址。包含键盘与触控、菜单切换与回焦、搜索、主题记忆、归档返回、下载服务不可用、真实 404 与安装后离线阅读。
- Chromium 156、Firefox 162、WebKit 27.2 在两种基址和两种宽度共 12 组，每组 13 个界面状态通过。45 次宽度往返中，40 次产生桌面断点事件，抽屉均已关闭。另 5 次 WebKit 在一帧内连续变化未发出桌面事件，保留原抽屉，Escape 可关闭。手机均为浏览器触摸或窄视口模拟。
- axe-core 4.14.1 按 WCAG 2.0、2.1 A 与 AA 和 2.2 AA 标签执行六组共 960 次扫描，未报告自动判定违规。自动工具未能断定部分色彩和标题链接名称，另取桌面、手机各 14 页查看。补足博客分类分组，移除覆盖 Folio 正文链接的全局样式。抽查聚焦的井号、行内代码链接和分类按钮。未做完整读屏认证。
- 两种路径各用本地旧 dev 和旧 prod 构建升级缓存，共四次自动重载并离线打开指南。每条路径另验证九个带查询参数等离线地址。模拟阅读模块失败时，直接进入模型设置仍有正文、155 个链接与重试入口。两套构建各解码 51 个图像文件和 3 个嵌入图。另检查 Mermaid 12 个渲染状态。
- [历史汇总](history.json)及[逐篇对照](articles.csv)覆盖 92 篇、32 篇合署、10 页归档、804 个标题、814 个正文标识与 391 个代码块。修正 5 篇页面合署显示，原始文章未改。订阅与对应 prod 本地构建逐字节一致。24 条站内和 [31 条迁出地址](moved.csv)在两种基址、开启与关闭脚本下核对。46 个文档阅读页的 877 个历史锚点分别对照静态和交互输出。20 次直接跳转中标题均未被吸顶栏遮挡。
- [站外审计](../external-links.md)记录 1,204 个地址和核验方式。[压缩清单](external-links.json.gz)包含引用位置，[待处理表](legacy-external.csv)列出 28 项旧引用。另见[联网版本查询](releases.json)和[安装包大小及 SHA-256](packages.csv)。门户使用的十二条直链均匹配。清单中额外的旧 R2 开发包不匹配，门户未采用。

## 首屏与保留项

[已有冷加载记录](performance.json)来自本地 gzip 根路径构建。Chromium 模拟延迟 70 毫秒、下载每秒 1,000,000 字节，拦截站外请求并禁用 Service Worker。每种宽度三次取中位数。下表是开发基线与阅读器拆分阶段的对比，未在最终提交重新计时，不能据此承诺线上速度。

| 视口 | 传输字节，原版 → 拆分后 | JS 字节 | LCP 毫秒 | CLS |
| --- | ---: | ---: | ---: | ---: |
| 1440 | 1,830,967 → 522,479 | 839,884 → 190,104 | 2180 → 760 | 0.0315 → 0.0006 |
| 390 | 1,830,967 → 521,090 | 839,884 → 190,104 | 2088 → 536 | 0 → 0 |

最终根路径构建日志仍有 Vite 大块警告。入口压缩约 189 kB，按需阅读模块压缩约 657 kB。PWA 为离线阅读预缓存 248 项，根路径约 10,281 KiB，子路径约 10,443 KiB。预缓存与上述未启用 Service Worker 的首屏口径不同。

## 复查命令

以下命令在候选源码目录执行。浏览器命令需要 Playwright Chromium 或以 `CHROMIUM_PATH` 指向现有 Chromium。开发快照另以 `MIRA_SOURCE_ROOT` 及 `MIRA_SOURCE_PACKAGE` 指向已核实的 Desktop dev 源码与 package.json。

```sh
pnpm install --frozen-lockfile
pnpm exec tsc -b --force
pnpm exec tsc -p tsconfig.json --noUnusedLocals --noUnusedParameters
pnpm exec tsc -p tsconfig.node.json --noEmit --noUnusedLocals --noUnusedParameters
pnpm run comic:test
node --test scripts/verify-current-status.test.mjs
pnpm run verify:current-status
pnpm run verify:folio
pnpm run verify:benchmark
CF_PAGES=1 pnpm run build
EXPECTED_BASE='' pnpm run verify:static-output
EXPECTED_BASE='' pnpm run verify:feed
EXPECTED_BASE='' pnpm run verify:browser
pnpm run build:github-pages
EXPECTED_BASE=uichat-mira-docs pnpm run verify:static-output
EXPECTED_BASE=uichat-mira-docs pnpm run verify:feed
EXPECTED_BASE=uichat-mira-docs pnpm run verify:browser
```

专项横向对比、性能、外站和产品实测来自本轮独立记录，不属于上述仓库命令的默认覆盖。站内截图均可直接打开。另附的离线图集在 Firefox 自动化中未取得“保存图片”的下载事件，该辅助文件的保存功能留待验收。未进行线上晋级或创始人代审。
