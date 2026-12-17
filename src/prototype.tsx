import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, useLocation } from "react-router-dom";
import { FolioFooter, searchFolioDocs } from "@uichat-mira/folio";
import "@fontsource/public-sans/400.css";
import "@fontsource/public-sans/500.css";
import "@fontsource/public-sans/600.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "./claude.theme.css";
import "./styles.css";
import "./portal/portal.css";
import "./portal/navigation.css";
import { allDocs, blogDocsNewestFirst } from "./content/folio-adapter";
import { siteConfig, navigation } from "./portal/catalog";
import { Header } from "./portal/Header";
import { Home } from "./portal/Home";
import { canonicalRoutePath } from "./content/document-links";

// Standalone design review. Existing reading routes open the actual site.
// Channel selections return to the corresponding spread and keep history.
function Prototype() {
  const location = useLocation();
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [dark, setDark] = useState(() => matchMedia("(prefers-color-scheme: dark)").matches);
  const route = location.pathname.split("/")[1];
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.dataset.folioTheme = dark ? "dark" : "light";
  }, [dark]);
  useEffect(() => {
    if (["guide", "api", "blogs", "design-md"].includes(route)) {
      window.location.assign(canonicalRoutePath(location.pathname) + location.search + location.hash);
      return;
    }
    if (!route || route === "prototype.html") window.scrollTo(0, 0);
    else document.getElementById(route === "about" ? "fair-work" : route)?.scrollIntoView();
  }, [location, route]);
  return <>
    <Header navigation={navigation} onSearch={() => setSearch(true)} shareEnabled={false}
      onToggleTheme={() => setDark(!dark)} darkMode={dark} />
    <Home posts={blogDocsNewestFirst.slice(0, 3)} />
    <FolioFooter footer={siteConfig.footer} />
    {search && <dialog className="search-dialog" style={{ position: "fixed", top: "16vh", margin: "0 auto" }}
      ref={(el) => { if (el && !el.open) el.showModal(); }} onCancel={() => setSearch(false)}>
      <div className="search-input-wrap">
        <input autoFocus aria-label="搜索" className="search-input" placeholder="搜索文档与博客" onChange={(e) => setQuery(e.target.value)} />
        <button className="search-close" onClick={() => setSearch(false)}>关闭</button>
      </div>
      <div className="search-results">
        {searchFolioDocs(allDocs, query).map(doc =>
          <Link key={doc.path} className="search-result" to={doc.path} onClick={() => setSearch(false)}>{doc.title}</Link>)}
      </div>
    </dialog>}
  </>;
}

createRoot(document.getElementById("root")!).render(<BrowserRouter><Prototype /></BrowserRouter>);
