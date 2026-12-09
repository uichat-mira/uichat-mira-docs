import { normalizeBasePath } from "@uichat-mira/folio";

export function canonicalRoutePath(path: string) {
  const match = path.match(/^([^?#]*)([?#].*)?$/);
  const pathname = match?.[1] || path;
  const suffix = match?.[2] || "";
  if (
    pathname === "/" ||
    pathname.endsWith("/") ||
    /\/[^/]+\.[^/]+$/.test(pathname)
  ) {
    return `${pathname}${suffix}`;
  }
  return `${pathname}/${suffix}`;
}
/** Keep published canonical route spelling; Folio owns the deployment base. */
export function miraDocumentHref(path: string, base: string): string {
  const prefix = normalizeBasePath(base).slice(0, -1);
  const canonical = canonicalRoutePath(path);
  return prefix && canonical.startsWith(prefix + "/") ? canonical : prefix + canonical;
}

/** Scope the existing site Markdown link adapter to same-site path attributes. */
export function canonicalizeInternalHtmlLinks(html: string, base: string): string {
  return html.replace(/(\s)href="(\/(?![\/\\])[^"]*)"/g, (_match, space: string, href: string) => (
    `${space}href="${miraDocumentHref(href, base)}"`
  ));
}
