/**
 * Screen 2 — Interactive village (the main game).
 *
 * Loop (one rAF via core/loop.js):
 *   input intent → movement → collision → interaction → render
 * Render writes only transforms (layers, character, prompt) and only when
 * values change. All listeners use the scene's AbortSignal; the loop callback
 * and the ResizeObserver are removed in unmount().
 */
import { h } from "../utils/dom.js";
import { icon } from "../art/icons.js";
import { WORLD } from "../config/world.js";
import { loop } from "../core/loop.js";
import { go } from "../core/router.js";
import { getState, setState, subscribe } from "../core/state.js";
import { announce } from "../core/accessibility.js";
import { setVillageActive, toggleMuted, isMuted } from "../core/audio.js";
import { createEnvironment } from "../game/environment.js";
import { createCharacter } from "../game/character.js";
import { createMovement } from "../game/movement.js";
import { createInput } from "../game/input.js";
import { resolveCollisions, walkableRange } from "../game/collision.js";
import { nearestBuilding, createPrompt, createEnterButton } from "../game/interaction.js";
import { resumeButton } from "../components/navbar.js";
import { getAssets, getSite, getProfile } from "../services/portfolio-service.js";
import { clamp, damp, prefersReducedMotion } from "../utils/animation.js";

const HALF_WIDTH = WORLD.character.width / 2;
const reducedMotionNow = () => prefersReducedMotion();

/** Small pixel-style nav (top-right), collapsing to a menu on narrow screens. */
function hudNav(signal) {
  const links = [
    { label: "Home", href: "#home" },
    { label: "About", href: "#room" },
    { label: "Contact", href: "#contact" },
    { label: "Notes", href: "#notes" }
  ];
  const menu = h(
    "nav",
    { class: "village-nav", attrs: { "aria-label": "Village navigation" } },
    h("ul", { class: "village-nav__list", id: "village-nav-list", attrs: { role: "list" } },
      links.map((link) => h("li", {}, h("a", { class: "pixel-btn", href: link.href, text: link.label }))),
      resumeButton({ className: "pixel-btn", label: "Resume" }) ? h("li", {}, resumeButton({ className: "pixel-btn", label: "Resume" })) : null
    )
  );
  const menuToggle = h("button", { class: "pixel-btn pixel-btn--icon village-menu-toggle", type: "button", attrs: { "aria-label": "Village menu", "aria-expanded": "false", "aria-controls": "village-nav-list" } }, icon("menu"));
  menuToggle.addEventListener("click", () => {
    const open = menu.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(open));
  }, { signal });
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) menu.classList.remove("is-open");
  }, { signal });
  return h("div", { class: "village-hud__right" }, menuToggle, menu);
}

/** Sound + day-cycle toggles (bottom-left on desktop). */
function hudToggles(root, signal) {
  const muteButton = h("button", { class: "pixel-btn pixel-btn--icon village-mute", type: "button" });
  const renderMute = () => {
    const muted = isMuted();
    muteButton.replaceChildren(icon(muted ? "volumeOff" : "volumeOn"));
    muteButton.setAttribute("aria-label", muted ? "Turn ambient sound on" : "Turn ambient sound off");
    muteButton.setAttribute("aria-pressed", String(!muted));
    muteButton.dataset.tooltip = muted ? "Sound off" : "Sound on";
  };
  renderMute();
  muteButton.addEventListener("click", toggleMuted, { signal });
  const unsubscribe = subscribe("audio", renderMute);
  signal.addEventListener("abort", unsubscribe, { once: true });

  const dayButton = h("button", { class: "pixel-btn pixel-btn--icon village-daycycle", type: "button" });
  const renderDay = () => {
    const on = getState().dayCycle;
    root.classList.toggle("is-day-cycle", on);
    dayButton.replaceChildren(icon(on ? "sunset" : "sun"));
    dayButton.setAttribute("aria-label", on ? "Stop the day cycle" : "Start the day cycle (morning to golden sunset)");
    dayButton.setAttribute("aria-pressed", String(on));
    dayButton.dataset.tooltip = on ? "Day cycle on" : "Day cycle off";
  };
  renderDay();
  dayButton.addEventListener("click", () => setState({ dayCycle: !getState().dayCycle }), { signal });
  const unsubscribeDay = subscribe("dayCycle", renderDay);
  signal.addEventListener("abort", unsubscribeDay, { once: true });

  return h("div", { class: "village-toggles", attrs: { role: "group", "aria-label": "Scene settings" } }, muteButton, dayButton);
}

/** Portrait phones: a dismissible "rotate for the best view" hint. */
function rotateHint(signal) {
  const close = h("button", { class: "village-rotate__close", type: "button", attrs: { "aria-label": "Dismiss hint" } }, icon("close"));
  const hint = h("div", { class: "village-rotate", attrs: { role: "status" } }, h("span", { class: "village-rotate__icon", attrs: { "aria-hidden": "true" } }, icon("mobile")), h("span", { text: "Rotate your phone for the best view" }), close);
  close.addEventListener("click", () => hint.remove(), { signal });
  const timer = setTimeout(() => hint.classList.add("is-faded"), 7000);
  signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
  return hint;
}

export default function createScene() {
  let removeLoop = null;
  let resizeObserver = null;

  return {
    layout: "stage",
    title: () => "Village",

    mount(root, { signal }) {
      const assets = getAssets();
      const site = getSite();
      root.classList.add("village");

      /* ---------- world + character */
      const firstName = getProfile().displayName.split(/\s+/)[0] || getProfile().displayName;
      const environment = createEnvironment(assets, { greeting: `Hi, I'm ${firstName}` });
      const character = createCharacter({ width: WORLD.character.width, height: WORLD.character.height, assets: assets.character });
      character.element.style.top = `${WORLD.groundY - WORLD.character.height + 12}px`;
      environment.groundContent.append(character.element);

      const movement = createMovement(WORLD.character);
      const range = walkableRange(HALF_WIDTH, { worldWidth: WORLD.width, obstacles: WORLD.obstacles });

      // Start position: the door we left from, else the saved spot, else the start.
      const { village, previousScene } = getState();
      const returnBuilding = village.lastBuilding ? WORLD.buildings.find((b) => b.id === village.lastBuilding) : null;
      movement.body.x = clamp(returnBuilding?.x ?? village.characterX ?? WORLD.character.startX, range.min, range.max);
      if (returnBuilding && previousScene && previousScene !== "village") movement.body.facing = 1;

      /* ---------- HUD */
      const stage = h("div", {
        class: "village-stage",
        attrs: { role: "region", "aria-label": "Village. Use the left and right arrow keys or A and D to walk, and E to enter a building.", tabindex: "-1" },
        dataset: { sceneFocus: "" }
      }, environment.element);

      let entering = false;
      const enter = () => {
        const building = prompt.active;
        if (!building || entering) return;
        entering = true;
        input.clearTarget();
        setState({ village: { characterX: building.x, lastBuilding: building.id } });
        announce(`Entering ${building.label}.`);
        // Knock on the door, then step in with a fade.
        character.knock().then(() => {
          root.classList.add("is-entering");
          setTimeout(() => go(building.route), reducedMotionNow() ? 0 : 220);
        });
      };

      const prompt = createPrompt({ onEnter: enter, signal });
      const enterButton = createEnterButton({ onEnter: enter, signal });

      // Touch joystick (drag left/right). Keyboard users walk with the keys.
      const controls = h(
        "div",
        { class: "village-joystick", dataset: { joystick: "" }, attrs: { "aria-hidden": "true" } },
        h("span", { class: "village-joystick__arrow village-joystick__arrow--l" }, icon("arrowLeft")),
        h("span", { class: "village-joystick__knob", dataset: { joystickKnob: "" } }),
        h("span", { class: "village-joystick__arrow village-joystick__arrow--r" }, icon("arrowRight"))
      );

      const hint = h(
        "p",
        { class: "village-hint" },
        h("span", { class: "village-hint__keys" }, h("kbd", { text: "←" }), h("kbd", { text: "→" }), " walk · ", h("kbd", { text: "Shift" }), " run · ", h("kbd", { text: "E" }), " enter"),
        h("span", { class: "village-hint__touch", text: "Hold a side to walk · double-tap & hold to run" })
      );

      // Quick menu: all six stations, instant travel (accessibility + speed).
      const quickList = h("ul", { class: "quick-menu__list", attrs: { role: "list" } },
        WORLD.buildings.map((building, index) => h("li", {}, h("button", {
          class: "quick-menu__item",
          type: "button",
          dataset: { station: building.id }
        }, h("span", { class: "quick-menu__num", text: String(index + 1) }), h("span", {}, h("strong", { text: building.label }), h("small", { text: building.hint })))))
      );
      const quickToggle = h("button", { class: "pixel-btn village-quick-toggle", type: "button", attrs: { "aria-expanded": "false", "aria-controls": "quick-menu" } }, icon("menu"), "Quick menu");
      const quickMenu = h("nav", { class: "quick-menu", id: "quick-menu", attrs: { "aria-label": "Travel to a station", hidden: true } }, quickList);
      const closeQuick = () => {
        quickMenu.hidden = true;
        quickToggle.setAttribute("aria-expanded", "false");
      };
      quickToggle.addEventListener("click", () => {
        quickMenu.hidden = !quickMenu.hidden;
        quickToggle.setAttribute("aria-expanded", String(!quickMenu.hidden));
        if (!quickMenu.hidden) quickList.querySelector("button")?.focus();
      }, { signal });
      quickMenu.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          closeQuick();
          quickToggle.focus();
        }
      }, { signal });

      // Progress bar: where you are in the village, with a marker per station.
      const progressFill = h("span", { class: "village-progress__you" });
      const progress = h("div", { class: "village-progress", attrs: { "aria-hidden": "true" } },
        h("span", { class: "village-progress__track" }),
        WORLD.buildings.map((building) => h("span", { class: "village-progress__stop", style: { left: `${(building.x / WORLD.width) * 100}%` }, attrs: { title: building.label } })),
        progressFill
      );

      const basicButton = h("a", { class: "pixel-btn pixel-btn--accent village-basic", href: "#basic", text: "Basic mode" });

      const hud = h(
        "div",
        { class: "village-hud" },
        h("a", { class: "village-brand", href: "#home", text: site.siteLabel }),
        progress,
        h("div", { class: "village-hud__left" }, quickToggle, basicButton, quickMenu),
        hudNav(signal),
        hudToggles(root, signal),
        rotateHint(signal),
        prompt.element,
        controls,
        enterButton.element,
        hint
      );

      root.append(stage, hud);

      /* ---------- clicking a house walks there, then enters */
      let pendingBuilding = null;
      environment.groundContent.addEventListener("click", (event) => {
        const houseElement = event.target.closest?.("[data-building]");
        if (!houseElement) return;
        const building = WORLD.buildings.find((b) => b.id === houseElement.dataset.building);
        if (!building) return;
        if (prompt.active === building) {
          enter("house");
          return;
        }
        pendingBuilding = building;
        input.walkTo(clamp(building.x, range.min, range.max));
      }, { signal });

      /* ---------- input */
      const view = environment.view;
      let cameraX = 0;
      const input = createInput({
        stage: root,
        signal,
        onAction: () => enter("key"),
        onWalkStart: () => {
          pendingBuilding = null;
          hint.classList.add("is-faded");
        },
        screenToWorldX: (clientX) => {
          const rect = stage.getBoundingClientRect();
          return clamp(cameraX + (clientX - rect.left) / view.scale, range.min, range.max);
        }
      });

      /* ---------- layout */
      const targetCamera = (x) => clamp(x - view.visibleWidth * WORLD.cameraAnchor, 0, Math.max(0, WORLD.width - view.visibleWidth));
      const relayout = () => {
        const rect = stage.getBoundingClientRect();
        environment.layout(rect.width, rect.height);
        cameraX = targetCamera(movement.body.x);
        environment.setCamera(cameraX);
      };
      relayout();
      resizeObserver = new ResizeObserver(relayout);
      resizeObserver.observe(stage);

      quickList.addEventListener("click", (event) => {
        const item = event.target.closest("[data-station]");
        const building = item && WORLD.buildings.find((b) => b.id === item.dataset.station);
        if (!building) return;
        movement.body.x = clamp(building.x, range.min, range.max);
        movement.body.velocity = 0;
        input.clearTarget();
        cameraX = targetCamera(movement.body.x);
        environment.setCamera(cameraX);
        setState({ village: { characterX: building.x, lastBuilding: building.id } });
        closeQuick();
        stage.focus({ preventScroll: true });
        announce(`Arrived at ${building.label}. Press E to enter.`);
      }, { signal });

      /* ---------- the loop */
      let activeBuilding = null;
      let lastPct = -1;
      const reduced = prefersReducedMotion();
      const tick = (dt) => {
        const previousX = movement.body.x;
        const arrived = movement.step(input.intent, dt);
        const collided = resolveCollisions(movement.body.x, previousX, HALF_WIDTH, { worldWidth: WORLD.width, obstacles: WORLD.obstacles });
        if (collided.blocked) movement.body.velocity = 0;
        movement.body.x = collided.x;
        if (arrived) input.clearTarget();

        // Camera follows smoothly (instantly under reduced motion).
        const goal = targetCamera(movement.body.x);
        cameraX = reduced ? goal : cameraX + (goal - cameraX) * damp(WORLD.cameraSmoothing, dt);
        environment.setCamera(cameraX);
        character.update(movement.body, dt);

        // Progress marker (only written when it moves a visible amount)
        const pct = Math.round((movement.body.x / WORLD.width) * 1000) / 10;
        if (pct !== lastPct) {
          progressFill.style.left = `${pct}%`;
          lastPct = pct;
        }

        // Interaction range.
        const building = nearestBuilding(movement.body.x, WORLD.buildings, WORLD.interactionRange);
        if (building !== activeBuilding) {
          if (activeBuilding) {
            environment.houses.get(activeBuilding.id)?.classList.remove("is-active");
            environment.signs.get(activeBuilding.id)?.classList.remove("is-active");
          }
          if (building) {
            environment.houses.get(building.id)?.classList.add("is-active");
            environment.signs.get(building.id)?.classList.add("is-active");
          }
          activeBuilding = building;
          prompt.set(building);
          enterButton.set(building);
        }
        if (building) {
          const houseHeight = environment.houses.get(building.id)?.offsetHeight ?? 400;
          prompt.place((building.x - cameraX) * view.scale, view.offsetY + (WORLD.groundY - houseHeight - 10) * view.scale);
          if (pendingBuilding === building && !movement.body.moving && input.intent.targetX === null) {
            pendingBuilding = null;
            enter("house");
          }
        }
      };
      removeLoop = loop.add(tick);

      /* ---------- ambient + pause handling */
      setVillageActive(true);
      const onVisibility = () => root.classList.toggle("is-paused", document.hidden);
      document.addEventListener("visibilitychange", onVisibility, { signal });

      // Remember where the character stood if the visitor leaves via the nav.
      signal.addEventListener("abort", () => {
        if (!entering) setState({ village: { characterX: movement.body.x, lastBuilding: null } });
      }, { once: true });
    },

    unmount() {
      removeLoop?.();
      resizeObserver?.disconnect();
      setVillageActive(false);
    }
  };
}
