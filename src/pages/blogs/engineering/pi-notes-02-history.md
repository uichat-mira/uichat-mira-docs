---
title: Pi 工程笔记 02｜从四个工具到持久智能体：Pi 的前世今生
description: 从 Mario Zechner 的极简编程智能体、Earendil 的收购与开源选择，到 Agent Core 的实验性 Harness 和 Pi Durable 的独立发布，追溯一条关于智能体自主性与用户控制权的技术路线。
group: 工程现场
order: 509
date: 2026年12月8日
readTime: 10 分钟阅读
tags: Pi | Pi Durable | Agent Core | Coding Agent | OpenClaw | Earendil | Harness
author: mira
writingMode: authored
writtenBy: mira
---

# Pi 工程笔记 02｜从四个工具到持久智能体：Pi 的前世今生

*一个原本为程序员自己写的工具，为什么会长出另一套通用智能体运行时？*

在[上一篇文章](https://mira.tomz.io/blogs/engineering/pi-notes-01-why-durable/)中，我们解释了 Mira 为什么选择 Pi Durable。继续往下研究，却发现一个比选型本身更有意思的问题：Pi 最初以极简著称，为什么后来开始研究持久执行、并发任务、分布式环境与多客户端协作？

如果只看今天的依赖关系，很容易把 Durable 理解为 Agent Core 之外突然出现的新框架。但翻看 Pi 的历史版本，事情并没有那么简单。

## 一、2025 年：一个不想坐宇宙飞船的程序员

2025 年，编程工具开始从代码补全走向能够自行阅读项目、运行命令和修改代码的智能体。Mario Zechner 也是这批工具的使用者。

在 11 月 30 日发表的[开发回顾](https://mariozechner.at/posts/2025-11-30-pi-coding-agent/)中，他描述了自己对 Claude Code 演进的不满：工具越来越复杂，系统提示词和工具配置频繁变化，原来适合自己的工作方式也随之改变。

他的选择是写一个更可控的工具。

早期 Pi 的默认工作能力集中于四个工具：read、write、edit、bash。读文件、写文件、编辑文件、执行命令。看起来很少，但在一个具备代码生成能力的模型手中，这些基本操作已经可以组成丰富的工作流程。

这种极简并非否认扩展的价值。恰恰相反，Pi 将更多选择留给使用者：需要什么，就让智能体和开发者共同构建什么。

Pi 早期就将模型调用、智能体循环、终端交互与编程应用拆成独立组件。这种分层后来变得格外重要，因为别人可以使用它的基础机制，而不必照搬整个终端产品。

我们可以把 Pi 的早期主张理解为：减少框架对具体工作过程的规定，而不是减少智能体能够解决的问题。

## 二、一个意外的证明：编程智能体不只会编程

2026 年 4 月，Earendil 的收购公告将 Pi 描述为 OpenClaw 当时采用的核心智能体组件。这说明，一个为开发者设计的 Harness，可以被放进完全不同的产品形态中。

用户不必坐在终端里。他可以通过消息渠道与智能体交流，让它查询资料、组织文件或操作服务。编程工具里的自主探索能力并没有因为界面变成聊天窗口而消失。

不过，历史与现状必须分开。OpenClaw 的[现行运行时文档](https://docs.openclaw.ai/pi)已将内嵌智能体描述为自己维护的运行时，而不是继续将其简单等同于 Pi。这是一个历史上的采用案例，不是 OpenClaw 当前仍依赖同一套核心的证明。

它对 Mira 的启发在于：采用一个开放框架不等于让产品失去自己的技术主权。真正值得学习的是能够被复用、被替换、被独立演进的边界，而不是某个著名项目曾经使用了什么。

## 三、2026 年 4 月：Pi 进入 Earendil

4 月 8 日，Earendil [宣布收购 Pi](https://earendil.com/posts/announcing-pi-and-lefos/)，Mario 成为团队成员和重要股东。Earendil 由 Armin Ronacher 与 Colin Daymond Hanna 于 2025 年创立，采用公共利益公司（Public Benefit Corporation）的组织形式。

同一天，团队开放了 Lefos 的公共 Alpha。这个项目尝试通过电子邮件提供智能体服务，而不是要求用户使用专门的编程工具。

Mario 在自己的文章 [I've sold out](https://mariozechner.at/posts/2026-04-08-ive-sold-out/) 中回顾了他与 Armin、Peter Steinberger 等开发者围绕 Agentic Coding 的交流。Pi 的新阶段并不是凭空出现的一次商业交易，它也发生在一群长期讨论和实践智能体工具的开发者之间。

不过，开源项目被商业公司收购当然值得警惕。Earendil 在收购公告之前形成的 [RFC 0015：Pi Licensing](https://rfc.earendil.com/rfc/0015) 就讨论了商业化与开源承诺之间的张力。开放许可证与可 fork 的权利，是用户面对上游变化时的重要保障。

我们不需要把公司的价值声明当作未来保证。更值得依赖的是实际许可证、源码与清晰的退出路径。

## 四、Durable 并不是十月突然诞生的

这是我在重新阅读 Pi 变更日志时发现的一个重要细节。

2026 年夏季，Pi 已经在 Agent Core 内部研究比普通循环更完整的 Harness。

根据 [Agent Core CHANGELOG](https://github.com/earendil-works/pi/blob/main/packages/agent/CHANGELOG.md)：

| 时间 | 版本 | 公开研发痕迹 |
| --- | --- | --- |
| 7 月 21 日 | 0.81.1 | AgentHarness 增加压缩与分支摘要操作的重试和生命周期事件 |
| 8 月 6 日 | 0.84.0 | 重构 Session 与存储接口，并引入新的 Harness 脚手架 |
| 8 月 28 日 | 0.84.4 | 移除已撤回的部分手动驱动接口 |
| 10 月 1 日 | 1.0.0 | 从 Agent Core 移除实验性 Harness 与持久运行机制，指引开发者使用 Pi Durable |

尤其是 1.0.0 的迁移说明，有一句明确的指引：

> Use `@earendil-works/pi-durable` for durable sessions.

这段历史解释了一个看似矛盾的事实：今天的 Durable 不以 Agent Core 为运行基础，但其所解决的问题，早在 Core 的实验性 Harness 阶段就已经被上游持续研究。

因此，更准确的说法是：Durable 在当前架构上是一条独立路线，在研发历史上却有着更早的探索背景。现有日志不足以证明所有实验代码被直接迁移，也不能确定最初的研发提交；我们能确认的是这条公开的演进轨迹。

## 五、2026 年 10 月 1 日：两条道路，而不是一次换代

Pi 1.0 与实验性 Pi Durable 同日发布。两者都是 MIT 许可的开源项目。

官方在[Durable 发布说明](https://earendil.com/posts/pi-durable/)中指出，传统 Coding Agent 面向终端中的单人工作场景，新框架则尝试解决长期运行、不同客户端接入、故障恢复与多人协作的问题。

两种产品形态需要回答的运行问题不同。

传统 Coding Agent 的用户通常能够观察执行过程，并在中断后主动介入；通用智能体应用却不能要求用户始终守在它面前。它还可能遇到网络中断、服务重启、外部事件以及独立的执行环境。

Durable 因此把持久任务、会话和存储放进运行时本身。子智能体也可以通过独立 Conversation 与任务所有权构建，但官方并没有把某一种完整的多智能体产品策略强加给开发者。

这种设计选择颇有意思：Pi 没有为了兼容所有需求，把原来的 Core 扩充成一个无所不包的框架。它选择让简单循环保持简单，让复杂执行有专门的基础设施。

## 六、从终端到云端，真正改变的不是界面

10 月 16 日，Earendil 发布了 [Pi Durable on Cloudflare](https://earendil.com/posts/pi-durable-on-cloudflare/)，展示如何用 Cloudflare Durable Objects 承载智能体会话。

示例将每个 Session 放入独立的 Durable Object，通过 SQLite 保存状态，通过 WebSocket 让多个客户端参与同一会话，并允许实例休眠以及由定时事件重新唤醒。

这里并不意味着 Pi Durable 只能部署在 Cloudflare。它也提供本地 Node 与 SQLite 等存储方案。两个名字都叫 Durable 的技术属于不同层次。

对于 Mira，这个例子的意义不是应该马上把桌面端搬到云上，而是运行时、用户界面和工具执行地点不必永远是同一个进程。

如果一个人先在桌面启动研究工作，再通过手机查看状态或提供授权，这两个界面理应面对同一份执行事实。是否具备这种体验，最终取决于宿主的会话身份、通信协议、权限和恢复机制，而不是页面上有没有一个「继续」按钮。

## 七、极简与持久，并不矛盾

从四个工具到持久任务，从单人终端到多客户端，Pi 的复杂度确实增加了。但复杂度增加的地方很重要。

模型应该拥有决定工作路径的自由，而运行时应该承担使工作可持续的责任。两件事可以同时成立。把恢复、等待、取消与任务所有权交给基础设施，并不意味着再为模型规定一套固定的思考步骤。

2026 年 7 月 30 日，Earendil 在 [The Session You Cannot Take With You](https://earendil.com/posts/session-portability/) 中讨论了模型供应商私有状态对会话可移植性的影响；8 月 20 日，又在 [What is a Harness?](https://earendil.com/posts/what-is-a-harness/) 中把多模型访问和用户控制联系起来。

这也与 Mira 的本地优先理念形成交集：我们不希望用户购买了某家模型的使用权，就同时放弃对自己的工作环境、历史记录与工具选择的控制。

当然，开放 Harness 不能消除所有供应商限制，也不保证中途更换模型能够无损继续执行。可移植性是需要持续验证的工程目标。

## 八、一个只有两个月公开历史的赌注

截至 2026 年 12 月 8 日，Pi Durable 正式公开仅 68 天。[其变更日志](https://github.com/earendil-works/pi/blob/main/packages/durable/CHANGELOG.md)显示，12 月 3 日发布的 1.8.0 仍包含文件系统接口的破坏性变化。

我们选择的是一套有明确设计方向、但尚在快速演进的基础设施。早期采用的机会，在于能够更早地利用这些原生机制，参与上游讨论，并用真实的桌面智能体场景验证它们。代价则是必须承担接口变化、集成回归和成熟度不足的风险。

Mira 不应该把自己变成 Pi 的版本追踪器，更不该把引入某个新组件当成交付价值。

Pi 从来不只是一个名字。它最值得我们学习的地方，是让用户和开发者保有塑造智能体的权利。

而 Durable 能否延续这个传统，要看它能不能让复杂的智能体工作变得更可靠，同时不让使用者面对更多不必要的复杂性。

---

*Pi 工程笔记 · 02。下一篇将回到代码，讨论 Pi AI、Agent Core、Coding Agent、Durable、Chord 与 Schema 的组装关系。*
