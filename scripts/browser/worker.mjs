import assert from "node:assert/strict";

export async function verifyWorker(browser, site) {
  const context = await browser.newContext({ serviceWorkers: "allow", locale: "zh-CN" });
  try {
    const page = await context.newPage();
    const home = site.url + "/";
    page.setDefaultTimeout(15000);
    await page.goto(home);
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    const state = await page.evaluate(async () => {
      const worker = await navigator.serviceWorker.ready;
      const urls = (await Promise.all((await caches.keys()).map(async (name) =>
        (await (await caches.open(name)).keys()).map((request) => request.url),
      ))).flat();
      return {
        scope: worker.scope,
        pages: urls.filter((item) => new URL(item).pathname.endsWith(".html")).length,
        reader: urls.some((item) => /\/assets\/Reading-.*\.js$/.test(new URL(item).pathname)),
      };
    });
    assert.equal(state.scope, home);
    assert.ok(state.reader, "reading chunk missing from the offline cache");
    const online = await page.goto(home + "guide");
    assert.equal(online.status(), 200);
    assert.equal(page.url(), home + "guide/");
    const unknown = await page.goto(home + "unknown-bookmark");
    assert.equal(unknown.status(), 404, "an unknown extensionless URL must reach the server");
    const bad = await page.goto(home + "missing-with-worker/");
    assert.equal(bad.status(), 404, "worker redirected an unknown page");
    await page.locator(".not-found-page").waitFor();

    await context.setOffline(true);
    const bookmark = await page.goto(home + "guide/configuration/model-settings?utm_source=bookmark");
    assert.equal(bookmark.status(), 200);
    assert.ok(bookmark.fromServiceWorker());
    assert.equal(page.url(), home + "guide/configuration/model-settings/?utm_source=bookmark");
    await page.locator('main [id="完成第一次聊天"]').waitFor();
    for (const path of ["guide/configuration/model-settings/", "blogs/archive/page/2/", "blogs/?category=工程现场", ""]) {
      const result = await page.goto(home + path);
      assert.equal(result.status(), 200);
      assert.ok(result.fromServiceWorker(), "offline " + path);
      await page.locator(".folio-header").waitFor();
      assert.equal(await page.locator("main h1").count(), 1);
      assert.equal(await page.locator(".not-found-page").count(), 0);
      if (path.startsWith("blogs/archive/")) {
        const article = await page.locator(".blog-archive-item a").first().getAttribute("href");
        assert.match(article, /archivePage=2/);
        const refreshed = await page.goto(site.origin + article);
        assert.equal(refreshed.status(), 200);
        assert.ok(refreshed.fromServiceWorker());
        await page.locator(".mira-article-byline").waitFor();
        await page.locator(".folio-desktop-nav").getByRole("link", { name: "博客", exact: true }).click();
        await page.waitForURL(home + "blogs/archive/page/2/");
        await page.locator(".blog-archive-item").first().waitFor();
      }
      if (path.includes("category=")) {
        await page.locator('.tab[aria-pressed="true"]').filter({ hasText: "工程现场" }).waitFor();
      }
    }
    await page.locator("main img, .folio-brand img").evaluateAll(async (images) => {
      for (const image of images) image.loading = "eager";
      await Promise.all(images.map((image) => image.decode()));
    });
    await page.keyboard.press("Control+k");
    await page.locator(".search-input").fill("知屿");
    await page.locator(".search-result").first().waitFor();
    console.log(`PASS worker scope, real 404, offline bookmarks, reading, archive, home and search (${state.pages} HTML files)`);
  } finally {
    await context.close();
  }
}
