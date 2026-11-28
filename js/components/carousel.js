/**
 * Simple accessible carousel: a scroll-snap track (swipeable on touch,
 * scrollable with keyboard), prev/next buttons and an "n/total" counter.
 * Cards per view come from CSS (1 on phones, 2 on tablets, 3 on desktop).
 * No per-frame work: the counter updates on scroll, throttled to one rAF.
 */
import { h } from "../utils/dom.js";
import { icon } from "../art/icons.js";
import { prefersReducedMotion } from "../utils/animation.js";

export function createCarousel({ items, label, signal }) {
  const track = h(
    "ul",
    { class: "carousel__track", attrs: { role: "list", tabindex: "0", "aria-label": label } },
    items.map((item) => h("li", { class: "carousel__slide" }, item))
  );
  const prev = h("button", { class: "carousel__btn", type: "button", attrs: { "aria-label": "Previous" } }, icon("arrowLeft"));
  const next = h("button", { class: "carousel__btn", type: "button", attrs: { "aria-label": "Next" } }, icon("arrowRight"));
  const counter = h("span", { class: "carousel__counter", attrs: { "aria-live": "polite" } });
  const controls = h("div", { class: "carousel__controls" }, prev, counter, next);
  const element = h("div", { class: "carousel", attrs: { role: "region", "aria-roledescription": "carousel", "aria-label": label } }, track, controls);

  const slideWidth = () => track.firstElementChild?.getBoundingClientRect().width ?? track.clientWidth;
  const gap = () => parseFloat(getComputedStyle(track).columnGap) || 0;
  const step = (direction) =>
    track.scrollBy({ left: direction * (slideWidth() + gap()), behavior: prefersReducedMotion() ? "auto" : "smooth" });

  let frame = 0;
  const update = () => {
    frame = 0;
    const index = Math.round(track.scrollLeft / (slideWidth() + gap() || 1));
    const visible = Math.max(1, Math.round((track.clientWidth + gap()) / (slideWidth() + gap() || 1)));
    counter.textContent = `${Math.min(index + 1, items.length)}/${items.length}`;
    prev.disabled = index <= 0;
    next.disabled = index + visible >= items.length;
    controls.hidden = items.length <= visible;
  };

  prev.addEventListener("click", () => step(-1), { signal });
  next.addEventListener("click", () => step(1), { signal });
  track.addEventListener("scroll", () => {
    if (!frame) frame = requestAnimationFrame(update);
  }, { passive: true, signal });
  window.addEventListener("resize", () => {
    if (!frame) frame = requestAnimationFrame(update);
  }, { passive: true, signal });
  requestAnimationFrame(update);

  return element;
}
