---
title: MicroApps 与独立 Runtime
description: 对照正式版与开发版的微应用注册、工作台服务、企业微信绑定、聊天媒体和 Agent 工具调用。
group: 架构
order: 13
---

# MicroApps 与独立 Runtime

文生图工作台可以成功生成图片，为什么企业微信机器人不能直接调用它？入口不同，服务也不同。企业平台先检查接入点是否支持绑定，图片工作台则直接创建领域任务。本文按 [Desktop 正式版 v0.107.1 与开发版 4c54b55](/guide/status/current)追踪入口和调用路径。

## 两层含义

### MicroApps Hub

桌面端「设置 → 微应用」汇集独立工作台、服务商选择和外部连接。入口来自桌面路由与列表配置，其中有些直接调用领域服务。例如聊天配图先读 `imageGeneration` 服务绑定，再向图片服务创建任务。

### Integration MicroAPP

企业集成使用 `MicroAppDefinition`。服务端从接入点解析绑定和微应用记录，检查类型、启用状态、`supportedAccessPoints`，通过后才调用对应定义的 `invoke`。即使找到注册定义，仍需检查它是否实现了该调用。

## 判断一项能力时要看五层

| 检查项 | 代码入口或验证方式 |
| --- | --- |
| 桌面入口 | `desktop/src/app/routes/settingsRoutes.tsx` 及微应用列表 |
| 注册定义 | `server/src/microapps/runtime.ts` 和 `apps/*.microapp.ts` |
| 领域服务 | `server/src/routes/microapps` 及各领域实际生成的任务、文件或记录 |
| 外部接入 | 校验接入点类型、显式绑定、可用状态和 `invoke` 结果 |
| Agent 调用 | 核对 Harness 注册、运行就绪状态、授权、审批和调用回执 |

## 当前严格 Registry

[正式版注册表](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/server/src/microapps/runtime.ts)有七项，[开发版注册表](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/microapps/runtime.ts)保留三项。

| 类型 | 正式版 | 开发版 |
| --- | --- | --- |
| `knowledge_query` | 支持 `wecom.smart_robot`，调用原知识库问答并返回文本 | 已移除 |
| `news_hub`、`computer_use`、`codegraph` | 注册桌面入口 | 已移除 |
| `image_generation`、`tts`、`evolving_knowledge` | 注册桌面入口 | 仅声明对应的 `desktop.*` 工作台 |

开发版三项定义的统一调用分别返回 `image_generation_not_implemented`、`tts_not_implemented`、`evolving_knowledge_studio_only`。实际工作台另走领域服务。

[企业微信智能机器人启动逻辑](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/integrations/wecom/smart-robot.ts)会拒绝不支持的应用绑定。保留的配置字段、旧绑定或界面文案无法让开发版继续调用原问答。企业通知等其他路径请分别核对[企业集成](/guide/product/enterprise-integrations)。

## 当前 Studio 与服务

| 能力 | 领域执行路径 |
| --- | --- |
| 文生图 | 图片任务、进度和产物由图片服务管理。可配置 API 服务或本地 ComfyUI，后者还需工作流与输入映射 |
| 语音合成 | 通过语音服务合成。按平台和配置检查 Windows 内置、Piper、GPT-SoVITS 或 API 服务是否可用 |
| 洞见 | `evolving_knowledge` 管理捕获记录和派生分析。开发版整理和关联分析会调用辅助模型，与知屿资料管理分开 |
| 触界 | 微应用中的见行与剪藏连接已授权 Chrome。开发版另有 Electron 内置浏览器，按对话控制标签和人工接管 |

[聊天媒体调度](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/desktop/src/features/chat/adapters/chatMediaOrchestration.ts)在回答成功后检查媒体偏好和对应服务商。自动配图还要求已选角色且未绑定原知识库。音频和图片的生成状态与回答分开记录。

## 产品中心里的其他能力

### Mail Center

正式版仍有邮件中心和旧邮件查询工具，开发版已撤下该入口与工具。旧资讯聚合入口同样已撤下。狐邮、观澜是独立项目，授权与连接需按对应服务的接口另行办理。

### 文枢

正式版由技能专用执行路径承接文档处理，启动时移除重复的 `office_*` 工具。开发版改由 [Harness 注册文枢工具](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/harness/wenshu-office-capability.ts)。

- `office_document` 单独注册。
- `office_pdf`、`office_spreadsheet`、`office_presentation` 受托管文枢运行包的就绪检查约束。
- 技能可以提供处理步骤，工具执行仍需当前任务的实际权限。

### GitHub

桌面连接页负责设备授权和可访问项目。两版均注册 `github_repository`、`github_issue`、`github_pull_request`、`github_actions` 四个领域工具。工具内部还会检查仓库授权，写操作需按相应规则处理审批。

### 问策

正式版注册 `ask_external_expert`，通过外部专家路径征询意见。开发版已移除该工具。即使仍能使用 WebBridge 连接 Chrome，也不能把浏览器连接状态当作问策可用的证据。

### Notion

开发版提供连接校验、接入点管理、资源预览、数据库查询和受限写入接口。查询要求已启用、已验证且允许查询的数据库接入点。写入还检查明确确认和对应操作权限。这里的 `approved` 请求字段与 Pi Durable 的原生工具审批有不同的处理路径。当前 Harness 没有注册对应的内置 Notion 工具。

## 如何进入 Agent

从桌面入口往后追踪，先找实际工具编号，再核对本次运行的能力列表与回执。

- 开发版内置触界使用 `chujie_look` 和 `chujie_act`。连接已有浏览器的工具使用 `browser_attached_*`。两套工具处理不同的浏览器会话。
- 开发版根据能力配置、就绪状态和当前授权决定初始工具与可按需加载的工具。选择工具组和读取技能说明都不会单独授予权限。
- 外部 [MCP 客户端](/guide/configuration/mcp)需要有效连接、工具发现和 Agent 使用授权。企业集成绑定不承担这项授权。

## 当前边界

排障时把桌面工作台、聊天媒体、Agent 和企业回调分别验证。工作台测试能说明配置是否可运行。只有在目标入口发起请求并核对实际结果，才能判断该入口的调用是否完整。

- [产品地图](/guide/about/product-map)
- [微应用使用指南](/guide/product/microapps)
- [Harness 与工具边界](/api/architecture/harness)
- [Agent 运行机制](/api/architecture/agent)
- [历史文章《Mira 的微应用现在到底是什么》](/blogs/engineering/mira-microapps-current-truth)
