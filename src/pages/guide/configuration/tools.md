---
title: 工具工作台
description: 查看、配置并调试 Mira 当前的核心工具、动态能力、执行边界与证据。
group: 产品能力
order: 13
---

# 工具工作台

从「扩展 → 能力」查看和调试工具；外部 MCP 的连接和权限在「扩展 → 连接器」管理。下面描述 Desktop dev，不用于解释旧安装包中的工具名。

它可以展示已注册工具、参数、工作空间、调用事件、Artifact 和结构化结果，但需要先记住一条边界：

> **工作台里存在的工具，不等于 Main Planner 本轮一定能看见；Planner 看见，也不等于这一次调用已经获准执行。**

Mira 会分别判断注册、公共工具面、当前可用性、Tool Exposure 和具体 Invocation。

## 当前核心公共工具面

Main Agent 使用以下公开工具类别。工作台的调试能力、Agent 已发现的能力和本轮可调用的工具需要分别判断。

### 阅读与代码理解

- **`list`**：查看工作空间内的目录。
- **`glob`**：按路径模式查找文件；不读取正文。
- **`grep`**：搜索文本、代码符号、配置键和引用。
- **`read`**：打开已知文件，核验实际内容。

Desktop dev 已退役托管 CodeGraph。分析调用链仍可组合上述通用工具；旧 `read_*` 和 `codebase_explore` 名称不要用于编写当前操作说明。

### 文件编辑

当前公开编辑面是 `write`、`edit`、`delete`、`move`。它们由统一的文件修改运行时处理，不会因为工具可见而跳过工作空间、参数和审批检查。

### 搜索

`web_search` 用于搜索公共互联网，需要其配置和网络可用。旧桌面观澜的本地新闻缓存与 `news_search` 已从 dev 退役。

### 终端

当前公共终端入口是 `terminal`。

它不是只能跑一条短命令的简化沙箱，而是完整 Host Runtime，支持：

- shell、Node、Python、Git 和包管理器；
- 临时执行与持久 PTY 会话；
- watcher、开发服务器和 REPL；
- stdout、stderr、timeout、abort 和进程树回收。

Terminal 始终需要审批。工作空间仍是默认执行上下文，但在明确显示真实 `cwd` 并获得审批后，可以执行工作空间外的目标目录；因此不能再把它描述成绝对的 workspace-only 命令盒。

## 动态能力不是固定清单

Mira 还会根据真实服务状态注册或开放其他能力，例如：

- Managed Computer Use Browser；
- 用户已连接浏览器的 Attached Browser；
- 在实际连通且授权的 MCP 服务中提供的能力；
- GitHub 仓库、Issue、Pull Request 和 Actions；
- 问策的外部专家；
- 已连接并允许 Agent 使用的 External MCP Tools。

这些能力可能依赖登录、连接、运行时、用户账号或微应用配置。页面出现入口，不代表后台服务已经 ready；服务 ready，也不代表本轮 Tool Exposure 一定包含它。

## Tool Exposure 如何形成

Harness 先按能力范围、运行时可用性和授权过滤，然后提供紧凑的能力元数据。在匹配具体请求后，渐进解析只披露所需工具的完整参数 Schema；候选目录不等于本轮可调用的工具列表。

工具包偏好和搜索结果都不会自动扩大权限，也不会直接触发调用。遇到工具不可用，先查能力页、服务连接和权限，不要重复执行来碰运气。

## Workspace Root

Workspace Root 仍然是文件读取、编辑和代码核验的重要边界。

使用建议：

- 只绑定当前任务真正需要的目录；
- 操作重要仓库前先确认版本控制状态；
- 写入、删除和移动前先阅读目标；
- 切换项目时同步更新工作空间；
- 不要把整个磁盘当作默认工作空间。

需要注意，Workspace Root 对不同能力的含义并不完全相同：Read / Edit 以它作为严格资源边界；Terminal 则以它作为默认执行上下文，并通过具体调用审批处理工作空间外目标。

## 执行、审批与证据

点击「执行」或由 Agent 发起工具调用后，系统会记录：

- 实际工具与参数；
- 调用身份和输入摘要；
- 审批或阻塞状态；
- 过程事件；
- Artifact；
- 结构化结果；
- 失败、超时或拒绝原因。

工具执行成功，只能说明一次 Invocation 已完成。它不会自动宣布用户目标已经达成。

```text
Tool Result
→ Evidence
→ Planner 判断局部事实和全局完成
→ 最终回答或继续执行
```

工具、Agent 和审批分别负责不同问题：

::: html
<div style="margin:28px 0;padding:20px;border:1px solid var(--hairline,#e6dfd8);border-radius:16px;background:var(--surface-soft,#f5f0e8);">
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;">
    <div style="padding:15px;border-radius:12px;background:var(--canvas,#faf9f5);border:1px solid var(--hairline,#e6dfd8);"><strong>工具</strong><div style="font-size:13px;margin-top:6px;color:var(--body-c,#3d3d3a);">提供明确能力、参数和真实执行结果</div></div>
    <div style="padding:15px;border-radius:12px;background:var(--canvas,#faf9f5);border:1px solid var(--hairline,#e6dfd8);"><strong>Agent</strong><div style="font-size:13px;margin-top:6px;color:var(--body-c,#3d3d3a);">判断下一步、选择具体工具并验收结果</div></div>
    <div style="padding:15px;border-radius:12px;background:var(--canvas,#faf9f5);border:1px solid var(--hairline,#e6dfd8);"><strong>Policy / Approval</strong><div style="font-size:13px;margin-top:6px;color:var(--body-c,#3d3d3a);">决定这一次具体调用是否允许执行</div></div>
  </div>
</div>
:::

进一步阅读：

- [Harness 与工具边界](/api/architecture/harness)
- [MCP](/guide/configuration/mcp)
- [Mira 的工具现在到底是什么](/blogs/engineering/mira-tool-current-truth)
