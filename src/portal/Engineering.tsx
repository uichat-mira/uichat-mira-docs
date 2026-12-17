import { Link } from "react-router-dom";
import { organization } from "./catalog";
import { ChannelArt, Links, Topic } from "./Channel";

const mobile = organization.github + "/mira-mobile";
const workflow = mobile + "/actions/runs/45202772259";
const pull = mobile + "/pull/367";
const rules = organization.github + "/.github/blob/main/";
const cloudPi = organization.github + "/cloud-pi";

const delivery = [
  {
    title: "提出问题",
    text: "手机侧栏底部只有一个 M。登录后能否显示当前账号？切换账号或撤销设备授权时，旧名字也得及时消失。",
    links: [["Mobile #366", mobile + "/issues/366"]],
  },
  {
    title: "牛马接手施工",
    text: "自动化施工工具「牛马」在隔离分支上接入应用已有的账号状态。点一下侧栏里的名字，就能回到账号页。",
    links: [["施工记录", workflow]],
  },
  {
    title: "独立验证",
    text: "另一套干净环境还原改动并运行检查。验证通过后，交付流程才为这份改动打开草稿 PR。",
    links: [["验证任务", workflow + "/job/137795145815"], ["PR #367", pull]],
  },
  {
    title: "审查发现缺口",
    text: "维护者发现，测试替换名字后又主动刷新了一次界面。用户切换账号时，已经打开的侧栏会自己更新吗？这个测试回答不了。",
    links: [["维护者的追问", pull + "#issuecomment-7117335761"]],
  },
  {
    title: "返工，再验一次",
    text: "维护者在原分支重写测试。让同一个侧栏持续订阅账号状态，依次切换用户、撤销设备授权、退出登录，逐次检查旧名字有没有消失。",
    links: [["补测改动", mobile + "/commit/82ebdf497cc9d2673296437f8c11ce3cfac1c6b3"], ["复验记录", mobile + "/actions/runs/45297241626"]],
  },
  {
    title: "审查员给出建议，人做决定",
    text: "AI 审查员提醒，窄屏长名字的截断、触摸区域和读屏体验还缺少真机证据。维护者复核后合入开发分支，把真机检查单独留下。",
    links: [["AI 审查意见", pull + "#issuecomment-7118113614"], ["维护者决定", mobile + "/issues/366#issuecomment-7118154098"]],
  },
  {
    title: "交付到 Android",
    text: "在 v0.5.2 的源码中能找到这次改动。正式版提供了签名 APK 与校验文件，读者可以从代码一路追到安装包。",
    links: [["发布源码", mobile + "/blob/v0.5.2/src/session/CustomDrawer.tsx#L482"], ["发布流水线", mobile + "/actions/runs/46577099400"], ["v0.5.2", mobile + "/releases/tag/v0.5.2"]],
  },
] as const;

export function EngineeringPage() {
  return (
    <main className="portal channel">
      <div className="portal-width">
        <section className="channel-lead">
          <div>
            <h1>工程体系</h1>
            <p>软件交到人手里之前，谁做了什么，怎样知道它能用，出了问题由谁决定下一步？一处很小的改动，就能看清这些分工。</p>
            <Links items={[["一次真实交付", "/engineering/#case"], ["协作规范", "/engineering/#standards"]]} />
          </div>
          <ChannelArt name="delivery" />
        </section>
        <section id="case" className="case-file channel-row">
          <div>
            <p className="chapter-name">Mira Mobile · #366</p>
            <h2>换了账号，<br />侧栏会跟着更新吗？</h2>
          </div>
          <ol>
            {delivery.map((stage) => (
              <li key={stage.title}>
                <h3>{stage.title}</h3>
                <p>{stage.text}</p>
                <Links items={stage.links} />
              </li>
            ))}
          </ol>
        </section>
        <Topic id="worker" title="牛马" subtitle="自动化施工" links={[
          ["施工流程", rules + "docs/engineering/external-worker-lifecycle.md"],
          ["牛马工程体系", "/blogs/engineering/mira-external-worker-engineering-system/"],
        ]}>
          <p>维护者给定任务、范围与验收条件。牛马在隔离环境里修改代码，保留候选结果，交由独立环境还原和检查。失败时留下日志，符合条件的改动可以返工，再交付草稿 PR。</p>
        </Topic>
        <Topic id="review" title="审查员" subtitle="只读 AI 审查" links={[
          ["审查政策", rules + "ai-review/POLICY.md"], ["案例中的原始意见", pull + "#issuecomment-7118113614"],
        ]}>
          <p>审查员读改动，指出可能出错的地方、复现办法和还缺的证据。每个仓库可以选择自己的审查工具。维护者检查建议，决定是否修改、合并或发布。</p>
        </Topic>
        <Topic id="control-room" title="中央厂务室" subtitle="Control Room" links={[
          ["打开中央厂务室", organization.controlRoom], ["关注事项", organization.controlRoom + "attention"],
          ["源码", organization.github + "/control-room"],
        ]}>
          <p>在同一处查看组织内的构建、版本、部署与运行信号。从一条待关注记录回到具体仓库和执行日志，能查到哪一步需要人来处理。</p>
        </Topic>
        <Topic id="pulse" title="号脉" subtitle="How Am I" links={[
          ["号脉仓库", organization.github + "/how-am-i"], ["一次故障验证", organization.github + "/how-am-i/issues/2#issuecomment-6965421806"],
        ]}>
          <p>当一次工作异常中断，号脉接收独立任务上报的执行阶段与脱敏失败信息。维护者可以根据运行编号追查。上报本身也可能失败，判断结果还要核对实际工作流。</p>
        </Topic>
        <Topic id="cloud-pi" title="烤派" subtitle="Cloud Pi · 云端智能体实验" links={[
          ["烤派实验入口", "https://pi.6260381.xyz/"], ["联网研究记录", cloudPi + "/blob/dev/docs/evidence/agt-028/README.md"],
          ["飞书实测", cloudPi + "/blob/dev/docs/engineering/agt-029-live-evidence.md"], ["项目仓库", cloudPi],
        ]}>
          <p>烤派让研究和协作任务在云端运行。团队已记录联网研究、Web 读图、飞书私聊和授权群内 @ 的往返结果。进入实验需要 Mira ID 和相应授权，具体工具取决于实例配置。</p>
          <p>我们将烤派作为一项独立的工程实验。<Link to="/mira/#oh-my-mira">Oh My Mira!</Link> 是未来计划中的个人智能体。</p>
        </Topic>
        <Topic id="standards" title="规范与协作机制" subtitle="怎样参与一次变更" links={[
          ["组织工程规范", rules + "AGENTS.md"], ["事实归属", rules + "docs/governance/source-of-truth.md"],
          ["分层验证", rules + "docs/engineering/testing-standard.md"], ["环境与发布", rules + "docs/engineering/environment-model.md"],
        ]}>
          <p>从目标仓库的 Issue 开始，写明问题、边界和可验证的结果。在工作分支实现并留下测试记录。PR 用于对照具体改动、讨论风险与返工。代码、运行日志和发布记录分别回答实现、验证与交付的问题。</p>
          <p>维护者审查后，变更才进入开发集成、测试验收与正式发布。发布需要单独授权，并保留可回退的版本。</p>
        </Topic>
      </div>
    </main>
  );
}
