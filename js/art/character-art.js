/**
 * The developer character — a friendly chibi-style developer: spiky dark hair,
 * big round glasses, yellow zip-up hoodie, blue jeans, peach sneakers and an
 * orange-red backpack with yellow straps.
 *
 * Drawn as layered SVG in a 96×160 viewBox (feet on y ≈ 156), facing right;
 * the game mirrors it when walking left, so he always faces his direction of
 * travel at exactly the same size, and the backpack stays on his back.
 *
 * Poses: legs have thigh + shin (knee bend), arms swing opposite to the legs,
 * and the body leans slightly while walking. The same drawing produces the
 * idle pose, the generated 6-frame walk sheet and the avatar crop.
 *
 * Stable class names for CSS: .ch-leg--back/front, .ch-arm--back/front,
 * .ch-torso, .ch-head, .ch-eyes.
 *
 * To replace with your own art, set DATA.assets.character.* — see game/character.js.
 */
import { svg } from "../utils/dom.js";

const INK = "#3B2E25";
const SKIN = "#F1C29C";
const SKIN_SHADE = "#DDA07A";
const HAIR = "#3A2C24";
const HAIR_LIGHT = "#5A4636";
const HOODIE = "#F8C94C";
const HOODIE_SHADE = "#E6A93A";
const HOODIE_LIGHT = "#FFE08A";
const ZIP = "#FFF8EC";
const JEANS = "#4E5FA8";
const JEANS_BACK = "#404F90";
const SHOE = "#F2A65A";
const SOLE = "#FBEBD2";
const BAG = "#E2643A";
const BAG_SHADE = "#B9472A";
const BAG_LIGHT = "#F08A5C";
const STRAP = "#F5B73A";
const GLASSES = "#1F1A17";

const deg = (value) => value.toFixed(1);

/** One leg: thigh rotates at the hip, shin bends at the knee. Sneaker at the foot. */
function leg({ cls, x, hip, knee, fill }) {
  return `<g class="ch-leg ${cls}" transform="rotate(${deg(hip)} ${x} 108)">
    <rect x="${x - 6.5}" y="104" width="13" height="26" rx="6" fill="${fill}" stroke="${INK}" stroke-width="1.3"/>
    <g transform="rotate(${deg(knee)} ${x} 128)">
      <rect x="${x - 6}" y="125" width="12" height="23" rx="5" fill="${fill}" stroke="${INK}" stroke-width="1.3"/>
      <path d="M${x - 8} 146 q0 -4 5 -4 h7 q9 0 11 8 v3 h-23z" fill="${SHOE}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M${x - 8.5} 152 h24 v2.5 q0 2.5 -3 2.5 h-18 q-3 0 -3 -2.5z" fill="${SOLE}" stroke="${INK}" stroke-width="1.2"/>
      <path d="M${x - 1} 145 l4 3 M${x + 3} 144 l4 3" stroke="${SOLE}" stroke-width="1.4" stroke-linecap="round"/>
    </g>
  </g>`;
}

/** One arm: puffy hoodie sleeve + ribbed cuff + hand, rotating at the shoulder. */
function arm({ cls, x, angle, sleeve }) {
  return `<g class="ch-arm ${cls}" transform="rotate(${deg(angle)} ${x} 74)">
    <path d="M${x} 74 c1.5 9 1.5 17 0.5 24" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M${x} 74 c1.5 9 1.5 17 0.5 24" fill="none" stroke="${sleeve}" stroke-width="11.4" stroke-linecap="round"/>
    <rect x="${x - 5.5}" y="96" width="12" height="5" rx="2" fill="${HOODIE_SHADE}" stroke="${INK}" stroke-width="1"/>
    <circle cx="${x + 0.5}" cy="105" r="5" fill="${SKIN}" stroke="${INK}" stroke-width="1.3"/>
  </g>`;
}

/**
 * Draw the character in a pose.
 * @param {{ backHip, backKnee, frontHip, frontKnee, backArm, frontArm, bob, lean }} pose degrees / units
 */
function characterParts(pose = {}) {
  const p = { backHip: 0, backKnee: 0, frontHip: 0, frontKnee: 0, backArm: 0, frontArm: 0, bob: 0, lean: 0, ...pose };
  const bodyTransform = [p.bob ? `translate(0 ${deg(p.bob)})` : "", p.lean ? `rotate(${deg(p.lean)} 48 150)` : ""].filter(Boolean).join(" ");
  return `<g class="ch-body"${bodyTransform ? ` transform="${bodyTransform}"` : ""}>
  ${leg({ cls: "ch-leg--back", x: 43, hip: p.backHip, knee: p.backKnee, fill: JEANS_BACK })}
  ${arm({ cls: "ch-arm--back", x: 38, angle: p.backArm, sleeve: HOODIE_SHADE })}

  <g class="ch-backpack">
    <rect x="12" y="66" width="27" height="44" rx="11" fill="${BAG}" stroke="${INK}" stroke-width="1.5"/>
    <rect x="15" y="69" width="8" height="36" rx="4" fill="${BAG_LIGHT}" opacity=".75"/>
    <rect x="13.5" y="88" width="20" height="18" rx="6" fill="${BAG_SHADE}" stroke="${INK}" stroke-width="1.1"/>
    <rect x="17" y="91" width="13" height="3.5" rx="1.5" fill="${STRAP}"/>
    <rect x="21" y="94" width="3" height="7" rx="1" fill="${INK}" opacity=".75"/>
    <path d="M14 78 q-3 6 0 12" fill="none" stroke="${STRAP}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M21 66 q5 -9 12 0" fill="${STRAP}" stroke="${INK}" stroke-width="1.3"/>
  </g>

  ${leg({ cls: "ch-leg--front", x: 52, hip: p.frontHip, knee: p.frontKnee, fill: JEANS })}

  <g class="ch-torso">
    <path d="M33 76 q0 -12 16 -12 q16 0 16 12 v30 q0 5 -5 5 h-22 q-5 0 -5 -5z" fill="${HOODIE}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M58 70 q6 4 7 12 v24 q0 4 -4 5 h-3z" fill="${HOODIE_SHADE}" opacity=".6"/>
    <path d="M38 70 q3 -3 6 -2 v30" fill="none" stroke="${HOODIE_LIGHT}" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <rect x="33.5" y="104" width="31" height="6" rx="3" fill="${HOODIE_SHADE}" stroke="${INK}" stroke-width="1"/>
    <path d="M51 68 v40" stroke="${ZIP}" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="49.6" y="72" width="2.8" height="5" rx="1" fill="#9AA4B2"/>
    <path d="M38 62 q11 10 24 0 q2 5 -2 8 q-10 6 -20 0 q-4 -3 -2 -8z" fill="${HOODIE_SHADE}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M42 66 q2 8 3 16" fill="none" stroke="${BAG}" stroke-width="5" stroke-linecap="round"/>
    <path d="M42 66 q2 8 3 16" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round" opacity=".35"/>
  </g>

  <g class="ch-head">
    <path d="M45 56 h10 v9 h-10z" fill="${SKIN_SHADE}" stroke="${INK}" stroke-width="1.2"/>
    <ellipse cx="29.5" cy="40" rx="5" ry="6.5" fill="${SKIN}" stroke="${INK}" stroke-width="1.3"/>
    <ellipse cx="29.8" cy="40.5" rx="2.2" ry="3.3" fill="${SKIN_SHADE}"/>
    <ellipse cx="51" cy="36" rx="22" ry="22.5" fill="${SKIN}" stroke="${INK}" stroke-width="1.5"/>
    <path d="M30 34 q-3 -16 10 -24 l-1 -5 l8 5 l3 -6 l5 7 l7 -5 l1 8 l8 -2 l-3 8 q8 6 6 18 q-4 -8 -12 -10 l-2 5 l-4 -6 q-6 4 -12 4 l1 -5 q-6 2 -9 8 l-2 -6 q-3 3 -4 9z"
      fill="${HAIR}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M44 9 l2 6 M55 9 l-1 6 M38 14 q4 -2 8 0" fill="none" stroke="${HAIR_LIGHT}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M47 28 q5 -3 10 -1 M63 27 q4 -1.5 8 1" fill="none" stroke="${HAIR}" stroke-width="2.6" stroke-linecap="round"/>
    <g class="ch-eyes">
      <ellipse cx="53" cy="37" rx="4.2" ry="4.6" fill="#FFFFFF"/>
      <ellipse cx="66" cy="37" rx="3.8" ry="4.4" fill="#FFFFFF"/>
      <circle cx="54.3" cy="37.6" r="3" fill="#7A4A2A"/>
      <circle cx="67" cy="37.6" r="2.8" fill="#7A4A2A"/>
      <circle cx="54.6" cy="37.8" r="1.6" fill="#2A1A10"/>
      <circle cx="67.3" cy="37.8" r="1.5" fill="#2A1A10"/>
      <circle cx="55.4" cy="36.4" r=".9" fill="#FFFFFF"/>
      <circle cx="68" cy="36.4" r=".8" fill="#FFFFFF"/>
    </g>
    <g class="ch-glasses" fill="rgba(255,255,255,.12)" stroke="${GLASSES}" stroke-width="2">
      <circle cx="53.5" cy="37.5" r="7.4"/>
      <circle cx="67" cy="37.5" r="6.6"/>
      <path d="M60.9 37 q0.6 -1.2 -0.6 0 M46.2 36.5 L34 35" fill="none"/>
    </g>
    <path d="M61 43 q1.6 1.6 0 3" fill="none" stroke="${SKIN_SHADE}" stroke-width="1.6" stroke-linecap="round"/>
    <ellipse cx="48" cy="47" rx="3.6" ry="2.2" fill="#F08F80" opacity=".45"/>
    <ellipse cx="69" cy="46" rx="2.6" ry="1.8" fill="#F08F80" opacity=".4"/>
    <path d="M55 50 q5 3.6 10 -0.5" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
  </g>

  ${arm({ cls: "ch-arm--front", x: 60, angle: p.frontArm, sleeve: HOODIE })}
  </g>`;
}

const MARKUP = `
<svg class="character-art" viewBox="0 0 96 160" width="96" height="160" aria-hidden="true">
  <ellipse class="ch-shadow" cx="48" cy="156" rx="22" ry="3.6" fill="rgba(59,46,37,.22)"/>
  ${characterParts()}
</svg>`;

/** Number of frames in the generated walk cycle. */
export const WALK_FRAMES = 6;

/**
 * Walk pose for phase φ (radians). Positive hip angle swings the foot back;
 * the knee bends only while that leg swings forward; arms swing opposite.
 */
function walkPose(phase) {
  const legPose = (phi) => ({ hip: Math.sin(phi) * 24, knee: Math.max(0, Math.cos(phi)) * 28 });
  const front = legPose(phase);
  const back = legPose(phase + Math.PI);
  return {
    frontHip: front.hip,
    frontKnee: front.knee,
    backHip: back.hip,
    backKnee: back.knee,
    frontArm: -front.hip * 0.85, // opposite to the front leg
    backArm: front.hip * 0.85,
    bob: -Math.abs(Math.sin(phase)) * 2.5,
    lean: 3
  };
}

/**
 * Generated 6-frame walk-cycle sprite sheet (frames side by side, 96×160
 * each, no shadow) as an SVG data URL — used exactly like a PNG sheet with
 * CSS steps(). Replace with assets/images/character/character-walk.png.
 */
export function characterWalkSheetUrl() {
  const frames = Array.from({ length: WALK_FRAMES }, (_, i) => {
    const phase = (i / WALK_FRAMES) * Math.PI * 2;
    return `<g transform="translate(${i * 96} 0)">${characterParts(walkPose(phase))}</g>`;
  }).join("");
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${96 * WALK_FRAMES} 160" width="${96 * WALK_FRAMES}" height="160">${frames}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
}

/** Sitting pose (thighs forward, shins hanging) — for perching on card edges. */
export function characterSittingArt() {
  const pose = { frontHip: -82, frontKnee: 82, backHip: -76, backKnee: 76, frontArm: -20, backArm: -10 };
  return svg(`<svg class="character-art character-art--sitting" viewBox="0 0 96 160" width="96" height="160" aria-hidden="true">${characterParts(pose)}</svg>`);
}

export function characterArt() {
  return svg(MARKUP);
}

/** Head-and-shoulders crop of the character — the avatar fallback. */
export function characterAvatarArt() {
  const art = svg(MARKUP);
  art.setAttribute("viewBox", "14 2 74 74");
  art.setAttribute("class", "character-art character-art--avatar");
  art.querySelector(".ch-shadow")?.remove();
  return art;
}
