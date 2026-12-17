import { useEffect, useState } from "react";
import { ArrowUpRight, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { directLinks, parseRelease, platforms, releaseRepo, snapshots, type Track } from "./releases";
import { organization } from "./catalog";

function useRelease(track: Track) {
  const [release, setRelease] = useState<{ tag: string; verified: boolean }>();
  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 6000);
    let ignore = false;
    const endpoint = track === "mobile-dev" ? "?per_page=20" : "/latest";
    async function refresh() {
      let tag: string | undefined;
      try {
        const url = "https://api.github.com/repos/uichat-mira/" + releaseRepo(track) + "/releases" + endpoint;
        const response = await fetch(url, { signal: controller.signal, credentials: "omit" });
        if (response.ok) tag = parseRelease(track, await response.json());
      } catch {
        // Keep the known release when GitHub cannot be reached.
      } finally {
        window.clearTimeout(timeout);
        if (!ignore) setRelease({ tag: tag ?? snapshots[track], verified: Boolean(tag) });
      }
    }
    void refresh();
    return () => {
      ignore = true;
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [track]);
  return release;
}

const names = {
  desktop: "Desktop 正式版",
  mobile: "Mobile 正式版",
  "mobile-dev": "Mobile 开发版",
};

function ReleaseGroup({ track }: { track: Track }) {
  const release = useRelease(track);
  const tag = release?.tag ?? snapshots[track];
  const listing = organization.github + "/" + releaseRepo(track) + "/releases";
  const releasePage = listing + "/tag/" + tag;
  const files = directLinks(track, tag);
  return (
    <div className="release-group" data-track={track}>
      <h3>
        {names[track]} <a href={releasePage}>{tag} <ArrowUpRight size={14} /></a>
        {release && !release.verified && <small role="status">暂未确认最新版本</small>}
      </h3>
      <ul>
        {Object.entries(files).map(([key, links]) => {
          const name = platforms[key as keyof typeof platforms];
          return (
            <li key={key}>
              <span>{name}</span>
              <div>
                <a href={release ? links.github : releasePage}
                  data-mobile-download={track !== "desktop" ? key : undefined}
                  aria-label={"GitHub " + names[track] + " " + name + (release ? " 下载" : " 发行页")}>
                  {release ? <Download size={15} /> : <ArrowUpRight size={15} />} GitHub
                </a>
                {release && <a href={links.mirror} aria-label={"R2 镜像 " + names[track] + " " + name}>R2 镜像</a>}
              </div>
            </li>
          );
        })}
      </ul>
      {track === "desktop" && <p>macOS 的两个 DMG 均为未签名兼容包。请核对芯片和来源后再安装。</p>}
      {track === "mobile-dev" && <p>开发构建会滚动更新。这里的 iOS 真机测试包未签名，需<a href={organization.github + "/mira-mobile/blob/dev/docs/ios-free-sideload-windows.md"}>自行签名并侧载</a>。</p>}
    </div>
  );
}

export function Downloads({ mobileOnly = false }: { mobileOnly?: boolean }) {
  return (
    <section className="downloads channel-row" id="download" aria-labelledby="download-title">
      <div>
        <h2 id="download-title">{mobileOnly ? "下载 Mira Mobile" : "下载 Mira"}</h2>
        <p>GitHub 按版本提供安装包与发布说明。R2 镜像跟随各平台的最新构建，可能稍晚更新。</p>
        <Link to="/guide/status/changelog/" className="portal-link">查看更新日志 <ArrowUpRight /></Link>
      </div>
      <div>
        {!mobileOnly && <ReleaseGroup track="desktop" />}
        <ReleaseGroup track="mobile" />
        <ReleaseGroup track="mobile-dev" />
        <div className="channel-links">
          {!mobileOnly && <a href={organization.github + "/mira-desktop/releases"}>Desktop 全部版本 <ArrowUpRight /></a>}
          <a href={organization.github + "/mira-mobile/releases"}>Mobile 全部版本 <ArrowUpRight /></a>
        </div>
      </div>
    </section>
  );
}
