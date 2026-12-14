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
