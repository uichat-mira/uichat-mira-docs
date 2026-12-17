import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  FolioArticleReader,
  FolioFooter,
  FolioListPagination,
  FolioDocsShell,
  FolioPageNav,
  FolioShareButton,
  getFolioNavigationNeighbors,
  FolioTreeNav,
  type FolioDoc,
} from "@uichat-mira/folio";
import {
  Link,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { siteUrl } from "./site.config";
import { allDocs, blogDocsNewestFirst, siteAreas } from "./content/folio-adapter";
import { type Doc, type SiteArea } from "./content/site-documents";
import { ArticleReferences } from "./content/ArticleReferences";
import { AreaLinks } from "./content/AreaLinks";
import { ArticleByline, AuthorAvatar, SiteAuthors } from "./content/BlogAuthors";
import { orderBlogCategories } from "./content/blog-taxonomy";
import { MIRA_AUTHORS, MIRA_AUTHOR_KEYS } from "./content/authors";
import { BLOG_ARCHIVE_LABEL, blogArchiveArticleSearch, blogArchivePage, blogArchivePages, blogArchivePath } from "./content/blog-archive";
import { renderMiraDocumentMarkdown } from "./content/document-fragments";
import { canonicalRoutePath, canonicalizeInternalHtmlLinks, miraDocumentHref } from "./content/document-links";
import { Header } from "./portal/Header";
import { Home } from "./portal/Home";
import { navigation as navItems, organization, siteConfig } from "./portal/catalog";
import { SearchDialog } from "./portal/Search";
import { portalPages } from "./portal/pages";
import { mobileLandingMeta } from "./content/mobile-landing";

const appBase = import.meta.env.BASE_URL;
function docHref(path: string) {
  return miraDocumentHref(path, appBase);
}
function decodedPathname(path: string) {
  let decoded = path;
  try {
    decoded = decodeURI(path);
  } catch {
    decoded = path;
  }
  return decoded === "/" ? decoded : decoded.replace(/\/+$/, "");
}

const archivePages = blogArchivePages(blogDocsNewestFirst, appBase);
const siteTitle = organization.name;

function pageMeta(path: string) {
  if (path === "/") return { title: organization.motto, description: organization.description };
  const portal = portalPages.find((page) => page.path === path);
  if (portal) return portal;
  const archive = archivePages.find((number) => blogArchivePath(number) === path);
  if (archive) return {
    title: archive === 1 ? BLOG_ARCHIVE_LABEL : BLOG_ARCHIVE_LABEL + " · 第 " + archive + " 页",
    description: "按时间查阅 Mira 博客文章。",
  };
  return allDocs.find((item) => item.path === path) ?? siteAreas.find((area) => area.index.path === path)?.index;
}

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

function NotFoundPage({ onSearch }: { onSearch: () => void }) {
  const location = useLocation();
  const requestedPath = decodedPathname(location.pathname);

  return (
    <>
      <main className="not-found-page">
        <div className="not-found-glow" aria-hidden="true" />
        <div className="not-found-card">
          <div className="not-found-number" aria-hidden="true">404</div>
          <h1>这条路径没有内容</h1>
          <p>
            页面可能已经移动、被删除，或者地址输入有误。你可以返回首页，
            也可以搜索站内已有的文档与博客。
          </p>
          <code className="not-found-path">{requestedPath}</code>
          <div className="not-found-actions">
            <Link className="btn btn-primary" to="/">
              返回首页
            </Link>
            <button className="btn btn-secondary" type="button" onClick={onSearch}>
              搜索站内内容
            </button>
            <Link className="not-found-doc-link" to={canonicalRoutePath("/guide/about/origin")}>
              查看 Mira 文档 →
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}

// Keep desktop share in the Folio actions slot. The mobile drawer owns share below 901px.
const desktopHeaderQuery = "(width > 900px)";
function subscribeDesktopHeader(onChange: () => void) {
  const media = window.matchMedia(desktopHeaderQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
const getDesktopHeader = () => window.matchMedia(desktopHeaderQuery).matches;

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = decodedPathname(location.pathname);
  const currentDoc = allDocs.find((doc) => doc.path === currentPath);
  const hasDesktopHeader = useSyncExternalStore(subscribeDesktopHeader, getDesktopHeader, () => false);
  const article = currentDoc?.root === "blogs" ? currentDoc : undefined;
  const navigation = useMemo(() => article && location.search
    ? navItems.map((item) => item.href === "/blogs"
      ? { ...item, href: blogReturnHref(location.search), activeMatch: ["/blogs"] }
      : item)
    : navItems, [article, location.search]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => document.documentElement.classList.contains("dark"));
  function toggleTheme() {
    const theme = darkMode ? "light" : "dark";
    document.documentElement.classList.toggle("dark", !darkMode);
    document.documentElement.dataset.folioTheme = theme;
    try {
      window.localStorage.setItem("mira-theme", theme);
    } catch {
      // Storage may be disabled by the visitor.
    }
    setDarkMode(!darkMode);
  }
  const previousPath = useRef(currentPath);
  useEffect(() => {
    if (previousPath.current !== currentPath) {
      previousPath.current = currentPath;
      const heading = document.querySelector<HTMLElement>("main h1, .folio-doc-page h1");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    }
  }, [currentPath]);
  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    let fragment = location.hash.slice(1);
    try {
      fragment = decodeURIComponent(fragment);
    } catch {
      // Keep the literal fragment for URLs with malformed escape sequences.
    }
    const target = document.getElementById(fragment);
    // Keep published aliases, but use the heading's scroll clearance.
    const anchor = target?.matches(".mira-document-fragment")
      ? target.closest("h2,h3,h4") ?? target
      : target;
    if (anchor) anchor.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname, location.hash]);
  useEffect(() => {
    const meta = pageMeta(currentPath);
    const title = (meta?.title || "页面不存在") + " · " + siteTitle;
    const canonical = new URL(docHref(meta ? currentPath : "/404"), siteUrl).href;
    document.title = title;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", canonical);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", canonical);
    document.querySelector('meta[name="robots"]')?.setAttribute("content", meta ? "index,follow" : "noindex,nofollow");
    for (const tag of document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]')) {
      tag.setAttribute("content", title);
    }
    for (const tag of document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]')) {
      tag.setAttribute("content", meta?.description || (meta ? organization.description : "页面不存在"));
    }
  }, [currentPath]);
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (document.querySelector(".folio-mobile-panel.is-open")) {
          document.querySelector<HTMLButtonElement>(".folio-mobile-menu-button")?.click();
        }
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
  const openSearch = () => setSearchOpen(true);
  useEffect(() => {
    const pathname = canonicalRoutePath(location.pathname);
    if (pathname !== location.pathname && pageMeta(currentPath)) {
      navigate({ pathname, search: location.search, hash: location.hash }, { replace: true });
    }
  }, [currentPath, location.pathname, location.search, location.hash, navigate]);
  return (
    <>
      <Header
        navigation={navigation}
        currentDoc={currentDoc}
        actions={article && hasDesktopHeader
          ? <FolioShareButton title={article.title} text={article.description} className="folio-icon-button" compact />
          : undefined}
        shareEnabled={Boolean(currentDoc && currentDoc.path !== mobileLandingMeta.path)}
        onSearch={openSearch}
        onToggleTheme={toggleTheme}
        darkMode={darkMode}
      />
      <Routes>
        <Route path="/" element={<Home posts={blogDocsNewestFirst.slice(0, 3)} />} />
        {portalPages.map(({ path, Page }) => (
          <Route key={path} path={path} element={<Page />} />
        ))}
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
        <Route path="*" element={<NotFoundPage onSearch={openSearch} />} />
      </Routes>
      <FolioFooter footer={siteConfig.footer} />
      {searchOpen && <SearchDialog docs={allDocs} onClose={() => setSearchOpen(false)} />}
    </>
  );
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

function blogReturnHref(search: string) {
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
          <div className="blog-category-bar" aria-label="博客分类">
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
  const current = canonicalRoutePath(doc.path);
  const seen = new Set<string>();
  const headings = doc.headings.filter((heading) => {
    if (heading.depth !== 2 || seen.has(heading.text)) return false;
    seen.add(heading.text);
    return true;
  });
  return (
    <div className="docs-app folio-docs-container">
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
    () => canonicalizeInternalHtmlLinks(renderMiraDocumentMarkdown(doc.path, doc.body), appBase),
    [doc.path, doc.body],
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
