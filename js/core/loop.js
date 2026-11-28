/**
 * The one requestAnimationFrame loop in the app.
 *
 *   const remove = loop.add((dt, time) => { ... });   // dt in seconds
 *   remove();
 *
 * The loop only runs while callbacks are registered, stops while the tab is
 * hidden, and clamps dt so a long pause never makes the character "teleport".
 */
const MAX_DT = 1 / 30;
const callbacks = new Set();
let frameId = 0;
let lastTime = 0;

function frame(time) {
  const dt = lastTime ? Math.min((time - lastTime) / 1000, MAX_DT) : 0;
  lastTime = time;
  for (const callback of callbacks) callback(dt, time);
  frameId = callbacks.size && !document.hidden ? requestAnimationFrame(frame) : 0;
}

function ensureRunning() {
  if (!frameId && callbacks.size && !document.hidden) {
    lastTime = 0;
    frameId = requestAnimationFrame(frame);
  }
}

function stop() {
  cancelAnimationFrame(frameId);
  frameId = 0;
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
  else ensureRunning();
});

export const loop = {
  add(callback) {
    callbacks.add(callback);
    ensureRunning();
    return () => {
      callbacks.delete(callback);
      if (!callbacks.size) stop();
    };
  },
  get running() {
    return frameId !== 0;
  },
  get size() {
    return callbacks.size;
  }
};
