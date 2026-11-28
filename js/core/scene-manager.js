/**
 * Scene lifecycle + transitions.
 *
 * A scene module default-exports a factory returning a scene instance:
 *
 *   export default function createScene() {
 *     return {
 *       layout: "stage" | "page",           // stage = full-viewport game screen
 *       title(params) { return "Village"; },
 *       mount(root, { params, signal }) {}, // build DOM; attach listeners with { signal }
 *       update(params) { return true; },     // optional: handle param-only changes in place
 *       unmount() {}                         // optional: stop loops, release resources
 *     };
 *   }
 *
 * The manager aborts `signal` on unmount, so every listener a scene attaches
 * with it is removed automatically — scenes cannot leak listeners.
 */
import { setState, getState } from "./state.js";
import { focusElement } from "./accessibility.js";
import { cssDuration, wait } from "../utils/animation.js";
import { h } from "../utils/dom.js";
import { createSiteFooter } from "../components/site-footer.js";

const registry = new Map(); // name → () => import("...")
let host = null;
let siteTitle = "";
let active = null; // { name, instance, controller, element }
let navigationToken = 0;

export function initSceneManager({ root, title }) {
  host = root;
  siteTitle = title;
}

export function registerScene(name, loader) {
  registry.set(name, loader);
}

/**
 * Show a scene. If the same scene is already mounted and implements
 * update(), it is updated in place (no transition) — e.g. #work/a → #work/b.
 */
export async function showScene(name, params = []) {
  const token = ++navigationToken;

  if (active && active.name === name && typeof active.instance.update === "function") {
    const handled = active.instance.update(params);
    if (handled !== false) {
      setState({ params });
      updateTitle(active.instance, params);
      return;
    }
  }

  const loader = registry.get(name);
  if (!loader) throw new Error(`Scene "${name}" is not registered.`);

  let module;
  try {
    module = await loader();
  } catch (error) {
    console.error(`Failed to load scene "${name}"`, error);
    renderLoadError(name);
    return;
  }
  if (token !== navigationToken) return; // a newer navigation won

  const previous = active;
  if (previous) {
    previous.element.classList.add("is-leaving");
    await wait(cssDuration("--dur-scene", 0) * 0.6);
    if (token !== navigationToken) return;
    destroy(previous);
  }

  const instance = module.default();
  const controller = new AbortController();
  const layout = instance.layout ?? "page";
  const element = h("div", { class: ["scene", `scene--${layout}`, `scene--${name}`], dataset: { scene: name } });

  host.replaceChildren(element);
  document.documentElement.classList.toggle("is-game-active", layout === "stage");
  window.scrollTo(0, 0);

  active = { name, instance, controller, element };
  setState({ previousScene: getState().scene, scene: name, params });

  try {
    instance.mount(element, { params, signal: controller.signal });
    if (layout === "page" && instance.footer !== false) element.append(createSiteFooter());
  } catch (error) {
    console.error(`Scene "${name}" failed to mount`, error);
    renderLoadError(name);
    return;
  }

  updateTitle();
  focusElement(element.querySelector("[data-scene-focus]") ?? element.querySelector("h1") ?? host);
}

function destroy(scene) {
  scene.controller.abort();
  try {
    scene.instance.unmount?.();
  } catch (error) {
    console.error(`Scene "${scene.name}" failed to unmount cleanly`, error);
  }
  scene.element.remove();
  if (active === scene) active = null;
}

function updateTitle() {
  document.title = siteTitle;
}

function renderLoadError(name) {
  host.replaceChildren(
    h(
      "div",
      { class: "scene scene--page" },
      h(
        "div",
        { class: "container page-header" },
        h("h1", { class: "page-header__title", text: "Something went wrong" }),
        h("p", { class: "page-header__lead", text: `The "${name}" screen couldn't be loaded. Please refresh the page.` }),
        h("p", {}, h("a", { class: "btn", href: "#home", text: "Back to home" }))
      )
    )
  );
}

export function activeSceneName() {
  return active?.name ?? null;
}
