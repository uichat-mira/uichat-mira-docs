import { useLayoutEffect, useRef } from "react";

// Folio 0.5 handles Escape and focus for the page outline but its separate
// document drawer exposes no keyboard hooks. Keep state and navigation in
// Folio and attach focus management only while this reader is mounted.
export function useDocumentMenu() {
  const reader = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = reader.current!;
    const trigger = root.querySelector<HTMLButtonElement>(".folio-docs-mobile-bar__menu");
    const overlay = root.querySelector<HTMLElement>(".folio-docs-overlay");
    const close = overlay?.querySelector<HTMLButtonElement>(".folio-docs-drawer__head button");
    if (!trigger || !overlay || !close) return;
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-haspopup", "dialog");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "文档菜单");

    const observer = new MutationObserver(() => {
      const open = overlay.classList.contains("is-open");
      trigger.setAttribute("aria-expanded", String(open));
      if (open) close.focus();
      else if (overlay.contains(document.activeElement) || document.activeElement === document.body) {
        trigger.focus({ preventScroll: true });
      }
    });
    observer.observe(overlay, { attributeFilter: ["class"] });
    const resize = new ResizeObserver(() => {
      if (!trigger.getClientRects().length && overlay.classList.contains("is-open")) close.click();
    });
    resize.observe(trigger);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close.click();
      } else if (event.key === "Tab") {
        const links = Array.from(overlay.querySelectorAll<HTMLElement>("a[href], button"))
          .filter((link) => link.getClientRects().length);
        if (event.target === (event.shiftKey ? links[0] : links.at(-1))) {
          event.preventDefault();
          (event.shiftKey ? links.at(-1) : links[0])?.focus();
        }
      }
    };
    overlay.addEventListener("keydown", onKey);
    return () => {
      observer.disconnect();
      resize.disconnect();
      overlay.removeEventListener("keydown", onKey);
    };
  }, []);
  return reader;
}
