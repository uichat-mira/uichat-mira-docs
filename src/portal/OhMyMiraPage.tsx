import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Devices } from "./Home";

export function OhMyMiraPage() {
  return (
    <main className="portal channel">
      <div className="portal-width">
        <section className="device-lead">
          <div className="lead-pair">
            <div className="device-intro">
              <p className="chapter-name">规划中</p>
              <h1>Oh My Mira!</h1>
              <h2>合上电脑，故事还在继续。</h2>
              <p>我们希望让你的个人智能体常驻云端。无论打开 Mira Desktop、Mira Mobile，还是常用的即时通讯工具，都能找到同一个 Mira，接着做手头的事。</p>
              <div className="portal-actions">
                <Link className="portal-link" to="/guide/status/roadmap/">查看路线图 <ArrowRight /></Link>
              </div>
            </div>
            <Devices eager />
          </div>
        </section>
        <section className="channel-row">
          <div><h2>从一句话到一张海报</h2><p>我们设想的一天</p></div>
          <div>
            <p>傍晚，在电脑上和 Mira 试了几版海报，还是觉得天色太亮。合上电脑去散步，正好碰见了一片漂亮的晚霞。</p>
            <p>你在聊天软件里发去一张照片，补了一句「就用这片天的颜色」。等你打开手机上的 Mira，看到的还是那张海报，落日已经有了新的颜色。</p>
            <p>我们还希望把 Mira 嵌入你常用的第三方应用，让你留在设计工具里，就能和它一起完成最后的调整。</p>
          </div>
        </section>
        <section className="channel-row">
          <div><h2>今天能做什么？</h2></div>
          <div>
            <p>Oh My Mira! 尚未发布。现在，你可以让桌面主机保持在线，用已配对并获准读写的 Mira Mobile 接着聊。开发版里的「云 Pi」通往独立的烤派实验。</p>
            <div className="channel-links">
              <Link to="/guide/configuration/mobile-remote-access/">用手机连接桌面 <ArrowRight /></Link>
              <Link to="/engineering/#cloud-pi">了解烤派 <ArrowRight /></Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
