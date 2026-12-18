import { ChannelArt, Links, Topic } from "./Channel";
import { organization } from "./catalog";

export function CreatePage() {
  const github = organization.github;
  return (
    <main className="portal channel">
      <div className="portal-width">
        <section className="channel-lead">
          <div>
            <h1>创造</h1>
            <p>有些想法只需要一晚的实验。有些长成一件工具，有些写成了文章。这里也留一页给成员们在工作之外的创作。</p>
            <Links items={[["开源技能", "/create/#skills"], ["成员作品", "/create/#independent"], ["读博客", "/blogs/"]]} />
          </div>
          <ChannelArt name="craft" />
        </section>
        <Topic id="lab" title="实验室" subtitle="Hermes 的一晚" links={[
          ["飞书夜测手记", "/blogs/engineering/hermes-feishu-agent-night-test/"],
          ["隔离实验环境", github + "/mira-cloud-infra/tree/prod/labs/hermes"],
        ]}>
          <p>把 Hermes 放进隔离环境，接上飞书，沿着一条实际消息检查智能体如何回应。实验手记保留了当天的条件与观察，便于后来的人复盘。</p>
        </Topic>
        <Topic id="prototypes" title="技术原型" subtitle="把工程信息带进开发工具" links={[
          ["DeepSeek Harness 插件", github + "/mira-dsh-plugin"], ["本机 MCP 实验", github + "/mira-mcp"],
        ]}>
          <p>Mira for DeepSeek Harness 是我们为 DeepSeek Harness 编写的非官方插件原型。它在本机只读地查询任务、PR 和验证结果。另一个 Windows 本机 MCP 实验，探索如何让客户端连接本地端点。</p>
        </Topic>
        <Topic id="research" title="研究与观点" subtitle="应用如何与智能体相连" links={[
          ["读知薇的文章", "/blogs/product-journal/connection-not-orchestration/"],
          ["Mira Platform SDK 草案", github + "/mira-platform-sdk"],
        ]}>
          <p>一篇《连接，而非编排》和一份跨应用 SDK 设计草案，分别从产品与接口的角度讨论同一个问题。两个独立应用共同处理一件事时，应该交换什么，又该各自保留什么？</p>
        </Topic>
        <Topic id="skills" title="开源技能" subtitle="Mira Editorial" links={[
          ["阅读与复用编辑技能", github + "/mira-editorial"],
          ["原作 rednote-writing-skill", "https://github.com/aislinn-yang/rednote-writing-skill"],
        ]}>
          <p>Mira Editorial 在 Aislinn Yang 的 rednote-writing-skill 基础上整理了一套小红书编辑方法。把公开的工程笔记或发版记录写成初稿，保留出处和署名，再由作者核对事实与表达。</p>
        </Topic>
        <Topic id="practice" title="工程实践" subtitle="谁为任务结果负责" links={[
          ["Pi 工程笔记", "/blogs/engineering/pi-notes-04-task-ownership/"],
          ["Agent Core Benchmark", "/guide/benchmark/"], ["走读一次交付", "/engineering/#case"],
        ]}>
          <p>Pi 工程笔记讨论委派之后，谁继续核对结果。公开的 Agent Core Benchmark 保存任务、方法和历史结果。对照当时的测试条件，再判断一条结论能用在哪里。</p>
        </Topic>
        <Topic id="independent" title="成员独立作品" subtitle="两本个人记事簿" links={[
          ["党靖涛的记事本", "https://tomzlab.cn/"], ["摸鱼划水记录", "https://6260381.xyz/"],
        ]}>
          <p>在「党靖涛的记事本」里，Tomz Dang 记录阅读、项目和个人文字。tzt2026 的「摸鱼划水记录」收着生活片段、日常感想与好物。两处都由作者独立维护。</p>
        </Topic>
      </div>
    </main>
  );
}
