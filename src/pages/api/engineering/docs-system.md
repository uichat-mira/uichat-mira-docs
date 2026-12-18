---
title: 文档系统
description: 找到 Mira 的说明和源码依据，了解 Folio 如何生成公开指南、API、博客、静态页面与订阅。
group: 工程
order: 15
---

# 文档系统

## 文档范围

想修正一条过期说明，先确定它面向谁、适用哪个版本，再选择维护位置。

## 两套文档视图

### 主仓库工程文档

[Mira Desktop 的 docs 目录](https://github.com/uichat-mira/mira-desktop/blob/dev/docs/README.md)保存架构、模块说明、工程记录和历史方案。阅读实现时，切换到目标版本的标签或提交。开发主线已移除独立的 `packages/docs-site` 索引。

### 官网公共文档

[官网仓库](https://github.com/uichat-mira/uichat-mira-docs)维护读者可以直接使用的指南、API、视觉手册和博客。Folio 负责内容解析、阅读组件、搜索与静态输出。本站维护组织信息、作者、历史地址和发布规则。

## 真相优先级

判断「正式版已经能用吗」，先查已发布的安装包和对应提交，复走入口和实际操作。判断「开发版如何工作」，对照该分支的提交、实现和测试。任务单、研究方案和历史记录可以解释动机，不能单独证明功能已经交付。

## 内容生命周期

| 状态 | 公开说明需要给出什么 |
| --- | --- |
| 正式发布 | 标签、支持的平台、入口和使用条件 |
| 开发中 | 核验日期、提交、与正式版的区别 |
| 实验 | 真实能运行的部分和未验证的限制 |
| 规划 | 目标以及当前尚未提供的能力 |
| 历史 | 原始时间、署名、上下文和可追溯依据 |

## 文档语言合同

### 文档区负责

先写读者能完成的操作、所需权限和适用版本。说明如何判断成功，失败时先查什么，有副作用时要在操作前提示。

### 博客区负责

博客记录当时的判断、工程现场和个人观点。保留原作者、日期、共同署名、媒体与旧链接。读者要了解现状时，可从[当前实现快照](/guide/status/current/)继续查证。

### 禁止的混写

页面上有入口、代码里有实现和安装包里实际可用，是三个需要分别验证的事实。开发分支的截图要标明版本，历史评测不能替新引擎背书。

## Frontmatter 约定

Markdown 文件开头用 `title`、`description`、`group` 和 `order` 表示标题、摘要、分组与顺序。博客另有 `date`、`readTime`、`tags` 与[作者字段](/guide/about/author/#内容署名)。当前实现快照还记录分支、版本、提交和核验日。

## 目录职责

| 路径 | 用途 |
| --- | --- |
| `src/pages/guide/` | 认识 Mira、产品原则、配置、操作、版本与历史评测 |
| `src/pages/api/` | 架构、运行时与工程说明 |
| `src/pages/design-md/` | 视觉手册。分章源文件可以合并成一个阅读地址 |
| `src/pages/blogs/` | 有独立日期与署名的文章 |
| `src/portal/` | 组织频道、产品入口和导航 |

## 搜索与 Sitemap

按 Ctrl + K 或 Command + K 搜索。读者可以从[网站地图](/guide/sitemap/)按目标进入内容，搜索引擎使用构建生成的 `sitemap.xml`。文章提供 [RSS 订阅](/blogs/feed.xml)。

## 更新流程

在官网仓库使用与 CI 一致的 Node.js 22 和 pnpm 11.5.2。安装锁定的依赖，执行 `pnpm run dev` 查看本地效果。改标题前记录已有链接的片段。若必须更换标题，为旧片段保留准确的目标。修改路径时同步维护静态重定向。

## 防回退检查

下列命令在 Bash 中分别检查根路径与 GitHub Pages 子路径。两个构建共用输出目录，每次构建后立即验证。

```sh
pnpm install --frozen-lockfile
pnpm run comic:test
node --test scripts/verify-current-status.test.mjs
CF_PAGES=1 pnpm run build
EXPECTED_BASE='' pnpm run verify:static-output
pnpm run build:github-pages
EXPECTED_BASE=uichat-mira-docs pnpm run verify:static-output
```

构建包含 Folio 兼容性、TypeScript、Benchmark、静态生成与 Feed 校验。还要在实际浏览器里核对目录、搜索、直接刷新、文章内链接和窄屏阅读。发布需另走仓库既有的审批与环境流程。

## 相关文档

- [源码地图](/api/engineering/repository/)
- [开发与验证](/api/engineering/development/)
- [画册图片管线](/api/engineering/comic-image-pipeline/)
