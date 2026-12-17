// Keep historical Markdown and RSS intact. The audit records the revisions
// for moved source files in .github/portal/historical-code-links.json.
const references: Record<string, [label: string, url: string][]> = {
  "/blogs/radar/agent-data-is-not-instruction": [
    ["RAG 检索节点", "https://github.com/uichat-mira/mira-desktop/blob/5036067d3a87ba95d798e01ededc7fbd678327de/server/src/agent/nodes/retrieve.ts"],
    ["Evidence 节点", "https://github.com/uichat-mira/mira-desktop/blob/5036067d3a87ba95d798e01ededc7fbd678327de/server/src/agent/nodes/evidence.ts"],
    ["Planner 的运行记忆构造", "https://github.com/uichat-mira/mira-desktop/blob/5036067d3a87ba95d798e01ededc7fbd678327de/server/src/agent/planner/runtime-memory.ts"],
    ["Policy 节点", "https://github.com/uichat-mira/mira-desktop/blob/5036067d3a87ba95d798e01ededc7fbd678327de/server/src/agent/nodes/policy-node.ts"],
    ["Tool 节点", "https://github.com/uichat-mira/mira-desktop/blob/5036067d3a87ba95d798e01ededc7fbd678327de/server/src/agent/nodes/tool-node.ts"],
    ["恢复代码", "https://github.com/uichat-mira/mira-desktop/blob/5036067d3a87ba95d798e01ededc7fbd678327de/server/src/agent/resume.ts"],
  ],
  "/blogs/radar/agent-harness-scaffolding-model-drift": [
    ["AgentGraph 稳定入口", "https://github.com/uichat-mira/mira-desktop/blob/5036067d3a87ba95d798e01ededc7fbd678327de/server/src/agent/graph/index.ts"],
    ["Pi Loop 实现", "https://github.com/uichat-mira/mira-desktop/blob/5036067d3a87ba95d798e01ededc7fbd678327de/server/src/agent/pi-loop/index.ts"],
    ["通用 Child 执行入口", "https://github.com/uichat-mira/mira-desktop/blob/5036067d3a87ba95d798e01ededc7fbd678327de/server/src/agent/nodes/generic-task-subagent.ts"],
    ["Evidence 节点", "https://github.com/uichat-mira/mira-desktop/blob/5036067d3a87ba95d798e01ededc7fbd678327de/server/src/agent/nodes/evidence.ts"],
  ],
  "/blogs/radar/agent-memory-provider-cache-isolation": [
    ["Provider 解析与调用实现", "https://github.com/uichat-mira/mira-desktop/blob/4347aad410c9722e99e7ee88bc0dfea87aef5103/server/src/services/provider-proxy.service/index.ts"],
  ],
  "/blogs/radar/agent-monitor-must-not-be-self-governed": [
    ["Policy 节点源码", "https://github.com/uichat-mira/mira-desktop/blob/4347aad410c9722e99e7ee88bc0dfea87aef5103/server/src/agent/nodes/policy-node.ts"],
    ["权限实现", "https://github.com/uichat-mira/mira-desktop/blob/4347aad410c9722e99e7ee88bc0dfea87aef5103/server/src/mcp/core/permissions.ts"],
  ],
  "/blogs/radar/agent-policy-inclusion-needs-proof": [
    ["Agent Policy", "https://github.com/uichat-mira/mira-desktop/blob/5036067d3a87ba95d798e01ededc7fbd678327de/server/src/agent/policy.ts"],
    ["Terminal 工具", "https://github.com/uichat-mira/mira-desktop/blob/5036067d3a87ba95d798e01ededc7fbd678327de/server/src/mcp/tools/terminal-session.tool.ts"],
  ],
  "/blogs/radar/remote-skills-are-not-tool-grants": [
    ["MCP Skills stable specification", "https://github.com/modelcontextprotocol/ext-skills/blob/b0b3272f1d4c01a79c8171252c70b06dcada18bf/specification/stable/skills.mdx"],
  ],
  "/blogs/radar/site-recognizes-agent-not-user-delegation": [
    ["Browser Tool 定义", "https://github.com/uichat-mira/mira-desktop/blob/5036067d3a87ba95d798e01ededc7fbd678327de/server/src/mcp/tools/browser-tools.tool.ts"],
  ],
  "/blogs/radar/tool-output-provenance": [
    ["Mira Evidence summary 实现", "https://github.com/uichat-mira/mira-desktop/blob/6e7405b6a8f98610bbcfd82dc3908dfcb3211840/server/src/agent/evidence.ts"],
  ],
  "/blogs/radar/webmcp-tools-are-not-permissions": [
    ["Managed Browser 工具定义", "https://github.com/uichat-mira/mira-desktop/blob/4347aad410c9722e99e7ee88bc0dfea87aef5103/server/src/mcp/tools/browser-tools.tool.ts"],
    ["Attached Browser 工具定义", "https://github.com/uichat-mira/mira-desktop/blob/4347aad410c9722e99e7ee88bc0dfea87aef5103/server/src/mcp/tools/browser-attached.tool.ts"],
  ],
  "/blogs/radar/workspace-boundary-toctou": [
    ["Mira edit runtime", "https://github.com/uichat-mira/mira-desktop/blob/0e313cf4f2f1ffc791c47334f90439e1e25b077e/server/src/mcp/edit/runtime.ts"],
  ],
};

export function ArticleReferences({ path }: { path: string }) {
  const links = references[path];
  const datedNote = {
    "/blogs/product-journal/connection-not-orchestration": (
      <p>如无法打开文献 05 的微软原站链接，可查阅
        <a href="https://arxiv.org/pdf/2411.04468#page=14">Magentic-One 的 arXiv 预印本</a>。
        协调器替换实验见第 5.3 节，第一版的图 3 在第 14 页。
      </p>
    ),
    "/blogs/radar/who-gets-to-operate-your-computer": (
      <p>如无法打开 goose 的发布文章，可在项目仓库阅读
        <a href="https://github.com/aaif-goose/goose/blob/2ed11161f96c82377ace80a646222e2fbb6beb69/documentation/blog/2026-04-08-goose-acp-and-new-tui/index.md">关于 ACP 和新客户端的原文</a>。
      </p>
    ),
    "/blogs/engineering/github-worker-death-autopsy": (
      <p>OpenHands 已<a href="https://github.com/OpenHands/docs/commit/f25c869266bcaac9a09eb140e03f576590f635a5">撤下 GitHub Action 说明</a>。
        <a href="https://github.com/OpenHands/docs/blob/eed6e7b1236a8ce17238137808d1577aa7f8e78f/openhands/usage/run-openhands/github-action.mdx">旧版文档</a>仅供查阅历史设计。
      </p>
    ),
    "/blogs/dev-log/mira-stability-weekly-2026-09-11": (
      <p>原文引用的 Mobile 议题 #34、#95 与拾言旧仓库的 PR #8 目前无法公开查阅。文中状态仅反映当周的记录。</p>
    ),
    "/blogs/dev-log/mira-stability-weekly-2026-09-18": (
      <p>原文引用的 Mobile 议题 #34 目前无法公开查阅。文中状态仅反映当周的记录。</p>
    ),
  }[path];
  if (!links && !datedNote) return null;
  return (
    <aside className="article-references" aria-label="历史引用补充">
      <h2>历史引用补充</h2>
      {datedNote}
      {links && (
        <>
          <p>文中的部分源码已迁移。以下快照取自发表日期前后的公开提交，供对照阅读，作者当时使用的具体版本无法确认。</p>
          <ul>
            {links.map(([label, href]) => (
              <li key={href}><a href={href}>{label}</a></li>
            ))}
          </ul>
        </>
      )}
      {path === "/blogs/radar/webmcp-tools-are-not-permissions" && (
        <p>WebMCP 规范也更新了章节链接，参见
          <a href="https://webmachinelearning.github.io/webmcp/#security-privacy">安全和隐私</a>中的
          <a href="https://webmachinelearning.github.io/webmcp/#misrepresentation-of-intent">意图误述</a>。
        </p>
      )}
      {path === "/blogs/radar/agent-policy-inclusion-needs-proof" && (
        <p>OpenShell 已迁移仓库，原文引用的
          <a href="https://github.com/ai-openshell/openshell/issues/4411">第 4411 号讨论</a>
          可在新地址查阅。
        </p>
      )}
    </aside>
  );
}
