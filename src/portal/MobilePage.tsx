import { ArrowRight } from "lucide-react";
import { Link, useHref } from "react-router-dom";
import { Installer } from "./Downloads";
import { organization } from "./catalog";

export function MobilePage() {
  const art = useHref("/images/portal/mira-mobile-");
  return (
    <main className="portal channel">
      <div className="portal-width">
        <section className="device-lead" id="mobile">
          <div className="lead-pair">
            <div className="device-intro">
              <h1>Mira Mobile</h1>
              <h2>Mira，跟你一起出门。</h2>
              <p>一个突然想到的好标题，可以直接在手机上记下。手机能独立连接模型，也能打开已授权的在线电脑，继续原来的对话。</p>
              <Installer device="mobile" />
            </div>
              <img
                className="portal-art"
                src={art + "1080.webp"}
                srcSet={art + "540.webp 540w, " + art + "1080.webp 1080w"}
                sizes="(max-width: 800px) min(80vw, 312px, 31.5svh), (max-width: 1200px) 39vw, 468px"
                width="1080"
                height="720"
                fetchPriority="high"
                alt="列车窗边，手机里的山间落日与窗外湖山相映，旅行笔记、地图和纸鹤放在一旁。"
              />
          </div>
        </section>
        <section className="channel-row" id="standalone">
          <div><h2>只带手机，也能聊。</h2><p>独立模式</p></div>
          <div>
            <p>打开「设置 → 模型直连」，填写支持 OpenAI 标准协议的 HTTPS 服务地址、模型 ID 和 API Key。保存后点「聊天」，选「本地连接」和刚保存的模型服务。先发一句简短的问题，确认模型能答复。</p>
            <p>会话由手机管理，模型请求直接发给所选服务。你无需启动电脑，但仍需能访问那个模型服务。手机上的新会话和桌面上已有的会话彼此独立。</p>
          </div>
        </section>
        <section className="channel-row" id="desktop-host">
          <div><h2>把电脑上的话接下去。</h2><p>连接 Desktop Host</p></div>
          <div>
            <ol className="instructions">
              <li><strong>在电脑上把半篇稿子发给 Mira。</strong>记下会话标题，保持电脑唤醒、桌面 Mira 运行并联网。输入框里还没发送的内容不会同步。</li>
              <li><strong>选一种连接方式。</strong>直连时，两端加入同一受信的 Tailscale 网络，桌面退出 Mira Cloud 后生成配对码，手机扫码并由桌面批准。通过 Mira Cloud 连接时，两端使用同一账号，确认设备获得授权，桌面在线且 Relay 可达。</li>
              <li><strong>打开原来的那条会话。</strong>在手机会话列表顶部选择「Tailscale 直连」或「Mira Cloud」。多台电脑在线时，云连接默认使用最近上报可用的主机。找到同名对话，确认能看到上次发出的内容再继续。回到电脑时仍可在原会话里查看进展。</li>
            </ol>
            <p>若主机离线、休眠或设备权限被撤销，先恢复连接和授权。中继只负责传输，无法替离线的电脑执行任务。</p>
            <div className="channel-links">
              <Link to="/guide/configuration/mobile-remote-access/">按步骤连接与排障 <ArrowRight /></Link>
              <Link to="/mira/desktop/">了解 Desktop <ArrowRight /></Link>
            </div>
          </div>
        </section>
        <div className="channel-footnote">
          <p>开发版中的「云 Pi」通往<a href={organization.github + "/cloud-pi"}>烤派实验</a>，需要 Mira ID 和相应授权。<Link to="/mira/oh-my-mira/">Oh My Mira!</Link> 仍在规划中。</p>
          <Link to="/guide/status/current/" className="portal-link">核对版本差异 <ArrowRight /></Link>
        </div>
      </div>
    </main>
  );
}
