import { existsSync, readFileSync, readdirSync } from "node:fs";
import { relative, resolve } from "node:path";
import { verifyBlogFeed } from "./blog-feed.mjs";
import { parseFolioDoc } from "@uichat-mira/folio";
import { historicalRoutes } from "./historical-routes.mjs";
import { verifySiteLinks } from "./verify-site-links.mjs";

const root = process.cwd();
const pagesRoot = resolve(root, "src/pages");
const distRoot = resolve(root, "dist");
const siteUrl = "https://mira.tomz.io";
function trimTrailingSlashes(value) {
  let end = value.length;
  while (end > 0 && value[end - 1] === "/") end--;
  return value.slice(0, end);
}

const baseSegment = trimTrailingSlashes((process.env.EXPECTED_BASE ?? "uichat-mira-docs").replace(/^\/+/, ""));
const expectedBase = baseSegment ? `/${baseSegment}` : "";

function markdownFiles(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) return markdownFiles(path);
    return entry.name.endsWith(".md") && !/^README\.md$/i.test(entry.name)
      ? [path]
      : [];
  });
}

function dataString(data, key) {
  const value = data[key];
  if (Array.isArray(value)) return value.length ? String(value[0]) : undefined;
  if (value == null || value === "") return undefined;
  return String(value);
}

function routeFor(_sourcePath, doc) {
  return doc.path || "/";
}

function routeFile(route) {
  if (route === "/") return resolve(distRoot, "index.html");
  return resolve(distRoot, route.replace(/^\//, ""), "index.html");
}

function routeUrl(route) {
  return `${siteUrl}${expectedBase}${route === "/" ? "/" : `${route}/`}`;
}

function verifyDocumentShell(route, expectedTitle) {
  const file = routeFile(route);
  if (!existsSync(file)) return;
  const html = readFileSync(file, "utf8");
  const requiredClasses = [
    'class="top-nav docs-header seo-static-header"',
    'class="docs-app seo-static-docs-app"',
    'class="docs-shell"',
    'class="docnav"',
    '<nav class="folio-toc" aria-label="本页目录">',
    '<nav class="folio-page-nav" aria-label="文档分页">',
  ];
  for (const marker of requiredClasses) {
    if (!html.includes(marker)) {
      failures.push(`静态文档页缺少完整页面壳 ${marker}: ${route}`);
    }
  }
  if ((html.match(new RegExp(`<h1>${expectedTitle}<\\/h1>`, "g")) || []).length !== 1) {
    failures.push(`静态文档页标题重复或缺失: ${route}`);
  }
  if (/\b(?:src|href)="\.\.?\/assets\//.test(html)) {
    failures.push(`深层路由包含相对 assets 地址: ${route}`);
  }
}

const failures = [];
const visibleRoutes = new Set(["/"]);
const docsByRoute = new Map();
for (const file of markdownFiles(pagesRoot)) {
  const sourcePath = relative(pagesRoot, file).replace(/\\/g, "/");
  const doc = parseFolioDoc(sourcePath, readFileSync(file, "utf8"));
  const merge = dataString(doc.data, "merge");
  const mergeIndex = dataString(doc.data, "mergeIndex") === "true";
  if (merge && !mergeIndex) continue;
  const route = routeFor(sourcePath, doc);
  visibleRoutes.add(route);
  docsByRoute.set(route, doc);
}

const legacyDocRoots = [
  "/philosophy",
  "/product",
  "/configuration",
  "/status",
  "/architecture",
  "/engineering",
];
visibleRoutes.add("/guide");
visibleRoutes.add("/api");
const mobileProductPath = "/mira/mobile/";
for (const old of ["/guide/about/mobile/", "/mobile/", "/docs/about/mobile/", "/about/mobile/"]) {
  if (historicalRoutes[old] !== mobileProductPath) failures.push(old + " 必须直接指向手机产品页");
}

const portalPages = new Map([
  ["/about", ["关于 UIChat Mira", "Tomz Dang", "tzt2026", "Mira", "知薇", "AI", "fair-work"]],
  ["/mira", ["Desktop 正式版", "Mobile 正式版", "Mobile 开发版", "Apple Silicon", "Intel", "Oh My Mira!", "规划中", "『接住你』"]],
  ["/mira/desktop", ["Mira Desktop", "mira-desktop-"]],
  ["/mira/mobile", ["Mira Mobile", "mira-mobile-"]],
  ["/mira/oh-my-mira", ["Oh My Mira!", "规划中"]],
  ["/ecosystem", ["穿云", "Folio", "狐邮", "观澜", "拾言", "Mira ID", "由 UIChat Mira 开发"]],
  ["/engineering", ["牛马", "审查员", "中央厂务室", "号脉", "烤派", "Cloud Pi", "规范与协作机制", "/issues/366", "/pull/367", "v0.5.2"]],
  ["/create", ["实验室", "技术原型", "研究与观点", "开源技能", "工程实践", "成员独立作品"]],
]);
for (const [route, required] of portalPages) {
  visibleRoutes.add(route);
  const file = routeFile(route);
  if (!existsSync(file)) continue;
  const html = readFileSync(file, "utf8");
  for (const value of required) {
    if (!html.includes(value)) failures.push(`频道 ${route} 缺少 ${value}`);
  }
}

const legacyMobileMarkdown = resolve(pagesRoot, "guide/about/mobile.md");
if (existsSync(legacyMobileMarkdown)) {
  failures.push("Mira Mobile landing page 不应再由 Markdown 实现");
}

const retiredDocPaths = [
  "/docs/about",
  ...legacyDocRoots,
  ...legacyDocRoots.map((root) => `/docs${root}`),
];
function isLegacyDocPath(path) {
  const normalized = trimTrailingSlashes(path);
  // The portal reclaimed this landing. Its former document children are redirects.
  if (normalized === "/engineering") return false;
  return normalized.startsWith("/about/") ||
    retiredDocPaths.some((prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`));
}

for (const route of visibleRoutes) {
  if (isLegacyDocPath(route)) {
    failures.push(`仍生成旧文档路由: ${route}`);
  }
  const file = routeFile(route);
  if (!existsSync(file)) {
    failures.push(`缺少静态页面: ${route} -> ${file}`);
    continue;
  }
  const html = readFileSync(file, "utf8");
  const internalHrefs = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
  for (const href of internalHrefs) {
    const localHref = href.startsWith(`${siteUrl}/`) ? href.slice(siteUrl.length) : href;
    if (!localHref.startsWith("/") || localHref.startsWith("//")) continue;
    const [hrefPath] = localHref.split(/[?#]/, 1);
    const withoutBase =
      expectedBase && hrefPath.startsWith(`${expectedBase}/`)
        ? hrefPath.slice(expectedBase.length)
        : hrefPath;
    if (isLegacyDocPath(withoutBase)) {
      failures.push(`静态页面仍包含旧文档链接: ${route} -> ${withoutBase}`);
    }
    if (
      withoutBase !== "/" &&
      visibleRoutes.has(withoutBase) &&
      !withoutBase.endsWith("/")
    ) {
      failures.push(`静态页面包含非 canonical 内链: ${route} -> ${withoutBase}`);
    }
  }
}

const indexPath = resolve(distRoot, "index.html");
const notFoundPath = resolve(distRoot, "404.html");
const sitemapPath = resolve(distRoot, "sitemap.xml");
const robotsPath = resolve(distRoot, "robots.txt");
const redirectsPath = resolve(distRoot, "_redirects");
for (const file of [indexPath, notFoundPath, sitemapPath, robotsPath, redirectsPath]) {
  if (!existsSync(file)) failures.push(`缺少构建产物: ${file}`);
}

const aboutLandingPath = routeFile("/about");
if (!existsSync(aboutLandingPath)) {
  failures.push("缺少 Mira Organization 关于页静态页面");
} else {
  const html = readFileSync(aboutLandingPath, "utf8");
  if (!html.includes("关于 UIChat Mira")) {
    failures.push("Mira Organization 关于页缺少主标题");
  }
  if (!html.includes("People are not infrastructure.")) {
    failures.push("Mira Organization 关于页缺少公平劳动价值声明");
  }
  if (!html.includes('id="fair-work"')) {
    failures.push("Mira Organization 关于页缺少 fair-work 锚点");
  }
  const blogIndex = html.indexOf(">博客</a>");
  const aboutIndex = html.indexOf(">关于</a>");
  if (blogIndex === -1 || aboutIndex === -1 || aboutIndex < blogIndex) {
    failures.push("顶部导航中的 关于 没有位于 博客 后面");
  }
}

const mobileLandingPath = routeFile("/mira/mobile");
if (!existsSync(mobileLandingPath)) {
  failures.push("缺少 Mira Mobile landing page 静态页面");
} else {
  const html = readFileSync(mobileLandingPath, "utf8");
  if (!html.includes("Mira，跟你一起出门。")) {
    failures.push("Mira Mobile landing page 静态页面缺少主标题");
  }
  if (!html.includes('class="portal-art"') || !html.includes('images/portal/mira-mobile-')) {
    failures.push("Mira Mobile landing page 缺少手机界面视觉");
  }
  if (!["Desktop Host", "独立模式", "原来", "Relay", "授权", "Mira Cloud"].every((word) => html.includes(word))) {
    failures.push("Mira Mobile landing page 缺少 Desktop Host 连接语义");
  }
}

const requiredHomeAssets = [
  "images/portal/mira.webp",
  "images/portal/studio-720.webp", "images/portal/studio-1440.webp",
  "images/portal/devices-600.webp", "images/portal/devices-1200.webp",
  "images/portal/craft-540.webp", "images/portal/craft-1080.webp",
  "images/portal/delivery-540.webp", "images/portal/delivery-1080.webp",
];
for (const asset of requiredHomeAssets) {
  const file = resolve(distRoot, asset);
  if (!existsSync(file)) failures.push(`首页静态资源缺失: ${asset}`);
}

for (const retiredAsset of [
  "images/product/mira-fair-work-statement.svg",
  "images/product/mira-fair-work-statement-mobile.svg",
]) {
  if (existsSync(resolve(distRoot, retiredAsset))) {
    failures.push(`已退役的首页公平劳动海报仍存在: ${retiredAsset}`);
  }
}

if (existsSync(indexPath)) {
  const html = readFileSync(indexPath, "utf8");
  if (!html.includes("People are not infrastructure.")) {
    failures.push("首页缺少 Mira Values 主句");
  }
  if (!html.includes("/about/#fair-work")) {
    failures.push("首页 Mira Values 缺少 About fair-work 链接");
  }
  const homeBlogIndex = html.indexOf(">博客</a>");
  const homeAboutIndex = html.indexOf(">关于</a>");
  if (homeBlogIndex === -1 || homeAboutIndex === -1 || homeAboutIndex < homeBlogIndex) {
    failures.push("首页顶部导航中的 关于 没有位于 博客 后面");
  }
  if (!html.includes(`<link rel="canonical" href="${siteUrl}${expectedBase}/">`)) {
    failures.push("首页 canonical 缺失或 base 不正确");
  }
  if (!html.includes('property="og:site_name" content="UIChat Mira"')) {
    failures.push("首页缺少 UIChat Mira Open Graph 站点信息");
  }
  if (!html.includes('type="application/ld+json"')) {
    failures.push("首页缺少 JSON-LD");
  }
  if ((html.match(/name="description"/g) || []).length !== 1) {
    failures.push("首页 description meta 不是唯一值");
  }
  if (html.includes(">视觉</a>") || html.includes(">Design Md</a>")) {
    failures.push("顶部导航仍残留独立视觉入口");
  }
  if (html.includes(">MiraDocs</a>") || html.includes("/mira-docs-api")) {
    failures.push("顶部导航仍残留 MiraDocs 入口");
  }
  const header = html.match(/<nav class="top-nav docs-header seo-static-header"[\s\S]*?<\/nav>/)?.[0] ?? "";
  for (const [path, label] of [["mira", "Mira"], ["ecosystem", "开放生态"], ["engineering", "工程体系"],
    ["create", "创造"], ["blogs", "博客"], ["guide", "文档"], ["about", "关于"], ["api", "API"]]) {
    if (!header.includes(`href="${expectedBase}/${path}/">${label}</a>`)) failures.push(`顶部导航缺少 ${label} 或目标有误`);
  }
  for (const marker of ["愿技术的进步，", "自由", "一个 Mira，随你而在。", "People are not infrastructure.", "公平劳动声明",
    "穿云", "Folio", "狐邮", "观澜", "拾言", "Mira ID", "Oh My Mira!", "Mira Mobile", "Mira Desktop"]) {
    if (!html.includes(marker)) failures.push("首页缺少 " + marker);
  }
}

if (existsSync(notFoundPath)) {
  const html = readFileSync(notFoundPath, "utf8");
  if (!html.includes('content="noindex,nofollow"')) {
    failures.push("404 页面没有 noindex,nofollow");
  }
}

const visualRootRoute = "/design-md";
const visualRootPath = routeFile(visualRootRoute);
if (!existsSync(visualRootPath)) {
  failures.push("缺少视觉文档根页面");
} else {
  const html = readFileSync(visualRootPath, "utf8");
  if (!html.includes("/design-md/视觉/product-design-system")) {
    failures.push("视觉文档根页面缺少产品设计系统入口");
  }
  if (html.includes("MiraDocs") || html.includes("/mira-docs-api")) {
    failures.push("视觉文档根页面仍残留 MiraDocs 迁移内容");
  }
}

// The retired public area may only exist as a noindex redirect to the
// current site guide. It must never be a content route or enter the sitemap.
if (readFileSync(sitemapPath, "utf8").includes("/mira-docs-api/")) failures.push("MiraDocs 公开区域仍被构建");

const designSystemRoute = "/design-md/视觉/product-design-system";
const designSystemPath = routeFile(designSystemRoute);
if (existsSync(designSystemPath)) {
  const html = readFileSync(designSystemPath, "utf8");
  if (html.includes("::: html")) {
    failures.push("产品设计系统静态页泄漏了 ::: html 容器标记");
  }
  if (!html.includes('class="claude-visual"')) {
    failures.push("产品设计系统静态页没有恢复原始 HTML 视觉内容");
  }
  if (!html.includes("Mira 的设计系统")) {
    failures.push("产品设计系统静态页缺少合并后的正文内容");
  }
  const docnav = html.match(/<aside class="docnav">[\s\S]*?<\/aside>/)?.[0] || "";
  if (!docnav.includes(`<a href="${expectedBase}/design-md/">视觉</a>`)) {
    failures.push("视觉文档侧栏缺少视觉根入口");
  }
  const tree = docnav.match(/<nav class="folio-tree-nav[^"]*"[^>]*>[\s\S]*?<\/nav>/)?.[0] || "";
  const groups = [...tree.matchAll(/<h2>([^<]+)<\/h2>/g)].map((match) => match[1]);
  if (groups.length !== 1 || groups[0] !== "视觉") {
    failures.push("视觉文档侧栏必须保留唯一视觉分组");
  }
  if (!tree.includes(`aria-current="page" href="${expectedBase}${designSystemRoute}/"`)) {
    failures.push("视觉文档侧栏缺少当前页面标记");
  }
}
verifyDocumentShell(designSystemRoute, "产品设计系统");

const claudeRoute = "/design-md/视觉/theme/claude";
const claudePath = routeFile(claudeRoute);
if (existsSync(claudePath)) {
  const html = readFileSync(claudePath, "utf8");
  if (html.includes("<h1>Claude 的 DESIGN.md</h1>")) {
    failures.push("Claude 静态页仍显示正文中的重复一级标题");
  }
  if (!html.includes("DESIGN.md 原始元数据")) {
    failures.push("Claude 静态页正文信息缺失");
  }
  if (!html.includes("本页目录")) {
    failures.push("Claude 静态页缺少本页目录");
  }
}
verifyDocumentShell(claudeRoute, "Claude");

const mobilePath = mobileLandingPath;
if (existsSync(mobilePath)) {
  const html = readFileSync(mobilePath, "utf8");
  if (!/<section class="channel-row" id="desktop-host">/.test(html) ||
      !html.includes('id="standalone"') || !html.includes('id="download"')) {
    failures.push("Mira Mobile 静态页缺少产品 section");
  }
  if (
    html.includes("&lt;section class=&quot;channel-row&quot;") ||
    html.includes("<pre><code>&lt;section class=\"channel-row\"")
  ) {
    failures.push("Mira Mobile 静态页把产品 section 泄漏成了源码代码块");
  }
  if (
    !html.includes('data-mobile-download="android"') ||
    !html.includes('data-mobile-download="ios"')
  ) {
    failures.push("Mira Mobile 静态页缺少动态下载绑定");
  }
  if (
    /https:\/\/assets\.tomz\.io\/mira\/mobile\/[^"']+\.(?:apk|ipa)/i.test(html) ||
    /github\.com\/[^"']+\/releases\/download\/[^"']+\.(?:apk|ipa)/i.test(html)
  ) {
    failures.push("Mira Mobile 静态页重新写死了具体 APK/IPA 下载地址");
  }
}

const blogEntry = [...docsByRoute.entries()].find(([route]) =>
  route.startsWith("/blogs/"),
);
if (blogEntry) {
  const [route, doc] = blogEntry;
  const file = routeFile(route);
  if (existsSync(file)) {
    const html = readFileSync(file, "utf8");
    if (!html.includes('class="folio-doc-page folio-article-main"')) {
      failures.push(`博客静态页未使用 Folio 原生文章阅读壳: ${route}`);
    }
    if (!html.includes("folio-doc-meta mira-article-byline")) {
      failures.push(`博客静态页缺少文章署名信息: ${route}`);
    }
    if (!html.includes("mira-site-authors")) {
      failures.push(`博客静态页缺少本站作者介绍: ${route}`);
    }
    if (!html.includes("Tomz Dang") || !html.includes(">Mira<")) {
      failures.push(`博客静态页没有同时保留 Tomz Dang 与 Mira: ${route}`);
    }
    if (!html.includes('class="top-nav docs-header seo-static-header"')) {
      failures.push(`博客静态页缺少站点导航: ${route}`);
    }
    const blogIndexHref = `${expectedBase}/blogs/`;
    if (!html.includes(`<a href="${blogIndexHref}">博客</a>`)) {
      failures.push(`博客静态页的站点导航缺少博客入口: ${route}`);
    }
    if (html.includes("mira-folio-article__topline")) {
      failures.push(`博客静态页仍包含自写返回条: ${route}`);
    }
    if (!/<nav class="folio-page-nav" aria-label="博客文章分页">.*?href="[^"]+"/.test(html)) {
      failures.push(`博客静态页缺少文章翻页链接: ${route}`);
    }
    if (doc.date && !html.includes(String(doc.date))) {
      failures.push(`博客静态页缺少发布日期: ${route}`);
    }
    if (doc.group && !html.includes(String(doc.group))) {
      failures.push(`博客静态页缺少文章分类: ${route}`);
    }
  }
}

const zhiweiArticle = "/blogs/product-journal/connection-not-orchestration";
const zhiweiAvatar = `${expectedBase}/author-assets/zhiwei.webp`;
const articleBylineFixtures = new Map([
  [zhiweiArticle, ["知薇"]],
  ["/blogs/dev-log/mira-october-development-retrospective", ["Mira", "Tomz Dang"]],
  ["/blogs/engineering/when-agents-write-code-what-should-we-govern", ["Tomz Dang", "Mira"]],
  ["/blogs/dev-log/mira-stability-weekly-2026-11-27", ["Mira"]],
]);
for (const [route, expectedAuthors] of articleBylineFixtures) {
  const file = routeFile(route);
  if (!existsSync(file)) {
    failures.push(`博客署名验收缺少页面: ${route}`);
    continue;
  }
  const html = readFileSync(file, "utf8");
  const bylineStart = html.indexOf('class="folio-doc-meta mira-article-byline"');
  const bodyStart = html.indexOf('<article class="folio-markdown">', bylineStart);
  const authorsStart = html.indexOf('class="mira-site-authors"', bodyStart);
  const byline = html.slice(bylineStart, bodyStart);
  const authors = [...byline.matchAll(/class="folio-doc-meta__name">([^<]+)</g)].map((match) => match[1]);
  if (bylineStart < 0 || bodyStart < bylineStart || authorsStart < bodyStart ||
      JSON.stringify(authors) !== JSON.stringify(expectedAuthors)) {
    failures.push(`博客静态阅读器没有保留独立的文章署名/本站作者及顺序: ${route}`);
  }
  const siteAuthorSection = html.slice(authorsStart, html.indexOf("</section>", authorsStart));
  const siteAuthors = [...siteAuthorSection.matchAll(/<h3>([^<]+)<\/h3>/g)].map((match) => match[1]);
  if (JSON.stringify(siteAuthors) !== JSON.stringify(["Tomz Dang", "Mira", "知薇"]) ||
      !siteAuthorSection.includes(`src="${zhiweiAvatar}"`) ||
      !existsSync(resolve(distRoot, "author-assets/zhiwei.webp"))) {
    failures.push(`博客静态页缺少完整作者名录或知薇头像: ${route}`);
  }
  if (route === zhiweiArticle && !byline.includes(`src="${zhiweiAvatar}"`)) {
    failures.push(`知薇文章的署名没有使用同一头像: ${route}`);
  }
  const articleSchema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((match) => JSON.parse(match[1]))
    .find((entry) => Array.isArray(entry.author));
  const structuredAuthors = articleSchema?.author.map((author) => author.name);
  if (JSON.stringify(structuredAuthors) !== JSON.stringify(expectedAuthors)) {
    failures.push(`博客的结构化署名顺序与文章不一致: ${route}`);
  }
}

if (existsSync(sitemapPath)) {
  const sitemap = readFileSync(sitemapPath, "utf8");
  for (const route of visibleRoutes) {
    const url = routeUrl(route);
    if (!sitemap.includes(`<loc>${url}</loc>`)) {
      failures.push(`sitemap 缺少路由: ${route}`);
    }
  }
}

if (existsSync(redirectsPath) && existsSync(sitemapPath)) {
  const redirects = readFileSync(redirectsPath, "utf8");
  const sitemap = readFileSync(sitemapPath, "utf8");
  const rules = new Set(redirects.split("\n"));
  for (const [from, to] of Object.entries(historicalRoutes)) {
    const url = new URL(to.startsWith("/") ? expectedBase + to : to, siteUrl);
    const destination = to.startsWith("/") ? url.pathname + url.search : url.href;
    for (const source of [from, from.slice(0, -1)]) {
      if (!rules.has(`${expectedBase}${source} ${destination} 301`)) failures.push("缺少历史跳转 " + source);
    }
    const file = routeFile(from);
    const body = existsSync(file) ? readFileSync(file, "utf8") : "";
    if (!body.includes('name="robots" content="noindex"') || !body.includes('rel="canonical" href="' + url.href + '"') ||
        !body.includes('<a href="' + destination + '">') || !body.includes('content="0;url=' + destination + '"') ||
        sitemap.includes("<loc>" + siteUrl + expectedBase + from + "</loc>")) {
      failures.push("旧链接必须仅跳转到现址 " + from);
    }
  }
  if (!rules.has(`${expectedBase}/blog/* ${expectedBase}/blogs/ 301`)) failures.push("缺少原博客通配跳转");
  const canonicalPaths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((match) => new URL(match[1]).pathname)
    .filter((pathname) => pathname !== "/" && pathname.endsWith("/"));
  for (const canonical of canonicalPaths) {
    const source = canonical.replace(/\/$/, "");
    if (!redirects.includes(`${source} ${canonical} 301`)) {
      failures.push(`_redirects 缺少 canonical 跳转: ${source} -> ${canonical}`);
    }
  }
}

try {
  const feed = verifyBlogFeed(distRoot);
  console.log("RSS static output verified: " + feed.count + " blog articles.");
} catch (error) {
  failures.push("博客 RSS feed 校验失败: " + (error instanceof Error ? error.message : String(error)));
}

if (existsSync(robotsPath)) {
  const robots = readFileSync(robotsPath, "utf8");
  const expected = `Sitemap: ${siteUrl}${expectedBase}/sitemap.xml`;
  if (!robots.includes(expected)) failures.push("robots.txt sitemap 地址不正确");
}

if (!failures.length) failures.push(...verifySiteLinks({ distRoot, expectedBase, siteUrl, docsByRoute }));
if (failures.length) {
  console.error("Folio 静态产物检查失败：");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(
  `Folio static output passed: ${visibleRoutes.size} routes, complete article shells/Markdown rendering/canonical/JSON-LD/404/sitemap/robots/redirects verified.`,
);
