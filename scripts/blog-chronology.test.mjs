import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { parseFolioDoc } from "@uichat-mira/folio";
import { calendarDate, orderBlogDocs } from "../src/content/blog-chronology.ts";

test("Folio orders magazine-calendar dates with Mira's stable editorial tie-break", () => {
  const a = { type: "article", path: "/blogs/a", date: "2026年9月30日", order: 9 };
  const b = { type: "article", path: "/blogs/b", date: "2026年10月1日", order: 2 };
  const c = { type: "article", path: "/blogs/c", date: "2026-10-01", order: 7 };
  const d = { ...b, path: "/blogs/d" };
  const e = { ...a, path: "/blogs/e", date: undefined };
  const input = [a, d, c, e, b].map(Object.freeze);
  assert.deepEqual(orderBlogDocs(input), [c, b, d, a, e]);
  assert.equal(orderBlogDocs(input)[1], b, "keep the original doc, including its display date");
});

test("existing Chinese dates retain the full blog order, including equal-day entries", () => {
  const root = new URL("../src/pages/blogs/", import.meta.url);
  const docs = readdirSync(root, { recursive: true })
    .filter((path) => /\.md$/i.test(path) && !/(^|\/)README\.md$/i.test(path))
    .map((path) => parseFolioDoc(`blogs/${path}`, readFileSync(new URL(path, root), "utf8")));
  const calendar = ({ date }) => /^\d{4}年\d{1,2}月\d{1,2}日$/.test(date ?? "");
  const existing = docs.filter(calendar);
  assert.ok(existing.length > 0);
  const epoch = ({ date }) => {
    const [year, month, day] = date.match(/\d+/g).map(Number);
    return Date.UTC(year, month - 1, day);
  };
  const expected = existing.slice().sort((a, b) =>
    epoch(b) - epoch(a) || b.order - a.order || a.path.localeCompare(b.path),
  );
  assert.deepEqual(orderBlogDocs(existing), expected);
});


test("JSON-LD calendar keys retain the original publication day", () => {
  assert.equal(calendarDate("2026年1月9日"), "2026-01-09");
  assert.equal(calendarDate("2026-12-11"), "2026-12-11");
  assert.equal(calendarDate(undefined), undefined);
});
