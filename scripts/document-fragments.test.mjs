import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { renderMiraDocumentMarkdown } from "../src/content/document-fragments.ts";

test("the published changelog spellings resolve alongside Folio's headings", () => {
  const markdown = readFileSync(new URL("../src/pages/guide/status/changelog.md", import.meta.url), "utf8");
  const html = renderMiraDocumentMarkdown("/guide/status/changelog", markdown);
  for (const version of ["01050", "01040", "01030", "01020"]) {
    assert.ok(html.includes(`<h2 id="v${version}-已正式发布"><span id="v${version}--已正式发布"`), version);
  }
});
test("aliases are route-local and repeated Folio headings retain unique IDs", () => {
  const html = renderMiraDocumentMarkdown("/guide/unrelated", "## Retrieve · Generate\n\n## Thread\n\n## Thread");
  assert.ok(html.includes('<h2 id="retrieve-generate">'));
  assert.doesNotMatch(html, /retrieve--generate/);
  assert.equal((html.match(/id="thread"/g) ?? []).length, 1);
  assert.ok(html.includes('<h2 id="thread-2">'));
});

test("several historical links may point to one replacement section", () => {
  const html = renderMiraDocumentMarkdown("/api/architecture/agent", "### 主任务直接执行");
  assert.deepEqual(Array.from(html.matchAll(/ id="([^"]+)"/g), (match) => match[1]), [
    "主任务直接执行", "main-planner-管全局目标", "1-main-agent-直接路径",
  ]);
  const original = renderMiraDocumentMarkdown("/api/architecture/agent", "## Main Planner 管全局目标\n\n### 主任务直接执行");
  assert.equal((original.match(/id="main-planner-管全局目标"/g) ?? []).length, 1);
});

test("Folio checklist inputs have accessible labels without changing list text", () => {
  const html = renderMiraDocumentMarkdown("/guide/configuration/model-settings", "- [ ] 先测试 **模型**\n- [x] 已绑定\n- 普通条目");
  assert.match(html, /<label><input [^>]+> 先测试 <strong>模型<\/strong><\/label>/);
  assert.match(html, /<label><input [^>]+> 已绑定<\/label>/);
  assert.match(html, /<li>普通条目<\/li>/);
});

test("wide code and inline diagrams can be scrolled by keyboard without changing code examples", () => {
  const source = [
    "```text", "<pre>verbatim</pre>", "```", "",
    "```mermaid", "flowchart LR", "A --> B", "```", "",
    '::: html', '<div style="overflow:auto">图</div>', ':::',
  ].join("\n");
  const html = renderMiraDocumentMarkdown("/blogs/example", source);
  assert.match(html, /<pre tabindex="0"><code[^>]*>&lt;pre&gt;verbatim&lt;\/pre&gt;/);
  assert.match(html, /<pre class="markdown-mermaid-source" tabindex="0">/);
  assert.match(html, /<div style="overflow:auto" tabindex="0">图<\/div>/);
});
