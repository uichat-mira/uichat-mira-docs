# UIChat Mira 公共门户与文档

[UIChat Mira](https://github.com/uichat-mira) 是一个开放的技术创造组织。本站介绍旗舰产品 Mira、开放生态、工程体系、创造与参与者，并收录使用指南、技术文档和博客。浏览本站无需登录。

[官网](https://mira.tomz.io/) · [GitHub Pages](https://uichat-mira.github.io/uichat-mira-docs/) · [站点变更与验证记录](.github/portal/) · [Folio 消费边界](.github/FOLIO-ALIGNMENT.md)

## 从哪里修改

| 路径 | 内容 |
| --- | --- |
| `src/portal/` | 首页、频道、导航、搜索、发布渠道与插画布局 |
| `src/pages/guide/`、`src/pages/api/` | 产品指南、版本快照、架构与工程说明 |
| `src/pages/design-md/` | 视觉手册及合并章节 |
| `src/pages/blogs/` | 博客原文、日期与署名。归档按时间和编辑顺序倒排，RSS 同日条目沿用 URL 排序 |
| `folio-static.ts`、`src/content/` | Folio 静态输出、站点内容适配、作者和历史地址 |
| `scripts/historical-routes.mjs` | 保留的旧链接和明确迁移的外站地址 |

产品行为以正式发布、对应提交和可复现操作为依据。开发分支与正式标签可能沿用同一版本号。调整指南时请核对 `src/pages/guide/status/current.md`。四份历史 Benchmark 页面从公开数据生成，核验用 `pnpm run verify:benchmark`。正文和历史结果的变更请与样式调整分开审查。

## 本地开发

使用 CI 的 Node.js 22 和 pnpm 11.5.2。Vite 的默认入口为根路径。按 Ctrl + K 或 Command + K 搜索。

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

在 Bash 中按顺序验证。每次构建都会重写 `dist/`，并执行 Folio、类型、Benchmark 和 Feed 检查。

```bash
pnpm exec tsc -b
pnpm run comic:test
node --test scripts/verify-current-status.test.mjs
pnpm exec playwright install chromium
CF_PAGES=1 pnpm run build
EXPECTED_BASE='' pnpm run verify:static-output
EXPECTED_BASE='' pnpm run verify:browser
pnpm run build:github-pages
EXPECTED_BASE=uichat-mira-docs pnpm run verify:static-output
EXPECTED_BASE=uichat-mira-docs pnpm run verify:browser
```

已有 Chromium 时可跳过浏览器下载，设置 `CHROMIUM_PATH` 指向可执行文件。浏览器回归默认读取 `dist/`，也可用 `BUILD_DIR` 指定已保存的构建目录。设置 `EVIDENCE_DIR` 可保留 1440、390 和 320 像素截图。测试启动仅监听本机的静态服务，验证 404、键盘与触控、六条访问路径、搜索、主题、元数据、可访问性与离线缓存。下载测试主动断开外部 API，核对回退版本和提示。实际版本与资产需另行[核实](.github/portal/downloads.md)。

用本地 Desktop dev 检出目录核对快照时，设置 `MIRA_SOURCE_ROOT` 与 `MIRA_SOURCE_PACKAGE` 分别指向仓库根目录和其中的 `package.json`，再执行 `pnpm run verify:current-status`。

## 分支与部署

仓库遵循：

```text
feat/* → dev → test → prod
```

正常工程工作从 GitHub Issue 开始；Mira 的受信任开工入口创建 GitHub-native linked branch，使后续 PR 自动继承服务端 Issue 关系，供 Organization AI Review 读取可信 Task 合同。

`main` 只保留历史兼容，不作为生产发布旁路。

### GitHub Pages

推送 `prod` 后，`.github/workflows/deploy-pages.yml` 自动执行 `build:github-pages` 并部署。

仓库 Settings → Pages → Source 需要选择 **GitHub Actions**。

GitHub Pages 使用仓库路径 base，因此它保留独立构建，不复用 Cloudflare 的根路径产物。

### Cloudflare Pages

Cloudflare 生产发布由仓库 GitHub Actions + Wrangler Direct Upload 驱动。推送 `prod` 后，`.github/workflows/deploy-cloudflare-pages.yml` 会：

1. 用 `pnpm run build` 构建一次根路径生产站；
2. 将同一份 `dist` 发布到 Pages 项目 `uichat-mira-docs`，分支固定为 `prod`；
3. Cloudflare 部署成功后，从同一构建的 sitemap 提交本次变更 URL 到 Baidu。

Cloudflare Pages 的 **Production branch 必须保持为 `prod`**。现有 Git Integration 如果仍在 Cloudflare UI 中显示，仅视为历史连接信息，不是生产部署真相源，也不应作为第二条自动发布链。

生产 workflow 同时保留 `workflow_dispatch`，用于从 `prod` 做受控重发；非 `prod` 分支不会通过这条 workflow 发布生产。

`dev`、`test` 和 feature 分支保持非生产语义，目前不由本仓库自动发布到 Cloudflare Pages。

Vite 的 base 已兼容 GitHub Pages 项目路径；Cloudflare 使用默认生产构建，因此按根路径部署。
