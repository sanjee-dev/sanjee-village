/**
 * Building proximity + the "Press E / Tap to enter" prompt.
 *
 * `nearestBuilding` is pure. `createPrompt` owns the prompt bubble DOM and
 * only touches it when the active building changes (plus one transform per
 * frame while visible, so it stays above the door as the camera moves).
 */
import { h } from "../utils/dom.js";
import { icon } from "../art/icons.js";
import { announce } from "../core/accessibility.js";

export function nearestBuilding(x, buildings, range) {
  let best = null;
  let bestDistance = Infinity;
  for (const building of buildings) {
    const distance = Math.abs(x - building.x);
    if (distance <= range && distance < bestDistance) {
      best = building;
      bestDistance = distance;
    }
  }
  return best;
}

export function createPrompt({ onEnter, signal }) {
  const label = h("span", { class: "enter-prompt__label" });
  const hint = h("span", { class: "enter-prompt__hint", text: "Press E / Tap to enter" });
  const element = h(
    "button",
    { class: "enter-prompt", type: "button", attrs: { hidden: true, tabindex: "-1" } },
    label,
    hint
  );
  element.addEventListener("click", () => onEnter("prompt"), { signal });

  let current = null;
  let lastTransform = "";

  return {
    element,
    get active() {
      return current;
    },
    /** Show / hide for a building (or null). Announces changes to screen readers. */
    set(building) {
      if (building === current) return;
      current = building;
      if (!building) {
        element.hidden = true;
        return;
      }
      label.textContent = building.label;
      element.setAttribute("aria-label", `Enter ${building.label} — ${building.hint}`);
      element.hidden = false;
      announce(`${building.label}: ${building.hint}. Press E or tap to enter.`);
    },
    /** Position in screen pixels (only while visible). */
    place(screenX, screenY) {
      if (!current) return;
      const transform = `translate3d(${Math.round(screenX)}px, ${Math.round(screenY)}px, 0)`;
      if (transform !== lastTransform) {
        element.style.transform = transform;
        lastTransform = transform;
      }
    }
  };
}

/** The large mobile "Enter" action button. */
export function createEnterButton({ onEnter, signal }) {
  const text = h("span", { text: "Enter" });
  const button = h("button", { class: "btn btn--primary village-enter", type: "button", attrs: { hidden: true } }, icon("arrowRight"), text);
  button.addEventListener("click", () => onEnter("button"), { signal });
  return {
    element: button,
    set(building) {
      button.hidden = !building;
      if (building) text.textContent = `Enter ${building.label}`;
    }
  };
}
