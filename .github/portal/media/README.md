# WEB-004 与 WEB-005 · 三份历史媒体的取证和恢复依据

2026-12-17 UTC。基线为官网 [dev 906bef23](https://github.com/uichat-mira/uichat-mira-docs/tree/906bef235d43613c7df23ff18656ce8a99d8fbf4) 和 [prod 4770b269](https://github.com/uichat-mira/uichat-mira-docs/tree/4770b269b13881d1e9a9ce90533677dfb68f18bc)。下列每个文件在两分支和已有的两份历史站点文件副本中逐字节一致。这里的结果来自 Git 文件与本机测试，不计入生产部署验收。

## 历史来源

用 Git 全引用历史检查路径、原始语句、文件名，再在调查时能读到的 1,301 个 blob 中检索三项文件的二进制及 Base64 头、中、尾各一段。每项签名只匹配各自同一个损坏对象，两个 SVG 不能仅用外壳的宽高或加载事件判断。另查组织代码、Issue、作者公开仓库及 [7 月 15 日前](https://github.com/uichat-mira/mira-desktop/tree/f8519b8cb49fb7b127fa115f6f68413d66eb7820)和 [7 月 28 日前](https://github.com/uichat-mira/mira-desktop/tree/8da2012589f07ac517d234af94ae69d82c9a667f)的 Desktop 目录树，未找到前两项可逐字节恢复的完整原件。三份损坏原件均保存在[原始字节归档](original/)中。

| 路径及首次提交 | 基线 SHA-256 | 格式与处理依据 |
| --- | --- | --- |
| [博客 vm-settings.svg](https://github.com/uichat-mira/uichat-mira-docs/blob/7e0f4f9817c47822abfaa9593fac820fd08216e5/public/blog-assets/ubuntu-hyperv-tailscale-docker/vm-settings.svg) | `e304545fd230f66e388a9a1f99fff025d7b56c05668973239a0bb1c0933535a8` | 内嵌 PNG 的 10,282 个 Base64 字符有多余填充。首个 IDAT 的 CRC 读到 `bf68b95a`，重算为 `b9ff6782`。顺着首块解压到第 18 行就有不合法的行滤波值。把余下字节都当成压缩流也只能得到 142,056 字节且没有结束标志，882 × 619 RGB8 至少需要 1,638,493 字节。补齐 `=` 或改校验值均不能恢复像素。 |
| [指南 enterprise-overview.svg](https://github.com/uichat-mira/uichat-mira-docs/blob/87f16a327eaf66c1a2e1f9a8242f5d129d386139/public/images/guide/enterprise-overview.svg) | `dcc5de4c1856edbf5c58edf21fbb2afbdcdcbef893312951c7057185c0a19ac3` | 内嵌 WebP 的数据字符为 7,717 个，严格 Base64 解码失败。完整四元组只有 5,787 字节，RIFF 声明应为 6,350 字节。在原 URL 使用下述正式版源码重新采集的企业集成界面。 |
| [旧工作区 mira-chat-workspace.webp](https://github.com/uichat-mira/uichat-mira-docs/blob/df5d8857e4b3c8d2e5e8af384882883d44c5c75b/public/images/product/mira-chat-workspace.webp) | `14505bc2794ef1fbbe893b6fbf2f892489a6c3de3d51d4e36a357029b4dc0efa` | 文件为 5,754 字节，RIFF 声明应为 5,990 字节。维护者在 [0209b4a](https://github.com/uichat-mira/uichat-mira-docs/blob/0209b4afcec634da11099d32b19984cbed49a880/src/pages/docs/about/origin.md#L65) 已在相同文档位置采用[这张工作区图](https://assets.tomz.io/images/1784054462969-image-20260715024102723.webp)。该图能完整解码，1452 × 761、94,782 字节，SHA-256 为 `fcf2fb5bef0e1c0d68d91c7cbfc623369fe6fc5c06a880f6b36b369fb9f14c50`。另见 [2b2a67f](https://github.com/uichat-mira/uichat-mira-docs/commit/2b2a67f7b4b910a9c7cc6764578973661334430e) 去掉损坏首图。沿用维护者的替代素材保持图片旧址可用，仅代表历史界面。 |

博客图在原地址保留，明确以[原文第 49–76 行](https://github.com/uichat-mira/uichat-mira-docs/blob/1084c3d86150fd62d83c47b2bed6341672f70983/src/pages/blogs/engineering/ubuntu-hyperv-tailscale-docker.md#L49-L76)为据提供文字配置示意，注明「依据原文第一节整理 · 原截图已损坏」。正文、原始图注、署名、日期与链接保持不变。保留原始对象 `7d14d77e8688fc393f0e82db33a8213844132b17` 的固定链接。作者如能提供原始图片，可再按同一路径恢复。该项原像素尚未复原。

## 企业微信配置的真实界面

以 [Desktop v0.107.1 的标签源码](https://github.com/uichat-mira/mira-desktop/tree/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4) 与 [dev 4c54b55](https://github.com/uichat-mira/mira-desktop/tree/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d) 分别建立隔离副本。Node 26.13.1、Linux x64、Chromium 156.0.8078.79。每轮使用独立数据库、随机本地密钥、回环 Vite 渲染层和真实 Fastify。浏览器拦截所有外部请求，且对集成 API 只放行 GET。未填写第三方凭据、启用机器人、连接真实企业微信、发送测试消息或触碰生产服务。

| 样例 | 浏览器结果 | 已核对内容 |
| --- | --- | --- |
| 正式版，空库 | 27 个本机应用响应均为 200，0 个页面异常 | 「设置 → 企业集成 → 企业微信」显示默认实例和「已接入方式 0 项」。 |
| 正式版，预置两条停用记录 | 31 个本机应用响应均为 200，0 个页面异常 | 「智能机器人 → 绑定微应用」下拉有「暂不绑定微应用」「Knowledge Query」，后者选中后显示「请选择知识库」。Webhook 机器人有 Webhook URL 输入框。 |
| 开发版，相同预置方式 | 32 个本机应用响应均为 200，0 个页面异常 | 微应用下拉只有「暂不绑定微应用」。Webhook URL 输入框仍在。旧问答路径没有自动迁往知屿。 |

预置样例先读取 `GET /integrations/instances?provider=wecom&includeCapabilities=true`，断言一条实例、零种接入方式。再通过本地测试 API 分别建立 `wecom.smart_robot`、`wecom.webhook_robot` 两条记录，`enabled=false`，没有 URL、Bot ID 或 Secret。配置页面里的「已接入方式 2 项」表示记录数。未对服务可用性做任何推断。

1. 正式版[旧配置迁移逻辑](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/server/src/db/repositories/integration-capabilities.repository.ts#L120-L201)有条件地从历史凭据迁移已有入口。界面[保存基础配置](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/desktop/src/features/Settings/pages/Integrations/index.tsx#L378-L398)只更新实例，接入方式依[已有记录渲染](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/desktop/src/features/Settings/pages/Integrations/index.tsx#L670-L720)。若显示 0 项，先核对当前实例和已有配置。
2. 旧版微应用类型为 `knowledge_query`，[默认登记名](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/server/src/db/repositories/micro-apps.repository.ts#L215-L226)为 `Knowledge Query`，下拉[直接显示登记名](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/desktop/src/features/Settings/pages/Integrations/index.tsx#L970-L1009)。旧实例可能有自定义名称。开发版[默认定义](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/server/src/db/repositories/micro-apps.repository.ts#L138-L171)已移除这一项。
3. 企业集成指南采用[正式版已配置示例](../../../public/images/guide/enterprise-overview.svg)，1366 × 815 像素。图注说明「Desktop v0.107.1 的本地示例，已预置两种接入方式，均未启用。新账户可能显示 0 项。」截图采集自标签源码的网页渲染层，未验证安装包或原生窗口。

## 复验资料

基线浏览器检查了 35 份图片、4 张内嵌图及 1 份 CDN 候选。两个 SVG 的外层 `Image.decode()` 都能成功，拆出内嵌 data URI 后才会检测到损坏。复测时检查 SVG 和内嵌图片两层，并验像素非全透明。修复后的尺寸及校验值见[复测记录](repaired.json)。
