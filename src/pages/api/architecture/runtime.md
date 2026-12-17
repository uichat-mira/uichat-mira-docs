---
title: 桌面运行时
description: 跟踪 Mira Desktop 的 React 界面、Electron 主进程、Fastify 本地服务与多份 SQLite 存储，区分正式和开发版本。
group: 架构
order: 10
---

# 桌面运行时

一条对话请求从桌面界面到达本机服务，再由服务选择模型、工具和存储。排查故障时，先区分界面是否加载、本机服务是否运行、具体任务是否获准执行。以下区分 [Desktop 正式版 v0.107.1 与开发版 4c54b55](/guide/status/current)。

## Renderer

桌面界面使用 React 与 Vite。UChat 负责消息、草稿和流式显示。开发版新增按对话管理的工作台，会话切换时要按对应的 Thread 查找任务和标签页。

| 功能 | 正式版 | 开发版 |
| --- | --- | --- |
| 设置 | 模型设置、角色、微应用、集成等 | 接入商与智能体分开设置，增加触界设置 |
| 扩展 | 能力、连接器、技能 | 延续三个入口 |
| 知识与评测 | 原知识库及评测中心 | 知屿工作台，旧知识库及评测入口已退役 |
| 远程访问、关于与开发 | 分别有独立页面 | 分别归入 `mobile-access` 与 `help` 路由组 |

入口可对照开发版的[设置路由](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/desktop/src/app/routes/settingsRoutes.tsx)和[独立页面路由](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/desktop/src/app/routes/standaloneRoutes.tsx)。

## Desktop Shell

两版桌面主入口均为 Electron。主进程管理窗口、应用生命周期及本机服务进程。主窗口开启 `contextIsolation`，关闭 `nodeIntegration`，通过 preload 暴露特定桥接方法。该窗口的 `sandbox` 设置为 `false`，不能把上下文隔离理解为完整的进程沙箱。

开发版打包入口使用随安装包提供的 Node 运行时启动后端，并检查 `/health`。在源码环境中，标准的 `pnpm dev` 入口让 Electron 主进程启动和管理后端。单独运行前端或由测试程序另起后端时，可能没有这条私有进程通信通道。

## Backend

Fastify 在本机处理身份、对话、接入商、智能体、角色、附件、微应用、集成与工具请求。开发版[默认配置](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/runtime.config.cjs)使用 `127.0.0.1:8787`，开发界面默认端口为 `5757`。排查时以实际启动配置为准。

云端主机授权和中继票据通过 Electron 主进程与其后端子进程之间的专用 IPC 处理。普通本机 HTTP 服务可用，不能证明云端主机也已授权。手机访问还需对应的[远程访问配置](/guide/configuration/mobile-remote-access)。

## Persistence

本机数据分布在多个位置。开发版排查数据缺失时，先分清要查的是哪类记录。

| 数据 | 持有位置 |
| --- | --- |
| 用户、设置、角色、工作空间、对话、消息与运行关联 | 应用主 SQLite 数据库 |
| Pi Durable 原生执行 | 以用户和运行编号派生文件名的独立 SQLite 存储 |
| 知屿 | 独立的 `atlas/atlas.sqlite`，原知识库的历史表仍为保留旧数据而初始化 |
| 附件、生成媒体和 Agent 产物 | 对应文件目录及关联记录，工作空间还可指向另选的目录 |

主库中的 `agent_runs` 关联应用任务和消息。恢复时还需要同一任务的原生存储。仅复制主数据库不能保证完整保留运行与文件。涉及迁移时先关闭应用，备份相关数据和工作目录，避免单独删除锁文件或运行数据库。

## 为什么这样分层

出现「窗口能打开但任务不动」时，可以按以下顺序定位。

1. 确认当前账号和会话。开发版在相同对话中已有运行时，先检查该次运行的状态。
2. 确认本机后端通过健康检查。健康检查只能说明服务响应，接入商和工具仍需单独验证。
3. 普通对话检查[主模型连接](/guide/configuration/model-settings)。Agent 检查[运行关联、审批和恢复](/api/architecture/chat-runtime)。
4. 本机对话正常而远程访问失败时，查看配对、授权范围和主进程启动方式，避免把本机服务端口直接暴露给公网。

[Electron 启动流程](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/electron/main.cjs)和[后端初始化](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/index.ts)分别说明进程和业务服务怎样启动。
