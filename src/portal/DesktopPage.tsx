import { ArrowRight } from "lucide-react";
import { Link, useHref } from "react-router-dom";
import { Installer } from "./Downloads";

export function DesktopPage() {
  const art = useHref("/images/portal/mira-desktop-");
  return (
    <main className="portal channel">
      <div className="portal-width">
        <section className="device-lead" id="desktop">
          <div className="lead-pair">
            <div className="device-intro">
              <h1>Mira Desktop</h1>
              <h2>让想法在桌面上成形。</h2>
              <p>打开工作区，和 Mira 一起查资料、读文件、整理手稿。你选择模型，也决定它能用哪些工具。</p>
              <Installer device="desktop" />
            </div>
              <img
                className="portal-art"
                src={art + "1080.webp"}
                srcSet={art + "540.webp 540w, " + art + "1080.webp 1080w"}
                sizes="(max-width: 800px) min(80vw, 312px, 31.5svh), (max-width: 1200px) 39vw, 468px"
                width="1080"
                height="720"
                fetchPriority="high"
                alt="书桌上的笔记本电脑显示山间落日，旁边是批注过的手稿、银杏枝和停在书上的纸鹤。"
              />
          </div>
        </section>
        <section className="channel-row">
          <div><h2>从第一次对话开始。</h2><p>模型与工作区</p></div>
          <div>
            <p>在「设置 → 模型设置」里选好主模型，新建对话。首次使用正式版时，可把输入区的「Agent」切到「兼容 Chat」，先试着问一个问题。</p>
            <p>会话保存在电脑上。选择云端模型时，请求内容会发往你选定的服务。</p>
            <div className="channel-links">
              <Link to="/guide/configuration/model-settings/">配置模型 <ArrowRight/></Link>
              <Link to="/guide/product/workspace/">对话工作区 <ArrowRight/></Link>
              <Link to="/guide/configuration/tools/">工具与权限 <ArrowRight/></Link>
            </div>
          </div>
        </section>
        <section className="channel-row"><div><h2>离开书桌，继续聊。</h2></div><div><p>保持电脑在线，批准手机连接后，就能在手机上打开原来的桌面会话。</p><div className="channel-links"><Link to="/guide/configuration/mobile-remote-access/">连接与排障 <ArrowRight/></Link></div></div></section>
      </div>
    </main>
  );
}
