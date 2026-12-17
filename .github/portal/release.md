# 合并、发布和回退检查单

本次交付限于 `feat/mira-portal-redesign`。这份检查单供技术负责人和发布人使用。分支构建没有部署编号，未执行生产操作。生产验收项保留在 [#217](https://github.com/uichat-mira/uichat-mira-docs/issues/217) 与 [#304](https://github.com/uichat-mira/uichat-mira-docs/issues/304)。

## 联合审查

1. Tomz 核对[原型](prototype/README.md)与[候选截图](screens/README.md)的品牌、插画、文案和导航，记录审定结论。如有修改，在同一分支记录差异和复测结果。
2. 技术负责人审查 [Folio 版本与职责](folio.md)、[文档差异](guide-audit.md)、[Mobile 镜像差异](downloads.md)和[验证记录](verification/README.md)。本次没有创建 PR 或写入任务卡。按组织规则建立可信的任务关联，让评审系统确认主任务并列出其他关联任务。分支自查不能代替受信任的 AI Review 或维护者审批。
3. 获准后按[环境约定](../ENVIRONMENT.md)从本分支提 PR 到 `dev`。若基线变化，先核对增量，尤其是新增博客、Folio、Desktop 与 Mobile 发布版本和依赖锁。记录新的候选 SHA，重新执行双基址构建和相关检查。依次从 `dev` 提升到 `test`，验收相同功能和路由。在单独取得发布授权后再从 `test` 提升到 `prod`。

## 发布前记录

| 分支 | 本次只读取样 |
| --- | --- |
| dev | `906bef235d43613c7df23ff18656ce8a99d8fbf4` |
| test | `f61bd4bf9c856e7069ebacdf2c54b3dcb0b987d6` |
| prod | `4770b269b13881d1e9a9ce90533677dfb68f18bc` |

发布当日再次执行以下只读命令。保留最后一次正常服务的提交、两站工作流运行号、Cloudflare 部署 ID 和精确地址、GitHub Pages 部署 URL、RSS 摘要与日期。分支取样不能证明当时线上运行的版本。若当前生产标记、工作流记录和分支不一致，先查清实际服务的版本，再选回退点。

```sh
git ls-remote origin refs/heads/feat/mira-portal-redesign refs/heads/dev refs/heads/test refs/heads/prod
```

## 取得授权后的线上验收

- [Cloudflare](../workflows/deploy-cloudflare-pages.yml) 由 `prod` 执行根路径构建，写入 `mira-deployment.json`，Direct Upload 到现有 Pages 项目。核对精确部署和 `https://mira.tomz.io` 两处的标记相同，`commit` 等于本次 `prod` SHA，`workflowRunId` 与记录一致。检查 T5 首页与「UIChat Mira 是什么」两项和独立的百度提交结果。站点产物只保留一天，发布时及时留存记录。
- [GitHub Pages](../workflows/deploy-pages.yml) 由同一 `prod` 提交独立执行 `build:github-pages`。以工作流输出的站点 URL 为准，核对子路径为 `/uichat-mira-docs/`。比对运行号、来源 SHA、公开 HTML 和引用的带摘要静态文件。这里只检查 Pages 自己的产物，Cloudflare 的部署标记仅由根路径发布工作流生成。
- 两站各自用干净浏览器和已有缓存的浏览器检查桌面、手机、深浅色与搜索。保存 HTTP 状态、最终地址、页面标题、canonical、JSON-LD、资源响应和截图。检查 `/`、`/mira/#download`、`/guide/about/mobile/`、`/guide/configuration/model-settings/`、`/guide/configuration/mobile-remote-access/`、`/ecosystem/`、`/engineering/#case`、`/create/`、`/about/` 与 `/blogs/archive/page/2/`。在子路径下为每项加上项目路径。
- 复核 `/mobile/`、`/blogs/construction-site/codex-remotion-video-production/`、一条迁出站点的[历史链接](verification/moved.csv)、一个不存在的地址及无脚本跳转。检查真实 404、`robots.txt`、`sitemap.xml`、`blogs/feed.xml` 的媒体类型、旧 GUID 与归档顺序。复查当前 Release 与安装包双源的文件名、大小、摘要及签名说明。再次确认已安装的 PWA 能更新、重开和离线查看已缓存的页面。
- 逐站记录实际结果，失败项保留请求时间、响应和复现路径。未经验证的项目不能勾选。生产复查完成后，由授权人决定任务状态。

## 回退方式

1. 遇到整站不可读、错误基址、关键下载指错版本、历史正文丢失或服务工作线程持续引用失效资源时，暂停后续晋级，保留两站失败样本与最近成功部署记录。只重试传输或发布故障时，先确认当前 `prod` 就是预期提交，再由授权人使用相应工作流的手动入口。重新运行当前代码无法回退代码缺陷。
2. 需撤销改版时，先在集成历史中找到改版实际进入 `dev` 的合并提交或 squash 提交。核实第一父提交、变更范围和后续提交。不要从分支名或这里的取样 SHA 推断线上回退点。以下命令仅供获授权的后续回退变更使用，`INTEGRATION_SHA` 必须取自实际合并记录，`AUTHORIZED_ROLLBACK_BRANCH` 由回退授权指定。

   ```sh
   git fetch origin dev test prod
   git show --stat "$INTEGRATION_SHA"
   git rev-list --parents -n 1 "$INTEGRATION_SHA"
   git switch -c "$AUTHORIZED_ROLLBACK_BRANCH" origin/dev
   ```

   若是普通合并且第一父提交确为原 `dev`，执行 `git revert -m 1 "$INTEGRATION_SHA"`。若是单个 squash 提交，执行 `git revert "$INTEGRATION_SHA"`。若采用 rebase 合入多个提交，逐一核对后按从新到旧的顺序撤销相关提交。保留不相关的内容更新，冲突时人工核对变更清单。
3. 按撤销后版本对应的仓库命令复验。检查锁文件、两个站点产物、既有下载入口、历史链接、订阅和缓存切换。经 PR、校验和授权按同一路径晋级。禁止重置或强推环境分支。再次按上面的线上清单验证两站，记录新的恢复提交和部署 ID，确认缓存用户恢复可读。
