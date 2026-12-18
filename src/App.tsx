import { use, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { FolioFooter, FolioShareButton } from "@uichat-mira/folio";
import {
  Link,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { homePage, missingPage, pageMetadata, updateHead } from "./content/metadata";
import { loadReading } from "./content/load-reading";
import { canonicalRoutePath } from "./content/document-links";
import { Header } from "./portal/Header";
import { Home, type RecentPost } from "./portal/Home";
import { navigation as navItems, siteConfig } from "./portal/catalog";
import { SearchDialog } from "./portal/Search";
import { portalPages } from "./portal/pages";

const appBase = import.meta.env.BASE_URL;
const recent = document.getElementById("mira-recent")?.textContent;
const initialPosts: RecentPost[] | undefined = recent ? JSON.parse(recent) : undefined;

function decodedPathname(path: string) {
  let decoded = path;
  try {
    decoded = decodeURI(path);
  } catch {
    decoded = path;
  }
  return decoded === "/" ? decoded : decoded.replace(/\/+$/, "");
}

function ReaderUnavailable() {
  return (
    <main className="not-found-page">
      <div className="not-found-card">
        <h1>阅读页面暂未载入</h1>
        <p>网络连接可能中断，或网站刚刚更新。重新打开本页即可读取静态正文。</p>
        <div className="not-found-actions">
          <button className="btn btn-primary" type="button" onClick={() => window.location.reload()}>重新打开本页</button>
          <Link className="btn btn-secondary" to="/">返回首页</Link>
        </div>
      </div>
    </main>
  );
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
  const portal = currentPath === "/" ? homePage : portalPages.find((page) => page.path === currentPath);
  // Vite dev does not have the static head. Use live Folio data there, too.
  const library = !portal || !initialPosts ? use(loadReading()) : undefined;
  const page = portal ?? library?.readingPage(currentPath);
  const currentDoc = portal ? undefined : library?.allDocs.find((doc) => doc.path === currentPath);
  const posts = initialPosts ?? library?.blogDocsNewestFirst.slice(0, 3) ?? [];
  const unavailable = !portal && library === null;
  const hasDesktopHeader = useSyncExternalStore(subscribeDesktopHeader, getDesktopHeader, () => false);
  const article = currentDoc?.root === "blogs" ? currentDoc : undefined;
  const navigation = useMemo(() => article && library && location.search
    ? navItems.map((item) => item.href === "/blogs"
      ? { ...item, href: library.blogReturnHref(location.search), activeMatch: ["/blogs"] }
      : item)
    : navItems, [article, library, location.search]);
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
  // A second activation of the same section must return to it. Changing
  // only the blog filter, on the other hand, keeps its scroll position.
  const sectionVisit = location.hash && location.key;
  useEffect(() => {
    const changed = previousPath.current !== currentPath;
    previousPath.current = currentPath;
    let fragment = location.hash.slice(1);
    try {
      fragment = decodeURIComponent(fragment);
    } catch {
      // Keep the literal fragment for URLs with malformed escape sequences.
    }
    const target = fragment ? document.getElementById(fragment) : null;
    // Keep keyboard traversal and scroll position together. Old fragment
    // aliases live inside the heading with the correct toolbar clearance.
    const anchor = target?.matches(".mira-document-fragment")
      ? target.closest<HTMLElement>("h2,h3,h4") ?? target
      : target;
    if (anchor) anchor.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
    const focus = anchor ?? (changed ? document.querySelector<HTMLElement>("main h1") : null);
    if (focus) {
      if (focus.tabIndex < 0) focus.tabIndex = -1;
      focus.focus({ preventScroll: true });
    }
  }, [currentPath, location.hash, sectionVisit]);
  useEffect(() => {
    if (unavailable) {
      document.title = "阅读页面暂未载入 · UIChat Mira";
      return;
    }
    updateHead(pageMetadata(page ?? missingPage, appBase, currentDoc), appBase);
  }, [page, currentDoc, unavailable]);
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        // A link hidden by closing a drawer cannot receive focus on Escape.
        const opener = document.querySelector<HTMLElement>(
          ".folio-mobile-menu-button[aria-expanded=true], .folio-nav-menu.is-open .folio-nav-menu__trigger, " +
          ".folio-docs-mobile-bar__menu[aria-expanded=true], .folio-docs-mobile-bar__toc[aria-expanded=true]",
        );
        opener?.focus({ preventScroll: true });
        if (opener?.matches(".folio-docs-mobile-bar__menu")) {
          document.querySelector<HTMLButtonElement>(".folio-docs-drawer__head button")?.click();
        } else opener?.click();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
  const openSearch = () => setSearchOpen(true);
  useEffect(() => {
    const pathname = canonicalRoutePath(location.pathname);
    if (pathname !== location.pathname && page) {
      navigate({ pathname, search: location.search, hash: location.hash }, { replace: true });
    }
  }, [page, location.pathname, location.search, location.hash, navigate]);
  return (
    <>
      <Header
        key={hasDesktopHeader ? "desktop" : "mobile"}
        navigation={navigation}
        currentDoc={currentDoc}
        actions={article && hasDesktopHeader
          ? <FolioShareButton title={article.title} text={article.description} className="folio-icon-button" compact />
          : undefined}
        shareEnabled={Boolean(currentDoc)}
        onSearch={openSearch}
        onToggleTheme={toggleTheme}
        darkMode={darkMode}
      />
      {page ? (
        <Routes>
          <Route path="/" element={<Home posts={posts} />} />
          {portalPages.map(({ path, Page }) => (
            <Route key={path} path={path} element={<Page />} />
          ))}
          {library?.readingRoutes}
        </Routes>
      ) : unavailable ? <ReaderUnavailable /> : <NotFoundPage onSearch={openSearch} />}
      <FolioFooter footer={siteConfig.footer} />
      {searchOpen && <SearchDialog load={loadReading} onClose={() => setSearchOpen(false)} />}
    </>
  );
}
