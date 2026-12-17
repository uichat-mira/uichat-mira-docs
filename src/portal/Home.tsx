import type { FolioDoc } from "@uichat-mira/folio";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link, useHref } from "react-router-dom";
import { canonicalRoutePath } from "../content/document-links";
import { organization, projects, type Project } from "./catalog";

export function Studio() {
  const images = useHref("/images/portal/");
  return (
    <img
      className="portal-art"
      src={images + "studio-720.webp"}
      srcSet={images + "studio-720.webp 720w, " + images + "studio-1440.webp 1440w"}
      sizes="(max-width: 760px) 92vw, (max-width: 1320px) 50vw, 660px"
      alt="窗边的书桌上，手稿里的山与落日也出现在屏幕上，台灯旁放着画笔、色样和一杯咖啡。"
      width="1440"
      height="960"
      fetchPriority="high"
    />
  );
}

export function Devices({ eager = false }: { eager?: boolean }) {
  const images = useHref("/images/portal/");
  return (
    <img
      className="portal-art"
      src={images + "devices-600.webp"}
      srcSet={images + "devices-600.webp 600w, " + images + "devices-1200.webp 1200w"}
      sizes="(max-width: 760px) 88vw, (max-width: 1280px) 44vw, 560px"
      alt="一张落日海报和围绕它的对话，同时出现在电脑和手机上。界面为示意图。"
      width="1200"
      height="800"
      loading={eager ? "eager" : "lazy"}
    />
  );
}

export function ProjectIcon({ project, large = false }: { project: Project; large?: boolean }) {
  const folder = useHref("/images/ecosystem/");
  const icon = project.id === "cloudpiercer" && !large ? "cloudpiercer-small.png" : project.icon;
  return (
    <span className={"project-icon icon-" + project.id} aria-hidden="true">
      <img src={folder + icon} alt="" width={large ? 72 : 32} height={large ? 72 : 32} loading="lazy" />
    </span>
  );
}

export function FairWork({ full = false }: { full?: boolean }) {
  return (
    <section className="fair-work" id="fair-work">
      <div className="portal-width">
        <h2 id="home-values-title" lang="en">People are not infrastructure.</h2>
        <p>人不是基础设施。</p>
        <p>{full
          ? "我们反对强迫加班、拒付依法应付的加班费，以及对维护合法权益的劳动者施加报复。开放源代码，也要尊重贡献者选择何时参与、何时休息的自由。"
          : "我们反对 996 和强迫加班。每个创造者都有权休息，也有权决定自己的时间如何度过。"}</p>
        {full
          ? <a className="portal-link" href={organization.fairWork}>阅读公平劳动声明全文 <ArrowUpRight /></a>
          : <Link className="portal-link" to="/about/#fair-work">了解我们的公平劳动承诺 <ArrowRight /></Link>}
      </div>
    </section>
  );
}

export function Philosophy() {
  return (
    <section className="portal-width home-intro" id="philosophy">
      <div>
        <h1>愿技术的进步，<br />成为人的<em>自由</em>。</h1>
        <p>UIChat Mira 是一个开放的技术创造组织。<br className="wide-break" />我们打造个人智能体 Mira，也为社区做开源工具。</p>
        <div className="portal-actions">
          <Link className="portal-button" to="/mira/">探索 Mira <ArrowRight /></Link>
          <Link className="portal-link" to="/about/">了解我们 <ArrowRight /></Link>
        </div>
      </div>
      <Studio />
    </section>
  );
}

export function Flagship() {
  return (
    <section className="home-flagship" id="mira">
      <div className="portal-width portal-spread">
        <Devices />
        <div className="portal-copy">
          <p className="chapter-name" id="home-open-title">Mira</p>
          <h2>从聊天出发，<br />最终回到『接住你』。</h2>
          <p>在电脑上和 Mira 讨论一份手稿。出门后，只要桌面主机在线、手机已连接，就能打开原来的对话，接着改那一段。</p>
          <div className="portal-actions">
            <Link className="portal-link" to="/mira/#desktop">Mira Desktop <ArrowRight /></Link>
            <Link className="portal-link" to="/guide/about/mobile/">Mira Mobile <ArrowRight /></Link>
          </div>
          <p className="future-note"><Link to="/mira/#oh-my-mira">Oh My Mira!</Link> 是我们规划中的云端常驻个人智能体。</p>
        </div>
      </div>
    </section>
  );
}

export function Ecosystem() {
  return (
    <section className="portal-width home-directory" id="ecosystem">
      <div className="chapter-heading">
        <h2>开放生态</h2>
        <Link className="portal-link" to="/ecosystem/">认识六个项目 <ArrowRight /></Link>
      </div>
      <p>这些工具由 UIChat Mira 开发，各自独立成长。</p>
      <ul className="project-index">
        {projects.map((project) => (
          <li key={project.id}>
            <Link to={"/ecosystem/#" + project.id}>
              <ProjectIcon project={project} />
              <div><h3>{project.name}</h3><p>{project.summary}</p></div>
              <ArrowRight className="row-arrow" size={18} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Engineering() {
  return (
    <section className="home-engineering" id="engineering">
      <div className="portal-width portal-spread">
        <div className="portal-copy">
          <p className="chapter-name">工程体系</p>
          <h2>换了账号，<br className="wide-break" />侧栏会跟着更新吗？</h2>
          <p>测试通过了，维护者却发现，测试里多了一次用户不会做的刷新。跟着 Mira Mobile 的这次改动，看看人和 AI 如何一起交付软件。</p>
          <Link className="portal-link" to="/engineering/#case">走读整次交付 <ArrowRight /></Link>
        </div>
        <ol className="case-steps">
          <li><strong>提出与施工</strong><span>牛马接下 Mobile #366</span></li>
          <li><strong>验证与审查</strong><span>代码通过，测试留下疑问</span></li>
          <li><strong>返工与复验</strong><span>让侧栏一直开着再测一次</span></li>
          <li><strong>决定与交付</strong><span>从 PR #367 追到 Android 安装包</span></li>
        </ol>
      </div>
    </section>
  );
}

export type RecentPost = Pick<FolioDoc, "path" | "title" | "date" | "group">;

export function Creation({ posts }: { posts: RecentPost[] }) {
  return (
    <section className="portal-width home-creation" id="create">
      <div className="portal-copy">
        <h2 id="home-writing-title">创造</h2>
        <p>实验室里的原型、可以复用的开源技能，还有成员们独立完成的作品。我们把过程也写了下来。</p>
        <Link className="portal-link" to="/create/">走进实验室与作品集 <ArrowRight /></Link>
      </div>
      <div className="latest-writing">
        <div className="chapter-heading">
          <h3>最近的文章</h3>
          <Link className="portal-link" to="/blogs/">博客 <ArrowRight /></Link>
        </div>
        <ul>
          {posts.map((post) => (
            <li key={post.path}>
              <Link to={canonicalRoutePath(post.path)}>
                <span>{post.group}　{post.date}</span>
                <strong>{post.title}</strong>
              </Link>
            </li>
          ))}
        </ul>
        <Link className="portal-link" id="home-now-title" to="/guide/status/current/">查看产品现状 <ArrowRight /></Link>
      </div>
    </section>
  );
}

export function Home({ posts }: { posts: RecentPost[] }) {
  return (
    <main className="portal">
      <Philosophy />
      <Flagship />
      <Ecosystem />
      <Engineering />
      <Creation posts={posts} />
      <FairWork />
    </main>
  );
}
