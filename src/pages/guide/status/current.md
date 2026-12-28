---
title: 当前实现快照
description: 对照 Mira Desktop 和 Mobile 的正式安装包、生产分支与最新开发代码，核对模型、智能体、知屿、远程连接和云服务。
group: 现状与方向
order: 17
sourceBranch: dev
sourceVersion: 0.107.1
sourceCommit: 4c54b55e341558d43b030a6c9f4fc72cd92bbd4d
verifiedAt: 2026-12-17
---

# 当前实现快照

桌面部分于 2026 年 12 月 17 日核对，手机安装包与云端应用入口于 12 月 28 日核对。**从官网下载的 Desktop v0.107.1 仍使用「模型设置」、Pi Loop 和原知识库。** 如果你看到「语言模型」「智能体」和「知屿」，请按开发版说明操作。

## 版本与定位

桌面部分核验时，Desktop dev 根包版本为 `0.107.1`。正式安装包、生产分支与开发分支沿用了同一版本号，提交却不同。日常安装请在[更新日志](/guide/status/changelog/)查看正式发布。

| 产品 | 正式发布与源码 | 生产分支 prod | 开发分支 dev |
| --- | --- | --- | --- |
| Desktop | [v0.107.1](https://github.com/uichat-mira/mira-desktop/releases/tag/v0.107.1) · [91cb97b](https://github.com/uichat-mira/mira-desktop/tree/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4) | [0.107.1 · 22857da](https://github.com/uichat-mira/mira-desktop/tree/22857da515e687e77f7abc07fc3435b9365c3109) | [0.107.1 · 4c54b55](https://github.com/uichat-mira/mira-desktop/tree/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d) |
| Mobile | [v0.5.2](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.2) · [af0420e](https://github.com/uichat-mira/mira-mobile/tree/af0420e12b9681e87d845f34a2f0eda03ef67889) | [0.5.2 · af0420e](https://github.com/uichat-mira/mira-mobile/tree/af0420e12b9681e87d845f34a2f0eda03ef67889) | [0.6.3 · d75f41b](https://github.com/uichat-mira/mira-mobile/tree/d75f41bdd927a00d038e35c6e98dac7db815a65b) |

## 已有产品域

- **Mira Desktop** 保存桌面会话与工作空间，按配置调用模型、工具和微应用。保持在线时，它也能作为手机连接的 Host。
- **[Mira Mobile](/mira/mobile/)** 可以独立配置模型，手机直接请求模型服务。若要从手机接着聊电脑上的内容，请[连接桌面](/guide/configuration/mobile-remote-access/)并打开原会话。
- **[Oh My Mira!](/mira/#oh-my-mira)** 是未来云端常驻、跨渠道、可嵌入第三方应用的个人智能体，尚未正式交付。

## Chat、导航与 Workspace 当前快照

桌面新对话默认开启 Agent。要单独验证模型回复，可以在输入区切换到「兼容 Chat」。选定工作空间后，智能体在这个目录中开始任务。没有选择时，智能体使用该会话的私有目录。切换会话前，请确认文件实际保存在哪里。

开发版 [UChat](/api/architecture/chat-runtime/) 在同一条消息中依次呈现公开正文、工具与子任务活动、审批请求。断线后重新订阅原任务的事件，避免重复发送。右侧[标签页工作区](https://github.com/uichat-mira/mira-desktop/pull/533)随会话切换。打开一个标签页不会自动把内容交给模型。

开发版智能体可接收符合要求的图片，主模型必须支持视觉输入。它会拒绝通用文件附件。需要处理文本文件时，可以先把文件放到获准读取的工作空间，再明确指定文件和任务。普通直答、手机本地聊天和远程会话各有自己的附件规则。

## Provider 与模型当前快照

**正式版**在「设置 → 模型设置」里选「主模型」完成普通对话。编排、小任务、评测、嵌入和重排各有模型角色。未单独绑定编排模型时，运行时会尝试使用小任务模型。

**开发版**在「设置 → 语言模型」保存接入商、协议、地址、密钥和模型 ID。支持 OpenAI Chat Completions、OpenAI Responses 和 Anthropic Messages。再到「设置 → 智能体」绑定主模型和按需使用的辅助模型。主任务和子任务共用主模型，辅助模型用于标题、手动摘要等文本工作。旧版角色绑定不会自动转成这套配置。

按[模型设置](/guide/configuration/model-settings/)发送一条真实消息，并核对回复。模型列表能加载，只说明可以取得目录。涉及图片、推理或工具时，还要验证所选模型的对应能力。

## Knowledge Base 与 RAG 当前快照

**正式版**将 Markdown 或 TXT 加入原知识库，等文档完成索引并启用。在绑定该库的会话里提问，核对回答引用的原文。

**开发版**[移除了原知识库问答、旧评测和相关企业微信绑定](https://github.com/uichat-mira/mira-desktop/pull/610)。知屿（Atlas）按集合管理资料、文档版本和索引。旧资料不会自动迁入。建索引前请在知屿配置嵌入模型，并确认资料可以发往该服务。

- 全文、向量和混合检索都要求集合已有发布生效的索引。纯全文查询无需向模型发送查询文本。
- 向量和混合检索还会检查嵌入服务授权和索引所用的模型配置。配置不匹配时请求失败，不会悄悄切换到全文模式。
- 默认混合检索按 50∶50 的权重合并全文与向量排名。可以在结果中对照文档版本和原文位置。检索返回片段，生成回答是另一步。

知屿已提供独立 MCP 服务，[随主服务启动并接入智能体](https://github.com/uichat-mira/mira-desktop/issues/661)还在推进。操作见[知识与引用](/guide/product/knowledge/)，实现见[索引和检索](/api/architecture/knowledge-rag/)。

## Evaluation 当前快照

正式版[评测工作台](/guide/product/evaluation/)可以生成或导入评测包，对当前本机知识库运行检索或检索生成测试。评测模型用于生成样本。保存评测 ZIP 并未保存当时的完整资料库。复测时请同时记录语料、模型与参数。

开发版已移除这个入口。知屿的离线检索基准度量检索表现。[历史 Agent Benchmark](/guide/benchmark/)记录当时的任务与运行结果，不能用于推断新版的完成率。

## Agent 当前运行时

正式版默认使用 Pi Loop。开发版[已移除旧 Planner、LangGraph 和 Pi Loop 执行器](https://github.com/uichat-mira/mira-desktop/pull/625)。新智能体任务和恢复都交给 **Pi Durable**。应用将任务关联到账户、会话和消息，Pi 持久化执行记录、工具调用与审批。旧任务仍可回看，无法在新执行器中接续旧审批。

开发版会在任务开始时保存自动压缩和轮次配置。启用压缩后，模型可以用较短的上下文继续工作，原始记录仍可追溯。主任务和子任务各有执行轮次上限。轮次、单次输出长度、用时与费用要分开看。详见[智能体运行时](/api/architecture/agent/)。

## 三类执行路径

1. **普通直答**由对话直接请求模型，适合先验证基础连接。
2. **主任务直接处理**时，智能体根据当前权限选择工具，检查工具返回，再形成回复。
3. **主任务委派**时，通过 `delegate_task` 交出目标和验收条件。子任务在授权范围内工作，结果交还主任务，不能再次委派。

开发版的 Skill 提供按需读取的说明和资源。读取 Skill 不会额外授予工具权限。

## Tool Runtime 当前快照

- **工作空间与终端**。终端运行在 Host 上，工作空间只确定起始目录。执行命令前请核对目标路径、权限和预期影响。
- **触界**。开发版 Electron 内置网页环境可用 `chujie_look` 观察页面，用 `chujie_act` 操作目标标签页。可在「设置 → 触界」选择自主执行、操作前确认或仅观察，也可接管单个页面。提交结果不确定时，先核对网页状态再决定下一步。
- **MCP**。接入外部 MCP 服务和把桌面能力提供给远端是两个方向。安装、发现工具、允许智能体调用和某次操作的审批各自生效。远端即使连上 Relay，也须获得相应的 Host 授权。

参见[工具工作台](/guide/configuration/tools/)、[MCP](/guide/configuration/mcp/)和[执行与审批](/api/architecture/harness/)。

## Forge 当前快照

[淬行（Forge）](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/docs/forge/README.md)在桌面端管理项目、仓库任务、派工和审查交接。查一项工程任务时，要分别核对派工状态、实际改动和审查结论。

## MicroApps 当前快照

图像生成、语音合成等[微应用](/guide/product/microapps/)分别配置服务与凭据。正式版企业微信智能机器人支持原知识库问答。开发版保留 Webhook 主动发送，已移除旧问答绑定，详见[企业集成](/guide/product/enterprise-integrations/)。

开发版还[移除了本地工作台、桌面观澜、邮件中心和托管 CodeGraph](https://github.com/uichat-mira/mira-desktop/pull/519)。独立的观澜、狐邮仍有自己的入口。应用授权、邮箱连接和桌面工具权限要各自管理。

## 桌面平台与发布快照（含后续核验）

Desktop v0.107.1 提供 Windows Electron 安装包和 Apple Silicon、Intel 两种 macOS DMG。[Tauri 已从开发主线移除](https://github.com/uichat-mira/mira-desktop/pull/445)，旧发布页仍保留历史安装包。开发版源码要求 Node.js 26.13.1 或更高版本。浏览器预览用于开发，涉及本机文件、终端和内置网页的行为要在目标桌面上验证。

## 手机安装包与附件

12 月 28 日核对，Mobile 正式版仍是 [v0.5.2](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.2)，提供 Android 签名 APK 与校验文件。

- **GitHub 预发布**：[v0.6.3-dev](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.6.3-dev) 对应 `d75f41b`，附 Android 签名 APK 和未签名的 iOS 真机 IPA。IPA 需自行签名后侧载；模拟器 ZIP 不能装到手机。
- **Android 滚动更新**：[开发版清单](https://assets.tomz.io/mira/mobile/dev/latest/latest.json) 指向同一提交、同版本的 [签名 APK](https://assets.tomz.io/mira/mobile/dev/releases/0.6.3/uichat-mira-mobile-release.apk)。两个渠道实际下载的 APK 字节一致，SHA-256 为 `510cbe6c1c903db1333d43fded78633fc5d593b1f8f4612564b86e1458fdcdf7`。此项核对并非真机升级验收。

此前 0.6.1-dev 的两个发布入口曾出现同版本不同提交，R2 镜像拒绝覆盖。当前已通过新的版本号恢复一致。[应用内更新判断](https://github.com/uichat-mira/mira-mobile/blob/d75f41bdd927a00d038e35c6e98dac7db815a65b/src/update/appUpdate.ts)仍按数字版本比较，SHA-256 校验下载内容，不用于判断同版本的新旧。复现问题时请记录实际下载渠道、提交和 SHA-256。

手机本地 Agent 的只读 `web_search({query})` 已进入上述开发包，可按关键词获取公开搜索结果，无需额外搜索密钥。[MOB-132](https://github.com/uichat-mira/mira-mobile/issues/494) 的源码与集成测试已有证据，真机行为仍需验收。

自 [v0.6.2-dev](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.6.2-dev) 起，本地直连会话的稳定性修复已纳入开发包：[PR #500](https://github.com/uichat-mira/mira-mobile/pull/500) 让仍在运行的原回合在返回聊天页后可接续，保留失败、中断和截断的状态；重试使用原消息与可恢复的附件，不清空新草稿。真实传输中断时仍保留部分输出，不承诺进程被系统杀死后继续执行。多图请求的协议传输和错误分类已有受控验证，但原报障模型的首发原因、真实模型双图理解和双平台真机验收尚未确认。

Android 开发版在「+」菜单中用「图片」打开图库，用「文件」选择受支持的文本文件（[实现记录](https://github.com/uichat-mira/mira-mobile/pull/470)）。[v0.5.5-dev](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.5-dev) 曾出现普通照片无法读取的问题，[0.5.6-dev 修复解码](https://github.com/uichat-mira/mira-mobile/pull/472)。[v0.5.7-dev](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.7-dev) [修复了本地会话中已发图片的显示与回看](https://github.com/uichat-mira/mira-mobile/pull/474)。这些变化均在正式版 v0.5.2 之后。

| 历史快照：v0.5.8-dev 会话来源 | 输入框可添加的内容 |
| --- | --- |
| 本地连接 | 图片、支持的文本文件。读图还要模型具备视觉能力。 |
| Tailscale 直连桌面 | 图片，取决于 Host 和模型支持。不能添加文本文件。 |
| Mira Cloud 连接桌面 | 当前未开放附件。 |
| 云 Pi | 支持的文本文件和图片。需等上传完成，随消息文字发送。图片还要确认当前模型支持视觉。 |

附件表按 0.5.8 的[开发构建](https://github.com/uichat-mira/mira-mobile/actions/runs/49101648779)和[输入框实现](https://github.com/uichat-mira/mira-mobile/blob/04f3067784d9aa1d00c6471de13f62c4f113be62/src/screens/ChatScreen.tsx)整理。这次核对未覆盖所有设备与远端模型的实际收发。

## 云账号、远程连接与云服务

- **Mira ID 与 Relay**。通过 Mira Cloud 连接桌面，两端需登录同一账号。Mira ID 管理身份、设备和[授权范围](https://github.com/uichat-mira/cloud-auth/blob/1302cbdb595269722bf218cb77722c58fe325d36/docs/host-grants-v0.md)，Relay 验证连接凭据、转发消息。电脑须在线且 Mira Desktop 保持运行，才能在手机读写同一条桌面会话。也可退出桌面云账号后，经 Tailscale 直接配对。
- **应用服务**。账号登录后还要[单独授权应用](https://github.com/uichat-mira/cloud-auth/blob/1302cbdb595269722bf218cb77722c58fe325d36/docs/application-oauth-v1.md)。例如，使用[狐邮](https://github.com/uichat-mira/who-you/blob/62269c6bb661c33338eab7076480613e8ed0b324/docs/engineering/mira-application-v1.md)处理邮件还要在狐邮连接邮箱。
- **烤派（Cloud Pi）与云端应用**。Mobile 0.6.3-dev 在侧栏保留一个 Mira ID 云端应用入口；登录后选择有权限的兼容会话服务，再在应用内切换线程。历史、草稿、附件和票据按账号及应用绑定隔离。会话服务是否提供模型、记忆或附件取决于其能力，不由名称决定。[实现与验证 PR #504](https://github.com/uichat-mira/mira-mobile/pull/504) 已合入开发版，Android 模拟器的合成双应用测试通过；真实不同品牌实例的联验 [#503](https://github.com/uichat-mira/mira-mobile/issues/503)、iOS 交互与真机仍需核对。烤派服务本身的部署并不等同于手机端验收。
- **[Mira Cloud Web](https://github.com/uichat-mira/mira-cloud/tree/f2a40a189f9ca01edab36353fff8dec7be36318c)** 仍在建设。它与手机上的同名桌面连接入口、烤派和未来的 Oh My Mira! 各有独立的交付范围。

## 已知实现偏差

### Provider 状态语义

保存模型、获取目录、测试短文本和完成真实任务分别验证不同步骤。仅能列出模型时，仍需核对密钥、额度、调用协议和所选模型。

### 自定义 OpenAI-compatible 身份映射

正式版的[解析逻辑](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/server/src/services/provider-proxy.service/resolution.ts)会把自定义兼容连接映射到火山的运行时代码。诊断时应以实际地址和模型 ID 为准。开发版使用独立的接入商和协议配置。

### Image / Voice 配置来源

图像和语音工作台有自己的连接配置。对话主模型可用时，这两个工作台仍需分别测试。

### Provider Token / Cost

开发版能记录部分模型用量。配置中的价格可能为零，核算费用请查接入商账单。

### Knowledge Base 索引恢复

正式版原知识库在进程内调度索引。中途重启后请重新核对文档状态。开发版知屿按批次保存索引进度，检索读取已经发布的索引。

### Knowledge Base 重建入口

正式版原知识库的「重建索引」确认后只显示提示。更换嵌入模型前先备份原资料，避免依赖这个入口修复旧索引。

### Evaluation 重启恢复

正式版评测会保存运行记录，但服务重启后，排队中或执行中的评测无法自动接续。旧状态仍可能显示为运行中。

### Evaluation 指标语义

正式版按规范化后的文档名核对来源，MRR 为近似值。生成质量分数使用词项重合度，不能判断事实是否正确。具体公式见[评测指标](/api/architecture/evaluation-runtime/)。

### Retrieve 路径多执行 Generate

正式版原知识库的检索评测仍可能执行生成步骤，即使报告只保留来源，也要考虑额外的调用费用与等待时间。

### Recoverable 终止漂移

开发版 Pi Durable 达到轮次上限或输出长度上限时会分别记录 `turn_limit` 或 `output_limit`，任务可能尚未完成。若中断后无法判断外部操作是否生效，请先核对目标系统，避免重复提交。

## 当前阶段

先确认使用的是哪一端、哪个版本，再验证自己需要的能力。首次尝试可从[产品地图](/guide/about/product-map/)进入。准备试用开发版时，请查看[下一段路](/guide/status/roadmap/)里的核对方法。

## 文档边界

本页按发布资产和对应提交记录事实。构建成功只说明产物已生成。真实设备、账号授权和选定模型的结果需分别验证。架构细节见[模型调用](/api/architecture/provider-context/)和[微应用运行方式](/api/architecture/microapps/)。

回查 12 月 3 日的旧快照，可对照当时的 [Desktop](https://github.com/uichat-mira/mira-desktop/tree/8ef82846cb3ba00d8f8fb9af0448e96520ff051d)、[Mobile](https://github.com/uichat-mira/mira-mobile/tree/8394ce3b6ee74c1294f1b9ce376df5caefd102c8)、[工具](https://github.com/uichat-mira/mira-desktop/blob/8ef82846cb3ba00d8f8fb9af0448e96520ff051d/docs/TOOL_CURRENT_TRUTH.md)、[产品说明](https://github.com/uichat-mira/mira-desktop/blob/8ef82846cb3ba00d8f8fb9af0448e96520ff051d/docs/CURRENT_PRODUCT_TRUTH.md)和[应用授权说明](https://github.com/uichat-mira/cloud-auth/blob/d4944804263fc9f321f37f56fc95143df3fd8317/docs/application-oauth-v1.md)。
