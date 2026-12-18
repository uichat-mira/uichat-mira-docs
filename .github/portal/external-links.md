# WEB-005 站外链接与作者图片核验

2026-12-17 UTC 从根路径和 GitHub Pages 子路径的 `sitemap.xml` 分别遍历 159 页。两份 HTML 的站外地址、所在页面、元素和出现次数完全相同。相对 `dev` 的 `906bef23`，新增的 **182 个地址全部有可用性依据**。28 个异常或待确认项均来自旧博客，正文原始链接保留。本次未访问两个官网生产站，未登录、部署或执行授权操作。

## 覆盖与口径

每份构建包含 2,772 次外部引用，按完整地址去重为 1,204 项，去掉片段后为 1,191 项。下表分区去重，部分链接跨区出现。

| 页面位置 | 出现次数 | 唯一地址 | 已核实 |
| --- | ---: | ---: | ---: |
| 页头与页脚 | 795 | 5 | 5 |
| 首页与公共频道 | 67 | 59 | 59 |
| 指南 | 133 | 90 | 90 |
| API | 95 | 83 | 83 |
| 博客原文 | 1,188 | 991 | 963 |
| 文末历史引用补充 | 28 | 27 | 27 |
| 外部头像 | 307 | 2 | 2 |
| `rel="me"` | 159 | 1 | 1 |

共 1,176 个地址通过相应检查。412 项通过匿名 GET 或 HEAD 核对落点，含 41 项跳转。120 项读取公开 GitHub 原始文件，144 项核对本机 Git 对象的版本、路径和文件类型。499 条旧 Issue 或 PR 链接按仓库核对公开列表中完全相同的 `html_url`，另有 1 项比对公开提交和文件变更记录。列表匹配和 Git 对象核对不代表逐页 HTTP 200。16 处 GitHub 行号范围均未越界。6 个工程评论锚点均在页面中找到，且公开评论接口给出的地址一致。

结构化数据单独检查。组织 `sameAs` 与创始人博客 `url` 均为 HTTP 200。没有外部 CSS `url()` 资源。

## 入口与媒体

- 穿云、Folio、狐邮、观澜、Mira ID、烤派、拾言仓库、中央厂务室及关注页均返回 200，核对了页面标题。单页应用返回 HTML 仅证明入口可打开。
- Mira 头像引用 175 次，WebP 1254 × 1254，123,786 字节。Tomz Dang 头像引用 132 次，PNG 420 × 420，3,305 字节。两张图均 GET 200 并通过解码。知薇使用站内图片。
- 实际调用 `src/portal/releases.ts` 的 `directLinks`，按三个渠道核对六个安装包。生成的 12 条地址与 [19:24 UTC 下载实测记录](downloads.md) 一致。逐条比对 HEAD 200、首字节 Range 206、响应总长度与 Release 文件大小。随后另做[整包摘要比对](verification/packages.csv)，门户十二条直链全部匹配发布记录。

## 旧文中的失效与待确认项

逐页比对基线，1,188 个正文外部锚点均保留原始 `href` 和次数。另有 4 处文章指向官网自身的绝对地址，源文件保留原址，两份 HTML 均落到各自部署路径下实存的页面或资源。按完整地址去重后，23 项返回 404，1 个章节锚点已移动，另有 4 项受访问条件或服务状态影响。

| 旧引用 | 观察结果与核对依据 |
| --- | --- |
| Desktop 和 MCP Skills 的 18 个源码路径 | 10 篇文章的 26 个锚点，原地址 404。文末附 20 个唯一的固定提交快照，逐一 GET 200。按文章标注日北京时间 23:59:59 截止，从对应分支可追溯记录选取最近提交，不能确认作者当时实际使用的修订。详见 [路径、行数与 SHA-256](historical-code-links.json)。 |
| WebMCP 和 OpenShell | `#security-and-privacy-considerations` 原锚点已移，原文所在页返回 200，文末指向 §6 和 §6.3.2。OpenShell 旧仓 Issue 4411 返回 404，仓库与 PR 4565 均 301 到新仓，已核对 [新地址](https://github.com/ai-openshell/openshell/issues/4411) 标题与内容主题。 |
| OpenHands GitHub Action | 原地址 404。官方于 2026-08-03 [移除该页](https://github.com/OpenHands/docs/commit/f25c869266bcaac9a09eb140e03f576590f635a5)。文末另附[旧文档](https://github.com/OpenHands/docs/blob/eed6e7b1236a8ce17238137808d1577aa7f8e78f/openhands/usage/run-openhands/github-action.mdx)，不据此判断当前功能。 |
| 9 月 11 日和 18 日周报 | `mira-mobile` Issue 34、95 和 `dangjingtao/mira-shiyan-cloud` PR 8 的网页和接口均返回 404。现仓同编号 PR 在 9 月 10 日已合并，与周报记载不符，未推断为迁移目标。 |
| 学术资料与外部博客 | 两篇 Springer 论文 303 到身份服务后停止。Microsoft 的 Magentic-One PDF 初次超时，复核为 403 后停止。goose 的 ACP 文章两次 503。四个原址仍属待确认项，补充证据见下。 |

## 受限引用的后续核对

- 两个 DOI 在 Crossref 登记的题名分别是 [Are LLMs reliable code reviewers?](https://api.crossref.org/works/10.1007/s10515-026-00638-5) 和 [Echoes of AI](https://api.crossref.org/works/10.1007/s10664-026-10889-1)，均与原文相符。仅核对书目信息。
- [Magentic-One 预印本](https://arxiv.org/pdf/2411.04468#page=14) 实际返回第一版，2024-11-07。核对了第 5.3 节、正文第 13 页的 31% 与第 14 页的图 3。goose 的[项目仓库原稿](https://github.com/aaif-goose/goose/blob/2ed11161f96c82377ace80a646222e2fbb6beb69/documentation/blog/2026-04-08-goose-acp-and-new-tui/index.md)包含 ACP、Tauri 与新客户端的发布说明。两个补充入口均在相应文章的「历史引用补充」中，原文保留。
- [28 项例外及其文章位置](verification/legacy-external.csv)与[完整地址、来源及响应记录](verification/external-links.json.gz)。压缩文件按原始请求记录区分无需登录的 HTTP、Git、GitHub 文件和索引核实。通用检查不核验 PDF 页码，上面列出的预印本单独核对过。

站外内容与分支会继续变化。发布获批后，需在两站复查实际导航、下载及订阅，并将失效来源与编辑补注分开复核。
