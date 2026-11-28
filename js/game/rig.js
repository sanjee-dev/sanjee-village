/**
 * Character RIG — a layered SVG puppet animated procedurally (60fps).
 *
 * Every body part is its own group with a pivot (rotation centre):
 *   shadow (never mirrored) ·
 *   flip  (mirrors the whole body when facing left) ·
 *     legs: thigh-B/F (hip) → shin (knee) → shoe (ankle)
 *     upper body (leans at the hip):
 *       backpack (strap point) · arm-B/F: upper-arm (shoulder) → forearm (elbow)
 *       torso (breathes, scaled from the hip) · head (neck):
 *         hair-back · face (eyes blink, pupils look around) · hair-front (lags)
 *
 * Facing right is the drawn pose. "B" = far side (behind), "F" = near side.
 * viewBox 0 0 96 160, feet on y ≈ 157 (the path line).
 *
 * Gait model
 *  - The cycle phase advances by DISTANCE travelled (phase += distance / stride),
 *    so feet stay planted on the ground instead of sliding.
 *  - Walk and run are blended by speed: swing ±25° → ±40°, elbows 15° → 90°,
 *    torso lean 3.5° → 9°, knee bend grows, run adds a brief airborne phase.
 *  - Body height follows the leg geometry: lowest at foot contact (legs apart),
 *    highest at mid-stride (legs passing) — feet never float or sink.
 *  - Opposite arm/leg: when the near leg swings forward, the near arm swings back.
 *  - Hair, backpack and arms trail BEHIND motion via damped springs.
 *  - Turning: 120 ms squash-and-flip. Stopping: backward lean from deceleration.
 *  - Idle: breathing, slight head tilt, blink every 3–5 s, occasional look-around.
 */
import { svg } from "../utils/dom.js";

/* ------------------------------------------------------------------ art */

const INK = "#3B2E25";
const C = {
  skin: "#F1C29C", skinShade: "#DDA07A", hair: "#4A2E1F", hairLight: "#6E4632",
  top: "#2A2A30", topShade: "#1B1B20", topLight: "#4A4A53",
  trousers: "#F3EAD8", trousersBack: "#DDD0B8", trouserHem: "#D9CBB0",
  shoe: "#2F2723", sole: "#6B5A50", shoeLight: "#4D403A"
};

/** Pivot points (viewBox units). */
export const PIVOTS = Object.freeze({
  hipB: [45, 104], hipF: [51, 104], kneeB: [45, 126], kneeF: [51, 126], ankleB: [45, 147], ankleF: [51, 147],
  body: [48, 104], torso: [48, 108], bag: [30, 70],
  shoulderB: [41, 71], shoulderF: [56, 71], elbowB: [41, 89], elbowF: [56, 89],
  neck: [48, 60], hairFront: [44, 24], eyes: [59, 38], center: [48, 0]
});

/** Curly outline: a closed path of round bumps through the given points
 * (points listed clockwise, so every bump bulges outward). */
function curls(points, close = "Z") {
  const [first, ...rest] = points;
  return `M${first[0]} ${first[1]} ${rest.map(([x, y]) => `A6 6 0 0 1 ${x} ${y}`).join(" ")} ${close}`;
}

const HAIR_BACK = curls(
  [[46, 64], [38, 70], [28, 67], [21, 59], [18, 48], [18, 37], [22, 26], [29, 17], [38, 10], [49, 6], [60, 8], [69, 14], [74, 23]],
  "L62 40 L52 58Z"
);
const HAIR_FRONT = curls(
  [[30, 36], [28, 26], [33, 16], [42, 9], [53, 7], [63, 10], [71, 17], [74, 26], [68, 24], [61, 22], [54, 25], [47, 23], [40, 27], [34, 33], [30, 36]]
);

function legMarkup(side, x, fill) {
  return `<g data-part="thigh${side}">
    <rect x="${x - 6.5}" y="100" width="13" height="28" rx="6" fill="${fill}" stroke="${INK}" stroke-width="1.3"/>
    <g data-part="shin${side}">
      <rect x="${x - 6}" y="124" width="12" height="25" rx="5" fill="${fill}" stroke="${INK}" stroke-width="1.3"/>
      <rect x="${x - 6.5}" y="139.5" width="13" height="4" rx="2" fill="${C.trouserHem}" stroke="${INK}" stroke-width="1"/>
      <g data-part="shoe${side}">
        <path d="M${x - 8} 146 q0 -4 5 -4 h7 q9 0 11 8 v3 h-23z" fill="${C.shoe}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M${x - 8.5} 152 h24 v2.5 q0 2.5 -3 2.5 h-18 q-3 0 -3 -2.5z" fill="${C.sole}" stroke="${INK}" stroke-width="1.2"/>
        <path d="M${x - 1} 145.5 q3 -1.5 6 0" fill="none" stroke="${C.shoeLight}" stroke-width="1.4" stroke-linecap="round"/>
      </g>
    </g>
  </g>`;
}

function armMarkup(side, x, sleeve) {
  const tube = (y1, y2, color) =>
    `<path d="M${x} ${y1} L${x} ${y2}" stroke="${INK}" stroke-width="13.6" stroke-linecap="round"/><path d="M${x} ${y1} L${x} ${y2}" stroke="${color}" stroke-width="11" stroke-linecap="round"/>`;
  return `<g data-part="upperArm${side}">
    ${tube(71, 89, sleeve)}
    <g data-part="forearm${side}">
      ${tube(89, 99, sleeve)}
      <rect x="${x - 5.5}" y="97" width="11" height="5" rx="2" fill="${C.topShade}" stroke="${INK}" stroke-width="1"/>
      <circle cx="${x}" cy="105.5" r="4.8" fill="${C.skin}" stroke="${INK}" stroke-width="1.3"/>
    </g>
  </g>`;
}

const RIG_MARKUP = `
<svg class="rig" viewBox="0 0 96 160" width="96" height="160" overflow="visible" aria-hidden="true">
  <ellipse data-part="shadow" cx="48" cy="157" rx="22" ry="3.6" fill="rgba(40,28,18,.28)"/>
  <g data-part="flip">
    <g data-part="lift">
      ${legMarkup("B", 45, C.trousersBack)}
      ${legMarkup("F", 51, C.trousers)}
      <g data-part="upper">
        <g data-part="bag"><!-- no accessories: kept empty so the rig's part list is unchanged --></g>
        ${armMarkup("B", 41, C.topShade)}
        <g data-part="torso">
          <path d="M34 76 q0 -12 15 -12 q14 0 14 12 v30 q0 5 -5 5 h-19 q-5 0 -5 -5z" fill="${C.top}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M57 70 q5 4 6 12 v24 q0 4 -4 5 h-2z" fill="${C.topShade}" opacity=".7"/>
          <path d="M38 72 q2 -3 5 -3 v28" fill="none" stroke="${C.topLight}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>
          <rect x="34.5" y="104" width="28" height="6" rx="3" fill="${C.topShade}" stroke="${INK}" stroke-width="1"/>
          <path d="M42 64.5 q6.5 5.5 13 0" fill="${C.skin}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
        </g>
        <g data-part="head">
          <path d="M44 55 h9 v10 h-9z" fill="${C.skinShade}" stroke="${INK}" stroke-width="1.2"/>
          <g data-part="hairBack">
            <path d="${HAIR_BACK}" fill="${C.hair}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
            <path d="M24 50 q-2 -5 1 -9 M30 62 q3 2 6 1 M22 33 q1 -5 4 -7 M27 56 q-3 -3 -2 -7" fill="none" stroke="${C.hairLight}" stroke-width="1.6" stroke-linecap="round"/>
          </g>
          <g data-part="ear34">
            <ellipse cx="33" cy="42" rx="4.2" ry="5.6" fill="${C.skin}" stroke="${INK}" stroke-width="1.3"/>
            <ellipse cx="33.3" cy="42.4" rx="1.8" ry="2.8" fill="${C.skinShade}"/>
          </g>
          <ellipse cx="51" cy="37" rx="21.5" ry="22" fill="${C.skin}" stroke="${INK}" stroke-width="1.5"/>
          <g data-part="face">
            <g data-part="eyes">
              <ellipse cx="53" cy="38" rx="4.2" ry="4.6" fill="#FFFFFF"/>
              <ellipse cx="65.5" cy="38" rx="3.8" ry="4.4" fill="#FFFFFF"/>
              <g data-part="pupils">
                <circle cx="54.3" cy="38.6" r="3" fill="#6A3F24"/><circle cx="66.5" cy="38.6" r="2.8" fill="#6A3F24"/>
                <circle cx="54.6" cy="38.8" r="1.6" fill="#2A1A10"/><circle cx="66.8" cy="38.8" r="1.5" fill="#2A1A10"/>
                <circle cx="55.4" cy="37.4" r=".9" fill="#FFFFFF"/><circle cx="67.5" cy="37.4" r=".8" fill="#FFFFFF"/>
              </g>
              <path d="M56.6 34.4 l2.2 -1.7 M68.8 34.8 l2 -1.4" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
            </g>
            <path d="M48.5 31.2 q4.5 -2.4 9 -0.6 M62.5 30.8 q3.6 -1.4 7.2 0.8" fill="none" stroke="${C.hair}" stroke-width="2" stroke-linecap="round"/>
            <path d="M61 44 q1.6 1.6 0 3" fill="none" stroke="${C.skinShade}" stroke-width="1.6" stroke-linecap="round"/>
            <ellipse cx="48" cy="48" rx="3.6" ry="2.2" fill="#F08F80" opacity=".5"/>
            <ellipse cx="68.5" cy="47.5" rx="2.6" ry="1.8" fill="#F08F80" opacity=".45"/>
            <path data-part="mouth" d="M55 51 q5 3.6 10 -0.5" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
          </g>
          <!-- Side profile (used while walking / running): the face looks straight
               in the travel direction — one eye, nose on the leading edge. -->
          <g data-part="faceSide" opacity="0">
            <path d="M71 34.5 q6 4.5 1.6 9.5 q2 1.6 -1.4 2.6" fill="${C.skin}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
            <path d="M43.5 36 q-5 0.5 -4.6 6 q0.6 5 5 4.6" fill="${C.skin}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
            <path d="M42.6 39 q-1.8 2.4 0 4.6" fill="none" stroke="${C.skinShade}" stroke-width="1.6" stroke-linecap="round"/>
            <g data-part="eyeSide">
              <ellipse cx="62" cy="38" rx="3.4" ry="4.4" fill="#FFFFFF"/>
              <circle cx="63.4" cy="38.6" r="2.6" fill="#6A3F24"/>
              <circle cx="63.8" cy="38.8" r="1.4" fill="#2A1A10"/>
              <circle cx="64.4" cy="37.5" r=".8" fill="#FFFFFF"/>
              <path d="M65 34.4 l2 -1.6" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
            </g>
            <path d="M58.5 31.2 q4.5 -2.2 9 0" fill="none" stroke="${C.hair}" stroke-width="2" stroke-linecap="round"/>
            <ellipse cx="60" cy="47.5" rx="3.4" ry="2.1" fill="#F08F80" opacity=".5"/>
            <path d="M64.5 51 q3 1.6 5 -0.6" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
          </g>
          <g data-part="hairFront">
            <path d="${HAIR_FRONT}" fill="${C.hair}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
            <path d="M40 13 q4 -3 8 -1 M56 11 q4 -1 7 2 M33 23 q1 -4 4 -6 M66 17 q3 1 4 4" fill="none" stroke="${C.hairLight}" stroke-width="1.6" stroke-linecap="round"/>
          </g>
        </g>
        ${armMarkup("F", 56, C.top)}
      </g>
    </g>
  </g>
</svg>`;

/* -------------------------------------------------------------- helpers */

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const TAU = Math.PI * 2;

/** Critically-damped-ish spring (frame-rate independent). */
function spring(state, target, stiffness, damping, dt) {
  const force = (target - state.x) * stiffness - state.v * damping;
  state.v += force * dt;
  state.x += state.v * dt;
  return state.x;
}

/* ---------------------------------------------------------------- rig */

/**
 * Gait tuning (world units / degrees). Exported so the village can use the
 * same walk/run speeds the stride lengths were tuned for.
 */
const LEG = 43;           // hip (y 104) → ankle (y 147): the foot pivots here, so this is the sweep radius
const WALK_SWING = 25;   // degrees
const RUN_SWING = 40;
const rad = (deg) => (deg * Math.PI) / 180;

export const GAIT = Object.freeze({
  walkSpeed: 190,   // units/s
  runSpeed: 360,
  // Zero-slip stride: a planted foot travels from +R to −R under the hip at
  // constant speed (R = L·sin A), two steps per cycle → stride = 4R.
  walkStride: 4 * LEG * Math.sin(rad(WALK_SWING)),
  runStride: 4 * LEG * Math.sin(rad(RUN_SWING)),
  legLength: LEG,
  turnTime: 0.12    // seconds
});

/**
 * @param {{ reducedMotion?: boolean }} options
 * @returns {{ element: SVGSVGElement, update(dt, motion), knock(): Promise<void>, onStep(cb), get state() }}
 *   motion = { velocity (units/s, signed), facing (±1, desired) }
 */
export function createRig({ reducedMotion = false } = {}) {
  const element = svg(RIG_MARKUP);
  const parts = {};
  element.querySelectorAll("[data-part]").forEach((node) => (parts[node.dataset.part] = node));
  const cache = new Map();

  /** Write a transform attribute only when it changed (2-decimal precision). */
  const set = (name, value) => {
    if (cache.get(name) === value) return;
    cache.set(name, value);
    parts[name].setAttribute("transform", value);
  };
  const rot = (name, angle, [cx, cy]) => set(name, `rotate(${angle.toFixed(2)} ${cx} ${cy})`);

  // ---- internal animation state
  let phase = 0;
  let time = 0;
  let facing = 1;          // committed facing
  let turn = null;         // { from, to, t }
  let previousVelocity = 0;
  let lastStepIndex = 0;
  let knockTime = -1;
  let knockResolve = null;
  let stepListener = null;
  let nextBlink = 2 + Math.random() * 2;
  let blinkTime = -1;
  let nextLook = 6 + Math.random() * 4;
  let lookTime = -1;
  let lookDir = 1;
  let state = "idle";
  let lastProfile = -1;
  const lean = { x: 0, v: 0 };
  const hairLag = { x: 0, v: 0 };
  const bagLag = { x: 0, v: 0 };
  const armLag = { x: 0, v: 0 };

  function update(dt, { velocity = 0, facing: wantFacing = facing } = {}) {
    if (dt <= 0) return;
    time += dt;
    const speed = Math.abs(velocity);
    const accel = (velocity - previousVelocity) / dt;
    previousVelocity = velocity;

    // ---- turning (120ms squash-and-flip)
    if (Math.sign(wantFacing) !== facing && !turn) turn = { from: facing, to: Math.sign(wantFacing) || facing, t: 0 };
    let flipX = facing;
    let squashY = 1;
    if (turn) {
      turn.t += dt / GAIT.turnTime;
      const t = clamp(turn.t, 0, 1);
      flipX = turn.from * Math.cos(Math.PI * t) || 0.001;
      squashY = 1 + 0.07 * Math.sin(Math.PI * t);
      if (t >= 1) {
        facing = turn.to;
        flipX = facing;
        turn = null;
      }
    }

    // ---- gait parameters (walk ↔ run blend by speed; amplitude fades near stop)
    const run = smooth(clamp((speed - GAIT.walkSpeed * 1.05) / (GAIT.runSpeed - GAIT.walkSpeed * 1.05), 0, 1));
    const amp = smooth(clamp(speed / (GAIT.walkSpeed * 0.45), 0, 1));
    const stride = lerp(GAIT.walkStride, GAIT.runStride, run);
    phase = (phase + (speed * dt / stride) * TAU) % TAU;
    // ease the cycle back to a neutral stance while stopping
    if (amp < 0.02) phase = lerp(phase, phase < Math.PI ? 0 : Math.PI, clamp(dt * 6, 0, 1));

    const swing = lerp(WALK_SWING, RUN_SWING, run) * amp;
    const kneeMax = lerp(32, 80, run) * amp;
    const armSwing = lerp(20, 36, run) * amp;
    const elbowBase = lerp(12, 88, run) * amp + 6 * (1 - amp);

    // Leg cycle (phase p, 0…2π): STANCE p∈[0,π) — the foot is planted and moves
    // backward under the hip at constant speed (matches the ground exactly);
    // SWING p∈[π,2π) — the foot lifts (knee bends) and eases forward again.
    // f = foot's forward offset from the hip; thigh angle = −asin(f / L).
    // Positive angle = foot behind the hip (drawn facing right).
    const reach = GAIT.legLength * Math.sin(rad(swing));
    const legPose = (p) => {
      const q = ((p % TAU) + TAU) % TAU;
      if (q < Math.PI) {
        const f = reach * (1 - 2 * (q / Math.PI));
        return { thigh: -Math.asin(f / GAIT.legLength) * (180 / Math.PI), knee: 0, planted: true };
      }
      const u = (q - Math.PI) / Math.PI;
      const f = -reach + reach * (1 - Math.cos(Math.PI * u));
      return { thigh: -Math.asin(f / GAIT.legLength) * (180 / Math.PI), knee: Math.sin(Math.PI * u) * kneeMax, planted: false };
    };
    const legF = legPose(phase);
    const legB = legPose(phase + Math.PI);
    const thighF = legF.thigh;
    const thighB = legB.thigh;
    const kneeF = legF.knee;
    const kneeB = legB.knee;

    // ---- body height follows the PLANTED leg: a straight leg at angle θ
    // reaches L·cos θ down, so lower the body by L·(1 − cos θ) (SVG y grows
    // downward) — the planted sole stays exactly on the path line.
    // Running adds a short flight as the legs split between steps.
    const planted = legF.planted ? thighF : thighB;
    const flight = reducedMotion ? 0 : run * 7 * Math.pow(Math.abs(Math.cos(phase)), 4);
    const lift = GAIT.legLength * (1 - Math.cos(rad(planted))) - flight;

    // ---- lean: forward with speed, backward while braking (stop), springy
    const along = accel * facing;
    const leanTarget = lerp(3.5, 9, run) * amp + clamp(along * 0.0035, -7, 3);
    spring(lean, leanTarget, 120, 18, dt);

    // ---- secondary motion: trails BEHIND the movement direction
    const speedRatio = clamp(speed / GAIT.runSpeed, 0, 1);
    spring(hairLag, -speedRatio * 12 - clamp(along * 0.003, -6, 6), 90, 9, dt);
    spring(bagLag, speedRatio * 5 + clamp(along * 0.004, -8, 8), 70, 8, dt);
    spring(armLag, speedRatio * 6, 60, 10, dt);

    // ---- idle life: breathing, blink, look-around
    const idleness = 1 - amp;
    const breathe = reducedMotion ? 1 : 1 + 0.02 * idleness * (0.5 + 0.5 * Math.sin(time * TAU / 3.4));
    nextBlink -= dt;
    if (nextBlink <= 0) {
      blinkTime = 0;
      nextBlink = 3 + Math.random() * 2;
    }
    let eyeScale = 1;
    if (blinkTime >= 0) {
      blinkTime += dt;
      eyeScale = blinkTime < 0.13 ? 1 - Math.sin((blinkTime / 0.13) * Math.PI) * 0.9 : 1;
      if (blinkTime >= 0.13) blinkTime = -1;
    }
    nextLook -= dt * idleness;
    if (nextLook <= 0 && idleness > 0.9) {
      lookTime = 0;
      lookDir = Math.random() > 0.5 ? 1 : -1;
      nextLook = 6 + Math.random() * 5;
    }
    let look = 0;
    if (lookTime >= 0) {
      lookTime += dt;
      look = Math.sin(clamp(lookTime / 1.4, 0, 1) * Math.PI) * lookDir;
      if (lookTime >= 1.4) lookTime = -1;
    }
    const headTilt = reducedMotion ? 0 : idleness * Math.sin(time * TAU / 5.2) * 1.5;

    // ---- knock gesture (enter a door)
    let knockArm = 0;
    let knockForearm = 0;
    if (knockTime >= 0) {
      knockTime += dt;
      const t = knockTime / 0.65;
      const raise = Math.sin(clamp(t, 0, 1) * Math.PI);
      knockArm = -75 * raise;
      knockForearm = (40 + Math.sin(knockTime * TAU * 4.5) * 22) * raise;
      if (t >= 1) {
        knockTime = -1;
        knockResolve?.();
        knockResolve = null;
      }
    }

    // ---- step events (dust when running)
    const stepIndex = Math.floor(phase / Math.PI); // a new foot plants at p = 0 and p = π
    if (stepIndex !== lastStepIndex) {
      lastStepIndex = stepIndex;
      if (amp > 0.6) stepListener?.({ running: run > 0.5, foot: stepIndex % 2 ? "B" : "F" });
    }

    // ---- write transforms
    const P = PIVOTS;
    set("flip", `translate(48 0) scale(${flipX.toFixed(3)} ${squashY.toFixed(3)}) translate(-48 0)`);
    set("lift", `translate(0 ${lift.toFixed(2)})`);
    rot("thighF", thighF, P.hipF);
    rot("thighB", thighB, P.hipB);
    rot("shinF", kneeF, P.kneeF);
    rot("shinB", kneeB, P.kneeB);
    // Planted (straight) leg: sole fully flat on the path; swinging leg: toes relax.
    const sole = (thigh, knee) => -(thigh + knee) * (knee > 2 ? 0.6 : 1);
    rot("shoeF", sole(thighF, kneeF), P.ankleF);
    rot("shoeB", sole(thighB, kneeB), P.ankleB);
    rot("upper", lean.x, P.body);
    set("torso", `translate(48 108) scale(1 ${breathe.toFixed(4)}) translate(-48 -108)`);
    rot("head", -lean.x * 0.85 + headTilt + look * 5, P.neck); // head stays level
    set("pupils", `translate(${(look * 1.6).toFixed(2)} 0)`);
    // Face: friendly 3/4 view when standing, true side profile while moving,
    // so the face always looks straight in the walking direction.
    const profile = turn || amp > 0.3 ? 1 : 0;
    if (profile !== lastProfile) {
      lastProfile = profile;
      parts.face.setAttribute("opacity", String(1 - profile));
      parts.ear34.setAttribute("opacity", String(1 - profile));
      parts.faceSide.setAttribute("opacity", String(profile));
    }
    set("eyeSide", `translate(0 38) scale(1 ${eyeScale.toFixed(3)}) translate(0 -38)`);
    set("eyes", `translate(0 ${P.eyes[1]}) scale(1 ${eyeScale.toFixed(3)}) translate(0 ${-P.eyes[1]})`);
    rot("hairFront", hairLag.x, P.hairFront);
    rot("hairBack", hairLag.x * 0.5, P.hairFront);
    rot("bag", bagLag.x + (reducedMotion ? 0 : Math.sin(phase * 2) * 3 * run), P.bag);
    // Opposite arm & leg: near arm swings opposite to the near leg.
    // Near leg is furthest forward at p = 0 → near arm is furthest back then.
    rot("upperArmF", Math.cos(phase) * armSwing + armLag.x + knockArm, P.shoulderF);
    rot("upperArmB", -Math.cos(phase) * armSwing + armLag.x, P.shoulderB);
    rot("forearmF", -(elbowBase + Math.max(0, -Math.cos(phase)) * 10 * amp) - knockForearm, P.elbowF);
    rot("forearmB", -(elbowBase + Math.max(0, Math.cos(phase)) * 10 * amp), P.elbowB);
    // Shadow (unmirrored): squashes as the body rises
    const air = clamp(-lift / 8, 0, 1);
    set("shadow", `translate(48 157) scale(${(1 - air * 0.3).toFixed(3)} 1) translate(-48 -157)`);
    parts.shadow.setAttribute("opacity", (1 - air * 0.4).toFixed(2));

    // ---- state label (for debugging / the village)
    const braking = along < -300 && speed > 30;
    state = turn ? "turn" : knockTime >= 0 ? "enter" : braking ? "stop" : speed < 8 ? "idle" : run > 0.5 ? "run" : "walk";
  }

  return {
    element,
    update,
    /** Door-knock gesture; resolves when finished. */
    knock() {
      knockTime = 0;
      return new Promise((resolve) => (knockResolve = resolve));
    },
    onStep(callback) {
      stepListener = callback;
    },
    get state() {
      return state;
    },
    get facing() {
      return facing;
    },
    get phase() {
      return phase;
    }
  };
}
