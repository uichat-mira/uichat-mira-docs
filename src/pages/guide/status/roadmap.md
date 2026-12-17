---
title: 下一段路
description: 从桌面对话、知屿到手机和云端，哪些已有开发实现，哪些还要在真实任务里验证，哪些属于未来规划。
group: 现状与方向
order: 18
---

# 下一段路

## 文档范围

一份手稿在桌面写到一半，出门后能不能接着改？今天，只要电脑保持在线、手机有权限打开原会话，就可以[连接 Mira Desktop](/guide/configuration/mobile-remote-access/)继续工作。让同一个个人智能体常驻云端，从不同渠道接续任务，未来还可以嵌入第三方应用，这是 [Oh My Mira!](/mira/#oh-my-mira) 的方向。

本页按 2026 年 12 月 17 日的开发代码和公开问题记录整理。正式版请查[更新日志](/guide/status/changelog/)，各项方向没有在这里承诺发布日期。

## 当前阶段

| 工作 | 已能核对的实现 | 仍需核对的结果 |
| --- | --- | --- |
| 桌面智能体 | 开发版由 Pi Durable 执行，UChat 呈现任务过程 | [真实模型任务和打包验证](https://github.com/uichat-mira/mira-desktop/issues/590)、[长消息与窄屏体验](https://github.com/uichat-mira/mira-desktop/issues/652) |
| 知屿 | 集合索引、全文与向量检索、独立 MCP 服务 | [内置 MCP 接入](https://github.com/uichat-mira/mira-desktop/issues/661)、[智能体检索和原文引用](https://github.com/uichat-mira/mira-desktop/issues/662) |
| 手机附件 | Mobile 开发版区分本地、桌面和云端会话 | [远程文件能力和真机检验](https://github.com/uichat-mira/mira-mobile/issues/464) |
| 云端应用 | Mobile 开发版可单独授权烤派（Cloud Pi），界面显示「云 Pi」 | [由 Mira ID 的授权目录统一呈现应用](https://github.com/uichat-mira/mira-mobile/issues/484)仍要对照实际版本 |

烤派有独立的[部署记录](https://github.com/uichat-mira/cloud-pi/issues/137#issuecomment-7755978476)。它能运行的任务、手机能连接的桌面，以及规划中的 Oh My Mira! 要分别看待。

## 优先级

试用新版本时，建议优先确认日常依赖的三件事。

1. 原来的对话和资料能否打开，新消息能否得到所选模型的回复。
2. 授权能否限制操作范围，拒绝和撤销后是否真正生效。
3. 任务中断后能否看清已经做了什么，最终文件、网页变化或引用是否可查。

下面的场景可用来判断一次试用是否达到你的要求。

## Agent 稳定工作

让智能体在测试目录里读取两份材料，整理为一个文件。查看 UChat 里的工具活动、子任务与审批，最后打开文件核对内容。子任务返回、生成了一段文字和文件实际写好是三件不同的事。

如果遇到轮次耗尽、回复被截断或重启后无法继续，请记录最后一次成功的操作和仍缺少的产物。相关进度见[智能体执行连续性与结果交付](https://github.com/uichat-mira/mira-desktop/issues/623)。

## Tool 与 Harness 稳定工作

先用只读任务检查工具能看到哪些内容，再在测试环境验证写入和拒绝。对于触界，先选择「仅观察」，再按需切换到「操作前确认」。若网页提交后断线，先检查目标页面是否已发生变化。对 MCP 工具，还要看断开服务或撤回权限后旧调用能否被阻止。

## MicroApp 稳定工作

分别测试图像、语音等工作台。记录所选服务、任务状态和生成文件能否重新打开。如果要从外部平台调用，还需确认该版本有相应绑定。正式版的[企业微信问答](/guide/product/enterprise-integrations/)依赖原知识库，开发版已移除这条路径。

## Provider 与模型

升级前记下使用的协议、地址和模型 ID，妥善保存凭据。开发版需重新核对接入商和主模型，辅助模型另行绑定。先测试一轮文字问答，再测试自己需要的图片、工具或摘要。详见[首次配置](/guide/configuration/model-settings/)。

## 知识与评测

选一份可以公开的短文，准备一个有明确答案的问题。先检索并打开原文，修改短文后重新建立索引，检查新结果能否定位到新版本，旧引用会不会误指改过的段落。再核对智能体能否在获准范围内引用材料。旧知识库的评测分数和知屿的离线检索结果应分别保留。

## 桌面交付

升级前备份资料，按操作系统和芯片选择安装包。安装后重启应用，核对历史会话、模型回复和本地文件。常用手机接续工作时，再用原会话测试一次发送、重连和权限撤回。桌面与手机请分别记录版本和下载渠道。

## 进入 Current 的条件

[当前实现快照](/guide/status/current/)用具体提交标明开发能力、适用入口和限制。发布记录另外核对版本标签与可下载文件。涉及真机、远端服务和真实模型的结论，需要能对应到当时的设备、账号权限、运行条件和实际结果。

## 相关文档

- [智能体运行时](/api/architecture/agent/)
- [工具执行与审批](/api/architecture/harness/)
- [微应用的运行方式](/api/architecture/microapps/)
- [开发与验证](/api/engineering/development/)
