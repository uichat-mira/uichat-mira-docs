import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type SyntheticEvent,
} from "react";
import {
  FolioArticleReader,
  FolioFooter,
  FolioListPagination,
  FolioDocsShell,
  FolioPageNav,
  FolioShareButton,
  FolioToc,
  FolioTreeNav,
  type FolioContentTree,
  type FolioPageNavTarget,
} from "@uichat-mira/folio";
import {
  ChevronDown,
  Code2,
  Compass,
  ChevronUp,
  FileCode2,
  FileQuestion,
  Menu,
  Network,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  Link,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { directoryLabels, siteUrl } from "./site.config";
import {
  allDocs,
  pageDirectories,
  blogDocsNewestFirst,
  compareDocs,
  type Doc,
} from "./content/folio-adapter";
import {
  blogCategoryIconKey,
  orderBlogCategories,
  type BlogCategoryIconKey,
} from "./content/blog-taxonomy";
import {
  MIRA_AUTHORS,
  MIRA_AUTHOR_KEYS,
  resolveAuthorAvatar,
  type AuthorKey,
} from "./content/authors";
import { BLOG_ARCHIVE_LABEL, blogArchiveArticleSearch, blogArchivePage, blogArchivePages, blogArchivePath } from "./content/blog-archive";
import { renderMiraDocumentMarkdown } from "./content/document-fragments";
import { canonicalRoutePath, canonicalizeInternalHtmlLinks, miraDocumentHref } from "./content/document-links";
import { Header } from "./portal/Header";
import { Home } from "./portal/Home";
import { navigation as navItems, organization, siteConfig } from "./portal/catalog";
import { SearchDialog } from "./portal/Search";
import MobileLandingPage from "./pages/MobileLandingPage";
import AboutLandingPage from "./pages/AboutLandingPage";
import { mobileLandingMeta } from "./content/mobile-landing";
import { aboutLandingMeta } from "./content/about-landing";

type SiteArea = {
  key: string;
  title: string;
  description: string;
  docs: Doc[];
  path: string;
  href: string;
};
const appBase = import.meta.env.BASE_URL;
const VISUAL_CONTENT_ROOT = "design-md";
const VISUAL_NAV_DIRECTORY = "视觉";
function navigationDirectory(doc: Doc) {
  return doc.root === VISUAL_CONTENT_ROOT ? VISUAL_NAV_DIRECTORY : doc.directory;
}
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

const siteAreaRoots = [
  ...new Set(
    [...pageDirectories, ...allDocs.map((doc) => doc.root)],
  ),
];
const siteAreas: SiteArea[] = siteAreaRoots
  .map((root) => {
    const docs = allDocs
      .filter((doc) => doc.root === root)
      .sort(compareDocs);
    const first = docs.find((doc) => doc.root === root) ?? docs[0];
    const path = `/${root}`;
    return {
      key: root,
      title:
        root === "guide"
          ? "指南"
          : root === "api"
            ? "API"
            : root === VISUAL_CONTENT_ROOT
              ? "视觉"
              : first?.nav ||
                (root === "blogs"
                  ? "博客"
                  : root
                      .replace(/[-_]+/g, " ")
                      .replace(/\b\w/g, (letter) => letter.toUpperCase())),
      description: first?.description || "",
      docs,
      path,
      href: docHref(path),
    };
  })
  .filter((area) => area.docs.length > 0);
const blogArea = siteAreas.find((area) => area.key === "blogs");
const archivePages = blogArchivePages(blogDocsNewestFirst, appBase);
const articleDocs = allDocs.filter((doc) => doc.group !== "导航");
const localMiraAvatarUrl = `${appBase}mira-avatar.png`;
function handleMiraAvatarError(event: SyntheticEvent<HTMLImageElement>) {
  if (event.currentTarget.dataset.avatarFallbackApplied) return;
  event.currentTarget.dataset.avatarFallbackApplied = "true";
  event.currentTarget.src = localMiraAvatarUrl;
}
const siteTitle = organization.name;

function pageMeta(path: string) {
  if (path === "/") return { title: organization.motto, description: organization.description };
  if (path === aboutLandingMeta.path) return aboutLandingMeta;
  if (path === mobileLandingMeta.path) return mobileLandingMeta;
  const archive = archivePages.find((number) => blogArchivePath(number) === path);
  if (archive) return {
    title: archive === 1 ? BLOG_ARCHIVE_LABEL : BLOG_ARCHIVE_LABEL + " · 第 " + archive + " 页",
    description: "按时间查阅 Mira 博客文章。",
  };
  return allDocs.find((item) => item.path === path) ?? siteAreas.find((area) => area.path === path);
}

const authorProfiles = MIRA_AUTHORS;
function uniqueAuthors(authors?: AuthorKey[]) {
  return [...new Set((authors || []).filter(Boolean))] as AuthorKey[];
}
function getDocAuthors(doc: Doc) {
  const authors = uniqueAuthors(doc.author);
  // The article controls the order when both credits are explicit.
  if (doc.writingMode === "co-authored" && authors.length < 2) {
    return ["tomz", "mira"] as AuthorKey[];
  }
  return authors.length ? authors : (["tomz"] as AuthorKey[]);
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

function RoutedApp() {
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
        <Route
          path={mobileLandingMeta.path}
          element={<MobileLandingPage footer={null} />}
        />
        <Route
          path={aboutLandingMeta.path}
          element={<AboutLandingPage footer={null} />}
        />
        <Route element={<DocsLayout />}>
          <Route path="/guide/sitemap" element={<DocPage path="/guide/sitemap" />} />
          {siteAreas.map((area) => (
            <Route
              key={area.key}
              path={`/${area.key}`}
              element={<AreaPage area={area} />}
            />
          ))}
          {blogArea && archivePages.map((number) => (
            <Route key={number} path={blogArchivePath(number)} element={<BlogListPage area={blogArea} archivePage={number} />} />
          ))}
          {allDocs
            .filter(
              (doc) =>
                doc.path !== "/guide/sitemap" &&
                doc.path !== mobileLandingMeta.path,
            )
            .map((doc) => (
              <Route
                key={doc.path}
                path={doc.path}
                element={<DocPage path={doc.path} />}
              />
            ))}
        </Route>
        <Route path="*" element={<NotFoundPage onSearch={openSearch} />} />
      </Routes>
      <FolioFooter footer={siteConfig.footer} />
      {searchOpen && <SearchDialog docs={articleDocs} onClose={() => setSearchOpen(false)} />}
    </>
  );
}

export default function App() {
  return <RoutedApp />;
}

function directoryTitle(directory: string) {
  if (directoryLabels[directory]) return directoryLabels[directory];
  return directory
    .split("/")
    .filter(Boolean)
    .map((part) =>
      part
        .replace(/[-_]+/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase()),
    )
    .join(" / ");
}
function docsByDirectory(docs: Doc[]) {
  return [...new Set(docs.map(navigationDirectory))]
    .map((directory) => ({
      directory,
      docs: docs
        .filter((doc) => navigationDirectory(doc) === directory)
        .sort(compareDocs),
    }))
    .sort((left, right) => {
      if (left.directory === VISUAL_NAV_DIRECTORY) return 1;
      if (right.directory === VISUAL_NAV_DIRECTORY) return -1;
      return 0;
    });
}
const blogCategoryIcons: Record<BlogCategoryIconKey, LucideIcon> = {
  compass: Compass,
  code: Code2,
  sparkles: Sparkles,
  file: FileCode2,
};

function blogCategoryIcon(category: string): LucideIcon {
  return blogCategoryIcons[blogCategoryIconKey(category)];
}
type BlogMaintainer = {
  key: string;
  title: string;
  body: string;
  meta: readonly string[];
  avatar?: string;
};
const blogMaintainers: readonly BlogMaintainer[] = MIRA_AUTHOR_KEYS.map((key) => {
  const author = MIRA_AUTHORS[key];
  return {
    key,
    title: author.name,
    body: author.listingBio,
    meta: author.listingMeta,
    avatar: resolveAuthorAvatar(author.avatar, import.meta.env.BASE_URL),
  };
});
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
function BlogThumbVisual({ category }: { category: string }) {
  const Icon = blogCategoryIcon(category);
  return (
    <div className="retro-thumb" aria-hidden="true">
      <div className="retro-thumb-grid" />
      <div className="retro-thumb-ring" />
      <div className="retro-thumb-core">
        <Icon size={42} strokeWidth={1.6} />
      </div>
    </div>
  );
}
function BlogMaintainersSection({
  items = blogMaintainers,
  className = "",
}: {
  items?: readonly BlogMaintainer[];
  className?: string;
}) {
  return (
    <section className={`blog-maintainers${className ? ` ${className}` : ""}`}>
      <div className="maintainer-grid">
        <div className="maintainer-stack-head">
          <h3>关于作者</h3>
        </div>
        {items.map((maintainer) => (
          <article className="maintainer-card" key={maintainer.key}>
            <div
              className={`maintainer-mark${maintainer.avatar ? " has-avatar" : ""}`}
              aria-hidden="true"
            >
              {maintainer.avatar ? (
                <img
                  alt=""
                  className="maintainer-avatar"
                  src={maintainer.avatar}
                />
              ) : (
                <span className="maintainer-mark-core" />
              )}
            </div>
            <div>
              <div className="maintainer-head">
                <h3>{maintainer.title}</h3>
                <div className="maintainer-meta">
                  {maintainer.meta.map((item) => (
                    <span className="maintainer-pill" key={item}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              <p className="maintainer-body">{maintainer.body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
function AreaDocNav({ area, current, onNavigate, className = "docnav" }: {
  area: SiteArea;
  current: string;
  onNavigate?: () => void;
  className?: string;
}) {
  // The published directory taxonomy is site data, not Folio's route hierarchy.
  const tree = useMemo<FolioContentTree>(() => ({
    rootPath: area.path,
    roots: docsByDirectory(area.docs).map(({ directory, docs }) => ({
      path: `section:${directory}`,
      title: directory ? directoryTitle(directory) : "文档",
      kind: "section",
      children: docs.map((doc) => {
        const path = canonicalRoutePath(doc.path);
        return { path, title: doc.title, doc: { ...doc, path }, children: [] };
      }),
    })),
  }), [area]);
  return (
    <aside className={className}>
      <h5>目录</h5>
      <div className="docnav-group">
        <h5>
          <Link
            aria-current={current === area.path ? "page" : undefined}
            to={canonicalRoutePath(area.path)}
            onClick={onNavigate}
          >
            {area.title}
          </Link>
        </h5>
      </div>
      <FolioTreeNav tree={tree} currentPath={canonicalRoutePath(current)} collapsible={false} onNavigate={onNavigate} />
    </aside>
  );
}
function MobileDocsBar({ currentDoc, tocOpen, onMenu, onToc }: { currentDoc?: Doc; tocOpen: boolean; onMenu: () => void; onToc: () => void }) {
  const hasToc = Boolean(currentDoc?.directoryHeadings.length);
  return <div className="docs-mobile-bar">
    <button type="button" onClick={onMenu} aria-label="打开文档菜单"><Menu size={15} aria-hidden="true" />菜单</button>
    <button type="button" onClick={onToc} disabled={!hasToc} aria-expanded={hasToc ? tocOpen : undefined} aria-controls={hasToc ? "mobile-page-toc" : undefined}>
      页面导航{tocOpen ? <ChevronUp size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
    </button>
  </div>;
}
function MobileDocsDrawer({ area, current, onClose }: { area?: SiteArea; current: string; onClose: () => void }) {
  if (!area) return null;
  return <div className="mobile-docs-overlay" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><aside className="mobile-docs-drawer" aria-label="文档菜单"><div className="mobile-docs-drawer-head"><span>菜单</span><button type="button" onClick={onClose} aria-label="关闭菜单"><X size={18} aria-hidden="true" /></button></div><AreaDocNav area={area} current={current} /></aside></div>;
}
function MobilePageToc({ doc, onClose }: { doc: Doc; onClose: () => void }) {
  return (
    <div className="mobile-page-toc" id="mobile-page-toc">
      <div className="mobile-page-toc-head">
        <span>页面导航</span>
        <button type="button" onClick={onClose} aria-label="关闭页面导航">
          <X size={17} aria-hidden="true" />
        </button>
      </div>
      <FolioToc headings={doc.directoryHeadings} title="页面导航" onNavigate={onClose} />
    </div>
  );
}
function DocsLayout() {
  const location = useLocation();
  const currentPath = decodedPathname(location.pathname);
  const currentDoc = allDocs.find((item) => item.path === currentPath);
  const currentArea = currentDoc
    ? siteAreas.find((area) => area.key === currentDoc.root)
    : siteAreas.find(
        (area) =>
          currentPath === area.path || currentPath.startsWith(`${area.path}/`),
      );
  const isBlogArea = currentArea?.key === "blogs";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileTocOpen(false);
  }, [location.pathname]);
  // Ordinary document routes own their Folio reader. Section landing pages
  // and the sitemap retain their existing composition.
  if (currentDoc && currentArea && !isBlogArea && currentPath !== "/guide/sitemap") {
    return <Outlet />;
  }
  return (
    <div className={`docs-app${isBlogArea ? " blog-app" : ""}`}>
      {!isBlogArea && <MobileDocsBar currentDoc={currentDoc} tocOpen={mobileTocOpen} onMenu={() => setMobileMenuOpen(true)} onToc={() => setMobileTocOpen((value) => !value)} />}
      {mobileMenuOpen && !isBlogArea ? <MobileDocsDrawer area={currentArea} current={currentPath} onClose={() => setMobileMenuOpen(false)} /> : null}
      {mobileTocOpen && currentDoc && !isBlogArea ? <MobilePageToc doc={currentDoc} onClose={() => setMobileTocOpen(false)} /> : null}
      <div className={`docs-shell${isBlogArea ? " blog-shell" : ""}`}>
        {!isBlogArea && currentArea ? (
          <AreaDocNav area={currentArea} current={currentPath} />
        ) : null}
        {currentDoc?.root === "blogs" ? <Outlet /> : (
          <main className={`doc-main${isBlogArea ? " blog-main" : ""}`}>
            <Outlet />
          </main>
        )}
        {!isBlogArea && currentDoc ? <FolioToc headings={currentDoc.directoryHeadings} /> : null}
      </div>
    </div>
  );
}
function blogReturnHref(search: string) {
  const params = new URLSearchParams(search);
  if (params.get("category") !== "归档") return `/blogs/${search}`;
  const previousPage = Number(params.get("archivePage")) || 1;
  return canonicalRoutePath(blogArchivePath(archivePages.includes(previousPage) ? previousPage : 1));
}

function BlogListPage({ area, archivePage }: { area: SiteArea; archivePage?: number }) {
  const location = useLocation();
  const navigate = useNavigate();
  const blogCategories = orderBlogCategories(
    area.docs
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
  const visibleMaintainers = blogMaintainers;
  return (
    <>
      <div className="blog-list-page">
        <header className="blog-header">
          <div className="blog-header-copy">
            <h1>
              一个人和他的 AI，
              <br />
              做产品的地方。
            </h1>
            <p className="blog-lede">
              记录 Mira 雷达捕获的外部信号、产品判断、工程实践与持续开发过程。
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
              <BlogMaintainersSection
                className="blog-maintainers-inline"
                items={visibleMaintainers}
              />
            </aside>
          </section>
        )}
      </div>
    </>
  );
}
function ArticleByline({ doc }: { doc: Doc }) {
  const authors = getDocAuthors(doc);
  return (
    <div className="folio-doc-meta mira-article-byline" role="group" aria-label="文章信息">
      {authors.map((key) => {
        const author = authorProfiles[key];
        return (
          <span className="folio-doc-meta__author" key={key}>
            <span className="folio-doc-meta__avatar" aria-hidden="true">
              {author.name.slice(0, 1)}
              <img
                alt=""
                src={resolveAuthorAvatar(author.avatar, import.meta.env.BASE_URL)}
                loading="lazy"
                onError={key === "mira" ? handleMiraAvatarError : undefined}
              />
            </span>
            <span className="folio-doc-meta__name">{author.name}</span>
          </span>
        );
      })}
      {doc.date ? (
        <span className="folio-doc-meta__detail">
          <span className="folio-doc-meta__separator" aria-hidden="true">/</span>
          <span>{doc.date}</span>
        </span>
      ) : null}
      {doc.readTime ? (
        <span className="folio-doc-meta__detail">
          <span className="folio-doc-meta__separator" aria-hidden="true">/</span>
          <span>{doc.readTime}</span>
        </span>
      ) : null}
      <span className="folio-doc-meta__detail">
        <span className="folio-doc-meta__separator" aria-hidden="true">/</span>
        <span>{doc.group}</span>
      </span>
    </div>
  );
}

function SiteAuthors() {
  return (
    <section className="mira-site-authors" aria-labelledby="mira-site-authors-title">
      <div className="mira-site-authors__heading">
        <span>AUTHORS</span>
        <h2 id="mira-site-authors-title">本站作者</h2>
      </div>
      <div className="mira-site-authors__grid">
        {MIRA_AUTHOR_KEYS.map((key) => {
          const author = authorProfiles[key];
          return (
            <article className="mira-site-author" key={key}>
              <span className="folio-doc-meta__avatar mira-site-author__avatar" aria-hidden="true">
                {author.name.slice(0, 1)}
                <img
                  alt=""
                  src={resolveAuthorAvatar(author.avatar, import.meta.env.BASE_URL)}
                  loading="lazy"
                  onError={key === "mira" ? handleMiraAvatarError : undefined}
                />
              </span>
              <div>
                <div className="mira-site-author__role">{author.roleLabel}</div>
                <h3>{author.name}</h3>
                <p>{author.bio}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function BlogPostPage({
  doc,
  html,
  previous,
  next,
}: {
  doc: Doc;
  html: string;
  previous?: FolioPageNavTarget;
  next?: FolioPageNavTarget;
}) {
  return (
    <FolioArticleReader
      doc={doc}
      metadata={<ArticleByline doc={doc} />}
      desktopTocTitle="本文目录"
      footer={
        <>
          <SiteAuthors />
          <FolioPageNav previous={previous} next={next} ariaLabel="博客文章分页" />
        </>
      }
    >
      <RenderedMarkdown html={html} className="folio-markdown" />
    </FolioArticleReader>
  );
}
function AreaPage({ area }: { area: SiteArea }) {
  if (!area.docs.length)
    return (
      <div className="doc-not-found">
        <FileQuestion size={42} strokeWidth={1.5} aria-hidden="true" />
        <div className="doc-eyebrow">404 · EMPTY SECTION</div>
        <h1>页面不存在</h1>
        <p>这个目录已经创建，但还没有可展示的文档内容。</p>
        <Link className="btn btn-secondary" to="/">
          返回首页
        </Link>
      </div>
    );
  if (area.key === "blogs") return <BlogListPage area={area} />;
  const directoryGroups = docsByDirectory(area.docs);
  return (
    <>
      <div className="doc-eyebrow">SECTION · {area.key.toUpperCase()}</div>
      <div className="doc-title-block">
        <h1>{area.title}</h1>
        {area.description ? <p className="doc-lede">{area.description}</p> : null}
      </div>
      <div className="docs-sitemap-grid">
        <section className="area-overview-card">
          <div className="area-directory-groups">
            {directoryGroups.map((group) => {
              const firstDoc = group.docs[0];
              return (
                <div
                  className="area-directory-group"
                  key={group.directory || "root"}
                >
                  <h4>
                    {group.directory
                      ? directoryTitle(group.directory)
                      : area.title}
                  </h4>
                  <p>
                    {firstDoc?.description || `${group.docs.length} 篇文档`}
                  </p>
                  <ol>
                    {group.docs.map((doc) => (
                      <li key={doc.path}>
                        <Link to={canonicalRoutePath(doc.path)}>
                          {doc.title}
                          <span>→</span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
function DocPage({ path }: { path: string }) {
  const doc = allDocs.find((item) => item.path === path) || allDocs[0];
  const scopedArticleDocs = articleDocs
    .filter((item) => item.root === doc.root)
    .sort(compareDocs);
  const index = scopedArticleDocs.findIndex((item) => item.path === doc.path);
  const pageLink = (item?: Doc) => item && { title: item.title, path: canonicalRoutePath(item.path) };
  const previous = index > 0 ? pageLink(scopedArticleDocs[index - 1]) : undefined;
  const next = index >= 0 ? pageLink(scopedArticleDocs[index + 1]) : undefined;
  const html = useMemo(
    () => canonicalizeInternalHtmlLinks(renderMiraDocumentMarkdown(doc.path, doc.body), appBase),
    [doc.path, doc.body],
  );
  if (doc.root === "blogs") {
    return <BlogPostPage doc={doc} html={html} previous={previous} next={next} />;
  }
  const area = siteAreas.find((candidate) => candidate.key === doc.root);
  if (area && path !== "/guide/sitemap") {
    return (
      <div className="docs-app folio-docs-container">
        <FolioDocsShell
          doc={{ ...doc, headings: doc.directoryHeadings }}
          docs={area.docs}
          renderNav={({ onNavigate }) => (
            <AreaDocNav area={area} current={doc.path} className="folio-tree-nav" onNavigate={onNavigate} />
          )}
          pageNeighbors={{ previous, next }}
        >
          <RenderedMarkdown html={html} className="markdown folio-markdown" />
        </FolioDocsShell>
      </div>
    );
  }
  return (
    <>
      <div className="doc-eyebrow">
        {doc.group} · {String(doc.order).padStart(2, "0")}
      </div>
      <div className="doc-title-block">
        <h1>{doc.title}</h1>
        {doc.description ? <p className="doc-lede">{doc.description}</p> : null}
      </div>
      <RenderedMarkdown html={html} />
      {path === "/guide/sitemap" ? (
        <DynamicSitemap />
      ) : (
        <FolioPageNav previous={previous} next={next} />
      )}
    </>
  );
}
function DynamicSitemap() {
  return (
    <div className="docs-sitemap-grid">
      {siteAreas.map((section, index) => (
        <section key={section.key}>
          <div className="map-number">0{index + 1}</div>
          <div>
            <span className="map-key">{section.key.toUpperCase()}</span>
            <h3>{section.title}</h3>
            <p>{section.description}</p>
            <ol>
              {section.docs.map((doc) => (
                <li key={doc.path}>
                  <Link to={canonicalRoutePath(doc.path)}>
                    {doc.title}
                    <span>→</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ))}
    </div>
  );
}
