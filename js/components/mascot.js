/**
 * Basic Mode mascot (the developer character):
 *  - corner mascot fixed bottom-right, turned toward the page; breathes,
 *    blinks, his head follows the cursor slightly, and he waves on hover.
 *  - a tiny sitting chibi that perches on a card's top edge, swinging its
 *    legs, and hops to whichever card is nearest the middle of the screen.
 * Purely decorative (aria-hidden); all motion is transform/opacity and stops
 * under prefers-reduced-motion.
 */
import { h } from "../utils/dom.js";
import { characterArt, characterSittingArt } from "../art/character-art.js";
import { prefersReducedMotion } from "../utils/animation.js";

/** Fixed corner mascot. Returns the element. */
export function createCornerMascot({ signal }) {
  const art = characterArt();
  const element = h("div", { class: "mascot", attrs: { "aria-hidden": "true" } }, art);
  const head = art.querySelector(".ch-head");

  if (!prefersReducedMotion()) {
    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    window.addEventListener("pointermove", (event) => {
      targetX = event.clientX / window.innerWidth - 0.5;
      targetY = event.clientY / window.innerHeight - 0.5;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        // Mirrored mascot faces left: looking further left = positive tilt.
        head.style.transform = `rotate(${(-targetX * 10 + targetY * 6).toFixed(1)}deg)`;
      });
    }, { passive: true, signal });
  }

  element.addEventListener("pointerenter", () => element.classList.add("is-waving"), { signal });
  element.addEventListener("pointerleave", () => element.classList.remove("is-waving"), { signal });
  return element;
}

/**
 * Sitting chibi that hops between `cards` inside `container` as you scroll.
 * Returns { element, destroy }.
 */
export function createCardPerch({ container, cards, signal }) {
  const chibi = h("div", { class: "perch", attrs: { "aria-hidden": "true" } }, h("div", { class: "perch__body" }, characterSittingArt()));
  container.append(chibi);
  let current = -1;
  let frame = 0;

  const moveTo = (index) => {
    const card = cards[index];
    if (!card) return;
    const box = container.getBoundingClientRect();
    const rect = card.getBoundingClientRect();
    const x = rect.right - box.left - 74;
    const y = rect.top - box.top - 58;
    chibi.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    if (current !== -1 && !prefersReducedMotion()) {
      chibi.classList.remove("is-hopping");
      void chibi.offsetWidth; // restart the hop animation
      chibi.classList.add("is-hopping");
    }
    current = index;
  };

  const pick = () => {
    frame = 0;
    const middle = window.innerHeight * 0.55;
    let best = 0;
    let bestDistance = Infinity;
    cards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const distance = Math.abs(rect.top + rect.height / 2 - middle);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });
    if (best !== current) moveTo(best);
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(pick);
  };

  window.addEventListener("scroll", schedule, { passive: true, signal });
  window.addEventListener("resize", () => {
    current = -1;
    schedule();
  }, { passive: true, signal });
  requestAnimationFrame(() => {
    current = -1;
    pick();
  });
  return chibi;
}
