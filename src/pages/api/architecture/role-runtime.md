---
title: Role Runtime 与请求上下文
description: 对照正式版与开发版，追踪角色提示词、模型参数、绑定状态和媒体开关如何进入一次真实请求。
group: 架构与运行时
order: 11
---

# Role Runtime 与请求上下文

## 文档范围

排查「角色已经保存，为何回复没变化」时，先确认当前对话绑定了哪个角色，再分别检查提示词与模型参数。Desktop 正式版 v0.107.1 与开发版 4c54b55 共用这套角色保存和解析逻辑，接收参数的模型路径有所不同。

## 状态所有权

| 信息 | 持有方 |
| --- | --- |
| 角色字段与生成参数 | `roles` 表中的角色记录 |
| 新对话的临时选择 | 桌面端草稿 `draftRoleId` |
| 已创建对话的选择 | `threads.role_id` |
| 可见历史 | `messages` |
| 本轮角色指令 | 请求上下文解析器，按需生成 |

## Role 数据

角色记录归用户所有。`prompt` 包含描述、世界观、人格核心、适用场景、示例对话、表达风格和约束规则。名称参与有内容的提示词。简介、标签、头像和状态用于展示或筛选。数值参数单独存储在 `llm_profile_json`。

## Thread 绑定

### Welcome 状态

在欢迎页选择角色时，桌面端先保留草稿选择。创建 Thread 时写入角色编号。

### 已有 Thread

在[对话工作区](/guide/product/workspace)选择角色会更新 `roleId`，移除时写入 `null`，之后刷新当前对话。对话仅引用角色编号，因此同一角色更新后，所有仍绑定它的对话都会在下一次请求读取新内容。已有回答保持原样。

## Request Context 编译

[角色解析器](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/services/shared-nodes/thread-request-context-role.resolver.ts)按当前用户和角色编号查找记录，去除七项提示词中的首尾空白，跳过空项。

- 未绑定、查不到角色或七项均为空时，不生成角色系统消息。只填名称和简介不会触发角色提示词。
- 有内容时，将角色说明、角色名与非空字段合并成一条系统消息。`{{user}}` 和 `{{char}}` 按普通文本处理。

该消息只随本轮请求传递。数值参数通过另一处查询解析，因此提示词为空也不能说明生成参数为空。

## 上下文顺序

请求装配顺序是角色、对话摘要、用户记忆、Agent 执行环境。可用的用户记忆来自记忆服务，缺失时可跳过。正式版非 Agent 原知识库对话跳过默认用户记忆，答案生成时另加检索材料。

## Normal Chat

普通持久化请求同时传递角色上下文与数值参数。正式版从 `llm` 解析语言模型，开发版从当前用户的 `main` 绑定解析。角色数据不会指定接入商或远端模型。

## RAG Chat

正式版[原知识库问答](/api/architecture/knowledge-rag)仅在答案生成环节接收角色上下文。查询改写、向量化、召回和重排不依赖这个角色。此分流没有接收角色的数值参数。开发版已移除原分流，仍绑定旧知识库的对话只读。

## Agent Chat

正式版默认交给 Pi Loop，开发版交给 Pi Durable。角色设定进入请求上下文，开发版的主模型预检会接收角色数值参数。角色约束只提供文本指导，工具暴露、工作目录和审批仍由[执行控制层](/api/architecture/harness)判断。

## LLM Profile

角色接口接受 `temperature`、`topP`、`topK`、`maxTokens`、`frequencyPenalty` 和 `presencePenalty`。排查时要区分「接口已保存」「模型绑定已转换」和「接入商已执行」三件事。

### 参数范围

角色接口声明数值类型，未统一限定各模型的取值范围。开发版[主模型解析器](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/language-models/main-model.ts)只映射有限的 Temperature、Top P 和两项 Penalty 数值。`maxTokens` 需为正的安全整数，并受模型输出上限约束。`topK` 未在这里映射。具体协议和模型仍可能忽略或拒绝个别参数。

### 参数清除缺陷

桌面端会省略清空的键，服务端将更新项合并到已有参数。若先保存 `temperature`，再把该输入清空并保存，读取角色时仍可能得到原值。模型参数抽屉单独保存，提示词字段抽屉只改工作台草稿。排查时重新读取已存记录。

## `active / draft` 状态漂移

聊天选择器请求 `status=active`。服务端按角色编号和用户查找时未额外筛选状态。通过接口把已绑定的角色改成草稿后，即使头像或标签消失，提示词和参数仍可能进入请求。要明确停用，应解除 Thread 绑定。

## Preview 边界

提示词预览根据表单编排文字，可能展示简介。对话预览由本地模板生成，两者都未调用服务端角色解析器和模型。验证需在相同模型、不同新对话中，对照有角色与无角色时的回复。

## 删除行为

`threads.role_id` 的外键使用 `ON DELETE SET NULL`。删除角色解除绑定，保留原对话与消息。摘要和既有历史中可能仍含旧角色语境。

## 媒体联动

### TTS

语音合成在回答成功后独立执行，角色会影响被朗读的文字，音色和服务由语音配置决定。

### Image

开发版选中角色会写入 `imageEnabled = true`。正式版未绑定原知识库时也会这样做。自动生成要求图片开关开启、角色已绑定、原知识库未绑定。生成请求使用回答正文，解除角色绑定没有同时清空图片开关。

## Starter Role 初始化

服务端初始化时先统计整张 `roles` 表。只有表为空时，才为当时的活跃用户插入三个英文示例，其中包括草稿。不能据此保证每个后来创建的账号都有三个可选角色。

## 当前问题矩阵

| 现象 | 推荐检查项 |
| --- | --- |
| 只有头像变化 | 是否保存了至少一项非空提示词，目标对话是否绑定正确编号 |
| 切回草稿仍有原风格 | 对话绑定、摘要与已有消息 |
| 参数清空后又出现 | 请求是否省略该键，重新读取角色的结果 |
| 选角色后出现额外请求 | 图片开关与媒体服务配置 |

## 当前没有的能力

对话没有角色版本快照，角色也不持有独立的工具权限或专属记忆。复现实验时，另行记录角色内容、实际模型、版本与会话状态。

## 验证依据

[上下文解析测试](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/services/shared-nodes/thread-request-context-role.resolver.test.ts)覆盖缺失绑定、角色不存在和合并成一条系统消息。[工作台测试](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/desktop/src/features/Settings/pages/Personas/hooks/useRoles.test.tsx)覆盖参数抽屉单独保存。这些测试无法判断某个远端模型会怎样采样。

## 相关文档

- [角色工作台](/guide/product/roles-microapps)
- [Chat 与 UChat Runtime](/api/architecture/chat-runtime)
- [Provider 与模型运行时](/api/architecture/provider-context)
- [Agent 运行机制](/api/architecture/agent)
