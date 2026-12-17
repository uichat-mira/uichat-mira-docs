import { organization } from "../portal/catalog";
import { siteUrl } from "../site.config";
import { MIRA_AUTHORS } from "./authors";
import { BLOG_ARCHIVE_LABEL, blogArchivePath } from "./blog-archive";
import { calendarDate } from "./blog-chronology";
import { miraDocumentHref } from "./document-links";
import type { Doc } from "./site-documents";

export const homePage = { path: "/", title: organization.motto, description: organization.description };
export const missingPage = {
  path: "/404", title: "页面不存在",
  description: "你访问的页面不存在，可能已经移动、被删除，或者地址输入有误。",
};

export function archiveMetadata(number: number) {
  return {
    path: blogArchivePath(number),
    title: number === 1 ? BLOG_ARCHIVE_LABEL : `${BLOG_ARCHIVE_LABEL} · 第 ${number} 页`,
    description: "按时间查阅 Mira 博客文章。",
  };
}

type Page = Pick<Doc, "path" | "title" | "description">;
const publisher = { "@type": "Organization", name: organization.name, sameAs: [organization.github] };

// Folio emits these fields into the static head. React updates the same fields
// on in-site navigation, including transitions between articles and channels.
export function pageMetadata(page: Page, base: string, doc?: Doc) {
  const { path, title } = page;
  const description = page.description || (doc ? title + " · " + doc.group : organization.description);
  const url = siteUrl + miraDocumentHref(path, base);
  const image = new URL(doc?.cover?.replace(/^\/(?!\/)/, "") || "mira-logo.png", siteUrl + base).href;
  const context = { "@context": "https://schema.org" };
  let jsonLd: Record<string, unknown>;
  if (path === "/") {
    jsonLd = {
      ...context,
      "@graph": [
        { "@type": "WebSite", "@id": url + "#website", name: organization.name, alternateName: "Mira", url, description },
        {
          ...publisher, "@id": url + "#organization", slogan: organization.motto, url,
          founder: { "@type": "Person", name: "Tomz Dang", url: "https://tomz.io/" },
        },
      ],
    };
  } else if (doc) {
    jsonLd = {
      ...context,
      "@type": doc.root === "blogs" ? "Article" : "TechArticle",
      // RSS reads the original excerpt here. Some published columns omit it.
      headline: title, description: doc.description, url, image,
      datePublished: calendarDate(doc.date),
      author: doc.authors.length ? doc.authors.map((key) => ({
        "@type": "Person",
        name: MIRA_AUTHORS[key].name,
        description: MIRA_AUTHORS[key].bio,
        url: siteUrl + miraDocumentHref("/about#" + key, base),
      })) : publisher,
      publisher,
    };
  } else {
    jsonLd = {
      ...context,
      "@type": path === "/about" ? "AboutPage" : path === "/mira" ? "SoftwareApplication" : "WebPage",
      name: path === "/mira" ? "Mira" : title,
      description, url, publisher,
      ...(path === "/mira" ? {
        applicationCategory: "ProductivityApplication",
        operatingSystem: ["Windows", "macOS", "Android"],
      } : {}),
    };
  }
  return {
    path, title, description, image, jsonLd,
    type: doc ? "article" as const : "website" as const,
    robots: path === missingPage.path ? "noindex,nofollow" : "index,follow",
  };
}

export function updateHead(meta: ReturnType<typeof pageMetadata>, base: string) {
  const title = meta.title + " · " + organization.name;
  const canonical = siteUrl + miraDocumentHref(meta.path, base);
  const set = (selector: string, value: string) => {
    for (const tag of document.querySelectorAll(selector)) tag.setAttribute("content", value);
  };
  document.title = title;
  document.querySelector('link[rel="canonical"]')?.setAttribute("href", canonical);
  set('meta[property="og:url"]', canonical);
  set('meta[property="og:type"]', meta.type);
  set('meta[name="robots"]', meta.robots);
  set('meta[property="og:title"],meta[name="twitter:title"]', title);
  set('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]', meta.description);
  set('meta[property="og:image"],meta[property="og:image:secure_url"],meta[name="twitter:image"]', meta.image);
  const schema = document.querySelector('script[type="application/ld+json"]');
  if (schema) schema.textContent = JSON.stringify(meta.jsonLd).replace(/</g, "\\u003c");
}
