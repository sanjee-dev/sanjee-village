/**
 * Rig Lab (Step 1 test bench) — not part of the live site.
 * Drives the character rig with a simple velocity-eased controller so walk,
 * run, idle, turn, stop and the enter/knock gesture can be checked.
 */
import { createRig, GAIT } from "../js/game/rig.js";

const holder = document.getElementById("holder");
let SCALE = 2.5; // px per world unit = holder height / 160 (updated on resize)
const measure = () => (SCALE = holder.clientHeight / 160);
addEventListener("resize", measure);
const ACCEL = { walk: 700, run: 1100 };
const DECEL = 1300;

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rig = createRig({ reducedMotion: reduced });
holder.append(rig.element);
measure();

const ticks = document.getElementById("ticks");
const readout = document.getElementById("readout");
const runBox = document.getElementById("run");
const slowBox = document.getElementById("slow");
const stage = document.getElementById("stage");

const input = { left: false, right: false, shift: false, holds: new Map(), auto: 0 };
let x = 0;
let velocity = 0;
let facing = 1;

/* ---------------------------------------------------------------- input */
const keyDir = { ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
addEventListener("keydown", (event) => {
  if (keyDir[event.key]) { input[keyDir[event.key]] = true; event.preventDefault(); }
  if (event.key === "Shift") input.shift = true;
  if ((event.key === "e" || event.key === "E") && !event.repeat) rig.knock();
});
addEventListener("keyup", (event) => {
  if (keyDir[event.key]) input[keyDir[event.key]] = false;
  if (event.key === "Shift") input.shift = false;
});
addEventListener("blur", () => { input.left = input.right = input.shift = false; input.holds.clear(); });

document.querySelectorAll("[data-hold]").forEach((button) => {
  const dir = Number(button.dataset.hold);
  const start = (event) => { event.preventDefault(); button.setPointerCapture?.(event.pointerId); input.holds.set(event.pointerId, dir); button.classList.add("held"); };
  const end = (event) => { input.holds.delete(event.pointerId); button.classList.remove("held"); };
  button.addEventListener("pointerdown", start);
  button.addEventListener("pointerup", end);
  button.addEventListener("pointercancel", end);
  button.addEventListener("lostpointercapture", end);
});
document.getElementById("knock").addEventListener("click", () => rig.knock());

/* ------------------------------------------------------------ auto test */
const SCRIPT = [
  [1.2, 0, false, "idle"], [2.0, 1, false, "walk right"], [1.6, 1, true, "run right"], [0.9, 0, false, "stop"],
  [1.8, -1, false, "turn + walk left"], [1.6, -1, true, "run left"], [1.0, 0, false, "stop"], [0.4, 1, false, "turn right"],
  [0.6, 0, false, "settle"], [0.8, 0, false, "knock"], [2.5, 0, false, "idle (blink / look)"]
];
let autoStep = -1;
let autoTime = 0;
document.getElementById("auto").addEventListener("click", () => { autoStep = 0; autoTime = 0; });

function autoDirection(dt) {
  if (autoStep < 0) return null;
  autoTime += dt;
  const [duration, dir, run, label] = SCRIPT[autoStep];
  if (label === "knock" && autoTime === dt) rig.knock();
  if (autoTime >= duration) { autoStep += 1; autoTime = 0; if (autoStep >= SCRIPT.length) autoStep = -1; }
  return { dir, run, label };
}

/* ----------------------------------------------------------------- dust */
const puffs = Array.from({ length: 6 }, () => { const d = document.createElement("span"); d.className = "dust"; stage.append(d); return d; });
let puffIndex = 0;
rig.onStep(({ running }) => {
  if (!running || reduced) return;
  const puff = puffs[puffIndex++ % puffs.length];
  puff.style.left = `calc(50% + ${(-facing * 10).toFixed(0)}px)`;
  puff.style.setProperty("--dx", `${-facing * 26}px`);
  puff.classList.remove("go"); void puff.offsetWidth; puff.classList.add("go");
});

/* ----------------------------------------------------------------- loop */
let last = 0;
function frame(now) {
  let dt = last ? Math.min((now - last) / 1000, 1 / 30) : 0;
  last = now;
  if (slowBox.checked) dt *= 0.25;

  const auto = autoDirection(dt);
  let dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  for (const value of input.holds.values()) dir += value;
  dir = Math.sign(dir);
  let running = input.shift || runBox.checked;
  if (auto) { dir = auto.dir; running = auto.run; }

  if (dir) facing = dir;
  const target = dir * (running ? GAIT.runSpeed : GAIT.walkSpeed);
  const rate = dir && Math.sign(target) === Math.sign(velocity || target) ? (running ? ACCEL.run : ACCEL.walk) : DECEL;
  velocity = velocity < target ? Math.min(velocity + rate * dt, target) : Math.max(velocity - rate * dt, target);
  x += velocity * dt;

  rig.update(dt, { velocity, facing });
  ticks.style.backgroundPosition = `${(-x * SCALE).toFixed(1)}px 0`;

  readout.innerHTML =
    `<b>state</b>${rig.state}${auto ? ` · auto: ${auto.label}` : ""}<br>` +
    `<b>velocity</b>${velocity.toFixed(0)} u/s<br>` +
    `<b>facing</b>${rig.facing > 0 ? "right →" : "← left"}<br>` +
    `<b>phase</b>${(rig.phase / (Math.PI * 2) * 100).toFixed(0)}%`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
