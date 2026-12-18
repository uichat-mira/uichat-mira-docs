# 官网下载入口核验

2026-12-17 19:24 UTC，核对 [dev 源文件](https://github.com/uichat-mira/uichat-mira-docs/blob/906bef235d43613c7df23ff18656ce8a99d8fbf4/src/components/ReleaseDownloadEnhancer.tsx) 与 [prod 源文件](https://github.com/uichat-mira/uichat-mira-docs/blob/4770b269b13881d1e9a9ce90533677dfb68f18bc/src/components/ReleaseDownloadEnhancer.tsx)。二者的 Git blob 同为 `b0ad095060d0a59af658fdbebb5847f610b5075e`。原站有 GitHub 和 R2 两种来源，桌面缺 Apple Silicon，手机只选开发渠道且界面去掉了标签的 `-dev`，手机页运行时只写入 R2。现有[门户](../../src/portal/Downloads.tsx)在静态 HTML 保留版本说明和发布页。脚本启用后按[发布资产规则](../../src/portal/releases.ts)匹配渠道、名称、上传状态和非零体积。失败时保留已核验快照和版本入口，并标明无法确认最新版本。

## 可用安装包

这 6 份安装包的 12 条直链均实测 HEAD 最终返回 200，GET `Range: bytes=0-0` 返回 206 和一个字节，`Content-Range` 总量与 GitHub Release 记录一致。首次检查验证网络响应，随后完成了整包比对。未安装软件或复核数字签名。

| 平台 | GitHub 版本 | 字节数 | 版本直链 | 最新镜像 |
| --- | --- | ---: | --- | --- |
| Windows Electron 安装版 | [v0.107.1](https://github.com/uichat-mira/mira-desktop/releases/tag/v0.107.1) | 433,151,855 | [GitHub](https://github.com/uichat-mira/mira-desktop/releases/download/v0.107.1/electron_UIChat_Mira_Setup_0.107.1.exe) | [R2](https://assets.tomz.io/mira/latest/electron_UIChat_Mira_Setup_0.107.1.exe) |
| macOS Apple Silicon 未签名 DMG | [v0.107.1](https://github.com/uichat-mira/mira-desktop/releases/tag/v0.107.1) | 418,825,259 | [GitHub](https://github.com/uichat-mira/mira-desktop/releases/download/v0.107.1/macos-arm64_UIChat.Mira-0.107.1-arm64.dmg) | [R2](https://assets.tomz.io/mira/macos-arm64/latest/macos-arm64_UIChat%20Mira-0.107.1-arm64.dmg) |
| macOS Intel 未签名 DMG | [v0.107.1](https://github.com/uichat-mira/mira-desktop/releases/tag/v0.107.1) | 424,654,140 | [GitHub](https://github.com/uichat-mira/mira-desktop/releases/download/v0.107.1/macos-intel_UIChat.Mira-0.107.1.dmg) | [R2](https://assets.tomz.io/mira/macos-intel/latest/macos-intel_UIChat%20Mira-0.107.1.dmg) |
| Android 已签名 APK | [v0.5.2](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.2) | 42,534,079 | [GitHub](https://github.com/uichat-mira/mira-mobile/releases/download/v0.5.2/uichat-mira-mobile-release.apk) | [R2](https://assets.tomz.io/mira/mobile/prod/latest/uichat-mira-mobile-release.apk) |
| iOS 真机未签名测试 IPA | [v0.5.8-dev](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.8-dev) | 13,993,896 | [GitHub](https://github.com/uichat-mira/mira-mobile/releases/download/v0.5.8-dev/uichat-mira-mobile-ios-unsigned-device.ipa) | [R2](https://assets.tomz.io/mira/mobile/dev/latest/uichat-mira-mobile-ios-unsigned-device.ipa) |
| Android 已签名 APK | [v0.5.8-dev](https://github.com/uichat-mira/mira-mobile/releases/tag/v0.5.8-dev) | 43,056,320 | [GitHub](https://github.com/uichat-mira/mira-mobile/releases/download/v0.5.8-dev/uichat-mira-mobile-release.apk) | [R2](https://assets.tomz.io/mira/mobile/dev/latest/uichat-mira-mobile-release.apk) |

- Windows 的公开文件名用下划线，与 GitHub 完全一致。macOS 的 R2 文件名保留原始空格，URL 写成 `UIChat%20Mira`，GitHub 则规范化为 `UIChat.Mira`。Apple Silicon 后缀为 `-arm64.dmg`。两份 DMG 虽然附在正式标签下，均为未签名兼容包。[标签构建说明](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/docs/build/README.md#L91-L110) · [产物映射检查](https://github.com/uichat-mira/mira-desktop/blob/v0.107.1/scripts/release/verify-release-mirror.mjs) · [真实发布](https://github.com/uichat-mira/mira-desktop/actions/runs/45803121927)。
- Desktop R2 仅保留各平台最新目录，发新版可能清除旧文件。优先将同一个 GitHub Release 的标签、资产名和直链一起更新。读取失败、限流、断网时仍保留可见的直链和[最新正式版](https://github.com/uichat-mira/mira-desktop/releases/latest)及[所有版本](https://github.com/uichat-mira/mira-desktop/releases)。勿把动态 latest 页面写成带旧版本文件名的 latest/download。Tauri、源代码和 .blockmap 均不作为安装选项。
- Android 正式版另有[固定 R2 直链](https://assets.tomz.io/mira/mobile/prod/releases/0.5.2/uichat-mira-mobile-release.apk)与[对应 SHA-256](https://assets.tomz.io/mira/mobile/prod/releases/0.5.2/uichat-mira-mobile-release.apk.sha256)，这条路径与 GitHub、R2 prod/latest 的大小和公布摘要一致。版本不绑定时可以使用 [GitHub 最新正式 APK](https://github.com/uichat-mira/mira-mobile/releases/latest/download/uichat-mira-mobile-release.apk)（302 → 302 → 200），或[最新正式版页面](https://github.com/uichat-mira/mira-mobile/releases/latest)。[生产发布](https://github.com/uichat-mira/mira-mobile/actions/runs/46577099400) · [生产 R2](https://github.com/uichat-mira/mira-mobile/actions/runs/46577099365)。
- Android 开发版同样选已签名的 `-release.apk`。`-dev.apk` 仅供调试。iOS 仅有开发版未签名 arm64 真机 IPA，下载后需要个人签名和侧载，不能点开即装。可附 [Windows 自签说明](https://github.com/uichat-mira/mira-mobile/blob/dev/docs/ios-free-sideload-windows.md)。模拟器压缩包不能在 iPhone 安装。正式 v0.5.2 没有 IPA，iOS 回退应指向[所有发布](https://github.com/uichat-mira/mira-mobile/releases)或包含 IPA 的具体预发布。
- R2 的 IPA 在实测响应中没有 `Content-Type` 和 `Content-Disposition`，GitHub 有 attachment 提示。页面先给出 GitHub，R2 为可选镜像。浏览器跨源链接直接用锚点，不依赖 `download` 属性强制下载。无需在登录态或网页端读取安装包正文。

## Mobile 开发渠道的版本差异

1. [Mobile CI 49101648779](https://github.com/uichat-mira/mira-mobile/actions/runs/49101648779) 以 `04f3067784d9aa1d00c6471de13f62c4f113be62` 更新了 GitHub v0.5.8-dev 与 R2 `mobile/dev/latest/`。开发标签会滚动，Release 页的初始创建时间或 `target_commitish` 可能较早。2026-12-13 更新的 APK 为 43,056,320 字节，两个渠道的校验文件和 GitHub digest 均为 `b0197c68…`。
2. 同名 [R2 dev latest.json](https://assets.tomz.io/mira/mobile/dev/latest/latest.json) 仍指向 12 月 12 日[较早提交](https://github.com/uichat-mira/mira-mobile/actions/runs/48962099585) `e5b939bfa3c05b4d887da7cf7b30f38bf9e3d0c7`。其 `dev/releases/0.5.8/` APK 为 43,029,708 字节，摘要为 `b3f13cff81916b020604dff0085b0a18c3feb35caf61965207aa1bf9f58c6d61`。新提交的 [R2 Release Truth 日志](https://github.com/uichat-mira/mira-mobile/actions/runs/49101648760/job/151040903095) 明确记录相同版本存在不同字节，拒绝覆盖。
3. 门户使用表中 GitHub 与 R2 **dev/latest** 的同批文件。不可将 **dev/releases/0.5.8** 或 **dev/latest/latest.json** 作为该批次的回退或校验源。官网端规避这条回退路径，上游发布流程待 Mobile 维护者处理。[两套发布逻辑](https://github.com/uichat-mira/mira-mobile/blob/04f3067784d9aa1d00c6471de13f62c4f113be62/.github/workflows/mobile-ci.yml#L510-L694) · [不可变版本检查](https://github.com/uichat-mira/mira-mobile/blob/04f3067784d9aa1d00c6471de13f62c4f113be62/scripts/publish-r2-release-truth.sh#L101-L127)。

## HTTP 与校验细节

- 主站与 Pages 各自的 `Origin` 请求 [Desktop 最新](https://api.github.com/repos/uichat-mira/mira-desktop/releases/latest)、[Mobile 最新](https://api.github.com/repos/uichat-mira/mira-mobile/releases/latest)、[Mobile 列表](https://api.github.com/repos/uichat-mira/mira-mobile/releases?per_page=20) 均返回 200 和 `Access-Control-Allow-Origin: *`，匿名访问仍有速率限制。R2 清单、R2 安装包与 GitHub 跳转后的安装包均未见该头。只把 API 作为增量更新选项。安装包和镜像用普通链接，避免将跨域 fetch 失败误判为文件丢失。
- 共 66 组请求，32 组 HEAD 最终 200，20 组清单、校验文件或 API 读取最终 200，14 组单字节 GET 最终 206（六份主包双源、两份 Android 版本化镜像）。另核对了 3 份 blockmap、Android 调试 APK、iOS 模拟器 ZIP 等同批资产的 HEAD。八份来自 GitHub 与 R2 的移动端校验文件内容与 GitHub 公布值相符，两个版本化校验文件与各自清单相符。唯一跨渠道差异如上。
- 2026-12-17 21:03 UTC 再次探测清单与网络响应，仍只有上述开发版的跨渠道差异。21:17 至 21:25 UTC 另用 HTTPS 逐份流式读取六份安装包的十二条官网直链，合计 2,752,431,098 字节。分别计算的 SHA-256 与下表 GitHub 公布的 `digest` 全部一致。第十三次读取专门核对官网没有引用的 R2 `dev/releases/0.5.8/`，实算摘要与较早提交一致，仍与最新包不同。[逐文件字节数、SHA-256 与请求时间](verification/packages.csv)。
- 候选首页进入旗舰后可选全量平台，手机专题仅列手机渠道。另在两端直接打开下载区，实际发出的五次公开 Release 接口请求返回 200，渲染的链接和版本与清单一致。断网路径则显示「暂未确认最新版本」。[浏览器实测](verification/releases.json)。没有保存或执行安装包，文件一致性不证明厂商签名或安装可用性。未进行官网生产烟测。

| 版本 | 公布的 SHA-256 |
| --- | --- |
| Windows Electron 安装版 v0.107.1 | `2ff04f58a270f3fe1d4310e97f4c519a550fa504b8cafe45c24e04da68c8e05c` |
| macOS Apple Silicon 未签名 DMG v0.107.1 | `d6e031be8d49174d32b1edd74c00013ed5d9943f3830b71177ebd6c8b749438d` |
| macOS Intel 未签名 DMG v0.107.1 | `5b796a85584ce343ae215cc03c16a2b55cb9379cb2f78b890cba5441d1119d45` |
| Android 已签名 APK v0.5.2 | `85fbc4bbf44cf79075dc23e00961377a7bd86ea71d47b85e845e6e6d7677e198` |
| iOS 真机未签名测试 IPA v0.5.8-dev | `daaf375ef41a9bf6cacbbca617dcbe70af755382b4a8776a70180ca1bde5a0fa` |
| Android 已签名 APK v0.5.8-dev | `b0197c6809b2eac9195a423ce3e63abeb1153ceb26545df99228fa677d0da243` |

## 复核方法

用 `pnpm run verify:folio` 执行[下载入口测试](../../scripts/downloads.test.mjs)。实网复验可针对表中每个目标执行以下只读检查，核对最终状态、范围总长度、发布时间和发布页 SHA-256。镜像为滚动地址，引用本表时须保留核验日期。

```sh
curl --silent --show-error --head --location "$url"
curl --silent --show-error --location --range 0-0 --max-filesize 1 --dump-header - --output /dev/null "$url"
```
