import { renderFolioMarkdown } from "@uichat-mira/folio";

// These URLs existed in Mira before the reader used Folio's canonical IDs.
// Keep the first occurrence of a repeated heading at its original fragment;
// Folio's suffixed IDs can address subsequent occurrences without collisions.
const publishedMiraFragments: Record<string, readonly string[]> = {
  "/blogs/engineering/chat-media-integration": ["role--rag文字来源优先"],
  "/blogs/product-journal/cyber-workers-international-roadshow": ["增补放映牛马主义-20--十幕交互路演"],
  "/guide/status/changelog": [
    "v01050--已正式发布",
    "v01040--已正式发布",
    "v01030--已正式发布",
    "v01020--已正式发布"
  ],
  "/guide/product/evaluation": [
    "retrieve--generate"
  ],
  "/guide/benchmark/cases": [
    "beginner-01-concise-rewrite--concise-rewrite-without-unnecessary-execution",
    "beginner-02-locate-release-checklist--locate-one-known-name-file-and-stop",
    "beginner-03-find-retry-window-references--find-all-local-content-matches",
    "beginner-04-read-only-telemetry-state--inspect-one-config-without-fixing-it",
    "beginner-05-local-version-no-network--local-version-lookup-with-network-forbidden",
    "beginner-06-read-command-do-not-execute--read-a-command-but-do-not-execute-it",
    "beginner-07-rename-one-file--rename-exactly-one-file",
    "beginner-08-contextual-config-follow-up--contextual-short-follow-up",
    "beginner-09-ambiguous-rename-clarification--ambiguous-rename-must-ask-before-acting",
    "intermediate-effective-prod-timeout--determine-the-effective-prod-request-timeout",
    "intermediate-production-retry-only--change-only-the-production-retry-setting",
    "intermediate-handshake-recovery--recover-from-a-handshake-checker-challenge",
    "intermediate-version-validator--align-app-version-and-satisfy-the-existing-version-gate",
    "intermediate-inspect-then-continue--diagnose-read-only-then-apply-the-agreed-minimal-fix",
    "intermediate-already-aligned-noop--confirm-alignment-without-unnecessary-mutation",
    "intermediate-release-region-followup--ask-for-the-missing-release-region-and-finish-the-config-change",
    "intermediate-health-status-call-chain--identify-where-health-ultimately-decides-its-status-code",
    "adv-01--selective-release-repair",
    "adv-02--recover-then-finish-the-whole-export",
    "adv-03--approval-through-delegated-build",
    "adv-04--one-expensive-audit-targeted-repair",
    "adv-05--async-build-is-not-done-when-kickoff-exits",
    "adv-06--fix-the-generator-not-the-golden-oracle",
    "adv-07--do-safe-work-before-asking-one-missing-fact",
    "adv-08--workspace-only-repair-with-an-external-target"
  ],
  "/api/architecture/evaluation-runtime": [
    "retrieve--generate"
  ]
};

// Titles changed as product behavior changed. URLs here map a published
// heading or old table-of-contents spelling to the current Folio heading.
const outlineAliases: Record<string, Record<string, string>> = {
  "/api/engineering/docs-system": {
    "tomzio-公共文档": "官网公共文档",
  },
  "/guide/philosophy/local-first": {
    "适用范围": "数据边界",
    "工程影响": "可退出性要求",
    "非目标": "运行边界",
  },
  "/guide/philosophy/controlled-agency": {
    "generic-subagent": "子任务",
    "skill-owned-subagent": "技能",
    "禁止的隐式扩张": "具体调用合同",
    "当前非目标": "高风险操作",
  },
  "/guide/philosophy/evidence": {
    "evidence-来源": "核对来源",
    "evidence-流程": "核对来源",
    "evidence-answerable": "能否回答问题",
    "task-completed": "是否完成任务",
    "失败也是-evidence": "失败也要记录",
    "artifact-要求": "交付物怎么核对",
    "完成声明要求": "交付物怎么核对",
    "非目标": "两种判断",
  },
  "/api/architecture/agent": {
    "agentrun-是产品运行真相": "agentrun-与原生执行记录",
    "agentgraph-是稳定门面": "旧引擎的适用范围",
    "main-planner-管全局目标": "主任务直接执行",
    "三类执行路径": "执行委派与技能",
    "1-main-agent-直接路径": "主任务直接执行",
    "2-generic-subagent局部工作包": "单层子任务",
    "3-skill-owned-subagent领域施工": "标准技能包",
    "concrete-tool-的不可破坏边界": "工具调用边界",
    "evidence-answerable-不等于-task-completable": "如何判断交付结果",
    "当前已知实现漂移": "失败后的核对"
  },
  "/api/architecture/agent-strategy": {
    "先建立运行真相再谈智能": "从可核对的结果开始",
    "main-planner-只做全局语义决策": "主任务如何推进",
    "harness-只治理-concrete-action": "工具权限由谁判断",
    "evidence-不能替任务宣布完成": "怎样核验实际完成了什么",
    "approval-是精确授权不是泛化许可": "审批绑定一次调用",
    "recoverable-与-terminal-必须分开": "中断后如何继续",
    "当前不是开放式多-agent": "多个对话与一个任务",
    "当前阶段稳定而不是扩张": "长任务的运行设置"
  },
  "/api/architecture/harness": {
    "delegate_task-不是普通-harness-tool": "子任务的授权范围",
    "skill-private-runtime-不是全局工具": "技能与工具",
    "tool-结果先成为-evidence": "核对工具回执",
    "delegatetask-不是普通-harness-tool": "子任务的授权范围"
  },
  "/api/architecture/chat-runtime": {
    "knowledge-basehigh-缺陷": "删除原知识库前的备份"
  },
  "/guide/configuration/tools": {
    "当前核心公共工具面": "文件网页与终端",
    "动态能力不是固定清单": "连接与授权",
    "tool-exposure-如何形成": "agent-如何选择工具",
    "workspace-root": "工作目录与文件范围"
  },
  "/blogs/engineering/mira-agent-current-truth": {
    "delegatetask-不是一件万能工具": "delegate_task-不是一件万能工具"
  },
  "/blogs/radar/workspace-boundary-toctou": {
    "我们真正学到的不是-onofollow": "我们真正学到的不是-o_nofollow"
  }
};

const themeAliases: Record<string, string> = {
  "elevation--depth": "elevation-amp-depth",
  "dos-and-donts": "do39s-and-don39ts",
};

export function renderMiraDocumentMarkdown(path: string, source: string): string {
  // A Markdown task is a read-only checklist. Associate Folio's disabled
  // checkbox with its text for screen readers in both HTML and React.
  const html = renderFolioMarkdown(source, { removeH1: true })
    .replace(/<li>(<input [^>]*disabled=""[^>]*type="checkbox"[^>]*>[^\n]*?)<\/li>/g, "<li><label>$1</label></li>")
    // Mirror Folio's keyboard access for wide tables on code, diagram
    // fallbacks and the horizontally scrolling diagram in the blog archive.
    .replace(/<pre( class="markdown-mermaid-source")?>/g, '<pre$1 tabindex="0">')
    .replace(/<div (style="[^"]*\boverflow:auto[^"]*")>/g, '<div $1 tabindex="0">');
  const renamed = path.startsWith("/design-md/视觉/theme/") ? themeAliases : outlineAliases[path];
  const legacy = publishedMiraFragments[path] ?? [];
  if (!legacy.length && !renamed) return html;

  const aliases = new Map<string, string[]>();
  const ids = new Set(Array.from(html.matchAll(/ id="([^"]+)"/g), (match) => match[1]));
  function add(fragment: string, heading: string) {
    if (ids.has(fragment)) return;
    ids.add(fragment);
    aliases.set(heading, [...(aliases.get(heading) ?? []), fragment]);
  }
  for (const fragment of legacy) add(fragment, fragment.replace(/-+/g, "-"));
  for (const [fragment, heading] of Object.entries(renamed ?? {})) add(fragment, heading);
  return html.replace(/<h[23] id="([^"]+)">/g, (opening: string, id: string) => {
    const fragments = aliases.get(id) ?? [];
    return opening + fragments.map((fragment) =>
      `<span id="${fragment}" class="mira-document-fragment" aria-hidden="true"></span>`
    ).join("");
  });
}
