/**
 * Toast notifications rendered into #toast-root (outside scenes, so they
 * survive scene transitions). Announced to screen readers via role="status".
 */
import { h } from "../utils/dom.js";
import { cssDuration } from "../utils/animation.js";

const MAX_TOASTS = 3;

/**
 * @param {string} message
 * @param {{ type?: "info"|"success"|"error", duration?: number }} options
 */
export function notify(message, { type = "info", duration = 4200 } = {}) {
  const region = document.getElementById("toast-root");
  if (!region || !message) return;

  while (region.children.length >= MAX_TOASTS) region.firstElementChild.remove();

  const toast = h("div", {
    class: ["toast", `toast--${type}`],
    attrs: { role: type === "error" ? "alert" : "status" }
  }, h("span", { text: message }));

  region.append(toast);

  setTimeout(() => {
    toast.classList.add("is-leaving");
    setTimeout(() => toast.remove(), cssDuration("--dur-base", 0));
  }, duration);
}
