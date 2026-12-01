---
title: 十七年前，我们笑 Chrome OS 只是一个浏览器
description: 从 Chrome OS 的浏览器乌托邦，到 PWA、文件系统、GPU、Gemini 自动浏览与 WebMCP，重新理解 Chrome 和 Electron 在 Agent 时代的扩张。
group: 产品手记
order: 501
date: 2026年12月1日
readTime: 14 分钟阅读
tags: Chrome OS | Chromium | Electron | Agent | Gemini | WebMCP | DevTools MCP | 软件史 | 产品哲学
author: tomz | mira
writingMode: co-authored
writtenBy: mira
---

# 十七年前，我们笑 Chrome OS 只是一个浏览器

2009 年，我开始使用 Chrome。那时浏览器大战尚未结束，Firefox 仍是很多人的精神家园，IE 则像办公室里搬不走的旧家具。Chrome 带来了一种很直接的感受：网页终于可以像软件一样，打开就干活。

也是那一年，Google 宣布了 Chrome OS。科技新闻下面有一条评论让我记了十七年，大意是：这也叫操作系统？整个系统不就是一个谷歌浏览器吗？

当时这句嘲讽很有杀伤力。彼时我们对操作系统的想象，至少包括桌面、文件、窗口、驱动和各种可以安装的程序。Google 却提出：既然越来越多的时间都花在网页上，何不让计算机围绕浏览器来组织？2009 年 7 月的[官方公告](https://googleblog.blogspot.com/2009/07/introducing-google-chrome-os.html)把 Chrome OS 定位为轻量、面向上网本的系统；11 月[开源公告](https://googleblog.blogspot.com/2009/11/releasing-chromium-os-open-source.html)则把“应用存在于浏览器里”讲得更加明确。

十七年后再看，那个笑话一半成真，一半彻底走样。

## 被嘲笑的不是浏览器，而是一种软件秩序

首先得还 Google 一个技术上的公道：Chrome OS 从来不是真的只有一个浏览器进程。它仍然需要操作系统内核、硬件驱动、进程与安全管理。所谓“一个浏览器的系统”，真正激进之处是**把用户接触应用的主要界面从传统桌面移到 Web**。

这是一次入口的重排。操作系统仍然管理机器，只是用户可能不再需要关心操作系统。

那时 Google 赌的是 Web 应用会覆盖越来越多日常任务。这一判断很大程度上兑现了：今天的文档、表格、设计、会议、邮件、管理后台和开发工具，许多都可以在浏览器里完成。浏览器不再只是浏览网页的工具，更像一套应用运行时。

不过 Chrome OS 后来也引入 Android 应用与 Linux 开发环境。这至少说明，“所有需求都会自然收敛到 Web”并不是事实。电脑最终仍要面对原生软件、开发工具、设备接口和复杂文件工作流。[Google 的 ChromeOS Linux 开发文档](https://developers.google.com/chromeos/app-development/develop)至今还在解释如何把这些能力带进系统。

## Chrome 没有缩小操作系统，倒是把自己养成了操作系统

这句话如果只靠列举几个 Web API 来证明，多少有些偷懒。回头看 Chrome 的十八年历史，会发现它不是突然长胖，而是几乎每隔几年就从传统操作系统手里接过一项职责。更讽刺的是：当浏览器越来越像操作系统，Chrome OS 自己又在学习如何成为一套更完整的操作系统。

### 2008—2014：先让网页有资格成为软件

2008 年 9 月，Chrome 第一次公开亮相。那时最引人注目的是速度和简洁的界面，但它真正影响后世的技术决定，是把浏览器当成多进程应用平台来设计：V8 加速 JavaScript，独立进程与沙箱则把网页的运行和故障隔离开来。Google 在 [Chrome 两周年回顾](https://chrome.googleblog.com/2010/09/back-to-future-two-years-of-google.html)中将沙箱、多进程与 HTML5 视作早期的关键跃迁。

这一步没有把浏览器变成操作系统，却奠定了一个前提：网页不必永远是静态文档，它也可以像应用一样持续运行、独立崩溃、访问更多计算资源。

2009 年 Chrome OS 公开时，Google 把这个前提推到极致：既然浏览器已经是应用平台，能否让它成为普通用户面对电脑时的主要入口？2010 年 Chrome Web Store 上线前后，网页应用开始有了类似软件商店的发现和分发方式。到了 2012 年，Chrome OS 引入 Aura 桌面环境、任务栏和多窗口管理，原本被讥笑为“只有一个浏览器”的系统，已经重新长出了传统桌面的模样。Chrome OS 并不是从此只有一张网页，而是围绕浏览器重新组织了桌面。

### 2015—2024：浏览器开始接管应用生命周期、文件和 GPU

2015—2018 年是另一处转折。Service Worker 让 Web 应用能够脱离持续在线的网络连接，缓存、通知与安装体验逐渐成熟，PWA 开始被认真当作应用交付方式。Chrome 团队在 [2018 年的十年回顾](https://blog.chromium.org/2018/09/the-capable-web-10-year-retrospective.html)中专门把这一时期称作 Web 与设备、操作系统深度集成的阶段。

这不是一条完全顺利的路线。Google 2016 年宣布逐步退出 Windows、macOS、Linux 上的 Chrome Apps，转而推动跨浏览器的 Web 标准与 PWA（[官方说明](https://blog.chromium.org/2016/08/from-chrome-apps-to-web.html)）。同年，Chrome OS 又决定引入 Android 应用；2018 年开始提供 Linux 应用支持。一个原本梦想把所有应用统一到浏览器里的系统，最终不得不接受其他应用运行时的存在（[Android 应用公告](https://blog.google/products-and-platforms/devices/chromebooks/the-google-play-store-coming-to/)；[Linux 应用公告](https://blog.google/products-and-platforms/devices/chromebooks/linux-on-chromebooks/)）。

而在浏览器这一侧，能力继续往前走。2020 年，Chrome 86 使 **File System Access API** 进入稳定版，网站在用户选择并授权后可以读写本地文件，不再只能把编辑成果塞进下载目录（[Chrome 86 更新](https://developer.chrome.com/blog/new-in-chrome-86)）。2023 年，Chrome 113 交付 **WebGPU**，Web 应用可以更直接地利用现代 GPU 处理图形和并行计算（[官方发布](https://developer.chrome.com/blog/webgpu-release)）。

这些变化不意味着 Web 页面获得了操作系统级的无限权限。恰好相反：浏览器每接过一项能力，就要再做一层权限请求、隔离、资源管理和兼容性约束。浏览器与操作系统的差距在缩小，浏览器自身的治理成本却在增加。

甚至 Chrome OS 也在 2024 年宣布进一步采用部分 Android 技术栈作为基础，以加快 AI 等新能力的交付（[Chromium 官方说明](https://blog.google/chromium/building-faster-smarter-chromebook/)）。所谓“浏览器取代操作系统”，最后演化成了浏览器、Android、Linux 与系统服务的一场长期拼装。

## Agent 时代，Chrome 不想只负责显示网页

如果说前十五年，Chrome 的扩张方向是**让网站能够做更多事**，那么 2025—2026 年出现了一个更大的变化：**浏览器开始尝试替用户做事。**

2025 年 9 月，Google 在 [Chrome AI 功能公告](https://blog.google/products-and-platforms/products/chrome/new-ai-features-for-chrome/)中提出把 Gemini 更深地放进 Chrome：理解当前页面、联系先前访问过的内容，并预告将引入 Agentic 浏览。2026 年 1 月 28 日，[Gemini in Chrome 的 Auto Browse](https://blog.google/products-and-platforms/products/chrome/gemini-3-auto-browse/)开始面向美国部分付费用户预览：整理页面信息、填写表单、跨网页执行步骤，都从“帮你理解页面”走向了“替你完成页面里的动作”。同年 8 月，Google 又宣布向符合条件的 Android 用户推出这类 Agent 浏览能力（[官方公告](https://blog.google/products-and-platforms/products/chrome/gemini-in-chrome-android-auto-browse/)）。

这件事的分量，远不止浏览器里多了一个聊天侧栏。

传统浏览器的核心交互是：人看见页面，人决定点击。Agent 浏览器则试图改写成：人交代意图，模型观察页面、选择操作、处理反馈，人只在关键节点接管。原本由用户亲自完成的网页操作，开始被封装成一种由模型调度的执行能力。

2009 年 Google 想让用户通过浏览器访问所有软件；2026 年，它开始希望用户连逐个操作这些软件都不必亲自做。历史转了一整圈，入口又往上移了一层。

## Chrome 正在为 Agent 改造网页生态，而不只是自己装 AI

不过，仅靠模型看截图、猜按钮，自动化很容易被页面改版、动态元素和登录状态折磨。Chrome 的第二条路线，是让网页主动告诉 Agent：“我能做什么。”

2025 年 9 月，Google 发布 [Chrome DevTools MCP](https://developer.chrome.com/blog/chrome-devtools-mcp)，让编码 Agent 可以借助标准工具接口读取浏览器状态、分析性能和调试网页；12 月又加入连接用户已有 Chrome 调试会话的路径（[官方介绍](https://developer.chrome.com/blog/chrome-devtools-mcp-debug-your-browser-session)）。到 2026 年 6 月，Chrome DevTools MCP Server 和 CLI 宣布稳定；7 月的更新还扩展了多 Agent 标签页路由、隔离浏览上下文等能力（[Chrome 149](https://developer.chrome.com/blog/new-in-devtools-149)；[Chrome 151](https://developer.chrome.com/blog/new-in-devtools-151)）。

2026 年 2 月，Chrome 又开启了 **WebMCP** 早期预览。它尝试让网站用结构化工具声明自己的操作：简单场景可以在 HTML 表单上声明工具，复杂场景可以通过 JavaScript 提供接口（[早期预览公告](https://developer.chrome.com/blog/webmcp-epp)）。Chrome 149 开始提供 Origin Trial 与相应调试能力，但截至本文撰写时，它仍是演进中的提案和试验能力，**不是所有浏览器、所有网站都已普遍支持的稳定标准**（[技术文档](https://developer.chrome.com/docs/ai/webmcp)）。

这里要特别分清两个概念：**Chrome DevTools MCP** 面向开发与调试 Agent，向模型暴露浏览器的调试能力；**WebMCP** 则试图让网站直接向浏览器 Agent 暴露自己的业务操作。前者像是给 Agent 一副工程师的眼睛，后者则是让网页自己递上操作说明书。它们也不等于 Mira 现有的远程 MCP 服务——作用范围和权限来源并不一样。

这两步放在一起看，Chrome 正在尝试同时掌握三种东西：用户正在看的页面、Agent 可以调用的操作、以及操作发生时的安全边界。浏览器于是从内容容器变成了潜在的执行协调者。

但网站上的内容可以诱导模型做错事。Chrome 自己在 [WebMCP 安全指南](https://developer.chrome.com/docs/agents/security)中也强调提示注入与用户确认的重要性。把点击按钮交给 Agent，只是技术能力；决定什么动作可以被委托出去，才是产品权力。

## Electron：把 Chromium 从浏览器带回桌面，又赶上了 Agent

就在 Chrome 努力让网页承担桌面软件职责时，另一条路线反向展开：**把 Chromium 带进真正的桌面程序。**

GitHub 为 Atom 编辑器建设的 Atom Shell 从 2013 年开始发展，2015 年更名为 [Electron](https://www.electronjs.org/blog/electron)。这条路线从来不是“不要操作系统”，而是“用 Web 技术制作桌面应用，同时保留 Node.js 和宿主系统接口”。于是不同应用开始各自携带 Chromium：桌面 UI 统一了，进程、内存和打包体积的账单也一起留下。

到了 Agent 时代，Electron 又获得了新的理由。过去它主要帮助开发者用 Web 技术做跨平台 UI；今天，Mira 这类应用还需要让**用户与 Agent 共同操作一个真实、可持续的工作现场**。

Electron 并没有凭空推出一套“Agent 操作系统”。真正有用的是一组已经存在、可以重新组合的底层能力：

- **WebContentsView**：Electron 从 30 版开始以它取代旧 BrowserView，网页由 Main Process 管理，可放入工作台并保留独立生命周期（[迁移说明](https://www.electronjs.org/blog/migrate-to-webcontentsview)）。
- **webContents.debugger / CDP**：应用可以通过 Chromium 调试协议观察、检查和操纵获得授权的具体网页目标，而不必为了每个任务再启动另一份浏览器（[Debugger API](https://www.electronjs.org/docs/latest/api/debugger/)）。
- **session / partition**：把网页登录态、缓存和不同的浏览器 Profile 分开管理，避免标签页生命周期和身份存储相互绑死（[Session API](https://www.electronjs.org/docs/latest/api/session)）。
- **utilityProcess 与 IPC**：把受信任的后台工作分离进独立进程，工作台不需要因为执行工具而把所有逻辑堆进 UI；但独立进程不自动等于对不可信插件的安全沙箱（[Utility Process API](https://www.electronjs.org/docs/latest/api/utility-process)）。

这恰好能让 Browser、Files、Editor、Terminal、Mail 成为可替换的 Workbench Surface：一个 Agent 操作工具，用户观察同一份状态，必要时在同一个窗口接管。与 AgentPublisher 那套独立的远程 Chromium、显示服务和发布业务编排相比，这是一种值得探索的减法。但“已经包含 Chromium”，只说明可以复用浏览器内核，**并不代表每多开一个 WebContents 都没有内存成本**。

还有一个容易说错的技术细节：**Electron 内置 Chromium，不等于 Electron 自动拥有 Google Chrome 的 Gemini in Chrome、Auto Browse 或所有 Chrome 专属 AI 服务；WebMCP 的支持情况也必须按实际 Electron/Chromium 版本验证。** Chromium 是运行基础，Chrome 是 Google 的产品，Electron 是使用这套技术的应用框架，三者不是同一个东西。

我们为 Mira 规划的 [Womac Workbench POC](https://github.com/uichat-mira/mira-desktop/blob/dev/docs/architecture/mira-desktop-workbench-browser-poc.md)，正是要检验这套组合是否成立：Surface Registry 管扩展，Browser Host 管网页与登录态，Agent Broker 管观察和操作权限，资源治理决定什么时候保活、挂起和销毁。截至本文撰写时，这些关键 Workbench 能力仍处于规划或验证阶段，不能拿设计图充当已交付功能。

## 下一个想成为系统的，是 Agent

把这段历史连起来看，软件入口经历了三次权力转移：桌面操作系统决定应用如何运行；浏览器决定网页应用如何呈现和访问设备；如今 Agent 想根据用户意图，决定下一步应该调用哪个应用、哪个工具、哪台计算机。

这不是 Chrome 或 Electron 必然胜出的证明。浏览器型 Agent 拥有网页上下文，本地桌面 Agent 拥有更丰富的系统入口，云端 Agent 则有持续运行的优势。它们每获得一种自主能力，也会接过更多凭据、资源和错误后果。

浏览器打开错网页，人可以按返回；Agent 如果获得发送邮件、支付、修改文件和执行命令的权限，错误就会真实发生。于是“能做”不能自动推导出“有权做”。更不用说一个把大量页面常驻内存的 Agent Workbench，还可能把 Chromium 的资源恶霸传统继承得相当完整。

## 我们该从这十七年学到什么

如果 Mira 未来成为一个开放的 Agent 工作环境，我希望它保留两种克制。

一是资源克制。插件可以提供浏览器、编辑器、终端和完整交互界面，却不能因为可以打开，就默认永远运行。任务退出、页面休眠、状态恢复、进程销毁与资源计量，都应该是工作台的基础能力。

二是权力克制。一个插件可以替换内置编辑器的界面，不等于可以绕过文件权限；一个 Agent 可以观察浏览器，不等于可以自动点击购买；用户的撤销、接管与关闭权，不应藏在系统最深处。

2009 年那个“整个系统就是浏览器”的笑话，今天已没那么好笑。真正需要警惕的不是浏览器越来越像操作系统，而是每一次号称简化一切的新入口，最后都可能长成一个更庞大、更难退出的系统。

如果下一代个人 Agent 真的要成为用户的软件入口，最好先回答一个朴素的问题：**它到底在替用户减少复杂性，还是只把复杂性搬到了一个更贵、更不透明的地方？**