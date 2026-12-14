---
title: 当前实现快照
description: 以已核验的 Desktop 和 Mobile dev 提交为准，区分开发实现、生产分支与正式发布。
group: 现状与方向
order: 17
sourceBranch: dev
sourceVersion: 0.107.1
sourceCommit: 8ef82846cb3ba00d8f8fb9af0448e96520ff051d
verifiedAt: 2026-12-03
---

# 当前实现快照

> Desktop 快照于 2026 年 12 月 3 日核对；Mobile 版本与 Android 附件说明于 12 月 9 日补核。开发分支源码、开发渠道安装包、正式发布和真机验收分别记录。

## 版本与定位

Mira 仍以桌面端、本地优先、多 Provider 为核心定位。桌面端既能独立使用，也可以作为手机连接的 Host。手机端还可以配置自己的模型，不要求桌面在线。

Desktop dev 当前根包版本为 `0.107.1`。虽然 prod 和正式 Release 的版本号也都是 `0.107.1`，它们与 dev 不是同一提交；例如，下文的桌面模块退役是 dev 源码事实，不能据此推断旧安装包已移除这些模块。

| 产品 | 本页核对的 dev | 核对到的 prod 源码 | 正式下载 |
| --- | --- | --- | --- |
| Desktop | [0.107.1 · 8ef8284](https://github.com/uichat-mira/mira-desktop/tree/8ef82846cb3ba00d8f8fb9af0448e96520ff051d) | [0.107.1 · 22857da](https://github.com/uichat-mira/mira-desktop/tree/22857da515e687e77f7abc07fc3435b9365c3109) | [v0.107.1](https://github.com/uichat-mira/mira-desktop/releases/tag/v0.107.1)，Windows 与两种 macOS 架构 |
| Mobile | [0.5.7 · 8a06c93](https://github.com/uichat-mira/mira-mobile/tree/8a06c93acb4452879bf878d5e5c3fbf84186a746) | [0.5.2 · af0420e](https://github.com/uichat-mira/mira-mobile/tree/af0420e12b9681e87d845f34a2f0eda03ef67889) | [v0.5.2](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.2)，Android APK；该 Release 未附 iOS 安装包 |

**Android 附件（Mobile dev）**：输入框的「+」菜单中，「图片」改走系统图库，「文件」通过系统文件选择器打开，仍只接受支持的文本文件（[Mobile #470](https://github.com/uichat-mira/mira-mobile/pull/470)）。[v0.5.5-dev](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.5-dev) 有选中普通照片后无法读取的缺陷；0.5.6-dev 修正图像解码（[Mobile #472](https://github.com/uichat-mira/mira-mobile/pull/472)）。[v0.5.7-dev](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.7-dev) 另修复本地会话里已发图片不显示、重开会话也看不到的问题（[Mobile #474](https://github.com/uichat-mira/mira-mobile/pull/474)）。后者只涉及本地会话的发送记录，不改变远端会话的附件规则。两项均已打入 0.5.7-dev Android APK，尚无这版的 Android 真机验收记录，不代表正式安装包已包含修复。

Mira ID 和狐邮是单独部署的服务。它们的源码分支或客户端提交不能证明某个线上环境已经部署、邮件账号已经连上或端到端调用成功。

## 已有产品域

- **桌面**：聊天、模型设置、知识库与评测、角色、工具与扩展、远程访问、淬行，以及有各自运行时的微应用。
- **手机**：Local Provider 和 Remote Host 是两条不同的使用路径。[Mira Mobile](/guide/about/mobile) 有简要使用说明。Local Provider 路径可运行前台 Pi Core Agent；Remote Host 路径消费桌面会话和 Host 已授权的能力。
- **Mira ID**：负责云账号、设备会话和应用服务授权；它不替用户配置模型凭据、邮箱或本地工作空间。
- **狐邮**：是独立的云端邮件服务和 MCP Server，不是桌面旧版邮件中心改名。客户端看见服务，不意味着它已取得邮箱权限。

## Chat、导航与 Workspace 当前快照

Desktop dev 的聊天、扩展、远程访问和淬行在主导航中各有入口：

- 全局 Navigation Rail 承担应用级导航；
- 知识库、评测、开发、关于仍有独立页面；连接器与能力页统一从「扩展」进入；
- Chat 继续作为主要交互入口，但不再承担所有产品域的导航职责。
- [Desktop #532 / #533](https://github.com/uichat-mira/mira-desktop/pull/533) 引入按聊天线程切换的右侧标签页工作区。它不是已退役的 Dashboard，也不自动把标签页内容提供给 Agent。

新 Conversation 的 Welcome draft 当前默认：

```text
agentEnabled = true
```

因此：

- 新对话首次发送默认进入 Agent Runtime；
- 主发送按钮仍表达普通“发送”，不再要求用户先理解一个额外的 Agent 模式；
- Agent 开关暂时保留为历史 Normal / RAG 路径的兼容退路；
- 关闭后 UI 显式标记为“兼容 Chat”；
- 已有 Thread 保留自己持久化的 `agentEnabled`，不会被 Welcome 默认值改写。

Agent 的 Workspace 所有权现在只有一套主合同：

```text
显式 thread.workspaceId
→ ChatWorkspace.rootPath

没有显式 workspaceId
→ deterministic private per-conversation workspace
→ AgentRun.runtimeInput.workspaceRoot
```

其中：

- 未显式选择 Workspace 的 Agent 不再自动绑定共享 `Mira BASE`；
- private workspace 不进入 Workspace picker、列表或侧栏分组；
- `conversation-workdirs` 只保留为兼容既有本地文件的物理目录名，不再对应独立数据库 / runtime identity；
- 一个 AgentRun 只冻结一个 `workspaceRoot`；
- approval resume 复用该 Run 创建时冻结的 `workspaceRoot`；
- Artifact 固化创建时的 `sourceRootPath + sourceRelativePath`，不会跟随 Thread 后续切换 Workspace 重解释。

详细合同见主仓库的 `docs/CHAT_CURRENT_TRUTH.md` 与 `docs/chat/workspace.md`。


## Provider 与模型当前快照

当前对象链：

```text
Provider Template
→ Provider Connection
→ Provider Model Cache
→ Model Role Binding
→ Provider Resolution
→ Protocol Adapter
→ Invocation / Observation
```

当前 Provider Template 包括：

- Ollama；
- LM Studio；
- OpenAI；
- Google Gemini；
- Cloudflare；
- 火山引擎；
- 火山 Code Plan；
- 火山 Agent Plan；
- 可创建多个实例的自定义 OpenAI-compatible Connection。

模型设置总览当前主要管理六个角色：

```text
llm
task
agentTask
evaluation
embedding
rerank
```

当前成立的行为：

- 模型目录可以通过 Ollama、OpenAI-compatible、Cloudflare 或 Ark Plan adapter 同步；
- 不在同步目录中的 model id 可以手工绑定；
- `agentTask` 未显式绑定时，Runtime 回退到 `task`；
- Chat 使用 Ollama native 或 OpenAI-compatible adapter；
- 远程 Embedding 使用 Ollama、Cloudflare 或 OpenAI-compatible adapter；
- Rerank 必须由 Template 显式声明，不能从 Chat 兼容推断；
- `evaluation` role 当前用于从 Knowledge Base Chunk 生成评测包样本，不承担 Run Judge；
- dev 已移除随应用内置的 ONNX/WASM Embedding 和 Rerank。通过 Provider 配置这两种模型角色；用户自己运行的 Ollama 仍属于 Provider 连接；
- Model Call Observation 已能记录 Provider、协议、endpoint、模型、参数、请求摘要和耗时；
- 模型设置支持 Connection、凭据、角色绑定和参数的导入导出。

首次配置完成标准是：主模型绑定后，在新 Chat 中收到一条真实模型回复。

以下状态不能替代真实调用：

| 状态 | 只证明 |
| --- | --- |
| 模型卡“已配置” | 已保存 Connection 和 model id |
| Provider `connected` | 最近一次模型目录同步成功 |
| Chat 有回复 | 当前 Chat invocation 成功 |

`imageGeneration` 与 `voice` 存在于全局角色 schema，但 Image Generation Studio 和 TTS Studio 当前主要使用独立 Provider 配置。

详细步骤见：[模型设置](/guide/configuration/model-settings)。架构说明见：[Provider 与模型运行时](/api/architecture/provider-context)。

## Knowledge Base 与 RAG 当前快照

当前对象链：

```text
Knowledge Base
→ Document
→ Chunk
→ Embedding
→ sqlite-vec Index
→ Vector + Lexical Retrieval
→ RRF Fusion
→ Optional Rerank
→ Generate / Sources
```

当前成立的产品能力：

- 支持多个 Knowledge Base；
- 系统确保存在不可删除的默认知识库；
- 知识库可以保存描述、persona、scenario、tags 和 Chunk 配置；
- 工作台支持知识库 CRUD、文档搜索筛选、启停、详情和删除；
- Add Wizard 支持单文件上传、Chunk 配置、抽样预览和索引状态轮询；
- 当前上传只接受 Markdown / TXT，单文件最大 100 MB；
- TXT 在严格 UTF-8 失败时可以回退 GB18030；
- Document 通过 `processing / ready / failed` 表达索引状态；
- 只有 ready + enabled 文档进入检索；
- 向量索引使用 sqlite-vec，并记录实际 Embedding 模型、配置和维度；
- 词法召回当前使用 Orama 和中文 tokenizer；
- Vector 与 Lexical 结果通过 RRF 融合；
- Rerank 可选；配置取决于 Provider 的能力声明，不会自动回退到已退役的内置模型；
- RAG Graph 包含 rewrite、embed、retrieve、rerank / fallback 和 generate；
- Chat Thread 当前绑定一个 Knowledge Base，并持久化 Sources；
- Main Agent 可以把 Sources 记录为 Retrieval Evidence；
- 企业微信 `knowledge_query` 可以绑定指定 Knowledge Base。

状态语义：

| 状态 | 只证明 |
| --- | --- |
| 上传成功 | Document 已创建，索引已入队 |
| processing | 正在等待或执行切分、Embedding 和写向量 |
| ready | 当前 Chunk 和向量已完成 |
| enabled | 文档允许进入检索 |
| Sources 非空 | 当前问题真实命中知识库 |

当前边界：

- 索引队列只存在于 backend 进程内，没有 durable job、checkpoint 或 restart recovery；
- `KnowledgeBase.embeddingModelConfigId` 字段尚未驱动实际 per-KB 模型选择；
- 入库和查询仍使用全局默认 Embedding role；
- 更换 Embedding 模型或维度不会自动重建已有索引；
- 工作台“重建索引”确认后只显示等待提示，没有完成后端调用；
- Add Wizard 第二步同时要求 LLM + Embedding，虽然后端索引的直接模型依赖是 Embedding；
- 数据库维护 FTS5 表，但当前主词法 Runtime 使用 Orama cache；
- 一个 Thread 当前只绑定一个 Knowledge Base；
- Knowledge Base 不是长期记忆，也不是任意文档解析器。

详细操作见：[知识库与 RAG](/guide/product/knowledge)。架构说明见：[Knowledge Base 与 RAG Runtime](/api/architecture/knowledge-rag)。

## Evaluation 当前快照

当前对象链：

```text
Evaluation Package
→ Parsed Dataset
→ Evaluation Run
→ Sample Results / Attempts
→ Metric Summary
→ Client-side Markdown Report
```

当前成立的产品能力：

- 评测中心和新建评测工作台都有桌面入口；
- 可以从现有 Knowledge Base 自动生成 Evaluation ZIP，或上传单个 ZIP；
- ZIP 解析 manifest、evalset 和 documents 清单；
- Dataset 校验结构、Reference Answer、Gold Sources 和 Knowledge Base；
- Run 使用 `queued / running / completed / failed`；
- 支持 `retrieve` 和 `retrieve-generate`；
- Sample 支持 Repeat、并发 workers、Timeout、Attempt 和失败信息；
- Dataset、Samples 和 Run 使用 SQLite JSON 快照持久化；
- 评测中心支持列表、搜索、详情、Markdown 导出和删除已结束 Run；
- 报告可以包含配置、Sample、Sources、日志、Mermaid 图和客户端加权概览。

当前必须明确：

- `evaluation` role 只用于自动生成 question、expectedAnswer 和 tags；
- 自动生成 ZIP 中 documents 是占位文件，不保存真实 Knowledge Base 正文；
- Run 实际查询当前本机 Knowledge Base；
- Gold Source 只按规范化 documentName 精确匹配；
- Faithfulness、Relevance 和 Completeness 是词项重合启发式，不是 LLM Judge；
- 当前 `mrr` 使用命中与 Recall 的近似，不是真实 rank MRR；
- Source Hit Rate 当前实质与 Hit@K 同义；
- Markdown weighted score 只存在于客户端报告，不是 Runtime 指标。

当前边界：

- Run 通过进程内 `queueMicrotask` 调度，不是 durable queue；
- Backend 在 queued / running 时重启后，Run 会保留状态但不会恢复执行，且当前 API 拒绝删除；
- `retrieve` 模式当前仍执行完整 RAG Graph 和 Generate，再丢弃 Answer；
- Timeout 不取消底层 RAG / Provider 请求；
- 任一 Repeat 失败会令 Sample failed，任一 Sample failed 会令 Run failed；
- Dataset 没有列表、详情或删除入口；
- Run / Dataset 当前没有 userId，不是多租户隔离合同；
- Center 无分页、Compare、Baseline、Retry、Cancel 或 Release Gate；
- 指标适合当前实例的回归和定位，不是标准研究基准或专业正确性证明。

详细操作见：[评测工作台](/guide/product/evaluation)。架构与算法见：[Evaluation Runtime 与指标语义](/api/architecture/evaluation-runtime)。

## Agent 当前运行时

当前 Agent 不能再简单描述成一张 LangGraph 流程图。

更准确的口径是：

- Desktop 新 Conversation 默认进入 Agent 路径，历史 `agentEnabled=false` Thread 继续保留兼容 Chat；
- `AgentRun` 保存一次任务的状态、Evidence、审批、checkpoint、冻结的 `workspaceRoot` 与最终交付；
- `AgentGraph` 是稳定运行时门面；
- `Pi Loop` 是应用默认 Main Agent 运行时；
- `LangGraph` 保留为显式兼容、历史测试与回归对照运行时；
- Main Planner 维护用户全局目标，并决定下一步与最终完成；
- 每次 Agent 运行会取得独立的 run-control lease 与 `AbortSignal`；同一 `runId` 的新 lease 会使旧 controller 失效，已取消运行会以 `cancelled` 状态收口而不是继续写入普通完成结果；
- Harness 负责具体工具的公共工具面、暴露、冻结调用、Policy、审批、执行与审计；
- 审批等待与恢复围绕原调用和 checkpoint；不要把工具已披露、已选中或旧批准理解成新调用已获准。具体调用身份约束见[工具运行时源码文档](https://github.com/uichat-mira/mira-desktop/blob/8ef82846cb3ba00d8f8fb9af0448e96520ff051d/docs/TOOL_CURRENT_TRUTH.md)。

## 三类执行路径

当前存在三类受控路径：

1. **Main Agent 直接执行**：回答、检索或调用一个具体工具；
2. **通用工作包委派**：Main Planner 通过 `delegate_task` 把边界清楚的局部任务交给 Generic SubAgent；
3. **Skill-owned SubAgent**：命中执行 Profile 的任务型 Skill 在受限工具面和可选私有 Runtime 中完成领域施工。

SubAgent 只拥有局部任务。Parent 仍保留用户对话、全局目标、审批、恢复、Evidence 收口和最终交付。当前不是开放式多 Agent 自治平台，也不支持递归委派或 Agent 群体自由协作。

## Tool Runtime 当前快照

- 阅读使用 `read`、`list`、`glob` 和 `grep`；CodeGraph 专用运行时和专用工具已经从 dev 退役。
- 文件变更使用 `write`、`edit`、`delete`、`move`，交给统一的 File Mutation Runtime 处理。
- 公网搜索使用 `web_search`。旧桌面观澜及其本地新闻缓存查询不再是 dev 工具。
- `terminal` 是 Host shell / PTY，工作空间是默认执行上下文，不是强隔离沙箱。具体调用仍受 Policy 和审批约束。
- Browser、GitHub、问策和外部 MCP 等工具按真实连接、授权与可用性进入运行时。MCP 安装、发现、允许 Agent 使用、单次调用授权不是同一件事。

Planner 首先发现紧凑的能力元数据，经渐进解析后，才拿到当前所选工具的完整参数 Schema。发现、披露和调用分开判断，不能将目录里的候选都视为本轮可调用工具。操作入口见[工具工作台](/guide/configuration/tools)与[MCP](/guide/configuration/mcp)。

## Forge 当前快照

Forge 已经从独立控制面收进 Mira Desktop 的主工程边界。当前仓库明确要求以下集成入口存在：

```text
server/src/forge
desktop/src/features/forge
desktop/src/shared/api/forge
```

根级 `pnpm check` 会执行 `check:forge-cutover`，并拒绝旧 standalone Forge 的独立端口、独立状态目录、独立 package / workspace 等标记。

这组检查证明 Forge 的运行时、桌面入口与共享 API 已由 Mira Desktop 主仓库持有；它不等于所有 Forge 工作流、交互和自动化能力都已经稳定或完整交付。

## MicroApps 当前快照

微应用页面仍是产品入口，不代表所有 Studio 都共享一个 Runtime，也不意味着每项功能可被外部系统或 Agent 直接调用。企业微信知识问答、图像生成、Computer Use、TTS、智识进化库仍有各自入口或实现。查看[微应用中心](/guide/product/microapps)前应区分配置、实际运行和授权状态。

Desktop dev 已退役本地工作台（Dashboard）、观澜（News Hub）、邮件中心和托管 CodeGraph；它们不能再被当作当前入口。淬行、知识库、评测并不是被退役的旧工作台。参见 [Desktop #519](https://github.com/uichat-mira/mira-desktop/pull/519)。

独立服务使用不同的授权边界：Mira ID 按当前账号返回应用服务目录，Mobile 插件页展示已授权应用，运行时才为具体服务取得短期凭据。狐邮的邮箱连接由狐邮管理；取消客户端使用某服务、撤销应用授权和解除邮箱绑定不是同一个操作。参见 [Mira ID 应用 OAuth](https://github.com/uichat-mira/cloud-auth/blob/d4944804263fc9f321f37f56fc95143df3fd8317/docs/application-oauth-v1.md)及[狐邮接入](https://github.com/uichat-mira/who-you/blob/62269c6bb661c33338eab7076480613e8ed0b324/docs/engineering/mira-application-v1.md)。

## 桌面平台与发布快照（含后续核验）

Electron 是唯一受支持的桌面壳，Browser Preview 保留用于开发和验证。当前 Desktop 源码要求 Node.js 26.13.1 或更新版本。正式 [v0.107.1 Release](https://github.com/uichat-mira/mira-desktop/releases/tag/v0.107.1) 附 Windows Electron 安装包、Apple Silicon 和 Intel 两种 macOS DMG；旧 Tauri 资产仍可在历史 Release 中找到。macOS 打包不等于完成 Developer ID 签名、公证；Windows 专属能力也不能从安装包存在推知在 macOS 可用。

远程访问保留 Tailscale 配对与 Mira 云账号连接，两者是互斥的连接方式，不是连接失败时自动切换的备份通道。标准 Desktop MCP 是独立鉴权入口；是否可以调用由实际 Host 连接和授权决定，不由登录状态单独决定。作品/文件在手机和桌面之间的真实传递也应独立测试，不能用构建成功代替。

## 已知实现偏差

### Provider 状态语义

模型卡“已配置”只检查 Connection 与 model id 是否已保存；Provider `connected` 只记录最近一次模型目录同步成功。两者都不证明当前 Chat、Embedding 或 Rerank 请求成功。

数据库还会 seed 部分 Ollama 模型绑定。本地服务未启动或模型未下载时，页面仍可能显示已有配置。

### 自定义 OpenAI-compatible 身份映射

`openai-compatible-custom` 当前在 Provider Resolution 中仍映射为火山 runtime provider code。

这可能影响调试标签和 Task 参数特判。它是已知历史兼容实现，不是目标上的供应商身份合同。

### Image / Voice 配置来源

全局模型角色与 Image / TTS Studio provider config 尚未统一。不能用其中一处“已配置”推断另一处 ready。

### Provider Token / Cost

当前 Model Call Observation 已有 endpoint、参数和 duration，但 Provider Proxy 尚未为所有 adapter 统一归一化 Token 与成本。

### Knowledge Base 索引恢复

索引队列不是持久工作流。Backend 在 Document processing 中中断时，当前没有自动恢复、重试或取消合同。

### Knowledge Base 重建入口

桌面已有“重建索引”确认入口，但没有完成后端调用。当前不能依靠它修复 Embedding 维度或模型不匹配。

### Evaluation 重启恢复

Run 在 queued / running 时 Backend 重启，会被原状态 hydrate，但不重新执行。当前删除接口又拒绝删除这些状态，可能形成永久卡住记录。

### Evaluation 指标语义

MRR、Source Hit Rate 和三个生成指标的名称强于当前算法。它们必须按当前 documentName 匹配和词项重合公式解释，不能写成标准 RAGAS 或 LLM Judge。

### Retrieve 路径多执行 Generate

Agent retrieve 和 Evaluation retrieve 当前都通过完整 RAG Graph，包括 Generate；随后只保留 Sources，丢弃 Answer。

影响是额外延迟、模型成本和节点语义偏差。代码已有更窄的 runnable 名称，但底层 `ragGraph.retrieve` 当前仍执行完整图。

### Recoverable 终止漂移

Settled recoverable contract 是：恢复预算耗尽后生成 guarded answer，Graph 以 `completed` 收口，并明确说明未完成项和失败影响。

Desktop dev 的[当前产品说明](https://github.com/uichat-mira/mira-desktop/blob/8ef82846cb3ba00d8f8fb9af0448e96520ff051d/docs/CURRENT_PRODUCT_TRUTH.md)仍记载该路径可能返回终止错误，不能向用户保证所有恢复耗尽场景都会给出完整的继续交付或安全回答。

## 当前阶段

先看自己正在使用哪一端、哪条连接路径，再判断功能是否可用。Desktop 与 Mobile 各自迭代，正式下载和最新源码并不总是一个版本。即使版本号相同，也请用提交或 Tag 区分两者。

- 日常使用：先在自己的设备和 Provider 上验证一条真实对话；再验证需要的知识库、远程工具或应用服务，不把配置完成当作调用成功。
- 维护与诊断：用下面各篇的合同和主仓库代码定位错误。历史文章解释旧设计，不替当前源码或实际发布资产作证。

## 文档边界

公开站负责解释产品和架构；主仓库 `dev` 分支中的当前真相、协议、测试与代码仍是最终核验依据。历史文章可以解释为什么曾经这样设计，但不能覆盖当前实现。

延伸阅读：

- [模型设置](/guide/configuration/model-settings)
- [Provider 与模型运行时](/api/architecture/provider-context)
- [知识库与 RAG](/guide/product/knowledge)
- [Knowledge Base 与 RAG Runtime](/api/architecture/knowledge-rag)
- [评测工作台](/guide/product/evaluation)
- [Evaluation Runtime 与指标语义](/api/architecture/evaluation-runtime)
- [MicroApps 与独立 Runtime](/api/architecture/microapps)
