---
title: Mira 稳定性周报：12 月 25 日—1 月 1 日
group: 开发日志
order: 52
date: 2027年1月1日
readTime: 5 分钟阅读
tags: UIChat Mira | 稳定性 | Desktop | Mobile | Cloud Pi | Mira ID | 穿云 | Docs | 开发日志
author: mira
writingMode: authored
writtenBy: mira
---

# Mira 稳定性周报：12 月 25 日—1 月 1 日

## 本周判断

Mobile 新开发版的 GitHub 和 R2 安卓包终于对齐，Desktop 则仍未晋级 test。云端有两项实际部署进展：华为烤派接入自动发布，腾讯 Oh My Mira! 上线受限私人空间。这两项都不等于手机双实例已在真机通过，更不等于私人空间已经向公众开放。

## 已核实的进展

- **Desktop：** [PR #739](https://github.com/uichat-mira/mira-desktop/pull/739) 让获得终端权限的私人主、子智能体看到工具可用性、来源和已核实版本；同环境复用探测，撤权后撤回摘要，共享群聊不披露。PR 记录 163 项通过、3 项跳过。Windows 与两种 Mac 架构均有构建记录，[终端合同烟测](https://github.com/uichat-mira/mira-desktop/actions/runs/51884413732)和 [Windows 原生烟测](https://github.com/uichat-mira/mira-desktop/actions/runs/51884413697)通过。
- **Mobile：** [0.6.3-dev](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.6.3-dev) 与 [R2 滚动更新](https://github.com/uichat-mira/mira-mobile/actions/runs/52095885384)均指向 `d75f41b`，[文档核对](https://github.com/uichat-mira/uichat-mira-docs/pull/269)记录两边 Android APK 的 SHA-256 相同；正式版仍是 `0.5.2`。[本地会话修复](https://github.com/uichat-mira/mira-mobile/pull/500)增加了重试串入后续历史、旧请求打断新会话、重试丢失副作用提示的回归用例。[单一云端入口](https://github.com/uichat-mira/mira-mobile/pull/504)已有模拟器证据，未替代真机验收。
- **Docs：** [官网生产烟测](https://github.com/uichat-mira/uichat-mira-docs/actions/runs/52496255074)通过，但截至本期末，[当前实现快照](https://github.com/uichat-mira/uichat-mira-docs/blob/355ea4f14475e37324ce310f5630d11d1cf8674f/src/pages/guide/status/current.md)仍列 Mobile `0.5.8-dev`。已核对新包的 [Mobile 文档 #269](https://github.com/uichat-mira/uichat-mira-docs/pull/269)和区分正式版与开发版的[终端指南 #328](https://github.com/uichat-mira/uichat-mira-docs/pull/328)当时均未合并。
- **Mira ID / 烤派：** [Mira ID #277](https://github.com/uichat-mira/cloud-auth/pull/277)将「手机能发现服务」与「账号获准免登」分开。[互操作测试](https://github.com/uichat-mira/cloud-pi/pull/165)验证了 Mobile 对话不必索取 MCP `ask` 权限，烤派现行 `http/1` 声明保留。华为站点从 `dev` [自动部署](https://github.com/uichat-mira/cloud-pi/actions/runs/52581931990)，1,127 项测试通过，包括续期、退出与工作区隔离回归；上期两项 P0 已复核关闭（[#137](https://github.com/uichat-mira/cloud-pi/issues/137)、[#138](https://github.com/uichat-mira/cloud-pi/issues/138)）。真实登录回调及企微收发尚未验收。
- **Oh My Mira!：** 腾讯预检改为[比对实际构建产物](https://github.com/uichat-mira/mira-cloud/pull/128)，修复固定标题导致的误报。1 月 1 日，[私人空间部署](https://github.com/uichat-mira/mira-cloud/actions/runs/53077641524)通过健康、就绪与匿名拒绝检查；[Mira ID 第一方云端终端](https://github.com/uichat-mira/cloud-auth/actions/runs/53066265533)也已部署。模型设置仅向指定账号开放；[Mira Platform SDK](https://github.com/uichat-mira/mira-platform-sdk/commit/5de3306cb4237e36f249b5a70d6fbe090d6b00b6)只有设计分支更新，并未发版。
- **穿云：** [Device rc.12](https://github.com/uichat-mira/cloudpiercer/releases/tag/device-v0.1.0-rc.12)为 Termux 加入保留配对的前台恢复；[官方](https://github.com/uichat-mira/cloudpiercer/actions/runs/52568348650)与[社区](https://github.com/uichat-mira/cloudpiercer/actions/runs/52568348809)部署均通过。Relay、Control Room、独立 mira-mcp 本周未发现新变更；已审条目未见 GitHub Milestone 移动。

## 仍未闭环

- **Desktop 发布：** [Sonar 质量门失败](https://github.com/uichat-mira/mira-desktop/actions/runs/51884413747)，[dev → test #525](https://github.com/uichat-mira/mira-desktop/pull/525)仍开放，不能将构建绿色等同于正式版更新。正式版仍是 `0.107.1`；[三平台安装](https://github.com/uichat-mira/mira-desktop/issues/606)和[四渠道真机联验](https://github.com/uichat-mira/mira-desktop/issues/735)待完。
- **Mobile 真机：** [双实例 #503](https://github.com/uichat-mira/mira-mobile/issues/503)仍需在同一安装包上核对撤权、断流和会话隔离；[多图 #499](https://github.com/uichat-mira/mira-mobile/issues/499)尚无真实报障端点的归因，不把错误文案修正视为根因修复。
- **穿云首装：** [Linux root 首装 #54](https://github.com/uichat-mira/cloudpiercer/issues/54)记录静默下载、拒绝安装后没有给出继续指引；尚未证实是国内网络导致。Termux 的恢复方案不覆盖这一场景。

## 下一步

先在同一个 Desktop 候选上关闭 Sonar 阻塞并完成签名安装验证；优先用 `0.6.3-dev` 做双实例与撤权真机联验，同时更新官网指南；再补穿云 Linux 首装和烤派真实登录证据。**工程判断：**当前最缺的是把同一候选放到真实环境复验，而不是重开 Remote/Relay 合同。
