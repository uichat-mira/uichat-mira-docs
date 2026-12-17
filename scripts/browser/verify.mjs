import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { serve } from "./serve.mjs";
import { verifyWorker } from "./worker.mjs";

const segment = (process.env.EXPECTED_BASE ?? "uichat-mira-docs").split("/").filter(Boolean).join("/");
const base = segment ? "/" + segment : "";
const evidence = process.env.EVIDENCE_DIR;
if (evidence) await mkdir(evidence, { recursive: true });
const errors = [];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const site = await serve(process.env.BUILD_DIR ?? "dist", base);
const url = (path) => site.url + path;

async function exercise(width) {
  const mobile = width < 700;
  const context = await browser.newContext({
    viewport: { width, height: mobile ? 844 : 900 },
    hasTouch: mobile, isMobile: mobile, locale: "zh-CN",
    colorScheme: "light", serviceWorkers: "block",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  // Keep this suite deterministic and local. The release API is deliberately
  // unavailable so the versioned fallback must be usable and labelled.
  await page.route("**/*", (route) => route.request().url().startsWith(site.url + "/")
    ? route.continue() : route.abort());
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400 && !/\/(?:does-not-exist|About)\/$/.test(r.url())) errors.push(r.url() + " " + r.status());
  });

  const at = (selector) => page.locator(selector);
  const key = (name) => page.keyboard.press(name);
  const visit = async (path, status = 200) => {
    const response = await page.goto(url(path), { waitUntil: "domcontentloaded" });
    await at(".folio-header").waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(response.status(), status);
  };
  const focus = async (selector) => page.waitForFunction((s) => document.activeElement.matches(s), selector);
  const activate = (locator) => mobile ? locator.tap() : locator.click();
  const searchFromMenu = async (selector) => {
    await key("Control+k");
    await focus(".search-input");
    await key("Escape");
    await focus(selector);
    assert.equal(await at(selector).first().getAttribute("aria-expanded"), "false");
  };
  const screenshot = async (name) => {
    if (!evidence) return;
    await page.screenshot({ path: resolve(evidence, name + "-" + width + ".png"), animations: "disabled" });
  };
  const go = async (path) => {
    await activate(at(`main a[href="${base}${path}"]`).first());
    await page.waitForURL(url(path));
  };
  const verifyPage = async (path, text, type) => {
    const canonical = "https://mira.tomz.io" + base + path;
    await page.waitForFunction((url) => document.querySelector('link[rel="canonical"]')?.href === url, canonical);
    const info = await page.evaluate(() => ({
      title: document.title, headings: document.querySelectorAll("h1").length,
      width: document.documentElement.scrollWidth, viewport: document.documentElement.clientWidth,
      json: JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent),
      og: document.querySelector('meta[property="og:url"]').content,
      robots: document.querySelector('meta[name="robots"]').content,
    }));
    assert.ok(info.title.includes(text), info.title);
    assert.equal(info.headings, 1);
    assert.equal(info.og, canonical);
    assert.equal(info.json["@type"], type);
    assert.equal(info.json.url, canonical);
    assert.equal(info.robots, path === "/404/" ? "noindex,nofollow" : "index,follow");
    assert.ok(info.width <= info.viewport + 1, path + " overflows at " + width);
  };
  const axe = async () => {
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    for (const problem of violations) {
      errors.push({ width, page: page.url(), rule: problem.id, targets: problem.nodes.slice(0, 4).map((node) => node.target) });
    }
  };

  try {
    // A native fragment jump in the static article can still be scrolling
    // when React replaces it. Exercise this outside reduced-motion mode.
    const bookmark = "role--rag文字来源优先";
    await visit("/blogs/engineering/chat-media-integration/#" + encodeURIComponent(bookmark));
    const section = "h2:has(> #" + bookmark + ")";
    await focus(section);
    const visible = await at(section).evaluate(async (heading) => {
      for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
      const { x, y } = heading.getBoundingClientRect();
      return heading.contains(document.elementFromPoint(x + 12, y + 10));
    });
    assert.ok(visible, "The bookmarked heading must clear the sticky header and mobile outline");
    await page.emulateMedia({ reducedMotion: "reduce" });

    await visit("/");
    assert.equal(await at("main h1").count(), 1);
    assert.equal(await at('main a[href*="/blogs/"]').count(), 4);
    await screenshot("home");
    await axe();

    const button = ".folio-mobile-menu-button";
    const group = ".folio-mobile-group__trigger";
    const trigger = ".folio-nav-menu__trigger";
    if (mobile) {
      await at(button).tap();
      await at(group).first().tap();
      await at(group).nth(1).tap();
      assert.equal(await at(group).first().getAttribute("aria-expanded"), "false");
      await screenshot("drawer");
      await key("Escape");
      await focus(group);
      await key("Escape");
      await focus(button);
      assert.equal(await at(button).getAttribute("aria-expanded"), "false");
      await at(button).focus();
      await key("Enter");
      await at(group).first().focus();
      await searchFromMenu(button);
      if (width === 390) {
        await at(button).tap();
        await at(group).first().tap();
        await page.setViewportSize({ width: 1090, height: 540 });
        await at(".folio-desktop-nav").waitFor();
        await at(".folio-mobile-menu-button[aria-expanded=false]").waitFor({ state: "attached" });
        await at(".folio-search-trigger").click();
        await focus(".search-input");
        await page.setViewportSize({ width, height: 844 });
        await at(button).waitFor();
        await key("Escape");
        await focus(".folio-search-trigger");
        assert.equal(await at(button).getAttribute("aria-expanded"), "false");
      }
      await at(button).tap();
      await at(group).first().tap();
      await at('.folio-mobile-group__panel.is-open a[href*="/model-settings/"]').tap();
      assert.equal(await at(button).getAttribute("aria-expanded"), "false");
    } else {
      await at(trigger).nth(1).hover();
      await at(trigger).nth(1).click();
      assert.equal(await at(trigger).nth(1).getAttribute("aria-expanded"), "true");
      await screenshot("mega");
      await at(trigger).nth(1).click();
      assert.equal(await at(trigger).nth(1).getAttribute("aria-expanded"), "false");
      await page.mouse.move(20, 150);
      await at(trigger).first().focus();
      await key("ArrowDown");
      await focus(".folio-nav-menu__head a");
      await key("ArrowDown");
      await focus(".folio-nav-menu__entry");
      await searchFromMenu(trigger);
      await key("ArrowDown");
      await focus(".folio-nav-menu__head a");
      await key("Escape");
      await focus(trigger);
      await key("ArrowRight");
      await focus(".folio-desktop-nav__list > li:nth-child(2) > a");
      await key("ArrowLeft");
      await key("ArrowDown");
      await at('.folio-nav-menu.is-open a[href*="/model-settings/"]').click();
    }

    await verifyPage("/guide/configuration/model-settings/", "模型设置", "TechArticle");
    await at('article [id="完成第一次聊天"]').waitFor();
    assert.match(await at("main").innerText(), /执行真实测试/);
    await screenshot("guide");
    if (mobile) {
      const menu = ".folio-docs-mobile-bar__menu";
      const close = ".folio-docs-drawer__head button";
      await at(menu).focus();
      await key("Enter");
      await focus(close);
      await key("Shift+Tab");
      await focus(".folio-docs-drawer a");
      await key("Tab");
      await focus(close);
      await key("Escape");
      await focus(menu);
      await key("Enter");
      await focus(close);
      await searchFromMenu(menu);
      const outline = ".folio-docs-mobile-bar__toc";
      await at(outline).focus();
      await key("Enter");
      await searchFromMenu(outline);
    }
    await page.goBack();
    await page.waitForURL(url("/"));

    await activate(at(".folio-theme-toggle"));
    await at("html.dark").waitFor();
    await screenshot("home-dark");
    await page.reload();
    await at("html.dark .folio-header").waitFor();
    await axe();
    await activate(at(".folio-theme-toggle"));
    await at("html:not(.dark)").waitFor();
    await go("/mira/");
    await verifyPage("/mira/", "多种形态", "SoftwareApplication");
    await activate(at("main .portal-button"));
    await page.waitForURL(url("/mira/#download"));
    await focus("#download");
    await at("main .portal-button").focus();
    await key("Enter");
    await focus("#download");
    await key("Tab");
    await focus("#download a");
    await at('[data-track="mobile-dev"] [role="status"]').waitFor();
    assert.equal(await at('main a[href*="/releases/download/"]').count(), 6);
    assert.equal(await at('main a[aria-label^="R2"]').count(), 6);
    assert.equal(await at(".release-group [role=status]").count(), 3);
    await screenshot("download");
    await axe();

    await go("/guide/about/mobile/");
    await verifyPage("/guide/about/mobile/", "Mira Mobile", "WebPage");
    assert.match(await at("#standalone").innerText(), /模型直连/);
    await go("/guide/configuration/mobile-remote-access/");
    await verifyPage("/guide/configuration/mobile-remote-access/", "连接桌面", "TechArticle");
    await at('[id="继续同一条会话"]').waitFor();
    assert.match(await at("main").innerText(), /电脑保持唤醒/);

    await visit("/");
    await at('main a[href$="/ecosystem/#mira-id"]').focus();
    await key("Enter");
    await focus("#mira-id");
    await key("Tab");
    await focus("#mira-id a");
    await verifyPage("/ecosystem/", "开放生态", "WebPage");
    for (const id of ["cloudpiercer", "folio", "who-you", "guanlan", "shiyan", "mira-id"]) {
      assert.match(await at("#" + id).innerText(), /由 UIChat Mira 开发/);
      assert.ok(await at("#" + id + ' a[href^="https://"]').count() > 0);
    }
    await visit("/");
    await go("/engineering/#case");
    await verifyPage("/engineering/", "工程体系", "WebPage");
    await at('#case a[href="https://github.com/uichat-mira/mira-mobile/pull/367"]').waitFor();
    await screenshot("case");
    await visit("/blogs/construction-site/codex-remotion-video-production/");
    await verifyPage("/blogs/engineering/codex-remotion-video-production/", "视频", "Article");

    // The host reset must not hide Folio's links inside ordinary blog prose.
    await visit("/blogs/radar/agent-context-graph-is-not-source-of-truth/");
    const reference = at('article a:has(> code)').first();
    assert.equal(await reference.evaluate((a) => getComputedStyle(a).textDecorationLine), "underline");
    const anchor = at("article .md-anchor").first();
    await anchor.focus();
    await key("Shift+Tab");
    await key("Tab");
    assert.ok(await anchor.evaluate((a) => a.matches(":focus-visible") && getComputedStyle(a).color !== "rgba(0, 0, 0, 0)"));

    await visit("/blogs/");
    await axe();
    const filters = page.getByRole("group", { name: "博客分类", exact: true });
    await filters.getByRole("link", { name: "全部文章", exact: true }).waitFor();
    await activate(filters.getByRole("button", { name: "工程现场", exact: true }));
    await activate(at(".timeline-item a").first());
    await at(".mira-article-byline").waitFor();
    await page.goBack();
    await at('.tab[aria-pressed="true"]').filter({ hasText: "工程现场" }).waitFor();
    await visit("/blogs/archive/page/2/");
    await activate(at(".blog-archive-item a").first());
    await at(".mira-article-byline").waitFor();
    assert.ok(page.url().includes("archivePage=2"));

    if (mobile) {
      await visit("/guide/benchmark/method/");
      const code = at("main pre").first();
      await code.focus();
      await key("ArrowRight");
      await page.waitForFunction(() => document.querySelector("main pre").scrollLeft > 0);
      await axe();
    }

    await visit("/about/");
    await verifyPage("/about/", "关于我们", "AboutPage");
    await activate(at(".folio-search-trigger"));
    await focus(".search-input");
    await key("Escape");
    await at(".search-dialog").waitFor({ state: "hidden" });
    await focus(".folio-search-trigger");
    await key("Control+k");
    await at(".search-input").fill("Mira");
    await at(".search-result").nth(7).waitFor();
    await key("ArrowUp");
    await page.waitForFunction(() => document.querySelector(".search-results").scrollTop > 0);
    await at(".search-input").fill("接入商");
    await at(".search-result").nth(1).waitFor();
    assert.equal(await at(".search-results").evaluate((list) => list.scrollTop), 0);
    await key("ArrowDown");
    assert.equal(await at(".search-input").getAttribute("aria-activedescendant"), "search-result-1");
    await key("ArrowUp");
    await screenshot("search");
    const target = await at(".search-result").first().getAttribute("href");
    await key("Enter");
    await page.waitForURL(site.origin + target);
    await at(".search-dialog").waitFor({ state: "hidden" });
    const hash = new URL(page.url()).hash;
    await focus(hash ? decodeURIComponent(hash) : "main h1");

    await visit("/mira/index.html?from=archive#desktop");
    assert.equal(page.url(), url("/mira/?from=archive#desktop"));
    await focus("#desktop");
    await verifyPage("/mira/", "多种形态", "SoftwareApplication");
    await visit("/About/", 404);
    await at(".not-found-page").waitFor();
    await visit("/does-not-exist/", 404);
    await verifyPage("/404/", "页面不存在", "WebPage");
    await axe();
    await go("/");
    console.log(`PASS ${width}px navigation, six journeys, search, archive, theme, metadata and 404`);
  } finally {
    await context.close();
  }
}

try {
  for (const width of [1440, 390, 320]) await exercise(width);
  assert.deepEqual(errors, []);
  await verifyWorker(browser, site);
  console.log("PASS Chromium " + browser.version() + " " + site.url);
} finally {
  site.close();
  await browser.close();
}
