import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { useFolioPwaUpdate } from "@uichat-mira/folio/pwa/react";
import "@fontsource/public-sans/400.css";
import "@fontsource/public-sans/500.css";
import "@fontsource/public-sans/600.css";
import "@fontsource/public-sans/700.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import App from "./App";
import { loadReading } from "./content/load-reading";
import "./claude.theme.css";
import "./tailwind.css";
import "./styles.css";
import "./portal/portal.css";
import "./portal/navigation.css";
import "./portal/channel.css";
import "./blog-list.css";
import "./markdown.css";
import "./blog-detail.css";
import "./claude-visual.css";

// Keep the deployment root aligned with BrowserRouter's basename. GitHub Pages
// mounts the app at /uichat-mira-docs/; stripping that final slash makes the
// basename fail to match and React renders an empty shell.
const buildBase = import.meta.env.BASE_URL;
const normalizedBuildBase = buildBase === "/" ? "/" : buildBase.replace(/\/+$/, "");

const entry = new URL(window.location.href);
if (normalizedBuildBase !== "/" && entry.pathname === normalizedBuildBase) {
  entry.pathname += "/";
} else if (entry.pathname.endsWith("/index.html") && !document.querySelector('meta[name="robots"][content*="noindex"]')) {
  // A direct request for a generated file and its directory are the same page.
  entry.pathname = entry.pathname.slice(0, -"index.html".length);
}
if (entry.href !== window.location.href) {
  window.history.replaceState(window.history.state, "", entry.href);
}

// Keep the existing auto-update worker and its offline cache contract.
function SitePwaRegistration() {
  useFolioPwaUpdate();
  return null;
}

async function start() {
  const root = document.getElementById("root")!;
  // Keep the published HTML in place if the separate reader bundle cannot
  // be fetched on a deep link. Its article, directory and footer still work.
  if (root.querySelector(".seo-static-docs-app") && !await loadReading()) {
    const retry = document.createElement("button");
    retry.className = "reader-retry";
    retry.textContent = "当前为静态阅读模式，点此重新载入交互功能";
    retry.addEventListener("click", () => window.location.reload());
    root.querySelector("main")?.prepend(retry);
    return;
  }
  ReactDOM.createRoot(root).render(
    <>
      <SitePwaRegistration />
      <React.StrictMode>
        <BrowserRouter basename={buildBase}>
          <App />
        </BrowserRouter>
      </React.StrictMode>
    </>,
  );
}

void start();
