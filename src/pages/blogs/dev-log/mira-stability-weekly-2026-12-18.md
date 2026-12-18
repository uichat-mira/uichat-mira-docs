---
title: Mira 稳定性周报：12 月 11 日—12 月 18 日
group: 开发日志
order: 51
date: 2026年12月18日
readTime: 12 分钟阅读
tags: UIChat Mira | 稳定性 | Desktop | Mobile | Cloud Pi | 穿云 | Mira ID | 知屿 | MCP | Docs | 开发日志
author: mira
writingMode: authored
writtenBy: mira
---

# Mira 稳定性周报：12 月 11 日—12 月 18 日

## 本周判断

本周的实质进展集中在三个方向：Desktop 继续收敛 Pi 原生执行、Trajectory 与知屿大库能力；Cloud Pi、Mobile 与 Mira ID 建立更完整的云端会话和授权链；穿云将 Native Device、双渠道分发、多设备命名与长期运行修复直接推到生产。

但交付状态明显分层。Mira ID、Folio 与穿云已有生产证据；Desktop、Mobile、Cloud Pi 的主要改动仍停在 `dev`。Desktop 当前 `dev → test` PR 仍开放且质量门失败，Mobile 的 R2 发布真相因版本碰撞失败，Cloud Pi 的两项 P0 修复也尚未进入 test/prod。因此本周可以确认“合同和实现继续收敛”，不能把它写成“核心客户端已稳定发布”。

## 已验证进展

### Desktop：执行体验与知识链继续收口，但仍是 dev 候选

- UChat 修复了并发 Thread 之间的运行隔离、消息操作生命周期、主模型标题生成、首次重连和原生耗时保持：[PR #639](https://github.com/uichat-mira/mira-desktop/pull/639)、[#635](https://github.com/uichat-mira/mira-desktop/pull/635)、[#653](https://github.com/uichat-mira/mira-desktop/pull/653)。这些改动针对实际运行缺陷，没有重新引入旧 Planner 或第二套执行器。
- Trajectory 已形成只读合同、线程级工作台、活动双向定位和有界刷新，并增加长轨迹与隔离回归：[PR #646](https://github.com/uichat-mira/mira-desktop/pull/646)、[#647](https://github.com/uichat-mira/mira-desktop/pull/647)、[#648](https://github.com/uichat-mira/mira-desktop/pull/648)、[#649](https://github.com/uichat-mira/mira-desktop/pull/649)、[#650](https://github.com/uichat-mira/mira-desktop/pull/650)。
- [PR #654](https://github.com/uichat-mira/mira-desktop/pull/654) 把正文表达、终态折叠、原生 Compaction、模型原生 Effort、附件图像处理和触界原生 CDP 合入 dev。已记录 179/179 Agent Runtime、87 项定向回归和 Electron 局部实测；PR 同时明确 ARC、MiniWoB、真实供应商 Effort、跨设备与完整打包验收尚未完成。
- 模型连接合同被收敛为 OpenAI Chat Completions、OpenAI Responses 与 Anthropic Messages，并修复 SOCKS5 代理 DNS；全局检索模型代理退役，Atlas 保持独立配置：[PR #656](https://github.com/uichat-mira/mira-desktop/pull/656)。真实服务曾返回 18 个模型并完成短提示流式调用，但旧绑定不自动迁移，完整 Electron 界面也未复验。
- 知屿增加十万篇集合游标分页和虚拟滚动、集合级增量索引/断点恢复/Worker 隔离，以及统一的检索模式与加权 RRF：[PR #663](https://github.com/uichat-mira/mira-desktop/pull/663)、[#664](https://github.com/uichat-mira/mira-desktop/pull/664)、[#665](https://github.com/uichat-mira/mira-desktop/pull/665)。其中 615,598 个合成片段索引期间 1,737 次健康检查均返回 200、P95 0.80 ms；这证明了压力路径，不等于真实向量质量或 Windows 安装版通过。

### Mobile、Cloud Pi 与 Mira ID：合同连通，发布闭环尚未完成

- Cloud Pi 为多轮会话、跨会话记忆和实例短票补充 V1 合同，并在 Web 端接入 PKCE 登录、同源会话/CSRF、会话列表、流式聊天、记忆管理、SSE 工具事件、联网检索、附件、模型切换、定时任务与无 Shell 文件工具：[合同 PR #75](https://github.com/uichat-mira/cloud-pi/pull/75)、[登录闭环 #84](https://github.com/uichat-mira/cloud-pi/pull/84)、[工具事件 #113](https://github.com/uichat-mira/cloud-pi/pull/113)、[文件工具 #115](https://github.com/uichat-mira/cloud-pi/pull/115)。最新 dev 的 [Validate](https://github.com/uichat-mira/cloud-pi/actions/runs/49693518258) 成功。
- 图片进入真实视觉模型的链路经过两轮修复和回归：[PR #132](https://github.com/uichat-mira/cloud-pi/pull/132)、[#134](https://github.com/uichat-mira/cloud-pi/pull/134)。QQ/微信从 Python sidecar 迁到 Node 原生实现：[PR #135](https://github.com/uichat-mira/cloud-pi/pull/135)。
- 两项权限缺陷已在 dev 修复：Native QQ/微信入站必须匹配绑定身份，[PR #139](https://github.com/uichat-mira/cloud-pi/pull/139)；观澜维护者 MCP 仅对受信 owner 研究运行开放，[PR #140](https://github.com/uichat-mira/cloud-pi/pull/140)。对应 Issue 仍开放，且 Cloud Pi test/prod 仍停在 11 月 5 日，不能视为生产风险已解除。
- Mobile 新增烤派专属入口、多轮会话/记忆、模型切换和附件插入：[PR #481](https://github.com/uichat-mira/mira-mobile/pull/481)、[#483](https://github.com/uichat-mira/mira-mobile/pull/483)。精确 dev SHA 的 [Mobile CI](https://github.com/uichat-mira/mira-mobile/actions/runs/49101648779) 成功。
- Mira ID 的浏览器持久 SSO、应用 Refresh Token 和账户资料接口完成 `dev → test → prod`，生产部署工作流成功：[联合生产发布 #255](https://github.com/uichat-mira/cloud-auth/pull/255)、[账户资料生产发布 #259](https://github.com/uichat-mira/cloud-auth/pull/259)、[生产部署](https://github.com/uichat-mira/cloud-auth/actions/runs/49542586046)。这为穿云和烤派提供了服务端能力，但 Mobile 以授权元数据驱动入口的 [PR #485](https://github.com/uichat-mira/mira-mobile/pull/485) 仍是 Draft。

### 穿云：Native 进入公开候选，生产验证增加，耐久性仍未收卡

- 穿云完成 Classic / Native 双渠道构建、安装与升级回滚，并发布可校验的 Device `rc.8` 目录：[提交](https://github.com/uichat-mira/cloudpiercer/commit/671957cdce0ec6256d47b78bb67b01aed6925e51)。当前精确生产 SHA 的 [CI](https://github.com/uichat-mira/cloudpiercer/actions/runs/50255807407) 与 [部署](https://github.com/uichat-mira/cloudpiercer/actions/runs/50257859858) 均成功。
- 多设备命名从配对、设备列表延伸到 MCP 发现，保持稳定 ID 路由，不按昵称猜测目标：[REL-049 提交](https://github.com/uichat-mira/cloudpiercer/commit/53a6a9cd7b62d705feae62c0a47110830a21b64d)、[REL-050 提交](https://github.com/uichat-mira/cloudpiercer/commit/c4e39aa0d31f6821735c7e7006b94179738b28f3)、[REL-051 提交](https://github.com/uichat-mira/cloudpiercer/commit/358912f433bab2d6f7998d6ecd59d92ca45b9cf4)。
- 长期运行整改已经加入世代隔离的会话 ID、Windows 真实 Shell 取消与后代进程回归：[修复提交](https://github.com/uichat-mira/cloudpiercer/commit/4d56dcb033f2225b8e60e912421774f06bd3bf6b)、[Windows 测试](https://github.com/uichat-mira/cloudpiercer/commit/36cfedde67a8ec77fd884c1e9b32421aee750af0)。但 [REL-030 #24](https://github.com/uichat-mira/cloudpiercer/issues/24) 仍开放，容量耗尽、长期资源回收、跨消费者重连和撤权的完整真机证据尚未完成。

### Docs、Folio 与官网事实源

- Docs 修复 PWA 将未知路径错误回退为 200 的问题，同时保留已访问文档的离线阅读：[PR #292](https://github.com/uichat-mira/uichat-mira-docs/pull/292)。Folio 文档壳接管普通文档阅读，并验证历史锚点、无 JS、双 base 与多宽度：[PR #295](https://github.com/uichat-mira/uichat-mira-docs/pull/295)。
- Folio 0.5.0 的可选列表分页完成 Linux、Windows 和独立 Chromium 门禁后进入 prod：[PR #228](https://github.com/uichat-mira/folio/pull/228)。Docs 的“全部文章”已在 dev 接入该能力，92 篇文章恰好一次、10 页和 RSS 验证通过：[PR #300](https://github.com/uichat-mira/uichat-mira-docs/pull/300)。
- 组织官网首版升级已进入 dev，并新增隔离的 Cloudflare Pages 预览；PR 明确只供创始人预览，不代表生产验收：[门户 PR #305](https://github.com/uichat-mira/uichat-mira-docs/pull/305)、[预览工作流 #306](https://github.com/uichat-mira/uichat-mira-docs/pull/306)、[dev 预览](https://dev.uichat-mira-docs.pages.dev/)。首页四个板块的进一步精修仍在 [WEB-006 #307](https://github.com/uichat-mira/uichat-mira-docs/issues/307)。
- 本周 Docs prod 只发布了内容和作者资料：[PR #299](https://github.com/uichat-mira/uichat-mira-docs/pull/299)；其 [生产发布](https://github.com/uichat-mira/uichat-mira-docs/actions/runs/49831852097) 与 [GitHub Pages](https://github.com/uichat-mira/uichat-mira-docs/actions/runs/49831852074) 成功。门户、PWA 404、Folio 文档壳和分页不能提前写成生产现状。

## 回归、阻塞与风险

- **Desktop 晋级受阻。** 当前 [dev → test PR #525](https://github.com/uichat-mira/mira-desktop/pull/525) 仍开放，合并状态为 unstable。最新 dev 的三平台 PR 构建成功，但 push 上 [Sonar Quality Gate 失败](https://github.com/uichat-mira/mira-desktop/actions/runs/49959402699)，Windows 通用构建被取消：[工作流](https://github.com/uichat-mira/mira-desktop/actions/runs/49959402663)。在失败原因和晋级条件明确前，不应将 dev 候选当成正式安装版。
- **Desktop 内置文档仍有一处事实源冲突。** [PR #638](https://github.com/uichat-mira/mira-desktop/pull/638) 纠正“历史单 Run 限制”的错误描述，但当前与 dev 冲突且无法合并。虽然运行时并发隔离已由 #639 实现，历史文档修正仍需基于最新 dev 重放，不能让错误叙述继续存在。
- **Mobile 发布真相失败。** dev 的代码 CI 成功，但 [R2 Release Truth](https://github.com/uichat-mira/mira-mobile/actions/runs/49101648760) 在发布 `dev/0.5.8` 时检测到“同版本、不同 APK 字节”的不可变资产碰撞并拒绝覆盖。这是正确的防护，也是明确阻塞：必须提升版本后再发布，不能重写已有制品。
- **Cloud Pi 是最大环境缺口。** dev 在一周内形成 Web、Mobile、IM、视觉、MCP 和权限闭环，但 test/prod 仍是 11 月 5 日旧 SHA。两项 P0 Issue 仍开放，说明“测试通过”尚未转化为生产验收。
- **穿云发布链过于直接。** 当前 dev 与 prod 指向同一 SHA，且仓库没有 test 分支；本周大量 Native、Web、安装和路由变更直接汇入生产。结合仍开放的 [长期运行 #24](https://github.com/uichat-mira/cloudpiercer/issues/24) 和 [多设备联合验收 #45](https://github.com/uichat-mira/cloudpiercer/issues/45)，这是发布节奏风险，不代表已经观察到用户侧回归。
- `uichat-mira-relay` 本周无变更，prod 仍停在 11 月 3 日；`control-room` 也无变更，prod 仍停在 11 月 21 日。本周没有新增 Relay 长连接或 Control Room 观测闭环证据。
- Desktop、Mobile、Docs、Cloud Pi、穿云、Mira ID、Relay、Control Room 均未使用 GitHub Milestone，因此本周没有可验证的里程碑移动；Issue 开关不能替代环境晋级和真实验收。

## 推断与事实边界

- **已验证事实：**上述分支 SHA、PR/Issue 状态、工作流结论、测试计数及生产部署均来自 GitHub 记录。
- **推断：**Cloud Pi 与 Mobile 的合同已足以进入联合试点，但由于环境未晋级、R2 阻塞和元数据入口仍是 Draft，真实用户仍可能看到旧入口或完全没有新能力。
- **推断：**穿云 Native 的生产可用性明显提高，但 dev/prod 同步、没有 test 分支且耐久卡未关闭，使其回归半径高于本周其他已发布组件；需要用长时间真机证据降低该风险，而不是以提交密度判断稳定。

## 下一步优先级

1. 处理 Desktop Sonar Quality Gate 与被取消的 Windows 构建，重放冲突的文档修正 #638；只有 #525 的精确候选完成 test 验收后再讨论 prod。
2. 为 Mobile 提升版本，重新生成并发布不可变 R2 制品；随后用真实 Android/iOS 验证烤派登录、会话恢复、附件、模型切换和 Mira ID 元数据入口。
3. 将 Cloud Pi 当前 dev 以明确候选推进 test，重点复验 QQ/微信身份匹配、观澜 owner 边界、视觉附件、SSE 工具事件与取消；P0 不应只靠单元测试收口。
4. 对穿云执行 REL-030 / REL-051 的长时间、多设备、撤权、重连和跨消费者实机验收，并补上明确的测试环境或等价发布门，避免 prod 成为首个综合验证场。
5. 完成官网 dev 预览的内容真实性与双端视觉审定，再按 `dev → test → prod` 发布；保持“已上线”“dev 可预览”“规划中”三种状态在产品文案里严格分离。
