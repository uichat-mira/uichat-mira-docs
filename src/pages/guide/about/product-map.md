---
title: 产品地图
description: 从对话、资料检索到跨设备工作，按正式版和开发版找到正确的 Mira 入口。
group: 认识 Mira
order: 3
---

# 产品地图

## 文档范围

UIChat Mira 是一个开放的技术创造组织。旗舰产品 [Mira](/mira/) 有多种形态，一条对话由哪台设备保存、模型请求发往哪里、工具在哪执行，取决于你选的入口。

这里的「正式版」指 [Desktop v0.107.1](/guide/status/changelog/) 与 [Mobile v0.5.2](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.2)。开发版对照见[当前实现快照](/guide/status/current/)。

## 产品域

| 你想做什么 | 从哪里开始 | 工作在哪里发生 |
| --- | --- | --- |
| 在电脑上配置模型、讨论、整理文件 | [Mira Desktop](/mira/#desktop) | 桌面保存会话，按设置调用模型和工具 |
| 不开电脑，在手机上提问 | [Mira Mobile](/guide/about/mobile/) 的「模型直连」 | 手机管理会话与凭据，直接请求所选服务 |
| 出门后接着改电脑上的草稿 | [连接桌面](/guide/configuration/mobile-remote-access/)后打开原会话 | 同一台在线的 Desktop Host 保留上下文并执行任务 |
| 让个人智能体常驻云端，跨渠道工作并嵌入其他应用 | [Oh My Mira!](/mira/#oh-my-mira) | 未来规划，尚无正式版安装入口 |

[开放生态](/ecosystem/)中的穿云、Folio、狐邮、观澜、拾言与 Mira ID 由 UIChat Mira 开发，各有自己的入口和发布节奏。烤派（Cloud Pi）是一项可单独核查的[工程实践](/engineering/)，Mobile 开发版可从「云 Pi」单独接入。

## 共享基础设施

- **模型请求**使用所选接入商的地址和凭据。「本地连接」也可能把消息传给外部模型服务。
- **工作空间**限定任务从哪里开始读写。访问文件、浏览器或终端还要经过各自的权限检查。
- **云端身份**由 Mira ID 管理。登录、授权一台手机连接桌面、授权某项应用服务是不同操作。例如，用狐邮处理邮件还要在狐邮内连接邮箱。

## 首次可用路径

1. 准备一个能使用的模型服务、模型 ID 和所需凭据。
2. 桌面正式版在「设置 → 模型设置」的「主模型」选择服务商与模型。桌面开发版在「设置 → 语言模型」添加接入商和模型，再到「设置 → 智能体」选择主模型。两种设置详见[模型设置](/guide/configuration/model-settings/)。
3. 新建对话，点击输入区的「Agent」切到「兼容 Chat」，先试普通对话。发一句具体请求，例如「给这段文字拟一个标题：今晚我们整理了第一版手册」。看到与内容相符的回复后，再添加资料或开启工具。仅保存配置或拉到模型列表，还未验证对话调用。

## 主要调用路径

### 普通对话

用户发送一条消息，Mira 读取会话上下文，用配置的模型生成回答，再把消息写回会话。普通直答和需要执行工具的智能体任务走不同路径。详见[对话工作区](/guide/product/workspace/)。

### 知识入库

正式版在原知识库添加 Markdown 或 TXT，等待文档索引就绪。开发版使用「知屿」组织集合与资料，单独配置嵌入模型和数据外发授权，再检查索引状态。原知识库的资料不会自动出现在知屿。

### 知识问答

正式版从会话绑定的知识库召回片段，生成回答并给出来源。开发版知屿提供全文、向量和混合检索。可从结果返回原文核查，检索本身不生成回答。详见[知识与引用](/guide/product/knowledge/)。

### Evaluation

正式版的[评测工作台](/guide/product/evaluation/)用问题集对当前知识库做对照测试。开发版已移除旧评测入口。知屿的离线检索基准和[历史 Agent Benchmark](/guide/benchmark/)各自衡量不同任务。

### Agent 任务

正式版默认由 Pi Loop 运行，除主模型外，还要检查「编排模型」或回退使用的「小任务模型」。开发版中，Pi Durable 持有执行记录，主任务可以分派一层子任务，工具调用要依据权限和审批结果执行。查看[智能体运行时](/api/architecture/agent/)。

### MicroApp Studio

图像生成、语音合成等工作台各自管理配置和任务。先确认对应服务能返回结果，再检查产物能否打开。参见[微应用中心](/guide/product/microapps/)。

### 企业集成

企业微信 Webhook 用于主动向群里发送通知。正式版的智能机器人可绑定原知识库做问答，开发版已移除这项问答绑定。详见[企业集成](/guide/product/enterprise-integrations/)。

## Provider 与模型关系

正式版通过服务商连接与模型角色选择具体模型。开发版保存接入商的地址、协议、密钥和模型目录，分别绑定主模型与辅助模型。能否使用图片、工具或特定推理档位，还要看协议和模型本身。见[模型调用方式](/api/architecture/provider-context/)。

## Knowledge Base、RAG 与 Evaluation

原知识库存放文档和索引，RAG 从中检索并生成，评测用固定问题观察结果。评测包不会冻结整座知识库。知屿使用独立的集合、文档版本和索引，旧版的评分和重建方法不能直接套用。详见[检索实现](/api/architecture/knowledge-rag/)与[评测指标](/api/architecture/evaluation-runtime/)。

## Agent 与工具关系

智能体提出要做的动作，[工具](/guide/configuration/tools/)在[授权与审批](/api/architecture/harness/)范围内执行。接入 [MCP](/guide/configuration/mcp/) 服务、发现工具、允许智能体使用、批准本次调用，是四个可以分别失败的步骤。

## MicroApps Hub 关系

微应用界面、外部平台绑定和智能体调用是不同入口。某个工作台能独立运行，还要有匹配的接入方式和权限才能从外部触发。见[微应用运行方式](/api/architecture/microapps/)。

## 当前边界

桌面开发版已移除旧工作台、桌面观澜、邮件中心和托管 CodeGraph。独立的观澜、狐邮服务仍按各自的账号及授权规则运作。开发版里的界面变化不改变已经发布的安装包。

## 相关文档

- [认识 UIChat Mira](/guide/about/origin/)
- [版本与下载](/guide/status/changelog/)
- [下一段路](/guide/status/roadmap/)
