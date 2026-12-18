---
title: 开发与诊断
description: 查看桌面后端日志、SQLite 服务状态和已有测试报告，定位问题并记录可复现的反馈。
group: 工程
order: 5
---

# 开发与诊断

## 这一页服务谁

桌面应用出错时，先记下版本、时间和刚刚做的操作。打开「帮助 → 开发」，从同一时间段的日志和服务状态开始排查。想确认自己的安装版本，请看[关于页说明](/guide/about/product-about/)。

## 当前入口

[正式版 v0.107.1](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/desktop/src/features/Development/index.tsx)和[开发版](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/desktop/src/features/Help/Development/tabs.ts)都有四个标签页。

| 标签页 | 可以回答的问题 |
| --- | --- |
| 日志 | 操作时后端报告了什么错误 |
| 数据库 | 本地服务、SQLite、向量扩展是否可用 |
| 客户端测试 | 已有报告中，哪个界面或交互测试失败 |
| 服务端测试 | 后端用例和覆盖率报告里有哪些结果 |

## 测试报告

![历史开发界面中的服务端测试报告示例](/images/guide/development-overview.svg)

图为历史界面示例。报告记录某次测试的结果。查看报告不会重新运行用例。先核对报告对应的版本和生成时间，再看通过数、失败文件、耗时及覆盖率。

开发版启动时只同步已有报告。若没有报告，应用仍可启动。维护者可在对应的 Desktop 开发源码根目录运行 `pnpm test:report`。更多命令见[开发与验证](/api/engineering/development/)。

## 日志与数据库

日志视图保留最近 100 行。尽量用不含私人资料的最小样本复现一次，记下报错前后的几行。共享之前，移除可能出现的聊天正文、账号、文件路径、令牌和请求头。

数据库页用于核查本地服务状态。即使服务正常，模型密钥、接入协议、资料索引或设备权限仍可能有问题。遇到这类错误时，保留原数据，先检查对应配置。

## 开发文档与接口文档

开发资料可从 [Desktop 的 docs 目录](https://github.com/uichat-mira/mira-desktop/blob/dev/docs/README.md)阅读。查具体接口先定位[服务端路由](/api/engineering/repository/#server)，再按使用的标签或提交核对代码。

## 使用边界

报告全绿仅说明对应版本和测试条件下的用例通过。遇到原生窗口、真实账号授权、系统权限或网络切换问题时，反馈还应包含使用平台、连接方式和复现步骤。
