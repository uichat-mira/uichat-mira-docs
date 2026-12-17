---
title: Chat 与 UChat Runtime
description: 追踪 UChat 发送、Pi Durable 任务关联、断流恢复和历史消息的持久化边界，对照正式版的原知识库路径。
group: 架构
order: 7
---

# Chat 与 UChat Runtime

## 文档范围

回答在桌面端出现后，怎样知道它已保存？Agent 流断开后，能否安全重试？本页从 UChat 的状态、服务端记录和原生执行三处追踪一次发送。默认说明 [Desktop 开发版 4c54b55](/guide/status/current)，正式版 v0.107.1 的差异单独标明。

## 总体结构

| 要核对的问题 | 应查看的记录 |
| --- | --- |
| 正在输入或显示什么 | UChat 内存中的草稿、上传状态、流式内容 |
| 重开后还能看到什么 | SQLite 的 `threads`、`messages` 及相关媒体 |
| 任务由谁发起、属于哪次回答 | `agent_runs` 中的用户、Thread 和消息关联 |
| 工具调用与审批进行到哪里 | Pi Durable 的原生会话、回执及对外公开的运行状态 |

### 一次发送的路径

```text
UChat → Desktop protocol → Chat route
  ├─ 普通对话 → 主模型流 → 回答持久化
  └─ Agent → 准入检查 → 绑定消息和 Run → Pi Durable → 活动与结果
```

桌面端仍从同一套 UChat 组件呈现两条路径。正式版另有原知识库问答，Agent 默认走 Pi Loop。

## ChatWorkspace

Thread 保存 `workspaceId`。服务端校验归属，再从工作空间记录解析 `rootPath`。未显式绑定的 Agent 对话使用私有目录。一次运行使用创建时解析的工作目录，切换绑定不会移动旧产物。工具还要经过[权限检查](/api/architecture/harness)。

## Thread

对话保存标题、归档状态、工作空间、角色、Agent 开关、摘要和媒体偏好。开发版还能为单个对话设置努力程度与自动审批阈值。

### `modelName`

这是显示字段。正式版普通对话从全局 `llm` 解析模型。开发版普通对话和 Agent 使用 `main` 绑定，输入区的模型选择也会更新这份绑定。符合条件的首轮标题和按需生成的摘要使用 `utility` 辅助模型。

### `knowledgeBaseId`

正式版据此选择原知识库问答，或向 Agent 提供检索范围。开发版保留历史字段，拒绝新绑定，并阻止仍含旧绑定的对话继续发送。

### `roleId`

服务端按用户和角色 ID 读取[角色配置](/api/architecture/role-runtime)，分开处理提示内容与模型参数。历史消息保留原有内容。

### `contextSummary`

这是保存到对话上的摘要。请求装配时才加入上下文。Pi Durable 的自动压缩针对执行中的 Conversation，二者分别维护。

## Message

消息按对话保存 `id`、`role`、`content`、`partsJson`、`metadata` 和创建时间。富内容以消息片段为准，包含文本、图片、文件和结构化活动。助手消息可关联任务，但仅靠消息正文无法判定审批、取消或执行结局。

## Request-only Context

请求上下文按角色、对话摘要、用户记忆和 Agent 执行环境的顺序装配。各解析器可以返回空值。注入的系统消息不写入可见时间线。

### Memory Slot

两版的默认解析器都会尝试按用户调用 `memoryService.buildContextSync`。没有可用内容或读取出错时跳过。正式版非 Agent 的原知识库对话跳过这一步。记忆提供背景，不能用来授权工具，也不能由注入行为推断每轮都写回了新记忆。

## 路由分流

### Normal Chat

已登录且有 Thread 的普通请求保存用户消息，调用主模型并输出流，未接入自主工具循环。无 Thread 的直接流式请求不具备相同的会话持久化保证。

### RAG Chat

正式版需同时满足用户已登录、Thread 绑定知识库、未开 Agent、可以提取当前文本问题。检索路径返回答案及来源数据。纯附件输入可能回到普通对话。开发版已移除此分流，参见[原知识库与知屿](/api/architecture/knowledge-rag)。

### Agent Chat

开发版要求已登录且对话归属正确。服务端检查同一对话是否还有未结束的运行，验证主模型、附件和上下文，随后在同一个 SQLite 事务里提交用户消息、运行记录和助手占位关联。原生执行在此基础上继续。

桌面提交会携带 `clientRequestId`。远程追加只允许一个用户回合，必须提供消息编号和预期末条消息编号。若会话已变更，`THREAD_TAIL_CONFLICT` 返回 HTTP 409，调用方需要重新加载历史。重复准入也会被拒绝。

## UChat 分层

### Core

`desktop/src/shared/uchat/core` 管理草稿、历史载入、乐观消息和按对话区分的运行状态。发送、编辑、重生成、停止均由这里协调。

### UI

`desktop/src/shared/uchat/ui` 呈现输入框、消息、流式正文和可扩展的活动区域。流式片段可能仍会变化，不能把它当作已提交的结果。

### Desktop Integration

[桌面协议适配器](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/desktop/src/features/chat/core/protocol.ts)负责 Thread 和附件请求、SSE 解码、任务身份检查、重新订阅与取消。桌面组件另行协调审批和回答后的媒体生成。

## 应用级生命周期

打开欢迎页只会建立草稿。发送或绑定工作空间等需要持久记录的操作才会创建 Thread。普通页面切换可以保留同一登录会话的运行状态。

正式版的同一 UChat 实例只允许一个发送进行中。开发版按 Thread 管理控制器和运行状态，不同对话可以并行，同一对话避免重复发送。

## 持久化时序

### 发送开始

客户端先插入问题和助手占位。开发版 Agent 通过准入后，服务端发出 `data-durable-binding`。客户端核对用户、对话、运行和助手消息编号，后续事件必须属于同一个绑定。

### Assistant 成功

普通对话只在 `finishReason = stop` 且正文非空时保存助手回答。Agent 先有消息关联，再持续更新公开活动和最终结果，见 [Pi Durable 的终态处理](/api/architecture/agent)。

### Error

普通对话出错时，本地提示可能只保留到刷新。对于已取得运行编号的开发版 Agent，一旦事件流提前结束，客户端会尝试重新订阅原任务，最多重试三轮。

1. 用 `GET /agent/runs/:runId/events` 订阅。
2. 只有订阅返回 404 时才尝试 `POST /agent/runs/:runId/recover`，恢复同一个原生运行。
3. 三轮重试后仍无结果，客户端会报错。此时请手动刷新历史。开发者也可检查 `GET /agent/runs/:runId`。客户端不会重发创建任务的 Chat 请求。

本地登录用户还能从 `GET /threads/:threadId/trajectory/runs` 读取运行轨迹，按运行和 Conversation 核对主任务与子任务。远程设备和云端调用方不能使用该本地接口。

### Stop

普通停止首先中止本地流读取。开发版若已经绑定 Durable Run，会另发 `POST /agent/runs/:runId/cancel`。断开订阅本身不取消任务。即使确认取消，已经写入的文件或已送出的外部请求仍需单独核对。

## Edit 与 Regenerate

本地编辑问题或重新生成回答都会替换线性历史的后半段。服务端定位锚点后删除被替换的消息，处理相关文档附件与生成媒体。桌面端按历史顺序还原父子关系，数据库没有可选回旧版本的消息分支树。远程追加接口不提供这种改写能力。

## Attachment Runtime

单次上传一个文件，上限 8 MiB。常规文档先交本地读取器验证。普通对话取最新用户消息的文件内容，历史附件不会逐轮重新全文解析。服务端支持的格式和上限见[上传路由](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/routes/attachments.ts)。

- 正式版 Agent 可将文件放进执行目录。
- 开发版 [Durable 上下文预检](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/agent/durable-runtime/configured-context.ts) 会检查所收消息中的全部 `file` 片段，发现文档附件就拒绝。可以另开对话，通过工作空间相对路径访问文件。
- 开发版当前回合的图片要求主模型声明图片输入能力。支持合规的本地上传引用或内联图片，不抓取任意远端图片 URL。按执行上下文，图片还可能伴随本地来源路径和文件信息。

## ChatMedia

生成的音频和图片通过独立媒体记录关联到回答。媒体失败不会撤销已经成功的文字回答。

### TTS

启用语音后，桌面端在成功回答后发起语音合成，使用独立的服务和音色配置。

### Image

自动配图要求 `imageEnabled`、已绑定角色、没有原知识库绑定。回答文本用作生成提示，可能发送给单独的服务商。

## 删除语义

### Thread

单独删除会话会先清理私有 Agent 目录、生成媒体和文档附件，再删除对话及关联消息。未发送的上传或部分图片仍可能残留。

开发版 Pi Durable 另按用户和 Run 保存[原生 SQLite 会话](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/agent/durable-runtime/session.ts#L34-L68)。[线程清理路径](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/services/thread.service.ts#L793-L849)的回执未验证该存储，无法据此确认原生记录已清除。外部服务已收到的请求需按该服务的保留规则单独处理。

### Workspace

删除非默认工作空间会先删除绑定的活动对话。剩下的归档对话按外键 `SET NULL` 解除绑定。该批量路径直接调用仓库删除，不能据此假定执行了单对话的全部文件清理步骤。

### 删除原知识库前的备份

正式版[对话表](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/server/src/db/thread.db.ts#L25-L27)中的原知识库外键为 `ON DELETE CASCADE`。**删除非默认知识库前，先备份并解除重要对话的绑定，包括已归档对话。** 否则绑定对话和消息会随知识库删除。开发版保留历史字段，原知识库管理路径已退役。

## 已知漂移

原知识库问答、单实例一次发送和 Pi Loop 适用于正式版。排查开发版时应从[当前 Chat 路由](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/routes/proxy-provider/chat.routes.ts)和实际任务绑定开始。

## 当前非目标

工作空间不能替代系统级隔离。重新订阅解决的是同一任务的观察和恢复，无法提供外部服务的事务回滚。需要重跑有副作用的操作时，先检查原调用回执和目标系统的状态。

## 相关文档

- [对话工作区](/guide/product/workspace)
- [Provider 与模型运行时](/api/architecture/provider-context)
- [微应用与独立运行时](/api/architecture/microapps)
