/**
 * Accessibility services: focus management, focus trapping, screen-reader
 * announcements, reduced-motion state and input-mode detection.
 */
import { setState } from "./state.js";
import { prefersReducedMotion, onReducedMotionChange } from "../utils/animation.js";

const FOCUSABLE = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "[tabindex]:not([tabindex='-1'])",
  "[contenteditable='true']"
].join(",");

export function getFocusable(container) {
  return Array.from(container.querySelectorAll(FOCUSABLE)).filter(
    (element) => !element.closest("[hidden], [inert]") && element.getClientRects().length > 0
  );
}

/**
 * Keep Tab / Shift+Tab inside `container`. Returns a release function.
 */
export function trapFocus(container) {
  const onKeydown = (event) => {
    if (event.key !== "Tab") return;
    const focusable = getFocusable(container);
    if (!focusable.length) {
      event.preventDefault();
      container.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  container.addEventListener("keydown", onKeydown);
  return () => container.removeEventListener("keydown", onKeydown);
}

/** Make everything except `keep` inert (for modals). Returns a restore function. */
export function inertSiblings(keep) {
  const roots = [document.getElementById("app"), document.querySelector(".skip-link")].filter(
    (element) => element && !element.contains(keep)
  );
  roots.forEach((element) => element.setAttribute("inert", ""));
  return () => roots.forEach((element) => element.removeAttribute("inert"));
}

/** Polite screen-reader announcement. */
let announceTimer = 0;
export function announce(message) {
  const region = document.getElementById("sr-announcer");
  if (!region) return;
  region.textContent = "";
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => {
    region.textContent = message;
  }, 60);
}

/** Focus an element without scrolling the page unexpectedly. */
export function focusElement(element, { preventScroll = true } = {}) {
  if (!element) return;
  if (!element.hasAttribute("tabindex") && !element.matches(FOCUSABLE)) element.setAttribute("tabindex", "-1");
  element.focus({ preventScroll });
}

/**
 * Initialise global accessibility behaviour:
 *  - reduced-motion state + <html data-reduced-motion>
 *  - input-mode tracking (keyboard / touch / mouse) for adaptive hints
 */
export function initAccessibility() {
  const applyMotion = (reduced) => {
    document.documentElement.dataset.reducedMotion = String(reduced);
    setState({ reducedMotion: reduced });
  };
  applyMotion(prefersReducedMotion());
  onReducedMotionChange(applyMotion);

  const setMode = (mode) => {
    document.documentElement.dataset.input = mode;
    setState({ inputMode: mode });
  };
  setMode(window.matchMedia("(hover: none) and (pointer: coarse)").matches ? "touch" : "mouse");

  window.addEventListener("keydown", (event) => {
    if (event.key === "Tab" || event.key.startsWith("Arrow") || /^[a-z]$/i.test(event.key)) setMode("keyboard");
  }, { passive: true });
  window.addEventListener("pointerdown", (event) => setMode(event.pointerType === "touch" ? "touch" : "mouse"), { passive: true });
}
