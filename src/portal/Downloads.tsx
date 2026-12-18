
import { useEffect, useState, useRef, useId } from "react";
import { ArrowUpRight, Download, ChevronDown } from "lucide-react";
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

function PackageOptions({track,source,close,release}:{
  track:Track; release:ReturnType<typeof useRelease>; source:"github"|"mirror"; close:()=>void;
}) {

  const tag = release?.tag ?? snapshots[track];
  const packages = directLinks(track, tag);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return <div data-track={track}>
    {Object.entries(packages).map(([key,links])=>{
      const title = platforms[key as keyof typeof platforms];
      const note = key==="ios" ? "开发版 · 需自行签名侧载" :
        track==="mobile-dev" ? "开发版" : key==="intel"||key==="arm" ? "正式版 · 未签名 DMG" : "正式版";
      return <a key={key} className="package-option" data-mobile-download={track !== "desktop" ? key : undefined} href={mounted ? links[source] : organization.github + "/" + releaseRepo(track) + "/releases"} onClick={close}>
        <span>{title}<small>{tag}</small></span>
        <small>{note} · {source==="github"?"GitHub":"R2 镜像"}</small>
      </a>
    })}
    {release&&!release.verified&&<small className="package-note">{names[track]} 暂未确认最新版本</small>}
  </div>;
}

export function Installer({device}:{device:"desktop"|"mobile"}) {
  const phone=device==="mobile";
  const [source,setSource]=useState<"github"|"mirror">("github");
  const [open,setOpen]=useState(false);
  const [system,setSystem]=useState("");
  const box=useRef<HTMLDivElement>(null);
  const toggle=useRef<HTMLButtonElement>(null);
  const release=useRelease(device);
  const listing=organization.github+"/"+releaseRepo(device);
  const tag=release?.tag??snapshots[device];
  const id=useId();
  useEffect(()=>setSystem(navigator.userAgent),[]);
  useEffect(()=>{
    if(!open)return;
    function outside(event:Event){
      if(!box.current?.contains(event.target as Node))setOpen(false);
    }
    function escape(event:KeyboardEvent){
      if(event.key==="Escape"){setOpen(false);toggle.current?.focus()}
    }
    document.addEventListener("pointerdown",outside);
    document.addEventListener("focusin",outside);
    document.addEventListener("keydown",escape);
    return ()=>{
      document.removeEventListener("pointerdown",outside);
      document.removeEventListener("focusin",outside);
      document.removeEventListener("keydown",escape);
    };
  },[open]);
  const platform=!system ? "" : phone ? (/iPhone|iPad|iPod|Macintosh/.test(system)?"":"android") : /Windows NT/.test(system)?"windows":"";
  const recommended=platform&&directLinks(device,tag)[platform];
  const close=()=>setOpen(false);
  return <div className="product-actions" id="download">
    <div className="download-split" ref={box}>
      {recommended
        ? <a className="download-go" href={recommended[source]} onClick={close}><Download size={17}/>下载 {phone?"Android":"Windows"} 版</a>
        : <button className="download-go" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(!open)}><Download size={17}/>下载 {phone?"Mobile":"Desktop"}</button>}
      <button className="download-more" ref={toggle} aria-label="选择下载来源和安装包" aria-controls={id} aria-expanded={open} onClick={()=>setOpen(!open)}><ChevronDown size={17}/></button>
      <div className="package-menu" hidden={!open} id={id} role="group" aria-label="选择下载来源和安装包">
        <div className="package-sources">{(["github","mirror"] as const).map(key=><button key={key} aria-pressed={source===key} onClick={()=>setSource(key)}>{key==="github"?"GitHub":"R2 镜像"}</button>)}</div>
        <PackageOptions track={device} source={source} close={close} release={release}/>
        {phone&&<DevOptions source={source} close={close}/>}
        <a className="package-all" href={listing+"/releases"}>查看所有版本 <ArrowUpRight size={16}/></a>
      </div>
    </div>
    <a className="portal-link" href={listing}>查看源码 <ArrowUpRight/></a>
    <small>{phone?"Android 正式版 · iOS 测试版":"Windows · macOS"}　{source==="github"?"GitHub":"R2 镜像"}</small>
  </div>;
}

function DevOptions({source,close}:{source:"github"|"mirror";close:()=>void}){
  const release=useRelease("mobile-dev");
  return <PackageOptions track="mobile-dev" source={source} close={close} release={release}/>;
}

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

export function Downloads() {
  return (
    <section className="downloads channel-row" id="download" aria-labelledby="download-title">
      <div>
        <h2 id="download-title">下载 Mira</h2>
        <p>GitHub 按版本提供安装包与发布说明。R2 镜像跟随各平台的最新构建，可能稍晚更新。</p>
        <Link to="/guide/status/changelog/" className="portal-link">查看更新日志 <ArrowUpRight /></Link>
      </div>
      <div>
        <ReleaseGroup track="desktop" />
        <ReleaseGroup track="mobile" />
        <ReleaseGroup track="mobile-dev" />
        <div className="channel-links">
          <a href={organization.github + "/mira-desktop/releases"}>Desktop 全部版本 <ArrowUpRight /></a>
          <a href={organization.github + "/mira-mobile/releases"}>Mobile 全部版本 <ArrowUpRight /></a>
        </div>
      </div>
    </section>
  );
}
