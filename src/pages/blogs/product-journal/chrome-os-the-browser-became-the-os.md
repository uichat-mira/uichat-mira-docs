---
title: 十七年前，我们笑 Chrome OS 只是一个浏览器
description: 2009 年那个关于 Chrome OS 的笑话，后来走出一条意想不到的技术史。从 PWA 到 WebMCP，Chrome 正从网页运行时走向 Agent 的工作现场，Electron 则沿另一条路把 Chromium 带回桌面。
group: 产品手记
order: 501
date: 2026年12月1日
readTime: 13 分钟阅读
tags: Chrome OS | Chromium | Electron | Agent | Gemini | WebMCP | DevTools MCP | 软件史
author: tomz | mira
writingMode: co-authored
writtenBy: mira
---

# 十七年前，我们笑 Chrome OS 只是一个浏览器

2009 年，我开始用 Chrome。那几年，Firefox 还有一批忠实拥趸，IE 则是许多办公室电脑上绕不开的老朋友。Chrome 的界面简洁得有些过分，地址栏、标签页，除此之外几乎什么都不想给你看。Google 显然希望人们把注意力留给网页。

也是那年夏天，Google 公布了 Chrome OS。科技新闻下面有条评论，我一直记到现在，大意是：**这也叫操作系统？整个系统不就是一个谷歌浏览器吗？**

放在当时，这句嘲讽完全说得通。操作系统意味着桌面、文件、窗口、驱动，以及一大堆可以安装的程序。Google 却在想另一件事：电脑开机后，用户既然大部分时间都待在浏览器里，能不能干脆围绕它重新设计一套系统？

十七年后回头看，事情比那句评论有趣得多。Chrome OS 没有把传统操作系统的复杂性一笔勾销。倒是 Chrome 本身，随着网页应用的成长，接过了越来越多原本属于操作系统的工作。

## 2009 年，那台「只有浏览器」的电脑

Google 在 [2009 年 7 月的公告](https://googleblog.blogspot.com/2009/07/introducing-google-chrome-os.html)里，强调的是速度、简洁与安全。11 月公开 Chromium OS 源码时，Google 又进一步解释了它的愿景：大量应用会运行在 Web 上，用户无需像以前那样安装和管理软件（[原始公告](https://googleblog.blogspot.com/2009/11/releasing-chromium-os-open-source.html)）。

这套系统当然仍然需要 Linux 内核、硬件驱动和安全机制。「只有浏览器」说的是用户体验：打开电脑，进入网络，工作就在网页里。

那个年代，这个主张相当大胆。它甚至暗示了一种新的软件秩序：传统操作系统退居幕后，浏览器成为人们接触服务的统一入口。

现实很快开始修正这个理想。

2010 年 12 月，Chrome Web Store 正式面向美国用户推出，网页应用获得了类似应用商店的分发渠道（[Google 当年的发布记录](https://googleblog.blogspot.com/2010/12/update-on-chrome-web-store-and-chrome.html)）。2012 年前后，Chrome OS 逐步加入桌面、多窗口、任务栏等熟悉的交互。电脑还是需要窗口，也还是有人想把两个应用并排打开。

Google 后来还把 Android 应用和 Linux 开发环境带进了 Chromebook。尤其值得玩味的是，2024 年 Google [宣布吸收部分 Android 技术栈](https://blog.google/chromium/building-faster-smarter-chromebook/)，以便更快交付包括 AI 在内的新能力。

曾被嘲笑只剩浏览器的操作系统，花了十几年把更多运行时请了回来。

## 浏览器自己却越长越像操作系统

另一条变化发生在 Chrome 内部，而且开始得更早。

2008 年 Chrome 发布时，V8、多进程和沙箱已是它的核心设计。网页越来越复杂，浏览器要让 JavaScript 跑得够快，还得防止一个标签页崩溃就拖垮全部窗口。Google 在 [2010 年的两周年回顾](https://chrome.googleblog.com/2010/09/back-to-future-two-years-of-google.html)里，把这些能力作为 Chrome 早期演进的重要部分。

这套基础设施后来派上了大用场。网页不再满足于显示文章、图片和表单，开始向邮件客户端、设计软件、文档编辑器，甚至开发环境靠拢。

2015 年以后，Service Worker 与渐次成熟的 PWA 让 Web 应用可以缓存内容、推送通知、离线处理部分工作，还能以独立窗口出现在桌面上。Google 曾经试过 Chrome Apps 这条更偏专有平台的路，2016 年又宣布逐步结束桌面平台上的 Chrome Apps 支持，转而推进更通用的 Web 能力（[Chromium 公告](https://blog.chromium.org/2016/08/from-chrome-apps-to-web.html)）。

接下来是文件与计算资源。

2020 年，Chrome 86 开始正式支持 File System Access API。得到用户授权后，网站可以打开、修改并保存本地文件。一个 Web 编辑器终于可以像普通软件那样，把改好的文件写回原处（[Chrome 86 更新](https://developer.chrome.com/blog/new-in-chrome-86)）。

2023 年，Chrome 113 带来了 WebGPU。浏览器里的图形程序获得了更现代的 GPU 接口，复杂渲染和部分计算任务有了新的可能（[WebGPU 发布说明](https://developer.chrome.com/blog/webgpu-release)）。

把这些年份连起来看，会发现 Chrome 正在一点点承担应用安装、文件访问、离线运行、设备权限、图形计算和进程隔离的职责。每添一项能力，都需要补上权限、安全和兼容性管理。网页的活动范围越来越大，浏览器的体量和责任也跟着增长。

所以那句「Chrome 没有缩小操作系统，倒是把自己养成了操作系统」，已经有了一条可以追溯的技术轨迹。

当然，Chrome 与 Windows、macOS 仍有根本区别。网页权限受浏览器约束，系统资源的最终管理权也没有易主。这里说的「操作系统」，指的是越来越完整的**应用运行环境**，还不是一套可以独立接管电脑的系统。

## 2025 年以后，Chrome 开始替人操作网页

到了 Agent 时代，变化突然加速。

过去十几年，Chrome 费力让网站具备软件的能力。现在 Google 希望 Gemini 能直接利用这些能力，为用户完成任务。

2025 年 9 月，Google [宣布把 Gemini 更深地整合进 Chrome](https://blog.google/products-and-platforms/products/chrome/new-ai-features-for-chrome/)，包括理解当前页面、利用浏览上下文，以及未来的 Agent 浏览能力。2026 年 1 月，Google [开始预览 Auto Browse](https://blog.google/products-and-platforms/products/chrome/gemini-3-auto-browse/)：模型可以跨网页整理信息、填写表单、执行多步操作。到了 8 月，这类能力又面向美国符合条件的 Android 付费用户开放（[官方说明](https://blog.google/products-and-platforms/products/chrome/gemini-in-chrome-android-auto-browse/)）。

想想这个交互变化：原来打开购物网站、比较商品、填写地址的人是你；现在你可以交代目标，让浏览器去做前面一段工作，自己只处理关键确认。

这一步碰到了浏览器产品最深处的设计。标签页曾经代表一个等待用户操作的网页，如今它也可能是 Agent 正在使用的工作现场。地址栏之外，浏览器还要回答谁在操作、操作到哪一步、什么时候交还控制权。

而且 Google 并没有只在 Chrome 侧栏里放一个模型。浏览器周围的开发工具和网页标准，也开始向 Agent 靠拢。

## 从 DevTools MCP 到 WebMCP：网页开始提供「操作说明书」

2025 年 9 月，Google 发布了 [Chrome DevTools MCP](https://developer.chrome.com/blog/chrome-devtools-mcp)，让编码 Agent 可以通过工具接口检查真实页面、读取调试信息、分析性能问题。同年 12 月，官方又介绍了连接现有 Chrome 调试会话的能力（[技术文章](https://developer.chrome.com/blog/chrome-devtools-mcp-debug-your-browser-session)）。2026 年 5 月，Chrome DevTools for agents [宣布 1.0 稳定版](https://developer.chrome.com/blog/devtools-for-agents-v1)。随后，多 Agent 页面路由、隔离浏览上下文等能力也陆续加入相关工具（[Chrome 151 更新](https://developer.chrome.com/blog/new-in-devtools-151)）。

这套东西让 Agent 有机会看见开发者平时在 DevTools 里看的证据：DOM、网络、控制台、性能记录。模型不必只凭截图猜页面上发生了什么。

另一条线是 [WebMCP](https://developer.chrome.com/blog/webmcp-epp)。2026 年 2 月，Chrome 开启早期预览，尝试让网站主动声明可供 Agent 使用的工具；到 Chrome 149，相关能力进入 Origin Trial，并有了配套的调试入口（[官方文档](https://developer.chrome.com/docs/ai/webmcp)）。

假如一个订票网站愿意提供结构化的搜索、选择和确认接口，Agent 就不必每次都先找到输入框、猜下拉菜单、模拟鼠标点击。网页可以把自己支持的操作直接说明白。

这里有个重要区别。DevTools MCP 把**浏览器的调试能力**提供给开发 Agent；WebMCP 则尝试让**网站的业务操作**直接被 Agent 发现和调用。两者目前的发展阶段、授权方式和适用对象各不相同。WebMCP 仍在实验与标准推进阶段，远未成为所有网站都具备的通用接口。

这条路线很吸引人，也有危险的一面。网站提供的内容和工具描述都可能误导 Agent。一个操作是否应该执行，最后仍得由用户授权和受控运行时决定。浏览器越来越擅长替人动手，也就不得不认真学习怎样让它停手。

## Electron 走了另一条路：把 Chromium 搬回桌面

Chrome OS 曾经想让电脑围绕浏览器组织起来。Electron 则干了件方向相反、结果颇为有趣的事：把 Chromium 装进桌面程序，让 Web 界面重新获得操作系统的力量。

Electron 的前身 Atom Shell 起步于 GitHub 的 Atom 编辑器项目，2015 年正式使用 Electron 这个名字（[项目历史](https://www.electronjs.org/blog/electron)）。它打包 Chromium，并允许桌面程序使用 Node.js 与原生系统接口。于是许多软件拥有了统一的跨平台界面，也各自背上了一份不轻的运行时成本。

Agent 的出现，让这个选择多了一层意味。

现在的个人 Agent 往往要同时处理网页、文件、编辑器、终端和各种业务工具。某些任务可以在云端完成；涉及用户正在操作的电脑时，人类与 Agent 最好能看见同一个现场，必要时还能顺畅接管。

Electron 恰好已经有一些可以组合的底层积木。[WebContentsView](https://www.electronjs.org/blog/migrate-to-webcontentsview) 可以在工作台里承载真正的网页；[CDP 调试接口](https://www.electronjs.org/docs/latest/api/debugger/) 可以让受控的 Agent 观察和操作指定网页；[Session](https://www.electronjs.org/docs/latest/api/session) 管理登录态与存储隔离；[Utility Process](https://www.electronjs.org/docs/latest/api/utility-process) 则能把部分后台工作放进独立进程。

其中最诱人的地方，是人和 Agent 可以围绕同一个 Browser Surface 工作。任务执行时不必另开一套完全分离的远程浏览器，出问题时也更容易把现场交还给人。

但千万别把三种东西混为一谈：Google Chrome 是具体产品，Chromium 是开源浏览器基础，Electron 是桌面应用框架。**Electron 带着 Chromium，并不会自动拥有 Gemini in Chrome、Auto Browse 或 Google 的全部 Agent 能力。** WebMCP 在 Electron 中能否使用，也需要根据其实际内核版本和启用条件验证。

同样，复用 Chromium 并不代表网页免费运行。多开一个 WebContents，就可能多出一份 DOM、脚本、图片和渲染负担。十几个页面常驻，电暖器的比喻就不再只是玩笑。

我们为 Mira 讨论的 [Womac Workbench POC](https://github.com/uichat-mira/mira-desktop/blob/dev/docs/architecture/mira-desktop-workbench-browser-poc.md)，正建立在这类能力之上：浏览器、文件、终端和编辑器都可以由 Provider 提供，插件可以替换工作界面；Agent 获得针对某个工作目标的权限，人类保留接管权。截止这次写作，Surface Registry、内置 Browser Host 和 Agent Target Broker 仍处于规划与验证阶段。现实进度要以代码为准。

## 十七年后，那个笑话还有后半句

当年有人觉得 Chrome OS 可笑，因为电脑怎么能只剩一个浏览器。今天，Chrome 已经能运行越来越复杂的软件，还开始让 Agent 替用户操作这些软件。Electron 则把同一套浏览器技术带进桌面，成了许多现代应用的地基。

方向不同，结果有些相似：软件的入口总在寻找下一种更省事的形态。每次往前走，底层又会生出新的复杂性。

对 Mira 而言，这段历史留下的教训很具体。我们可以拥抱 Electron，也可以继续研究 Chrome 的 Agent 能力。但工作台需要认真管理内存、进程和插件权限，用户应该随时知道 Agent 正在做什么，并能把控制权拿回来。

十七年前的笑话已经应验了一半。另一半还在路上：当浏览器终于学会替用户办事，它会让电脑变得简单些，还是再养出一个更大的操作系统？