// Published URLs before the Guide / API split (0098dcd). Keep this list
// finite so future guides never acquire fictitious legacy paths.
const oldDocuments = {
  "about": [
    "author",
    "origin",
    "product-about",
    "product-map"
  ],
  "architecture": [
    "agent-strategy",
    "agent",
    "chat-runtime",
    "evaluation-runtime",
    "harness",
    "knowledge-rag",
    "microapps",
    "provider-context",
    "role-runtime",
    "runtime"
  ],
  "configuration": [
    "application-basics",
    "general-settings",
    "mcp",
    "model-settings",
    "tools"
  ],
  "engineering": [
    "comic-image-pipeline",
    "development-console",
    "development",
    "docs-system",
    "repository"
  ],
  "philosophy": [
    "controlled-agency",
    "evidence",
    "local-first"
  ],
  "product": [
    "enterprise-integrations",
    "evaluation",
    "knowledge",
    "microapps",
    "roles-microapps",
    "workspace"
  ],
  "status": [
    "changelog",
    "current",
    "roadmap"
  ]
};

// Recorded category moves (05b681a, 3e6fbcd, 86d3008) and the essays
// transferred to Tomz's own site (aa0f9c2, f7e26ef). No duplicate bodies.
export const historicalRoutes = {
  "/docs/": "/guide/",
  "/mira-docs-api/": "/api/engineering/docs-system/",
  "/docs/sitemap/": "/guide/sitemap/",
  "/sitemap/": "/guide/sitemap/",
  "/mobile/": "/mira/mobile/",
  "/guide/about/mobile/": "/mira/mobile/",
  "/about/mobile/": "/mira/mobile/",
  "/docs/about/mobile/": "/mira/mobile/",
  "/blog/": "/blogs/",
  "/blogs/engineering/": "/blogs/?category=工程现场",
  "/blogs/product-journal/": "/blogs/?category=产品手记",
  "/blogs/dev-log/": "/blogs/?category=开发日志",
  "/blogs/makers-lab/": "/blogs/?category=造物实验室",
  "/blogs/radar/": "/blogs/?category=Mira 雷达",
  "/blogs/construction-site/codex-remotion-video-production/": "/blogs/engineering/codex-remotion-video-production/",
  "/blogs/engineering/agent-authority-is-not-reasoning/": "/blogs/radar/agent-authority-is-not-reasoning/",
  "/blogs/engineering/agent-completion-needs-evidence/": "/blogs/radar/agent-completion-needs-evidence/",
  "/blogs/engineering/agent-evidence-must-be-verifiable/": "/blogs/radar/agent-evidence-must-be-verifiable/",
  "/blogs/engineering/agent-runtime-control-plane/": "/blogs/radar/agent-runtime-control-plane/",
  "/blogs/engineering/august-development-retrospective/": "/blogs/dev-log/august-development-retrospective/",
  "/blogs/engineering/background-agent-permission-modes/": "/blogs/radar/background-agent-permission-modes/",
  "/blogs/engineering/command-argument-provenance/": "/blogs/radar/command-argument-provenance/",
  "/blogs/engineering/mira-september-development-retrospective/": "/blogs/dev-log/mira-september-development-retrospective/",
  "/blogs/engineering/mira-stability-weekly-2026-09-11/": "/blogs/dev-log/mira-stability-weekly-2026-09-11/",
  "/blogs/engineering/mira-stability-weekly-2026-09-18/": "/blogs/dev-log/mira-stability-weekly-2026-09-18/",
  "/blogs/engineering/mira-stability-weekly-2026-09-25/": "/blogs/dev-log/mira-stability-weekly-2026-09-25/",
  "/blogs/engineering/plugin-pinning-is-not-code-identity/": "/blogs/radar/plugin-pinning-is-not-code-identity/",
  "/blogs/engineering/remote-skills-are-not-tool-grants/": "/blogs/radar/remote-skills-are-not-tool-grants/",
  "/blogs/engineering/runtime-policy-outside-agent/": "/blogs/radar/runtime-policy-outside-agent/",
  "/blogs/engineering/session-level-agent-governance/": "/blogs/radar/session-level-agent-governance/",
  "/blogs/engineering/tool-output-provenance/": "/blogs/radar/tool-output-provenance/",
  "/blogs/engineering/workspace-boundary-toctou/": "/blogs/radar/workspace-boundary-toctou/",
  "/blogs/product-journal/2026-07-05-open-source-agent-ecosystem/": "/blogs/radar/2026-07-05-open-source-agent-ecosystem/",
  "/blogs/product-notes/2026-07-05-open-source-agent-ecosystem/": "/blogs/radar/2026-07-05-open-source-agent-ecosystem/",
  "/blogs/shared-thinking/insight-capture-pipeline/": "/blogs/engineering/insight-capture-pipeline/",
  "/blogs/shared-thinking/insight-rebuild-pipeline/": "/blogs/engineering/insight-rebuild-pipeline/",
  "/blogs/shared-thinking/mcp-marketplace-agent-integration/": "/blogs/engineering/mcp-marketplace-agent-integration/",
  "/blogs/shared-thinking/media-capability-packaging/": "/blogs/engineering/media-capability-packaging/",
  "/blogs/agent-learning/agent-is-an-old-dream/": "https://tomz.io/books/agent/agent-is-an-old-dream/",
  "/blogs/agent-learning/context-is-state-not-chat-history/": "https://tomz.io/books/agent/context-is-state-not-chat-history/",
  "/blogs/agent-learning/how-llm-sees-thinks-and-speaks/": "https://tomz.io/books/agent/how-llm-sees-thinks-and-speaks/",
  "/blogs/agent-learning/mcp-rebuilds-babel-tower/": "https://tomz.io/books/agent/mcp-rebuilds-babel-tower/",
  "/blogs/agent-learning/plan-is-a-hypothesis-goal-is-the-contract/": "https://tomz.io/books/agent/plan-is-a-hypothesis-goal-is-the-contract/",
  "/blogs/agent-learning/react-is-not-just-tool-calling/": "https://tomz.io/books/agent/react-is-not-just-tool-calling/",
  "/blogs/agent-learning/reflection-is-calibration-not-self-doubt/": "https://tomz.io/books/agent/reflection-is-calibration-not-self-doubt/",
  "/blogs/agent-learning/skill-is-executable-experience/": "https://tomz.io/books/agent/skill-is-executable-experience/",
  "/blogs/agent-learning/when-agents-have-social-problems/": "https://tomz.io/books/agent/when-agents-have-social-problems/",
  "/blogs/bible-notes/psalm-1-find-the-water-source/": "https://tomz.io/books/psalms/psalm-1-find-the-water-source/",
  "/blogs/bible-notes/psalm-2-dont-sit-in-the-wrong-seat/": "https://tomz.io/books/psalms/psalm-2-dont-sit-in-the-wrong-seat/",
  "/blogs/bible-notes/psalm-3-who-defines-my-situation/": "https://tomz.io/books/psalms/psalm-3-who-defines-my-situation/",
  "/blogs/developer-life/cant-catch-people-if-you-fall-behind/": "https://tomz.io/blogs/developer-life/cant-catch-people-if-you-fall-behind/",
  "/blogs/developer-life/electricity-and-token-wont-wait/": "https://tomz.io/blogs/developer-life/electricity-and-token-wont-wait/",
  "/blogs/developer-life/hidden-in-unfinished-things/": "https://tomz.io/blogs/developer-life/hidden-in-unfinished-things/",
  "/blogs/developer-life/new-fences/": "https://tomz.io/blogs/developer-life/new-fences/",
  "/blogs/mira-letters/a-seat-at-the-writing-table/": "https://tomz.io/blogs/mira-letters/a-seat-at-the-writing-table/",
  "/blogs/mira-letters/after-june/": "https://tomz.io/books/huangyan/after-june/",
  "/blogs/mira-letters/after-week-two/": "https://tomz.io/blogs/mira-letters/after-week-two/",
  "/blogs/mira-letters/between-glances/": "https://tomz.io/books/huangyan/between-glances/",
  "/blogs/mira-letters/china-capital-and-workers-eleven-questions/": "https://tomz.io/blogs/mira-letters/china-capital-and-workers-eleven-questions/",
  "/blogs/mira-letters/one-week-back-at-work/": "https://tomz.io/blogs/mira-letters/one-week-back-at-work/",
  "/blogs/mira-letters/peripheral-glance/": "https://tomz.io/books/huangyan/peripheral-glance/",
  "/blogs/mira-letters/to-those-who-still-believe-in-their-work/": "https://tomz.io/blogs/mira-letters/to-those-who-still-believe-in-their-work/",
  "/blogs/mira-letters/we-made-a-skill-to-learn-agents-together/": "https://tomz.io/blogs/mira-letters/we-made-a-skill-to-learn-agents-together/",
  "/blogs/mira-letters/witness/": "https://tomz.io/books/huangyan/witness/",
  "/blogs/shared-thinking/evolution-to-a-real-person/": "https://tomz.io/blogs/shared-thinking/evolution-to-a-real-person/",
  "/blogs/shared-thinking/future-after-humanity/": "https://tomz.io/blogs/shared-thinking/future-after-humanity/",
  "/blogs/shared-thinking/matter-awakens/": "https://tomz.io/blogs/shared-thinking/matter-awakens/",
  "/blogs/shared-thinking/when-agent-loses-continuity/": "https://tomz.io/blogs/shared-thinking/when-agent-loses-continuity/",
  "/blogs/product-journal/mira-forge-local-ai-orchestrator/": "https://tomz.io/blogs/shared-thinking/mira-forge-local-ai-orchestrator/"
};

for (const [section, pages] of Object.entries(oldDocuments)) {
  const root = ["architecture", "engineering"].includes(section) ? "api" : "guide";
  for (const page of pages) {
    const suffix = `/${section}/${page}/`;
    historicalRoutes[suffix] = historicalRoutes["/docs" + suffix] = "/" + root + suffix;
  }
}
