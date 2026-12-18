---
title: Knowledge Base 与 RAG Runtime
description: 对照开发版知屿的集合索引、检索策略和版本化引用，以及正式版知识库的分段、召回、重排与回答生成。
group: 架构
order: 14
---

# Knowledge Base 与 RAG Runtime

## 文档范围

[Desktop v0.107.1](https://github.com/uichat-mira/mira-desktop/tree/v0.107.1) 的原知识库会将检索结果送入回答生成流程。[2026 年 12 月 17 日开发快照](https://github.com/uichat-mira/mira-desktop/tree/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d)已改用知屿管理资料和检索来源。要实际导入文件和验证命中，请看[知识库与 RAG](/guide/product/knowledge)。

## 当前结论

| 核对项 | 正式版原知识库 | 开发版知屿 |
| --- | --- | --- |
| 资料范围 | 线程绑定一个知识库 | 查询全部可用集合或指定集合 |
| 向量模型 | 全局 `embedding` 角色 | 独立模型配置、外发授权和指纹校验 |
| 文件索引 | 本地进程内串行排队 | Pi Durable 任务，分批保存进度，按集合更新 |
| 词法召回 | 内存 Orama 中文词法索引 | SQLite FTS5，中文按相邻双字切词 |
| 结果 | 生成回答，保存实际来源 | 返回片段及引用坐标，支持按版本读取原文 |

## 开发版知屿运行链

知屿把原文、派生索引和读取接口分开。桌面端 `/atlas` 页使用本机 Fastify 管理接口，写入和检索入口校验本地登录。代码见[管理路由](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/atlas/admin-routes.ts)和[知屿核心](https://github.com/uichat-mira/mira-desktop/tree/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/packages/atlas/src)。

### 原文与模型授权

`/atlas/collections` 管理集合，`/atlas/documents` 管理资料及历史版本。导入先保存原文，再按模型配置请求索引。编辑会检查版本，停用的集合或资料立即退出消费端的读取范围，管理端仍能查看。

`/atlas/model` 独立配置 Cloudflare Workers AI 或 HTTPS OpenAI-compatible 向量服务。必须明确授权外发文本才会向模型发送请求。凭证不会随配置读取响应返回，切换供应商或端点需重新提供。测试连接只验证一次合成文本的向量响应，索引是否生效请看 `/atlas/index`。

### 分批构建与发布

1. 宿主将业务请求和尝试次数关联到 Pi Durable 原生索引任务。索引工作线程拿到模型描述和指纹，通过宿主请求向量。
2. 普通更新按文档 ID、集合与内容版本找出变动的集合。首次、显式重建、模型指纹或分片策略改变时全量构建。分片策略 `sentence-window-v1` 的参数为最长 240、重叠 48 个字符。
3. 构建每页读取最多 16 篇原文，每批最多 64 段，供应商还可拆分请求。以指纹与文本哈希复用向量。保存暂存片段、游标和用量回执后，任务中断可以从已提交的批次继续，尚未提交的请求可能再次计费。
4. 发布时复核请求、尝试、任务、目标配置、语料版本与暂存结果。在事务内更新相关集合的索引、活动版本映射和回执。并发修改原文会使旧构建失效。查询仍需逐条排除失效版本。

查看 `/atlas/index/jobs` 时要区分已排队、已派发、原生任务完成与业务索引发布。恢复等待任务、重试失败任务和请求重建各有独立接口。已取消或失败的任务需按状态处理。实现见[构建与进度保存](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/packages/atlas/src/index-build.ts)及[发布事务](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/packages/atlas/src/index-publish.ts)。

### 检索策略

`POST /atlas/search` 使用同一数据库中 `meta.retrieval_policy` 保存的全局策略。管理端和独立 MCP 共用这份配置。修改 `/atlas/retrieval` 后下次查询生效，无需重建。指定集合无效时请求失败，避免扩大检索范围。

| 模式 | 实际路径 |
| --- | --- |
| `lexical` | 在已发布索引上执行 FTS5 全文查询，跳过查询向量。已有索引时无需模型。中文单字查找可能弱于连续词语 |
| `vector` | 按兼容的已授权模型计算查询向量，用 sqlite-vec 查找近邻，跳过全文 |
| `hybrid` | 默认模式，合并两路排名。若向量模型缺失或指纹不符会报错，不会自动切到纯全文 |

按片段 ID 合并候选。每路贡献为该路权重除以 `K + 排名`，排名从 1 开始，未命中贡献为 0。默认全文、向量权重各 50%，`K = 60`，每路候选数默认 40、上限 200，默认返回 8 条、最多 20 条。调用方显式 `limit` 优先，实际候选窗口还会按返回数调整。纯模式只使用对应一路的排名。

检索详情可核对生效模式、范围、实际返回数上限、两路排名、向量请求、缓存命中和分段耗时。知屿检索的生成调用数为 0，未接入二次重排。实现见[检索策略](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/packages/atlas/src/retrieval-policy.ts)与[读取器](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/packages/atlas/src/reader.ts)。

### 引用与继续阅读

`POST /atlas/read` 可用命中结果的 `documentId`、`chunkId` 和 `documentVersion` 核对片段。原文偏移按 UTF-16 代码单元从零计数，包含 `startOffset`，不含 `endOffset`。若返回 `nextOffset`，继续读取时传入文档 ID、相同版本及新的 `startOffset`，去掉 `chunkId`。非零偏移必须指定版本。遇到 `SOURCE_CHANGED` 要重新查询，避免拼接不同版本。失效的片段会返回 `NOT_FOUND`。

[独立 stdio MCP](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/packages/atlas/src/mcp.ts)提供 `atlas_list`、`atlas_search`、`atlas_read` 三个只读工具，需显式指定本地数据库。向量调用要单独配置模型与外发授权。MCP 工具参数使用 `document_id`、`chunk_id` 等写法。结果截短时按 `continuation.arguments` 继续，片段回读会增大 `max_chars` 重读同一片段，全文续读会推进 `start_offset`。连接前确认可以让客户端读取全部启用资料，当前没有多用户逐项授权。要在桌面智能体对话中自动调用并附上引用，仍需独立验证。

桌面端在[同一资料目录持久化模型配置](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/atlas/model-config.ts#L171-L196)，[独立 MCP 进程](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/packages/atlas/src/mcp-main.ts#L48-L79)从进程环境读取向量模型与外发授权。撤销桌面设置里的授权后，还要单独核查 MCP 的环境配置。共享同一个库时，切换桌面账号无法替代[数据库访问控制](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/packages/atlas/README.md#L307-L308)。

### 旧线程边界

开发快照拒绝为线程新设旧的 `knowledgeBaseId`，保留旧绑定的会话在桌面界面只读。知屿提供检索和回读接口，旧 Chat、评测和企业微信问答的接入方式不能直接套用。**下文仅说明 v0.107.1 的原知识库实现**，用于排查正式版和理解历史记录。

## 核心对象

### Knowledge Base

知识库保存名称、状态、描述、人格、场景、标签与分段配置，关联文档和向量索引。可创建多个库，默认库受保护。

### Document

文档保存文本和索引状态。上传后经历 `processing`，最终写入 `ready` 或 `failed`。检索只返回 `ready` 且已启用的文档片段。

### Chunk

片段记录文档、顺序、文本、字符数与规范化文本中的位置。清理空白或去除链接会改变坐标，无法据此推导原始二进制文件的页码。

### Vector Index

`knowledge_base_vector_indexes` 登记所属库、向量表、模型配置、维度、距离度量及启用状态。动态表名由知识库、模型、配置和维度派生。

## 导入与索引

### 文本输入

文件上传路由每次处理一个不超过 100 MiB 的 Markdown 或 TXT。没有指定编码时先严格解码 UTF-8，TXT 失败时回退到 GB18030。

### Chunk Preview

预览与正式切分复用分段逻辑，返回有效配置、分段总数、长度统计与默认最多 10 个抽样片段，不写入正式文档或向量表。

### 索引队列

[文件上传服务](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/server/src/services/knowledge-base.service.ts)创建文档后，把任务放入本地进程的串行队列。服务切分并替换片段，分批生成向量，写表成功后更新状态。与上传不同，直接创建文档的接口会等待向量化。

### Embedding Batch

按每批最多 32 个输入、约 60,000 字符分批，跨过阈值时开始新批次。向量模型从全局 `embedding` 角色解析。第一批返回的模型、配置与实际维度决定目标向量表。

## 持久化结构

`knowledge_bases` 下有 `documents` 和向量索引登记表。每个文档关联 `document_chunks`，片段 ID 关联 sqlite-vec 表中的向量。线程的知识库外键使用级联删除，删除整个库前应先保存关联会话。

### FTS5 边界

正式版数据库维护 `document_chunks_fts` 和触发器，实际 RAG 词法召回由 Orama 处理。开发版知屿的 FTS5 使用独立数据结构。

## 查询图

[正式版 RAG 图](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/server/src/services/rag-graph.ts)先改写问题、生成查询向量并召回候选。有候选时尝试重排，再将入选片段送入生成节点。初次召回为空或重排后为空时进入 `fallbackAnswer`。

## Query Rewrite

已有对话历史时，问题不超过 14 个字符或包含指代表达就会尝试改写，最多参考最近 6 条消息。正式版改写经 `streamTaskChatText` 优先调用编排模型，未绑定时才选小任务模型。调用失败或输出不合格时保留原问题。

## Query Embedding

使用全局向量模型，记录模型、配置、实际维度和耗时。查询优先选择对应表名的索引，必要时重新激活。若无精确匹配，[正式版解析逻辑](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/server/src/services/rag-nodes/retrieve.service.ts)允许沿用维度相同的活动索引。不同模型即使维度一致也可能产生不可比较的向量。维度不符会报错，需切回原模型或用新模型重新导入资料。

## Hybrid Retrieval

### Vector Retrieval

RAG 图默认传入 `topK = 10`。向量表使用 sqlite-vec，默认余弦距离。按距离截取候选后回查片段所属库与文档状态，因此可用结果数可能小于请求值。

### Lexical Retrieval

Orama 以中文分词器索引已启用且就绪的片段，文档名权重高于正文。索引按库在进程内缓存，文档变更时失效。

### RRF Fusion

采用倒数排名融合（RRF），常数为 60，按片段合并并截取前 `topK` 条。两路均命中时记录 `hybrid` 和两种 `hitModes`。向量查找正常完成却没有候选时，仍可使用词法结果。向量计算或索引校验失败时不能依赖这一分支。

## Rerank

正式版节点要求启用的 `rerank` 配置含 `providerCode` 和 `remoteModelId`，再解析接入商并发送重排请求。成功时应用 `scoreThreshold` 和 `topN`。缺少配置、禁用、缺接入商或模型、上游请求失败，分别记录 `fallback-no-config`、`fallback-disabled`、`fallback-missing-provider-or-model`、`fallback-provider-call-failed`，保留候选顺序。

## Generate 与无来源路径

有来源时，主模型读取入选的片段生成回答。图中的 `fallbackAnswer` 仍会调用生成模型，来源为空。另有一条更早的分支，当线程关联库的已启用文档数为零时，Chat 直接返回固定提示，跳过整个图。

## Sources 与 Observation

节点记录可用于核对问题改写、向量信息、候选排名、重排是否降级和生成结果。普通对话把文档名、文档及片段 ID、分数、片段内容和可用的命中类型等保存到助手消息的 `metadata.rag.sources`。历史回复可能包含引用原文，分享诊断记录前请脱敏。

## 三种接入路径

### Chat

已登录用户在关闭 Agent 的普通对话中，线程有知识库绑定、请求中可提取用户问题时，路由才会进入线程 RAG。绑定指向的知识库不存在会报错。[线程分支源码](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/server/src/routes/proxy-provider/rag-thread.ts)包含空库处理和引用保存。

### Main Agent

正式版旧规划器选择 `retrieve` 时，节点使用线程知识库并把来源作为检索证据。未绑定时写入 `partial` 观察记录并跳过。此流程限旧版智能体。

### 企业集成

`wecom.smart_robot` 的 `knowledge_query` 微应用调用非流式问答，向渠道返回文本。绑定值为空或查不到指定库时，[第三方适配器](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/server/src/services/third-party-rag-adapter.service.ts)会使用默认知识库，应先核对可向该渠道提供的资料范围。

## 已知实现偏差

### Agent retrieve 多执行 Generate

[旧检索节点](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/server/src/agent/nodes/retrieve.ts)使用 `agentRagRunnable` 执行完整图，只消费返回的来源。计时和费用可能包含生成请求。[评测的 Retrieve 模式](/api/architecture/evaluation-runtime)也需注意底层调用。

### 重建索引没有产品闭环

正式版列表的确认按钮仅显示提示，没有调用重建接口。建议保留原文件，在新库验证重新导入的结果。

### Add Wizard 过度前置

添加向导在第二步检查主模型及向量模型绑定。文件向量化本身只调用向量模型。

### 索引任务不持久

文件上传队列不跨进程恢复，异常退出后持久化的文档仍可能显示 `processing`。

### KB 级 Embedding 尚未生效

`embeddingModelConfigId` 字段可以存在，实际写入和查询仍解析全局向量模型。

### 默认知识库遗留文案

默认库描述中的「单知识库 MVP」是旧文案。正式版已经能分别创建和管理多个知识库。

## 当前非目标

正式版每个线程选择一个库，知屿可按集合范围检索。两条路径都需要使用者核对资料来源、问题与最终结论。检索分数只能说明命中关系。

## 相关文档

- [知识库与 RAG](/guide/product/knowledge)
- [模型设置](/guide/configuration/model-settings)
- [Provider 与模型运行时](/api/architecture/provider-context)
- [Agent 运行时](/api/architecture/agent)
- [证据优先原则](/guide/philosophy/evidence)
- [当前实现快照](/guide/status/current)
