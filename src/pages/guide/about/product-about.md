---
title: 关于页说明
description: 在桌面端查看当前版本和运行环境，理解 Git 标签检查与正式安装包的区别。
group: 认识 Mira
order: 4
---

# 关于页说明

## 文档范围

如果你想了解谁在开发 Mira，请看官网的[关于我们](/about/)。要确认正在运行的 **Mira Desktop** 是哪个版本，在桌面应用左侧打开「帮助 → 关于」。

## 页面职责

记下应用名称旁的版本号和运行环境。遇到问题时，这两项能帮助维护者区分安装包和浏览器预览。还可以从这里查看项目信息和品牌故事。

## 版本信息

| 要确认的事 | 在哪里看 |
| --- | --- |
| 当前正在运行什么 | 「关于」页标题旁的版本号和运行环境 |
| 仓库是否有更新的版本标签 | 在「关于」页点「检查更新」 |
| 哪个版本有适用于我的正式安装包 | [下载与版本](/mira/#download)和 [Desktop 发布记录](https://github.com/uichat-mira/mira-desktop/releases) |

如果你从开发分支启动应用，请同时记录提交号。同为 0.107.1，正式版和后续开发版的知识与模型设置就有明显差异。

## 产品说明

「品牌故事」介绍 Mira 的来历。按你现在的任务找功能，参见[产品地图](/guide/about/product-map/)。

## 信息来源

- [正式版关于页](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/desktop/src/features/About/index.tsx)通过桌面环境取得应用元数据。浏览器预览或元数据读取失败时会使用备用值，可能显示 `0.0.0`。
- [检查更新](https://github.com/uichat-mira/mira-desktop/blob/91cb97bfb333fba4a057fd8c39c8fcea61cad5a4/desktop/src/features/About/githubUpdate.ts#L87-L123)查询仓库前 100 个标签，从可识别的版本号里取最高值与当前版本比较。[开发版](https://github.com/uichat-mira/mira-desktop/blob/4c54b55e341558d43b030a6c9f4fc72cd92bbd4d/desktop/src/features/Help/About/githubUpdate.ts)沿用这套逻辑。

## 页面边界

标签可能含预发布后缀，或者还没有对应的安装包。查看标签会打开该版本的代码页。准备升级时，请以发布页的实际附件、平台和签名状态为准。

## 失败处理

检查失败时，先记下当前版本，再核对网络是否能访问 GitHub、是否触发接口限流。查询失败时无法判断自己是否已经是最新版，可以稍后重试或直接查看发布记录。如果安装包持续显示 `0.0.0`，反馈问题时附上下载来源与文件名，避免把备用值误作真实版本。

## 相关文档

- [当前实现快照](/guide/status/current/)
- [更新日志](/guide/status/changelog/)
- [开发与诊断](/api/engineering/development-console/)
