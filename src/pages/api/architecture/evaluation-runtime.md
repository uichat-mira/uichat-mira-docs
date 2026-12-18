---
title: Evaluation Runtime 与指标语义
description: Desktop v0.107.1 原知识库评测包的精确格式、运行状态、重复试验、指标公式与本地持久化边界。
group: 架构
order: 24
---

# Evaluation Runtime 与指标语义

## 文档范围

本页按 [Desktop v0.107.1 的评测代码](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/server/src/services/evaluation.service.ts)解释历史数据和正式版行为。[开发快照](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/index.ts)已移除旧评测路由。下文的接口、数据集和分数不适用于[知屿](/api/architecture/knowledge-rag#开发版知屿运行链)或 [Agent Core Benchmark](/guide/benchmark)。

## 产品入口与 Runtime

在正式版「扩展 → 连接器 → 内部 → 知识库 → 评测中心」进入「新建评测」。生成器产出 ZIP，解析器将数据集和样本写入 SQLite。运行服务调度每道题的尝试并保存结果，桌面客户端按需生成 Markdown 报告。

## HTTP 接口

下表是[正式版本地后端路由](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/server/src/routes/evaluation/index.ts)，需遵守桌面端鉴权规则。官网不提供这些 API。

| 方法和路径 | 操作 |
| --- | --- |
| `POST /evaluation/packages/generate` | 选取旧知识库片段，生成评测包 |
| `POST /evaluation/datasets/parse` | 通过 multipart 上传并解析 ZIP |
| `POST /evaluation/runs` | 用 `datasetId` 启动，可另传 `name` |
| `GET /evaluation/runs` | 查看运行列表，可按状态筛选 |
| `GET /evaluation/runs/:runId` | 读取状态、样本结果、指标和日志 |
| `DELETE /evaluation/runs/:runId` | 删除已结束的运行 |
| `POST /evaluation/runs/batch-delete` | 按 `runIds` 批量处理 |

## Evaluation Package

下面给出一条可自行制作的测试样本。先把文件 `展览须知.md` 加入正式版知识库，正文写「本展览每周一闭馆。」。确认索引就绪后，将示例中的 `knowledgeBaseId` 换成该库实际 ID。可参考同一知识库生成的评测包。

压缩包根目录的 `manifest.json` 中，**运行参数放在 `config` 下**。

```json
{
  "datasetName": "展览资料试测",
  "knowledgeBaseId": "替换为本机知识库 ID",
  "config": {
    "mode": "retrieve-generate",
    "topK": 8,
    "topN": 3,
    "repeat": 1,
    "concurrency": 1,
    "timeoutSeconds": 300
  }
}
```

同层的 `evalset.json` 可写成数组，也可写成包含 `samples` 数组的对象。

```json
[
  {
    "id": "opening-01",
    "question": "展览周几闭馆？",
    "expectedAnswer": "每周一闭馆。",
    "goldSources": ["展览须知.md"],
    "tags": ["开放时间"]
  }
]
```

### Gold Source 匹配

将返回的 `documentName` 和每个 `goldSources` 项去除首尾空白、转小写后做精确比较。片段 ID 不参与文档命中计算，同名文件也无法仅凭这项指标区分。

### Documents 条目的真实用途

还要放入 `documents/展览须知.md` 文件条目。解析器读取名称、类型和大小，实际检索仍使用本机知识库。自动生成包在这里写入同名占位文件，不包含完整语料。

## Package Generator

[正式版生成器](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/server/src/services/evaluation-package-generator.service.ts)随机抽取 `ready` 且已启用的文档与片段，规范化空白后最多取每个片段前 1,200 个 UTF-16 代码单元交给 `evaluation` 模型。`documentCount` 控制每批抽取的文档数，候选不足时可以继续抽取同库的其他资料。它要求可解析的 JSON、非空问题和非空参考答案，用实际文档名填入标准来源。题量不足时会失败。参数范围见[生成评测包](/guide/product/evaluation#3-检查参数)。

## Dataset Parser

单次上传一个 `.zip`，文件上限 100 MiB。解析器在内存中读取文件，查找 `manifest.json`、`documents/` 下的文件和以下任一题集路径。

- `evalset.json`
- `evalset/evalset.json`
- `dataset/evalset.json`

空问题被过滤。可用 `referenceAnswer` 作为 `expectedAnswer` 的备选字段。缺少清单、文档条目、有效样本或可用知识库会阻止执行。缺少参考答案或标准来源会产生警告。预览只包含前四条样本，运行使用完整样本集。

## Run 生命周期

创建时复查数据集、校验结果和知识库，保存 `queued` 记录，再通过 `queueMicrotask` 调度。进入 `running` 后，服务在同一进程内并发处理样本，每道题的重复尝试串行执行。服务更新结果、指标和最近 200 条日志，最后写入 `completed` 或 `failed`。

## 两种执行模式

### Retrieve

`config.mode = "retrieve"` 时，`ragPipeline.retrieveOnly()` 调用 [`ragGraph.retrieve()`](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/server/src/services/rag-graph.ts)。它仍执行完整图，包括生成或空召回时的答复分支。评测层只取重排或召回片段并将回答置空。应计入生成调用的耗时和费用，三个生成指标的 0 表示未评估。

### Retrieve + Generate

`config.mode = "retrieve-generate"` 保存回答和来源预览，再计算下列生成指标。其他模式值解析为 `retrieve`。来源预览保留文档名、可用的片段 ID、分数与截短文本，不包含所有节点的执行轨迹。

## 模型依赖

| 正式版角色 | 用途 |
| --- | --- |
| `evaluation` | 自动出题，生成参考答案和标签 |
| `embedding` | 查询向量化 |
| `rerank` | 有条件执行的候选重排 |
| `llm` | 生成回答，两种模式都可能调用 |

评测样本不附带历史对话。运行时没有模型裁判。

## Sample 与 Attempt

每次尝试独立保存状态和耗时。任一成功尝试命中，样本就记录命中。召回率、生成分数和延迟取成功尝试的均值。展示的回答和来源按召回率、命中、较短耗时选择一次。任一尝试失败，样本标记为失败，整次运行也标记为失败，已成功的尝试仍有记录。

## Timeout

每次尝试用 `Promise.race` 限时，超时未向底层传递取消信号。全部尝试失败时，样本耗时按配置的超时时长填入，包括提前报错的情况。

## SQLite 持久化

[`evaluation_datasets` 和 `evaluation_runs`](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/server/src/db/evaluation.db.ts)分别保存数据集、完整样本以及运行 JSON。两表没有独立的 `user_id` 列，不能据此假设多用户隔离。删除运行不会清除对应数据集。

### Backend 重启

服务启动时恢复已保存记录，不重启尚未完成的计算。处于 `queued` 或 `running` 的记录可能长期停留在原状态，同时删除接口也会拒绝操作。重试前先核对原任务状态，避免重复消耗额度。

## 指标基础

下列公式描述已产生的样本结果。命中判断使用去重后的标准文档名集合。

### Hit@K

至少命中一份标准文档的样本数除以结果数。仅判断文档名，无法单独证明命中的段落能回答问题。

### Recall@K

每次尝试以命中的不同标准文档名数除以标准文档名总数。无标准来源时记 0。先按每条样本的成功尝试平均，再对样本结果求平均。

### MRR

每条样本的贡献为 `hit ? max(recall, 1 / 3) : 0`。它没有读取首次命中的排名。即使唯一正确文档排在第三位，若没有其他标准文档，该样本仍可得 1。与标准 MRR 直接比较会失真。

### Source Hit Rate

每次尝试的 `sourceHit` 取 `hit`。因此总值与 Hit@K 相同，不能用它推算来源精确率。

## 生成启发式指标

文本归一化后转小写，按连续的英文小写字母、数字和基本汉字切出词项并去重。连续中文可能被当作一个很长的词项。这些重合分数无法识别同义、矛盾与事实真假。

### Faithfulness

分母为回答的不同词项数，分子为其中出现在来源正文中的词项数。空回答改用参考答案。若仍无词项，有来源记 1，无来源记 0。

### Answer Relevance

问题词项被回答覆盖的比例占 60%，参考答案词项被覆盖的比例占 40%。无参考词项时后一项也取问题覆盖率。回答为空、问题或回答无词项时记 0。

### Answer Completeness

参考答案词项被回答覆盖的比例。无参考词项时，非空回答记 1，空回答记 0。因此参考答案缺失会显著影响读数。

## Average Latency 与 Failed Count

样本耗时取成功尝试均值，全部失败时按超时规则处理，再对全部样本结果求平均。失败数按最终状态统计，包含只失败过一次的样本。

## Aggregate 边界

检索指标纳入全部样本结果，全部尝试失败的样本按 0 贡献。已有成功尝试的失败样本仍保留其命中和召回。生成指标只聚合最终状态为成功的样本。

## Markdown Report

[桌面客户端](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/desktop/src/features/Evaluation/exportMarkdown.ts)重新读取运行数据，按导出时的权重、归一化方式和文案生成概览与图表。加权分没有写入运行记录，需保留当时的报告才能还原读数。

## 当前偏差与影响

| 可能的误读 | 应核查的内容 |
| --- | --- |
| 同一个包就能复现结果 | 本机资料版本、分段、索引和模型是否相同 |
| 检索模式不消耗生成额度 | 核对完整 RAG 调用与费用 |
| 日志显示完成就算全通过 | 核对最终状态及失败样本 |
| 高分说明资料回答正确 | 逐条查看原文、问题、引用和答案 |

## 当前非目标

本页只解释原知识库的本机评测，无法替代人工审核、业务发布验收或跨系统的标准化基准。

## 相关文档

- [评测工作台](/guide/product/evaluation)
- [知识库与 RAG](/guide/product/knowledge)
- [Knowledge Base 与 RAG Runtime](/api/architecture/knowledge-rag)
- [模型设置](/guide/configuration/model-settings)
- [当前实现快照](/guide/status/current)
