/**
 * Painted storybook village — inline SVG (trusted, internal markup).
 *
 * Style: warm, soft, slightly saturated pastels with gentle gradient shading
 * and NO hard black outlines on scenery (edges are darker tones of the same
 * hue). Everything is drawn in WORLD UNITS so the renderer can scale layers
 * uniformly. Seeded randomness keeps scenery varied but identical per visit.
 *
 * Replaceable: any layer can be swapped for a painted PNG via DATA.assets.
 */
import { svg } from "../utils/dom.js";
import { grainPattern } from "./texture.js";

const C = {
  // Colours tuned to the painted reference: saturated sky, blue-grey peaks,
  // olive/meadow greens, warm ochre path, red-orange tiles, cream walls.
  cloud: "#FBEBD2",
  cloudShade: "#EFBF8C",
  mountainFar: "#8EA2BA",
  mountainFarShade: "#7489A3",
  mountainNear: "#6D859F",
  mountainNearShade: "#5A7089",
  haze: "#B9D7EE",
  hill: "#8DB050",
  hillFar: "#A2BD62",
  grass: "#7FA843",
  grassDark: "#4F7F34",
  grassLight: "#A3C462",
  tree: "#78A243",
  treeDark: "#557F33",
  treeLight: "#A2C460",
  olive: "#B3B347",
  oliveDark: "#949638",
  oliveLight: "#D0CB6B",
  pine: "#2F5C47",
  pineDark: "#224537",
  trunk: "#80502A",
  trunkDark: "#5E391C",
  path: "#E2A65B",
  pathDark: "#C88A44",
  pathLight: "#EDBB78",
  roofRed: "#DF5538",
  roofRedLight: "#F37E4F",
  roofRedDark: "#AE3A26",
  roofTeal: "#3F7E95",
  roofTealLight: "#5E9DB3",
  roofTealDark: "#2B5F75",
  wall: "#F7E9CF",
  wallShade: "#E7D1AC",
  wood: "#985A2B",
  woodLight: "#C27E41",
  woodDark: "#6C3E1B",
  stone: "#A6A29A",
  stoneLight: "#C3BFB6",
  stoneDark: "#86827A",
  glow: "#FFC54E",
  glowLight: "#FFE39A",
  white: "#FFFDF6",
  yellow: "#F4C744",
  pink: "#F2A7B5",
  blue: "#7FA9D6",
  orange: "#F3A13D",
  red: "#E0574A",
  ink: "#3B2E25"
};

let uid = 0;
const nextId = (prefix) => `${prefix}-${(uid += 1)}`;

/** Deterministic PRNG (mulberry32). */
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
const range = (rand, min, max) => min + rand() * (max - min);
const r1 = (value) => Math.round(value * 10) / 10;
const pick = (rand, list) => list[Math.floor(rand() * list.length)];

function vGradient(id, top, bottom) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;
}

/* ------------------------------------------------------------------ clouds */

const CLOUD_PUFFS = [
  [[30, 52, 22], [56, 38, 28], [88, 34, 26], [112, 50, 20], [72, 54, 24]],
  [[28, 50, 18], [50, 36, 22], [78, 28, 26], [104, 40, 22], [120, 54, 16], [70, 52, 24]],
  [[34, 50, 20], [62, 36, 24], [92, 44, 22], [112, 54, 16], [64, 54, 20]]
];

/** Fluffy cream cumulus with peachy painted shading (no outline). */
export function cloudArt(variant = 0) {
  const puffs = CLOUD_PUFFS[variant % CLOUD_PUFFS.length];
  const id = nextId("cloud");
  return svg(`
    <svg class="cloud-art" viewBox="0 0 140 76" width="140" height="76" aria-hidden="true">
      <defs>${vGradient(id, C.cloud, C.cloudShade)}</defs>
      <g fill="url(#${id})">
        ${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}
        <rect x="14" y="52" width="114" height="20" rx="10"/>
      </g>
      <g fill="#FFFFFF" opacity=".55">
        ${puffs.slice(0, 3).map(([x, y, r]) => `<circle cx="${x - r * 0.25}" cy="${y - r * 0.35}" r="${r * 0.5}"/>`).join("")}
      </g>
    </svg>`);
}

/** Pixel-style cloud (stepped blocks, cream with peach underside). */
const PIXEL_CLOUDS = [
  ["....XXXX......", "..XXXXXXXX.XX.", ".XXXXXXXXXXXXX", "XXXXXXXXXXXXXX", "SSSSSSSSSSSSSS"],
  [".....XXX....", "...XXXXXXX..", ".XXXXXXXXXXX", "XXXXXXXXXXXX", ".SSSSSSSSSS."],
  ["...XX......", "..XXXXX.XX.", "XXXXXXXXXXX", "SSSSSSSSSSS"]
];
export function pixelCloudArt(variant = 0) {
  const rows = PIXEL_CLOUDS[variant % PIXEL_CLOUDS.length];
  const px = 6;
  const width = rows[0].length * px;
  const height = rows.length * px;
  let rects = "";
  rows.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      if (cell === ".") return;
      const color = cell === "S" ? C.cloudShade : y === 0 || rows[y - 1][x] === "." ? "#FFFDF4" : C.cloud;
      rects += `<rect x="${x * px}" y="${y * px}" width="${px}" height="${px}" fill="${color}"/>`;
    });
  });
  return svg(`<svg class="pixel-cloud" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`);
}

/**
 * Painted meadow for the "illustrated version" call-to-action: rolling grass
 * hill with tufts, small flowers and a couple of pines. 1600×400 viewBox.
 */
export function meadowArt({ seed = 9 } = {}) {
  const rand = random(seed);
  const grassId = nextId("meadow");
  const grainId = nextId("mgrain");
  const tufts = Array.from({ length: 70 }, () => {
    const x = range(rand, 0, 1600);
    const y = range(rand, 150, 390);
    const s = range(rand, 0.7, 1.4);
    return `<path d="M${r1(x - 8 * s)} ${r1(y)} q${r1(3 * s)} ${r1(-14 * s)} ${r1(6 * s)} ${r1(-18 * s)} M${r1(x)} ${r1(y)} q0 ${r1(-16 * s)} 1 ${r1(-22 * s)} M${r1(x + 8 * s)} ${r1(y)} q-2 ${r1(-12 * s)} 4 ${r1(-16 * s)}" stroke="${C.grassDark}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }).join("");
  const flowers = Array.from({ length: 26 }, () => flowerShape(range(rand, 0, 1600), range(rand, 170, 380), range(rand, 3.5, 5.5), pick(rand, [C.white, C.white, C.yellow]))).join("");
  return svg(`
    <svg class="meadow-art" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>${vGradient(grassId, "#9CC15F", C.grassDark)}${grainPattern(grainId, 1.5)}</defs>
      <path d="M0 140 Q300 90 640 120 T1200 110 T1600 130 V400 H0Z" fill="url(#${grassId})"/>
      <path d="M0 140 Q300 90 640 120 T1200 110 T1600 130 V400 H0Z" fill="url(#${grainId})"/>
      ${pineTree(230, 160, 150)}${pineTree(270, 165, 120)}${pineTree(1380, 150, 130)}
      ${tufts}${flowers}
    </svg>`);
}

/* -------------------------------------------------------------- mountains */

/**
 * Soft painted peaks: each peak has a lit left face and a shaded right face,
 * blending into a pale haze at the base. kind "far" | "near" | "both".
 */
export function mountainsArt(width, { kind = "both", seed = 7, height = 1000 } = {}) {
  const rand = random(seed);
  const farId = nextId("mfar");
  const nearId = nextId("mnear");
  const hazeId = nextId("haze");

  const peaks = (base, minY, maxY, minW, maxW, fill, shade) => {
    let out = "";
    let x = -range(rand, 100, 200);
    while (x < width + 200) {
      const w = range(rand, minW, maxW);
      const peakX = x + w / 2;
      const peakY = range(rand, minY, maxY);
      const left = x;
      const right = x + w;
      out += `<path d="M${r1(left)} ${base} L${r1(peakX - 10)} ${r1(peakY + 8)} Q${r1(peakX)} ${r1(peakY - 6)} ${r1(peakX + 10)} ${r1(peakY + 8)} L${r1(right)} ${base}Z" fill="${fill}"/>`;
      out += `<path d="M${r1(peakX + 4)} ${r1(peakY + 4)} L${r1(right)} ${base} L${r1(peakX + w * 0.08)} ${base} Q${r1(peakX + w * 0.04)} ${r1((peakY + base) / 2)} ${r1(peakX + 4)} ${r1(peakY + 4)}Z" fill="${shade}" opacity=".55"/>`;
      x += w * range(rand, 0.45, 0.7);
    }
    return out;
  };

  const grainId = nextId("mgrain");
  const far = kind !== "near" ? peaks(780, 300, 430, 520, 820, `url(#${farId})`, C.mountainFarShade) : "";
  const near = kind !== "far" ? peaks(810, 430, 560, 420, 680, `url(#${nearId})`, C.mountainNearShade) : "";
  // Re-use the lit faces as a grain mask: same paths, grain fill.
  const grainOf = (markup) => markup.replace(/fill="url\(#m(far|near)-\d+\)"/g, `fill="url(#${grainId})"`).replace(/<path d="[^"]*" fill="#[0-9A-Fa-f]{6}" opacity="\.55"\/>/g, "");

  return svg(`
    <svg class="mountains-art mountains-art--${kind}" viewBox="0 0 ${r1(width)} ${height}" width="${r1(width)}" height="${height}" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        ${vGradient(farId, "#9DB4CC", C.mountainFar)}
        ${vGradient(nearId, "#7F9DBB", C.mountainNear)}
        <linearGradient id="${hazeId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.haze}" stop-opacity="0"/><stop offset="1" stop-color="${C.haze}" stop-opacity=".75"/></linearGradient>
        ${grainPattern(grainId, 2.5)}
      </defs>
      ${far}${grainOf(far)}
      <rect x="0" y="560" width="${r1(width)}" height="230" fill="url(#${hazeId})"/>
      ${near}${grainOf(near)}
      <rect x="0" y="790" width="${r1(width)}" height="${height - 790}" fill="${C.mountainNear}"/>
    </svg>`);
}

/* ------------------------------------------------------------------ hills */

function smallRoundTree(x, y, s, color, light) {
  return `<g><rect x="${r1(x - s * 0.09)}" y="${r1(y - s * 0.4)}" width="${r1(s * 0.18)}" height="${r1(s * 0.45)}" fill="${C.trunk}"/>
    <circle cx="${r1(x)}" cy="${r1(y - s * 0.62)}" r="${r1(s * 0.42)}" fill="${color}"/>
    <circle cx="${r1(x - s * 0.12)}" cy="${r1(y - s * 0.76)}" r="${r1(s * 0.18)}" fill="${light}" opacity=".8"/></g>`;
}

function pineTree(x, y, s, color = C.pine, shade = C.pineDark) {
  const w = s * 0.42;
  return `<g><rect x="${r1(x - s * 0.04)}" y="${r1(y - s * 0.15)}" width="${r1(s * 0.08)}" height="${r1(s * 0.16)}" fill="${C.trunkDark}"/>
    <path d="M${r1(x)} ${r1(y - s)} L${r1(x + w)} ${r1(y - s * 0.12)} L${r1(x - w)} ${r1(y - s * 0.12)}Z" fill="${color}"/>
    <path d="M${r1(x)} ${r1(y - s)} L${r1(x + w)} ${r1(y - s * 0.12)} L${r1(x + w * 0.1)} ${r1(y - s * 0.12)}Z" fill="${shade}" opacity=".6"/></g>`;
}

/** Rolling hills with clusters of small round trees and pines. */
export function hillsArt(width, { seed = 21, height = 1000 } = {}) {
  const rand = random(seed);
  const backId = nextId("hillb");
  const frontId = nextId("hillf");
  const row = (baseY, amplitude, spanMin, spanMax) => {
    let d = `M0 ${baseY}`;
    let x = 0;
    const tops = [];
    while (x < width) {
      const span = range(rand, spanMin, spanMax);
      const top = baseY - range(rand, amplitude * 0.5, amplitude);
      d += ` Q${r1(x + span / 2)} ${r1(top - amplitude * 0.4)} ${r1(x + span)} ${baseY}`;
      tops.push({ x: x + span / 2, y: top });
      x += span;
    }
    d += ` L${r1(x)} ${height} L0 ${height}z`;
    return { d, tops };
  };
  const grainId = nextId("hgrain");
  const back = row(700, 80, 420, 680);
  const front = row(780, 60, 320, 560);

  const trees = (tops, yOffset, minS, maxS) =>
    tops
      .flatMap((top) => {
        const count = Math.floor(range(rand, 1, 6));
        return Array.from({ length: count }, () => {
          const tx = top.x + range(rand, -140, 140);
          const ty = top.y + yOffset + range(rand, 0, 30);
          const s = range(rand, minS, maxS);
          return rand() > 0.45 ? pineTree(tx, ty, s * 1.4) : smallRoundTree(tx, ty, s, pick(rand, [C.tree, C.olive, C.treeDark]), C.treeLight);
        });
      })
      .join("");

  return svg(`
    <svg class="hills-art" viewBox="0 0 ${r1(width)} ${height}" width="${r1(width)}" height="${height}" preserveAspectRatio="none" aria-hidden="true">
      <defs>${vGradient(backId, C.hillFar, C.hill)}${vGradient(frontId, C.hill, C.grass)}${grainPattern(grainId, 2)}</defs>
      <path d="${back.d}" fill="url(#${backId})"/>
      <path d="${back.d}" fill="url(#${grainId})"/>
      ${trees(back.tops, 40, 26, 44)}
      <path d="${front.d}" fill="url(#${frontId})"/>
      <path d="${front.d}" fill="url(#${grainId})"/>
      ${trees(front.tops, 46, 34, 56)}
    </svg>`);
}

/* ------------------------------------------------------------------ trees */

/**
 * A painted tree, `size` world units tall, in a 200×300 viewBox (trunk base
 * at the bottom centre). variant: 0 round leafy, 1 olive curly, 2 pine.
 * The crown is wrapped in .tree-crown for optional sway.
 */
export function treeArt({ size = 260, variant = 0, seed = 1 } = {}) {
  const rand = random(seed);
  const kind = variant % 3;
  const gid = nextId("tree");
  let crown;
  let trunk;

  if (kind === 2) {
    trunk = `<rect x="93" y="250" width="14" height="50" fill="${C.trunkDark}"/>`;
    crown = `<defs>${vGradient(gid, "#4F8458", C.pine)}</defs>
      ${[0, 1, 2].map((i) => {
        const top = 20 + i * 70;
        const w = 50 + i * 26;
        return `<path d="M100 ${top} L${100 + w} ${top + 110} L${100 - w} ${top + 110}Z" fill="url(#${gid})"/>
          <path d="M100 ${top} L${100 + w} ${top + 110} L${104} ${top + 110}Z" fill="${C.pineDark}" opacity=".45"/>`;
      }).join("")}`;
  } else if (kind === 1) {
    trunk = `<path d="M94 300 q2 -60 0 -150 h12 q-2 90 0 150z" fill="${C.trunk}"/>
      <g fill="none" stroke="${C.trunkDark}" stroke-width="5" stroke-linecap="round">
        <path d="M100 200 q-30 -10 -30 -40 q0 -20 18 -18 q12 2 8 14"/>
        <path d="M100 160 q32 -8 32 -38 q0 -18 -16 -16 q-10 2 -6 12"/>
        <path d="M100 110 q-20 -8 -18 -30 q2 -14 14 -10"/>
      </g>`;
    crown = `<defs>${vGradient(gid, C.oliveLight, C.olive)}</defs>
      <ellipse cx="100" cy="120" rx="72" ry="104" fill="url(#${gid})"/>
      <ellipse cx="60" cy="190" rx="38" ry="44" fill="${C.olive}"/>
      <ellipse cx="142" cy="180" rx="40" ry="48" fill="${C.oliveDark}" opacity=".9"/>
      <ellipse cx="80" cy="70" rx="26" ry="34" fill="${C.oliveLight}" opacity=".7"/>`;
    // swirl branches drawn over the canopy
    trunk = trunk.replace("<g ", "<g opacity=\".85\" ");
    return svg(`
      <svg class="tree-art tree-art--curly" viewBox="0 0 200 300" width="${r1((size * 200) / 300)}" height="${size}" aria-hidden="true">
        <g class="tree-crown">${crown}</g>${trunk}
      </svg>`);
  } else {
    trunk = `<path d="M92 300 q4 -70 2 -120 h14 q-2 50 2 120z" fill="${C.trunk}"/>
      <path d="M100 210 q-16 -12 -24 -30 M104 226 q16 -10 24 -28" fill="none" stroke="${C.trunk}" stroke-width="7" stroke-linecap="round"/>`;
    const blobs = Array.from({ length: 6 }, (_, index) => {
      const angle = (index / 6) * Math.PI * 2 + rand();
      return { x: 100 + Math.cos(angle) * range(rand, 26, 42), y: 120 + Math.sin(angle) * range(rand, 20, 34), r: range(rand, 42, 56) };
    });
    crown = `<defs>${vGradient(gid, C.treeLight, C.treeDark)}</defs>
      <g fill="url(#${gid})">${blobs.map((b) => `<circle cx="${r1(b.x)}" cy="${r1(b.y)}" r="${r1(b.r)}"/>`).join("")}</g>
      <g fill="${C.treeLight}" opacity=".6">${blobs.slice(0, 3).map((b) => `<circle cx="${r1(b.x - 12)}" cy="${r1(b.y - 16)}" r="${r1(b.r * 0.42)}"/>`).join("")}</g>`;
  }

  return svg(`
    <svg class="tree-art" viewBox="0 0 200 300" width="${r1((size * 200) / 300)}" height="${size}" aria-hidden="true">
      ${trunk}<g class="tree-crown">${crown}</g>
    </svg>`);
}

/** Leafy bush with a few flowers. */
export function bushArt({ width = 120, seed = 3 } = {}) {
  const rand = random(seed);
  const gid = nextId("bush");
  const flowers = Array.from({ length: 3 }, () => {
    const color = pick(rand, [C.white, C.blue, C.yellow]);
    return flowerShape(range(rand, 20, 100), range(rand, 18, 40), 5, color);
  }).join("");
  return svg(`
    <svg class="bush-art" viewBox="0 0 120 64" width="${width}" height="${r1((width * 64) / 120)}" aria-hidden="true">
      <defs>${vGradient(gid, "#5E8F4A", "#3E6B3A")}</defs>
      <path d="M6 64 q-6 -26 18 -30 q6 -28 34 -24 q22 -14 38 8 q26 2 18 46z" fill="url(#${gid})"/>
      <circle cx="${r1(range(rand, 36, 50))}" cy="30" r="10" fill="#7FA865" opacity=".6"/>
      ${flowers}
    </svg>`);
}

function flowerShape(x, y, s, color) {
  return `<g transform="translate(${r1(x)} ${r1(y)})"><g fill="${color}">
    <circle cx="${r1(-s)}" cy="0" r="${r1(s)}"/><circle cx="${r1(s)}" cy="0" r="${r1(s)}"/>
    <circle cx="0" cy="${r1(-s)}" r="${r1(s)}"/><circle cx="0" cy="${r1(s)}" r="${r1(s)}"/></g>
    <circle r="${r1(s * 0.75)}" fill="${color === C.yellow ? C.orange : C.yellow}"/></g>`;
}

/* ----------------------------------------------------------------- ground */

/** Grass band + warm dirt path (the walkable strip) with speckles and tufts. */
export function groundArt(width, { groundY = 830, height = 1000, seed = 42 } = {}) {
  const rand = random(seed);
  const grassId = nextId("grass");
  const pathId = nextId("path");
  const pathTop = groundY - 8;
  const pathBottom = groundY + 46;
  const grainId = nextId("ggrain");

  let top = `M0 ${groundY - 40}`;
  for (let x = 0; x < width; x += 140) top += ` Q${x + 70} ${r1(groundY - 40 - range(rand, 2, 10))} ${x + 140} ${groundY - 40}`;

  let pathEdge = `M0 ${pathTop}`;
  for (let x = 0; x < width; x += 120) pathEdge += ` Q${x + 60} ${r1(pathTop - range(rand, 0, 6))} ${x + 120} ${pathTop}`;
  pathEdge += ` L${width} ${pathBottom}`;
  for (let x = width; x > 0; x -= 140) pathEdge += ` Q${x - 70} ${r1(pathBottom + range(rand, 0, 8))} ${x - 140} ${pathBottom}`;
  pathEdge += "z";

  const speckles = Array.from({ length: Math.floor(width / 18) }, () => {
    const x = range(rand, 0, width);
    const y = range(rand, pathTop + 6, pathBottom - 4);
    return `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(range(rand, 3, 9))}" ry="${r1(range(rand, 1.5, 3.5))}" fill="${rand() > 0.5 ? C.pathDark : C.pathLight}" opacity=".7"/>`;
  }).join("");

  const blades = (yMin, yMax, density, color) =>
    Array.from({ length: Math.floor(width / density) }, () => {
      const x = range(rand, 0, width);
      const y = range(rand, yMin, yMax);
      return `M${r1(x - 6)} ${r1(y)} q2 -12 4 -16 M${r1(x)} ${r1(y)} q0 -14 1 -20 M${r1(x + 6)} ${r1(y)} q-1 -10 3 -14`;
    }).join(" ");

  return svg(`
    <svg class="ground-art" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">
      <defs>${vGradient(grassId, C.grass, C.grassDark)}${vGradient(pathId, C.pathLight, C.path)}${grainPattern(grainId, 2)}</defs>
      <path d="${top} L${width} ${height} L0 ${height}z" fill="url(#${grassId})"/>
      <path d="${top} L${width} ${height} L0 ${height}z" fill="url(#${grainId})"/>
      <path d="${pathEdge}" fill="${C.pathDark}" transform="translate(0 5)" opacity=".6"/>
      <path d="${pathEdge}" fill="url(#${pathId})"/>
      <path d="${pathEdge}" fill="url(#${grainId})"/>
      ${speckles}
      <path d="${blades(groundY - 36, pathTop - 2, 26, C.grassDark)}" fill="none" stroke="${C.grassDark}" stroke-width="3" stroke-linecap="round" opacity=".8"/>
      <path d="${blades(pathBottom + 14, height - 10, 34, C.grassDark)}" fill="none" stroke="${C.grassDark}" stroke-width="3" stroke-linecap="round" opacity=".6"/>
    </svg>`);
}

/**
 * Foreground strip (bottom of the screen, drawn in front of everything):
 * broad leafy tufts, white/yellow flowers and the odd rock.
 */
export function foregroundArt(width, { height = 1000, seed = 77 } = {}) {
  const rand = random(seed);
  let out = "";
  for (let x = 0; x < width; x += range(rand, 90, 180)) {
    const base = height + 4;
    const leaves = Math.floor(range(rand, 3, 7));
    for (let i = 0; i < leaves; i += 1) {
      const lx = x + range(rand, -30, 30);
      const lh = range(rand, 60, 130);
      const lean = range(rand, -30, 30);
      const color = pick(rand, [C.grassDark, "#4E7A2E", C.grass, "#3F6B2A"]);
      out += `<path d="M${r1(lx)} ${base} q${r1(lean - 14)} ${r1(-lh * 0.6)} ${r1(lean)} ${r1(-lh)} q${r1(18 - lean * 0.2)} ${r1(lh * 0.5)} ${r1(10 - lean)} ${r1(lh)}z" fill="${color}"/>`;
    }
    if (rand() > 0.55) out += flowerShape(x + range(rand, -20, 40), height - range(rand, 50, 90), range(rand, 6, 9), pick(rand, [C.white, C.yellow, C.white]));
    if (rand() > 0.88) out += `<ellipse cx="${r1(x + 40)}" cy="${height - 18}" rx="${r1(range(rand, 30, 50))}" ry="26" fill="${C.stone}"/><ellipse cx="${r1(x + 32)}" cy="${height - 30}" rx="16" ry="8" fill="${C.stoneLight}" opacity=".7"/>`;
  }
  const blurId = nextId("fgblur");
  return svg(`
    <svg class="foreground-art" viewBox="0 0 ${r1(width)} ${height}" width="${r1(width)}" height="${height}" aria-hidden="true">
      <defs><filter id="${blurId}" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>
      <g filter="url(#${blurId})">${out}</g>
    </svg>`);
}

/* ------------------------------------------------------------ props: fence */

/** Wooden rail fence `width` units long, 100 units tall. */
export function fenceArt(width) {
  const gid = nextId("fence");
  const posts = [];
  for (let x = 8; x < width - 20; x += 150) posts.push(x);
  posts.push(width - 30);
  return svg(`
    <svg class="fence-art" viewBox="0 0 ${width} 100" width="${width}" height="100" aria-hidden="true">
      <defs>${vGradient(gid, C.woodLight, C.wood)}</defs>
      <rect x="0" y="30" width="${width}" height="16" rx="4" fill="url(#${gid})"/>
      <rect x="0" y="62" width="${width}" height="16" rx="4" fill="url(#${gid})"/>
      <rect x="0" y="30" width="${width}" height="4" rx="2" fill="${C.glowLight}" opacity=".35"/>
      ${posts.map((x) => `<rect x="${x}" y="8" width="22" height="92" rx="4" fill="${C.wood}"/><rect x="${x - 3}" y="4" width="28" height="10" rx="3" fill="${C.woodDark}"/><rect x="${x + 3}" y="16" width="5" height="80" fill="${C.woodLight}" opacity=".5"/>`).join("")}
    </svg>`);
}

/**
 * Wooden arrow signpost with cream plates.
 * boards: [{ text, dir: "left" | "right" }] — fixed interface wording.
 */
export function signpostArt(boards = []) {
  const plates = boards
    .map((board, index) => {
      const y = 14 + index * 52;
      const w = Math.max(150, board.text.length * 14 + 50);
      const left = board.dir === "left";
      const x0 = 100 - w / 2;
      const shape = left
        ? `M${x0 + 18} ${y} h${w - 18} v40 h-${w - 18} l-18 -20z`
        : `M${x0} ${y} h${w - 18} l18 20 l-18 20 h-${w - 18}z`;
      const inner = left
        ? `M${x0 + 22} ${y + 6} h${w - 28} v28 h-${w - 28} l-12 -14z`
        : `M${x0 + 6} ${y + 6} h${w - 28} l12 14 l-12 14 h-${w - 28}z`;
      return `<path d="${shape}" fill="${C.wood}"/><path d="${inner}" fill="${C.wall}"/>
        <text x="${left ? 100 + 6 : 100 - 6}" y="${y + 26}" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="15" fill="${C.ink}" letter-spacing="1">${escapeText(board.text)}</text>`;
    })
    .join("");
  const height = 30 + boards.length * 52 + 110;
  return svg(`
    <svg class="signpost-art" viewBox="-40 0 280 ${height}" width="280" height="${height}" aria-hidden="true">
      <rect x="92" y="4" width="16" height="${height - 4}" rx="3" fill="${C.woodDark}"/>
      <rect x="95" y="8" width="4" height="${height - 12}" fill="${C.woodLight}" opacity=".5"/>
      ${plates}
    </svg>`);
}

/* ------------------------------------------------------------- props: misc */

/** Lamp post with ivy and a lantern. The .lamp-light part glows (CSS). */
export function lampPostArt() {
  return svg(`
    <svg class="lamp-art" viewBox="0 0 120 320" width="120" height="320" aria-hidden="true">
      <ellipse cx="44" cy="300" rx="34" ry="14" fill="${C.stoneDark}"/>
      <rect x="18" y="268" width="52" height="36" rx="8" fill="${C.stone}"/>
      <rect x="24" y="272" width="20" height="8" rx="3" fill="${C.stoneLight}" opacity=".7"/>
      <rect x="36" y="40" width="16" height="232" rx="4" fill="${C.wood}"/>
      <rect x="39" y="44" width="4" height="224" fill="${C.woodLight}" opacity=".5"/>
      <rect x="36" y="44" width="62" height="12" rx="4" fill="${C.woodDark}"/>
      <path d="M44 260 q-16 -30 6 -60 q-16 -30 4 -60 q-14 -28 4 -56" fill="none" stroke="#4E7A2E" stroke-width="4"/>
      ${[[42, 236], [52, 206], [40, 176], [54, 146], [44, 116], [56, 90]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5" transform="rotate(${i % 2 ? 30 : -30} ${x} ${y})" fill="${i % 2 ? C.grass : C.grassDark}"/>`).join("")}
      <path d="M84 56 v12" stroke="${C.ink}" stroke-width="2.4"/>
      <path d="M70 70 h28 l-4 -6 h-20z" fill="#3E3A36"/>
      <rect class="lamp-light" x="72" y="70" width="24" height="34" rx="3" fill="${C.glow}"/>
      <path d="M72 87 h24 M84 70 v34" stroke="#3E3A36" stroke-width="2.4"/>
      <rect x="72" y="70" width="24" height="34" rx="3" fill="none" stroke="#3E3A36" stroke-width="3"/>
      <path d="M68 104 h32 l-4 6 h-24z" fill="#3E3A36"/>
    </svg>`);
}

/** Post box for the CONTACT house. */
export function mailboxArt() {
  return svg(`
    <svg class="mailbox-art" viewBox="0 0 90 180" width="90" height="180" aria-hidden="true">
      <rect x="38" y="70" width="14" height="110" rx="3" fill="${C.wood}"/>
      <path d="M8 74 v-36 a37 30 0 0 1 74 0 v36z" fill="${C.roofTeal}"/>
      <path d="M8 74 v-36 a37 30 0 0 1 20 -26 v62z" fill="${C.roofTealLight}" opacity=".6"/>
      <rect x="26" y="44" width="38" height="6" rx="3" fill="${C.roofTealDark}"/>
      <path d="M74 30 v-24 h14 v12 h-14" fill="${C.red}"/>
    </svg>`);
}

/** Terracotta flower pot. */
export function flowerPotArt({ seed = 5 } = {}) {
  const rand = random(seed);
  const color = pick(rand, [C.pink, C.white, C.yellow, C.red]);
  return svg(`
    <svg class="pot-art" viewBox="0 0 70 80" width="70" height="80" aria-hidden="true">
      <path d="M12 44 h46 l-6 34 h-34z" fill="#C8693E"/>
      <rect x="8" y="38" width="54" height="10" rx="3" fill="#D97B4A"/>
      <path d="M35 40 q-20 -10 -22 -28 q16 4 22 28z M35 40 q20 -12 20 -30 q-16 6 -20 30z" fill="${C.grassDark}"/>
      ${flowerShape(24, 16, 5, color)}${flowerShape(46, 12, 5, color)}${flowerShape(35, 24, 4.5, C.white)}
    </svg>`);
}

/** Birds — small soft dark "v" shapes with flapping wings. */
export function birdArt() {
  return svg(`
    <svg class="bird-art" viewBox="0 0 40 20" width="40" height="20" aria-hidden="true">
      <g fill="none" stroke="#4A3B30" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <path class="bird-wing bird-wing--l" d="M20 12 Q12 2 3 7"/>
        <path class="bird-wing bird-wing--r" d="M20 12 Q28 2 37 7"/>
      </g>
    </svg>`);
}

/** Butterfly with two wing pairs (wings flap via CSS). */
export function butterflyArt(color = C.yellow) {
  return svg(`
    <svg class="butterfly-art" viewBox="0 0 30 24" width="30" height="24" aria-hidden="true">
      <g class="butterfly-wing butterfly-wing--l" fill="${color}"><ellipse cx="9" cy="9" rx="8" ry="7"/><ellipse cx="10" cy="18" rx="5" ry="5" opacity=".85"/></g>
      <g class="butterfly-wing butterfly-wing--r" fill="${color}"><ellipse cx="21" cy="9" rx="8" ry="7"/><ellipse cx="20" cy="18" rx="5" ry="5" opacity=".85"/></g>
      <rect x="14" y="5" width="2" height="16" rx="1" fill="#4A3B30"/>
    </svg>`);
}

/* ------------------------------------------------------------------ houses */

const HOUSE_VARIANTS = {
  /* PROJECTS — workshop with a big shop window */
  workshop: { w: 460, h: 460, roof: "red", emblem: "code", shop: "books", floors: 1, chimney: true },
  /* ABOUT — cozy cottage */
  cottage: { w: 430, h: 460, roof: "teal", emblem: "person", shop: "plant", floors: 1, chimney: true },
  /* EXPERIENCE — two-storey office */
  office: { w: 460, h: 560, roof: "red", emblem: "briefcase", shop: null, floors: 2, chimney: true },
  /* CONTACT — post office */
  post: { w: 420, h: 460, roof: "teal", emblem: "speech", shop: "letters", floors: 1, chimney: false }
};

export const houseSize = (variant) => {
  const spec = HOUSE_VARIANTS[variant] ?? HOUSE_VARIANTS.cottage;
  return { width: spec.w, height: spec.h };
};

/** Chimney top (house-local units) for the separately animated smoke, or null. */
export const houseChimney = (variant) => {
  const spec = HOUSE_VARIANTS[variant] ?? HOUSE_VARIANTS.cottage;
  return spec.chimney ? { x: spec.w - 118, y: 26 } : null;
};

const ROOFS = {
  red: { base: C.roofRed, light: C.roofRedLight, dark: C.roofRedDark },
  teal: { base: C.roofTeal, light: C.roofTealLight, dark: C.roofTealDark }
};

/** Positions of the glowing windows (for CSS flicker / lit-at-dusk). */
function glowWindow(x, y, w, h, { box = false, panes = 4 } = {}) {
  const box_ = box
    ? `<rect x="${x - 8}" y="${y + h}" width="${w + 16}" height="14" rx="3" fill="${C.wood}"/>
       <g>${[0.15, 0.4, 0.65, 0.88].map((t, i) => `<ellipse cx="${r1(x + w * t)}" cy="${y + h - 2}" rx="11" ry="9" fill="${i % 2 ? C.grassDark : "#4E7A2E"}"/>`).join("")}
       ${[0.25, 0.55, 0.8].map((t) => flowerShape(x + w * t, y + h - 6, 4, C.white)).join("")}</g>`
    : "";
  const mullions = panes === 4 ? `<path d="M${x + w / 2} ${y} v${h} M${x} ${y + h / 2} h${w}" stroke="${C.wood}" stroke-width="5"/>` : `<path d="M${x + w / 2} ${y} v${h}" stroke="${C.wood}" stroke-width="5"/>`;
  return `<g class="house-window">
    <rect x="${x - 7}" y="${y - 7}" width="${w + 14}" height="${h + 14}" rx="4" fill="${C.wood}"/>
    <rect class="house-window-light" x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${C.glow}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h * 0.35}" fill="#FFF1C2" opacity=".55"/>
    ${mullions}
    ${box_}
  </g>`;
}

function emblem(kind, cx, cy) {
  switch (kind) {
    case "code":
      return `<g transform="translate(${cx} ${cy})">
        <rect x="-46" y="-30" width="92" height="60" rx="12" fill="${C.orange}"/>
        <rect x="-46" y="-30" width="92" height="20" rx="10" fill="#F7B567" opacity=".6"/>
        <path d="M-16 -12 l-14 12 l14 12 M16 -12 l14 12 l-14 12 M6 -18 l-12 36" fill="none" stroke="${C.white}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    case "person":
      return `<g transform="translate(${cx} ${cy})">
        <circle r="34" fill="${C.roofTealLight}"/>
        <circle cy="-8" r="12" fill="${C.white}"/>
        <path d="M-20 22 q0 -20 20 -20 q20 0 20 20z" fill="${C.white}"/></g>`;
    case "briefcase":
      return `<g transform="translate(${cx} ${cy})">
        <rect x="-36" y="-18" width="72" height="46" rx="8" fill="${C.wood}"/>
        <rect x="-36" y="-18" width="72" height="14" rx="6" fill="${C.woodLight}"/>
        <path d="M-12 -18 v-8 h24 v8" fill="none" stroke="${C.woodDark}" stroke-width="6"/>
        <rect x="-6" y="-6" width="12" height="10" rx="2" fill="${C.yellow}"/></g>`;
    case "speech":
      return `<g transform="translate(${cx} ${cy})">
        <path d="M-40 -8 a24 22 0 1 1 18 20 l-12 10 l2 -14 a24 22 0 0 1 -8 -16z" fill="${C.yellow}"/>
        <path d="M4 0 a24 22 0 1 0 -6 18 l10 10 l0 -14 a24 22 0 0 0 -4 -14z" fill="${C.red}" transform="translate(26 0) scale(-1 1)"/></g>`;
    default:
      return "";
  }
}

function shopWindow(kind, x, y, w, h) {
  const items = {
    books: `${[C.red, C.grassDark, C.yellow, C.blue].map((c, i) => `<rect x="${x + 16 + i * 22}" y="${y + h - 66 + (i % 2) * 6}" width="18" height="${60 - (i % 2) * 6}" rx="3" fill="${c}"/>`).join("")}
      <path d="M${x + w - 50} ${y + h - 30} h30 l-4 24 h-22z" fill="#C8693E"/><path d="M${x + w - 35} ${y + h - 30} q-16 -8 -14 -26 q12 6 14 26z M${x + w - 35} ${y + h - 30} q14 -10 14 -28 q-12 6 -14 28z" fill="${C.grassDark}"/>`,
    plant: `<path d="M${x + 30} ${y + h - 34} h40 l-5 30 h-30z" fill="#C8693E"/>
      <path d="M${x + 50} ${y + h - 34} q-26 -14 -24 -40 q18 8 24 40z M${x + 50} ${y + h - 34} q24 -16 22 -40 q-18 10 -22 40z" fill="${C.grassDark}"/>
      <rect x="${x + w - 64}" y="${y + h - 40}" width="34" height="36" rx="6" fill="${C.white}"/><path d="M${x + w - 30} ${y + h - 30} q12 0 12 10 q0 10 -12 10" fill="none" stroke="${C.white}" stroke-width="5"/>`,
    letters: `${[0, 1, 2].map((i) => `<g transform="translate(${x + 20 + i * 44} ${y + h - 46 - (i % 2) * 8})"><rect width="38" height="26" rx="3" fill="${C.white}"/><path d="M1 2 l18 13 l18 -13" fill="none" stroke="${C.red}" stroke-width="2.6"/></g>`).join("")}`
  };
  return `<g class="house-shop">
    <rect x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" rx="4" fill="${C.wood}"/>
    <rect class="house-window-light" x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${C.glow}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h * 0.3}" fill="#FFF1C2" opacity=".5"/>
    ${items[kind] ?? ""}
    <rect x="${x - 10}" y="${y + h + 4}" width="${w + 20}" height="10" rx="3" fill="${C.woodDark}"/>
  </g>`;
}

/**
 * A painted, timber-framed cottage with a rounded-tile roof (red or teal),
 * cream walls, stone base, glowing windows, wooden door and lantern.
 * `label` is accepted for API compatibility (signs carry the text).
 */
export function houseArt({ variant = "cottage" } = {}) {
  const s = HOUSE_VARIANTS[variant] ?? HOUSE_VARIANTS.cottage;
  const roof = ROOFS[s.roof];
  const { w, h } = s;
  const cx = w / 2;
  const clipId = nextId("roofclip");
  const wallId = nextId("wall");
  const tileId = nextId("tile");
  const grainId = nextId("hgrain");

  const base = h - 34; // top of the stone foundation
  const wallX = 44;
  const wallW = w - 88;
  const eaveY = s.floors === 2 ? 210 : 230;
  const roofTop = 26;
  const roofOuter = `M${cx} ${roofTop} L${w - 4} ${eaveY + 20} L${w - 40} ${eaveY + 34} L${cx} ${roofTop + 66} L40 ${eaveY + 34} L4 ${eaveY + 20}Z`;
  const gable = `M${cx} ${roofTop + 66} L${w - 64} ${eaveY + 30} L64 ${eaveY + 30}Z`;

  // rounded tiles inside the roof band
  let tiles = "";
  for (let row = 0, y = roofTop - 14; y < eaveY + 44; row += 1, y += 28) {
    for (let x = (row % 2) * 18 - 30; x < w + 30; x += 36) {
      tiles += `<path d="M${x} ${y} h34 v14 a17 17 0 0 1 -34 0z" fill="url(#${tileId})"/>`
        + `<path d="M${x + 3} ${y + 22} a14 9 0 0 0 28 0" fill="none" stroke="${roof.dark}" stroke-width="4" opacity=".75"/>`
        + `<path d="M${x + 7} ${y + 6} h14" stroke="${roof.light}" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
    }
  }

  const chimney = s.chimney
    ? `<g><rect x="${w - 140}" y="${roofTop + 22}" width="44" height="80" fill="${C.stone}"/>
        ${[0, 1, 2, 3].map((i) => `<rect x="${w - 140 + (i % 2) * 10}" y="${roofTop + 30 + i * 18}" width="22" height="12" rx="2" fill="${C.stoneLight}" opacity=".7"/>`).join("")}
        <rect x="${w - 146}" y="${roofTop + 14}" width="56" height="14" rx="3" fill="${C.stoneDark}"/>
        </g>`
    : "";

  const doorW = 78;
  const doorH = 138;
  const doorX = s.shop ? wallX + 34 : cx - doorW / 2;
  const doorY = base - doorH;
  const door = `<g class="house-door">
    <rect x="${doorX - 8}" y="${doorY - 8}" width="${doorW + 16}" height="${doorH + 8}" rx="4" fill="${C.woodDark}"/>
    <rect x="${doorX}" y="${doorY}" width="${doorW}" height="${doorH}" rx="3" fill="${C.wood}"/>
    <path d="M${doorX + 26} ${doorY + 60} v${doorH - 66} M${doorX + 52} ${doorY + 60} v${doorH - 66}" stroke="${C.woodDark}" stroke-width="3" opacity=".6"/>
    <rect class="house-window-light" x="${doorX + 18}" y="${doorY + 14}" width="${doorW - 36}" height="36" rx="3" fill="${C.glow}"/>
    <path d="M${doorX + doorW / 2} ${doorY + 14} v36 M${doorX + 18} ${doorY + 32} h${doorW - 36}" stroke="${C.wood}" stroke-width="4"/>
    <circle cx="${doorX + doorW - 14}" cy="${doorY + 84}" r="5" fill="${C.yellow}"/>
  </g>`;
  const lanternX = s.shop ? doorX + doorW + 26 : doorX - 30;
  const lantern = `<g class="house-lantern"><path d="M${lanternX} ${doorY + 10} v10" stroke="#3E3A36" stroke-width="3"/>
    <rect x="${lanternX - 11}" y="${doorY + 20}" width="22" height="30" rx="3" fill="#3E3A36"/>
    <rect class="house-window-light" x="${lanternX - 7}" y="${doorY + 25}" width="14" height="20" rx="2" fill="${C.glow}"/></g>`;

  let windows = "";
  if (s.shop) {
    windows += shopWindow(s.shop, doorX + doorW + 60, base - 140, wallX + wallW - (doorX + doorW + 60) - 26, 104);
  } else {
    windows += glowWindow(wallX + 40, base - 130, 70, 70, { box: true }) + glowWindow(wallX + wallW - 110, base - 130, 70, 70, { box: true });
  }
  if (s.floors === 2) {
    windows += glowWindow(wallX + 40, eaveY + 70, 70, 74, { box: true }) + glowWindow(wallX + wallW - 110, eaveY + 70, 70, 74, { box: true });
  }

  const midBeam = s.floors === 2 ? `<rect x="${wallX}" y="${eaveY + 170}" width="${wallW}" height="14" fill="${C.wood}"/>` : "";
  const porch = s.floors === 2
    ? `<path d="M${cx - 80} ${doorY - 6} L${cx} ${doorY - 64} L${cx + 80} ${doorY - 6}Z" fill="${roof.base}"/><path d="M${cx - 84} ${doorY - 4} L${cx} ${doorY - 66}" stroke="${roof.light}" stroke-width="10" stroke-linecap="round"/><path d="M${cx + 84} ${doorY - 4} L${cx} ${doorY - 66}" stroke="${roof.dark}" stroke-width="10" stroke-linecap="round"/>`
    : "";

  const stones = [];
  for (let x = wallX - 6, i = 0; x < wallX + wallW; x += 46, i += 1) {
    stones.push(`<rect x="${x}" y="${base + 2 + (i % 2) * 2}" width="42" height="${28 - (i % 2) * 2}" rx="5" fill="${i % 3 ? C.stone : C.stoneLight}"/>`);
  }

  return svg(`
    <svg class="house-art house-art--${variant}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
      <defs>
        ${vGradient(wallId, C.wall, C.wallShade)}
        ${vGradient(tileId, roof.light, roof.base)}
        <clipPath id="${clipId}"><path d="${roofOuter}"/></clipPath>
        ${grainPattern(grainId, 1.5)}
      </defs>
      ${chimney}
      <rect x="${wallX}" y="${eaveY}" width="${wallW}" height="${base - eaveY}" fill="url(#${wallId})"/>
      <rect x="${wallX}" y="${eaveY}" width="16" height="${base - eaveY}" fill="${C.wood}"/>
      <rect x="${wallX + wallW - 16}" y="${eaveY}" width="16" height="${base - eaveY}" fill="${C.wood}"/>
      <rect x="${wallX}" y="${eaveY + 26}" width="${wallW}" height="12" fill="${C.wood}"/>
      ${midBeam}
      <rect x="${wallX + 16}" y="${base - 18}" width="${wallW - 32}" height="18" fill="${C.wallShade}"/>
      <rect x="${wallX}" y="${eaveY}" width="${wallW}" height="${base - eaveY}" fill="url(#${grainId})"/>
      <g clip-path="url(#${clipId})"><rect x="0" y="0" width="${w}" height="${eaveY + 60}" fill="${roof.base}"/>${tiles}<rect x="0" y="0" width="${w}" height="${eaveY + 60}" fill="url(#${grainId})"/></g>
      <path d="${gable}" fill="${C.wall}"/>
      <path d="${gable}" fill="url(#${grainId})"/>
      <path d="M64 ${eaveY + 30} L${cx} ${roofTop + 66} L${w - 64} ${eaveY + 30}" fill="none" stroke="${C.wood}" stroke-width="12" stroke-linejoin="round"/>
      <path d="M${cx} ${roofTop + 66} V${eaveY + 30}" stroke="${C.wood}" stroke-width="10" opacity="${s.emblem ? 0 : 1}"/>
      <path d="M8 ${eaveY + 22} L${cx} ${roofTop - 2}" stroke="${roof.light}" stroke-width="14" stroke-linecap="round"/>
      <path d="M${w - 8} ${eaveY + 22} L${cx} ${roofTop - 2}" stroke="${roof.dark}" stroke-width="14" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${roofTop - 4}" r="12" fill="${roof.light}"/>
      ${emblem(s.emblem, cx, (roofTop + 66 + eaveY + 30) / 2 + 14)}
      ${porch}
      ${windows}
      ${door}
      ${lantern}
      ${stones.join("")}
    </svg>`);
}

function escapeText(text) {
  return String(text).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
