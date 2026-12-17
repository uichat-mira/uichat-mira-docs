import { projects, organization, type Project } from "./catalog";
import { ProjectIcon } from "./Home";
import { Links } from "./Channel";

const details: Record<Project["id"], { status: string; description: string; entry: string }> = {
  cloudpiercer: {
    status: "设备客户端预发布 · 可自行部署",
    description: "在电脑上配对设备，选好允许访问的范围，智能体就能通过 MCP 查找文件。需要运行命令时，还要单独授权终端。",
    entry: "前往穿云",
  },
  folio: {
    status: "已发布 · 本站正在使用",
    description: "把文档和文章写在 Git 仓库里，用 Markdown 一起校对、审阅和发布。你现在看到的文章目录、翻页和站内搜索，都用到了 Folio。",
    entry: "阅读 Folio 文档",
  },
  "who-you": {
    status: "在线服务 · 需连接邮箱",
    description: "从一段对话里查出某封邮件，读原文，起草回信。能否起草和发送取决于邮箱接入、工具权限与确认。登录 Mira ID 后仍需单独授权邮箱。",
    entry: "前往狐邮",
  },
  guanlan: {
    status: "在线服务 · 读写分开授权",
    description: "订阅新闻源，浏览去重后的线索。把值得跟进的条目交给智能体，选好采用或忽略后再写回记录，下一次阅读就能接着筛选。",
    entry: "前往观澜",
  },
  shiyan: {
    status: "已接入 Mira Mobile · 需配置云端",
    description: "打开手机「插件」里的拾言，录下一场会议或一段口述。配置好拾言服务与设备凭据后，交给云端转写和整理，再由你核对定稿。可以独立于桌面使用。",
    entry: "查看拾言项目",
  },
  "mira-id": {
    status: "在线服务 · 账号与设备",
    description: "查看关联的设备，决定哪些应用可以访问哪些服务，也可以撤销授权。模型密钥、桌面设备配对和第三方邮箱授权各自管理。",
    entry: "前往 Mira ID",
  },
};

export function EcosystemPage() {
  return (
    <main className="portal channel">
      <div className="portal-width">
        <section className="channel-lead ecosystem-lead">
          <div>
            <h1>开放生态</h1>
            <p>从发布一篇文章，到整理一段口述，每个项目都从一件具体的事出发。它们由 UIChat Mira 开发，各自独立演进。</p>
          </div>
          <nav aria-label="生态产品">
            {projects.map((project) => (
              <a key={project.id} href={"#" + project.id}>
                <ProjectIcon project={project} />
                {project.name}
              </a>
            ))}
          </nav>
        </section>
        {projects.map((project) => {
          const detail = details[project.id];
          const source = organization.github + "/" + project.repo;
          return (
            <section className="channel-row project-row" key={project.id} id={project.id}>
              <div>
                <ProjectIcon project={project} large />
                <div>
                  <h2>{project.name}</h2>
                  <p>由 UIChat Mira 开发</p>
                </div>
              </div>
              <div>
                <h3>{project.summary}</h3>
                <p>{detail.description}</p>
                <p className="project-status">{detail.status}</p>
                <Links items={[
                  [detail.entry, project.href],
                  source === project.href ? ["下载 Mira Mobile", "/guide/about/mobile/#download"] : ["项目源码", source],
                ]} />
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
