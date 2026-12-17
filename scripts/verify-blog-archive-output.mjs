import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const segment = (process.env.EXPECTED_BASE ?? "uichat-mira-docs").split("/").filter(Boolean).join("/");
const base = segment ? `/${segment}` : "";
const archiveRoot = `${base}/blogs/archive/`;
const href = (page) => page === 1 ? archiveRoot : `${archiveRoot}page/${page}/`;
const staticFile = (url) => `dist${url.slice(base.length)}index.html`;
const read = (url) => readFileSync(staticFile(url), "utf8");

const landing = read(`${base}/blogs/`);
assert.ok(landing.includes(`href="${archiveRoot}">全部文章`));
const listed = Array.from(landing.matchAll(/<li><a href="([^"]+)"/g), ([, link]) => link)
  .filter((link) => link.startsWith(`${base}/blogs/`) && link !== `${base}/blogs/` && !link.startsWith(archiveRoot));
const pages = Math.max(1, Math.ceil(listed.length / 10));
const links = [];
for (let page = 1; page <= pages; page++) {
  const html = read(href(page));
  assert.ok(html.includes(`rel="canonical" href="https://mira.tomz.io${href(page)}"`), `page ${page}: canonical`);
  const articleLinks = Array.from(html.matchAll(/class="blog-archive-item">.*?<h3><a href="([^"?]+)\?category=[^"]*"/g), ([, link]) => link);
  assert.equal(articleLinks.length, Math.min(10, listed.length - (page - 1) * 10), `page ${page}: entries`);
  links.push(...articleLinks);
  if (pages === 1) assert.doesNotMatch(html, /class="folio-list-pagination"/);
  else {
    assert.match(html, /aria-current="page"/);
    if (page > 1) assert.ok(html.includes(`href="${href(page - 1)}" rel="prev"`));
    if (page < pages) assert.ok(html.includes(`href="${href(page + 1)}" rel="next"`));
  }
}
assert.equal(new Set(links).size, links.length, "archive never repeats an article");
assert.equal(links.length, listed.length, "archive and blog list have the same number of articles");
assert.deepEqual(new Set(links), new Set(listed), "archive exposes every article from the blog list");
assert.equal(existsSync(staticFile(href(pages + 1))), false, "missing page must not get a static file");
console.log(`PASS static archive: ${links.length} articles across ${pages} page(s), base ${base || "/"}`);
