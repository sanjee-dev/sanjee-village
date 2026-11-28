/**
 * Village theme — flat vector storybook art for the 2.5D village.
 * Soft shapes, gentle gradients, NO black outlines, few well-composed
 * elements. Every station is an IT-related building:
 *
 *   start      Welcome cottage + "Hi, I'm …" sign
 *   workshop   Dev Workshop: cabin with a big </> monitor sign + workbench & laptop
 *   shed       Server Shed: blinking server rack in the window, cables, toolbox
 *   office     Office: laptop sign + flag
 *   home       Home cottage (About → developer room)
 *   post       Post office: envelope sign + mailbox (paper plane added by the scene)
 *
 * All art is drawn in WORLD UNITS (the renderer scales layers uniformly).
 */
import { svg } from "../utils/dom.js";

export const PALETTE = Object.freeze({
  skyTop: "#8FD0F5", skyBottom: "#E4F4FF",
  mountainFar: "#9DB4CF", mountainNear: "#7C98B8",
  hill: "#A8CB6B", hillDark: "#93B95A", grass: "#86B04A", grassDark: "#6E9A3C",
  path: "#D9B27C", pathDark: "#C49A62", pathLight: "#E6C597",
  wood: "#8B5A2B", woodLight: "#B98049", woodDark: "#6A4220",
  cream: "#FFF1D6", creamShade: "#F0DDB8",
  coral: "#E2574C", coralLight: "#EE7A68", coralDark: "#C2443B",
  teal: "#3E8E8A", tealLight: "#5BAAA3", tealDark: "#2E6F6B",
  glow: "#FFD36B", glowLight: "#FFE7A6",
  ink: "#2B2B2B", accent: "#6A3DF0",
  slate: "#7C8DA6", slateLight: "#98A8BE", stone: "#B8B2A6",
  leaf: "#7FB24A", leafDark: "#5E8F36", leafLight: "#A5CF6A", trunk: "#8B5A2B"
});
const P = PALETTE;

let uid = 0;
const id = (prefix) => `${prefix}${(uid += 1)}`;
const grad = (gid, top, bottom) => `<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;

function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r1 = (v) => Math.round(v * 10) / 10;
const escapeText = (text) => String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* =============================================================== scenery */

/** Two soft mountain ranges (far + near), rounded peaks, no outlines. */
export function mountainsLayer(width, { seed = 3 } = {}) {
  const rand = random(seed);
  const range = (base, minY, maxY, minW, maxW, fill, shade) => {
    let out = "";
    for (let x = -200; x < width + 200; ) {
      const w = minW + rand() * (maxW - minW);
      const peak = minY + rand() * (maxY - minY);
      const cx = x + w / 2;
      out += `<path d="M${r1(x)} ${base} Q${r1(cx - w * 0.18)} ${r1(peak + 30)} ${r1(cx)} ${r1(peak)} Q${r1(cx + w * 0.18)} ${r1(peak + 30)} ${r1(x + w)} ${base}Z" fill="${fill}"/>`;
      out += `<path d="M${r1(cx)} ${r1(peak)} Q${r1(cx + w * 0.18)} ${r1(peak + 30)} ${r1(x + w)} ${base} L${r1(cx + w * 0.06)} ${base}Z" fill="${shade}" opacity=".35"/>`;
      x += w * (0.5 + rand() * 0.2);
    }
    return out;
  };
  const far = id("mf");
  const near = id("mn");
  return svg(`<svg viewBox="0 0 ${width} 1000" width="${width}" height="1000" preserveAspectRatio="none" aria-hidden="true">
    <defs>${grad(far, "#B4C7DD", P.mountainFar)}${grad(near, "#93ABC8", P.mountainNear)}</defs>
    ${range(800, 340, 470, 600, 900, `url(#${far})`, "#7F97B4")}
    ${range(820, 470, 580, 460, 720, `url(#${near})`, "#5F7C9E")}
  </svg>`);
}

/** One rolling hill band with a few tiny round trees. */
export function hillsLayer(width, { seed = 8 } = {}) {
  const rand = random(seed);
  let d = "M0 760";
  const tops = [];
  for (let x = 0; x < width; ) {
    const span = 500 + rand() * 400;
    const top = 690 - rand() * 60;
    d += ` Q${r1(x + span / 2)} ${r1(top - 40)} ${r1(x + span)} 760`;
    tops.push({ x: x + span / 2, y: top });
    x += span;
  }
  d += ` L${width} 1000 L0 1000Z`;
  const gid = id("hl");
  const trees = tops
    .filter(() => rand() > 0.35)
    .map((t) => {
      const x = t.x + (rand() - 0.5) * 160;
      const y = t.y + 26;
      const s = 18 + rand() * 12;
      return `<rect x="${r1(x - 2.5)}" y="${r1(y - s * 0.4)}" width="5" height="${r1(s * 0.7)}" fill="${P.trunk}"/><circle cx="${r1(x)}" cy="${r1(y - s * 0.6)}" r="${r1(s * 0.55)}" fill="${P.leafDark}"/><circle cx="${r1(x - s * 0.15)}" cy="${r1(y - s * 0.75)}" r="${r1(s * 0.25)}" fill="${P.leafLight}" opacity=".7"/>`;
    })
    .join("");
  return svg(`<svg viewBox="0 0 ${width} 1000" width="${width}" height="1000" preserveAspectRatio="none" aria-hidden="true">
    <defs>${grad(gid, P.hill, P.hillDark)}</defs>
    <path d="${d}" fill="url(#${gid})"/>${trees}
  </svg>`);
}

/** A soft rounded tree (flat vector, gentle highlight). size = height. */
export function roundTree(size = 300, variant = 0) {
  const gid = id("tr");
  const colors = [[P.leafLight, P.leaf], ["#B9D373", "#93B95A"], ["#8CC46A", P.leafDark]][variant % 3];
  return svg(`<svg class="vt-tree" viewBox="0 0 200 300" width="${r1((size * 2) / 3)}" height="${size}" aria-hidden="true">
    <defs>${grad(gid, colors[0], colors[1])}</defs>
    <path d="M92 300 q3 -60 1 -130 h14 q-2 70 1 130z" fill="${P.trunk}"/>
    <path d="M100 205 q-16 -10 -24 -28" stroke="${P.trunk}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <g class="vt-tree__crown"><ellipse cx="100" cy="118" rx="82" ry="98" fill="url(#${gid})"/>
    <ellipse cx="72" cy="80" rx="30" ry="26" fill="#FFFFFF" opacity=".16"/></g>
  </svg>`);
}

/** Warm dirt path + grass band (the walkable strip). */
export function groundLayer(width, { groundY = 830, seed = 4 } = {}) {
  const rand = random(seed);
  const grassId = id("gr");
  const pathId = id("pa");
  const top = groundY - 10;
  const bottom = groundY + 44;
  const specks = Array.from({ length: Math.floor(width / 40) }, () =>
    `<ellipse cx="${r1(rand() * width)}" cy="${r1(top + 8 + rand() * (bottom - top - 14))}" rx="${r1(3 + rand() * 6)}" ry="${r1(1.6 + rand() * 2)}" fill="${rand() > 0.5 ? P.pathDark : P.pathLight}" opacity=".7"/>`
  ).join("");
  return svg(`<svg viewBox="0 0 ${width} 1000" width="${width}" height="1000" aria-hidden="true">
    <defs>${grad(grassId, P.grass, P.grassDark)}${grad(pathId, P.pathLight, P.path)}</defs>
    <rect x="0" y="${groundY - 44}" width="${width}" height="${1044 - groundY}" fill="url(#${grassId})"/>
    <rect x="0" y="${top + 6}" width="${width}" height="${bottom - top}" fill="${P.pathDark}" opacity=".55"/>
    <rect x="0" y="${top}" width="${width}" height="${bottom - top}" fill="url(#${pathId})"/>
    ${specks}
  </svg>`);
}

/** Foreground grass tufts & small flowers (sparse). */
export function foregroundLayer(width, { seed = 12 } = {}) {
  const rand = random(seed);
  let out = "";
  for (let x = 0; x < width; x += 160 + rand() * 220) {
    const blades = 3 + Math.floor(rand() * 3);
    for (let i = 0; i < blades; i += 1) {
      const bx = x + (rand() - 0.5) * 40;
      const h = 50 + rand() * 70;
      const lean = (rand() - 0.5) * 40;
      out += `<path d="M${r1(bx)} 1004 q${r1(lean - 10)} ${r1(-h * 0.6)} ${r1(lean)} ${r1(-h)} q${r1(12 - lean * 0.2)} ${r1(h * 0.5)} ${r1(10 - lean)} ${r1(h)}z" fill="${rand() > 0.5 ? P.grassDark : P.leafDark}"/>`;
    }
    if (rand() > 0.5) {
      const fx = x + 30;
      const fy = 940 - rand() * 30;
      const color = rand() > 0.5 ? "#FFFFFF" : "#FFD36B";
      out += `<g transform="translate(${r1(fx)} ${r1(fy)})"><circle r="6" cx="-6" fill="${color}"/><circle r="6" cx="6" fill="${color}"/><circle r="6" cy="-6" fill="${color}"/><circle r="6" cy="6" fill="${color}"/><circle r="4.5" fill="${color === "#FFFFFF" ? "#FFD36B" : "#F29A3E"}"/></g>`;
    }
  }
  return svg(`<svg viewBox="0 0 ${r1(width)} 1000" width="${r1(width)}" height="1000" aria-hidden="true">${out}</svg>`);
}

/** Wooden rail fence. */
export function fenceArt(width) {
  const posts = [];
  for (let x = 10; x < width - 20; x += 140) posts.push(x);
  return svg(`<svg viewBox="0 0 ${width} 96" width="${width}" height="96" aria-hidden="true">
    <rect y="30" width="${width}" height="14" rx="5" fill="${P.woodLight}"/>
    <rect y="60" width="${width}" height="14" rx="5" fill="${P.woodLight}"/>
    <rect y="30" width="${width}" height="4" rx="2" fill="#FFFFFF" opacity=".2"/>
    ${posts.map((x) => `<rect x="${x}" y="10" width="20" height="86" rx="5" fill="${P.wood}"/><rect x="${x + 4}" y="14" width="4" height="78" rx="2" fill="#FFFFFF" opacity=".15"/>`).join("")}
  </svg>`);
}

/** Wooden arrow signpost with a cream plate. */
export function signpostArt(text) {
  const w = Math.max(150, text.length * 14 + 54);
  return svg(`<svg class="vt-sign" viewBox="0 0 ${w + 20} 190" width="${w + 20}" height="190" aria-hidden="true">
    <rect x="${w / 2 + 2}" y="20" width="16" height="170" rx="4" fill="${P.woodDark}"/>
    <path d="M6 18 h${w - 18} l20 21 l-20 21 h-${w - 18}z" fill="${P.wood}"/>
    <path d="M13 25 h${w - 28} l13 14 l-13 14 h-${w - 28}z" fill="${P.cream}"/>
    <text x="${(w - 8) / 2 + 4}" y="45" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="15" fill="${P.ink}" letter-spacing="1">${escapeText(text)}</text>
  </svg>`);
}

/** Lamp post (the light itself glows via a CSS halo). */
export function lampArt() {
  return svg(`<svg viewBox="0 0 80 300" width="80" height="300" aria-hidden="true">
    <rect x="14" y="276" width="44" height="24" rx="8" fill="${P.stone}"/>
    <rect x="30" y="70" width="12" height="210" rx="4" fill="#4A4F5C"/>
    <rect x="22" y="56" width="28" height="18" rx="4" fill="#3A3F4B"/>
    <rect class="vt-lamp-light" x="24" y="22" width="24" height="36" rx="6" fill="${P.glow}"/>
    <path d="M18 24 h36 l-6 -12 h-24z" fill="#3A3F4B"/>
  </svg>`);
}

/** Park bench. */
export function benchArt() {
  return svg(`<svg viewBox="0 0 170 90" width="170" height="90" aria-hidden="true">
    <rect x="10" y="10" width="150" height="12" rx="5" fill="${P.woodLight}"/>
    <rect x="10" y="28" width="150" height="12" rx="5" fill="${P.woodLight}"/>
    <rect x="4" y="48" width="162" height="12" rx="5" fill="${P.wood}"/>
    <rect x="18" y="40" width="10" height="50" rx="3" fill="#4A4F5C"/><rect x="142" y="40" width="10" height="50" rx="3" fill="#4A4F5C"/>
  </svg>`);
}

/** Flower pot. */
export function potArt(color = "#FFFFFF") {
  return svg(`<svg viewBox="0 0 70 80" width="70" height="80" aria-hidden="true">
    <path d="M14 44 h42 l-6 34 h-30z" fill="${P.coral}"/><rect x="10" y="38" width="50" height="10" rx="4" fill="${P.coralLight}"/>
    <path d="M35 40 q-18 -8 -20 -26 q14 4 20 26z M35 40 q18 -10 18 -28 q-14 6 -18 28z" fill="${P.leafDark}"/>
    <circle cx="24" cy="16" r="6" fill="${color}"/><circle cx="46" cy="12" r="6" fill="${color}"/><circle cx="35" cy="22" r="5" fill="${P.glow}"/>
  </svg>`);
}

/** Paper plane (flies over the post office). */
export function paperPlaneArt() {
  return svg(`<svg viewBox="0 0 60 36" width="60" height="36" aria-hidden="true">
    <path d="M2 18 L58 2 L34 34 L26 22Z" fill="#FFFFFF"/><path d="M26 22 L58 2 L22 28Z" fill="#DCE6F2"/>
  </svg>`);
}

/* ============================================================== stations */

const window_ = (x, y, w, h, { box = false } = {}) => `
  <rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="6" fill="${P.wood}"/>
  <rect class="vt-glow" x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${P.glow}"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h * 0.35}" rx="3" fill="#FFFFFF" opacity=".25"/>
  <path d="M${x + w / 2} ${y} v${h} M${x} ${y + h / 2} h${w}" stroke="${P.wood}" stroke-width="5"/>
  ${box ? `<rect x="${x - 8}" y="${y + h + 6}" width="${w + 16}" height="12" rx="4" fill="${P.woodLight}"/>
    <g fill="${P.leaf}">${[0.2, 0.5, 0.8].map((t) => `<circle cx="${r1(x + w * t)}" cy="${y + h + 4}" r="9"/>`).join("")}</g>
    <g fill="#FFFFFF">${[0.35, 0.65].map((t) => `<circle cx="${r1(x + w * t)}" cy="${y + h}" r="4"/>`).join("")}</g>` : ""}`;

const door = (x, base, w = 78, h = 132, color = P.wood) => `
  <rect x="${x}" y="${base - h}" width="${w}" height="${h}" rx="10" fill="${color}"/>
  <rect x="${x + 6}" y="${base - h + 6}" width="${w - 12}" height="${h - 6}" rx="7" fill="#FFFFFF" opacity=".07"/>
  <rect class="vt-glow" x="${x + 16}" y="${base - h + 16}" width="${w - 32}" height="34" rx="4" fill="${P.glow}"/>
  <circle cx="${x + w - 16}" cy="${base - h / 2 + 8}" r="5" fill="${P.glow}"/>`;

/** Gable roof (flat colour + soft shade on the right half + ridge). */
const gable = (w, top, eave, color, light, dark) => `
  <path d="M0 ${eave} L${w / 2} ${top} L${w} ${eave}Z" fill="${color}"/>
  <path d="M${w / 2} ${top} L${w} ${eave} L${w / 2} ${eave}Z" fill="${dark}" opacity=".35"/>
  <path d="M10 ${eave - 4} L${w / 2} ${top + 8}" stroke="${light}" stroke-width="10" stroke-linecap="round" opacity=".6"/>
  ${[0.35, 0.55, 0.75].map((t) => `<path d="M${r1(w / 2 - (w / 2) * t)} ${r1(top + (eave - top) * t)} H${r1(w / 2 + (w / 2) * t)}" stroke="${dark}" stroke-width="3" opacity=".25"/>`).join("")}`;

const STATION_DEFS = {
  start: { w: 380, h: 400, chimney: [282, 70] },
  workshop: { w: 520, h: 440, chimney: null },
  shed: { w: 420, h: 360, chimney: null },
  office: { w: 420, h: 520, chimney: null },
  home: { w: 430, h: 450, chimney: [304, 66] },
  post: { w: 420, h: 420, chimney: null }
};

export const stationSize = (kind) => ({ width: STATION_DEFS[kind].w, height: STATION_DEFS[kind].h });
export const stationChimney = (kind) => {
  const c = STATION_DEFS[kind].chimney;
  return c ? { x: c[0], y: c[1] } : null;
};

const stationSvg = (kind, body) => {
  const { w, h } = STATION_DEFS[kind];
  return svg(`<svg class="vt-station vt-station--${kind}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" overflow="visible" aria-hidden="true">${body}</svg>`);
};

/** Welcome cottage with a hanging "Hi, I'm …" sign. */
function startStation(label) {
  const w = 380;
  const base = 400;
  const wallG = id("w");
  const signW = Math.max(170, label.length * 11 + 40);
  return stationSvg("start", `
    <defs>${grad(wallG, P.cream, P.creamShade)}</defs>
    <rect x="270" y="78" width="34" height="80" rx="4" fill="${P.stone}"/>
    <rect x="40" y="180" width="300" height="${base - 180}" fill="url(#${wallG})"/>
    ${gable(w, 40, 196, P.coral, P.coralLight, P.coralDark)}
    <circle cx="190" cy="140" r="22" fill="${P.wood}"/><circle class="vt-glow" cx="190" cy="140" r="16" fill="${P.glow}"/>
    ${door(70, base)}
    ${window_(214, 250, 86, 70, { box: true })}
    <rect x="40" y="${base - 16}" width="300" height="16" fill="${P.creamShade}"/>
    <g class="vt-hanging-sign">
      <path d="M${190 - signW / 2 + 20} 196 v20 M${190 + signW / 2 - 20} 196 v20" stroke="${P.woodDark}" stroke-width="3"/>
      <rect x="${190 - signW / 2}" y="214" width="${signW}" height="34" rx="8" fill="${P.wood}"/>
      <text x="190" y="237" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="15" fill="${P.cream}">${escapeText(label)}</text>
    </g>`);
}

/** Dev Workshop: plank cabin, big </> monitor sign, workbench with laptop. */
function workshopStation() {
  const base = 440;
  const plankG = id("pk");
  const planks = Array.from({ length: 11 }, (_, i) => `<rect x="${40 + i * 28}" y="200" width="2" height="${base - 200}" fill="${P.woodDark}" opacity=".25"/>`).join("");
  return stationSvg("workshop", `
    <defs>${grad(plankG, P.woodLight, "#A06D3B")}</defs>
    <rect x="30" y="196" width="320" height="${base - 196}" fill="url(#${plankG})"/>${planks}
    <g transform="translate(-10 0)">${gable(400, 60, 210, P.teal, P.tealLight, P.tealDark)}</g>
    <!-- big monitor sign -->
    <g class="vt-monitor">
      <rect x="110" y="98" width="160" height="104" rx="12" fill="#2B2F3A"/>
      <rect class="vt-screen" x="120" y="108" width="140" height="78" rx="6" fill="#23304A"/>
      <text x="190" y="158" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="34" fill="${P.glow}">&lt;/&gt;</text>
      <rect x="174" y="202" width="32" height="10" fill="#2B2F3A"/>
    </g>
    ${door(60, base, 82, 136)}
    ${window_(178, 262, 140, 96)}
    <g opacity=".85"><rect x="196" y="300" width="20" height="40" rx="2" fill="${P.coral}"/><rect x="220" y="306" width="16" height="34" rx="2" fill="${P.teal}"/><rect x="240" y="296" width="18" height="44" rx="2" fill="${P.accent}"/></g>
    <!-- workbench with laptop & mug -->
    <rect x="370" y="350" width="140" height="14" rx="4" fill="${P.wood}"/>
    <rect x="382" y="364" width="12" height="76" rx="3" fill="${P.woodDark}"/><rect x="486" y="364" width="12" height="76" rx="3" fill="${P.woodDark}"/>
    <rect x="384" y="392" width="112" height="8" rx="3" fill="${P.woodDark}" opacity=".7"/>
    <g class="vt-laptop">
      <path d="M402 300 h70 a4 4 0 0 1 4 4 v46 h-78 v-46 a4 4 0 0 1 4 -4z" fill="#3A3F4B"/>
      <rect class="vt-screen" x="404" y="304" width="66" height="42" rx="2" fill="#2E3B5C"/>
      <path d="M410 314 h30 M410 322 h44 M410 330 h22 M410 338 h36" stroke="${P.glow}" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <path d="M392 350 h90 l6 6 h-102z" fill="#9AA0AE"/>
    </g>
    <rect x="490" y="330" width="16" height="20" rx="3" fill="${P.cream}"/>`);
}

/** Server Shed: slate roof, server rack with blinking LEDs, cables, toolbox. */
function shedStation() {
  const base = 360;
  const wallG = id("sw");
  const leds = [];
  for (let row = 0; row < 4; row += 1) {
    for (let i = 0; i < 4; i += 1) {
      const color = ["#5CE07A", "#5CE07A", "#FFD36B", "#6AC8FF"][(row + i) % 4];
      leds.push(`<circle class="vt-led vt-led--${(row * 4 + i) % 3}" cx="${226 + i * 9}" cy="${206 + row * 22}" r="2.6" fill="${color}"/>`);
    }
  }
  return stationSvg("shed", `
    <defs>${grad(wallG, "#E9EEF2", "#CFD7DE")}</defs>
    <rect x="30" y="150" width="300" height="${base - 150}" fill="url(#${wallG})"/>
    <path d="M14 168 L346 112 L346 136 L14 192Z" fill="${P.slate}"/>
    ${Array.from({ length: 10 }, (_, i) => `<path d="M${30 + i * 32} ${r1(165 - i * 5.4)} v22" stroke="${P.slateLight}" stroke-width="5" opacity=".7"/>`).join("")}
    <!-- cables on the wall -->
    <path d="M40 200 q40 30 10 70 t30 80" fill="none" stroke="#6AC8FF" stroke-width="5" stroke-linecap="round"/>
    <path d="M52 196 q30 40 0 80 t20 70" fill="none" stroke="${P.glow}" stroke-width="5" stroke-linecap="round"/>
    <path d="M300 190 q-20 40 10 70" fill="none" stroke="${P.coral}" stroke-width="5" stroke-linecap="round"/>
    <!-- window with rack -->
    <rect x="194" y="184" width="104" height="112" rx="6" fill="${P.wood}"/>
    <rect x="200" y="190" width="92" height="100" rx="3" fill="#1E2533"/>
    <rect x="214" y="196" width="64" height="90" rx="4" fill="#2C3445"/>
    ${[0, 1, 2, 3].map((row) => `<rect x="218" y="${198 + row * 22}" width="56" height="16" rx="2" fill="#384156"/><rect x="258" y="${203 + row * 22}" width="12" height="4" rx="1" fill="#55607A"/>`).join("")}
    ${leds.join("")}
    ${door(90, base, 76, 128, "#5E7D8C")}
    <!-- toolbox -->
    <g transform="translate(330 316)">
      <rect x="0" y="14" width="70" height="30" rx="5" fill="${P.coral}"/><rect x="0" y="14" width="70" height="8" rx="4" fill="${P.coralLight}"/>
      <path d="M22 14 v-10 h26 v10" fill="none" stroke="#4A4F5C" stroke-width="5"/><rect x="31" y="24" width="8" height="6" rx="1" fill="${P.glow}"/>
    </g>`);
}

/** Office: two storeys, laptop sign, waving flag. */
function officeStation() {
  const base = 520;
  const wallG = id("ow");
  return stationSvg("office", `
    <defs>${grad(wallG, P.cream, P.creamShade)}</defs>
    <rect x="44" y="160" width="332" height="${base - 160}" fill="url(#${wallG})"/>
    ${gable(420, 70, 176, P.coral, P.coralLight, P.coralDark)}
    <!-- flag -->
    <rect x="208" y="0" width="5" height="78" rx="2" fill="#4A4F5C"/>
    <path class="vt-flag" d="M213 4 q26 -8 52 4 q-4 12 0 26 q-26 -12 -52 -4z" fill="${P.accent}"/>
    <rect x="44" y="330" width="332" height="10" fill="${P.woodLight}"/>
    ${window_(84, 206, 70, 80, { box: true })}${window_(176, 206, 70, 80, { box: true })}${window_(268, 206, 70, 80, { box: true })}
    ${window_(84, 380, 70, 78)}${window_(268, 380, 70, 78)}
    <!-- laptop sign -->
    <g transform="translate(166 344)">
      <rect x="0" y="0" width="88" height="30" rx="8" fill="${P.wood}"/>
      <rect x="28" y="7" width="32" height="13" rx="2" fill="${P.cream}"/><rect x="22" y="20" width="44" height="4" rx="2" fill="${P.cream}"/>
    </g>
    ${door(172, base, 76, 140)}
    <rect x="44" y="${base - 14}" width="332" height="14" fill="${P.creamShade}"/>`);
}

/** Home cottage (About). */
function homeStation() {
  const base = 450;
  const wallG = id("hw");
  return stationSvg("home", `
    <defs>${grad(wallG, P.cream, P.creamShade)}</defs>
    <rect x="292" y="74" width="36" height="90" rx="4" fill="${P.stone}"/>
    <rect x="44" y="200" width="342" height="${base - 200}" fill="url(#${wallG})"/>
    ${gable(430, 52, 214, P.teal, P.tealLight, P.tealDark)}
    <path d="M215 132 c-14 -16 -36 -4 -26 14 l26 22 l26 -22 c10 -18 -12 -30 -26 -14z" fill="${P.coral}"/>
    <!-- porch -->
    <path d="M150 284 L215 246 L280 284Z" fill="${P.tealDark}"/>
    ${door(176, base, 78, 150)}
    ${window_(70, 290, 74, 74, { box: true })}${window_(290, 290, 74, 74, { box: true })}
    <rect x="44" y="${base - 16}" width="342" height="16" fill="${P.creamShade}"/>`);
}

/** Post office: envelope emblem, letters in the window, mailbox. */
function postStation() {
  const base = 420;
  const wallG = id("pw");
  return stationSvg("post", `
    <defs>${grad(wallG, P.cream, P.creamShade)}</defs>
    <rect x="40" y="190" width="300" height="${base - 190}" fill="url(#${wallG})"/>
    ${gable(380, 56, 206, P.coral, P.coralLight, P.coralDark)}
    <g transform="translate(156 112)"><rect width="68" height="46" rx="6" fill="#FFFFFF"/><path d="M4 6 l30 20 l30 -20" fill="none" stroke="${P.coral}" stroke-width="5" stroke-linejoin="round"/></g>
    ${door(70, base)}
    <rect x="186" y="252" width="128" height="92" rx="6" fill="${P.wood}"/>
    <rect class="vt-glow" x="192" y="258" width="116" height="80" rx="3" fill="${P.glow}"/>
    ${[0, 1, 2].map((i) => `<g transform="translate(${202 + i * 34} ${300 - (i % 2) * 8})"><rect width="30" height="22" rx="2" fill="#FFFFFF"/><path d="M1 2 l14 10 l14 -10" fill="none" stroke="${P.coral}" stroke-width="2"/></g>`).join("")}
    <rect x="40" y="${base - 16}" width="300" height="16" fill="${P.creamShade}"/>
    <!-- mailbox -->
    <rect x="358" y="330" width="10" height="90" rx="3" fill="${P.wood}"/>
    <path d="M336 336 v-34 a27 22 0 0 1 54 0 v34z" fill="${P.teal}"/>
    <rect x="348" y="306" width="30" height="5" rx="2" fill="${P.tealDark}"/>
    <path d="M388 290 v-20 h12 v9 h-12" fill="${P.coral}"/>`);
}

/** Build a station by kind. `label` is used by the welcome cottage sign. */
export function stationArt(kind, { label = "" } = {}) {
  switch (kind) {
    case "start": return startStation(label);
    case "workshop": return workshopStation();
    case "shed": return shedStation();
    case "office": return officeStation();
    case "home": return homeStation();
    case "post": return postStation();
    default: return homeStation();
  }
}
