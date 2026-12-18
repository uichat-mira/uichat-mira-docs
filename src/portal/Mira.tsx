import { useEffect } from "react";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { organization } from "./catalog";
import { Downloads } from "./Downloads";
import { Devices } from "./Home";

export function Mira() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (hash === "#oh-my-mira") navigate("/mira/oh-my-mira/", { replace: true });
  }, [hash, navigate]);

  return (
    <main className="portal channel">
      <div className="portal-width">
        <section className="channel-lead product-lead">
          <div>
            <h1>Mira</h1>
            <h2>从聊天出发，<br />最终回到『接住你』。</h2>
            <p>一个 Mira，多种形态。在桌面整理一篇文章，在手机继续同一段对话。用哪个模型、开放哪些文件和工具，都由你决定。</p>
            <div className="portal-actions">
              <Link className="portal-button" to="#download"><Download /> 下载 Mira</Link>
              <Link className="portal-link" to="/guide/configuration/model-settings/">第一次对话 <ArrowRight /></Link>
            </div>
          </div>
          <Devices eager />
        </section>
        <section className="channel-row" id="desktop">
          <div><h2>Mira Desktop</h2><p>以你的电脑为工作空间</p></div>
          <div>
            <p>把正在写的草稿交给 Mira，先讨论思路，再决定是否让它读取项目文件、调用工具。会话保存在桌面。选择云端模型时，请求内容会送往相应的服务。</p>
            <p>第一次使用正式版，在「设置 → 模型设置」选好主模型。新建对话，把输入区的「Agent」切到「兼容 Chat」，试着发一句「请只回复 OK」。</p>
            <div className="channel-links">
              <Link to="/mira/desktop/">探索 Mira Desktop <ArrowRight /></Link>
              <Link to="/guide/product/workspace/">对话工作区 <ArrowRight /></Link>
              <Link to="/guide/configuration/tools/">工具与权限 <ArrowRight /></Link>
              <a href={organization.github + "/mira-desktop"}>Desktop 源码 <ArrowUpRight /></a>
            </div>
          </div>
        </section>
        <section className="channel-row" id="mobile">
          <div><h2>Mira Mobile</h2><p>独立对话，也能接回桌面</p></div>
          <div>
            <p>在手机上直接配置模型，电脑关机也能聊。要接着改电脑里的草稿，就让 Desktop Host 保持运行，授权手机连接，在会话列表切到桌面连接，确认是原来的对话再继续。</p>
            <div className="channel-links">
              <Link to="/mira/mobile/">探索 Mira Mobile <ArrowRight /></Link>
              <Link to="/guide/configuration/mobile-remote-access/">连接桌面 <ArrowRight /></Link>
            </div>
          </div>
        </section>
        <section className="channel-row" id="oh-my-mira">
          <div><h2>Oh My Mira!</h2><p>规划中</p></div>
          <div>
            <p>让个人智能体常驻云端，在桌面、手机和常用的聊天工具里接续同一件事。</p>
            <div className="channel-links">
              <Link to="/mira/oh-my-mira/">探索 Oh My Mira! <ArrowRight /></Link>
            </div>
          </div>
        </section>
        <Downloads />
      </div>
    </main>
  );
}
