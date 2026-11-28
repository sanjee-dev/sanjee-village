/**
 * Application bootstrap: wires the router to the scene manager and registers
 * every scene (loaded lazily so the village/room art only downloads when used).
 */
import { defineRoutes, start } from "./core/router.js";
import { initSceneManager, registerScene, showScene } from "./core/scene-manager.js";
import { initAccessibility } from "./core/accessibility.js";
import { notify } from "./components/notification.js";
import { getNote, getProject, getSite, hasContent, loadPortfolio } from "./services/portfolio-service.js";
import { ROOM } from "./config/room-layout.js";
import { BASIC_SECTIONS } from "./scenes/basic-sections.js";

const SCENES = {
  intro: () => import("./scenes/intro.js"),
  village: () => import("./scenes/village.js"),
  room: () => import("./scenes/room.js"),
  "case-study": () => import("./scenes/case-study.js"),
  experience: () => import("./scenes/experience.js"),
  notes: () => import("./scenes/notes.js"),
  reference: () => import("./scenes/reference.js"),
  contact: () => import("./scenes/contact.js"),
  "basic-mode": () => import("./scenes/basic-mode.js"),
  "about-page": () => import("./scenes/basic-page.js").then((m) => ({ default: () => m.createPage("about") })),
  "education-page": () => import("./scenes/basic-page.js").then((m) => ({ default: () => m.createPage("education") })),
  "experience-page": () => import("./scenes/basic-page.js").then((m) => ({ default: () => m.createPage("experience") })),
  "achievements-page": () => import("./scenes/basic-page.js").then((m) => ({ default: () => m.createPage("achievements") })),
  "contact-page": () => import("./scenes/basic-page.js").then((m) => ({ default: () => m.createPage("contact") }))
};

/** route name → scene + param guard. */
const ROUTES = [
  { name: "home", scene: "intro", resolve: noParams("home") },
  { name: "village", scene: "village", resolve: noParams("village") },
  {
    name: "room",
    scene: "room",
    resolve: ([hotspot, extra]) =>
      extra || (hotspot && !ROOM.hotspots.some((spot) => spot.id === hotspot && (!spot.requires || hasContent(spot.requires))))
        ? { redirect: "room", message: "That object isn't in the room." }
        : true
  },
  {
    name: "work",
    scene: "case-study",
    resolve: ([slug, extra]) =>
      extra || (slug && !getProject(slug)) ? { redirect: "work", message: "That project couldn't be found." } : true
  },
  { name: "experience", scene: "experience-page", resolve: noParams("experience") },
  {
    name: "notes",
    scene: "notes",
    resolve: ([slug, extra]) =>
      extra || (slug && !getNote(slug)) ? { redirect: "notes", message: "That note couldn't be found." } : true
  },
  { name: "reference", scene: "reference", resolve: noParams("reference") },
  { name: "contact", scene: "contact-page", resolve: noParams("contact") },
  { name: "about", scene: "about-page", resolve: noParams("about") },
  { name: "education", scene: "education-page", resolve: noParams("education") },
  { name: "achievements", scene: "achievements-page", resolve: noParams("achievements") },
  {
    name: "basic",
    scene: "basic-mode",
    resolve: ([section, extra]) =>
      extra || (section && !BASIC_SECTIONS.some((item) => item.id === section)) ? { redirect: "basic" } : true
  }
];

function noParams(route) {
  return (params) => (params.length ? { redirect: route } : true);
}

async function boot() {
  await loadPortfolio(); // backend content when configured, else static DATA
  const site = getSite();
  document.documentElement.lang = site.lang;
  if (site.description) document.querySelector('meta[name="description"]')?.setAttribute("content", site.description);

  initAccessibility();
  initSkipLink();

  initSceneManager({ root: document.getElementById("scene-root"), title: site.title });
  for (const [name, loader] of Object.entries(SCENES)) registerScene(name, loader);

  defineRoutes(ROUTES, { fallback: "home", onRedirect: (message) => notify(message, { type: "info" }) });
  // Every fresh load or refresh opens on the mode choice (Basic / Village),
  // whatever page the link or the previous visit pointed to.
  if (location.hash !== "#home") history.replaceState(null, "", `${location.pathname}${location.search}#home`);
  start((route, params) => showScene(route.scene, params));
  preloadScenes();
}

/** Warm the module cache for every scene once the first screen is up, so
 * later navigation is instant. Uses idle time; failures are ignored here and
 * reported normally if that scene is actually opened. */
function preloadScenes() {
  const idle = window.requestIdleCallback ?? ((callback) => setTimeout(callback, 1200));
  idle(() => {
    for (const load of Object.values(SCENES)) load().catch(() => {});
  });
}

/** The skip link must not change the hash (that would trigger routing). */
function initSkipLink() {
  document.querySelector("[data-skip-link]")?.addEventListener("click", (event) => {
    event.preventDefault();
    const target =
      document.querySelector("#scene-root [data-scene-focus]") ??
      document.querySelector("#scene-root h1") ??
      document.getElementById("scene-root");
    target.setAttribute("tabindex", target.getAttribute("tabindex") ?? "-1");
    target.focus();
  });
}

window.addEventListener("error", (event) => console.error("Unhandled error:", event.error ?? event.message));
window.addEventListener("unhandledrejection", (event) => console.error("Unhandled promise rejection:", event.reason));

boot();
