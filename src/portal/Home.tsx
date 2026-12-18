import { useRef, useState } from "react";
import { ZoomIn, Laptop, Radio, Monitor, PenLine, Terminal, ScanSearch, GitMerge, Activity, FlaskConical } from "lucide-react";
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
  const [step, setStep] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const images = useHref("/images/portal/");
  const demo = [
    {
      name: "桌面查资料",
      desc: "让 Mira 翻一遍夜测记录。飞书群里最后那条消息，原来是定时任务发的，当时没人再 @ 机器人。",
      art: "night", alt: "深夜的书桌上，电脑屏幕亮着一行实验记录。",
      caption: "夜里 · 核对最后一条消息",
      label: "查看桌面端", url: "/mira/desktop/",
    },
    {
      name: "手机接着问",
      desc: "在路上接着问 Mira，「那晚为什么又拆掉了它？」桌面主机保持在线，用已配对并获准读写的手机就能继续这段对话。",
      art: "journey", alt: "列车掠过海湾，窗边的手机旁挂着一只红纸鹤。",
      caption: "途中 · 追问实验的转折",
      label: "查看手机端", url: "/mira/mobile/",
    },
    {
      name: "回到电脑",
      desc: "手机上的追问还在。和 Mira 一起写下开头，「那天夜里，机器人第一次主动在群里说了话。几个小时后，我们拆掉了它。」",
      art: "draft", alt: "午后的书桌上，钢笔搁在摊开的手稿旁。",
      caption: "午后 · 写下实验手记",
      label: "读这篇实验手记", url: "/blogs/engineering/hermes-feishu-agent-night-test/",
    },
  ];
  const { desc, art, alt, caption, label, url } = demo[step];
  return <section className="home-flagship" id="mira"><div className="portal-width story">
    <div className="storytext">
      <h2 id="home-open-title">一个 Mira，随你而在。</h2>
      <div className="modes">{demo.map(({name},i)=><button key={name} aria-pressed={step===i} onClick={()=>setStep(i)}>{name}</button>)}</div>
      <div aria-live="polite"><p>{desc}</p><Link className="portal-link" to={url}>{label} <ArrowRight/></Link></div>
      <p className="future-note"><Link to="/mira/oh-my-mira/">Oh My Mira!</Link>　规划中 · 让个人智能体在云端常驻。</p>
    </div>
    <figure className="scene">
      <img className="scene-art" src={images + "hermes-" + art + ".webp"} alt={alt} loading="lazy" />
      <figcaption>{caption}<button onClick={()=>dialog.current?.showModal()}>桌面实图 <ZoomIn size={15}/></button></figcaption>
      <dialog ref={dialog} aria-label="Mira Desktop 正式版实图"><button onClick={()=>dialog.current?.close()}>关闭 ×</button><img src={useHref("/images/product/desktop-followup.png")} alt="Mira Desktop 正式版对话截图，左边是会话列表，右边是两轮对话。"/></dialog>
    </figure>
  </div></section>
}

export function Ecosystem() {
  return <section className="portal-width home-directory" id="ecosystem">
    <div className="chapter-heading"><h2>开放生态</h2><Link className="portal-link" to="/ecosystem/">全部项目 <ArrowRight/></Link></div>
    <p>由 UIChat Mira 开发，六个项目各自生长。</p>
    <div className="exhibits">{projects.map((p,i)=><Link key={p.id} className={'exhibit x'+i} to={'/ecosystem/#'+p.id}>
      <ProjectIcon project={p}/><ArrowUpRight size={19}/>
      <h3>{p.name}{i===0?' Cloudpiercer':''}</h3><p>{p.summary}</p>
      {i===0&&<div className="signal" aria-hidden="true"><Laptop/><i/><Radio/><i/><Monitor/></div>}
      {i===1&&<div className="book" aria-hidden="true"><b>Folio</b><i>Notes on publishing</i></div>}
    </Link>)}</div>
  </section>
}

export function Engineering() {
  const stages = [
    [PenLine,"维护者","写下目标","明确要解决的问题，约定怎样才算做好。","standards"],
    [Terminal,"牛马","提交改动","在隔离环境里写代码，交出改动和验证记录。","worker"],
    [ScanSearch,"审查员","找出疑点","只读审查，指出可能出错的地方和复现办法。","review"],
    [GitMerge,"维护者","决定交付","亲自复验，决定退回修改、合并或授权发布。","standards"]
  ] as const;
  return <section className="home-engineering" id="engineering"><div className="portal-width">
    <p className="chapter-name">工程体系</p>
    <div className="chapter-heading"><h2>人和智能体，怎样一起做软件？</h2><Link className="portal-link" to="/engineering/">走进工程现场 <ArrowRight/></Link></div>
    <ol className="process">{stages.map(([Icon,who,title,detail,id])=><li key={title}><Link to={'/engineering/#'+id}><span><Icon size={25}/></span><small>{who}</small><h3>{title}</h3><p>{detail}</p></Link></li>)}</ol>
    <div className="infra"><Link to="/engineering/#control-room"><Activity/>中央厂务室 <span>查看构建与部署</span><ArrowUpRight/></Link>
    <Link to="/engineering/#cloud-pi"><FlaskConical/>烤派 <span>云端智能体实验</span><ArrowUpRight/></Link></div>
    <Link className="caseLink" to="/engineering/#case">交付实录　<span>一次测试通过后，我们为什么还要把侧栏打开再测一遍？</span><ArrowRight size={18}/></Link>
  </div></section>
}

export type RecentPost = Pick<FolioDoc, "path" | "title" | "date" | "group">;

export function Creation({ posts }: { posts: RecentPost[] }) {
  return (
    <section className="portal-width works" id="create">
      <div className="chapter-heading"><h2 id="home-writing-title">创造</h2><Link className="portal-link" to="/create/">实验室与作品集 <ArrowRight/></Link></div>
      <div className="featureRow">
      <Link className="coverStory" to="/blogs/engineering/hermes-feishu-agent-night-test/">
        <img src={useHref('/images/portal/craft-1080.webp')} alt="创作桌上的手稿与工具，实验手记配图" loading="lazy"/>
        <small>实验手记　 /　 Tomz 与 Mira 合写</small>
        <h3>Hermes 的一夜飞书实验 <ArrowUpRight size={21}/></h3>
        <p>机器人终于主动发出了消息。几个小时后，我们却拆掉了它。</p>
      </Link>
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
      </div>
      <div className="indexes">{[["技术原型","prototypes"],["开源技能","skills"],["工程实践","practice"],["研究与观点","research"],["成员独立作品","independent"]].map(([name,id])=><Link key={id} to={"/create/#"+id}>{name} <ArrowUpRight size={15}/></Link>)}</div>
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
