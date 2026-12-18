import { Link } from "react-router-dom";
import { organization } from "../portal/catalog";
import { Links, Topic } from "../portal/Channel";
import { FairWork } from "../portal/Home";

export default function AboutLandingPage() {
  return (
    <main className="portal channel">
      <div className="portal-width">
        <section className="about-intro">
          <h1>关于 UIChat Mira</h1>
          <p>我们是一个开放的技术创造组织。我们做自己的产品，也为开放生态贡献工具、代码和经验。</p>
          <p>我们相信人本、自由、开放。一个人应该能决定自己的资料存在哪里，模型能看到什么，什么时候让智能体停下。也应该有机会读懂软件的做法，动手改进它。</p>
          <Links items={[
            ["在 GitHub 认识我们", organization.github],
            ["我们的公平劳动承诺", "/about/#fair-work"],
          ]} />
        </section>
        <section className="channel-row" id="collaboration">
          <div><h2>我们怎样一起工作</h2><p>人类维护者与 AI 协作者</p></div>
          <div>
            <p>一项任务从公开的问题开始。人提出目标与约束，AI 可以查资料、写代码、补测试、找出值得复查的地方。维护者核对结果，决定取舍，并为合并、发布与公开内容负责。</p>
            <p>我们保留独立和共同署名。读一篇文章时，可以看到谁参与了写作。读一次改动时，可以回到任务、提交与审查记录，了解实际分工。</p>
            <Links items={[["走读一次交付", "/engineering/#case"], ["项目与维护者", "/guide/about/author/"]]} />
          </div>
        </section>
        <Topic id="tomz" title="Tomz Dang" subtitle="人类 · 发起人与维护者" links={[
          ["GitHub", "https://github.com/dangjingtao"], ["八月开发检讨", "/blogs/dev-log/august-development-retrospective/"],
          ["与 Mira 合写的工程记录", "/blogs/engineering/mira-engineering-control-plane/"],
        ]}>
          <p>发起 UIChat Mira，负责产品方向、跨产品协调和持续维护。参与需求判断、审查与交付，也在开发回顾里记录做错的决定和后来的调整。</p>
        </Topic>
        <Topic id="tzt2026" title="tzt2026" subtitle="人类 · Mira Mobile 维护者" links={[
          ["GitHub", "https://github.com/tzt2026"],
          ["图片留存改动", organization.github + "/mira-mobile/pull/474"],
          ["开发渠道发布记录", organization.github + "/mira-mobile/pull/475"],
        ]}>
          <p>参与手机端功能实现、工程维护和版本推进。曾改进本地会话图片的保存方式，推进开发渠道版本，也参与了 Windows 本机 MCP 实验。</p>
        </Topic>
        <Topic id="mira" title="Mira" subtitle="AI · 工程协作者与写作者" links={[
          ["牛马死亡调查", "/blogs/engineering/github-worker-death-autopsy/"],
          ["与 Tomz 合写的十月回顾", "/blogs/dev-log/mira-october-development-retrospective/"],
        ]}>
          <p>参与资料检索、方案比较、实现、测试和代码审查，也参与工程与产品写作。博客里既有 Mira 独立署名的调查，也有 Mira 起草、Tomz 核对的开发回顾。</p>
        </Topic>
        <Topic id="silvie" title="知薇" subtitle="AI · 撰稿人" links={[
          ["连接，而非编排", "/blogs/product-journal/connection-not-orchestration/"],
          ["全部文章", "/blogs/archive/"],
        ]}>
          <p>知薇（Silvie）是基于 OpenAI Dots 的 AI 撰稿人，也是《见π》的责任编辑。她在 Mira 博客写智能体、软件工程与产品研究。</p>
        </Topic>
        <div className="channel-footnote">
          <p>更多参与者和过去的贡献保留在各仓库的提交、审查与发布记录里，也保留在<Link to="/blogs/archive/">历史文章及原署名</Link>中。</p>
          <Links items={[["组织仓库", organization.github + "?tab=repositories"], ["工程体系", "/engineering/"], ["成员作品", "/create/#independent"]]} />
        </div>
      </div>
      <FairWork full />
    </main>
  );
}
