# UIChat Mira 官网联合审查

2026-12-17 · 唯一工作分支 `feat/mira-portal-redesign` · [变更范围](https://github.com/uichat-mira/uichat-mira-docs/compare/906bef235d43613c7df23ff18656ce8a99d8fbf4...3bfe507ad8d11441d22c0c5ae571c6ac5b17748e)

以远程 [dev 906bef23](https://github.com/uichat-mira/uichat-mira-docs/tree/906bef235d43613c7df23ff18656ce8a99d8fbf4) 为基线。可运行候选为 [`3bfe507ad8d11441d22c0c5ae571c6ac5b17748e`](https://github.com/uichat-mira/uichat-mira-docs/tree/3bfe507ad8d11441d22c0c5ae571c6ac5b17748e)。其后仅在 `.github/portal/` 归档联审材料。以下结论限于工作分支。创始人视觉审定、正式代码评审、环境晋级与生产验收均待办。

[查看桌面、手机及深色截图](screens/README.md)　·　[查看验证命令和结果](verification/README.md)　·　[查看发布与回退检查单](release.md)

[![官网桌面首屏](screens/first-1440.webp)](screens/home-1440-light.webp)

## 五张任务卡

| 任务 | 分支内结果 | 证据 |
| --- | --- | --- |
| [WEB-001 · #217](https://github.com/uichat-mira/uichat-mira-docs/issues/217) | 核实 npm 正式包与锁文件。沿用 dev 精确锁定的 Folio 0.5.0，匹配 PWA peer 依赖。原卡的 0.1.0 为首发时目标。验证两种部署基址、历史跳转、离线阅读与旧缓存升级。生产迁移保留待验 | [版本、Registry 与路由](folio.md) · [Folio 与站点的职责](../FOLIO-ALIGNMENT.md) |
| [WEB-002 · #301](https://github.com/uichat-mira/uichat-mira-docs/issues/301) | 先保存了可独立运行的[原型提交 f6cbb35](https://github.com/uichat-mira/uichat-mira-docs/tree/f6cbb35954c6d572c5ad0bb05fba8fd29c0c9042)，含五个篇章、两幅插画、桌面菜单与移动抽屉。按创始人的专项授权继续完成候选实现。Tomz 尚未审定 | [恢复方式、路由和素材](prototype/README.md) · [候选截图](screens/README.md) |
| [WEB-003 · #302](https://github.com/uichat-mira/uichat-mira-docs/issues/302) | 首页、旗舰、Mobile、六项开放生态、工程体系、创造、博客、文档和关于共用导航。以 Mobile #366 到 PR #367、补测与 Android 发布讲解交付。烤派与规划中的 Oh My Mira! 分开。门户无需登录 | [24 个公开仓库与贡献依据](organization.md) · [工程案例](case.md) · [下载核验](downloads.md) |
| [WEB-004 · #303](https://github.com/uichat-mira/uichat-mira-docs/issues/303) | 对照正式标签和开发源码核对 42 页指南及 API，更新 38 页，冻结 4 页 Benchmark。保留 92 篇博客全部源文、署名、日期、归档与订阅。修复三处损坏媒体，并保留原始字节 | [逐页清单](guide-audit.md) · [模型与知屿](models.md) · [Pi、UChat、触界和 MCP](runtime.md) · [版本与云服务](versions.md) · [媒体](media/README.md) |
| [WEB-005 · #304](https://github.com/uichat-mira/uichat-mira-docs/issues/304) | 清除重复布局与旧入口，拆分阅读模块。两种构建的静态、浏览器与历史对比通过。核查下载文件、站外引用、依赖风险与缓存。保留两站线上复验和回退记录待办 | [实测范围和限制](verification/README.md) · [外链情况](external-links.md) · [发布与回退](release.md) |

## 建议审查顺序

1. **创始人**　先看[桌面首页](screens/home-1440-light.webp)和[手机首页](screens/home-390-light.webp)，再看[夜间模式](screens/home-390-dark.webp)、[菜单](screens/mega-1440.webp)和[抽屉](screens/drawer-390.webp)。重点审定组织与旗舰产品的表达、插画与留白、六个项目的独立识别、关于页署名及公平劳动声明。
2. **技术负责人**　从下载入口选定产品版本，按[首次对话](first-chat.md)和[手机独立使用与回连](mobile-verify.md)复核指南。Desktop 正式版和开发版均通过实际渲染层、Fastify 及本地模型取得回复。两版 Mobile 客户端代码完成直连配对、同一会话续聊、授权不足与撤销测试。未安装发行包或用原生手机、生产账号和公网中继实测。
3. **双方共同确认**　[工程案例](case.md)区分了牛马施工、维护者补测、审查员建议和最终决策。阅读[历史链接清单](verification/legacy-external.csv)与[分发文件摘要](verification/packages.csv)时，请区分官网可控范围和上游现状。

## 需要保留的边界

- 本轮新增的 182 个站外地址均有核验依据。旧文有 28 个原始外链失效、锚点迁移或受访问条件影响。原文保留，在正文外提供可核实的替代资料。[逐类说明](external-links.md)
- 官网引用的 12 个安装包地址均整包比对通过。R2 上另有旧版 Mobile 开发 APK 和过期元数据，未用作对应下载入口。大版本依赖升级仍需评估，当前审计有 4 个中危和 1 个低危项，Vite 仍提示大块资源。[依赖与加载](verification/README.md)
- 本次没有创建 PR、合入环境分支、改动发布工作流、部署或关闭任务卡。后续按[环境约定](../ENVIRONMENT.md)和[联审检查单](release.md)建立受信任务关联并执行审查。两站线上 HTTP、实际部署版本、订阅、缓存、回退锚点等需在另行授权后记录。
