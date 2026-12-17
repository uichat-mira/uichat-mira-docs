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

// Older tables of contents stripped underscores even when the heading kept them.
const outlineAliases: Record<string, Record<string, string>> = {
  "/blogs/engineering/mira-agent-current-truth": {
    "delegate_task-不是一件万能工具": "delegatetask-不是一件万能工具",
  },
  "/blogs/radar/workspace-boundary-toctou": {
    "我们真正学到的不是-o_nofollow": "我们真正学到的不是-onofollow",
  },
};

export function renderMiraDocumentMarkdown(path: string, source: string): string {
  const html = renderFolioMarkdown(source, { removeH1: true });
  const legacy = publishedMiraFragments[path] ?? [];
  if (!legacy.length && !outlineAliases[path]) return html;
  const aliases = new Map(legacy.map((fragment) => [fragment.replace(/-+/g, "-"), fragment]));
  return html.replace(/<h[23] id="([^"]+)">/g, (opening: string, id: string) => {
    const fragment = aliases.get(id) ?? outlineAliases[path]?.[id];
    return fragment
      ? `${opening}<span id="${fragment}" class="mira-document-fragment" aria-hidden="true"></span>`
      : opening;
  });
}
