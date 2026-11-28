/**
 * Shared chrome for the long-form content screens (Work, Experience, Notes,
 * Contact): a solid navbar with mode switches, plus a context-aware back link
 * that returns visitors to where they came from (village, room, Basic Mode…).
 */
import { h, svg } from "../utils/dom.js";
import { pixelCloudArt } from "../art/village-art.js";
import { pageHeroArt } from "../art/page-hero-art.js";
import { imageWithFallback } from "../utils/assets.js";
import { icon } from "../art/icons.js";
import { createNavbar, mainNavLinks, resumeButton } from "./navbar.js";
import { getState } from "../core/state.js";
import { getSite, getProfile } from "../services/portfolio-service.js";

const BACK_TARGETS = {
  "basic-mode": { href: "#basic", label: "Back to portfolio" },
  room: { href: "#room", label: "Back to the room" },
  intro: { href: "#home", label: "Back to home" }
};

/** Where "back" should go, based on the scene the visitor came from. */
export function backTarget() {
  const { previousScene } = getState();
  return BACK_TARGETS[previousScene] ?? { href: "#village", label: "Back to village" };
}

export function createPageNavbar({ current, signal }) {
  const navbar = createNavbar({
    variant: "page",
    brand: { label: getSite().siteLabel, href: "#home" },
    links: mainNavLinks(current),
    actions: () => [
      resumeButton(),
      h("a", { class: "btn btn--sm", href: "#basic" }, icon("document"), "Basic"),
      h("a", { class: "btn btn--sm btn--green", href: "#village" }, icon("village"), "Village")
    ],
    signal
  });
  navbar.classList.add("navbar--fixed", "navbar--solid");
  return navbar;
}

export function createBackLink(target = backTarget()) {
  return h("a", { class: "back-link", href: target.href }, icon("arrowLeft"), target.label);
}

/**
 * Page hero used on every inner page: sky gradient, drifting pixel clouds,
 * big title, intro, and an illustration (`illustration` kind or custom `art`).
 * About uses the profile photo in a tilted card with sticker badges.
 */
export function createPageHeader({ eyebrow, title, lead, art, illustration, back = createBackLink() }) {
  const clouds = [[12, 6, 0, 80], [24, 46, 2, 100], [62, 88, 1, 90]].map(([top, left, v, d]) =>
    h("span", { class: "pixel-drift", style: { top: `${top}%`, left: `${left}%`, animationDuration: `${d}s` } }, pixelCloudArt(v)));
  let visual = art ?? null;
  if (!visual && illustration === "about") visual = aboutVisual();
  else if (!visual && illustration) visual = pageHeroArt(illustration);
  return h(
    "header",
    { class: "page-header page-hero" },
    h("div", { class: "page-hero__sky", attrs: { "aria-hidden": "true" } }, clouds),
    h(
      "div",
      { class: "container page-hero__inner" },
      h(
        "div",
        { class: "page-hero__text" },
        back,
        eyebrow ? h("p", { class: "page-hero__eyebrow", text: eyebrow }) : null,
        h("h1", { class: "page-hero__title", dataset: { sceneFocus: "" }, text: title }),
        lead ? h("p", { class: "page-hero__lead", text: lead }) : null
      ),
      visual ? h("div", { class: "page-hero__art", attrs: { "aria-hidden": "true" } }, visual) : null
    ),
    svgWave()
  );
}

function aboutVisual() {
  const profile = getProfile();
  return h("div", { class: "ph-photo" },
    h("div", { class: "ph-photo__card" },
      imageWithFallback({
        src: profile.aboutPageImage || profile.profileImage,
        alt: "",
        lazy: false,
        fallback: () => svg('<svg viewBox="0 0 120 150" aria-hidden="true"><rect width="120" height="150" fill="#EEF2F6"/><circle cx="60" cy="56" r="24" fill="#C9D3DE"/><path d="M16 150 q4 -50 44 -50 q40 0 44 50z" fill="#C9D3DE"/></svg>')
      })
    ),
    h("span", { class: "ph-sticker ph-sticker--a", text: "</>" }),
    h("span", { class: "ph-sticker ph-sticker--b", text: "Hi! 👋" }),
    h("span", { class: "ph-sticker ph-sticker--c", text: "★" })
  );
}

function svgWave() {
  return svg('<svg class="page-hero__wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 C 240 70, 480 0, 720 26 S 1200 60, 1440 20 V60 H0Z" fill="currentColor"/></svg>');
}
