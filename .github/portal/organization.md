# 组织、作品与独立产品核验

2026-12-17 UTC 对照 GitHub 组织清单与包含 fork 的搜索，两次查询均为 24 个公开仓库，下一页为空。核对了每个仓库的默认分支说明、代码目录、发布记录和相关运行结果，关键项目下钻至正式标签、实现或部署日志。以下八个外站分别做了匿名 GET 和 HTML 标题核对，均为 HTTP 200。另查拾言健康检查为 HTTP 200，服务名为 mira-shiyan。没有登录、权限变更、发信、写入、部署，或对本次门户做生产验收。

## 开放生态

每项都署「由 UIChat Mira 开发」。穿云、狐邮、观澜和 Mira ID 各自管理服务或授权。门户不承接账号流程。

| 名称与入口 | 面向访客的内容与状态 | 核验依据与边界 |
| --- | --- | --- |
| [穿云 · Cloudpiercer](https://cloud-piercer.tomzlab.cn/) | 在电脑上配对穿云，授权智能体通过 MCP 查文件、用终端。可自行部署。设备客户端为预发布。 | [官网](https://github.com/uichat-mira/cloudpiercer/blob/221662bdfefdd8d13e38036bd9f97b801f44449f/internal/webui/assets/public.html)、[下载清单](https://github.com/uichat-mira/cloudpiercer/blob/221662bdfefdd8d13e38036bd9f97b801f44449f/internal/webui/assets/channels.json)、[12 月 17 日部署和 HTTPS 检查](https://github.com/uichat-mira/cloudpiercer/actions/runs/50014680764)。[device-v0.1.0-rc.7](https://github.com/uichat-mira/cloudpiercer/releases/tag/device-v0.1.0-rc.7) 标为 prerelease。Classic 和 Native 包覆盖 macOS、Linux 与 Windows。终端另需授权，避免承诺任意平台可用。 |
| [Folio](https://uichat-mira.github.io/folio/) | 在 Git 里写 Markdown，交给 Folio 生成能搜索、可翻页的文档与博客。本网站也在用它。 | [0.5.0 正式发布](https://github.com/uichat-mira/folio/releases/tag/folio-v0.5.0) 与本仓冻结锁文件一致。[官方文档站部署](https://github.com/uichat-mira/folio/actions/runs/50096413144)。[可信内容合同](https://github.com/uichat-mira/folio/blob/cf0b016e4443f3938619c40bcd85297da2b98acb/docs/consumer-contract.md)。未将初始化 CLI 当作发布包。 |
| [狐邮 · Who-You](https://who-you.tomz.io/) | 连接邮箱后，授权智能体在对话中查找、阅读邮件。草稿与发送还取决于邮箱接入、工具授权和确认。 | [产品首页](https://github.com/uichat-mira/who-you/blob/d62d842c2c50e57650191f791ae7aba931b968e5/src/web/public-pages.ts)、[按权限提供工具](https://github.com/uichat-mira/who-you/blob/d62d842c2c50e57650191f791ae7aba931b968e5/src/mcp/server.ts)、[12 月 1 日生产部署](https://github.com/uichat-mira/who-you/actions/runs/46737735616)。登录 Mira ID 不等于邮箱授权。[QQ 实测](https://github.com/uichat-mira/who-you/pull/136) 证明 IMAP/SMTP 认证，不证明全服务商、全流程收发。 |
| [观澜 · Guanlan](https://guanlan.tomz.io/) | 订阅新闻源，把去重后的线索交给智能体。已采用或忽略的记录能留到下次阅读。 | [订阅界面](https://github.com/uichat-mira/cloud-mcp-guanlan/blob/ed33a9258c1134bfe7500fc588e5c9c8a96b0dfd/src/web/main.tsx)、[只读与写入授权](https://github.com/uichat-mira/cloud-mcp-guanlan/blob/ed33a9258c1134bfe7500fc588e5c9c8a96b0dfd/src/mcp/server.ts)、[采集与账本](https://github.com/uichat-mira/cloud-mcp-guanlan/pull/40)、[12 月 1 日生产部署和版本核验](https://github.com/uichat-mira/cloud-mcp-guanlan/actions/runs/46733611594)。读取不写回，需单独记录选择。不保证自定义 RSS、任意来源或固定采集间隔。 |
| [拾言 · Shiyan](https://github.com/uichat-mira/cloud-shiyan) | 在 Mira Mobile 的「插件」里录下会议或口述。配置拾言云端后，让它转写和整理，再由你核对定稿。 | [手机 v0.5.2 插件入口](https://github.com/uichat-mira/mira-mobile/blob/v0.5.2/src/screens/PluginsScreen.tsx) 与[配置](https://github.com/uichat-mira/mira-mobile/blob/v0.5.2/src/shiyan/client/runtimeConfig.ts)，[云端 API](https://github.com/uichat-mira/cloud-shiyan/blob/51cba0a64f8a1c72864a94ed2c3119754319020d/src/api/index.ts)。有[候选实机闭环](https://github.com/uichat-mira/cloud-shiyan/issues/3#issuecomment-6000921767)与[热修部署](https://github.com/uichat-mira/cloud-shiyan/issues/3#issuecomment-6001541177)。设备凭据独立，不要求连接 Desktop。不能将[账号隔离的本地测试](https://github.com/uichat-mira/cloud-shiyan/issues/43#issuecomment-6493539640)当成正式版跨端验证。健康检查不作为访客入口。 |
| [Mira ID](https://cloud-auth.tomzlab.cn/) | 管理账号和设备，决定把哪些服务授权给应用。浏览这个门户无需登录。 | [品牌](https://github.com/uichat-mira/cloud-auth/blob/d898ba4eaeb4c198712e8edc90d94341246bd92b/docs/branding/mira-id/README.md)、[账号应用](https://github.com/uichat-mira/cloud-auth/tree/d898ba4eaeb4c198712e8edc90d94341246bd92b/apps/web/src)、[授权更新](https://github.com/uichat-mira/cloud-auth/pull/250)、[12 月 15 日部署记录](https://github.com/uichat-mira/cloud-auth/actions/runs/49542586046)。不替代本地模型密钥、Host 配对或第三方邮箱同意。 |

## 匿名外链抽查

| URL | HTTP | 页面标题或返回值 |
| --- | --- | --- |
| https://cloud-piercer.tomzlab.cn/ | 200 | 穿云 · 穿云 |
| https://uichat-mira.github.io/folio/ | 200 | Folio · 内容与门户发布引擎 |
| https://who-you.tomz.io/ | 200 | 狐邮 · Who-You |
| https://guanlan.tomz.io/ | 200 | 观澜 Guanlan |
| https://cloud-auth.tomzlab.cn/ | 200 | Mira ID · Mira 账号 |
| https://6260381.xyz/ | 200 | 摸鱼划水记录 |
| https://tomzlab.cn/ | 200 | 党靖涛的记事本 |
| https://control.mira.tomz.io/ | 200 | Mira Control Room |
| https://shiyan-api.tomz.io/health | 200 | JSON，ok=true、service=mira-shiyan |

## 关于与创造

- **人类维护者 Tomz Dang** 发起 UIChat Mira，负责产品方向和跨产品协调。可读本人署名的[八月开发检讨](../../src/pages/blogs/dev-log/august-development-retrospective.md)，以及与 Mira 合作的[Mira Engineering Control Plane](../../src/pages/blogs/engineering/mira-engineering-control-plane.md)。
- **人类维护者 tzt2026** 参与 Mobile 功能、工程维护和发布，例如[本地会话图片留存](https://github.com/uichat-mira/mira-mobile/pull/474)与[开发渠道版本推进](https://github.com/uichat-mira/mira-mobile/pull/475)。另有 [Windows 本机 MCP 实验](https://github.com/uichat-mira/mira-mcp/commit/76b7fe745af11f7939d0c7f8a64817bdeb7aa5d4)。维护者名单以[在站记录](../../src/pages/guide/about/author.md)为准。
- **Mira** 是 AI 协作者和写作者。参与资料检索、实现、测试、审查与工程写作，署名[牛马死亡调查](../../src/pages/blogs/engineering/github-worker-death-autopsy.md)。[十月开发回顾](../../src/pages/blogs/dev-log/mira-october-development-retrospective.md)保留 Mira、Tomz 的联名顺序，Mira 起草，Tomz 审核。
- **知薇** 是基于 OpenAI Dots 的 AI 撰稿人、《见π》责任编辑。可读[连接，而非编排](../../src/pages/blogs/product-journal/connection-not-orchestration.md)。原站见 `src/content/authors.ts` 和 [PR #296](https://github.com/uichat-mira/uichat-mira-docs/pull/296)。区分文章署名与代码权限，不能据账号名推断履历或负责范围。
- **公平劳动** 保留 `/about/#fair-work` 与[全文](https://github.com/uichat-mira/.github/blob/main/FAIR-WORK.md)。提出反对 996、强迫加班和拒付依法应付的加班费，保留中英结语。维护者对方向、验收、合并和发布负责。
- **实验室** 将 [Hermes 隔离实验](https://github.com/uichat-mira/mira-cloud-infra/tree/prod/labs/hermes) 与 [Hermes 飞书夜测](../../src/pages/blogs/engineering/hermes-feishu-agent-night-test.md) 放在一起。**技术原型** 有 [Mira for DeepSeek Harness](https://github.com/uichat-mira/mira-dsh-plugin) 的任务、PR、验证信息只读工具。**研究与观点** 从知薇的文章延伸到 [Mira Platform SDK 设计草案](https://github.com/uichat-mira/mira-platform-sdk)。**开放技能** 为 [Mira Editorial](https://github.com/uichat-mira/mira-editorial)，将有出处的公开资料改写为审阅稿，保留原署名和上游出处。**工程实践** 可从 [Pi 工程笔记](../../src/pages/blogs/engineering/pi-notes-04-task-ownership.md) 到 [Mira Agent Core Benchmark](../../src/pages/guide/benchmark/index.md)。
- **独立作品** [党靖涛的记事本](https://tomzlab.cn/) 收录个人文字、阅读和项目，[站点自述](https://github.com/uichat-mira/tomzlab-web/blob/prod/folio-site/content/about.md)。[摸鱼划水记录](https://6260381.xyz/) 写生活片段、日常感想与好物。既有[八月记录](../../src/pages/blogs/dev-log/august-development-retrospective.md)提到维护者 tzt 的称呼，[十一月记录](../../src/pages/blogs/dev-log/mira-november-development-retrospective.md)把个人站与其关联。依站主自述无需补写真实姓名或职业。

## 素材出处

[频道标识](../../public/images/ecosystem/)沿用上游素材。穿云主标建议至少 64 像素，小尺寸用简化版，遵循[物料说明](https://github.com/uichat-mira/cloudpiercer/blob/prod/docs/branding/cloudpiercer/README.md)。狐邮用透明图标配浅色底。移动端拾言插件直接用 Lucide 的 `Mic2`，未发现独立品牌标志。本站用 `shiyan.svg` 承载同款 Mic2 符号，文件内保留授权说明。录音本原图仅为参考，未使用。各品牌保留原归属与授权边界。

| 本地参考文件 | 上游原件 |
| --- | --- |
| `cloudpiercer.svg` | [cloudpiercer / internal/webui/assets/cloudpiercer-icon.svg](https://github.com/uichat-mira/cloudpiercer/blob/221662bdfefdd8d13e38036bd9f97b801f44449f/internal/webui/assets/cloudpiercer-icon.svg) |
| `cloudpiercer-small.png` | [cloudpiercer / internal/webui/assets/cloudpiercer-icon-32.png](https://github.com/uichat-mira/cloudpiercer/blob/221662bdfefdd8d13e38036bd9f97b801f44449f/internal/webui/assets/cloudpiercer-icon-32.png) |
| `folio.svg` | [folio / apps/site/public/favicon.svg](https://github.com/uichat-mira/folio/blob/cf0b016e4443f3938619c40bcd85297da2b98acb/apps/site/public/favicon.svg) |
| `who-you.png` | [who-you / public/brand/icon/icon-120.png](https://github.com/uichat-mira/who-you/blob/d62d842c2c50e57650191f791ae7aba931b968e5/public/brand/icon/icon-120.png) |
| `guanlan.webp` | [cloud-mcp-guanlan / public/brand/icon/icon-120.webp](https://github.com/uichat-mira/cloud-mcp-guanlan/blob/ed33a9258c1134bfe7500fc588e5c9c8a96b0dfd/public/brand/icon/icon-120.webp) |
| `mira-id.svg` | [cloud-auth / apps/web/public/brand/mira-id/svg/mira-id-app.svg](https://github.com/uichat-mira/cloud-auth/blob/d898ba4eaeb4c198712e8edc90d94341246bd92b/apps/web/public/brand/mira-id/svg/mira-id-app.svg) |
| 拾言，未使用的参考图 | [mira-mobile / assets/shiyan/hero-mic-notebook.png](https://github.com/uichat-mira/mira-mobile/blob/af0420e12b9681e87d845f34a2f0eda03ef67889/assets/shiyan/hero-mic-notebook.png) |

上游源代码声明可查 [Cloudpiercer](https://github.com/uichat-mira/cloudpiercer/blob/prod/LICENSE)、[Folio](https://github.com/uichat-mira/folio/blob/prod/LICENSE)、[狐邮](https://github.com/uichat-mira/who-you/blob/prod/LICENSE)、[观澜](https://github.com/uichat-mira/cloud-mcp-guanlan/blob/prod/LICENSE)、[Mobile](https://github.com/uichat-mira/mira-mobile/blob/prod/LICENSE)。Mira ID 指纹为[既有应用标识](https://github.com/uichat-mira/cloud-auth/blob/prod/docs/branding/mira-id/README.md)，不把仓库可读性视为独立素材再授权。

## 全量仓库核对

| 仓库 | 2026-12-17 快照 | 门户中的边界与依据 |
| --- | --- | --- |
| [uichat-website](https://github.com/uichat-mira/uichat-website) | [main c82f37dd](https://github.com/uichat-mira/uichat-website/tree/c82f37dde461f15bc100a793871f7eb78758ed3b) | UI Chat 的旧 VitePress 站，`docs/index.md`。只作历史，不作现行入口。 |
| [mira-desktop](https://github.com/uichat-mira/mira-desktop) | [dev 4c54b55e](https://github.com/uichat-mira/mira-desktop/tree/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d) · [prod 22857da5](https://github.com/uichat-mira/mira-desktop/tree/22857da515e687e77f7abc07fc3435b9365c3109) | 旗舰桌面主机。本次正式发布 [v0.107.1](https://github.com/uichat-mira/mira-desktop/releases/tag/v0.107.1)，单列开发版。 |
| [uichat-mira-docs](https://github.com/uichat-mira/uichat-mira-docs) | [dev 906bef23](https://github.com/uichat-mira/uichat-mira-docs/tree/906bef235d43613c7df23ff18656ce8a99d8fbf4) · [prod 4770b269](https://github.com/uichat-mira/uichat-mira-docs/tree/4770b269b13881d1e9a9ce90533677dfb68f18bc) | 公共门户。基线有 92 个博客 Markdown，保留正文、署名、归档和原始地址。 |
| [mira-mobile](https://github.com/uichat-mira/mira-mobile) | [dev 04f30677](https://github.com/uichat-mira/mira-mobile/tree/04f3067784d9aa1d00c6471de13f62c4f113be62) · [prod af0420e1](https://github.com/uichat-mira/mira-mobile/tree/af0420e12b9681e87d845f34a2f0eda03ef67889) | 旗舰移动端。正式 [v0.5.2](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.2) 为 Android，开发渠道 [v0.5.8-dev](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.8-dev)。 |
| [uichat-mira-relay](https://github.com/uichat-mira/uichat-mira-relay) | [dev 4b51b1de](https://github.com/uichat-mira/uichat-mira-relay/tree/4b51b1dee0f6d2bc2139403a5f952250da45e326) · [prod 866ff5b7](https://github.com/uichat-mira/uichat-mira-relay/tree/866ff5b707a34e7f5c5ac92b4e2365cca754545a) | 在 Mobile 与 Desktop Host 间转发连接，不运行桌面会话。[部署](https://github.com/uichat-mira/uichat-mira-relay/actions/runs/41656801935)。 |
| [.github](https://github.com/uichat-mira/.github) | [main ffafbf0c](https://github.com/uichat-mira/.github/tree/ffafbf0c79ad59daeaf3f78f88f9942a219a02e1) | 协作规范、任务与审查流程、公平劳动声明，见 [组织规则](https://github.com/uichat-mira/.github/blob/main/AGENTS.md)。 |
| [control-room](https://github.com/uichat-mira/control-room) | [dev 2c718af9](https://github.com/uichat-mira/control-room/tree/2c718af9871a509fc0b6e6b1c564661dd3c55ef5) · [prod 670934e2](https://github.com/uichat-mira/control-room/tree/670934e2485cb1a70ba7ce8f64075cee0ea23e5b) | [中央厂务室](https://control.mira.tomz.io/) 的公开观测面与审查服务。审查执行见 `src/ai-review-runtime.ts`。 |
| [cloud-shiyan](https://github.com/uichat-mira/cloud-shiyan) | [dev 626ca3ef](https://github.com/uichat-mira/cloud-shiyan/tree/626ca3ef8613104fcd3a91f4409573acc891bcbe) · [prod 51cba0a6](https://github.com/uichat-mira/cloud-shiyan/tree/51cba0a64f8a1c72864a94ed2c3119754319020d) | 拾言云端。生产切换与后续开发版账号隔离证据分列，见上。 |
| [folio](https://github.com/uichat-mira/folio) | [dev e6f2c9f1](https://github.com/uichat-mira/folio/tree/e6f2c9f13afc6059be704e6a59fed4829bfeab7a) · [prod cf0b016e](https://github.com/uichat-mira/folio/tree/cf0b016e4443f3938619c40bcd85297da2b98acb) | 正式发布的文档引擎，本门户的依赖，见上。 |
| [mira-cloud-infra](https://github.com/uichat-mira/mira-cloud-infra) | [dev 0750e7d9](https://github.com/uichat-mira/mira-cloud-infra/tree/0750e7d9a5eb0a287ebc9c682f36898149c2021f) · [prod 1ae5d1f6](https://github.com/uichat-mira/mira-cloud-infra/tree/1ae5d1f6042daca892d338ea3ea6a09423bd8456) | 云基础设施与隔离实验。[Hermes Lab](https://github.com/uichat-mira/mira-cloud-infra/tree/prod/labs/hermes) 是个人实验，[DC Control](https://github.com/uichat-mira/mira-cloud-infra/tree/prod/labs/dc-control) 是受限控制台。 |
| [cloud-auth](https://github.com/uichat-mira/cloud-auth) | [dev 1302cbdb](https://github.com/uichat-mira/cloud-auth/tree/1302cbdb595269722bf218cb77722c58fe325d36) · [prod d898ba4e](https://github.com/uichat-mira/cloud-auth/tree/d898ba4eaeb4c198712e8edc90d94341246bd92b) | Mira ID 的工程仓库。门户只通过普通外链介绍。 |
| [tomzlab-web](https://github.com/uichat-mira/tomzlab-web) | [dev f285d766](https://github.com/uichat-mira/tomzlab-web/tree/f285d766407655b3c2ad32c20e130431d349b4f8) · [prod 779dd82c](https://github.com/uichat-mira/tomzlab-web/tree/779dd82c94d1aab438a90ef5fd99625f7e84a562) | [党靖涛的记事本](https://tomzlab.cn/)，以 prod 为准，默认 main 只有初始版本。[发布证据](https://github.com/uichat-mira/mira-cloud-infra/actions/runs/49766650650)。 |
| [cloud-mcp-guanlan](https://github.com/uichat-mira/cloud-mcp-guanlan) | [dev ed33a925](https://github.com/uichat-mira/cloud-mcp-guanlan/tree/ed33a9258c1134bfe7500fc588e5c9c8a96b0dfd) · [prod ed33a925](https://github.com/uichat-mira/cloud-mcp-guanlan/tree/ed33a9258c1134bfe7500fc588e5c9c8a96b0dfd) | 观澜独立应用。生产部署与证据范围见上。 |
| [moyu](https://github.com/uichat-mira/moyu) | [dev ef0d96d9](https://github.com/uichat-mira/moyu/tree/ef0d96d99931fdf21c9243ced02543bcccc20f39) · [prod b3c3da0e](https://github.com/uichat-mira/moyu/tree/b3c3da0e2261707541f4ed82c487667915dcecfd) | [摸鱼划水记录](https://6260381.xyz/)，Folio 个人站。[站主说明](https://github.com/uichat-mira/moyu/blob/prod/content/docs/about.md)。 |
| [cloud-pi](https://github.com/uichat-mira/cloud-pi) | [dev 15da95be](https://github.com/uichat-mira/cloud-pi/tree/15da95be47eaa76d9fdece0fbb0a49c1710c42fd) · [prod f7ceb6f9](https://github.com/uichat-mira/cloud-pi/tree/f7ceb6f90d71cbd9928e6954b363931c78174687) | 烤派，独立的研究与协作智能体。[实例记录](https://github.com/uichat-mira/cloud-pi/issues/137#issuecomment-7755978476) 指向开发提交，不能从 prod 推断线上运行版本。 |
| [mira-dsh-plugin](https://github.com/uichat-mira/mira-dsh-plugin) | [dev 4e675678](https://github.com/uichat-mira/mira-dsh-plugin/tree/4e67567882a1b74b4108f00f53a842aa74fb0300) | DeepSeek Harness 只读本地原型，`index.js` 读取任务、PR 与证据。没有代替用户执行派工或合并的写入能力。 |
| [dsh-agent-teams](https://github.com/uichat-mira/dsh-agent-teams) | [main 3331b903](https://github.com/uichat-mira/dsh-agent-teams/tree/3331b903f0e954d59ac69be1a75fd4fd7e1de20e) | [NanmiCoder/dsh-agent-teams](https://github.com/NanmiCoder/dsh-agent-teams) 的公开 fork。注明上游，不能列为组织原创。 |
| [mira-mcp](https://github.com/uichat-mira/mira-mcp) | [main 66831e60](https://github.com/uichat-mira/mira-mcp/tree/66831e60c1f80e5a79375ccc16a69f561822b606) | Windows 本机端点，`internal/app/server.go` 有 `mira_ping`、`mira_whoami`，[mira-latest](https://github.com/uichat-mira/mira-mcp/releases/tag/mira-latest) 是预发布。 |
| [who-you](https://github.com/uichat-mira/who-you) | [dev 62269c6b](https://github.com/uichat-mira/who-you/tree/62269c6bb661c33338eab7076480613e8ed0b324) · [prod d62d842c](https://github.com/uichat-mira/who-you/tree/d62d842c2c50e57650191f791ae7aba931b968e5) | 狐邮独立邮件服务，按工具和邮箱授权，见上。 |
| [mira-cloud](https://github.com/uichat-mira/mira-cloud) | [dev f2a40a18](https://github.com/uichat-mira/mira-cloud/tree/f2a40a189f9ca01edab36353fff8dec7be36318c) · [prod c37b801d](https://github.com/uichat-mira/mira-cloud/tree/c37b801d178caec475ccec409e849c6811633a0c) | 有 [Web/API 基础部署](https://github.com/uichat-mira/mira-cloud/actions/runs/43006399618)。该工程记录不足以宣布 Oh My Mira! 交付。 |
| [how-am-i](https://github.com/uichat-mira/how-am-i) | [dev 2b719e4b](https://github.com/uichat-mira/how-am-i/tree/2b719e4b418c5a36e6db5aaf632b7ea1da979d96) · [prod cbf90634](https://github.com/uichat-mira/how-am-i/tree/cbf90634dc6e88e1d1c7f6bcca97fc35909551e2) | 号脉执行诊断，[真实失败信号回查](https://github.com/uichat-mira/how-am-i/issues/2#issuecomment-6965421806)，不能据此宣称全量可观测。 |
| [mira-platform-sdk](https://github.com/uichat-mira/mira-platform-sdk) | [main fc65f809](https://github.com/uichat-mira/mira-platform-sdk/tree/fc65f809f1b35dd35c3c2b5050ad361f88ce57ef) | [跨应用 SDK 设计草案](https://github.com/uichat-mira/mira-platform-sdk/blob/main/docs/phase-4-platform-sdk-draft.md)。尚无可运行包。 |
| [mira-editorial](https://github.com/uichat-mira/mira-editorial) | [main c320f21d](https://github.com/uichat-mira/mira-editorial/tree/c320f21d4651831d482bf436b641ae76dcc84f24) | 公开写作技能、编辑方法与参考案例。写审阅稿，不在外部平台发稿。 |
| [cloudpiercer](https://github.com/uichat-mira/cloudpiercer) | [dev 221662bd](https://github.com/uichat-mira/cloudpiercer/tree/221662bdfefdd8d13e38036bd9f97b801f44449f) · [prod 221662bd](https://github.com/uichat-mira/cloudpiercer/tree/221662bdfefdd8d13e38036bd9f97b801f44449f) | 穿云远程 MCP，有运行服务。设备端是预发布，见上。 |
