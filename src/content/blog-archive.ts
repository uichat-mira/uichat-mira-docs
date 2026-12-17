import { paginateFolioList, type FolioDoc } from "@uichat-mira/folio";
import { miraDocumentHref } from "./document-links";

export const BLOG_ARCHIVE_LABEL = "全部文章";

export function blogArchivePath(page = 1) {
  return page === 1 ? "/blogs/archive" : `/blogs/archive/page/${page}`;
}

export function blogArchivePage<Doc extends FolioDoc>(ordered: readonly Doc[], page: number, base: string) {
  return paginateFolioList(ordered, {
    page,
    pageSize: 10,
    hrefForPage: (number) => miraDocumentHref(blogArchivePath(number), base),
  });
}

export function blogArchivePages<Doc extends FolioDoc>(ordered: readonly Doc[], base: string) {
  const first = blogArchivePage(ordered, 1, base);
  return first ? Array.from({ length: first.pageCount }, (_, i) => i + 1) : [];
}

export function blogArchiveArticleSearch(page: number) {
  const query = new URLSearchParams({ category: "归档" });
  if (page > 1) query.set("archivePage", String(page));
  return `?${query}`;
}
