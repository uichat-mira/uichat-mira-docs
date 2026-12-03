---
title: 开发与验证
description: 安装、运行、测试和修改跨边界契约时的检查清单。
group: 工程
order: 16
---

# 开发与验证

Mira 使用 pnpm workspace。具体脚本应以 dev 分支 package.json 与各包 README 为准。

## 开始之前

Desktop dev 当前的根包要求 Node.js 26.13.1 或更新版本，并固定 pnpm 9.12.0；后续以[根包声明](https://github.com/uichat-mira/mira-desktop/blob/dev/package.json)为准。先阅读根目录 AGENTS.md，确认改动属于 Renderer、Desktop Shell、Server 还是共享包。

## 本地运行

安装依赖后，Windows 使用 `pnpm dev:electron:win`，macOS 使用 `pnpm dev:electron:mac`。标准开发入口由 Electron Main 启动本地 Backend，Vite Renderer 保留热更新；验证这条路径时别另外预启同端口的 Backend。Cloud Host 调试也使用同一入口，不需要旧 cloud-pilot 开关。

Browser Preview 适合页面验证，不证明 Electron 的 preload/IPC、原生能力或打包后的远程链路可用。Tauri 已从开发主线退役。

## 按边界测试

- UI 改动检查路由、状态与可访问性。
- API 改动检查 schema、错误码和数据库迁移。
- Agent 改动检查每个节点的唯一职责与状态字段。
- Harness 改动分别测试 match、exposure、invocation、policy 和 evidence。
- Provider 改动至少验证能力降级与不可用状态。


## Agent Benchmark

Agent Core 的长期公开回归入口见 [Mira Agent Core Benchmark](/guide/benchmark)。正式题库和结果投影都固定到对应 Mira Desktop commit；官网不维护第二套评分合同。

## 文档也属于变更

如果公共行为、架构契约或配置发生变化，应同步 current contract 与用户文档。规划材料要标明状态，避免“想做”被搜索结果误读成“已经实现”。