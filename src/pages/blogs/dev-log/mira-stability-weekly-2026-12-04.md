---
title: Mira 稳定性周报：11 月 27 日—12 月 4 日
group: 开发日志
order: 49
date: 2026年12月4日
readTime: 14 分钟阅读
tags: UIChat Mira | 稳定性 | Desktop | Mobile | Mira ID | Who You | Guanlan | MCP | Docs | 开发日志
author: mira
writingMode: authored
writtenBy: mira
---

# Mira 稳定性周报：11 月 27 日—12 月 4 日

## 本周判断

本周稳定性工作的核心是“减法之后重建边界”。Desktop 先退役工作台、本地观澜、邮件中心、CodeGraph 和内置 ONNX/WASM 模型，再建立按 Thread 隔离的 Workbench、原生 Browser Host 与账号级持久浏览器 Profile；Mobile 则围绕冷启动、远程按需连接、输入法焦点、附件、多模态和工具审批做了连续收口。

这些改动已经产生真实价值，也暴露出真实回归：Mobile 附件首次实现重新破坏了 Android 输入框焦点、静默丢失 Pi 多模态内容，后续修复又误删了配对扫码共用的 CAMERA 权限；Desktop 最新 dev 的原生构建通过，但 `dev → test` PR 被旧 UI 收敛回归测试缺少 Workbench Provider 拦住。因此本周可以判定为“dev 主线结构显著变硬”，不能判定为“新桌面工作台与 Mobile 0.5.4 已经稳定发布”。

## 已验证进展

### Desktop：大规模退役进入 prod 源码，新 Workbench/Browser 仍在 dev

- [PR #519](https://github.com/uichat-mira/mira-desktop/pull/519) 以一次受控退役包删除 Dashboard、本地 News Hub、本地 Mail Center、CodeGraph 和内置 ONNX/WASM Embedding/Rerank，并加入一次性启动迁移。各子包有定向回归与真实隔离数据库验证；真实用户数据库升级、完整打包体积和 GUI 验收仍未在该 PR 内证明。
- [PR #523](https://github.com/uichat-mira/mira-desktop/pull/523) 收束原生 preload bridge；[#524](https://github.com/uichat-mira/mira-desktop/pull/524) 在 Windows 真机烟测后修正原生窗口壳。12 月 2 日的 [dev→mvp #526](https://github.com/uichat-mira/mira-desktop/pull/526) 与 [mvp→prod #527](https://github.com/uichat-mira/mira-desktop/pull/527) 将当时已审代码同步至 prod，精确 prod SHA 的 [Windows/macOS 构建](https://github.com/uichat-mira/mira-desktop/actions/runs/46823792619) 成功；但最新正式 Release 仍是 [v0.107.1](https://github.com/uichat-mira/mira-desktop/releases/tag/v0.107.1)，源码晋级不等于用户安装包已经更新。
- [PR #531](https://github.com/uichat-mira/mira-desktop/pull/531)、[#532](https://github.com/uichat-mira/mira-desktop/pull/532)、[#533](https://github.com/uichat-mira/mira-desktop/pull/533) 在 dev 建立 Workbench Runtime、按 Thread 隔离的 Tab/Session 与显式生命周期；[#535](https://github.com/uichat-mira/mira-desktop/pull/535)、[#536](https://github.com/uichat-mira/mira-desktop/pull/536)、[#537](https://github.com/uichat-mira/mira-desktop/pull/537) 加入 Main-owned `WebContentsView`、安全 lease、原生呈现和 Browser Chrome。Mac 的真实 Electron 烟测覆盖页面状态保留、弹窗、新 Tab、遮挡与关闭路径，Windows 产品 UI 和正式发布仍未验收。
- [PR #538](https://github.com/uichat-mira/mira-desktop/pull/538)、[#539](https://github.com/uichat-mira/mira-desktop/pull/539)、[#540](https://github.com/uichat-mira/mira-desktop/pull/540) 彻底退役“问策 / External Expert”及 ChatGPT.js 专用路径，同时保留通用 look/browse/act/transfer 和 Native Messaging。#540 同步清理当前文档与生成索引，没有把退役能力继续写成现状。
- [PR #541](https://github.com/uichat-mira/mira-desktop/pull/541) 为 Browser 增加由 Main 和后端共同约束的账号级持久 Profile，实测了重启保持、同账号共享、跨账号隔离和定向清理；旧 JWT 需要重新登录，Windows 实机与生产 UI 尚未验收。

### Mobile：0.5.2 已发布，0.5.4 dev 恢复了不可变发布链

- `0.5.2` 已通过 [dev→test #443](https://github.com/uichat-mira/mira-mobile/pull/443) 和 [test→prod #445](https://github.com/uichat-mira/mira-mobile/pull/445) 发布：[v0.5.2](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.2)。Mira ID 应用图标改为通用消费 verified manifest，而不是继续写 Who You 特例：[PR #441](https://github.com/uichat-mira/mira-mobile/pull/441)。
- [PR #454](https://github.com/uichat-mira/mira-mobile/pull/454) 移除首屏空树等待，把外部连接和更新检查移出可操作首屏；[#455](https://github.com/uichat-mira/mira-mobile/pull/455) 将远端连接改为按实际需求触达，并让本地会话先呈现、远端结果增量合并。两项自动回归通过，但都明确没有 Android/iOS 首帧耗时和真实 Relay/Tailscale 请求时序证据。
- [PR #456](https://github.com/uichat-mira/mira-mobile/pull/456) 去除应用侧 `keyboardDidHide` 强制 blur；[#462](https://github.com/uichat-mira/mira-mobile/pull/462) 继续修正 Android 原生可访问性边界。它们解决了已定位的代码问题，但 [MOB-120 #449](https://github.com/uichat-mira/mira-mobile/issues/449) 仍开放，说明统一候选真机验收尚未完成。
- [PR #458](https://github.com/uichat-mira/mira-mobile/pull/458)、[#459](https://github.com/uichat-mira/mira-mobile/pull/459)、[#460](https://github.com/uichat-mira/mira-mobile/pull/460) 建立标准 MCP annotations 消费、确定性风险评级、全局阈值和普通审批接线。代码和 fixture 证据充分，但当前生产 adapter 没有独立可信依据，也没有适合自动批准的生产对象，设置仍隐藏；不能把它写成“自动审批已上线”。
- [PR #463](https://github.com/uichat-mira/mira-mobile/pull/463) 首次让图片、拍照和文件入口真正发送；Android 11 模拟器随后发现输入框焦点回归、相机权限失败，以及默认 Pi Agent 静默丢图片/文件 parts。[PR #466](https://github.com/uichat-mira/mira-mobile/pull/466) 恢复焦点边界并贯通 Pi 多模态，[#468](https://github.com/uichat-mira/mira-mobile/pull/468) 再恢复配对扫码与拍照共用的 CAMERA 权限并补运行时申请。修复后的模拟器已验证授权弹窗与焦点保持；真实拍照成像、iOS 和附件 retry 仍属于 [MOB-125 #464](https://github.com/uichat-mira/mira-mobile/issues/464)。
- [PR #465](https://github.com/uichat-mira/mira-mobile/pull/465) 增加本机媒体缓存统计与清理。它合并后遇到 R2 `0.5.3-dev` 不可变字节冲突，[PR #469](https://github.com/uichat-mira/mira-mobile/pull/469) 正确升级为 `0.5.4`，精确 SHA 的 [Mobile CI](https://github.com/uichat-mira/mira-mobile/actions/runs/47297484895) 与 [R2 Release Truth](https://github.com/uichat-mira/mira-mobile/actions/runs/47297484899) 成功并发布 [v0.5.4-dev](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.4-dev)。这是 dev 发布恢复，不是 prod 晋级。

### Mira ID 与 Who You：真实故障推动 OAuth 和国内邮箱合同变硬

- Mira ID 通过 [Cloud Auth #228](https://github.com/uichat-mira/cloud-auth/pull/228) 将 verified application icon 独立于 grants 投影；[#232](https://github.com/uichat-mira/cloud-auth/pull/232) 完成应用品牌与 OAuth 连接体验，并由 [#234](https://github.com/uichat-mira/cloud-auth/pull/234) 发布生产。
- “第一次登录失败、第二次成功”被复现为共享 CSRF Cookie 被第二个授权页覆盖；[#235](https://github.com/uichat-mira/cloud-auth/pull/235) 改为每张授权表单独立 Cookie并由 [#237](https://github.com/uichat-mira/cloud-auth/pull/237) 上线。之后“登录成功却又显示失败”被定位为回跳定时器与手动点击重复导航；[#238](https://github.com/uichat-mira/cloud-auth/pull/238) 与 Who You [#137](https://github.com/uichat-mira/who-you/pull/137) 分别在发行端和消费端实现 single-flight / duplicate callback 协调，Cloud Auth [#240](https://github.com/uichat-mira/cloud-auth/pull/240) 与 Who You [#139](https://github.com/uichat-mira/who-you/pull/139) 的生产 CI、部署均成功。
- Who You 围绕国内邮箱补齐标准而非域名特判：RFC 2971 `ID` [#127](https://github.com/uichat-mira/who-you/pull/127)、本地部分登录 [#128](https://github.com/uichat-mira/who-you/pull/128)、绑定时 SMTP 预验证 [#129](https://github.com/uichat-mira/who-you/pull/129)、Web 接入表单 [#130](https://github.com/uichat-mira/who-you/pull/130)、GB 系编码与 RFC 2231 文件名 [#133](https://github.com/uichat-mira/who-you/pull/133)。
- [Who You #136](https://github.com/uichat-mira/who-you/pull/136) 增加账号/目标主机每小时 10 次的绑定限流，并留下 QQ 真实账号的本地与 Worker IMAP/SMTP 登录证据；163/126/139/189 真实账号、真实发信 T5 仍未验收。

### Guanlan、Platform SDK、Docs 与观测面

- Guanlan 完成 V1 应用实例、正式 `guanlan.tomz.io` 身份、Web 管理端、Owner/AppSecret、用户驱动订阅采集、工具风险治理和正式发布工作流：[PR #31](https://github.com/uichat-mira/cloud-mcp-guanlan/pull/31)、[#33](https://github.com/uichat-mira/cloud-mcp-guanlan/pull/33)、[#35](https://github.com/uichat-mira/cloud-mcp-guanlan/pull/35)、[#37](https://github.com/uichat-mira/cloud-mcp-guanlan/pull/37)、[#40](https://github.com/uichat-mira/cloud-mcp-guanlan/pull/40)、[#45](https://github.com/uichat-mira/cloud-mcp-guanlan/pull/45)。首次正式发布 [Run 46681417569](https://github.com/uichat-mira/cloud-mcp-guanlan/actions/runs/46681417569) 因 Owner 入口不可用失败并回滚；[#46](https://github.com/uichat-mira/cloud-mcp-guanlan/pull/46) 增加精确版本、manifest revision、Owner 与静态资源 digest 的有界 smoke，后续 prod CI 已成功。真实 Mira ID、Mobile 展示和生产容量仍是单独验收边界。
- 新建的 [Mira Platform SDK](https://github.com/uichat-mira/mira-platform-sdk) 只记录第四期设计：实例身份、AppSecret、Owner/Mira ID、官方 MCP SDK 接线、治理校验与适配器。README 明确“无运行时实现、无包发布、无消费者迁移”，目前不能被任何产品当作已稳定依赖。
- Docs 的 Folio 0.2.0 迁移 [#247](https://github.com/uichat-mira/uichat-mira-docs/pull/247) 已进入 dev，并继续用原生 Header、目录和搜索替代站点自制框架；但 prod 本周只拣选发布文章，没有晋级这套站点代码。[#257](https://github.com/uichat-mira/uichat-mira-docs/pull/257)、[#261](https://github.com/uichat-mira/uichat-mira-docs/pull/261) 与 Desktop 正式发布记录 [#263](https://github.com/uichat-mira/uichat-mira-docs/pull/263) 仍开放。
- `uichat-mira-relay` 与 `control-room` 本周没有代码变更。Relay 没有新耐久证据；Control Room 现有观测面需要确认能否正确标记 Desktop #525 和 Mobile R2 冲突这类当前 head 失败，否则“系统有监控”仍不等于本周故障被承接。

## 主要回归与阻塞

- **Desktop 晋级被真实 CI 拦截。** 开放的 [PR #525](https://github.com/uichat-mira/mira-desktop/pull/525) 在 [Build Desktop Apps](https://github.com/uichat-mira/mira-desktop/actions/runs/47306682047) 的 `#199 UI convergence regressions` 失败：测试直接渲染 `WorkbenchWindowToggle`，却没有 `WorkbenchRuntimeProvider`。当前 dev 的 Windows Native Runtime Smoke 与三平台构建已有成功记录，但不能绕过这条失败直接宣称 test 候选可发布。
- **Mobile 附件连续出现两次回归。** #463 覆盖了焦点保护并丢失 Pi parts；#466 修复后又误删扫码共用 CAMERA 权限，最终由 #468 恢复。真实模拟器证据让回归被看见，但 iOS、真实相机和 retry 仍未闭环。
- **自动审批尚无生产可信对象。** 评级与阈值代码已合入，生产 adapter 没有独立信任依据，数据披露仍应逐次确认；不能因为测试里有 0/8/16/24 自动决策数据就扩大既定权限合同。
- **Guanlan 首次生产发布失败后才补齐 smoke。** 后续成功是真实恢复，但 Owner、revision 和资源 digest 本应在首次发布门禁中验证；失败 run 应保留为回归样本。
- **里程碑状态分层。** Desktop prod 源码已同步但安装版仍停在 0.107.1；Mobile prod 是 0.5.2，0.5.4 只是 dev；Folio 迁移只在 Docs dev。合并、环境晋级、Release 和真机验收不能互相替代。

## 推断

本周最大的进步不是代码规模，而是“产品特例”持续被削减：Desktop 删除自带的多套业务模块，Mobile 不再硬编码 Who You，Who You 与 Guanlan 开始用同一套 Mira ID/MCP 边界，Platform SDK 也先以设计草案承接重复胶水。由此推断，下一阶段的主要风险不在缺少新能力，而在 dev 主线推进过快、跨平台验收和发布门禁跟不上结构变化。

## 下周最重要的动作

1. 修复 Desktop #525 的 Workbench Provider 回归测试装配并重跑当前 head；补 Windows 产品 UI、账号 Profile 清理和真实升级数据库验收后，再决定 test 与新 Release Tag。
2. 用 `v0.5.4-dev` 签名候选完成 Android/iOS T4：冷启动时间、远端按需触达、模型/强度浮层焦点、相册/相机/文件、Pi 多模态、会话切换和附件 retry；通过后再推进 test/prod。
3. 对 Mobile 自动审批先确定可信声明来源和数据披露许可生命周期；在生产对象存在前保持隐藏、fail closed，不把评级字段变成授权凭据。
4. 对 Who You 补 163/126/139/189 真实登录与一次受控发信 T5，并验证 OAuth 第一次登录、重复回调和撤权；只在证据齐全后关闭对应接入卡。
5. 为 Guanlan 固化本次失败→回滚→成功的发布演练，验证真实 Mira ID 登记、Owner、Mobile 插件图标与 MCP read/write scope；Platform SDK 在 conformance 和首个采用者范围批准前继续保持文档态。
6. 将 Docs Folio 迁移的根路径、搜索和正式发布记录收口后再晋级 prod；验证 Control Room 能将本周 Desktop/Mobile 失败定位到当前 head，而不是只展示最近一次绿灯。
