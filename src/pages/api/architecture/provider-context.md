---
title: Provider 与模型运行时
description: 从接入商地址、目录和角色绑定追踪实际模型调用，对照正式版 Provider Proxy 与开发版 Pi 模型协议、凭据和上下文约束。
group: 架构
order: 13
---

# Provider 与模型运行时

## 文档范围

首次配置请按[模型设置](/guide/configuration/model-settings)操作。排查一次请求发给了谁、绑定从哪里读取、为什么目录成功却收不到回复时，先核对版本。

| 版本 | 聊天配置入口 | 处理请求的代码 |
| --- | --- | --- |
| [Desktop v0.107.1 正式版](https://github.com/uichat-mira/mira-desktop/tree/v0.107.1) | 模型设置 | [Provider Proxy](https://github.com/uichat-mira/mira-desktop/tree/v0.107.1/server/src/services/provider-proxy.service) |
| [2026 年 12 月 17 日开发快照](https://github.com/uichat-mira/mira-desktop/tree/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d) | 语言模型、智能体 | [按本地账户绑定的语言模型](https://github.com/uichat-mira/mira-desktop/tree/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/language-models)和 Pi 协议适配器 |

## 当前对象模型

两版都要区分接入商配置、可选模型、角色绑定和实际调用结果。正式版由模板声明协议与可选角色，连接保存地址、凭据和模型缓存，角色指定连接及模型 ID。开发版的聊天路径直接从当前账户的 `providerId`、`modelId` 和 `protocol` 解析 Pi 模型。旧设置接口仍存在，不能据此判断新对话会读取旧绑定。

## 开发版接入商与协议

[配置路由](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/language-models/routes.ts)要求本地登录，拒绝来自远程设备和云端远程调用方的模型设置请求。

| 界面选项 | 保存的协议 | 相对于所填地址的目录请求 | 生成请求 |
| --- | --- | --- | --- |
| OpenAI (v1) | `openai-completions` | `/models` | `/chat/completions` |
| OpenAI (Responses) | `openai-responses` | `/models` | `/responses` |
| Claude | `anthropic-messages` | `/v1/models` | `/v1/messages` |

前两种填写完整 API 根地址，如 `https://api.openai.com/v1`。Claude 填服务根地址，如 `https://api.anthropic.com`。可以保留网关路径前缀。HTTP 或 HTTPS 地址不能携带用户信息、查询参数或片段。连接外部服务时应使用 HTTPS。

### 保存、发现和测试

- `GET /language-models/providers` 读取当前账户的接入商。创建使用同路径的 `POST`，更新或删除用带 `/:id` 的 `PUT` 或 `DELETE`。配置中的 `models` 可为空，最多 1000 项，每项含唯一的 `id` 和显示用的 `name`。
- `POST /language-models/providers/:id/discover` 使用已保存地址读取目录。Claude 按 `after_id` 翻页。响应只提供候选，桌面端保留手工条目和原名称，用户保存后才更新目录。服务不提供目录时可直接添加模型 ID。
- `POST /language-models/providers/:id/test` 需要已保存的 `modelId` 和非空密钥。发送 `Reply with OK.`，输出上限 2048 tokens，超时 30 秒，不自动重试。拒绝错误、中止或没有文字的结果，成功时返回前 500 个字符、停止原因和用量。它不校验必须逐字回复 OK，也不会改变角色绑定。

具体连接行为见[接入商操作](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/language-models/provider-operations.ts)和[三种协议的本地测试](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/language-models/pi-runtime.test.ts)。目录、测试和实际调用都会读取模型网络配置，代理错误也可能影响本地模型。

### 绑定与实际调用

`GET /language-models/bindings` 返回 `main` 和 `utility`。用 `PUT /language-models/bindings/:role` 写入嵌套的 `binding`，其中 `providerId` 为本账户接入商的 UUID，`modelId` 必须在已保存的模型列表中。写入 `{"binding":null}` 解除绑定。删除在用的接入商或模型之前，先换绑或解除绑定。

| 入口 | 运行时解析 |
| --- | --- |
| 普通对话 | `POST /proxy/chat/default` 在关闭 Agent 时由 `mainChat` 调用主模型。显式指定旧聊天接入商会被拒绝 |
| Pi Durable | 新任务的主任务与子任务共享 `main` 绑定。桌面智能体发送依赖已登录的线程和稳定的 `clientRequestId` |
| 标题、手动摘要等 | `utility` 只处理文本，缺失时不会改用主模型或旧角色 |

[主模型解析](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/language-models/main-model.ts)优先使用 Pi 内置目录中 ID、协议和端点均匹配的条目。缺少精确匹配时，只采纳相应候选一致的元数据。未知模型保守地按文本输入、未知上下文窗口处理，默认输出上限 8192 tokens。推理强度选项还取决于协议和模型声明。

普通对话先裁剪历史附件，解析可处理的文件，再准备图片和对话上下文。流式输出的文字来自 `text_delta`，结束时要求 `stop` 和非空文字。智能体的[上下文预检](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/agent/durable-runtime/configured-context.ts)拒绝文档 `file` 部件。图片需主模型声明视觉输入，支持上传附件或合规的内联图片，预检不会代为抓取远程图片 URL。

**下文以正式版 v0.107.1 的 Provider Proxy 为主。** 开发版[知屿的向量模型](/api/architecture/knowledge-rag#开发版知屿运行链)另行配置，与上述两个语言模型角色分开。

## Provider Template 与 Connection

### Template

正式版[接入商目录](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/server/src/providers/catalog.ts)定义默认地址、目录同步、聊天、向量、重排、生图适配器和角色范围。需先有适配器，再验证所选模型及服务是否提供对应能力。

### Connection

每条连接保存独立的 ID、模板、名称、地址、凭据、启用状态和最近同步结果。同一自定义模板可建多条连接。内置连接不能删除，删除自定义连接会清理引用它的默认角色绑定。

## 当前 Provider Template

下表列出正式版模板声明的接口。「兼容」指使用相应的 OpenAI 兼容适配器。

| 模板 | 聊天 | 向量 | 重排 | 生图 |
| --- | --- | --- | --- | --- |
| Ollama | 原生 | 原生 | 无 | 无 |
| LM Studio | 兼容 | 兼容 | 无 | 无 |
| OpenAI | 兼容 | 兼容 | 无 | OpenAI Images |
| Google Gemini | 兼容 | 兼容 | 无 | 无 |
| Cloudflare | 兼容 | Cloudflare | 无 | 无 |
| 火山引擎 | 兼容 | 兼容 | 兼容 | OpenAI Images |
| 火山 Code Plan | 兼容 | 无 | 无 | 无 |
| 火山 Agent Plan | 兼容 | 无 | 无 | 无 |
| 自定义 OpenAI-compatible | 兼容 | 兼容 | 兼容 | OpenAI Images |

火山引擎模板默认指向 `http://localhost:9997`，两个 Plan 分别使用专用路径，只提供文本角色。Cloudflare 要求账户地址与可调用的 `@cf/` 模型标识。

## 模型目录同步

保存连接后可请求目录。Ollama 使用 `/api/tags`，普通兼容服务使用 Models 接口。Cloudflare 与 Ark Plan 使用专门的目录逻辑。成功时用本次结果替换该连接的本地目录缓存。若服务没有目录，可手工绑定实际模型 ID。

### 状态语义

| 值 | 含义 |
| --- | --- |
| `idle` | 尚未发起同步或连接配置已改变 |
| `syncing` | 正在请求目录 |
| `connected` | 上次同步成功 |
| `error` | 上次同步失败 |

目录同步完成后，仍要用对应角色执行一次实际调用。

## 模型角色

正式版模型设置总览主要展示六个角色。请结合调用方确认哪个角色会真正发起请求。

### Text roles

- 主模型 `llm` 用于普通回答及知识库回答生成。
- 编排模型 `agentTask` 用于旧智能体规划。标题生成与检索改写调用的 `streamTaskChatText` 也优先解析它。未独立绑定时才回退到小任务模型 `task`，已绑定但调用失败不会触发换绑。
- 评测模型 `evaluation` 为[评测包](/api/architecture/evaluation-runtime)生成样本，运行时的指标由本地算法计算。

### Retrieval roles

向量模型 `embedding` 生成文档与查询向量。排序模型 `rerank` 可二次筛选、排序已有候选。两者要分别验证接口。

### Image / Voice roles

全局角色结构还包含 `imageGeneration` 与 `voice`。图像和语音微应用有独立的接入商设置，需从对应应用核对。

## Provider Resolution

[正式版解析器](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/server/src/services/provider-proxy.service/resolution.ts)读取角色配置，优先按 `providerConnectionId` 查连接，兼容按 `providerCode` 定位。检查连接已启用、地址和所需凭据有效，再解析真实模型 ID、参数和协议适配器。OpenAI 与 Cloudflare 会检查密钥。显式请求的接入商代码若与该角色的实际结果冲突，请求会失败。

## Chat Runtime

### Ollama

默认服务地址 `http://localhost:11434`，使用原生 `/api/chat`。调用前检查本地模型是否可用。带图片的消息会转换为原生图片载荷。

### OpenAI-compatible

普通兼容服务在规范化后的根地址后请求 `/chat/completions`。常规地址缺少版本路径时可补入 `/v1`。Gemini、Cloudflare 及 Ark Plan 分别处理专用地址。较早消息的非文本附件会被裁剪，最新用户消息的附件另行解析。

## Embedding Runtime

按模板选择 Ollama、Cloudflare 或兼容的向量接口。对非空输入检查返回向量数量及首条向量维度，并在需要时回写实际维度。旧索引不会因配置更新而自动转换，换模型时请查[索引兼容规则](/api/architecture/knowledge-rag#query-embedding)。

## Rerank Runtime

正式版要求接入商支持兼容重排适配器。RAG 节点还会检查配置的 `providerCode`、`remoteModelId` 与启用标记，仅有连接 ID 时可能跳过重排。请核对执行记录中的 `finishReason` 和 `rerankApplied`，详见[重排降级条件](/api/architecture/knowledge-rag#rerank)。

## 内置本地模型 Runtime

正式版源码有独立的 ONNX/WASM 本地向量与重排实现，原知识库文件导入仍检查并调用绑定的向量模型。开发快照已移除该内置运行时。用户单独运行的本地模型服务需要按该版本支持的协议配置。

## 参数与 Provider 特判

正式版会将温度、Top P、Top K、输出上限和惩罚项等参数按适配器转换。Ollama 的 `think`、火山运行时代码的 `thinking` 未设置时默认关闭，在 `task` 和 `agentTask` 上强制关闭。兼容服务拒绝请求时应核对实际发送的参数。

## Invocation 与 Observation

正式版调用描述可包含角色、接入商、协议、操作、端点、模型、参数和请求摘要。结合执行记录中的耗时和错误判断失败阶段。向外提供日志时请移除密钥、内网地址、附件路径和用户内容。

### Token 与成本

用量字段取决于上游协议和返回数据。开发版模型测试可返回输入、输出和合计用量。模型元数据中的零单价不能用来判断是否免费，实际费用以接入商账单为准。

## 凭据与备份

正式版在连接记录中加密保存密钥，但[连接详情和导出备份](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/server/src/services/provider-settings.service.ts)可能包含解密后的值。请把导出 JSON 作为敏感文件保管。

开发版[语言模型存储](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/language-models/repository.ts)使用账户与接入商 ID 作为附加认证数据，以 AES-256-GCM 加密密钥。读取返回 `hasApiKey`。保持地址和协议时，更新请求省略 `apiKey` 可以保留原密钥，传入空字符串清除。修改已存密钥的目标地址或协议时必须重新输入或明确清除。安全存储无法使用时，请检查桌面宿主的设置密钥和本机数据环境，避免直接覆盖密钥文件。

## 当前已知实现边界

### 配置状态不是运行健康

绑定与目录状态只能说明本地记录或过去的一次请求。建议按目录、短文本、真实对话、目标能力的顺序分别验证。

### Seed 绑定可能形成假就绪感

正式版初始化时可写入部分 Ollama 模型名。首次运行仍需启动本地服务并下载模型。

### 自定义 Connection 的 runtime code

正式版 `openai-compatible-custom` 在缺少供应商代码时映射为 `volcengine`，可能影响调试标签和参数特判。核查流量目的地请查看实际连接地址。

### Image / Voice 双配置源

全局角色和微应用设置分开，遇到图像或语音错误时先检查执行该任务的应用。

### Capability 不是 per-model 探测

模板能力、目录元数据和文本测试都只能证明一部分条件。请用代表实际工作的图片、工具或上下文验证具体模型。

## 当前非目标

Mira 不会根据一个可用的聊天模型自动配置所有微应用或知识索引。目录、对话、工具、检索和成本应分别留存验证依据。

## 相关文档

- [模型设置](/guide/configuration/model-settings)
- [产品地图](/guide/about/product-map)
- [当前实现快照](/guide/status/current)
- [MicroApps 与独立 Runtime](/api/architecture/microapps)
