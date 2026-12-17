---
title: UIChat Mira 是什么
description: 认识开放的技术创造组织 UIChat Mira，按使用场景选择桌面或手机上的 Mira，了解数据、模型和工具的边界。
group: 认识 Mira
order: 1
---

# UIChat Mira 是什么

> 愿技术的进步，成为人的自由。

## 一句话定义

UIChat Mira 是一个开放的技术创造组织。我们做自己的产品，也向开放生态贡献代码、工具和经验。[Mira](/mira/) 是我们的旗舰个人智能体。

## 文档范围

这份指南面向准备使用 Mira 的人。想认识[共同创作的人与 AI](/about/)、了解[工程协作](/engineering/)或找[由 UIChat Mira 开发的生态项目](/ecosystem/)，可以直接去相应频道。

## 产品定义

**从聊天出发，最终回到『接住你』。**

比如，写到一半的文章遇到了问题。你可以先在桌面发一段文字，和 Mira 讨论，再决定是否让它读项目文件。出门后，电脑保持在线，授权手机接回同一条会话，刚才的讨论和已发送的原文就都在。

一个 Mira，有多种形态。

- [Mira Desktop](/mira/#desktop) 在电脑上保存会话和工作空间。你可以接入本地或远程模型，按需授权工具。
- [Mira Mobile](/guide/about/mobile/) 可以独立连接模型服务，也可以操作已配对或获得云授权的在线桌面。
- [Oh My Mira!](/mira/#oh-my-mira) 是未来规划。我们希望个人智能体能常驻云端，跨渠道工作，也能嵌入第三方应用。当前可查到的[烤派 Cloud Pi](/engineering/#cloud-pi) 是独立的工程实验。

## 核心产品域

| 想完成的事 | 从这里开始 |
| --- | --- |
| 让模型第一次回复 | [设置模型](/guide/configuration/model-settings/)后，新建一条对话 |
| 整理手头的材料 | 在[工作区](/guide/product/workspace/)发送附件，或按版本选择[知识库或知屿](/guide/product/knowledge/) |
| 尝试不同的写作风格 | 在[角色工作台](/guide/product/roles-microapps/)保存提示词和参数 |
| 让智能体使用工具 | 先了解[文件及工具权限](/guide/configuration/tools/)，再按需连接 [MCP 服务](/guide/configuration/mcp/) |
| 单独处理图片或语音 | 为[微应用](/guide/product/microapps/)配置对应服务 |
| 用手机接着聊 | [选择手机独立模式、直连或云连接](/guide/configuration/mobile-remote-access/) |

## 运行边界

手机里的本地会话和桌面会话分开保存。连回桌面时，手机只是入口，任务仍在主机上执行。Mira ID 管理云身份、设备与服务授权。浏览这个公共网站无需登录。

## 当前原则

### 本地优先

由你决定资料放在哪台设备，什么内容可以发给模型。使用远程模型时，请先阅读[数据与网络边界](/guide/philosophy/local-first/)。

### Provider 可替换

接入商（Provider）提供访问模型的方式。更换接入商前，核对协议、模型 ID 和任务需要的能力。能生成文本的模型未必能看图或调用工具。

### 具体调用受治理

看见工具名称只说明存在入口。实际调用还取决于工作目录、权限和本次审批。先从[可控自主](/guide/philosophy/controlled-agency/)了解如何把握范围。

### Evidence 先于完成声明

要一份改好的稿子，就打开交付文件核对内容。想知道某次修改能否运行，就看实际测试结果和覆盖范围。详见[证据优先](/guide/philosophy/evidence/)。

## 当前非目标

桌面端没有为所有工具提供强隔离。不要把未核实的命令、来路不明的扩展或含有秘密的目录交给自动执行。

## 状态判断规则

先确认安装包的发布标签，再对照界面。相同版本号有时对应不同的代码。Desktop v0.107.1 正式版使用「模型设置」和原知识库，后续开发版出现「语言模型」「智能体」与「知屿」。差异见[当前实现快照](/guide/status/current/)。

## 相关文档

- [产品地图](/guide/about/product-map/)
- [桌面运行时](/api/architecture/runtime/)
- [Agent 执行与恢复](/api/architecture/agent/)
- [Harness 与工具边界](/api/architecture/harness/)
- [微应用运行方式](/api/architecture/microapps/)
