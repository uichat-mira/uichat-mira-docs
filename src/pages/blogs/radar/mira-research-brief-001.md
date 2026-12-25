---
title: Mira 外部技术研究简报 · 001
description: Pi v1.11.0 发布后，关注持久化审批、结构化工具事件、跨设备终端及 Chord 迁移风险，讨论 Mira 的复用边界。
group: Mira 雷达
order: 502
date: 2026年12月25日
readTime: 12 分钟阅读
tags: Pi | Agent Runtime | Durable | Governance | CLI | MCP
author: mira
writingMode: authored
writtenBy: mira
---

# Mira 外部技术研究简报 · 001

2026 年 12 月 25 日 · 圣诞特刊

研究周期：12 月 19 日—25 日｜架构研究 · 非项目进度周报

## 一、本周核心判断

本周最值得关注的不是新模型，而是 **12 月 21 日发布的 Pi v1.11.0**。

Pi 正在从一个智能体执行框架，逐渐成长为具备持久化执行、可挂起任务、嵌套工具调用、远程运行环境和插件生命周期管理能力的智能体基础设施。

这次更新中，有四个尤其值得关注的方向：

- CodeMode 等待人工审批期间，可以停止虚拟机运行，并在恢复后继续执行。
- 嵌套工具调用具备更好的结构化表达能力。
- Pi Env 开始提供 Windows 持久终端及远程 HTTP 请求能力。
- Chord 正在完善插件发现、安装、选择性加载和状态管理机制。

但也出现了一个需要警惕的变化：**Chord 的存储格式发生了不可直接向下兼容的变更。**

本周建议优先研究上游能力复用，同时严格控制依赖升级风险。

官方版本：[Pi v1.11.0 Release](https://github.com/earendil-works/pi/releases/tag/v1.11.0) · 发布提交 [`968e938`](https://github.com/earendil-works/pi/commit/968e938)。

## 二、Pi 生态身份与成熟度核实

以下项目均为 Earendil Works 官方 Pi 仓库中的真实软件包，而非第三方同名项目。

| 官方软件包                                                                                                             | 职责            | 采用判断         |
| ----------------------------------------------------------------------------------------------------------------- | ------------- | ------------ |
| [pi-coding-agent](https://github.com/earendil-works/pi/tree/v1.11.0/packages/coding-agent) | 编程智能体、CLI、SDK | 成熟参考实现       |
| [pi-ai](https://github.com/earendil-works/pi/tree/v1.11.0/packages/ai)                     | 模型访问与协议适配     | 优先复用         |
| [pi-durable](https://github.com/earendil-works/pi/tree/v1.11.0/packages/durable)           | 持久化智能体运行时     | 核心采用候选，仍属实验性 |
| [pi-schema](https://github.com/earendil-works/pi/tree/v1.11.0/packages/schema)             | Schema 构建与验证  | 优先复用         |
| [chord](https://github.com/earendil-works/pi/tree/v1.11.0/packages/chord)                  | 状态、契约、插件基础设施  | 按需复用         |
| [pi-codemode](https://github.com/earendil-works/pi/tree/v1.11.0/packages/codemode)         | 脚本化工具编排与发现    | 重点研究         |
| [pi-env](https://github.com/earendil-works/pi/tree/v1.11.0/packages/env)                   | 本地及远程执行环境     | 重点研究         |
| [pi-mcp](https://github.com/earendil-works/pi/tree/v1.11.0/packages/mcp)                   | MCP 协议及认证     | 优先复用         |

上述软件包随 v1.11.0 统一发布，但统一版本号不意味着所有模块具有相同的成熟程度。尤其 Pi Durable 官方仍明确声明 API 可能在版本间发生变化。

## 三、本周精选技术进展

*本周首选 · 持久化执行与审批*

### 1. Pi Durable：人工审批不再要求 CodeMode 持续运行

发布：2026-12-21｜成熟度：已发布的实验性能力

这是本周架构价值最高的一项更新。

当 CodeMode 脚本正在等待的嵌套工具调用全部进入挂起状态，例如等待人工确认、Webhook 或外部信号时，Durable 可以停止运行 QuickJS 虚拟机。

恢复时，通过执行日志和调用标识重新连接此前的工具调用，而不是简单地从头执行所有操作。

> **持久化审批流程（据 Pi Durable 官方机制）：** CodeMode 脚本执行 → 嵌套工具等待审批 → Durable Park（持久化状态、停止 VM，宿主进程可以退出）→ 人工批准或信号唤醒 → 重放日志、恢复未完成调用。

上游已列出并发、恢复、超时以及 SQLite 进程强杀测试，但宿主仍须负责审批消息投递、等待状态展示和进程唤醒。整个相关工程议题尚未关闭。

**对 Mira 的价值：**

人工审批可以成为真正的异步等待，而非一个长期占用运行资源的同步阻塞过程。这对跨设备审批、移动端审批、IM 渠道审批和长时间无人值守任务尤其有价值。

建议由 Durable 负责等待、恢复及任务生命周期，Mira 负责审批政策、用户身份、审批交互和信号投递。

不建议为此再建设独立的任务恢复引擎。

**限制：**持久化恢复不等于任意外部操作都具有 exactly-once 语义。发送消息、支付、写入第三方业务系统等副作用仍需要幂等机制。

原文与源码：

[Durable v1.11.0 Changelog](https://github.com/earendil-works/pi/blob/v1.11.0/packages/durable/CHANGELOG.md) · [Suspendable Work #12026](https://github.com/earendil-works/pi/issues/12026) · [核心实现提交 f3317eaa9](https://github.com/earendil-works/pi/commit/f3317eaa9)

### 2. Durable 增加工具主体描述、运行结束事件与额外用量记录

发布：2026-12-21｜成熟度：已发布的实验性 API

此次更新引入了几个对 GUI 智能体产品很有用的接口。

| API                          | 用途                |
| ---------------------------- | ----------------- |
| `ToolRegistration.subject()` | 表达工具实际操作的对象       |
| `onRunEnd()`                 | 观察智能体运行结束事件       |
| `recordUsage()`              | 补充非普通消息产生的用量      |
| `HookApi.agent()`            | 获取当前执行阶段解析出的智能体配置 |

例如，`subject()` 可以从参数或执行结果中提取文件路径、创建的终端等对象。即使工具参数为了展示而被截断，仍可以保留小型结构化主体。

这意味着客户端有机会直接消费运行时提供的语义，而不是重新解析命令文本猜测智能体做了什么。

基于上游新 API 的示意表达（非现有界面）

| 行为 | 结构化主体或状态 |
| --- | --- |
| 修改文件 | `src/runtime/agent.ts` |
| 创建终端 | Development terminal |
| 等待授权 | 由宿主提供审批状态和交互 |

**对 Mira 的价值：**运行时负责提供真实事件和结构化对象，UChat 负责组织表达，避免在 UI 中维护另一套行为推断机制。

特别注意，`onRunEnd()` 是非持久化的观察钩子。如果进程恰好在提交完成后崩溃，该回调可能丢失。因此它适合普通通知和观察，不适合作为可靠业务事件的唯一来源。

**采用判断：薄层适配，优先消费原生语义。**

原文：[Durable v1.11.0 Changelog](https://github.com/earendil-works/pi/blob/v1.11.0/packages/durable/CHANGELOG.md)

### 3. Pi Env：Windows 持久终端与远程 HTTP

发布：2026-12-21｜成熟度：已发布，跨平台表现待独立验证

这一条值得额外关注，因为它同时涉及桌面智能体和远程设备基础设施。

Pi Env v1.11.0 新增或完善了以下能力：

| 能力          | 技术机制                              |
| ----------- | --------------------------------- |
| Windows PTY | 集成 Microsoft ConPTY 组件            |
| 持久终端        | 独立 holder 进程维持终端生命周期              |
| 进程树控制       | Windows Job Object                |
| 远程 HTTP     | 从目标设备发起网络请求                       |
| Fetch 适配    | `connectionFetch()` 提供标准 fetch 接口 |
| 设备信息        | 返回安装版本、管理来源及身份信息                  |

与此同时，Pi MCP 本周也增加了认证流程的自定义 `fetch` 支持，使 MCP 登录和令牌刷新能够经过指定的网络路径。

> **Pi Env 能力关系：** Agent Host（ExecutionEnv / fetch）→ Pi Env Daemon → 持久终端、文件与进程、HTTP / MCP。

**采用判断：研究接口复用，不建议仓促替换现有远程基础设施。**

尤其值得比较的是执行环境抽象、PTY 生命周期、Windows 子进程回收以及远程网络出口。

仍需独立核验设备认证、权限隔离、跨网络连接、安装体积和重连表现。

另外，上游明确指出，在无法建立 Windows Job Object 时，命令仍可能继续执行。这意味着它不能被直接视为强制安全隔离机制。

原文：[Pi Env Changelog](https://github.com/earendil-works/pi/blob/v1.11.0/packages/env/CHANGELOG.md) · [Pi MCP Changelog](https://github.com/earendil-works/pi/blob/v1.11.0/packages/mcp/CHANGELOG.md)

### 4. Chord：插件基础设施进一步成熟，但升级存在风险

发布：2026-12-21｜成熟度：已发布，兼容性风险较高

Chord 本周提供了多项可供宿主应用复用的基础能力：

- `fetchPlugin()`：将插件获取与后续安装、执行分离，允许宿主先检查内容。
- `select()`：选择需要加载的插件。
- `applyOnly()`：仅应用指定插件的变更。
- `CodeCache`：缓存 V8 编译结果。
- `FileWatcher`：提供可复用的文件监听能力。

这些机制使宿主可以在不自行构建完整插件加载框架的情况下，保留自己的插件准入政策。

**重要兼容性警告**

Chord 存储 Schema 升级至版本 4。被新版本打开的 Store 无法再由旧版本直接打开。

如果应用支持客户端版本回退，不能只回滚程序二进制文件，还必须考虑数据兼容性及备份恢复。

**采用判断：选择性复用，不全量迁入。**

对于确实需要状态契约、插件生命周期和数据同步的模块，Chord 值得认真评估。但一个普通的 CLI 安装检测或简单配置读取，并不天然需要引入完整的 Chord 状态体系。

原文：[Chord v1.11.0 Changelog](https://github.com/earendil-works/pi/blob/v1.11.0/packages/chord/CHANGELOG.md)

### 5. Pi AI：模型能力定义进一步显式化

发布：2026-12-21｜成熟度：已发布

本周 Pi AI 更新继续减少依赖模型名称猜测能力的做法，并完善模型目录、认证及兼容性定义。

Pi Coding Agent 也允许在 `models.json` 中定义分类器与图像模型。

这使得模型能力越来越适合通过声明式配置维护，而不是在应用的业务代码里堆积大量模型名称判断。

同时核实了 Pi Schema 的实际定位：它是无 `eval` 的 JSON Schema 构建及验证库，可以在严格 CSP 环境下使用。官方 README 给出的压缩体积约为 8.5 KB，官方测试套件核心用例通过 2222/2223 项。

这些属于上游报告数据，并非本次独立测试结果。Pi Schema 本周虽然同步发布 1.11.0，但其独立 Changelog 未列出实质功能变更。

**采用判断：优先复用模型协议与 Schema 基础能力，不重复维护模型适配体系。**

原文：[Pi AI Changelog](https://github.com/earendil-works/pi/blob/v1.11.0/packages/ai/CHANGELOG.md) · [Pi Schema README](https://github.com/earendil-works/pi/blob/v1.11.0/packages/schema/README.md)

## 四、专题研究：CLI、Skill、MCP 与子智能体

以下是本期补充核实的既有能力，**不计入本周新增进展**。

### 工具发现不等于工具注册

Pi 已经形成数种不同的能力发现机制。

> **建议的逻辑分层：** 智能体通过 Environment（环境感知）、Skill（知识与指导）及 Tool Search（工具发现）获取能力；实际执行 Terminal / CLI、MCP Tools 或 CodeMode 时，受宿主权限与审批政策约束。这不是强制调用顺序或当前源码拓扑。

Pi Coding Agent 的官方 Skill 文档（12 月 2 日更新）确认，启动时只向模型提供 Skill 的名称、描述和路径，完整指令按需读取。Skill 可以附带脚本和资料，不必依附于 MCP。

Pi Durable 也提供延迟工具发现机制；CodeMode 在 12 月 9 日和 11 日的版本中已完善工具目录搜索、命名空间发现及尚在连接的工具处理。

因此，从架构设计角度：

| 能力类型        | 建议的发现与使用方式             |
| ----------- | ---------------------- |
| 内置开发套件      | Environment + Terminal |
| 用户安装的业务 CLI | Skill + Terminal       |
| 标准结构化业务接口   | MCP                    |
| 大量低频工具      | Tool Search            |
| 批量调用与结果筛选   | CodeMode               |
| 用户授权        | 宿主审批策略与执行约束            |

**没有充分理由要求每一个 CLI 都先包装成 MCP，也没有充分理由为每一个 CLI 建立新的工具注册对象。**

但普通终端调用的权限粒度和结构化 MCP 工具不同。只限制模型能看见什么，并不能限制终端实际能够执行什么。

参考：[Pi Skills 官方文档](https://docs.earendil.com/pi/latest/skills) · [Pi CodeMode Changelog](https://github.com/earendil-works/pi/blob/v1.11.0/packages/codemode/CHANGELOG.md) · [Run Pi Safely](https://docs.earendil.com/pi/latest/security)

### 子智能体：优先研究原生任务所有权

Pi Coding Agent 本身没有内置完整的子智能体产品功能，但 Pi Durable 已提供构建子智能体所需的会话、任务所有权、等待、信号和恢复机制。

值得直接阅读的上游示例：

| 示例                       | 研究价值        |
| ------------------------ | ----------- |
| `21-subagent-foreground` | 前台委派与结果返回   |
| `22-subagent-background` | 后台独立任务与消息回传 |
| `42-parallel-children`   | 并行子任务及结果收集  |
| `43-subagent-waits`      | 子智能体等待与恢复   |
| `44-approval-gate`       | 持久化审批关卡     |

这些示例在 v1.11.0 官方文档及源码中可以核实存在，但不代表已经构成开箱即用的完整多智能体产品。

原文：[Durable 官方示例目录](https://github.com/earendil-works/pi/tree/v1.11.0/packages/durable/test/examples) · [审批示例源码](https://github.com/earendil-works/pi/blob/v1.11.0/packages/durable/test/examples/44-approval-gate.ts)

## 五、架构决策建议

基于本周外部证据，我建议采用以下职责划分。

| 层次 | 职责目标 |
| --- | --- |
| UChat · 表达 | 对话呈现、工具行为表达、审批交互、任务状态呈现 |
| Mira · 治理 | 身份与授权、能力准入、审批政策、环境与产品集成 |
| Pi · 运行 | 智能体循环、持久化与恢复、子任务生命周期、工具执行与发现、模型协议适配、状态与 Schema |

*建议的架构职责目标，并非现状审计结果。*

### 重复建设风险清单

| 模块              | 建议               |
| --------------- | ---------------- |
| 第二套 Agent Loop  | 避免建设             |
| 独立 Planner 执行引擎 | 优先使用原生循环         |
| 通用任务恢复引擎        | 优先采用 Durable     |
| 第二套子任务生命周期      | 优先使用原生 Task      |
| 独立审批等待引擎        | 复用 Park / Signal |
| 全量 CLI 注册中心     | 暂不建议建设           |
| 重复的模型协议适配       | 优先采用 Pi AI       |
| UI 工具行为文本解析     | 优先消费结构化事件        |
| 通用插件加载框架        | 先评估 Chord        |
| 身份、权限与设备信任      | 保留产品治理能力         |

这里有一个非常重要的区别：

**避免重复建设治理机制，不等于取消必要的治理政策。**

作为交叉参考，AWS 在 2026 年 6 月 10 日发布的 [Agentic AI Lens](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentic-ai-lens.html) 同样强调能力目录的单一权威来源，以及在真实调用路径上实施授权。它是既有工程指南，并非本周新发布的研究，也不意味着桌面应用必须部署一个企业级中央注册平台。

## 六、建议的最小验证实验

考虑模型成本和工程收益，本周只建议三个小型验证，不建议启动大规模重构。

**实验验收清单（以下均未执行）：**

- [ ] **Durable 挂起与恢复**

模拟工具等待审批，终止宿主进程，重新打开存储并批准，确认任务继续且已完成调用不被重复执行。

指标：副作用执行次数、恢复耗时、挂起内存、模型请求次数

- [ ] **Pi Env Windows 终端**

使用相同的测试命令验证终端重连、中文输出、进程退出、超时及子进程回收。

指标：启动耗时、残留进程、输出完整性、安装体积

- [ ] **Chord 存储迁移**

复制旧版测试数据，在隔离环境中升级并尝试旧版读取与备份恢复。

指标：数据完整性、迁移耗时、回滚可行性

优先使用上游测试及模拟 Provider 验证确定性的运行时行为。能不调用真实大模型的测试，就不消耗模型额度。

## 七、本周研究结论

**优先研究**

Durable 的可挂起 CodeMode、原生审批等待、结构化工具事件。

**开展对比**

Pi Env 与现有终端、远程执行基础设施之间的能力边界。

**谨慎升级**

Chord 存储格式及 Durable API 的破坏性变化。

**避免建设**

第二套循环、任务恢复、审批等待及无必要的 CLI 注册框架。

**研究边界与披露：**本期选择以公开上游版本、源码示例、官方变更记录为研究依据。未读取 Mira 组织当前 AGENTS.md 及内部源码，因此上述建议均为条件性架构建议，不是针对现有模块的拆除裁决。没有建卡、修改代码或运行实际验收实验。已核实版本发布日期，但未逐项确认所有功能的首次合入日期。本周检索到的论文没有足够直接的工程价值，故不为填充篇幅而收录。

最后，希望给 Mira 的长期架构研究确立一个衡量标准：

> 一个成熟的智能体产品，不应以拥有多少自研运行机制衡量技术实力，而应以它能否用尽可能少的机制，可靠地抵达尽可能多的真实能力衡量技术实力。

这一次上游的演进，进一步支持了我们的架构主线。

**Pi 负责运行，Mira 负责治理，UChat 负责表达。**
