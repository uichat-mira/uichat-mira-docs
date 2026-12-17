import { useEffect, useMemo, useRef, type ReactNode } from "react";
import {
  FolioArticleReader,
  FolioListPagination,
  FolioDocsShell,
  FolioPageNav,
  getFolioNavigationNeighbors,
  FolioTreeNav,
  type FolioDoc,
} from "@uichat-mira/folio";
import { Link, Route, useLocation, useNavigate } from "react-router-dom";
import { archiveMetadata } from "./content/metadata";
import folioContent from "virtual:folio/content";
import { prepareSiteDocuments, renderDocument, type Doc, type SiteArea } from "./content/site-documents";
import { ArticleReferences } from "./content/ArticleReferences";
import { AreaLinks } from "./content/AreaLinks";
import { ArticleByline, AuthorAvatar, SiteAuthors } from "./content/BlogAuthors";
import { orderBlogCategories } from "./content/blog-taxonomy";
import { MIRA_AUTHORS, MIRA_AUTHOR_KEYS } from "./content/authors";
import { BLOG_ARCHIVE_LABEL, blogArchiveArticleSearch, blogArchivePage, blogArchivePages, blogArchivePath } from "./content/blog-archive";
import { canonicalRoutePath } from "./content/document-links";
import { useDocumentMenu } from "./content/document-menu";
import { mobileLandingMeta } from "./content/mobile-landing";

const appBase = import.meta.env.BASE_URL;
const { allDocs, blogDocsNewestFirst, siteAreas } = prepareSiteDocuments(folioContent);
const archivePages = blogArchivePages(blogDocsNewestFirst, appBase);

export { allDocs, blogDocsNewestFirst };
export function readingPage(path: string) {
  const archive = archivePages.find((number) => blogArchivePath(number) === path);
  if (archive) return archiveMetadata(archive);
  return allDocs.find((item) => item.path === path) ?? siteAreas.find((area) => area.index.path === path)?.index;
}

export const readingRoutes = (
  <>
    {siteAreas.map((area) => (
      <Route key={area.key} path={area.index.path} element={area.key === "blogs"
        ? <BlogListPage />
        : <DocumentReader area={area} doc={area.index}><AreaLinks area={area} /></DocumentReader>}
      />
    ))}
    {archivePages.map((number) => (
      <Route key={number} path={blogArchivePath(number)} element={<BlogListPage archivePage={number} />} />
    ))}
    {siteAreas.flatMap((area) => area.docs
      .filter((doc) => doc.path !== mobileLandingMeta.path)
      .map((doc) => (
        <Route key={doc.path} path={doc.path} element={<DocPage area={area} doc={doc} />} />
      )))}
  </>
);

function RenderedMarkdown({ html, className = "markdown" }: { html: string; className?: string }) {
  const containerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let rendering = false;
    let queued = false;
    const renderMermaid = async () => {
      if (rendering) {
        queued = true;
        return;
      }
      const nodes = Array.from(container.querySelectorAll<HTMLElement>("[data-mermaid]"));
      if (!nodes.length) return;
      rendering = true;
      try {
        const { default: mermaid } = await import("mermaid");
        const dark = document.documentElement.classList.contains("dark");
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: dark ? "dark" : "base",
          themeVariables: dark ? undefined : {
            fontFamily: "Public Sans, sans-serif",
            primaryColor: "#efe9de",
            primaryTextColor: "#141413",
            lineColor: "#cc785c",
            secondaryColor: "#f5f0e8",
            tertiaryColor: "#faf9f5",
          },
        });
        await Promise.all(nodes.map(async (node, index) => {
          const sourceCode = node.dataset.mermaidSource || "";
          const result = await mermaid.render(`mira-mermaid-${Date.now()}-${index}`, sourceCode);
          node.innerHTML = result.svg;
        }));
      } catch (error) {
        console.warn("Mira Mermaid 图表渲染失败，已保留源码。", error);
        nodes.forEach((node) => {
          node.textContent = node.dataset.mermaidSource || "";
        });
      } finally {
        rendering = false;
        if (queued) {
          queued = false;
          void renderMermaid();
        }
      }
    };
    void renderMermaid();
    const observer = new MutationObserver(() => void renderMermaid());
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [html]);
  return <article ref={containerRef} className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

function BlogHeaderVisual() {
  return (
    <div className="blog-header-visual" aria-hidden="true">
      <svg
        className="blog-header-orbit"
        viewBox="0 0 520 520"
        role="presentation"
      >
        <defs>
          <linearGradient id="blogOrbitWarm" x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#f4bb64" />
            <stop offset="55%" stopColor="#cc785c" />
            <stop offset="100%" stopColor="#cc785c" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="blogOrbitCool" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" stopColor="#8bd0bf" />
            <stop offset="100%" stopColor="#6b9edf" />
          </linearGradient>
        </defs>
        <circle className="orbit-track orbit-track-outer" cx="260" cy="260" r="202" />
        <circle className="orbit-track orbit-track-middle" cx="260" cy="260" r="165" />
        <circle className="orbit-track orbit-track-inner" cx="260" cy="260" r="132" />
        <circle className="orbit-segment orbit-segment-warm" cx="260" cy="260" r="176" />
        <circle className="orbit-segment orbit-segment-cool" cx="260" cy="260" r="208" />
        <circle className="orbit-segment orbit-segment-thin" cx="260" cy="260" r="147" />
        <g className="orbit-core-wrap">
          <circle className="orbit-core-glow" cx="260" cy="260" r="68" />
          <path
            className="orbit-atom orbit-atom-a"
            d="M260 190c25 0 46 31 46 70s-21 70-46 70-46-31-46-70 21-70 46-70Z"
          />
          <path
            className="orbit-atom orbit-atom-b"
            d="M194 240c18-18 55-10 83 17s35 65 17 83-55 10-83-17-35-65-17-83Z"
          />
          <path
            className="orbit-atom orbit-atom-c"
            d="M205 309c-9-24 12-55 47-70s71-8 80 16-12 55-47 70-71 8-80-16Z"
          />
          <circle className="orbit-dot" cx="260" cy="260" r="9" />
        </g>
      </svg>
      <span className="blog-header-noise blog-header-noise-a" />
      <span className="blog-header-noise blog-header-noise-b" />
    </div>
  );
}
function BlogMaintainersSection() {
  return (
    <section className="blog-maintainers">
      <div className="maintainer-grid">
        <div className="maintainer-stack-head">
          <h2>关于作者</h2>
        </div>
        {MIRA_AUTHOR_KEYS.map((key) => {
          const author = MIRA_AUTHORS[key];
          return (
            <article className="maintainer-card" key={key}>
              <div className="maintainer-mark" aria-hidden="true">
                <AuthorAvatar author={key} base={appBase} />
              </div>
              <div>
                <div className="maintainer-head">
                  <h3>{author.name}</h3>
                  <div className="maintainer-meta">
                    {author.listingMeta.map((item) => (
                      <span className="maintainer-pill" key={item}>{item}</span>
                    ))}
                  </div>
                </div>
                <p className="maintainer-body">{author.listingBio}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <div className="docs-app blog-app">
      <div className="docs-shell blog-shell">{children}</div>
    </div>
  );
}

export function blogReturnHref(search: string) {
  const params = new URLSearchParams(search);
  if (params.get("category") !== "归档") return `/blogs/${search}`;
  const previousPage = Number(params.get("archivePage")) || 1;
  return canonicalRoutePath(blogArchivePath(archivePages.includes(previousPage) ? previousPage : 1));
}

function BlogListPage({ archivePage }: { archivePage?: number }) {
  const location = useLocation();
  const navigate = useNavigate();
  const blogCategories = orderBlogCategories(
    blogDocsNewestFirst
      .map((doc) => doc.group.trim())
      .filter((group) => group && group !== "归档"),
  );
  const tabs = ["全部", ...blogCategories, "归档"];
  const requestedCategory = new URLSearchParams(location.search).get("category") || "全部";
  const activeCategory = archivePage ? "归档" : tabs.includes(requestedCategory) ? requestedCategory : "全部";
  const isArchiveView = activeCategory === "归档";
  const timelineDocs = activeCategory === "全部"
    ? blogDocsNewestFirst
    : blogDocsNewestFirst.filter((doc) => doc.group === activeCategory);
  const archive = isArchiveView ? blogArchivePage(blogDocsNewestFirst, archivePage ?? 1, appBase) : null;
  return (
    <BlogLayout>
      <main className="doc-main blog-main">
        <div className="blog-list-page">
          <header className="blog-header">
            <div className="blog-header-copy">
              <h1>
                人与 AI 一起，
                <br />
                记录创造的过程。
              </h1>
              <p className="blog-lede">
                从一条技术新闻到一次版本发布，读读我们如何做产品、写代码。
              </p>
            </div>
            <BlogHeaderVisual />
          </header>
          <div className="blog-category-bar" role="group" aria-label="博客分类">
            <div className="tab-row-wrap">
              <div className="tab-row">
                {tabs.map((tab) => tab === "归档" ? (
                  <Link className={`tab${isArchiveView ? " active" : ""}`} key={tab}
                    to={canonicalRoutePath(blogArchivePath())} aria-current={isArchiveView ? "page" : undefined}>
                    {BLOG_ARCHIVE_LABEL}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={`tab${activeCategory === tab ? " active" : ""}`}
                    aria-pressed={activeCategory === tab}
                    key={tab}
                    onClick={() => {
                      const search = tab === "全部"
                        ? ""
                        : `?category=${encodeURIComponent(tab)}`;
                      navigate(`/blogs/${search}`, { replace: true });
                    }}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {archive ? (
            <section className="blog-archive-section">
              <div className="blog-archive-list">
                {archive.entries.map((doc, index) => (
                  <article className="blog-archive-item" key={doc.path}>
                    <span
                      aria-hidden="true"
                      className={`blog-archive-dot blog-archive-dot-${(archive.offset + index) % 5}`}
                    />
                    <h3>
                      <Link to={{ pathname: canonicalRoutePath(doc.path), search: blogArchiveArticleSearch(archive.number) }}>
                        {doc.title}
                      </Link>
                    </h3>
                    <span className="blog-archive-date">{doc.date}</span>
                  </article>
                ))}
              </div>
              <FolioListPagination page={archive} />
            </section>
          ) : (
            <section className="blog-editorial-band">
              <div className="editorial-timeline">
                <div className="timeline-list">
                  {timelineDocs.length ? (
                    timelineDocs.map((doc, index) => (
                      <article className="timeline-item" key={doc.path}>
                        <div className="timeline-content">
                          <div className="post-meta">
                            {doc.date ? <span>{doc.date}</span> : null}
                            {doc.date ? <span className="dot" /> : null}
                            <span>{doc.group}</span>
                          </div>
                          <h3>
                            <Link to={{ pathname: canonicalRoutePath(doc.path), search: location.search }}>
                              {doc.title}
                            </Link>
                          </h3>
                          <p className="post-excerpt">{doc.description}</p>
                        </div>
                        {index < timelineDocs.length - 1 ? (
                          <span className="timeline-divider" aria-hidden="true" />
                        ) : null}
                      </article>
                    ))
                  ) : (
                    <p className="timeline-empty">这个分类下还没有文章。</p>
                  )}
                </div>
              </div>
              <aside className="editorial-side">
                <BlogMaintainersSection />
              </aside>
            </section>
          )}
        </div>
      </main>
    </BlogLayout>
  );
}

function DocumentReader({ area, doc, children }: { area: SiteArea; doc: FolioDoc; children: ReactNode }) {
  const reader = useDocumentMenu();
  const current = canonicalRoutePath(doc.path);
  const seen = new Set<string>();
  const headings = doc.headings.filter((heading) => {
    if (heading.depth !== 2 || seen.has(heading.text)) return false;
    seen.add(heading.text);
    return true;
  });
  return (
    <div ref={reader} className="docs-app folio-docs-container">
      <FolioDocsShell
        doc={{ ...doc, headings }}
        docs={area.docs}
        renderNav={({ onNavigate }) => (
          <aside className="folio-tree-nav">
            <div className="docnav-group">
              <Link
                aria-current={doc.path === area.index.path ? "page" : undefined}
                to={canonicalRoutePath(area.index.path)}
                onClick={onNavigate}
              >
                {area.index.title}
              </Link>
            </div>
            <FolioTreeNav tree={area.tree} currentPath={current} collapsible={false} onNavigate={onNavigate} />
          </aside>
        )}
        pageNeighbors={getFolioNavigationNeighbors(area.tree, current)}
      >
        {children}
      </FolioDocsShell>
    </div>
  );
}

function DocPage({ area, doc }: { area: SiteArea; doc: Doc }) {
  const html = useMemo(
    () => renderDocument(doc, appBase),
    [doc],
  );
  if (doc.root !== "blogs") {
    return (
      <DocumentReader area={area} doc={doc}>
        <RenderedMarkdown html={html} className="markdown folio-markdown" />
      </DocumentReader>
    );
  }
  return (
    <BlogLayout>
      <FolioArticleReader
        doc={doc}
        metadata={<ArticleByline doc={doc} base={appBase} />}
        desktopTocTitle="本文目录"
        footer={
          <>
            <ArticleReferences path={doc.path} />
            <SiteAuthors base={appBase} />
            <FolioPageNav {...getFolioNavigationNeighbors(area.tree, doc.path)} ariaLabel="博客文章分页" />
          </>
        }
      >
        <RenderedMarkdown html={html} className="folio-markdown" />
      </FolioArticleReader>
    </BlogLayout>
  );
}
