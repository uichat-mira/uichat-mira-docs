# WEB-002 · 交互原型

设计稿候选，待 Tomz 最终审定。根据创始人的专项授权继续制作候选实现。后续如有反馈，在本工作分支记录具体页面、修改和复测结果。

## 独立预览

在包含本文件的首个提交（`git log --diff-filter=A --format=%H -- .github/portal/prototype/README.md`）检出源码，使用 Node 22、pnpm 11.5.2，执行 `pnpm install --frozen-lockfile` 和 `pnpm dev`。访问 `http://localhost:5174/prototype.html`。浏览器返回可回到上一处，左上角品牌回到顶部。原型用对应篇章演示新频道的去向，已有文档与博客进入实际阅读页。后续候选将同一套组件接入根路径并移除临时入口。原型可从历史提交独立恢复。

| 桌面 · 1440 × 900 | 手机 · 390 × 844 |
| --- | --- |
| [完整首页](full-1440.webp) · [开放生态 Mega Menu](mega-1440.webp) | [完整首页](full-390.webp) · [一级抽屉](drawer-390.webp) · [二级分类](second-390.webp) · [夜间首页](dark-390.webp) |

2026-12-17，Chromium。鼠标悬停、点击保持、再次点击关闭、换组、键盘上下进入子项、左右切组、Escape 回焦、手机触控展开和切换、逐层 Escape、进入工程子项、后退、主题和搜索均通过。加载并解码所有图片，检查面板 ID 无重复。另查看 320、768、920 与 1180 像素宽度。手机为触摸视口模拟。

## 路由与去向

| 一级入口 | 概览与子项 |
| --- | --- |
| Mira | `/mira/`，桌面 `#desktop`，安装 `#download`，规划 `#oh-my-mira`。手机保留 `/guide/about/mobile/`。首聊、更新日志继续用 `/guide/configuration/model-settings/`、`/guide/status/changelog/` |
| 开放生态 | `/ecosystem/` 下的 `#cloudpiercer`、`#folio`、`#who-you`、`#guanlan`、`#shiyan`、`#mira-id`。各自的品牌和外链由 [catalog.ts](../../../src/portal/catalog.ts) 提供 |
| 工程体系 | `/engineering/` 下的 `#case`、`#worker`、`#review`、`#standards`、`#control-room`、`#pulse`、`#cloud-pi`。旧工程文档仍在 `/api/engineering/…` |
| 创造 | `/create/` 下的 `#lab`、`#prototypes`、`#research`、`#skills`、`#practice`、`#independent` |
| 博客 | `/blogs/`，保留原分类、归档分页及订阅 `/blogs/feed.xml` |
| 文档 | `/guide/` 与 `/api/`。直达模型设置、手机远程访问、当前实现、Benchmark 与站点地图。原阅读路径和视觉手册仍有效 |
| 关于 | `/about/`，保留 `#fair-work` 和[声明原文](https://github.com/uichat-mira/.github/blob/main/FAIR-WORK.md) |
| 组织 GitHub | [uichat-mira](https://github.com/uichat-mira)，具体项目的源码链接单独指定 |

## 版面与图像

原首页从桌面产品切入。新首页先介绍开放的技术创造组织，再依次讲旗舰、生态、工程与创造，最后回到公平劳动。保留暖白画布、衬线字标和陶橙。产品独立标志不统一换色。页眉用 Folio 的导航分组，页脚使用 Folio 的结构化配置。

[插画目录](../../../public/images/portal) 保存两套透明 WebP。首图与第二章的设备图为本次创作的 AI 辅助插画，画面中的山与落日从纸上到屏幕，再到两台设备的同一段对话。第二幅是场景示意，不作为运行截图。沿用旧站标志的本地缩略图 `mira.webp`。

- 首图 `studio-{720,1440}.webp`。优先加载，3∶2 等比完整展示。桌面图在右，窄屏图在标题和行动入口之后。替代文本为「窗边的书桌上，手稿里的山与落日也出现在屏幕上，台灯旁放着画笔、色样和一杯咖啡。」
- 设备图 `devices-{600,1200}.webp`。首页延迟加载，窄屏重排至产品文字后。替代文本为「一张落日海报和围绕它的对话，同时出现在电脑和手机上。界面为示意图。」
- 760px 及以下单栏，900px 及以下使用分级抽屉。无强制裁切，暗色模式适当降低画面亮度。减少动态效果偏好下禁用过渡动画。
