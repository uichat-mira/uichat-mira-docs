import { createElement, type ReactNode } from "react";
import { StaticRouter } from "react-router-dom";
import { Home } from "./src/portal/Home";
import { navigation, organization, siteConfig } from "./src/portal/catalog";
import { renderToStaticMarkup } from "react-dom/server";
import {
  FolioFooter,
  FolioListPagination,
  getFolioNavigationNeighbors,
  type FolioDoc,
  type FolioConfig,
} from "@uichat-mira/folio";
import {
  folioEscapeHtml,
  renderFolioStaticArticleReader,
  renderFolioStaticPageNav,
  renderFolioStaticToc,
  renderFolioStaticTreeNav,
  type FolioStaticBuildContext,
  type FolioStaticBuildOptions,
  type FolioStaticRoute,
} from "@uichat-mira/folio/vite";
import { mobileLandingMeta } from "./src/content/mobile-landing";
import { portalPages } from "./src/portal/pages";
import { orderBlogDocs } from "./src/content/blog-chronology";
import { archiveMetadata, homePage, missingPage, pageMetadata } from "./src/content/metadata";
import { ArticleByline, SiteAuthors } from "./src/content/BlogAuthors";
import { ArticleReferences } from "./src/content/ArticleReferences";
import { AreaLinks } from "./src/content/AreaLinks";
import { prepareSiteDocuments, renderDocument, type Doc, type SiteArea } from "./src/content/site-documents";
import { canonicalRoutePath, miraDocumentHref } from "./src/content/document-links";
import { BLOG_ARCHIVE_LABEL, blogArchiveArticleSearch, blogArchivePage, blogArchivePages, blogArchivePath } from "./src/content/blog-archive";
function docHref(path: string, context: FolioStaticBuildContext): string {
  return miraDocumentHref(path, context.base);
}

// No JavaScript is required to reach the first level of the site. Folio
// renders the interactive menus after startup and the footer in both modes.
function staticSiteHeader(context: FolioStaticBuildContext): string {
  const links = [...navigation, { label: "API", href: "/api" }]
    .map(({ label, href }) => `<a href="${docHref(href!, context)}">${folioEscapeHtml(label)}</a>`)
    .join("");
  const nav = `<div class="portal-static-links">${links}</div>`;
  return `<nav class="top-nav docs-header seo-static-header" aria-label="主导航">
    <div class="portal-width">
      <a class="portal-static-brand" href="${docHref("/", context)}"><img alt="" width="37" height="30" src="${docHref(organization.logo, context)}">UIChat Mira</a>
      ${nav}<details><summary>浏览频道</summary>${nav}</details>
    </div>
  </nav>`;
}

function renderStatic(node: ReactNode, context: FolioStaticBuildContext, path = "/") {
  return renderToStaticMarkup(createElement(StaticRouter, {
    location: docHref(path, context), basename: context.base, children: node,
  }));
}

function staticDocNav(
  doc: FolioDoc,
  area: SiteArea,
  context: FolioStaticBuildContext,
): string {
  const current = { ...doc, path: canonicalRoutePath(doc.path) };
  const nav = renderFolioStaticTreeNav(context, current, { tree: area.tree });
  return `<aside class="docnav"><div class="docnav-group"><a href="${docHref(area.index.path, context)}">${folioEscapeHtml(area.index.title)}</a></div>${nav}</aside>`;
}

function documentBody(
  doc: Doc,
  area: SiteArea,
  context: FolioStaticBuildContext,
): string {
  const body = renderDocument(doc, context.base);
  const pager = renderFolioStaticPageNav(context, doc, {
    pageNeighbors: getFolioNavigationNeighbors(area.tree, doc.path),
  });
  const main = `<main class="doc-main seo-static-content"><div class="doc-eyebrow">${folioEscapeHtml(doc.group)} · ${String(doc.order).padStart(2, "0")}</div><div class="doc-title-block"><h1>${folioEscapeHtml(doc.title)}</h1>${doc.description ? `<p class="doc-lede">${folioEscapeHtml(doc.description)}</p>` : ""}</div><article class="markdown">${body}</article>${pager}</main>`;
  return `${staticSiteHeader(context)}<div class="docs-app seo-static-docs-app"><div class="docs-shell">${staticDocNav(doc, area, context)}${main}${renderFolioStaticToc(doc.headings)}</div></div>`;
}

function articleBody(
  doc: Doc,
  area: SiteArea,
  context: FolioStaticBuildContext,
): string {
  const body = renderDocument(doc, context.base);
  const reading = renderFolioStaticArticleReader(doc, {
    markdownHtml: body,
    metadataHtml: renderToStaticMarkup(createElement(ArticleByline, { doc, base: context.base })),
    footerHtml: renderToStaticMarkup(createElement(ArticleReferences, { path: doc.path }))
      + renderToStaticMarkup(createElement(SiteAuthors, { base: context.base }))
      + renderFolioStaticPageNav(context, doc, {
        pageNeighbors: getFolioNavigationNeighbors(area.tree, doc.path),
        ariaLabel: "博客文章分页",
      }),
    mobileTocTitle: "本文目录",
    desktopTocTitle: "本文目录",
  });
  return `${staticSiteHeader(context)}<div class="docs-app blog-app seo-static-docs-app"><div class="docs-shell blog-shell">${reading}</div></div>`;
}

function areaBody(area: SiteArea, context: FolioStaticBuildContext): string {
  const { index } = area;
  const title = `<div class="doc-title-block"><h1>${folioEscapeHtml(index.title)}</h1><p class="doc-lede">${folioEscapeHtml(index.description)}</p></div>`;
  const start = staticSiteHeader(context);
  if (area.key === "blogs") {
    const links = orderBlogDocs(area.docs).map((doc) =>
      `<li><a href="${docHref(doc.path, context)}">${folioEscapeHtml(doc.title)}</a><p>${folioEscapeHtml(doc.description)}</p></li>`
    ).join("");
    const archive = `<p><a href="${docHref(blogArchivePath(), context)}">${BLOG_ARCHIVE_LABEL}</a></p>`;
    return `${start}<div class="docs-app blog-app seo-static-docs-app"><div class="docs-shell blog-shell"><main class="doc-main blog-main">${title}${archive}<ol class="static-blogs">${links}</ol></main></div></div>`;
  }
  const links = renderStatic(createElement(AreaLinks, { area }), context);
  return `${start}<div class="docs-app seo-static-docs-app"><div class="docs-shell">${staticDocNav(index, area, context)}<main class="doc-main seo-static-content">${title}${links}</main></div></div>`;
}

function notFoundBody(context: FolioStaticBuildContext): string {
  const main = `<main class="doc-main seo-static-content"><div class="doc-not-found"><h1>这条路径没有内容</h1><p>页面可能已经移动、被删除，或者地址输入有误。</p><a class="btn btn-primary" href="${docHref("/", context)}">返回首页</a></div></main>`;
  return `${staticSiteHeader(context)}${main}`;
}

function routes(context: FolioStaticBuildContext): FolioStaticRoute[] {
  const { siteAreas, blogDocsNewestFirst: orderedBlogDocs } = prepareSiteDocuments(context.docs);
  const footer = renderStatic(createElement(FolioFooter, { footer: siteConfig.footer }), context);
  const result: FolioStaticRoute[] = [
    {
      ...pageMetadata(homePage, context.base),
      body: staticSiteHeader(context) + renderStatic(createElement(Home, { posts: orderedBlogDocs.slice(0, 3) }), context),
    },
    ...portalPages.map(({ Page, ...page }): FolioStaticRoute => ({
      ...pageMetadata(page, context.base),
      body: staticSiteHeader(context) + renderStatic(createElement(Page), context, page.path),
    })),
  ];

  for (const area of siteAreas) {
    result.push({
      ...pageMetadata(area.index, context.base),
      body: areaBody(area, context),
    });
    for (const doc of area.docs) {
      if (doc.path === mobileLandingMeta.path) continue;
      result.push({
        ...pageMetadata(doc, context.base, doc),
        body: doc.root === "blogs"
          ? articleBody(doc, area, context)
          : documentBody(doc, area, context),
        doc,
      });
    }
  }

  for (const number of blogArchivePages(orderedBlogDocs, context.base)) {
    const page = blogArchivePage(orderedBlogDocs, number, context.base);
    if (!page) continue;
    const archive = archiveMetadata(number);
    const rows = page.entries.map((doc, index) => {
      const href = folioEscapeHtml(docHref(doc.path + blogArchiveArticleSearch(number), context));
      return `<article class="blog-archive-item"><span aria-hidden="true" class="blog-archive-dot blog-archive-dot-${(page.offset + index) % 5}"></span><h3><a href="${href}">${folioEscapeHtml(doc.title)}</a></h3><span class="blog-archive-date">${folioEscapeHtml(doc.date ?? "")}</span></article>`;
    }).join("");
    const pager = renderToStaticMarkup(createElement(FolioListPagination, { page }));
    result.push({
      ...pageMetadata(archive, context.base),
      body: `${staticSiteHeader(context)}<div class="docs-app blog-app seo-static-docs-app"><div class="docs-shell blog-shell"><main class="doc-main blog-main"><div class="blog-list-page"><h1>${archive.title}</h1><p><a href="${docHref("/blogs", context)}">返回博客</a></p><section class="blog-archive-section"><div class="blog-archive-list">${rows}</div>${pager}</section></div></main></div></div>`,
    });
  }

  return result.map((route) => ({ ...route, body: route.body + footer }));
}

export const folioStaticBuild: FolioStaticBuildOptions = {
  routes,
  notFound: (context: FolioStaticBuildContext): FolioStaticRoute => ({
    ...pageMetadata(missingPage, context.base),
    body: notFoundBody(context) + renderStatic(createElement(FolioFooter, { footer: siteConfig.footer }), context),
  }),
  locale: "zh_CN",
  siteName: "UIChat Mira",
  // Covers include PNG and SVG files. Folio 0.5 applies image dimensions
  // globally, so avoid declaring the logo's size and MIME for every post.
  twitterCard: "summary_large_image",
  title: (route: FolioStaticRoute, config: FolioConfig): string =>
    `${route.title} · ${config.title}`,
  // The portal only needs the three home links. The full Folio index is a
  // separate import for the readers and search. Use the build's own documents.
  transformTemplate(template, context) {
    const recent = orderBlogDocs(context.docs.filter((doc) => doc.type === "article"))
      .slice(0, 3)
      .map(({ path, title, date, group }) => ({ path, title, date, group }));
    const data = JSON.stringify(recent).replace(/</g, "\\u003c");
    return template.replace("</head>", () => `<script type="application/json" id="mira-recent">${data}</script></head>`);
  },
  sitemap: true,
  robots: true,
};
