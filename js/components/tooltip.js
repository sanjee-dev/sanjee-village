/**
 * Hover + keyboard-focus tooltips for any element with [data-tooltip].
 * One tooltip element and four delegated listeners per scene, regardless of
 * how many targets exist. Tooltips are supplementary: every target also has
 * an accessible name (aria-label / text), so nothing depends on hover.
 */
import { h } from "../utils/dom.js";
import { clamp } from "../utils/animation.js";

export function initTooltips(root, signal) {
  const tip = h("div", { class: "tooltip", attrs: { "aria-hidden": "true" } });
  document.body.append(tip);
  let target = null;

  const show = (element) => {
    const text = element.dataset.tooltip;
    if (!text) return;
    target = element;
    tip.textContent = text;
    const rect = element.getBoundingClientRect();
    const half = Math.min(tip.offsetWidth / 2 || 60, window.innerWidth / 2 - 8);
    const x = clamp(rect.left + rect.width / 2, half + 8, window.innerWidth - half - 8);
    const above = rect.top > 56;
    tip.style.left = `${x}px`;
    tip.style.top = `${above ? rect.top : rect.bottom + 44}px`;
    tip.classList.add("is-visible");
  };

  const hide = (element) => {
    if (element && element !== target) return;
    target = null;
    tip.classList.remove("is-visible");
  };

  const options = { signal };
  root.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch") return;
    const element = event.target.closest?.("[data-tooltip]");
    if (element && root.contains(element)) show(element);
  }, options);
  root.addEventListener("pointerout", (event) => {
    const element = event.target.closest?.("[data-tooltip]");
    if (element && !element.contains(event.relatedTarget)) hide(element);
  }, options);
  root.addEventListener("focusin", (event) => {
    const element = event.target.closest?.("[data-tooltip]");
    if (element && element.matches(":focus-visible")) show(element);
  }, options);
  root.addEventListener("focusout", (event) => hide(event.target.closest?.("[data-tooltip]")), options);
  window.addEventListener("scroll", () => hide(), { ...options, passive: true, capture: true });

  signal.addEventListener("abort", () => tip.remove(), { once: true });
  return { hide: () => hide() };
}
