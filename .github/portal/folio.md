# WEB-001 · Folio 消费复核

2026-12-17。官网从远程 dev `906bef235d43613c7df23ff18656ce8a99d8fbf4` 继续。生产分支取样为 `4770b269b13881d1e9a9ce90533677dfb68f18bc`，仍在使用旧包。下列数据来自本地构建和只读回查，线上迁移尚待授权。

[首发 #86](https://github.com/uichat-mira/folio/issues/86) 与 [消费契约 #82](https://github.com/uichat-mira/folio/issues/82) 已关闭。#217 的 0.1.0 是首发时的目标。dev 已精确锁定 [0.5.0](https://github.com/uichat-mira/folio/releases/tag/folio-v0.5.0)，与 npm 的 latest 一致。本次保持该版本，按其 peerDependencies 将 vite-plugin-pwa 从 1.3.0 调为 2.0.0。没有 workspace、源码引用或旧包别名。只渲染仓库内受信的 Markdown 和 HTML。

```text
npm view @uichat-mira/folio dist-tags dist.tarball dist.integrity versions --json
latest  0.5.0
tarball https://registry.npmjs.org/@uichat-mira/folio/-/folio-0.5.0.tgz
SRI     sha512-Gj0Nq+n0UDTOKdXjSZv1UzgwkVXPSxMbkBu++fqCS2Dotd5WShP5DfbcGKrDE+HzZjc5Rj8u/AU047RQknLp2Q==
pnpm install --frozen-lockfile
+ @uichat-mira/folio 0.5.0
# 调整 peer 依赖后，按 CI 的 Node 22 和 pnpm 11.5.2 再验
Already up to date
Done in 602ms using pnpm v11.5.2
```

## 静态契约

| 项目 | Cloudflare | GitHub Pages |
| --- | --- | --- |
| 构建 | `CF_PAGES=1 pnpm run build` | `pnpm run build:github-pages` |
| 静态校验 | `EXPECTED_BASE='' pnpm run verify:static-output` | `EXPECTED_BASE=uichat-mira-docs pnpm run verify:static-output` |
| canonical、JSON-LD、sitemap 与 robots 的站点基准 | `https://mira.tomz.io/` | `https://mira.tomz.io/uichat-mira-docs/` |
| 示例正文、订阅 | `/guide/about/origin/`、`/blogs/feed.xml` | `/uichat-mira-docs/guide/about/origin/`、`/uichat-mira-docs/blogs/feed.xml` |
| 旧地址 | 从 sitemap 与有限的历史清单生成 301 | 同清单生成带 canonical、noindex、脚本和无脚本跳转的静态 HTML |
| 未命中 | 404.html，禁止 worker 回退到首页 | 404.html，资源挂在项目子路径 |

迁移收尾阶段两列构建、类型检查、Folio、静态产物、Benchmark、归档和 Feed 均通过。每个基址的 92 篇博客逐篇比对 prod，浏览器核对 814 个正文标识（含 4 个历史别名），32 篇保留合署，10 页归档，订阅与各自 prod 构建逐字节一致。24 个站内旧文章地址和 31 个迁出地址在两种基址、启用与禁用 JS 下核对目标。独立回读 31 篇迁出文章均返回 200 且 canonical 匹配。

[能力分工](../FOLIO-ALIGNMENT.md) 记录继续保留的宿主职责。Folio 的通用样式降到独立 CSS 层，站点控制品牌与业务页。使用公开 Markdown 渲染、目录与阅读器插槽，两端只校正站内 a 的 href 和 img、iframe 的 src。保留老锚点、RSS 类别和 GUID。Mobile 静态页与客户端共享 React 页面，`/mobile/` 是历史入口。

## 待授权事项

本分支未晋级 dev、test 或 prod，未触发发布。上线后再核查实际部署 SHA、缓存更新、两个生产路径的 HTTP、回滚锚点和回退操作。#217 的生产验收项保持开放。
