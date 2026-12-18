---
title: 源码地图
description: 按界面、桌面壳、服务端和共享包定位 Mira Desktop 源码，辨认正式发行与开发分支的目录差异。
group: 工程
order: 14
---

# 源码地图

先确认要查哪个版本。[Desktop v0.107.1](https://github.com/uichat-mira/mira-desktop/tree/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4) 是发布标签指向的代码。下面的开发目录以 [4c54b55](https://github.com/uichat-mira/mira-desktop/tree/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d) 为准。两者根包显示同一版本号。

## desktop

- [desktop/src](https://github.com/uichat-mira/mira-desktop/tree/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/desktop/src) 是 React 和 Vite 界面。查导航看 `app/Layouts`，查交互看 `features`，查请求看 `shared/api`。
- [electron](https://github.com/uichat-mira/mira-desktop/tree/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/electron) 负责窗口、预加载桥接、原生能力和后端子进程。浏览器预览只覆盖部分界面行为。
- 正式版的 `features/About` 与 `features/Development` 在开发版移入 `features/Help`。原知识库、评测入口与开发版的 `features/Atlas` 也要分版本查找。

## server

从 [server/src/index.ts](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/index.ts) 查看 Fastify 如何装配服务。排查一个请求时跟进路由、服务和存储，并核对调用前所需的账户与权限。

| 要查的行为 | 在 `server/src/` 下从哪里看 |
| --- | --- |
| 用户发出一条消息 | `routes/proxy-provider/chat.routes.ts` 与 `routes/thread/` |
| 选择和恢复智能体执行 | `agent/runtime-selection.ts`，开发版另查 `agent/durable-runtime/` |
| 工具审批与外部连接 | `tools/`、`harness/`、`mcp/` |
| 正式版原知识库与评测 | `routes/knowledge-base/`、`routes/rag-runtime/`、`routes/evaluation/` |
| 开发版语言模型和知屿 | `language-models/` 与 `atlas/` |

## packages

开发版的 [core](https://github.com/uichat-mira/mira-desktop/tree/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/packages/core/src) 包含聊天、模型、执行事件和风险类型。[atlas](https://github.com/uichat-mira/mira-desktop/tree/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/packages/atlas) 包含知屿索引、检索、回读与独立 MCP。改共享类型时要同时检查界面和服务端的消费方。

仓库里还保留部分实验和独立工程。哪些包会参与当前工作区，由 [pnpm-workspace.yaml](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/pnpm-workspace.yaml) 决定。

## docs

主仓库的工程资料维护在 [docs/](https://github.com/uichat-mira/mira-desktop/blob/dev/docs/README.md)，可在 GitHub 直接阅读 Markdown。正式标签中的 `packages/docs-site` 和独立索引已在开发分支退役。官网的[公共指南与 API](https://github.com/uichat-mira/uichat-mira-docs)由独立仓库维护。

## 推荐阅读顺序

先读目标版本的 README，按一项实际操作定位界面，再追到路由和实现。以「工具为何等待确认」为例，可先看[工具与权限](/guide/configuration/tools/)，再对照[审批检查](/api/architecture/harness/#当前实现说明)和相应测试。最后记录提交、输入、观察结果和未验证部分。
