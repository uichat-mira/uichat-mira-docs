import assert from "node:assert/strict";
import test from "node:test";
import { canonicalizeInternalHtmlLinks, miraDocumentHref } from "../src/content/document-links.ts";

test("site routes and Markdown links retain query/hash and one deployment prefix", () => {
  assert.equal(miraDocumentHref("/", "/"), "/");
  assert.equal(miraDocumentHref("/", "/uichat-mira-docs/"), "/uichat-mira-docs/");
  const sample = '<a href="/guide/start?from=about#用法">guide</a><a href="/uichat-mira-docs/api/">api</a><a href="/asset.svg?q=1">asset</a>';
  const pages = canonicalizeInternalHtmlLinks(sample, "/uichat-mira-docs/");
  assert.equal(pages, '<a href="/uichat-mira-docs/guide/start/?from=about#用法">guide</a><a href="/uichat-mira-docs/api/">api</a><a href="/uichat-mira-docs/asset.svg?q=1">asset</a>');
  assert.equal(canonicalizeInternalHtmlLinks(pages, "/uichat-mira-docs/"), pages);
  assert.equal(canonicalizeInternalHtmlLinks('<a href="/guide/start#用法">guide</a>', "/"), '<a href="/guide/start/#用法">guide</a>');
});

test("fragments, relative and external destinations are not rewritten", () => {
  const sample = '<a href="#用法">hash</a><a href="../api/">relative</a><a href="//example.com/docs">protocol-relative</a><a href="https://example.com">external</a><img src="/asset.svg"><div data-href="/guide">data</div>';
  assert.equal(canonicalizeInternalHtmlLinks(sample, "/uichat-mira-docs/"), sample);
});
