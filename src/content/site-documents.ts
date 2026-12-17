import { type FolioDoc, type FolioNavigationTree } from "@uichat-mira/folio";
import { authorProfile, type AuthorKey } from "./authors";
import { orderBlogDocs } from "./blog-chronology";
import { canonicalizeInternalHtmlLinks, canonicalRoutePath } from "./document-links";
import { mergeFolioHandbookDocs } from "./folio-handbook";
import { mobileLandingMeta, mobileLandingSearchText } from "./mobile-landing";
import { renderMiraDocumentMarkdown } from "./document-fragments";
import { directoryLabels, siteUrl } from "../site.config";

export type Doc = FolioDoc & {
  root: string;
  directory: string;
  readTime?: string;
  authors: AuthorKey[];
};

export type SiteArea = {
  key: string;
  index: FolioDoc;
  docs: Doc[];
  tree: FolioNavigationTree;
};

const areaMetadata: Record<string, { title: string; description: string }> = {
  guide: {
    title: "指南",
    description: "从安装、连接模型和第一次对话开始，了解 Mira 的工作区、工具和数据边界。",
  },
  api: {
    title: "API",
    description: "沿着一次请求了解 Mira 的架构与接口，查看源码入口、开发步骤和验证方法。",
  },
  "design-md": {
    title: "视觉",
    description: "浏览视觉设计手册，查阅字体、色彩、布局与组件的使用示例。",
  },
  blogs: {
    title: "博客",
    description: "从 Mira 雷达到开发日志，读一读团队对技术、产品与工程的观察。",
  },
};

function dataString(data: FolioDoc["data"], key: string) {
  const value = Array.isArray(data[key]) ? data[key][0] : data[key];
  return value == null || value === "" ? undefined : String(value);
}

// Preserve the order of named contributors and the historical joint credit
// on articles which predate the author field.
function articleAuthors(doc: FolioDoc): AuthorKey[] {
  const raw = doc.data.author;
  const names = Array.isArray(raw) ? raw : String(raw ?? "").split(/[|,，]/);
  const authors = new Set<AuthorKey>();
  for (const value of names) {
    const name = String(value).trim();
    if (!name) continue;
    const author = authorProfile(name);
    if (!author) throw new Error(`Unknown author "${name}" in ${doc.sourcePath}`);
    authors.add(author.key);
  }
  if (dataString(doc.data, "writingMode") === "co-authored" && authors.size < 2) {
    return ["tomz", "mira"];
  }
  return authors.size ? [...authors] : ["tomz"];
}

function adaptSiteDoc(doc: FolioDoc) {
  const [root, ...segments] = doc.sourcePath.split("/");
  return {
    ...doc,
    root,
    directory: segments.slice(0, -1).join("/"),
    authors: root === "blogs" ? articleAuthors(doc) : [],
    readTime: dataString(doc.data, "readTime"),
    merge: dataString(doc.data, "merge"),
    mergeIndex: dataString(doc.data, "mergeIndex") === "true",
  };
}

function compareDocs(a: Doc, b: Doc) {
  return a.order - b.order || a.directory.localeCompare(b.directory) || a.path.localeCompare(b.path);
}

// This landing has its own page, but it is also a guide and a search result.
const mobileDoc: FolioDoc = {
  ...mobileLandingMeta,
  id: mobileLandingMeta.path,
  type: "doc",
  sourcePath: "guide/about/mobile",
  data: {},
  tags: ["Mobile", "Android", "iOS"],
  body: mobileLandingSearchText,
  headings: [],
};

function buildArea(key: string, docs: Doc[]): SiteArea {
  const path = "/" + key;
  const { title, description } = areaMetadata[key] ?? { title: key, description: "" };
  const index: FolioDoc = {
    id: path, path, title, description, group: title, type: "doc", order: 0,
    sourcePath: key, tags: [], data: {}, body: "", headings: [],
  };
  // Keep the original article pager independent of the category filters.
  // The handbook's source folders are published under one visual section.
  const groups = new Map<string, Doc[]>();
  for (const doc of docs) {
    const directory = key === "blogs" ? "" : key === "design-md" ? "视觉" : doc.directory;
    const group = groups.get(directory) ?? [];
    group.push(doc);
    groups.set(directory, group);
  }
  const tree: FolioNavigationTree = {
    rootPath: path,
    roots: [...groups].map(([directory, items]) => ({
      path: "section:" + directory,
      kind: "section",
      title: directoryLabels[directory] || directory || "导航",
      children: items.map((doc) => {
        const path = canonicalRoutePath(doc.path);
        return { path, title: doc.title, doc: { ...doc, path }, children: [] };
      }),
    })),
  };
  return { key, index, docs, tree };
}

/** Single content policy for the Folio static build and React Router. */
export function prepareSiteDocuments(docs: FolioDoc[]) {
  const source = [...docs, mobileDoc].map(adaptSiteDoc);
  const allDocs = mergeFolioHandbookDocs(source, compareDocs).sort(compareDocs);
  const siteAreas = [...new Set(allDocs.map((doc) => doc.root))].map((root) =>
    buildArea(root, allDocs.filter((doc) => doc.root === root)),
  );
  const blogDocsNewestFirst = orderBlogDocs(allDocs.filter((doc) => doc.root === "blogs"));
  return { allDocs, siteAreas, blogDocsNewestFirst };
}

export function renderDocument(doc: Pick<Doc, "path" | "body">, base: string) {
  return canonicalizeInternalHtmlLinks(renderMiraDocumentMarkdown(doc.path, doc.body), base, siteUrl);
}
