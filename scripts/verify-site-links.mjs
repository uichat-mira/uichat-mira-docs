import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";
import { parse } from "parse5";

// Check the DOM a reader receives, including authored HTML, srcset candidates,
// the shared navigation and the structured data from which RSS is generated.
export function verifySiteLinks({ distRoot, expectedBase, siteUrl, docsByRoute }) {
  const failures = [];
  const pages = new Map();
  const references = [];
  const base = siteUrl + expectedBase + "/";
  const sitemap = readFileSync(resolve(distRoot, "sitemap.xml"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]));
  const fileFor = (path) => {
    const file = resolve(distRoot, "." + decodeURIComponent(path).slice(expectedBase.length));
    if (!file.startsWith(distRoot + sep) && file !== distRoot) throw new Error("Invalid output path " + path);
    return file;
  };

  function inspect(url, missing = false) {
    if (!url.href.startsWith(base) || !url.pathname.endsWith("/") || url.search || url.hash) {
      failures.push("Unexpected sitemap URL " + url.href);
      return;
    }
    const path = url.pathname;
    function check(ok, message) {
      if (!ok) failures.push(path + " — " + message);
    }
    check(!pages.has(path), "duplicate sitemap entry or indexed error page");
    const file = missing ? resolve(distRoot, "404.html") : resolve(fileFor(path), "index.html");
    const document = parse(readFileSync(file, "utf8"));
    const ids = new Set();
    const meta = new Map();
    const schemas = [];
    let canonical, title;
    let main = 0, h1 = 0, feed = 0;
    function visit(node) {
      const tag = node.tagName;
      const attrs = Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]));
      if (attrs.id) {
        check(!ids.has(attrs.id), "duplicate ID #" + attrs.id);
        ids.add(attrs.id);
      }
      if (tag === "main") main++;
      if (tag === "h1") h1++;
      if (tag === "img") check("alt" in attrs, "missing alt text or explicit decorative alt");
      if (tag === "a" && "href" in attrs) {
        check(attrs.href.trim() && attrs.href.trim() !== "#", "empty link destination");
      }
      if (tag === "title" && node.parentNode.tagName === "head") title = node.childNodes[0]?.value;
      if (tag === "meta" && (attrs.name || attrs.property)) {
        const key = attrs.name || attrs.property;
        check(!meta.has(key), "duplicate metadata " + key);
        meta.set(key, attrs.content);
      }
      if (tag === "link" && attrs.rel === "canonical") {
        check(!canonical, "multiple canonical links");
        canonical = new URL(attrs.href, url).href;
      } else if (tag === "link" && attrs.rel === "alternate" && attrs.type === "application/rss+xml") {
        feed++;
        check(new URL(attrs.href, url).href === base + "blogs/feed.xml", "wrong feed URL");
      }
      if (tag === "script" && attrs.type === "application/ld+json") {
        schemas.push(JSON.parse(node.childNodes[0]?.value ?? "null"));
      }
      const add = (value) => references.push({ url, value });
      if (attrs.href && (tag === "a" || (tag === "link" && attrs.rel !== "canonical"))) add(attrs.href);
      if (attrs.src) add(attrs.src);
      if (attrs.poster) add(attrs.poster);
      if (attrs.srcset && !attrs.srcset.includes("data:")) {
        for (const candidate of attrs.srcset.split(",")) add(candidate.trim().split(/\s+/)[0]);
      }
      for (const child of node.childNodes ?? []) visit(child);
    }
    visit(document);
    pages.set(path, ids);
    check(main === 1 && h1 === 1, `expected one main and H1, got ${main} and ${h1}`);
    check(feed === 1, "expected one RSS link");
    check(canonical === url.href, "canonical differs from sitemap");
    check(meta.get("robots") === (missing ? "noindex,nofollow" : "index,follow"), "wrong indexing policy");
    check(title && title === meta.get("og:title") && title === meta.get("twitter:title"), "title mismatch");
    const description = meta.get("description");
    check(description && description === meta.get("og:description") && description === meta.get("twitter:description"), "description mismatch");
    check(new URL(meta.get("og:url"), url).href === url.href, "wrong Open Graph URL");
    const image = meta.get("og:image");
    check(image && image === meta.get("og:image:secure_url") && image === meta.get("twitter:image"), "image mismatch");
    if (image) references.push({ url, value: image });
    const schema = schemas[0];
    check(schemas.length === 1 && schema?.["@context"] === "https://schema.org", "invalid JSON-LD");
    for (const item of schema?.["@graph"] ?? [schema]) {
      check(item?.["@type"] && new URL(item.url, url).href === url.href, "wrong JSON-LD type or URL");
    }
    const route = decodeURIComponent(path.slice(expectedBase.length, -1));
    const doc = docsByRoute.get(route);
    check(meta.get("og:type") === (doc ? "article" : "website"), "wrong Open Graph type");
    if (doc) {
      check(schema?.headline === doc.title && schema?.image === image, "article headline or image mismatch");
      check(schema?.description === doc.description, "changed source excerpt used for RSS");
      check(schema?.["@type"] === (doc.type === "article" ? "Article" : "TechArticle"), "wrong document type");
      if (doc.date) {
        const day = doc.date.replace(/^(\d+)年(\d+)月(\d+)日$/, (_, y, m, d) => [y, m.padStart(2, "0"), d.padStart(2, "0")].join("-"));
        check(schema?.datePublished === day, "publication date mismatch");
      }
    }
  }

  for (const url of urls) inspect(url);
  inspect(new URL("404/", base), true);
  const assets = new Set();
  let fragments = 0, internal = 0;
  for (const { url, value } of references) {
    const target = new URL(value, url);
    if (target.origin !== siteUrl) continue;
    internal++;
    const fail = (reason) => failures.push(url.pathname + " → " + value + " — " + reason);
    if (!target.pathname.startsWith(expectedBase + "/")) {
      fail("URL outside deployment base");
      continue;
    }
    const ids = pages.get(target.pathname);
    if (ids) {
      if (target.hash) {
        fragments++;
        if (!ids.has(decodeURIComponent(target.hash.slice(1)))) fail("missing section");
      }
    } else {
      const file = fileFor(target.pathname);
      if (!assets.has(file)) {
        if (!existsSync(file) || !statSync(file).isFile() || !statSync(file).size) fail("missing asset or noncanonical page");
        else assets.add(file);
      }
    }
  }
  if (!failures.length) console.log(`Site DOM passed: ${urls.length} canonical pages + 404, ${internal} internal references, ${fragments} fragments, ${assets.size} assets.`);
  return failures;
}
