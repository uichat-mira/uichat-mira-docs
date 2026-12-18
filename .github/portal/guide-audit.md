# WEB-004 · 逐页核对清单

基线为 [prod 4770b269](https://github.com/uichat-mira/uichat-mira-docs/tree/4770b269b13881d1e9a9ce90533677dfb68f18bc) 中的 41 页，加上 [dev 906bef23](https://github.com/uichat-mira/uichat-mira-docs/tree/906bef235d43613c7df23ff18656ce8a99d8fbf4) 新增的手机远程访问指南。按 `src/pages/` 相对路径核对共 42 页。38 页更新，4 页历史评测原样保留。Mobile 产品落地页是单独渲染的公共页面。视觉手册另有 12 份源文件，合成 4 个阅读地址。修正了视觉示例重复的一级标题和低对比度文字，说明色板与实用色的区别。18 个仅供展示的空链接已去掉跳转，邮箱样例为只读，未添加账号或销售流程。

| 分组 | 数量 | 核对记录 |
| --- | ---: | --- |
| 版本与产品地图、手机和云 | 6 | [逐页差异和版本来源](versions.md) · [手机与 Host 联通](mobile-verify.md) · [企业集成实测](media/README.md) |
| 接入商、知识和评测 | 8 | [逐页差异和两种知识流程](models.md) · [首次配置、回复与重启回读](first-chat.md) |
| 智能体、工具、运行时与对话 | 12 | [逐页差异和测试边界](runtime.md) · [定向测试文件与通过数](runtime-tests.csv) |
| 定义、产品原则、导航 | 7 | 下表 |
| 工程 | 5 | 下表 |
| 冻结评测 | 4 | 下表 |

## 组织、文档和工程

下表的发布版指 [Desktop v0.107.1 标签源码](https://github.com/uichat-mira/mira-desktop/tree/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4)，开发版指 [Desktop 4c54b55](https://github.com/uichat-mira/mira-desktop/tree/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d)。菜单名按中文界面核对。手机上的入口另按 [Mobile v0.5.2](https://github.com/uichat-mira/mira-mobile/tree/af0420e12b9681e87d845f34a2f0eda03ef67889) 与 [开发版 04f3067](https://github.com/uichat-mira/mira-mobile/tree/04f3067784d9aa1d00c6471de13f62c4f113be62) 区分。

| 路径 | 理由和处理 | 核查依据 |
| --- | --- | --- |
| `guide/about/origin.md` | 区分开放组织与旗舰产品，保留「UIChat Mira 是什么」标题及现有生产探针文本。补充平台选择与 OMM 规划 | 创始人专项共识、[组织项目](organization.md)、[产品地图](../../src/pages/guide/about/product-map.md) |
| `guide/about/author.md` | 保留原始署名，补充人类维护者、AI 撰稿人与可追溯贡献。旧稿字段不表示本轮已获审定 | [作者资料](../../src/content/authors.ts)、[Mobile PR #474](https://github.com/uichat-mira/mira-mobile/pull/474)、文章原文和历史署名 |
| `guide/about/product-about.md` | 区分元数据和版本标签，说明预览备用值、检查失败和下载条件 | 两版 `desktop/src/features/{About,Help/About}/` 的 `index.tsx`、`githubUpdate.ts`、`BaseInformationPanel.tsx` 和测试 |
| `guide/philosophy/local-first.md` | 用实际数据流说明本机、模型服务、手机和中继。去除日志、凭据和清理的绝对保证 | [手机回连](mobile-verify.md)、两版企业微信日志、开发版 `server/src/atlas/model-config.ts` |
| `guide/philosophy/controlled-agency.md` | 旧技能专用委派与新单层子任务分开，补充审批和触界策略 | 开发版 `server/src/agent/durable-runtime/approval-gate.ts`、`server/src/tools/core/permissions.ts` 和[运行时复测](runtime.md) |
| `guide/philosophy/evidence.md` | 用任务核验示例取代过期 Planner 流程，区分运行结束和完成用户目标 | 开发版 `server/src/agent/durable-runtime/candidate.ts`、[检索与原文回读](first-chat/atlas.json) |
| `guide/sitemap.md` | 导航覆盖组织、全部指南与 API、视觉手册、归档和订阅。分开首次使用与技术说明 | [频道目录](../../src/portal/catalog.ts)、站点源码清单和双路径静态页面 |
| `api/engineering/repository.md` | 沿用 [#289](https://github.com/uichat-mira/uichat-mira-docs/pull/289) 对工程索引退役的修正，补充两版目录与排查路径 | 两版的 `pnpm-workspace.yaml`、`desktop/src/features/`、`server/src/routes/`、`packages/` 和 `docs/README.md` |
| `api/engineering/development.md` | 正式标签分平台启动，开发版用统一入口。解释按模块测试、报告和原生环境限制 | 两份根 `package.json`、开发版 [README](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/README.md#L39-L59) |
| `api/engineering/development-console.md` | 按实际四个标签页介绍日志、数据库和报告，旧图注明历史，撤下多余入口 | 两版 `desktop/src/features/{Development,Help/Development}` 及 `AppNavigationRail` 测试 |
| `api/engineering/docs-system.md` | 校准公共站与工程文档分工、Folio、路径及双构建步骤 | [验证工作流](../workflows/validate-docs.yml)、[构建脚本](../../package.json)、[静态路由](../../folio-static.ts) |
| `api/engineering/comic-image-pipeline.md` | 修复 pnpm 11 会误吞目录的示例与 CLI 帮助，区分本地哈希与 R2 大小比对，去掉无依据的现用阅读器表述 | [图片管线](../../scripts/comic-pipeline/)。临时 4 页样本声明第 3 页缺页，实际 inspect、build、verify 与 publish --plan 通过。未执行外部发布 |

## 历史评测

四页和[公开数据](../../src/data/agent-core-benchmark/core-v0.1.json)与 prod、dev 字节一致。[生成器](../../scripts/generate-agent-core-benchmark-pages.mjs)的检查模式和[静态投影检查](../../scripts/verify-agent-core-benchmark-static.mjs)分别验证源文件与构建输出。

| 路径 | 保留理由 |
| --- | --- |
| `guide/benchmark/index.md` | 保留 Core v0.1 的范围、版本与权威来源 |
| `guide/benchmark/cases.md` | 25 个冻结案例，17 题自动计分、8 题诊断。保留原片段链接 |
| `guide/benchmark/method.md` | 保留重复次数、可比性、计时、失败规则和评判方法 |
| `guide/benchmark/results.md` | 保留 2026-10-04 结果与 ADV-02 观测缺口，不推断开发版成绩 |

## 交叉复核

- 运行环境为 Linux x64 和 Node 26.13.1。两份 Desktop 源码在各自 `desktop/` 下用 Vitest 对照关于页、开发页与导航。发布标签 9 文件 37 例，开发版 10 文件 43 例，全部通过。没有启动原生安装包。
- 版本归属以发布资产和标签提交核对。导出时，正式版会从同一数据库取得全部模型连接及明文密钥。删除知识库可能级联影响关联会话。两项风险已在操作说明中提示。
- 已核对 MCP 继承环境、凭据重存和超时重试，企业微信长连接停止与日志，开发版知屿共用资料目录、独立 MCP 进程授权及 Pi Durable 独立记录。相关结论根据实现及已有测试给出，未在真实资料上执行破坏性操作。
- 按 [WEB-001 的迁移依据](folio.md)保留已有片段。更名的章节通过[精确映射](../../src/content/document-fragments.ts)定位。博客与两个部署路径的核对另列于联合验证记录。
