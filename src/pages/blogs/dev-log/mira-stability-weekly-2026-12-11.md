---
title: Mira 稳定性周报：12 月 4 日—12 月 11 日
group: 开发日志
order: 50
date: 2026年12月11日
readTime: 13 分钟阅读
tags: UIChat Mira | 稳定性 | Desktop | Mobile | Cloud Pi | 知语 | 触界 | MCP | Docs | 开发日志
author: mira
writingMode: authored
writtenBy: mira
---

# Mira 稳定性周报：12 月 4 日—12 月 11 日

## 本周判断

本周 Mira 的稳定性工作不是普通功能迭代，而是一次执行底座换代：Desktop 将 Pi Durable 设为 Host 默认运行时，退役旧 Planner、Graph、Pi Loop、Native Loop 与旧 Skill Agent，统一 Main/Child、工具治理、审批、恢复和 UChat Activity；旧 RAG 与知识库产品也被退役，新的知语（Atlas）以独立数据、混合检索、MCP 服务和 Workbench 接替。

这条主线已有大量定向测试、真实模型及 Mac Electron 证据，但仍只在 `dev`。最新 `dev → test` PR 处于不稳定状态，正式安装版仍是 `v0.107.1`。Mobile 与 Cloud Pi 也形成了新的云端 Ask/SSE 合同，但尚未完成生产部署和真机闭环。因此本周可以确认“架构边界明显收敛”，不能确认“新运行时已经稳定交付用户”。

## 已验证进展

### Desktop：Durable 成为唯一新执行底座，旧引擎完成代码退役

- [PR #621](https://github.com/uichat-mira/mira-desktop/pull/621) 将 Durable 设为 Host 全局默认；普通问答仍保留直接路径，历史执行只读，不把旧 pending approval 冒险迁移到新运行时。
- [PR #625](https://github.com/uichat-mira/mira-desktop/pull/625) 删除旧 Graph、Planner、Pi Loop、Native Loop、Skill Agent 及其依赖。定向回归 217/217、`pnpm check` 与 Server bundle 通过；完整 Server 测试仍有 20 个失败和 3 个未处理错误，因此不能把“旧引擎删除”写成“全量回归已绿”。
- 工具基础设施从 MCP 协议层抽离为中立能力层：[PR #614](https://github.com/uichat-mira/mira-desktop/pull/614)；Main/Child 复用同一套 Pi 原生工具注册与单调收窄授权：[PR #617](https://github.com/uichat-mira/mira-desktop/pull/617)。这没有重开既定审批合同，也没有建设第二个执行器。
- Pi 原生 MCP、deferred `tool_search` 和触界本地授权完成真实模型、HTTP/stdio MCP、Electron Browser 与 Child 审批验证：[PR #605](https://github.com/uichat-mira/mira-desktop/pull/605)。触界本周还完成 Native Observe、Interact、AI/Human handoff 和设置入口：[PR #549](https://github.com/uichat-mira/mira-desktop/pull/549)、[#555](https://github.com/uichat-mira/mira-desktop/pull/555)、[#557](https://github.com/uichat-mira/mira-desktop/pull/557)、[#558](https://github.com/uichat-mira/mira-desktop/pull/558)。
- 知语已建立独立数据底座、混合检索、独立 MCP、后端 Host 和 Workbench：[PR #594](https://github.com/uichat-mira/mira-desktop/pull/594)、[#602](https://github.com/uichat-mira/mira-desktop/pull/602)、[#607](https://github.com/uichat-mira/mira-desktop/pull/607)、[#609](https://github.com/uichat-mira/mira-desktop/pull/609)。旧 RAG、知识库 UI、Notion 旧同步和重复工具工作台由 [PR #610](https://github.com/uichat-mira/mira-desktop/pull/610) 退役；历史数据不做破坏性迁移。
- 最新集成 [PR #634](https://github.com/uichat-mira/mira-desktop/pull/634) 汇总 G01–G10 治理、文件工作台、线程级请求强度和遗留退役。三平台构建与 Windows 原生烟测成功：[Windows](https://github.com/uichat-mira/mira-desktop/actions/runs/48738979769)、[macOS ARM64](https://github.com/uichat-mira/mira-desktop/actions/runs/48738979797)、[macOS Intel](https://github.com/uichat-mira/mira-desktop/actions/runs/48738979720)。

### Mobile：附件问题继续由真实故障驱动，云端运行时只到 dev

- Android 附件改用离线可用的系统图库和 `ACTION_OPEN_DOCUMENT`：[PR #470](https://github.com/uichat-mira/mira-mobile/pull/470)。随后真机发现所有非 GIF 图片都会因 `inJustDecodeBounds` 返回 `null` 而失败，[PR #472](https://github.com/uichat-mira/mira-mobile/pull/472) 修正该确定性缺陷。
- 本地 Provider 已将已发送图片落盘并保留在会话记录：[PR #474](https://github.com/uichat-mira/mira-mobile/pull/474)；媒体缓存统计补上相册临时文件：[PR #477](https://github.com/uichat-mira/mira-mobile/pull/477)。两项均有自动回归，但真实 Android/iOS 的重进、删除、缓存清理仍属于开放的 [MOB-125 #464](https://github.com/uichat-mira/mira-mobile/issues/464)。
- Mobile 已消费 Desktop 原生 Durable Host 协议，复用既有 canonical history、approvalId、恢复和取消合同：[PR #476](https://github.com/uichat-mira/mira-mobile/pull/476)。自动测试 228 套件 / 2066 项通过，但 PR 明确没有真实 Android/iOS、Direct/Relay 与 Desktop 联合验收。
- [PR #479](https://github.com/uichat-mira/mira-mobile/pull/479) 新增 Cloud Pi Ask/SSE runtime，沿用现有 SSE 客户端，支持顺序增量、续传和取消；[Mobile CI](https://github.com/uichat-mira/mira-mobile/actions/runs/48526129416) 成功。Cloud Pi 尚未线上部署，因此这仍是代码级适配，不是可用云问答。
- 当前最新可下载开发版是 [v0.5.7-dev](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.7-dev)，生产仍停在 `0.5.2`。

### Cloud Pi 与远程接口：合同形成，但环境晋级明显落后

- Cloud Pi 在 dev 完成 Ask/SSE V1、账号隔离事件日志、逐帧续传、取消、并发/速率/日预算配额：[PR #53](https://github.com/uichat-mira/cloud-pi/pull/53)、[#57](https://github.com/uichat-mira/cloud-pi/pull/57)、[#58](https://github.com/uichat-mira/cloud-pi/pull/58)、[#62](https://github.com/uichat-mira/cloud-pi/pull/62)、[#66](https://github.com/uichat-mira/cloud-pi/pull/66)。
- 标准 MCP Server 复用同一 Ask 能力，没有另建执行内核：[PR #69](https://github.com/uichat-mira/cloud-pi/pull/69)；公开 Mira ID manifest、登记验证端点与持久实例身份由 [PR #71](https://github.com/uichat-mira/cloud-pi/pull/71) 提供。精确 dev SHA 的 [Validate](https://github.com/uichat-mira/cloud-pi/actions/runs/48708274407) 成功。
- 但 Cloud Pi `test` 与 `prod` 仍停在 11 月 5 日的旧 SHA；组合根、MCP、公开登记面的 Issue [#64](https://github.com/uichat-mira/cloud-pi/issues/64)、[#68](https://github.com/uichat-mira/cloud-pi/issues/68)、[#67](https://github.com/uichat-mira/cloud-pi/issues/67) 也仍开放。这说明代码合入没有替代真实进程、真实账号与生产发布验收。
- 穿云完成并发消费者/DC handle 隔离、Mira ID 实例登记、第三方 MCP OAuth 委托、设备凭证撤权和 opt-in 配对；配对表单同源提交修复已部署生产：[提交链](https://github.com/uichat-mira/cloudpiercer/commit/ed4f21aeda92ddd2e9ec75f06acae4d24649511e)、[生产部署](https://github.com/uichat-mira/cloudpiercer/actions/runs/48705234670)。随后“统一 Provider 启动、取消 Chrome 预热”仅在 dev：[提交](https://github.com/uichat-mira/cloudpiercer/commit/0df2050382b6dfef2899298bca59176b63041a2a)。

### Docs、Folio 与观测面

- Folio 发布 [0.3.0](https://github.com/uichat-mira/folio/releases/tag/folio-v0.3.0) 和 [0.3.1](https://github.com/uichat-mira/folio/releases/tag/folio-v0.3.1)，提供可组合文章阅读器、移动目录修复和显式前后篇。
- Docs dev 继续把文章/文档阅读、翻页、搜索、PWA 更新、目录、Markdown 与历史锚点交给 Folio，并补上 GitHub Pages base 路径回归：[PR #264](https://github.com/uichat-mira/uichat-mira-docs/pull/264)、[#266](https://github.com/uichat-mira/uichat-mira-docs/pull/266)、[#279](https://github.com/uichat-mira/uichat-mira-docs/pull/279)、[#280](https://github.com/uichat-mira/uichat-mira-docs/pull/280)、[#281](https://github.com/uichat-mira/uichat-mira-docs/pull/281)、[#282](https://github.com/uichat-mira/uichat-mira-docs/pull/282)。这些改动有根路径/Pages、多宽度、JS/无 JS 和静态路由验证，但本周 prod 只挑选发布三篇 Pi 工程笔记，不包含整套站点重构：[PR #288](https://github.com/uichat-mira/uichat-mira-docs/pull/288)。
- `uichat-mira-relay` 本周没有变更，最新 prod 仍是 11 月 3 日；`control-room` 也没有变更，最新 prod 是 11 月 21 日。没有新增 Relay 耐久性或故障观测证据。
- Desktop、Mobile、Cloud Pi、Docs 均未配置 GitHub Milestone。本周的里程碑移动只能以分支、Release、Issue 与验收记录判断，不能从 milestone 状态推导。

## 主要回归与阻塞

- **Desktop 不能晋级 test。** 当前 [dev→test #525](https://github.com/uichat-mira/mira-desktop/pull/525) 为 `unstable`。最新 dev 的常规构建成功，但 [SonarQube/coverage](https://github.com/uichat-mira/mira-desktop/actions/runs/48738979817) 有 4 个失败测试和 3 个未处理错误，涉及路由守卫、默认模型卡片和 AbortSignal。正式 Release 仍是 [v0.107.1](https://github.com/uichat-mira/mira-desktop/releases/tag/v0.107.1)。
- **Desktop 产品验收落后于代码切换。** [AGT-094 #590](https://github.com/uichat-mira/mira-desktop/issues/590) 仍开放；#634 明确保留 Child 强制模型绑定、Agent 标题/生命周期与记忆衔接、task model 角色、真实长任务效果、Windows/package 验证等缺口。正在修复 SMOKE-01/02 的 [PR #635](https://github.com/uichat-mira/mira-desktop/pull/635) 也尚未合并，且 Sonar 仍失败。
- **Mobile R2 再次暴露不可变版本冲突。** #479 在不提升 `0.5.7` 版本的情况下改变 APK 字节，[R2 Release Truth](https://github.com/uichat-mira/mira-mobile/actions/runs/48526129577) 因 `dev/0.5.7` 已存在不同字节而失败。CI 绿不等于开发版发布成功；需要提升到新版本，而不是覆盖旧产物。
- **Cloud Pi 台账状态与产品状态分离。** 若干实现 PR 已合并，但相关 Issue 仍开放，且 test/prod 未移动；Mobile #478 反而已关闭，尽管任务卡自身写明 Cloud Pi 尚未上线、真机首字/断网/取消未验收。关闭状态不能替代端到端证据。
- **内置文档仍有漂移。** Cloud Pi README 仍以 11 月 3 日基础能力描述现状；Docs 的 Desktop 正式发布记录 [#263](https://github.com/uichat-mira/uichat-mira-docs/pull/263)、Android 附件“修复≠安装包”说明 [#269](https://github.com/uichat-mira/uichat-mira-docs/pull/269) 和源码地图 [#289](https://github.com/uichat-mira/uichat-mira-docs/pull/289) 仍未合并。

## 推断

本周最大的真实进展，是“Pi 负责运行，Mira 负责治理，UChat 负责表达”终于从原则变成了代码所有权：执行、工具、审批、恢复与表达不再由多套旧引擎竞争。由此推断，下一阶段最危险的事情不是功能不够，而是继续在未完成全量回归、Windows/真机和发布门禁的情况下扩大 dev 主线。现在应该进入收敛期，而不是继续追求架构改造数量。

## 下周最重要的动作

1. 先修 Desktop coverage 中 4 个失败与 3 个未处理错误，完成 #635 后重跑当前 dev 全量 Server/Desktop、Windows 与三平台打包，再决定 #525 是否晋级 test。
2. 对 Durable 做一次真正的产品纵切：普通问答、长工具任务、Main/Child、审批、进程重启恢复、标题、记忆、附件与错误继续执行；用真实模型和真实安装包验证，而不是只拼接不同 SHA 的历史证据。
3. Mobile 提升到新版本，恢复 R2 不可变发布链；在 Android/iOS 真机验证图库、相机、文件、会话重进、缓存清理、Durable Host 与 Cloud Pi 断网续传后，才推进 test/prod。
4. 将 Cloud Pi dev 晋级前先跑真实进程：两个账号隔离、SSE 断线续传/取消、配额重启恢复、标准 MCP 客户端、Mira ID 登记与撤权；同步修订 README，避免 dev 事实继续散落在任务卡中。
5. 合并 Docs 的正式发布、Android 附件与源码地图说明；整套 Folio 站点改造通过生产预览后再整体晋级，不要继续只挑文章绕过站点代码。
6. 让 Control Room 能识别本周 Desktop Sonar 失败、Mobile R2 collision 和 Cloud Pi 环境滞后；若观测面不能指向当前 head，就不能把“已有中控”当作可观测性闭环。
