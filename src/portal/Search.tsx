import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { searchFolioDocs, type FolioDoc } from "@uichat-mira/folio";
import { Search, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { canonicalRoutePath } from "../content/document-links";
import { navigation } from "./catalog";

// Page sections participate in Folio's index without turning a menu item
// into a second published page, a document-tree entry or a feed item.
function searchEntries(): FolioDoc[] {
  const entries: FolioDoc[] = [];
  function add(title: string, path: string, description: string, group: string) {
    entries.push({
      id: path, path, type: "doc", title, description, group,
      order: entries.length, tags: [], body: description,
      headings: [], sourcePath: "portal/catalog.ts", data: {},
    });
  }
  for (const item of navigation) {
    if (!item.href) continue;
    add(item.label, item.href, item.panel?.description ?? (item.href === "/about"
      ? "组织与维护者、AI 协作和公平劳动声明" : "文章、开发日志与归档"), "网站频道");
    for (const child of item.children ?? []) {
      if (child.href.includes("#") || child.href.startsWith("/mira/")) add(child.label, child.href, child.description ?? "", item.label);
    }
  }
  return entries;
}

const sections = searchEntries();

type SearchProps = { load: () => Promise<{ allDocs: FolioDoc[] } | null>; onClose: () => void };

export function SearchDialog({ load, onClose }: SearchProps) {
  const [docs, setDocs] = useState<FolioDoc[]>();
  const [loadFailed, setLoadFailed] = useState(false);
  useEffect(() => {
    let closed = false;
    load().then((library) => {
      if (closed) return;
      if (library) setDocs(library.allDocs);
      else setLoadFailed(true);
    });
    return () => { closed = true; };
  }, [load]);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const index = useMemo(() => {
    if (!docs) return [];
    const portal = sections.filter((section) => {
      const route = section.path.split("#")[0].replace(/\/$/, "");
      return !docs.some((doc) => doc.path === route && doc.title === section.title);
    });
    return [...portal, ...docs];
  }, [docs]);
  const results = useMemo(() => searchFolioDocs(index, query), [index, query]);

  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = 0;
  }, [query]);

  useLayoutEffect(() => {
    const element = dialog.current!;
    const opener = document.activeElement;
    element.showModal();
    input.current?.focus();
    // Close while the dialog is still attached, before React removes it.
    return () => {
      element.close();
      // Rotating a device may have replaced the entire navigation while
      // the dialog was open. Restore to a control in the active layout.
      const target = opener instanceof HTMLElement && opener.isConnected && opener !== document.body
        ? opener : document.querySelector<HTMLButtonElement>(".folio-search-trigger");
      target?.focus({ preventScroll: true });
    };
  }, []);

  function onKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || !results.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const index = (active + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
      setActive(index);
      document.getElementById("search-result-" + index)?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      event.preventDefault();
      navigate(canonicalRoutePath(results[active].path));
      onClose();
    }
  }

  return (
    <dialog
      ref={dialog}
      className="search-dialog"
      aria-label="站内搜索"
      onCancel={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="search-input-wrap">
        <Search size={20} aria-hidden="true" />
        <input
          ref={input}
          role="combobox"
          aria-controls="search-results"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-activedescendant={results.length ? "search-result-" + active : undefined}
          className="search-input"
          value={query}
          onChange={(event) => { setQuery(event.target.value); setActive(0); }}
          onKeyDown={onKey}
          placeholder="搜索产品、文档与博客"
          aria-label="搜索产品、文档与博客"
        />
        <button type="button" className="search-close" onClick={onClose} aria-label="关闭搜索">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div ref={list} className="search-results" id="search-results" role="listbox" aria-label="搜索结果">
        {results.map((doc, index) => (
          <Link
            className={"search-result" + (index === active ? " active" : "")}
            key={doc.path}
            id={"search-result-" + index}
            to={canonicalRoutePath(doc.path)}
            role="option"
            aria-selected={index === active}
            tabIndex={-1}
            onMouseMove={() => setActive(index)}
            onClick={onClose}
          >
            <span className="search-result-title">{doc.title}</span>
            <span className="search-result-meta">{doc.group} · {doc.description}</span>
          </Link>
        ))}
      </div>
      {!results.length && (
        <p className="search-empty" role="status">
          {loadFailed ? (
            <button className="reader-retry" type="button" onClick={() => window.location.reload()}>
              索引载入失败，重新打开本页
            </button>
          ) : docs ? "没有找到相关内容，试试更短的关键词。" : "正在载入站内索引…"}
        </p>
      )}
      <div className="search-footer">
        <span>↑↓ 选择</span><span>Enter 打开</span><span>Esc 关闭</span>
      </div>
    </dialog>
  );
}
