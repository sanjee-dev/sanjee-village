/**
 * Navigation bar used by every scene, with a mobile drawer.
 *
 *   createNavbar({
 *     variant: "intro" | "village" | "page" | "basic",
 *     brand: { label, href },
 *     links: [{ label, href, current }],
 *     actions: () => [Node, ...],   // factory: called for desktop bar AND drawer
 *     signal
 *   })
 *
 * The drawer is a focus-trapped dialog (Escape / backdrop / link closes it).
 */
import { h } from "../utils/dom.js";
import { icon } from "../art/icons.js";
import { trapFocus, inertSiblings, focusElement } from "../core/accessibility.js";
import { getProfile, hasResume } from "../services/portfolio-service.js";

/** Main site navigation (intro + content pages). About opens the developer room. */
export const MAIN_NAV = Object.freeze([
  { label: "Home", href: "#basic", id: "basic" },
  { label: "Work", href: "#work", id: "work" },
  { label: "About", href: "#about", id: "about" },
  { label: "Experience", href: "#experience", id: "experience" },
  { label: "Education", href: "#education", id: "education" },
  { label: "Achievements", href: "#achievements", id: "achievements" },
  { label: "Notes", href: "#notes", id: "notes" },
  { label: "Contact", href: "#contact", id: "contact" }
]);

/** Main navigation with the current route marked. */
export function mainNavLinks(currentId) {
  return MAIN_NAV.map((link) => ({ ...link, current: link.id === currentId }));
}

export function createNavbar({ variant = "page", brand, links = [], actions = () => [], signal, label = "Main" }) {
  const linkNodes = links.map((link) =>
    h("li", {}, h("a", {
      class: "navbar__link",
      href: link.href,
      text: link.label,
      attrs: { "aria-current": link.current ? "page" : null }
    }))
  );

  const toggle = h(
    "button",
    {
      class: "btn btn--icon navbar__toggle",
      type: "button",
      attrs: { "aria-label": "Open menu", "aria-haspopup": "dialog", "aria-expanded": "false" }
    },
    icon("menu")
  );

  const header = h(
    "header",
    { class: ["navbar", `navbar--${variant}`] },
    brand ? h("a", { class: "navbar__brand", href: brand.href, text: brand.label }) : h("span"),
    h(
      "nav",
      { class: "navbar__nav", attrs: { "aria-label": label } },
      h("ul", { class: "navbar__menu", attrs: { role: "list" } }, linkNodes)
    ),
    h("div", { class: "navbar__actions" }, h("div", { class: "navbar__desktop-actions cluster" }, actions()), toggle)
  );

  toggle.addEventListener("click", () => openDrawer({ links, actions, toggle, title: brand?.label ?? "Menu" }), { signal });
  return header;
}

function openDrawer({ links, actions, toggle, title }) {
  const close = () => {
    releaseTrap();
    restoreInert();
    drawer.remove();
    toggle.setAttribute("aria-expanded", "false");
    focusElement(toggle);
  };

  const closeButton = h("button", { class: "btn btn--icon btn--sm", type: "button", attrs: { "aria-label": "Close menu" }, on: { click: close } }, icon("close"));
  const panel = h(
    "div",
    { class: "nav-drawer__panel", attrs: { role: "dialog", "aria-modal": "true", "aria-label": "Menu" } },
    h("div", { class: "nav-drawer__head" }, h("span", { text: title }), closeButton),
    h(
      "nav",
      { attrs: { "aria-label": "Menu" } },
      h("ul", { class: "stack", attrs: { role: "list" }, style: { "--stack-gap": "var(--space-2)" } },
        links.map((link) =>
          h("li", {}, h("a", { class: "nav-drawer__link", href: link.href, text: link.label, attrs: { "aria-current": link.current ? "page" : null } }))
        )
      )
    ),
    h("div", { class: "nav-drawer__footer" }, actions())
  );
  const drawer = h("div", { class: "nav-drawer" }, panel);

  drawer.addEventListener("click", (event) => {
    if (event.target === drawer || event.target.closest("a[href]")) close();
  });
  drawer.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
    }
  });

  document.getElementById("dialog-root").append(drawer);
  const releaseTrap = trapFocus(panel);
  const restoreInert = inertSiblings(drawer);
  toggle.setAttribute("aria-expanded", "true");
  focusElement(closeButton);
}

/** Resume button — null (not rendered) when no resume is configured. */
export function resumeButton({ className = "btn btn--sm", label = "Resume" } = {}) {
  if (!hasResume()) return null;
  const { resume, displayName } = getProfile();
  return h(
    "a",
    {
      class: className,
      href: resume,
      attrs: { download: `${displayName || "resume"} - Resume.pdf`.replace(/[^\w .-]/g, ""), target: "_blank", rel: "noopener" }
    },
    icon("download"),
    label
  );
}
