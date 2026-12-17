export const mobileLandingMeta = {
  path: "/guide/about/mobile",
  title: "Mira Mobile",
  description: "在手机上独立使用模型，或经授权连接在线的 Desktop Host，继续原来的会话。查看 Android 正式版与 iOS 测试包。",
  group: "认识 Mira",
  order: 4,
  root: "guide",
  directory: "about",
} as const;

export const mobileLandingSearchText = [
  mobileLandingMeta.description,
  "Mira Mobile Android APK iOS IPA 签名 下载",
  "模型直连 独立模式 接入商 Provider Desktop Host 远程连接 扫码配对 Tailscale Mira Cloud Relay",
].join("\n");
