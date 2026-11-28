/**
 * Character view for the village.
 *
 * Default: the layered SVG RIG (js/game/rig.js) — procedural walk / run /
 * idle / turn / stop / knock animation with planted feet and a true side
 * profile while moving.
 *
 * Replaceable: if DATA.assets.character.walkSheet points to a loadable sprite
 * sheet (frames side by side), a sprite-sheet view is used instead
 * (idle image = DATA.assets.character.image, walk = CSS steps()).
 *
 * Writes to the DOM only when position / facing / state actually change.
 */
import { h } from "../utils/dom.js";
import { createRig } from "./rig.js";
import { imageExists } from "../utils/assets.js";
import { prefersReducedMotion } from "../utils/animation.js";

export function createCharacter({ width, height, assets }) {
  const rig = createRig({ reducedMotion: prefersReducedMotion() });
  const rigHolder = h("div", { class: "player__rig" }, rig.element);
  const element = h(
    "div",
    { class: "player", attrs: { "aria-hidden": "true" }, style: { width: `${width}px`, height: `${height}px` } },
    rigHolder
  );

  // Optional sprite-sheet override
  let sprite = null;
  if (assets?.walkSheet) {
    imageExists(assets.walkSheet).then((ok) => {
      if (!ok) return;
      const walk = h("div", { class: "player__walk", style: { backgroundImage: `url("${assets.walkSheet}")`, "--frames": assets.walkFrames || 6, "--frame-w": `${width}px` } });
      const idle = h("div", { class: "player__idle" }, assets.image ? h("img", { class: "player__image", src: assets.image, alt: "" }) : null);
      sprite = h("div", { class: "player__sprite" }, idle, walk);
      rigHolder.replaceWith(h("span", { class: "player__shadow" }), sprite);
    });
  }

  // Dust puffs at foot contact while running (small pool, reused)
  const puffs = Array.from({ length: 4 }, () => h("span", { class: "player__dust" }));
  element.append(...puffs);
  let puffIndex = 0;
  rig.onStep(({ running }) => {
    if (!running || sprite || prefersReducedMotion()) return;
    const puff = puffs[puffIndex++ % puffs.length];
    puff.classList.remove("is-on");
    void puff.offsetWidth;
    puff.classList.add("is-on");
  });

  let lastX = NaN;
  let lastFacing = 0;
  let lastWalking = null;

  return {
    element,
    /** body = { x, velocity, facing, moving }, dt in seconds */
    update(body, dt) {
      const roundedX = Math.round(body.x * 10) / 10;
      if (roundedX !== lastX) {
        element.style.transform = `translate3d(${roundedX - width / 2}px, 0, 0)`;
        lastX = roundedX;
      }
      if (sprite) {
        if (body.facing !== lastFacing) {
          element.classList.toggle("is-facing-left", body.facing < 0);
          lastFacing = body.facing;
        }
        if (body.moving !== lastWalking) {
          element.classList.toggle("is-walking", body.moving);
          element.classList.toggle("is-idle", !body.moving);
          lastWalking = body.moving;
        }
        return;
      }
      if (body.facing !== lastFacing) {
        element.classList.toggle("is-facing-left", body.facing < 0); // dust direction only
        lastFacing = body.facing;
      }
      rig.update(dt, { velocity: body.velocity, facing: body.facing });
    },
    /** Knock / step-into-door gesture before entering a building. */
    knock() {
      return sprite ? Promise.resolve() : rig.knock();
    },
    get state() {
      return rig.state;
    }
  };
}
