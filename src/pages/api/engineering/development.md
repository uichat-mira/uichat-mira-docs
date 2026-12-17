---
title: 开发与验证
description: 对照正式标签和开发提交，选择正确的桌面开发命令并验证界面、服务、智能体和原生能力。
group: 工程
order: 16
---

# 开发与验证

## 开始之前

这里的命令在 [Mira Desktop](https://github.com/uichat-mira/mira-desktop) 仓库根目录执行。官网自己的开发入口见[文档系统](/api/engineering/docs-system/)。

1. 确认分支和提交，阅读该版本的 `AGENTS.md`、README 和 `package.json`。
2. 两份核对过的桌面源码都要求 Node.js 26.13.1 或更高版本，固定 pnpm 9.12.0。
3. 运行 `pnpm install --frozen-lockfile`。使用与开发环境匹配的原生依赖，准备独立测试账户和工作目录，避免读写日常数据。

## 本地运行

| 源码版本 | Windows | macOS |
| --- | --- | --- |
| [v0.107.1 发布标签](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/package.json) | `pnpm dev:electron:win` | `pnpm dev:electron:mac` |
| [开发版 4c54b55](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/package.json) | `pnpm dev` | `pnpm dev` |

[开发版启动说明](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/README.md#L39-L59)中，Electron 主进程负责启动后端并挂接云端授权桥接，Vite 保留界面热更新。保持后端端口空闲，无需另起后端或设置旧的 Cloud Pilot 开关。macOS 开发入口不构建仅支持 Windows 的 Native Messaging Host。

## 按边界测试

先定位修改涉及的包。两版都可在仓库根目录执行以下定向测试，检查「关于」页如何比较版本标签。

```sh
pnpm --dir desktop exec vitest run githubUpdate.test.ts
```

开发版的根脚本按目的拆分。

- `pnpm test` 运行 desktop 和 server 的 Vitest。修改知屿还要运行 `pnpm --dir packages/atlas test`。
- `pnpm check` 覆盖类型检查与多组专项检查。修改浏览器、云身份、远程权限时，核对宿主支持条件和测试实际执行范围。
- `pnpm test:report` 生成[诊断页](/api/engineering/development-console/)可读取的测试报告。

改动涉及界面和服务时，再用一次实际请求串起两端，记录成功和失败各一条路径。涉及文件、发送或其他副作用时，确认拒绝授权后目标对象未被改变。浏览器预览不能验证 Electron 的预加载桥接、系统权限和安装包行为。

## Agent Benchmark

[Mira Agent Core Benchmark](/guide/benchmark/)保留冻结题库、方法和历史结果。对照报告注明的提交与运行条件。新引擎的性能需要独立复测。

## 文档也属于变更

公开行为、设置入口或权限发生变化后，更新相应说明，并标明进入正式版的时间。还在开发分支的改动请单列。
