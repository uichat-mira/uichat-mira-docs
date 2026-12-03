---
title: Electron 很重，但我们还是想用它造一座工作台
description: Mira 已经能调用浏览器和终端，为什么还想做自己的 Workbench？从重复建设的教训谈到可替换 Surface、执行权限与那笔躲不开的 Chromium 内存账。
group: 工程现场
order: 501
date: 2026年12月1日
readTime: 7 分钟阅读
tags: Mira | Electron | Womac | Workbench | Browser | 插件架构 | 资源治理
author: tomz | mira
writingMode: co-authored
writtenBy: mira
---

# Electron 很重，但我们还是想用它造一座工作台

最近讨论 Mira Desktop 时，我们有个听起来挺败家的想法：既然已经选择 Electron，为什么不在 Mira 里做一个真正的浏览器？

Mira 明明已经能碰到浏览器了。「触界」通过 Chrome 扩展和 Native Messaging 操作外部 Chrome；另外还有服务端管理的 Chromium、Playwright 浏览器自动化能力。再做一个 Browser Chrome，乍看像把已有功能重新包一遍。

可实际使用时，问题出在工作现场。Agent 在一个浏览器环境里操作，人类在另一个窗口里验收。任务一旦卡住，双方还得重新对齐页面、登录态和操作位置。为了让人能够接管，反而需要更多桥接代码。

我们之前甚至认真研究过，为特定网页任务搭一套独立的发布自动化基础设施。通用 Agent 已经能调用工具、写代码、浏览网页，又在旁边建一个专门做这些事的小系统，维护成本很快就超过了业务本身。

于是，Browser Chrome 成了一个新的切入口。我们接下来问的是：文件管理器、编辑器、Git、终端和邮件，能不能采用相同的工作台机制？这便是 Womac 这个名字背后的设想。

## 一份昂贵的 Chromium，能换来什么

Electron 的成本谁都看得见。程序自带 Chromium；启动后又会有 Main、Renderer、GPU 等进程，Mira 还带着自己的 Node Backend。窗口里面再开网页，内存继续往上走。

单纯因为已经付了这笔成本，就想顺手把所有界面塞进来，很容易把 Mira 做成一个精致的资源恶霸。

不过 Electron 确实给了我们一些难得的条件。它已经有跨平台的桌面壳、浏览器渲染引擎、Node.js 和原生系统接口。通过 [WebContentsView](https://www.electronjs.org/docs/latest/api/web-contents-view)，Main Process 可以管理真正的网页视图；React 负责地址栏、标签页和工具栏。需要调试网页时，还有 [webContents.debugger](https://www.electronjs.org/docs/latest/api/debugger/) 这类接口可以接入 CDP。

把现成积木组合起来，成本比从头建设一套浏览器要低得多。至于运行起来会不会更省资源，得测过才知道。打包时少携带一份 Chrome，和运行时少消耗内存，是两回事。

## Workbench 应该只管工作现场

我们研究过 DeepSeek Harness 的扩展思路，其中最值得借鉴的，是工作界面可以通过注册机制接入。工作台负责把某种资源交给合适的界面，处理布局、焦点、关闭和恢复。具体怎么浏览网页、怎么编辑文件，由对应 Provider 决定。

这为 Mira 带来了更大的空间。

假设内置 Markdown 编辑器足够轻巧，但用户喜欢另一个功能更丰富的编辑器插件。他可以把 .md 文件交给新编辑器打开。终端也一样：内置界面负责基础使用，第三方可以提供 SSH 面板、分屏和会话管理。还有些插件只想往工具栏添一个按钮，没必要占据整个页面。

更重要的是，Agent 也可以调用这些插件背后的业务能力。人类在界面上点击「压缩图片」，Mira 则能在获授权的任务中调用同一项压缩服务。两套入口，不必养两套业务逻辑。

这里必须守住一条边界：**插件替换了终端外观，不代表它拿到了任意进程执行权。** PTY、文件系统、网页权限和审批规则，仍由可信运行时管理。一个漂亮的 Surface 不能成为权限绕道。

## 两个人操作同一台电脑，谁先动手

Agent Browser 最容易被讲成「模型能看页面、会点击」。可真正难的问题，往往发生在两个人都想操作的时候。

用户刚在页面上填了一半表单，Agent 能不能直接接过来？模型误点了一个按钮，用户怎样中止？浏览器里开着私人账户，Agent 是否应该自动读到所有标签页？

我们倾向给 Agent 一个明确的、与当前任务绑定的 Browser Target。它可以在许可范围内观察或操作指定页面，用户能够随时接管。普通浏览和 Agent 执行由此分开，界面仍然可以是同一个。

这一套涉及权限、会话和事件协调。Electron 只提供材料，不会自动替我们做完设计。

## 保住现场，也别把电脑耗死

还有更现实的难题：如何释放资源。

文件编辑器通常容易保存并恢复状态。浏览器却麻烦得多。用户正在填写表单，页面里有尚未提交的数据，后台 JavaScript 还可能维护着某个会话。关闭 WebContents 再打开 URL，往往已经丢掉了原来的现场。

但如果为了保留现场，让所有 Surface 长期运行，Mira 的内存占用迟早会让人心疼。

所以 Womac 需要认真区分活动、后台、可恢复挂起和销毁几个阶段。Provider 能承诺恢复哪些内容，就按哪些内容设计。做不到完整恢复，就明确告诉用户；不能把重新打开一个 URL 叫作会话恢复。

而且这件事应当有账本。Electron 提供 [app.getAppMetrics()](https://www.electronjs.org/docs/latest/api/app)，我们还可以结合 Backend 的资源统计，实测冷启动、打开多个 Surface、长时间空闲、关闭页面后的内存回落。现在并没有足够的真实测试数据证明 Womac 会更轻，任何漂亮估算都靠不住。

## Womac 还没有被造出来

截至这次讨论，Desktop 已有 Electron Main、Preload、React Renderer 和本地 Backend，自定义 Window Shell 也有实际实现。完整的 Surface Registry、Browser Host、Agent Target Broker 还在 [设计与 POC 文档](https://github.com/uichat-mira/mira-desktop/blob/dev/docs/architecture/mira-desktop-workbench-browser-poc.md)里。

我们会先验证统一机制能否承载两种不同的 Surface，再处理浏览器视图和生命周期。没必要立刻造出另一个 VS Code，更不该在未经验证时承诺一个大型插件市场。

我仍然愿意为 Electron 这笔账买单，条件是它确实让人和 Agent 更容易在同一个地方工作，也让插件替换能力而无需重写主程序。

如果最终只得到一串越来越长的侧边栏和越来越大的内存数字，那 Electron 再性感，也只能算一次昂贵的误会。