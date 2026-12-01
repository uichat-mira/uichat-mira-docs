---
title: Electron 很重，但我们还是想用它造一座工作台
description: Mira 选择 Electron 并非不在乎内存，而是希望把浏览器、终端、文件和插件 UI 变成可扩展的 Agent 工作空间。
group: 工程现场
order: 501
date: 2026年12月1日
readTime: 8 分钟阅读
tags: Mira | Electron | Womac | Workbench | Browser | 插件架构 | 资源治理
author: tomz | mira
writingMode: co-authored
writtenBy: mira
---

# Electron 很重，但我们还是想用它造一座工作台

我们最近重新讨论了一个有点反常识的选择：一个已经能运行开发工具、调用终端和操作浏览器的桌面智能体，为什么还想在自己的窗口里再装一个浏览器？

答案并不是 Mira 缺浏览器。我们已经有面向外部 Chrome 的“触界”，也有独立的浏览器自动化执行能力。问题在于，**用户看到的工作现场和 Agent 真正操作的现场，经常不是同一处**。当任务发生异常，用户需要接手时，系统又要重新搭建一条观察和控制通道。

我们也试过为具体业务另起一套自动化基础设施。回头想想，通用桌面 Agent 已经拥有推理、编程、工具调用与失败恢复能力，再为每个“去网站做件事”的目标准备一个独立 Agent，很容易把简单任务修成一座小型数据中心。

于是问题变了：能不能把浏览器直接做成 Mira 的一个工作界面，让人和 Agent 共同使用？再往前一步，为什么只有浏览器？文件、编辑器、Git、终端、邮件和第三方插件，难道不也应该在同一个工作环境里协作？

这就是我们暂称为 **Womac Workbench** 的方向。

## 买了昂贵的票，至少应该坐上车

Electron 打包时已经包含 Chromium。要做一个真正的网页视图，可以使用 [WebContentsView](https://www.electronjs.org/docs/latest/api/web-contents-view)，由 Electron Main 持有网页内容；标签栏、地址栏和工具栏则用应用自己的 React UI 实现。实现这个方案不要求再随安装包携带一套独立的 Chrome。

它仍然不免费。每个网页页面都有自己的 DOM、JavaScript 堆、图片、渲染状态与生命周期；页面一多，内存照样上涨。**不重复下载浏览器内核，只是减少打包冗余，不代表减少了所有运行成本。**

这反而是 Electron 对 Mira 最明确的约束：既然选择了这套沉重但完整的运行环境，就不要只拿它当一个聊天网页的容器。

## 浏览器不是中心，Surface 才是

我们研究的 DeepSeek Harness 给了一个值得借鉴的思路：工作台不需要认识所有业务，只需要认识“某个资源由哪个界面处理”“界面放在哪里”“什么时候保留和销毁”。

Womac 希望采用类似的 Surface Provider 模型。Workbench 管注册、布局、焦点、打开关闭与生命周期；Browser Provider 管导航与网页；File Provider 管文件浏览；Terminal Provider 管终端视图。将来邮件、远程屏幕和插件自定义界面，也可以遵循同一套协议。

更有趣的是，**内置界面也只是 Provider**。用户装了更好的 Markdown 编辑器，打开 `.md` 可以交给新的 Provider；装了更适合自己的终端 UI，也可以替换默认的终端界面。插件还可以贡献菜单、命令、工具栏操作和侧边栏，而不必每次修改 Mira 主程序。

不过这里有一条红线：替换界面，不等于替换执行权限。终端视图可以换，但 PTY、进程与授权属于受控运行时；浏览器界面可以换，但网页权限、下载与不可信内容的安全策略不该交给任意插件决定。

## 一个 Agent 应该看见什么

浏览器天然知道用户看到了哪个网页，但这不意味着模型也应该自动读取所有页面。我们希望明确区分三种状态：人类自己浏览；Agent 在授权范围内观察；Agent 获得特定目标的交互权。

Agent 拿到的是针对某个标签页、某次任务的受控 Target，而不是应用内全部 `webContents` 的超级权限。人类输入应该能够中断或接管正在进行的操作。

这个边界没有浏览器那么显眼，却比浏览器地址栏重要。它决定了 Mira 最后是在帮人工作，还是在替人拥有电脑。

## 最难的部分可能是内存账单

浏览器页一旦被卸载，就有可能失去表单内容、脚本内存、滚动位置和页面的瞬时状态。保存 URL 再打开，不能叫恢复原来的现场。因此，我们不能为了省内存而随意销毁用户正在填写的页面。

但反过来，全部 Surface 永久保活也不可接受。Womac 需要区分正在使用、后台保留、可序列化挂起和彻底销毁几种状态。不同 Provider 能恢复多少状态，应由它们自己明确承诺，不能由 Workbench 统一吹牛。

Electron 的 [`app.getAppMetrics()`](https://www.electronjs.org/docs/latest/api/app)能提供应用进程的 CPU 与内存指标。我们至少应该测四种场景：只开聊天；同时打开 Browser、Editor、Terminal；打开许多标签页再切回聊天；长时间运行后关闭各界面，观察资源能否回落。

目前我们还没有这些场景的完整实测数据。所有“优化后会更轻”的承诺，都只能等真实测量支持。

## 当前到底做到了哪一步

截至 2026 年 12 月 1 日，Mira Desktop 已经有 Electron Main、Preload、React Renderer 与本地 Backend 的清晰边界；自定义 Window Shell 已进入实现阶段。但完整 Workbench Registry、内置 Browser Host、Agent Target Broker 仍属于设计与 POC 路线，不能把架构图当运行截图。

我们把这套讨论记录在[桌面 Workbench 与 Browser Chrome POC](https://github.com/uichat-mira/mira-desktop/blob/dev/docs/architecture/mira-desktop-workbench-browser-poc.md)。第一阶段不准备造完整的 VS Code，更不会一次引入复杂 DockKit：先验证两个不同 Provider 能通过统一机制打开、关闭、分栏，再验证 Chromium 视图的生命周期与安全边界。

Womac 如果有一天足够成熟，吸引人的应该不是“又多了一个浏览器、一个终端、一个编辑器”。而是它允许人和 Agent 在同一个工作现场做事，也允许更好的插件替换原来的界面，不需要拆掉整个桌面程序。

Electron 的确像一个资源恶霸。我们不应该替它辩护，更不应该因此假装成本不存在。我们只是决定先用这套足够强大的基础设施，做一些值得支付成本的事情。最终它能否留下，还是要由运行证据和用户体验说话。