/** Small animation math + motion helpers. */

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const lerp = (from, to, t) => from + (to - from) * t;

/** Frame-rate independent exponential smoothing factor. */
export const damp = (smoothing, dt) => 1 - Math.exp(-smoothing * dt);

/** Move `current` toward `target` by at most `maxDelta`. */
export function approach(current, target, maxDelta) {
  if (current < target) return Math.min(current + maxDelta, target);
  if (current > target) return Math.max(current - maxDelta, target);
  return target;
}

export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
export const prefersReducedMotion = () => reducedMotionQuery.matches;
export const onReducedMotionChange = (handler, signal) =>
  reducedMotionQuery.addEventListener("change", () => handler(reducedMotionQuery.matches), signal ? { signal } : undefined);

/** Resolve after `ms` (instantly under reduced motion). */
export function wait(ms) {
  if (prefersReducedMotion() || ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Read a CSS time token (e.g. "--dur-scene") in milliseconds. */
export function cssDuration(tokenName, fallback = 0) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(tokenName).trim();
  if (!raw) return fallback;
  const value = parseFloat(raw);
  if (Number.isNaN(value)) return fallback;
  return raw.endsWith("ms") ? value : value * 1000;
}
