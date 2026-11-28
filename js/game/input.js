/**
 * Input sources for the village → one plain intent object:
 *
 *   intent.direction  -1 … 1        (keys, joystick, screen-side hold; analog)
 *   intent.targetX    number | null (tap-to-walk destination, world units)
 *
 * Sources
 *  - Keyboard: ← → / A D to walk, E / Enter to act.
 *  - Joystick ([data-joystick]): drag the knob left/right (analog speed).
 *  - Screen sides: press and HOLD the left/right half of the world to walk
 *    that way; a quick TAP walks to the tapped spot instead.
 * All listeners are bound to `signal`, so they vanish with the scene.
 */
import { getState } from "../core/state.js";
import { clamp } from "../utils/animation.js";

const LEFT_KEYS = new Set(["ArrowLeft", "a", "A"]);
const RIGHT_KEYS = new Set(["ArrowRight", "d", "D"]);
const ACTION_KEYS = new Set(["e", "E", "Enter"]);
const TAP_MS = 220;
const TAP_SLOP = 14;
const JOYSTICK_RANGE = 34;
const DEADZONE = 0.18;

const isTyping = (target) => target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
const isInteractive = (target) => target instanceof Element && Boolean(target.closest("a, button, input, textarea, select, [role='button'], [data-joystick]"));

export function createInput({ stage, signal, screenToWorldX, onAction, onWalkStart }) {
  const keys = { left: false, right: false };
  const sides = new Map(); // pointerId → { direction, start, x, y, holding }
  let joystickAxis = 0;
  const intent = { direction: 0, targetX: null, run: false };
  let shift = false;
  let lastTap = { time: 0, direction: 0 };

  const recompute = () => {
    let direction = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + joystickAxis;
    for (const press of sides.values()) if (press.holding) direction += press.direction;
    intent.direction = clamp(direction, -1, 1);
    // Run: Shift, joystick pushed to the edge, or double-tap-and-hold a screen side.
    intent.run = shift || Math.abs(joystickAxis) > 0.92 || [...sides.values()].some((press) => press.holding && press.run);
    if (intent.direction !== 0) intent.targetX = null; // manual control cancels tap-to-walk
  };

  const blocked = () => getState().dialogOpen;

  /* ---------- keyboard */
  window.addEventListener("keydown", (event) => {
    if (event.key === "Shift") {
      shift = true;
      recompute();
      return;
    }
    if (blocked() || isTyping(event.target) || event.altKey || event.ctrlKey || event.metaKey) return;
    if (LEFT_KEYS.has(event.key) || RIGHT_KEYS.has(event.key)) {
      event.preventDefault();
      if (LEFT_KEYS.has(event.key)) keys.left = true;
      else keys.right = true;
      recompute();
      if (!event.repeat) onWalkStart?.();
    } else if (ACTION_KEYS.has(event.key)) {
      if (event.key === "Enter" && isInteractive(event.target)) return; // keep links/buttons working
      if (event.repeat) return;
      event.preventDefault();
      onAction?.("keyboard");
    }
  }, { signal });

  window.addEventListener("keyup", (event) => {
    if (event.key === "Shift") {
      shift = false;
      recompute();
      return;
    }
    if (LEFT_KEYS.has(event.key)) keys.left = false;
    else if (RIGHT_KEYS.has(event.key)) keys.right = false;
    else return;
    recompute();
  }, { signal });

  const releaseAll = () => {
    keys.left = keys.right = shift = false;
    sides.clear();
    joystickAxis = 0;
    resetKnob();
    recompute();
  };
  window.addEventListener("blur", releaseAll, { signal });
  document.addEventListener("visibilitychange", releaseAll, { signal });

  /* ---------- joystick */
  const joystick = stage.querySelector("[data-joystick]");
  const knob = joystick?.querySelector("[data-joystick-knob]");
  let joystickPointer = null;
  let joystickCenter = 0;
  function resetKnob() {
    if (knob) knob.style.transform = "translate3d(0,0,0)";
    joystick?.classList.remove("is-active");
  }
  if (joystick) {
    joystick.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      joystickPointer = event.pointerId;
      joystick.setPointerCapture?.(event.pointerId);
      const rect = joystick.getBoundingClientRect();
      joystickCenter = rect.left + rect.width / 2;
      joystick.classList.add("is-active");
      moveKnob(event.clientX);
      onWalkStart?.();
    }, { signal });
    joystick.addEventListener("pointermove", (event) => {
      if (event.pointerId === joystickPointer) moveKnob(event.clientX);
    }, { signal });
    const end = (event) => {
      if (event.pointerId !== joystickPointer) return;
      joystickPointer = null;
      joystickAxis = 0;
      resetKnob();
      recompute();
    };
    joystick.addEventListener("pointerup", end, { signal });
    joystick.addEventListener("pointercancel", end, { signal });
    joystick.addEventListener("lostpointercapture", end, { signal });
  }
  function moveKnob(clientX) {
    const dx = clamp(clientX - joystickCenter, -JOYSTICK_RANGE, JOYSTICK_RANGE);
    knob.style.transform = `translate3d(${dx}px,0,0)`;
    const axis = dx / JOYSTICK_RANGE;
    joystickAxis = Math.abs(axis) < DEADZONE ? 0 : axis;
    recompute();
  }

  /* ---------- screen sides: hold = walk that way, quick tap = walk to spot */
  stage.addEventListener("pointerdown", (event) => {
    if (blocked() || isInteractive(event.target) || event.button > 0) return;
    if (!event.target.closest?.("[data-walkable]")) return;
    const rect = stage.getBoundingClientRect();
    const direction = event.clientX < rect.left + rect.width / 2 ? -1 : 1;
    const now = performance.now();
    const press = {
      direction,
      start: now,
      x: event.clientX,
      y: event.clientY,
      holding: false,
      run: lastTap.direction === direction && now - lastTap.time < 320 // double-tap + hold = run
    };
    press.timer = setTimeout(() => {
      press.holding = true;
      intent.targetX = null;
      recompute();
      onWalkStart?.();
    }, TAP_MS);
    sides.set(event.pointerId, press);
  }, { signal });

  const endPress = (event, cancelled = false) => {
    const press = sides.get(event.pointerId);
    if (!press) return;
    clearTimeout(press.timer);
    sides.delete(event.pointerId);
    const quick = !press.holding && Math.hypot(event.clientX - press.x, event.clientY - press.y) < TAP_SLOP;
    if (!cancelled && quick) {
      lastTap = { time: performance.now(), direction: press.direction };
      intent.targetX = screenToWorldX(event.clientX);
      onWalkStart?.();
    }
    recompute();
  };
  // Listen on window (no pointer capture) so a house still receives its click.
  window.addEventListener("pointerup", (event) => endPress(event), { signal });
  window.addEventListener("pointercancel", (event) => endPress(event, true), { signal });

  signal.addEventListener("abort", () => sides.forEach((press) => clearTimeout(press.timer)), { once: true });

  return {
    intent,
    walkTo(x) {
      intent.targetX = x;
    },
    clearTarget() {
      intent.targetX = null;
    }
  };
}
