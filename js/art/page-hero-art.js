/**
 * Page-hero illustrations (flat cards, ink outlines, hard shadows — the
 * Basic Mode style). Elements with .ph-float bob gently, .ph-plane flies,
 * .ph-spark twinkles. viewBox 0 0 320 240.
 */
import { svg } from "../utils/dom.js";

const INK = "#2B2B2B";
const card = (x, y, w, h, fill = "#FFFFFF", r = 10) =>
  `<rect x="${x + 5}" y="${y + 5}" width="${w}" height="${h}" rx="${r}" fill="${INK}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>`;
const spark = (x, y, s = 1, c = "#FFD93D") =>
  `<path class="ph-spark" style="transform-origin:${x}px ${y}px" d="M${x} ${y - 12 * s} C ${x + 2 * s} ${y - 3 * s}, ${x + 3 * s} ${y - 2 * s}, ${x + 12 * s} ${y} C ${x + 3 * s} ${y + 2 * s}, ${x + 2 * s} ${y + 3 * s}, ${x} ${y + 12 * s} C ${x - 2 * s} ${y + 3 * s}, ${x - 3 * s} ${y + 2 * s}, ${x - 12 * s} ${y} C ${x - 3 * s} ${y - 2 * s}, ${x - 2 * s} ${y - 3 * s}, ${x} ${y - 12 * s}Z" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`;

const ART = {
  work: `
    <g class="ph-float">${card(30, 40, 190, 130)}
      <rect x="30" y="40" width="190" height="24" rx="10" fill="#6A3DF0" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="46" cy="52" r="4" fill="#FF6B5E"/><circle cx="58" cy="52" r="4" fill="#FFD93D"/><circle cx="70" cy="52" r="4" fill="#5BC24B"/>
      <rect x="46" y="80" width="70" height="8" rx="4" fill="#8ED3D6"/><rect x="56" y="96" width="110" height="8" rx="4" fill="#FFD93D"/>
      <rect x="56" y="112" width="80" height="8" rx="4" fill="#F2A7B5"/><rect x="46" y="128" width="96" height="8" rx="4" fill="#8ED3D6"/>
      <rect x="46" y="144" width="54" height="8" rx="4" fill="#C9D3DE"/></g>
    <g class="ph-float ph-float--b">${card(200, 70, 70, 130, "#FFFFFF", 14)}
      <rect x="210" y="86" width="50" height="34" rx="6" fill="#FF7A1A"/><rect x="210" y="128" width="50" height="8" rx="4" fill="#C9D3DE"/>
      <rect x="210" y="142" width="36" height="8" rx="4" fill="#C9D3DE"/><rect x="210" y="160" width="50" height="22" rx="8" fill="#FFD93D" stroke="${INK}" stroke-width="2"/></g>
    <g class="ph-float ph-float--c"><circle cx="262" cy="46" r="26" fill="#FFD93D" stroke="${INK}" stroke-width="2.5"/>
      <path d="M252 40 l-8 6 l8 6 M272 40 l8 6 l-8 6 M265 34 l-6 24" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>
    ${spark(20, 200, 1)}${spark(300, 210, 0.8, "#8ED3D6")}`,

  education: `
    <g class="ph-float">${card(40, 120, 150, 26, "#FF7A1A", 6)}${card(50, 94, 140, 26, "#8ED3D6", 6)}${card(34, 68, 150, 26, "#FFD93D", 6)}
      <path d="M58 81 h80 M66 107 h90 M58 133 h100" stroke="${INK}" stroke-width="2" opacity=".35"/></g>
    <g class="ph-float ph-float--b">
      <path d="M150 52 l70 -30 l70 30 l-70 30z" fill="#2F3E52" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M182 66 v26 q38 22 76 0 v-26" fill="#3F5068" stroke="${INK}" stroke-width="2.5"/>
      <path d="M280 56 v34" stroke="${INK}" stroke-width="2.5"/><circle cx="280" cy="94" r="6" fill="#FFD93D" stroke="${INK}" stroke-width="2"/></g>
    <g class="ph-float ph-float--c">${card(200, 130, 100, 74, "#FFFBF0", 6)}
      <path d="M214 150 h60 M214 162 h46 M214 174 h54" stroke="${INK}" stroke-width="2" opacity=".4"/>
      <circle cx="282" cy="190" r="12" fill="#F2845C" stroke="${INK}" stroke-width="2"/><path d="M276 200 l-4 18 l10 -6 l10 6 l-4 -18" fill="#F2845C" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></g>
    ${spark(22, 40, 1)}${spark(130, 200, 0.7, "#8ED3D6")}`,

  contact: `
    <path class="ph-trail" d="M40 190 q60 -40 110 -10 t110 -110" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="6 7" opacity=".45"/>
    <g class="ph-float">${card(60, 90, 160, 110, "#FFFBF0", 8)}
      <path d="M62 94 l78 60 l78 -60" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="92" y="64" width="96" height="60" rx="4" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
      <path d="M104 80 h64 M104 92 h48 M104 104 h56" stroke="${INK}" stroke-width="2" opacity=".35"/>
      <circle cx="140" cy="150" r="11" fill="#F2845C" stroke="${INK}" stroke-width="2"/></g>
    <g class="ph-plane"><path d="M236 46 l56 -20 l-26 54 l-10 -20z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M256 60 l36 -34" stroke="${INK}" stroke-width="2"/></g>
    <g class="ph-float ph-float--b">${card(228, 120, 72, 40, "#8ED3D6", 14)}<text x="264" y="146" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="14" fill="${INK}">Hi!</text></g>
    <g class="ph-float ph-float--c">${card(22, 30, 60, 34, "#FFD93D", 14)}<circle cx="40" cy="47" r="3" fill="${INK}"/><circle cx="52" cy="47" r="3" fill="${INK}"/><circle cx="64" cy="47" r="3" fill="${INK}"/></g>
    ${spark(300, 210, 0.9)}`,

  experience: `
    <g class="ph-float">${card(46, 92, 140, 100, "#F2845C", 14)}
      <path d="M92 92 v-18 h48 v18" fill="none" stroke="${INK}" stroke-width="5"/><path d="M46 132 h140" stroke="${INK}" stroke-width="2.5"/>
      <rect x="106" y="124" width="20" height="16" rx="3" fill="#FFD93D" stroke="${INK}" stroke-width="2"/></g>
    <g class="ph-float ph-float--b">${card(200, 40, 100, 150, "#FFFFFF", 10)}
      ${[0, 1, 2].map((i) => `<circle cx="220" cy="${72 + i * 42}" r="8" fill="${["#5BC24B", "#FFD93D", "#8ED3D6"][i]}" stroke="${INK}" stroke-width="2"/><rect x="236" y="${66 + i * 42}" width="50" height="7" rx="3" fill="#C9D3DE"/><rect x="236" y="${78 + i * 42}" width="34" height="6" rx="3" fill="#E4E8EE"/>`).join("")}
      <path d="M220 80 v26 M220 122 v26" stroke="${INK}" stroke-width="2" stroke-dasharray="3 4"/></g>
    ${spark(30, 50, 1)}${spark(180, 220, 0.7, "#8ED3D6")}`,

  achievements: `
    <g class="ph-float">
      <path d="M112 50 h96 v40 q0 46 -48 52 q-48 -6 -48 -52z" fill="#FFD93D" stroke="${INK}" stroke-width="2.5"/>
      <path d="M112 62 h-22 q0 34 26 40 M208 62 h22 q0 34 -26 40" fill="none" stroke="${INK}" stroke-width="5"/>
      <rect x="148" y="142" width="24" height="24" fill="#F5B73A" stroke="${INK}" stroke-width="2.5"/>
      ${card(122, 164, 76, 24, "#2F3E52", 6)}
      <text x="160" y="104" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="26" fill="${INK}">1</text></g>
    <g class="ph-float ph-float--b">
      <path d="M232 120 l-14 40 l18 -8 l10 16 l12 -40z M272 120 l14 40 l-18 -8 l-10 16 l-12 -40z" fill="#F2845C" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="252" cy="112" r="24" fill="#D7DDE5" stroke="${INK}" stroke-width="2.5"/><text x="252" y="120" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="20" fill="${INK}">2</text></g>
    <g class="ph-float ph-float--c">
      <path d="M50 130 l-12 36 l16 -7 l9 14 l10 -36z M84 130 l12 36 l-16 -7 l-9 14 l-10 -36z" fill="#8ED3D6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="67" cy="122" r="21" fill="#E4A46A" stroke="${INK}" stroke-width="2.5"/><text x="67" y="129" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="18" fill="${INK}">3</text></g>
    ${spark(160, 28, 1.1)}${spark(40, 60, 0.8, "#8ED3D6")}${spark(296, 60, 0.9, "#F2845C")}`,

  notes: `
    <g class="ph-float">${card(60, 40, 150, 170, "#FFFBF0", 8)}
      ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M80 ${76 + i * 20} h${i % 2 ? 90 : 110}" stroke="${INK}" stroke-width="2" opacity=".3"/>`).join("")}
      ${[0, 1, 2, 3, 4].map((i) => `<circle cx="60" cy="${62 + i * 32}" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>`).join("")}</g>
    <g class="ph-float ph-float--b" transform="rotate(35 250 120)"><rect x="236" y="40" width="24" height="140" rx="4" fill="#FFD93D" stroke="${INK}" stroke-width="2.5"/>
      <path d="M236 180 l12 30 l12 -30z" fill="#F4E3C3" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><rect x="236" y="40" width="24" height="18" fill="#F2A7B5" stroke="${INK}" stroke-width="2.5"/></g>
    ${spark(26, 36, 1)}${spark(296, 212, 0.8, "#8ED3D6")}`
};

export function pageHeroArt(kind) {
  return svg(`<svg class="ph-art ph-art--${kind}" viewBox="0 0 320 240" aria-hidden="true" overflow="visible">${ART[kind] ?? ART.work}</svg>`);
}
