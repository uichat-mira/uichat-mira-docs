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

// Folio 0.5 renders trusted Markdown and HTML without a deployment base. Only
// touch the URL slots used by Mira, never escaped examples or data attributes.
export function canonicalizeInternalHtmlLinks(html: string, base: string, siteUrl?: string): string {
  const prefix = normalizeBasePath(base).slice(0, -1);
  return html.replace(/<(a|img|iframe)\s(?:[^>"']|"[^"]*"|'[^']*')*>/gi, (tag, name: string) => {
    const attribute = name.toLowerCase() === "a" ? "href" : "src";
    return tag.replace(/([\w:-]+)(\s*=\s*)(["'])(.*?)\3/gs, (pair, key, equals, quote, value) => {
      if (key.toLowerCase() !== attribute) return pair;
      // An absolute citation to our own origin must also work on the Pages
      // mirror. Do not rewrite lookalike hosts, protocol-relative URLs or text.
      if (siteUrl && value.startsWith(siteUrl + "/")) value = value.slice(siteUrl.length);
      if (!/^\/(?![\/\\])/.test(value)) return pair;
      const path = attribute === "href" ? miraDocumentHref(value, base)
        : value.startsWith(prefix + "/") ? value : prefix + value;
      return key + equals + quote + path + quote;
    });
  });
}
