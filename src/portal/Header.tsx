import { FolioHeader } from "@uichat-mira/folio";
import { useLayoutEffect, useRef, type ComponentProps, type KeyboardEvent, type MouseEvent } from "react";
import { organization, siteConfig } from "./catalog";

const trigger = ".folio-nav-menu__trigger";
const mobileButton = ".folio-mobile-menu-button";
const groupButton = ".folio-mobile-group__trigger";
const mobileDrawer = ".folio-mobile-panel.is-open";

// Folio 0.5 derives desktop panel IDs by stripping non-ASCII characters.
// Bind the existing panels to distinct controls until it accepts Chinese IDs.
// Menu state, disclosure semantics, links and the mobile groups stay in Folio.
function bindPanels(root: HTMLElement) {
  const panels = root.querySelectorAll<HTMLElement>(".folio-nav-menu__panel");
  const controls = root.querySelectorAll<HTMLAnchorElement>(trigger);
  const sync = () => panels.forEach((panel, index) => {
    const button = controls[index];
    const id = "mira-panel-" + index;
    panel.id = id;
    if (button.getAttribute("aria-controls") !== id) button.setAttribute("aria-controls", id);
    // This is a disclosure containing ordinary links rather than an ARIA menu.
    button.removeAttribute("aria-haspopup");
    panel.inert = !panel.classList.contains("is-open");
  });
  sync();
  const observer = new MutationObserver(sync);
  panels.forEach((panel) => observer.observe(panel, { attributeFilter: ["class"] }));
  return () => observer.disconnect();
}

function headerKeys(event: KeyboardEvent<HTMLDivElement>) {
  const root = event.currentTarget;
  const target = event.target as HTMLElement;
  const menu = target.closest(".folio-nav-menu");
  const drawer = root.querySelector(mobileDrawer);
  const toggle = root.querySelector<HTMLButtonElement>(mobileButton);
  if (event.key === "Escape") {
    const section = drawer?.querySelector<HTMLButtonElement>(groupButton + '[aria-expanded="true"]');
    if (section) {
      event.preventDefault();
      event.stopPropagation();
      section.click();
      section.focus();
    } else if (drawer) {
      toggle?.focus();
    } else {
      root.querySelector<HTMLAnchorElement>(".folio-nav-menu.is-open " + trigger)?.focus();
    }
    return;
  }
  if (drawer && toggle && event.key === "Tab") {
    const links = Array.from(drawer.querySelectorAll<HTMLElement>("a,button"))
      .filter((item) => !item.closest("[inert]") && item.getClientRects().length);
    if ((event.shiftKey && target === toggle) || (!event.shiftKey && target === links.at(-1))) {
      event.preventDefault();
      (event.shiftKey ? links.at(-1) : toggle)?.focus();
    }
    return;
  }
  if (!target.closest(".folio-desktop-nav")) return;
  const direction = ["ArrowUp", "ArrowLeft"].includes(event.key) ? -1 : 1;
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    const items = Array.from(root.querySelectorAll<HTMLAnchorElement>(".folio-desktop-nav__list > li > a"));
    const index = items.findIndex((item) => item.parentElement?.contains(target));
    event.preventDefault();
    items[(index + direction + items.length) % items.length]?.focus();
  } else if (menu && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
    event.preventDefault();
    if (!menu.classList.contains("is-open")) menu.querySelector<HTMLAnchorElement>(trigger)?.click();
    const links = Array.from(menu.querySelectorAll<HTMLAnchorElement>("a"));
    const next = (links.indexOf(target as HTMLAnchorElement) + direction + links.length) % links.length;
    requestAnimationFrame(() => links[next]?.focus());
  } else if (target.matches(trigger) && event.key === " ") {
    event.preventDefault();
    target.click();
  }
}

type Props = Omit<ComponentProps<typeof FolioHeader>, "config" | "brand">;

export function Header(props: Props) {
  const container = useRef<HTMLDivElement>(null);
  const selected = useRef<HTMLAnchorElement | null>(null);
  useLayoutEffect(() => bindPanels(container.current!), []);

  // A mouse already opened the panel on hover. The first press should
  // retain it. A second press, Escape and leaving the header all dismiss it.
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const target = event.target as HTMLElement;
    if (target.closest(mobileDrawer + " nav a")) {
      event.currentTarget.querySelector<HTMLButtonElement>(mobileButton)?.focus({ preventScroll: true });
      return;
    }
    const button = target.closest<HTMLAnchorElement>(trigger);
    if (!button || !event.detail) return;
    if (button.getAttribute("aria-expanded") === "true" && selected.current !== button) {
      event.preventDefault();
      event.stopPropagation();
      button.focus();
    }
    selected.current = selected.current === button ? null : button;
  }

  return (
    <div
      ref={container}
      className="portal-header"
      onKeyDownCapture={headerKeys}
      onClickCapture={handleClick}
      onPointerOverCapture={(event) => {
        const menu = (event.target as HTMLElement).closest(".folio-nav-menu");
        if (menu && selected.current && !menu.contains(selected.current)) selected.current = null;
      }}
      onBlurCapture={(event) => {
        // Moving from the previously focused group into a different,
        // hover-opened panel must not close it before the click lands.
        if (event.target.closest(".folio-nav-menu:not(.is-open)")
          && event.relatedTarget?.closest?.(".folio-nav-menu.is-open")) event.stopPropagation();
      }}
      onPointerLeave={() => { selected.current = null; }}
    >
      <FolioHeader
        {...props}
        config={siteConfig}
        brand={<>
          <img width="37" height="30" src={import.meta.env.BASE_URL + organization.logo.slice(1)} alt="" />
          <span>{organization.name}</span>
        </>}
      />
    </div>
  );
}
