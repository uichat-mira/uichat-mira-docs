// Last verified GitHub tags. These remain a usable fallback if anonymous
// requests are offline or rate limited. Only release pages ship in static HTML.
export const snapshots = {
  desktop: "v0.107.1",
  mobile: "v0.5.2",
  "mobile-dev": "v0.5.8-dev",
} as const;

export type Track = keyof typeof snapshots;
export const platforms = {
  windows: "Windows · EXE",
  arm: "macOS · Apple Silicon",
  intel: "macOS · Intel",
  android: "Android · 签名 APK",
  ios: "iOS · 未签名 IPA",
};

type Platform = keyof typeof platforms;
const apk = "uichat-mira-mobile-release.apk";
const ipa = "uichat-mira-mobile-ios-unsigned-device.ipa";

export function releaseRepo(track: Track) {
  return track === "desktop" ? "mira-desktop" : "mira-mobile";
}

export function assetNames(track: Track, tag: string): Partial<Record<Platform, string>> {
  const version = tag.slice(1);
  switch (track) {
    case "desktop": return {
      windows: "electron_UIChat_Mira_Setup_" + version + ".exe",
      arm: "macos-arm64_UIChat.Mira-" + version + "-arm64.dmg",
      intel: "macos-intel_UIChat.Mira-" + version + ".dmg",
    };
    case "mobile": return { android: apk };
    case "mobile-dev": return { android: apk, ios: ipa };
  }
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object";
}

export function parseRelease(track: Track, json: unknown): string | undefined {
  const dev = track === "mobile-dev";
  const candidates = dev ? (Array.isArray(json) ? json : []) : [json];
  for (const item of candidates) {
    if (!record(item) || item.draft !== false || item.prerelease !== dev) continue;
    const tag = item.tag_name;
    if (typeof tag !== "string" || !/^v\d+\.\d+\.\d+(-dev)?$/.test(tag) || tag.endsWith("-dev") !== dev) continue;
    // Don't describe an older prerelease as current during an upload.
    if (!Array.isArray(item.assets)) return;
    const assets = new Set(item.assets.filter(record)
      .filter((file) => file.state === "uploaded" && typeof file.size === "number" && file.size > 0)
      .map((file) => file.name));
    return Object.values(assetNames(track, tag)).every((name) => assets.has(name)) ? tag : undefined;
  }
}

// Only construct URLs for the known repositories and matching file names.
// GitHub normalizes spaces in macOS filenames to dots. R2 keeps spaces.
export function directLinks(track: Track, tag: string) {
  const folder = track === "mobile-dev" ? "mobile/dev/" : track === "mobile" ? "mobile/prod/" : "";
  const github = "https://github.com/uichat-mira/" + releaseRepo(track) + "/releases/download/" + tag + "/";
  const mirror = "https://assets.tomz.io/mira/" + folder;
  return Object.fromEntries(Object.entries(assetNames(track, tag)).map(([key, name]) => {
    const prefix = key === "arm" ? "macos-arm64/" : key === "intel" ? "macos-intel/" : "";
    return [key, {
      github: github + name,
      mirror: mirror + prefix + "latest/" + encodeURIComponent(name.replace("UIChat.Mira", "UIChat Mira")),
    }];
  }));
}
