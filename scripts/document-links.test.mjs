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
  const sample = '<a href="#用法">hash</a><a href="../api/">relative</a><a href="//example.com/docs">protocol-relative</a><a href="https://example.com">external</a><img src="../asset.svg"><div data-href="/guide">data</div>';
  assert.equal(canonicalizeInternalHtmlLinks(sample, "/uichat-mira-docs/"), sample);
});

test("a Pages reader keeps local media under its mount without changing examples or embeds", () => {
  const base = "/uichat-mira-docs/";
  const html = `<img alt="a > b" src="/images/guide.svg#figure"><iframe src='/blog-assets/film.html?lang=zh' sandbox="allow-scripts"></iframe>`;
  const output = canonicalizeInternalHtmlLinks(html, base);
  assert.equal(output, html.replace('"/images/', '"' + base + 'images/').replace("'/blog-", "'" + base + "blog-"));
  assert.equal(canonicalizeInternalHtmlLinks(output, base), output);
  assert.equal(canonicalizeInternalHtmlLinks(html, "/"), html);
  const untouched = '<code>&lt;img src="/sample.svg"&gt;</code><img data-src="/remote" src="//example.org/b"><script src="/keep.js"></script>';
  assert.equal(canonicalizeInternalHtmlLinks(untouched, base), untouched);
});

test("absolute citations to this site follow the mirror, including the standalone roadshow", () => {
  const origin = "https://mira.tomz.io";
  const base = "/uichat-mira-docs/";
  const html = '<a href="https://mira.tomz.io/blogs/">blog</a><a href="https://mira.tomz.io/blog-assets/show.html">show</a>';
  const local = canonicalizeInternalHtmlLinks(html, base, origin);
  assert.equal(local, '<a href="/uichat-mira-docs/blogs/">blog</a><a href="/uichat-mira-docs/blog-assets/show.html">show</a>');
  assert.equal(canonicalizeInternalHtmlLinks(local, base, origin), local);
  const external = '<a href="https://mira.tomz.io.example.com/blogs/">https://mira.tomz.io/blogs/</a>';
  assert.equal(canonicalizeInternalHtmlLinks(external, base, origin), external);
});
