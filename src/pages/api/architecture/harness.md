---
title: Harness 与工具边界
description: 核对工具从注册、披露、审批到回执的完整路径，区分开发版 Pi Durable 与正式版的权限判断。
group: 架构
order: 12
---

# Harness 与工具边界

为什么在「扩展 → 能力」看得到某个工具，聊天里却用不了？可以从注册、范围、可用性、模型可见性和实际调用逐层检查。本页说明 [Desktop 开发版](/guide/status/current)的实现，另标正式版 v0.107.1 的差别。

## 五层工具事实

### Registry

工具注册表提供定义和实现。内置工具、按运行环境注册的文枢能力、外部 MCP 服务发现的工具都可能出现。查看已注册名称只是第一步。

### Public Surface

Host 根据使用入口筛选工具。桌面调试、Agent 和远程 MCP 客户端的可见集合可以不同。例如，桌面 Agent 根据模型选择 `apply_patch` 或 `write`、`edit`、`delete`、`move`，远程目录还限制为符合条件的核心能力。

### Availability

工具必须满足当前的环境与授权要求。常见依赖有工作目录、有效的账号连接、浏览器标签页控制权、MCP 的连接状态和 Agent 使用权限。运行开始后权限也可能被撤回。

### ToolExposure

首次进入 Main 时，Host 选出符合条件的内置核心工具，并为其他可用能力提供摘要。Pi 负责按需加载延迟注册的工具，模型可通过 `tool_search` 请求具体定义。已加载集合由原生 `modelTools` 记录。这里没有固定的「排名前 20 个工具」规则。

已选工具组随请求传入，作为使用偏好。它既不排除其他已获准工具，也不授予权限。见[工具披露实现](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/agent/durable-runtime/capability-projection.ts)。

### Invocation

一次真实调用有具体的工具、输入和调用身份。调用前先规范工作空间参数并校验输入格式。审批、执行与回执都要能对应这一次调用。

## Normalize、Policy 与 Approval

1. 原生工具任务把工具 ID、规范化参数和来源固定成 `FrozenNativeCall`。
2. Host 依据当前权限，允许、阻止或等待人工审批。
3. 需要审批时，Pi 保存原调用并等待与它关联的信号。
4. 执行前再检查所有权、工具定义、工作空间、参数与当前策略，核验通过才交给 Harness。

### 当前实现说明

正式版和开发版的底层匹配函数都读取 `toolId` 与 `inputHash`。仅看这个函数会漏掉开发版在外层执行的检查。

[原生审批入口](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/agent/durable-runtime/approval-gate.ts)还校验用户、线程、Run、原生会话、任务、调用 ID、审批 ID 和已固定的参数。工具定义、外部服务绑定或工作空间变化，均可能导致恢复被拒绝。[执行函数](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/agent/durable-runtime/invocation.ts)只为本次核验过的调用传入授权。

## 风险不等于隐藏工具

开发版普通 Agent 审批采用[声明式风险分级](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/packages/core/src/tool-risk.ts)。账号默认关闭自动审批，对话可以继承或覆盖。选中一个等级会覆盖该等级及以下的普通审批。

| 工具行为声明 | 分级 |
| --- | --- |
| 明确只读 | 低 |
| 明确可写、无破坏性且不与外部世界交互 | 中 |
| 明确可写，且具有破坏性或可与外部世界交互 | 高 |
| 必要声明缺失、格式有误，或无法判断 | 未知，不自动放行 |

这套判断只适用于原本需要普通审批的 Host Agent 调用。声明来自工具定义或 MCP 元数据，不能证明第三方实现可靠。工作空间越界、触界浏览器操作策略、已等待的人工审批以及独立的远程权限都需分别检查。具体顺序见[权限判断代码](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/tools/core/permissions.ts)。

## 子任务的授权范围

`delegate_task` 由 Pi Durable 的原生委派逻辑处理。Child 继承父级可授予的工具范围，不能发起下一级委派。Child 调用终端、文件、触界或 MCP 时，同样要经过实际调用检查。详见 [Agent 策略](/api/architecture/agent-strategy)。

## 技能与工具

正式版源码仍包含技能专用执行器。开发版 Main 和 Child 可以按需读取标准 Skill 包。包的清单和操作说明无法自行声明新的可执行权限。文枢的领域工具须按实际注册和就绪状态判断。

## External MCP 的边界

服务必须已启用、已连接、配置有效、有安装声明记录、已发现工具，并且用户已允许 Agent 使用。Host 还会检查注册实现和当前发现的定义是否一致。

内部 ID 采用 `mcp:<serverId>:tool:<规范化工具名>`。传给模型时另用带哈希的名称，并保留到内部 ID 的映射。名称冲突或服务配置改变时，应先重新发现，再核对授权。

## 核对工具回执

工具请求已返回，仍可能携带 `isError`。核对实际结果时需要同时检查状态、错误标志和交付物。调用发出后失去响应，可能已经产生外部影响。系统会保留不确定状态，不能依赖自动重放来补救。

## 设计收益

排查问题时，先确认服务和授权，再看模型是否请求了具体工具，最后核对审批记录和真实回执。这样可以区分「没选用」「不能执行」和「执行后失败」。

- [工具工作台](/guide/configuration/tools)
- [连接 MCP 服务](/guide/configuration/mcp)
- [历史文章 · Mira 的工具现在到底是什么](/blogs/engineering/mira-tool-current-truth)
