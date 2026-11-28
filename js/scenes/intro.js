/**
 * Screen 1 — Intro / normal view.
 * Sky with drifting clouds, layered landscape, hero greeting, the two mode
 * cards and the idle character inviting visitors into the village.
 */
import { h } from "../utils/dom.js";
import { icon } from "../art/icons.js";
import { cloudArt, mountainsArt, hillsArt, treeArt, fenceArt } from "../art/village-art.js";
import { createRig } from "../game/rig.js";
import { loop } from "../core/loop.js";
import { prefersReducedMotion } from "../utils/animation.js";
import { createNavbar, resumeButton } from "../components/navbar.js";
import { getProfile, getSite } from "../services/portfolio-service.js";

const CLOUDS = [
  { top: 9, scale: 1.25, duration: 95, delay: -10, variant: 0 },
  { top: 22, scale: 0.8, duration: 120, delay: -70, variant: 1 },
  { top: 4, scale: 0.6, duration: 140, delay: -40, variant: 2 },
  { top: 30, scale: 1, duration: 105, delay: -95, variant: 2 },
  { top: 14, scale: 0.9, duration: 130, delay: -120, variant: 1 }
];

function sky() {
  return h(
    "div",
    { class: "intro__sky", attrs: { "aria-hidden": "true" } },
    h("div", { class: "intro__sun" }),
    CLOUDS.map((cloud) =>
      h(
        "div",
        {
          class: "drifting-cloud",
          style: { top: `${cloud.top}%`, "--cloud-scale": cloud.scale, animationDuration: `${cloud.duration}s`, animationDelay: `${cloud.delay}s` }
        },
        h("div", { class: "drifting-cloud__inner" }, cloudArt(cloud.variant))
      )
    )
  );
}

function landscape() {
  const fit = (element) => {
    element.setAttribute("preserveAspectRatio", "xMidYMax slice");
    element.removeAttribute("width");
    element.removeAttribute("height");
    return element;
  };
  return h(
    "div",
    { class: "intro__land", attrs: { "aria-hidden": "true" } },
    h("div", { class: "intro__layer intro__layer--mountains" }, fit(mountainsArt(2600, { kind: "far", seed: 11 }))),
    h("div", { class: "intro__layer intro__layer--hills" }, fit(hillsArt(2600, { seed: 5 }))),
    h(
      "div",
      { class: "intro__ground" },
      h("div", { class: "intro__tree intro__tree--a sway" }, treeArt({ size: 220, variant: 0, seed: 4 })),
      h("div", { class: "intro__tree intro__tree--b sway" }, treeArt({ size: 170, variant: 1, seed: 9 })),
      h("div", { class: "intro__fence" }, fenceArt(360))
    )
  );
}

function modeCard({ mode, title, text, cta, href, art }) {
  return h(
    "a",
    { class: ["mode-card", `mode-card--${mode}`], href },
    h("span", { class: "mode-card__art", attrs: { "aria-hidden": "true" } }, art),
    h("span", { class: "mode-card__body" },
      h("span", { class: "mode-card__title", text: title }),
      h("span", { class: "mode-card__text", text })
    ),
    h("span", { class: "mode-card__cta", attrs: { "aria-hidden": "true" } }, cta, icon("arrowRight"))
  );
}

export default function createScene() {
  return {
    layout: "page",
    footer: false, // full-screen mode choice: no site footer
    title: () => "Home",
    mount(root, { signal }) {
      const profile = getProfile();
      const site = getSite();
      root.classList.add("intro");

      const navbar = createNavbar({
        variant: "intro",
        brand: { label: site.siteLabel, href: "#home" },
        links: [], // intro screen: logo only, no section links
        actions: () => [resumeButton()],
        signal
      });

      const hero = h(
        "section",
        { class: "intro__hero container", attrs: { "aria-labelledby": "intro-title" } },
        profile.role ? h("p", { class: "intro__eyebrow", text: profile.role }) : null,
        h("h1", { class: "intro__title", id: "intro-title", dataset: { sceneFocus: "" } }, "Hello, I'm ", h("span", { class: "intro__name", text: profile.displayName })),
        profile.tagline ? h("p", { class: "intro__tagline", text: profile.tagline }) : null,
        h(
          "div",
          { class: "intro__modes" },
          modeCard({
            mode: "basic",
            title: "Basic Mode",
            text: "A clean, scrollable portfolio — projects, experience and contact in one place.",
            cta: "Open portfolio",
            href: "#basic",
            art: icon("document")
          }),
          modeCard({
            mode: "village",
            title: "Village Mode",
            text: "Walk around an illustrated village, enter the houses and explore my world.",
            cta: "Enter the village",
            href: "#village",
            art: icon("village")
          })
        )
      );

      // The village girl, standing and facing the bubble: breathes, blinks, looks around.
      const guideRig = createRig({ reducedMotion: prefersReducedMotion() });
      const removeGuideLoop = loop.add((dt) => guideRig.update(dt, { velocity: 0, facing: -1 }));
      signal.addEventListener("abort", removeGuideLoop, { once: true });

      const guide = h(
        "aside",
        { class: "intro__guide", attrs: { "aria-label": "Village invitation" } },
        h(
          "div",
          { class: "speech-bubble" },
          h("p", { text: "Curious about the illustrated version?" }),
          h("a", { class: "btn btn--sm btn--green", href: "#village" }, "Switch to village", icon("arrowRight"))
        ),
        h("div", { class: "intro__character", attrs: { "aria-hidden": "true" } }, guideRig.element)
      );

      navbar.querySelector(".navbar__toggle")?.remove(); // nothing to open on the intro
      root.append(sky(), landscape(), navbar, h("div", { class: "intro__content" }, hero), guide);
    }
  };
}
