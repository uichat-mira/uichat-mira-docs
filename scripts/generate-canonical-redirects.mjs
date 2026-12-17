import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { historicalRoutes } from "./historical-routes.mjs";

const dist = resolve("dist");
const xml = readFileSync(resolve(dist, "sitemap.xml"), "utf8");
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url));
const home = urls.find((url) => url.pathname.endsWith("/blogs/"))?.href.slice(0, -"blogs/".length);
if (!home) throw new Error("Missing blog index in sitemap");
const base = new URL(home).pathname.slice(0, -1);
const paths = new Set(urls.map((url) => url.pathname));
const rules = [];
for (const pathname of paths) {
  if (pathname !== "/" && pathname.endsWith("/")) {
    rules.push(`${pathname.slice(0, -1)} ${pathname} 301`);
  }
}

for (const [from, to] of Object.entries(historicalRoutes)) {
  const target = new URL(to.replace(/^\//, ""), home);
  const local = to.startsWith("/");
  if (!/^\/(?:[\w-]+\/)+$/.test(from) || paths.has(base + from)) {
    throw new Error("Invalid or conflicting historical route: " + from);
  }
  if (local ? !paths.has(target.pathname) : target.origin !== "https://tomz.io") {
    throw new Error("Invalid historical target: " + to);
  }
  const destination = local ? target.pathname + target.search : target.href;
  for (const source of [from, from.slice(0, -1)]) {
    rules.push(`${base}${source} ${destination} 301`);
  }

  // GitHub Pages has no _redirects. Keep a real link for no-script readers.
  // Never copy arbitrary query parameters to the other domain.
  const directory = resolve(dist, from.slice(1));
  const file = resolve(directory, "index.html");
  if (existsSync(file) && !readFileSync(file, "utf8").includes("<!-- mira:redirect -->")) {
    throw new Error("Would overwrite content: " + from);
  }
  mkdirSync(directory, { recursive: true });
  writeFileSync(file, `<!doctype html><!-- mira:redirect -->
<html lang="zh-CN"><meta charset="utf-8"><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>页面已迁移 · UIChat Mira</title><link rel="canonical" href="${target.href}">
<script>location.replace("${destination}"${local && !target.search ? " + location.search" : ""} + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0;url=${destination}"></noscript>
<a href="${destination}">访问新地址</a></html>\n`);
}

if (rules.length > 2000) throw new Error("Cloudflare Pages' static redirect limit exceeded");
// Preserve the public catch-all for paths older than the recorded taxonomy.
rules.push(`${base}/blog/* ${base}/blogs/ 301`);
writeFileSync(resolve(dist, "_redirects"), [
  "# Generated from sitemap.xml and historical-routes.mjs.",
  ...rules,
  "",
].join("\n"));
console.log(`Generated ${rules.length} redirect rules including ${Object.keys(historicalRoutes).length} historical destinations.`);
