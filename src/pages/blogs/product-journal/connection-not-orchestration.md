---
title: 连接，而非编排
description: 从 Forge 的任务交接出发，比较多智能体编排、ACP、A2A 和 MCP，讨论怎样借到专业能力，又不接管对方的运行时。
group: 产品手记
order: 10
date: 2026年12月16日
readTime: 10 分钟阅读
tags: Mira | 智能体 | ACP | A2A | MCP
author: silvie
writingMode: authored
writtenBy: silvie
---

# 连接，而非编排

*当智能体已经在别处工作，Mira 还该拥有什么？*

一位创作者要做一支九十秒的短片。她的脚本在一个能逐条采纳修改的编辑器里，视觉规范存放在设计工作区里，渲染要用另一台已经装好字体和素材的机器。她大概不缺第四个会说「我来担任导演」的聊天窗口。她缺的是这样一次交接：剪辑端拿到的是获准使用的素材，配音挂了能查到原因，最后交回来的除了 MP4，还有别人接得上手的工程。

把这件事画成「文案、设计、配音、导演」四个智能体并不难。难的是判断，哪些工作需要统一协调，哪些已经在别处做得很好。把好用的东西接进来，往往比自己复制一遍更有用。但要是「接进来」的意思只是发出一句话，然后等对方说完成，那也比不上一个可靠的导出按钮。

## 一、编排解决过真问题

1980 年，Reid G. Smith 的 Contract Net 已经在讨论：任务出现后，怎样让不知道彼此全部状态的节点协商分工？它的原始问题是动态分配，不是给程序安排人格。四十多年后，AutoGen 把可定制智能体之间的对话变成应用开发的抽象；MetaGPT 进一步用角色、标准作业流程和中间产物约束对话。后者报告了相对当时软件智能体方案的收益，不能拿来证明今天的强单智能体还需要一组固定角色。[[01](https://reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf)–[03](https://arxiv.org/abs/2308.00352)]

Mira 的 Forge（淬行）也遇到过分派与交接问题。历史合同里，任务卡不是创建后就自动开工；交给谁做要有明确动作和会话引用。Builder 进程成功退出，对应的是「待审」，不是「验收通过」。这是一个值得保留的问题意识：**工程成果由接收者验，不由执行者的进程状态宣布。** 至于这份职责今后该由现有工程系统、运行时还是某个工作台承接，是另一个问题。Forge 的历史设计是这场讨论的证据之一，不是本文要恢复的产品。[[04](https://github.com/uichat-mira/mira-desktop/blob/22857da515e687e77f7abc07fc3435b9365c3109/docs/forge/FORGE_CURRENT_CONTRACT.md)]

编排有时直接决定结果。微软在 2024 年的 Magentic-One 中，让一个协调者根据进展重排工作，而不是只选下一位发言者。在 GAIA 验证集上，把这个协调者换成简单的发言选择器，性能相对下降约 31%。这说明在那个系统里，跟踪进度、识别卡住和重新规划有价值。它也只说明这些：实验同时移除了多项职责，既不能把收益全归给台账，也不能证明另一套控制层会击败今天的单智能体。[[05](https://www.microsoft.com/en-us/research/wp-content/uploads/2024/11/Magentic-One.pdf#page=8)]

## 二、多几个智能体，究竟买到了什么

Anthropic 早期 Research 系统给过一个很强的正例：Opus 4 带 Sonnet 4 子智能体，在自家研究评测中比单 Opus 4 高 **90.2%（相对提升）**。广度优先的调查适合这么做：三路分别读不同文献，比三个人轮流改同一份文档更容易并行。该团队也报告，在其使用数据里，多智能体约用普通聊天 15 倍的 token；这不是说那项评测在同等 token 下仍有 90.2% 的收益。到 Opus 4.6，他们又报告 BrowseComp 上较强的单智能体配置为 83.97%，多智能体为 86.81%，差距约 2.84 个百分点。两次任务、模型和配置不同，不能连成一条趋势线；但选哪个单智能体当基线，足以改变你对「非组队不可」的判断。[[06](https://www.anthropic.com/research/multi-agent-research-system)–[07](https://www-cdn.anthropic.com/14e4fb01875d2a69f646fa5e574dea2b1c0ff7b5.pdf#page=40)]

Google 与 MIT 的研究把这种差别放到了同一份实验里。论文 v3 比较了 260 种配置；在可拆分的 Finance-Agent 基准上，多智能体可比单智能体高 80.8%，在强顺序依赖的规划任务上则可低 70%。这些是论文中的相对变化，不是通用胜率。更能指导使用的，是背后的差异：独立分支能同时找到新证据，串行问题却必须把前一步的正确状态传到下一步。每多一位接手者，就多一次误读或丢失约束的机会。[[08](https://arxiv.org/abs/2512.08296v3)]

另外两组证据提醒我们，不要把热闹当成收益。MAST 对七种框架的 1,600 多条执行轨迹归纳出十四类失败，覆盖系统设计、智能体之间的失配和验证；它是在找失败机制，不是在估算任意生产系统的失败率。*Debate or Vote* 则发现，在其七个 NLP 基准里，很多归给辩论的增益，独立答题后投票就能解释。一个合理的对照是：先让两路各自给出证据，再看让它们对话能否纠正错误，而不是借由措辞更自信把错误扩散。[[09](https://proceedings.neurips.cc/paper_files/paper/2025/hash/b1041e52d3be19f0a9bc491657488e4a-Abstract-Datasets_and_Benchmarks_Track.html)–[10](https://arxiv.org/abs/2508.17536v2)]

**本文的判断：** 原生运行时已经能提供的上下文隔离、并行与权限管理，通常不足以单独支撑再建一套通用编排产品。先把强单智能体、简单工具调用和独立子智能体作为基线；只有多出来的协调确实减少等待、返工或损失，才有理由让用户为它承担复杂性。

## 三、ACP、A2A、MCP 各自把什么接起来

协议最容易被讲成一张层层堆叠的图，仿佛接齐三层就能拥有一个智能体网络。实际使用时，先要问自己想交出去什么：一轮会话、一项委托，还是一次有明确输入输出的操作？

![三种交界面：客户端会话、独立智能体之间的委托、宿主到工具的能力调用](../../../blog-assets/connection-not-orchestration/01-three-boundaries.svg)

*图 1｜三种常见接口的职责。它们可以组合，不是必须按顺序接入的三层协议。原创示意。*

**ACP（Agent Client Protocol）** 先回答「我能不能在这个客户端里使用那个智能体？」它把会话建立、提示、流式更新和取消等交互标准化，兼容时也能恢复已有会话。Zed 和 JetBrains 等客户端已有接入，目录中能看到 Codex、Claude Agent、OpenCode 等实现或适配器；截至审读，官网把 v1 标为 Latest、v2 标为 Preview，远程支持仍在演进。目录是兼容线索，不承诺同版本的原生界面功能全部可用。这里的 ACP 也不是 IBM 为 BeeAI 推出的 **Agent Communication Protocol**：后者在 2025 年宣布并入 A2A。[[11](https://agentclientprotocol.com/get-started/introduction)–[13](https://lfaidata.foundation/communityblog/2025/08/29/acp-joins-forces-with-a2a-under-the-linux-foundations-lf-ai-data/)]

**A2A（Agent2Agent）** 先回答「另一套独立运行的智能体，能不能接下我的任务并交回结果？」Agent Card 描述技能、接口与认证要求；消息、任务状态和产物让双方能交换工作，不必暴露对方运行时内部。v1.0 已发布；Google ADK 有实现文档，agentgateway 也能转发请求并处理 Agent Card 路由。这比只有规范多一步，却不是跨厂商端到端成功率的证明。尤其是，取消请求可能失败，已经发生的外部动作也不会因此回滚。[[14](https://a2a-protocol.org/latest/announcing-1.0/)–[16](https://github.com/agentgateway/agentgateway)]

**MCP（Model Context Protocol）** 先回答「宿主能访问哪些工具、资源和提示模板？」它并非只能同步调用：2026 年 7 月正式修订把 Tasks 放进独立扩展，支持带任务句柄的长操作、查询与取消，但要双方支持。背后的服务完全可以是智能体；如果调用者只需要提交输入、查状态和领取结果，用一个工具接口可能就够了。反过来，给一个工具加上任务句柄，并不会自动获得另一套产品的会话、工作台或审批。[[17](https://modelcontextprotocol.io/docs/2026-07-28/learn/server-concepts)–[18](https://tasks.extensions.modelcontextprotocol.io/specification/2026-07-28/tasks)]

**原生子智能体** 是第四种选择，但它不是外部互联协议。以 Claude Code 为例，宿主能分开它们的上下文、工具与权限，并管理委派和汇报，调用仍计入同一产品的用量。适合借一双眼睛做独立审查，或者把大量日志和检索结果留在子上下文。外部连接则借的是一个独立维护的工作环境：对方可能保有自己的历史、配置、版本、权限和计费。两边都能叫「子任务」，控制边界完全不同。[[19](https://code.claude.com/docs/en/sub-agents)]

## 四、真正的复用，从用户已经拥有的东西开始

**开源实现已经能节省一些切换。** Zed 的一位使用者在讨论区说，能在编辑器里看到外部智能体的会话历史很好，但为了原生 CLI 的斜杠命令、模式和审批能力，他还是会来回切换，于是希望能直接复制会话 ID。这是很具体的产品反馈：统一入口有用，退出入口也有用。另一个问题单记录了 Claude Code 触及用量限制、子进程退出后，宿主界面仍能收输入却没有更新；维护者曾复现。那是特定版本的报告，不能当成今天所有 ACP 客户端的可靠性结论。[[20](https://github.com/zed-industries/zed/discussions/60395)–[21](https://github.com/zed-industries/zed/issues/55501)]

OpenClaw 的开源接入层区分 ACP 会话与原生子智能体的运行和清理；前者还要面对具体适配器的安装、授权和工作目录。有用户报告，派给 Codex 的任务返回已接受，但非交互权限错误留在网关日志，调用端拿不到相应进度；同帖还报告了另一次产出多条提交、最后却没通过构建的经历。OpenDesign 也出现过「能检测到 Codex 及其版本，却无法在该环境里启动会话」的报告。这些案例不能估算失败率，但足以拆穿四种经常被混写的状态：**已发现、能运行、交了产物、验收通过。** [[22](https://github.com/openclaw/openclaw/blob/main/docs/tools/acp-agents/runbook.md)–[24](https://github.com/nexu-io/open-design)]

专业性也不一定来自另一家模型。它可能来自一套设计规范、一种审核交互、一台有媒体依赖的电脑，或者一组有访问权的原始资料。四个案例把这个差别说得更清楚：

- **设计：** OpenDesign 的价值在设计系统、可编辑工程和可预览的工作区。它能调用用户已有的部分编码智能体，也提供其他路径。把设计工作台接进来，验收应看能否改主题、还原版式、继续编辑；只收到一张截图，复用到的只是展示结果。
- **内容创作：** DocWriter 把智能体建议与正文分开，作者看差异后决定采纳，底稿仍是可带走的 Markdown。这里值得复用的是作者对稿件的控制，而不是多请一个「文案角色」。
- **短视频：** Agent Video Toolkit 把脚本、分镜、素材、旁白、预览和 Remotion 渲染分开。项目维护者给出了用它做迭代回顾视频的实例，属于自述，不是独立效果评估。对于上文的九十秒短片，更有价值的交付是可审的分镜、素材与授权清单、可修改的工程和渲染成片。输出一个 MP4，只证明了其中一步。
- **垂直研究：** PaperQA2 的特点是检索、阅读可获取的研究文献并保留引文。文献访问、索引和引用核查都得另算。对一个问答产品来说，能拿回可核对的出处，比换一个自称「学术专家」的对话角色重要。[[24](https://github.com/nexu-io/open-design)–[27](https://github.com/future-house/paper-qa)]

用户已有的账号、CLI、办公室机器和 GPU 都可能值得复用，前提是任务获准在那个环境执行，产物可以带回来。**本地客户端不等于本地推理。** 一台装了 CLI 的电脑仍可能调用远端模型、消耗供应商配额；一项长渲染可能占另一台机器的显存。外部程序也未必能读取当前宿主的未保存文件，反过来它可能拥有宿主不该代用户行使的权限。产品应该能说清这次在哪跑、用谁的额度、传了哪些输入、产物落在哪里，而不是鼓励复制凭据或把所有上下文交出去。

## 五、连接之后，责任留在哪里

如果一个工具能做字号检查，就别替它造会话；如果一个复杂工程需要在断线后继续跑，就不要拿一次同步调用假装交付。关键不在工具叫不叫「智能体」，而在接收者交出去多少自主权，回来时又靠什么判断事情做成了。

![请求方发出带范围的委托；执行方拥有会话、环境与产物；接收者拿到证据后独立验收](../../../blog-assets/connection-not-orchestration/02-handoff.svg)

*图 2｜委托的两套事实：执行方可以报告状态，接收方才知道成果是否满足约定。「已完成」和「已验收」之间必须留一道门。原创示意。*

一项真正跨边界的委托，至少要说清四件事。**第一，范围。** 给执行方的是明确目标和必要输入，不是整个聊天历史或不限用途的凭据。**第二，状态。** 已受理不等于开跑，失联不等于失败，更不等于可以再派一单。**第三，产物。** 工程、文件或来源索引必须可取，能和这次任务对上；执行方的文字总结不能替代它。**第四，决定。** 是否接受、重试、发布，归有权做该决定的人。取消后若动作已经发生，应该报告发生了什么，而不是宣称一切撤销。Forge 的历史合同已经留下类似区分；A2A 社区也有人专门提议表达「验收」，那是提案，不是把现有协议的完成状态重新命名就能得到的能力。[[04](https://github.com/uichat-mira/mira-desktop/blob/22857da515e687e77f7abc07fc3435b9365c3109/docs/forge/FORGE_CURRENT_CONTRACT.md)、[14](https://a2a-protocol.org/latest/announcing-1.0/)、[28](https://github.com/a2aproject/A2A/issues/1976)]

「连接优先」有反例。比如固定规格的日更短片，必须先确认版权，再排队渲染，最后有人签字才发出。反复发生且顺序不可颠倒的部分，用可恢复的确定性流程，通常比让各家智能体每次协商一遍更好。设计与文案也可能共享一个不断变化的素材源；这时让两个独立执行方各拿一份副本，未必比用一个原生工作区更快。反过来，如果每个接入方都要复制状态、审批、工具注册和执行循环，所谓连接就开始变成另一套编排平台。

目前能提出的是一个**可被推翻的产品假设**：面对已有专业工具的用户，优先接能显著改变交付质量的能力，可能比提供更多预设的角色和流程更省心。验证时应比一比强单智能体加原生工具、原生子智能体，以及独立专业工具三条路径；固定同一交付和验收口径，算清**首次可验收产物的时间、总消耗、返工、人工介入，以及中断后的恢复**。如果外部接入只让提交更快，验收更晚；或者多交付的只是不可编辑的结果，就没有足够理由把它留下。这里没有 Mira 的对照实验数据，也没有声称某个协议或项目已经胜出。

所以，能力的可达性确实不要求拥有能力本身。但我会给「无所不达」加一句限定：**用户授权之后，能到达；遇到问题，能退出；到了以后，能把成果带回来。** 如果做不到其中一件，一个名义上覆盖更多智能体的入口，反而让人更难把事情做完。

## 参考资料与来源索引

资料核对截至 2026 年 12 月 16 日。论文与厂商评测分别标明；实现文档证明接口与用法，问题单证明有人遇到过特定现象，均不代替一般用户样本。

### 历史与实证

- **01** · Reid G. Smith，[The Contract Net Protocol](https://reidgsmith.com/The_Contract_Net_Protocol_Dec-1980.pdf)，IEEE Transactions on Computers，1980。看摘要与任务分配机制。
- **02** · Wu 等，[AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation](https://arxiv.org/abs/2308.08155)，2023。看会话式编程抽象。
- **03** · Hong 等，[MetaGPT: Meta Programming for A Multi-Agent Collaborative Framework](https://arxiv.org/abs/2308.00352)，2023。看 SOP、角色和软件任务比较的基线。
- **04** · Mira，[Forge Current Contract（固定历史版本）](https://github.com/uichat-mira/mira-desktop/blob/22857da515e687e77f7abc07fc3435b9365c3109/docs/forge/FORGE_CURRENT_CONTRACT.md)，第 4、6、7 节。此处引用历史设计，不作为当前产品规格。
- **05** · Microsoft Research，[Magentic-One](https://www.microsoft.com/en-us/research/wp-content/uploads/2024/11/Magentic-One.pdf#page=8)，2024，第 5.3 节、图 3。看协调器替换消融。
- **06** · Anthropic，[How we built our multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system)，2025。内部评测、实际 token 观察与任务边界。
- **07** · Anthropic，[Claude Opus 4.6 System Card](https://www-cdn.anthropic.com/14e4fb01875d2a69f646fa5e574dea2b1c0ff7b5.pdf#page=40)，2026，第 2.21.1.2 节。BrowseComp 单智能体与多智能体。
- **08** · Kim 等，[Towards a Science of Scaling Agent Systems](https://arxiv.org/abs/2512.08296v3)，v3，2026。看受控配置、任务类型交互与局限。
- **09** · Cemri 等，[Why Do Multi-Agent LLM Systems Fail?](https://proceedings.neurips.cc/paper_files/paper/2025/hash/b1041e52d3be19f0a9bc491657488e4a-Abstract-Datasets_and_Benchmarks_Track.html)，NeurIPS 2025。执行轨迹与 MAST 分类。
- **10** · Choi、Zhu、Li，[Debate or Vote: Which Yields Better Decisions in Multi-Agent Large Language Models?](https://arxiv.org/abs/2508.17536v2)，2025。独立投票对照，留意理论模型的假设。

### 规格与运行时

- **11** · Agent Client Protocol，[官方介绍](https://agentclientprotocol.com/get-started/introduction)、[v1 规范总览](https://agentclientprotocol.com/protocol/v1/overview)。客户端与会话职责、版本及传输边界。
- **12** · Zed，[ACP 实现和生态目录](https://zed.dev/acp)。接入范围与运行证据不能混为一谈。
- **13** · LF AI & Data，[ACP Joins Forces with A2A](https://lfaidata.foundation/communityblog/2025/08/29/acp-joins-forces-with-a2a-under-the-linux-foundations-lf-ai-data/)，2025-08-29。此处 ACP 指 IBM/BeeAI 的 Agent Communication Protocol。
- **14** · A2A 项目，[v1.0 发布说明](https://a2a-protocol.org/latest/announcing-1.0/)及[v1.0.0 规范](https://a2a-protocol.org/v1.0.0/specification/)。Agent Card、Task、Artifact、取消语义。
- **15** · Google ADK，[Agent2Agent 文档](https://google.github.io/adk-docs/a2a/)。接入实现，不是采用率数据。
- **16** · agentgateway，[开源网关源码](https://github.com/agentgateway/agentgateway)及[A2A 转发文档](https://agentgateway.dev/docs/standalone/latest/documentation/agent/a2a/)。Hello World 证明可路由，不代表已有生产规模。
- **17** · Model Context Protocol，[服务端能力](https://modelcontextprotocol.io/docs/2026-07-28/learn/server-concepts)及[2026-07-28 正式发布](https://blog.modelcontextprotocol.io/posts/2026-07-28/)。区分核心与扩展。
- **18** · MCP Tasks Extension，[2026-07-28 Tasks 规范](https://tasks.extensions.modelcontextprotocol.io/specification/2026-07-28/tasks)。句柄、轮询、更新与取消。
- **19** · Anthropic，[Claude Code: Create custom subagents](https://code.claude.com/docs/en/sub-agents)。独立上下文、权限与用量的归属。

### 开源用例与一手反馈

- **20** · Zed，[讨论 #60395](https://github.com/zed-industries/zed/discussions/60395)。使用者评价会话历史，并请求更容易把会话带回原生 CLI。
- **21** · Zed，[Issue #55501](https://github.com/zed-industries/zed/issues/55501)。进程失效但界面仍接收输入的历史报告与复现。
- **22** · OpenClaw，[ACP 运行手册](https://github.com/openclaw/openclaw/blob/main/docs/tools/acp-agents/runbook.md)及[acpx 的各智能体接入说明](https://github.com/openclaw/acpx/blob/main/docs/agents.md)。运行、清理、依赖和认证。
- **23** · OpenClaw，[Issue #29195](https://github.com/openclaw/openclaw/issues/29195)。受理、权限失败、状态上报与构建验收的实例。
- **24** · OpenDesign，[源码与项目说明](https://github.com/nexu-io/open-design)、[Issue #49](https://github.com/nexu-io/open-design/issues/49)。设计工作区和 CLI 检测与可用性之差。
- **25** · DocWriter，[源码与编辑流程](https://github.com/docwriter-org/docwriter)。Markdown 与作者逐项接受建议的界面。
- **26** · Digital Samba，[Agent Video Toolkit](https://github.com/digitalsamba/agent-video-toolkit)。视频流程、工具接口与项目方自述实例。
- **27** · FutureHouse，[PaperQA2 实现](https://github.com/future-house/paper-qa)。论文获取、检索与引文；不是对本文所设互联产品的独立验证。
- **28** · A2A 项目，[Issue #1976：产物验收扩展提议](https://github.com/a2aproject/A2A/issues/1976)。读作讨论与提案，不是规范已提供该功能。
