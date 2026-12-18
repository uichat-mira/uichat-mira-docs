---
title: Agent 执行与恢复
description: 对照正式版 Pi Loop 与开发版 Pi Durable，说明主任务、单层委派、审批恢复、上下文压缩和轮次上限。
group: 架构
order: 11
---

# Agent 执行与恢复

## 一句话结论

**Desktop 正式版 v0.107.1 默认使用 Pi Loop。开发版已切换到 Pi Durable。** 两份源码的版本字段相同，请按[安装来源和提交](/guide/status/current)判断适用说明。本文把一次智能体任务记为 Run，把接收请求的桌面服务称为 Host。

## 当前主线

| 运行入口 | 正式版 v0.107.1 | 开发版 4c54b55 |
| --- | --- | --- |
| 普通问答 | 默认语言模型直答，可按条件分流到原知识库 | 由主模型流式回答，旧知识库绑定会话只读 |
| Agent | Pi Loop 默认执行，保留 LangGraph 选择 | 新任务和符合条件的恢复只走 Pi Durable |
| 子任务和技能 | 保留通用子任务与旧技能执行器 | 主任务可委派一层 Child，两者均可按需读取标准技能包 |

参见[正式版运行时选择](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/server/src/agent/runtime-selection.ts)和[开发版入口](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/routes/proxy-provider/chat.routes.ts)。下文以开发版为准。

## AgentRun 与原生执行记录

一次请求涉及三份互相关联的记录。

- **应用**把账号、对话、用户消息、助手消息、任务目标和执行设置绑定到 `AgentRun`。准入前先检查模型、附件和上下文，确认对话没有其他未结束的运行。
- **Pi Durable** 在自己的会话里持久化原生任务、调用、回执和审批信号。首次提交使用 Run ID，恢复时查找原提交。
- **UChat** 展示公开活动与正文。断开事件流不会自动撤销已提交的任务。

用户消息、Run 和首个助手消息占位在同一数据库事务中提交，随后才启动原生执行。具体实现见 [chat-transport.ts](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/agent/durable-runtime/chat-transport.ts)。

## 旧引擎的适用范围

正式版通过 AgentGraph 选择引擎。排查旧运行时，可以从 Planner 和最终回答节点继续追踪当时的决策。开发版[只接受 Pi Durable](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/agent/runtime-selection.ts)。开发环境请保持 `MIRA_AGENT_RUNTIME` 未设置，或设为 `durable`。仍指定 `pi_loop` 或 `langgraph` 会在 Agent 准入时被拒绝。

## 主模型与辅助模型

正式版先检查「模型设置」里的编排模型，未单独绑定时会[尝试使用小任务模型](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/server/src/services/provider-proxy.service/resolution.ts#L72-L83)。

开发版在「设置 → 智能体 → 模型配置」选择主模型。新任务的 Main 和 Child [使用同一主模型绑定](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/agent/durable-runtime/configured-model.ts)。辅助模型用于标题、摘要等文本任务，子任务无需再配一个专用模型。具体接入步骤见[模型设置](/guide/configuration/model-settings)。

## 执行、委派与技能

### 主任务直接执行

例如，用户要求「读一遍 README，列出启动命令」。Main 可以调用 `read`，核对工具回执后回答。Pi 负责模型与工具之间的循环，Host 将基础工具和按需加载的能力交给它。

### 单层子任务

Main 可以通过 `delegate_task` 提交一个明确目标和 1 至 8 条验收条件。Child 在独立原生会话内执行，只获得委派输入和父级范围内的工具，不能继续委派。父任务收到结果后仍须整合、核对。比如，子任务已找到命令，不能据此声称命令运行成功。

### 标准技能包

Main 与 Child 均可按需读取已安装且可用的 Skill。可在消息开头使用 `/skill:name` 或 `$name` 指定技能，把 `name` 换成实际包名。技能目录给出摘要，`read` 按需读取 `skill://` 资源。包内说明不增加工具权限。恢复时还要核验已读取资源的内容。

## 工具调用边界

Host 检查工具可用性、参数和工作空间，固定本次调用，再判定允许、拒绝或等待审批。模型可见的工具、允许执行的动作和实际成功的操作应分别核对。可以对照 [Harness 与工具边界](/api/architecture/harness)中的[审批检查](/api/architecture/harness#当前实现说明)。

## 如何判断交付结果

在桌面端「查看执行轨迹」中核对主任务、子任务、工具和回执。用量只计入原生记录中上报的部分，缺失值不能按零费用解释。涉及写入时，再打开目标文件核对内容。遇到外部动作结果不确定，先查看目标系统的实际状态，避免重复提交。

## 审批与恢复

`GET /agent/runs/:runId/events` 订阅原有运行。需要恢复已中断的驱动时，`POST /agent/runs/:runId/recover` 核对原请求、消息、模型和工具范围。重新发送聊天会产生新的请求，不应当作恢复操作。

待审批时，原生任务会等待决定信号，客户端通过对应运行的 `approve` 或 `reject` 接口提交 `approvalId`。原始参数和审批身份来自受保护的审批记录，不能从活动描述重建。缺少现行执行设置的旧 Run 不能按新合同恢复。

## 上下文压缩与轮次

「设置 → 智能体 → 运行设置」中的自动压缩默认开启。Pi 整理模型可见的上下文，原始执行记录仍供核对和恢复。它与用户手动维护的对话摘要分开。

`maxTurns` 限制每个原生会话的工具交互轮次。Main 和 Child 各自计数。一次任务的总请求数、耗时、费用和 Token 用量还取决于模型及调用行为。[源码中的 256](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/agent/execution-settings.ts) 是开发候选默认值。新 Run 固定自动压缩、轮次上限及生效的努力程度，恢复沿用原值。

## 终止语义

| 观察到的结果 | 应用层含义 |
| --- | --- |
| `waiting_approval` | 当前工具正在等待决定，运行尚未结束 |
| `answered` | 有非空、未截断的最终回答，Run 记录为 `completed` |
| `unanswered` | Run 记录为 `failed`。`output_limit` 表示单次输出截断，`turn_limit` 表示已达轮次限制 |
| `blocked` | 外部操作结果存在不确定性，不能据此推断成功或失败 |
| `cancelled` | 已确认取消，执行过的操作不会随之回滚 |

### 失败后的核对

单次工具报错可作为回执返回，供模型继续调整。触及轮次或输出上限时，应先检查已完成的操作，再明确剩余目标。界面保留部分文字并不表示本轮已完成。见[原生结果判定](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/agent/durable-runtime/candidate.ts)。

## 当前明确没有

子任务不能递归扩张。工作空间不保证进程级隔离。持久化也无法保证任意中断均可恢复，或自动撤销已执行的修改。

## Agent Core Benchmark

[Mira Agent Core Benchmark](/guide/benchmark) 展示冻结题库、测试方法和历史结果。比较时请按原报告的版本与条件阅读，不能把旧成绩当作 Pi Durable 的复测结果。

## 当前阶段

可从[开发版的真实协议回环用例](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/agent/durable-runtime/configured-model.test.ts)核对主模型、图片输入和流式响应的验证范围。真实供应商长任务、跨平台和安装包验证仍有边界。选用版本时以[正式发布记录](/guide/status/changelog)为准。
