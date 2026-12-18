import assert from "node:assert/strict";
import test from "node:test";
import { parseFolioDoc, renderFolioMarkdown } from "@uichat-mira/folio";
import { mergeFolioHandbookDocs } from "../src/content/folio-handbook.ts";

function doc(path, body, fields = {}) {
  return { ...parseFolioDoc(path, body), ...fields };
}

test("keeps one landing route, orders its sections, and allocates anchors across the combined markdown", () => {
  const finalSection = doc("guide/last.md", "## 重复\n末章", { merge: "handbook", order: 2 });
  const opening = doc("guide/opening.md", "## 开始\n第一章", { merge: "handbook", order: 0 });
  const landing = doc("guide/handbook.md", "## 重复\n导言", { merge: "handbook", mergeIndex: true, order: 1 });
  const article = doc("blogs/unaffected.md", "## 不变");
  const other = doc("guide/other.md", "## 别的册子", { merge: "other", mergeIndex: true });
  const [merged, unchanged, otherMerged] = mergeFolioHandbookDocs(
    [finalSection, landing, opening, article, other],
    (left, right) => left.order - right.order,
  );

  assert.equal(merged.path, landing.path);
  assert.equal(merged.title, landing.title);
  assert.equal(merged.body, [opening.body, landing.body, finalSection.body].join("\n\n"));
  assert.equal(landing.body, "## 重复\n导言");
  assert.deepEqual(merged.headings.map(({ text }) => text), ["开始", "重复", "重复"]);
  const ids = merged.headings.map(({ id }) => id);
  assert.equal(new Set(ids).size, 3);
  for (const id of ids) assert.ok(renderFolioMarkdown(merged.body).includes(`id="${id}"`));
  assert.strictEqual(unchanged, article);
  assert.equal(otherMerged.body, other.body);
});

test("keeps the caller's existing ordering when section order ties", () => {
  const z = doc("guide/z.md", "## Z", { merge: "handbook", order: 0 });
  const a = doc("guide/a.md", "## A", { merge: "handbook", mergeIndex: true, order: 0 });
  assert.equal(mergeFolioHandbookDocs([z, a], (left, right) => left.order - right.order)[0].body, [z.body, a.body].join("\n\n"));
  assert.equal(mergeFolioHandbookDocs([z, a], (left, right) => left.path.localeCompare(right.path))[0].body, [a.body, z.body].join("\n\n"));
});
