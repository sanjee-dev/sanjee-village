/**
 * Cozy developer room — one inline SVG scene (viewBox 1600×1000, 16:10).
 * Object positions match js/config/room-layout.js hotspot rectangles.
 *
 * Replaceable: set DATA.assets.room.background to a painted 16:10 image and
 * adjust the hotspot percentages in room-layout.js if objects move.
 */
import { svg } from "../utils/dom.js";
import { grainPattern } from "./texture.js";

const INK = "#5B4535"; /* soft brown line work, as in the painted reference */ /* warm brown ink — softer, painted look */
const BOOK_COLORS = ["#D1493B", "#8DB255", "#7F9BB5", "#E07A3F", "#F6D365", "#6E8560", "#8EC9F0", "#F2A7B5", "#C98A4E", "#FFF4DC"];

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

function bookshelf() {
  const rand = random(11);
  const x0 = 48;
  const shelves = [330, 480, 630, 790];
  let books = "";
  shelves.forEach((shelfY, shelfIndex) => {
    let x = x0 + 26;
    const end = x0 + 272 - 26;
    while (x < end - 16) {
      const w = 16 + Math.floor(rand() * 14);
      const hgt = 86 + Math.floor(rand() * 40) - (shelfIndex === 0 ? 0 : 0);
      if (x + w > end) break;
      const color = BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)];
      const lean = rand() > 0.86 && x + w + 30 < end;
      if (lean) {
        books += `<g transform="rotate(-14 ${x} ${shelfY})"><rect x="${x}" y="${shelfY - hgt}" width="${w}" height="${hgt}" rx="2" fill="${color}" stroke="${INK}" stroke-width="1.7"/></g>`;
        x += w + 16;
      } else {
        books += `<rect x="${x}" y="${shelfY - hgt}" width="${w}" height="${hgt}" rx="2" fill="${color}" stroke="${INK}" stroke-width="1.7"/>
          <rect x="${x + 3}" y="${shelfY - hgt + 14}" width="${w - 6}" height="6" fill="${INK}" opacity=".25"/>
          <rect x="${x + 3}" y="${shelfY - 26}" width="${w - 6}" height="4" fill="#FFF4DC" opacity=".6"/>`;
        x += w + 2;
      }
      if (rand() > 0.9) x += 18;
    }
  });
  const shelfBoards = shelves.map((y) => `<rect x="${x0 + 12}" y="${y}" width="248" height="14" fill="#C98A4E" stroke="${INK}" stroke-width="1.9"/>`).join("");
  return `<g class="room-bookshelf">
    <rect x="${x0}" y="180" width="272" height="640" rx="6" fill="#A8683A" stroke="${INK}" stroke-width="2.4"/>
    <rect x="${x0 + 14}" y="196" width="244" height="604" fill="#7A4A26" stroke="${INK}" stroke-width="1.7"/>
    ${books}
    ${shelfBoards}
    <rect x="${x0 - 8}" y="170" width="288" height="18" rx="4" fill="#C98A4E" stroke="${INK}" stroke-width="2.2"/>
    <g transform="translate(${x0 + 190} 108)">
      <path d="M6 62 h44 l-6 30 h-32z" fill="#D1493B" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <g class="room-plant" fill="#5E8B3E" stroke="${INK}" stroke-width="1.7">
        <path d="M28 62 q-30 -10 -30 -40 q24 6 30 40z"/>
        <path d="M28 62 q30 -14 28 -44 q-24 10 -28 44z"/>
        <path d="M28 62 q-4 -40 6 -60 q12 26 -6 60z" fill="#8DB255"/>
      </g>
    </g>
    <g transform="translate(${x0 + 40} 120)">
      <circle cx="30" cy="30" r="28" fill="#8EC9F0" stroke="${INK}" stroke-width="1.9"/>
      <path d="M12 18 q12 6 10 18 q12 2 14 12 M38 8 q-4 10 6 14 q10 0 12 10" fill="none" stroke="#6E8560" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M30 58 v8 M16 68 h28" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    </g>
  </g>`;
}

function trailMap() {
  const trees = [[404, 190], [424, 300], [470, 168], [560, 300], [578, 176], [540, 214], [400, 252]]
    .map(([x, y], i) => `<g><path d="M${x} ${y + 12} v8" stroke="#8A5530" stroke-width="1.4"/><circle cx="${x}" cy="${y + 4}" r="${7 + (i % 3) * 2}" fill="${i % 2 ? "#7E8F3A" : "#5E8B3E"}" stroke="${INK}" stroke-width="1.4"/></g>`)
    .join("");
  const pin = (x, y) => `<g><path d="M${x} ${y} l-7 -13 a8 8 0 1 1 14 0z" fill="#D1493B" stroke="${INK}" stroke-width="1.4"/><circle cx="${x}" cy="${y - 17}" r="2.6" fill="#FFF4DC"/></g>`;
  return `<g class="room-map">
    <rect x="368" y="130" width="240" height="230" rx="6" fill="#9A6A3A" stroke="${INK}" stroke-width="1.7"/>
    <rect x="380" y="142" width="216" height="206" rx="2" fill="#EADFC0"/>
    <path d="M380 260 q40 -30 90 -10 q50 20 126 -6 v104 h-216z" fill="#CFD9A8" opacity=".9"/>
    <path d="M520 142 q-10 40 18 70 q30 30 20 70 q-6 40 20 66 h18 v-206z" fill="#9CCBE6" opacity=".9"/>
    <path d="M520 142 q-10 40 18 70 q30 30 20 70 q-6 40 20 66" fill="none" stroke="#7FAFCF" stroke-width="1.4"/>
    ${trees}
    <path d="M396 330 q30 -40 70 -20 q40 22 30 -40 q-8 -44 46 -50 q40 -6 36 -40" fill="none" stroke="#C0504A" stroke-width="1.9" stroke-dasharray="7 6" stroke-linecap="round"/>
    ${pin(398, 330)}${pin(496, 270)}${pin(540, 220)}${pin(580, 182)}
    <path d="M396 156 l8 0 M400 152 l0 8" stroke="${INK}" stroke-width="1.4"/>
  </g>`;
}

function corkboard() {
  return `<g class="room-corkboard">
    <rect x="656" y="90" width="272" height="220" rx="6" fill="#A8683A" stroke="${INK}" stroke-width="2.4"/>
    <rect x="670" y="104" width="244" height="192" fill="#D4A56A" stroke="${INK}" stroke-width="1.4"/>
    <g fill="#B88A50" opacity=".6">${Array.from({ length: 24 }, (_, i) => `<circle cx="${684 + ((i * 53) % 220)}" cy="${116 + ((i * 37) % 170)}" r="2.2"/>`).join("")}</g>
    <g transform="rotate(-4 720 150)">
      <rect x="684" y="114" width="74" height="70" fill="#F6D365" stroke="${INK}" stroke-width="1.6"/>
      <path d="M694 136 h50 M694 150 h40 M694 164 h46" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
    </g>
    <g transform="rotate(3 820 160)">
      <rect x="772" y="118" width="110" height="88" fill="#FFFDF6" stroke="${INK}" stroke-width="1.6"/>
      <rect x="782" y="128" width="90" height="14" fill="none" stroke="#7F9BB5" stroke-width="1.4"/>
      <rect x="782" y="148" width="40" height="46" fill="none" stroke="#7F9BB5" stroke-width="1.4"/>
      <path d="M830 152 h42 M830 164 h36 M830 176 h42 M830 188 h24" stroke="#7F9BB5" stroke-width="1.4"/>
    </g>
    <g transform="rotate(5 720 245)">
      <rect x="688" y="208" width="70" height="66" fill="#F2A7B5" stroke="${INK}" stroke-width="1.6"/>
      <path d="M698 230 l10 10 l20 -22" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <g transform="rotate(-3 830 250)">
      <rect x="790" y="218" width="64" height="62" fill="#8EC9F0" stroke="${INK}" stroke-width="1.6"/>
      <path d="M800 238 h40 M800 252 h30" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
    </g>
    <g transform="rotate(4 885 250)"><rect x="864" y="222" width="40" height="52" fill="#B9D184" stroke="${INK}" stroke-width="1.6"/></g>
    <g fill="#D1493B" stroke="${INK}" stroke-width="1.6">
      <circle cx="721" cy="116" r="5"/><circle cx="826" cy="120" r="5"/><circle cx="722" cy="210" r="5"/><circle cx="822" cy="220" r="5"/><circle cx="884" cy="224" r="4"/>
    </g>
    <path d="M721 116 L826 120 L822 220" fill="none" stroke="#D1493B" stroke-width="1.6" opacity=".7"/>
  </g>`;
}

function windowView() {
  const leaf = (x, y, r, c) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="5.5" transform="rotate(${r} ${x} ${y})" fill="${c}" stroke="${INK}" stroke-width="1"/>`;
  const leaves = [
    [1030, 196, -30], [1052, 210, 20], [1070, 190, -10], [1092, 214, 30], [1110, 198, -40], [1134, 222, 15], [1150, 204, -25],
    [1172, 226, 35], [1196, 212, -15], [1214, 236, 25], [1236, 220, -35], [1060, 236, 40], [1120, 244, -20], [1180, 256, 30],
    [1230, 262, -10], [1018, 230, 10], [1096, 262, 25], [1206, 196, -45]
  ].map(([x, y, r], i) => leaf(x, y, r, ["#5E8B3E", "#7E8F3A", "#8DB255"][i % 3])).join("");
  return `<g class="room-window">
    <defs>
      <linearGradient id="room-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7DBDE8"/><stop offset="1" stop-color="#D3EAF7"/></linearGradient>
      <linearGradient id="room-blind" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3E6C8"/><stop offset="1" stop-color="#E4D2AA"/></linearGradient>
      <clipPath id="room-window-clip"><rect x="1004" y="102" width="248" height="276"/></clipPath>
    </defs>
    <rect x="992" y="90" width="272" height="300" rx="4" fill="#C98A4E" stroke="${INK}" stroke-width="1.7"/>
    <g clip-path="url(#room-window-clip)">
      <rect x="1004" y="102" width="248" height="276" fill="url(#room-sky)"/>
      <path d="M1004 330 q70 -40 150 -18 q60 14 98 -6 v80 h-248z" fill="#B9D184"/>
      <g class="room-window-tree">
        <path d="M996 204 q60 10 110 0 q60 -10 150 24 M1060 205 q20 20 40 30 M1150 212 q10 30 40 44" fill="none" stroke="#8A5530" stroke-width="3.6" stroke-linecap="round"/>
        ${leaves}
        <g class="room-window-bird" transform="translate(1146 196)">
          <ellipse cx="0" cy="0" rx="11" ry="8" fill="#B0825A"/>
          <circle cx="9" cy="-6" r="6" fill="#B0825A"/>
          <path d="M14 -6 l6 1 l-6 2z" fill="#E0A040"/>
          <circle cx="10" cy="-7" r="1.2" fill="${INK}"/>
          <ellipse cx="-2" cy="2" rx="6" ry="4" fill="#EAD3B4"/>
        </g>
      </g>
    </g>
    <path d="M1128 102 v276 M1004 240 h248" stroke="#C98A4E" stroke-width="6.5"/>
    <rect x="1000" y="98" width="256" height="78" fill="url(#room-blind)" stroke="${INK}" stroke-width="1.6"/>
    <path d="M1000 120 h256 M1000 142 h256 M1000 164 h256" stroke="#D6C29A" stroke-width="1.4"/>
    <rect x="996" y="174" width="264" height="9" rx="4" fill="#9A6A3A" stroke="${INK}" stroke-width="1.6"/>
    <path d="M1236 183 v34" stroke="${INK}" stroke-width="1.4"/><circle cx="1236" cy="220" r="4" fill="#9A6A3A" stroke="${INK}" stroke-width="1.4"/>
    <rect x="984" y="84" width="288" height="16" rx="4" fill="#E9DCC0" stroke="${INK}" stroke-width="1.4"/>
    <rect x="972" y="388" width="312" height="18" rx="4" fill="#C98A4E" stroke="${INK}" stroke-width="1.6"/>
    <g transform="translate(1196 342)">
      <path d="M4 26 h40 l-5 22 h-30z" fill="#D8774A" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="16" cy="18" r="11" fill="#5E8B3E" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="31" cy="14" r="13" fill="#8DB255" stroke="${INK}" stroke-width="1.6"/>
    </g>
  </g>`;
}

/** Wall shelf whose books carry the configured social links (labels from DATA). */
function socialShelf(labels) {
  const colors = ["#3E4A5C", "#C0504A", "#4E7CA8", "#C9963E", "#6E8560"];
  const names = labels.length ? labels : ["", "", ""];
  const books = names.map((name, i) => {
    const x = 1330 + i * 34;
    const h = 120 + ((i * 17) % 26);
    return `<g><rect x="${x}" y="${330 - h}" width="30" height="${h}" rx="3" fill="${colors[i % colors.length]}" stroke="${INK}" stroke-width="1.6"/>
      <rect x="${x + 4}" y="${330 - h + 10}" width="22" height="4" fill="#FFF4DC" opacity=".6"/>
      ${name ? `<text transform="translate(${x + 20} ${330 - 14}) rotate(-90)" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="14" fill="#FFF4DC">${escapeText(name)}</text>` : ""}</g>`;
  }).join("");
  const endX = 1330 + names.length * 34 + 16;
  return `<g class="room-social-shelf">
    ${books}
    <g transform="translate(${endX} 268)">
      <path d="M4 34 h36 l-5 28 h-26z" fill="#D8774A" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <g class="room-plant" fill="#5E8B3E" stroke="${INK}" stroke-width="1.4">
        <path d="M22 34 q-26 -6 -26 -32 q20 6 26 32z"/><path d="M22 34 q26 -10 24 -36 q-20 8 -24 36z" fill="#8DB255"/>
        <path d="M14 36 q-10 20 -24 30 M30 36 q8 24 22 34" fill="none" stroke="#5E8B3E" stroke-width="2.2"/>
      </g>
    </g>
    <rect x="1310" y="330" width="${Math.max(220, endX - 1290 + 60)}" height="12" rx="3" fill="#C98A4E" stroke="${INK}" stroke-width="1.4"/>
    <path d="M1330 342 l10 18 M${endX + 20} 342 l-10 18" stroke="#A8683A" stroke-width="3.6" stroke-linecap="round"/>
  </g>`;
}

function escapeText(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

/** Low side cabinet with a tray of letters (testimonials). */
function letterCabinet() {
  const envelope = (x, y, r, tint) => `<g transform="rotate(${r} ${x + 22} ${y + 14})"><rect x="${x}" y="${y}" width="44" height="30" rx="3" fill="${tint}" stroke="${INK}" stroke-width="1.2"/><path d="M${x + 1} ${y + 2} l21 15 l21 -15" fill="none" stroke="#C0504A" stroke-width="1.6"/><circle cx="${x + 22}" cy="${y + 17}" r="3.5" fill="#C0504A"/></g>`;
  return `<g class="room-letters">
    <rect x="334" y="648" width="156" height="272" rx="4" fill="#C98A4E" stroke="${INK}" stroke-width="2"/>
    <rect x="326" y="636" width="172" height="16" rx="4" fill="#C08A4F" stroke="${INK}" stroke-width="2"/>
    <rect x="348" y="668" width="128" height="70" rx="3" fill="#A46E3D" stroke="${INK}" stroke-width="1.6"/>
    <rect x="398" y="698" width="28" height="8" rx="4" fill="#7A4E2D"/>
    <rect x="348" y="756" width="128" height="150" rx="3" fill="#A46E3D" stroke="${INK}" stroke-width="1.6"/>
    ${envelope(352, 596, -8, "#FFF8EE")}${envelope(380, 590, 4, "#FBE3E0")}${envelope(410, 594, -3, "#FFF8EE")}${envelope(436, 598, 9, "#FBE3E0")}
    <path d="M346 612 h132 l-6 26 h-120z" fill="#8FB8E0" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M352 618 h120" stroke="#B9D4EE" stroke-width="3"/>
  </g>`;
}

function desk() {
  const codeLines = (x, y, rows, colors) =>
    Array.from({ length: rows }, (_, i) => `<rect x="${x + (i % 3) * 10}" y="${y + i * 13}" width="${46 + ((i * 29) % 70)}" height="6" rx="3" fill="${colors[i % colors.length]}"/>`).join("");
  return `<g class="room-desk">
    <ellipse class="room-glow" cx="770" cy="520" rx="260" ry="120" fill="#CFEFFF" opacity=".55"/>
    <!-- left monitor -->
    <rect x="560" y="410" width="200" height="132" rx="8" fill="${INK}" stroke="${INK}" stroke-width="2.2"/>
    <rect class="room-screen" x="570" y="420" width="180" height="112" rx="3" fill="#24313F"/>
    ${codeLines(582, 432, 7, ["#F6D365", "#8DB255", "#8EC9F0", "#F2A7B5"])}
    <path d="M652 542 h16 v60 h-16z" fill="#4A4A4A" stroke="${INK}" stroke-width="1.7"/>
    <ellipse cx="660" cy="612" rx="44" ry="9" fill="#4A4A4A" stroke="${INK}" stroke-width="1.7"/>
    <!-- right monitor -->
    <rect x="776" y="398" width="214" height="142" rx="8" fill="${INK}" stroke="${INK}" stroke-width="2.2"/>
    <rect class="room-screen" x="786" y="408" width="194" height="122" rx="3" fill="#E3F1FB"/>
    <rect x="796" y="418" width="174" height="16" rx="3" fill="#7F9BB5"/>
    <rect x="796" y="442" width="70" height="78" rx="3" fill="#FFF4DC" stroke="#7F9BB5" stroke-width="1.4"/>
    <rect x="874" y="442" width="96" height="34" rx="3" fill="#B9D184"/>
    <rect x="874" y="484" width="96" height="36" rx="3" fill="#F2A7B5"/>
    <path d="M875 540 h16 v62 h-16z" fill="#4A4A4A" stroke="${INK}" stroke-width="1.7"/>
    <ellipse cx="883" cy="612" rx="46" ry="9" fill="#4A4A4A" stroke="${INK}" stroke-width="1.7"/>
    <!-- desk -->
    <rect x="500" y="628" width="720" height="30" rx="6" fill="#C98A4E" stroke="${INK}" stroke-width="2.4"/>
    <rect x="512" y="658" width="696" height="30" fill="#A8683A" stroke="${INK}" stroke-width="2.2"/>
    <rect x="526" y="688" width="28" height="236" fill="#A8683A" stroke="${INK}" stroke-width="2.2"/>
    <rect x="1052" y="688" width="150" height="236" fill="#A8683A" stroke="${INK}" stroke-width="2.2"/>
    <path d="M1052 768 h150 M1052 848 h150" stroke="${INK}" stroke-width="2.2"/>
    <rect x="1112" y="720" width="30" height="8" rx="4" fill="#F6D365" stroke="${INK}" stroke-width="1.4"/>
    <rect x="1112" y="800" width="30" height="8" rx="4" fill="#F6D365" stroke="${INK}" stroke-width="1.4"/>
    <rect x="1112" y="880" width="30" height="8" rx="4" fill="#F6D365" stroke="${INK}" stroke-width="1.4"/>
    <!-- laptop -->
    <g class="room-laptop">
      <path d="M706 516 h150 a6 6 0 0 1 6 6 v92 h-162 v-92 a6 6 0 0 1 6 -6z" fill="#4A4A4A" stroke="${INK}" stroke-width="2.2"/>
      <rect class="room-laptop__screen" x="710" y="524" width="142" height="84" rx="3" fill="#CFEFFF"/>
      <path d="M722 540 h60 M722 554 h90 M722 568 h50 M722 582 h76" stroke="#7F9BB5" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M684 614 h194 l12 16 h-218z" fill="#7A7A7A" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    </g>
    <!-- rubber duck -->
    <g class="room-duck" transform="translate(588 588)">
      <ellipse cx="20" cy="30" rx="24" ry="13" fill="#F6D365" stroke="${INK}" stroke-width="1.7"/>
      <circle cx="12" cy="12" r="12" fill="#F6D365" stroke="${INK}" stroke-width="1.7"/>
      <path d="M-2 12 q-8 2 -10 6 q8 4 12 0z" fill="#E07A3F" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="9" cy="9" r="2.4" fill="${INK}"/>
      <path d="M22 28 q8 -6 16 0" fill="none" stroke="${INK}" stroke-width="1.4"/>
    </g>
    <!-- notebook + typewriter -->
    <rect x="896" y="616" width="56" height="14" rx="2" fill="#6E8560" stroke="${INK}" stroke-width="1.7" transform="rotate(-4 924 623)"/>
    <g class="room-typewriter">
      <rect x="966" y="506" width="70" height="60" fill="#FFFDF6" stroke="${INK}" stroke-width="1.7"/>
      <path d="M976 520 h48 M976 532 h40 M976 544 h46" stroke="${INK}" stroke-width="1.4" opacity=".6"/>
      <path d="M936 600 q0 -40 24 -44 h82 q24 4 24 44 v24 a6 6 0 0 1 -6 6 h-118 a6 6 0 0 1 -6 -6z" fill="#7F9BB5" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="950" y="554" width="102" height="12" rx="6" fill="#4A4A4A" stroke="${INK}" stroke-width="1.7"/>
      <g fill="#FFF4DC" stroke="${INK}" stroke-width="1.6">
        ${[0, 1, 2].map((row) => Array.from({ length: 6 - row }, (_, i) => `<circle cx="${962 + row * 8 + i * 15}" cy="${584 + row * 13}" r="5"/>`).join("")).join("")}
      </g>
    </g>
    <!-- coffee mug -->
    <g class="room-mug" transform="translate(1110 578)">
      <g class="room-steam" fill="none" stroke="#FFFDF6" stroke-width="2.9" stroke-linecap="round" opacity=".9">
        <path d="M14 0 q-8 -12 0 -24"/><path d="M28 -2 q-8 -12 0 -24"/>
      </g>
      <path d="M0 6 h42 v36 a8 8 0 0 1 -8 8 h-26 a8 8 0 0 1 -8 -8z" fill="#D1493B" stroke="${INK}" stroke-width="1.9"/>
      <path d="M42 14 q16 0 16 12 q0 12 -16 12" fill="none" stroke="${INK}" stroke-width="2.9"/>
      <path d="M10 20 h18" stroke="#FFF4DC" stroke-width="2.2" stroke-linecap="round"/>
    </g>
  </g>`;
}

function chair() {
  return `<g class="room-chair">
    <path d="M846 668 h132 a18 18 0 0 1 18 18 v96 h-168 v-96 a18 18 0 0 1 18 -18z" fill="#6E8560" stroke="${INK}" stroke-width="2.3"/>
    <path d="M852 690 h120" stroke="#8EA27F" stroke-width="5.8" stroke-linecap="round"/>
    <rect x="814" y="780" width="196" height="34" rx="14" fill="#6E8560" stroke="${INK}" stroke-width="2.3"/>
    <rect x="902" y="814" width="20" height="56" fill="#4A4A4A" stroke="${INK}" stroke-width="1.9"/>
    <path d="M912 870 l-74 30 M912 870 l74 30 M912 870 v34" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <g fill="${INK}"><circle cx="838" cy="906" r="9"/><circle cx="986" cy="906" r="9"/><circle cx="912" cy="910" r="9"/></g>
  </g>`;
}

function phoneCorner() {
  return `<g class="room-phone">
    <rect x="1350" y="690" width="160" height="18" rx="4" fill="#C98A4E" stroke="${INK}" stroke-width="2.2"/>
    <rect x="1366" y="708" width="16" height="200" fill="#A8683A" stroke="${INK}" stroke-width="1.9"/>
    <rect x="1478" y="708" width="16" height="200" fill="#A8683A" stroke="${INK}" stroke-width="1.9"/>
    <path d="M1376 690 l10 -50 h88 l10 50z" fill="#D1493B" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="1430" cy="668" r="18" fill="#FFF4DC" stroke="${INK}" stroke-width="1.7"/>
    <g fill="${INK}">${Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return `<circle cx="${(1430 + Math.cos(a) * 11).toFixed(1)}" cy="${(668 + Math.sin(a) * 11).toFixed(1)}" r="2.2"/>`;
    }).join("")}</g>
    <path d="M1380 632 q0 -22 24 -22 h52 q24 0 24 22 v6 h-22 v-8 h-56 v8 h-22z" fill="#D1493B" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M1480 640 q30 20 0 60 q-20 30 0 60" fill="none" stroke="${INK}" stroke-width="1.7"/>
  </g>`;
}

function bigPlant() {
  return `<g class="room-big-plant">
    <g class="room-plant">
      <g fill="#5E8B3E" stroke="${INK}" stroke-width="1.9">
        <path d="M1290 830 q-80 -40 -90 -150 q70 30 90 150z"/>
        <path d="M1290 830 q80 -50 80 -170 q-70 40 -80 170z"/>
        <path d="M1290 830 q-40 -100 -10 -200 q50 90 10 200z" fill="#8DB255"/>
        <path d="M1290 830 q-60 -20 -110 -60 q60 -10 110 60z" fill="#7E8F3A"/>
      </g>
    </g>
    <path d="M1244 826 h92 l-12 90 h-68z" fill="#E07A3F" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <rect x="1236" y="816" width="108" height="20" rx="4" fill="#D1493B" stroke="${INK}" stroke-width="2.2"/>
  </g>`;
}

function stringLights() {
  const bulbs = Array.from({ length: 12 }, (_, i) => {
    const t = i / 11;
    const x = 640 + t * 660;
    const y = 52 + Math.sin(t * Math.PI) * 26;
    const color = ["#F6D365", "#F2A7B5", "#8EC9F0", "#B9D184"][i % 4];
    return `<g class="room-bulb" style="animation-delay:${(i % 4) * -0.6}s"><path d="M${x.toFixed(1)} ${y.toFixed(1)} v8" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${x.toFixed(1)}" cy="${(y + 16).toFixed(1)}" rx="6" ry="9" fill="${color}" stroke="${INK}" stroke-width="1.4"/></g>`;
  }).join("");
  return `<g class="room-lights"><path d="M630 48 Q970 108 1310 48" fill="none" stroke="${INK}" stroke-width="1.7"/>${bulbs}</g>`;
}

/** @param {{ socialLabels?: string[] }} options book labels for the wall shelf */
export function roomArt({ socialLabels = [] } = {}) {
  return svg(`
  <svg class="room-art" viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs>
      <pattern id="room-wallpaper" width="48" height="48" patternUnits="userSpaceOnUse">
        <rect width="48" height="48" fill="#EADFCF"/>
        <circle cx="12" cy="10" r="1.2" fill="#DED1BE"/>
        <circle cx="34" cy="30" r="1.4" fill="#E2D6C4"/>
      </pattern>
    </defs>
    <rect width="1600" height="720" fill="url(#room-wallpaper)"/>
    <rect y="700" width="1600" height="300" fill="#D39A5C"/>
    <g stroke="${INK}" stroke-width="1.4" opacity=".45">
      <path d="M0 790 H1600 M0 870 H1600 M0 950 H1600"/>
      <path d="M180 720 v70 M620 720 v70 M1100 720 v70 M1500 720 v70 M60 790 v80 M420 790 v80 M900 790 v80 M1340 790 v80 M260 870 v80 M760 870 v80 M1200 870 v80"/>
    </g>
    <rect y="694" width="1600" height="26" fill="#A8683A" stroke="${INK}" stroke-width="2.2"/>
    <ellipse cx="900" cy="930" rx="430" ry="56" fill="#D97A5B" stroke="${INK}" stroke-width="2.2"/>
    <ellipse cx="900" cy="930" rx="360" ry="40" fill="none" stroke="#FFF4DC" stroke-width="4.3" stroke-dasharray="18 12"/>
    <g class="room-sunbeams" fill="#FFF3D0">
      <path d="M1004 380 L1252 380 L980 1000 L560 1000Z" opacity=".16"/>
      <path d="M1060 380 L1190 380 L900 1000 L700 1000Z" opacity=".12"/>
    </g>
    ${stringLights()}
    ${bookshelf()}
    ${trailMap()}
    ${corkboard()}
    ${windowView()}
    ${letterCabinet()}
    ${desk()}
    ${chair()}
    ${bigPlant()}
    ${phoneCorner()}
    ${socialShelf(socialLabels)}
    <defs>
      <radialGradient id="room-light" cx="0.7" cy="0.25" r="0.75">
        <stop offset="0" stop-color="#FFF3D0" stop-opacity=".45"/>
        <stop offset=".55" stop-color="#FFF3D0" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="room-vignette" cx="0.5" cy="0.5" r="0.75">
        <stop offset=".6" stop-color="#3D2A1A" stop-opacity="0"/>
        <stop offset="1" stop-color="#3D2A1A" stop-opacity=".28"/>
      </radialGradient>
    </defs>
    <defs>${grainPattern("room-grain", 1.6)}</defs>
    <rect width="1600" height="1000" fill="url(#room-grain)" opacity=".35" pointer-events="none"/>
    <rect class="room-lighting" width="1600" height="1000" fill="url(#room-light)" pointer-events="none"/>
    <rect class="room-lighting" width="1600" height="1000" fill="url(#room-vignette)" pointer-events="none"/>
  </svg>`);
}

/** Simplified Sri Lanka outline (200×300) for the Journey popup. */
export function sriLankaMapArt() {
  return svg(`
  <svg class="sri-lanka-art" viewBox="0 0 200 300" aria-hidden="true">
    <rect width="200" height="300" rx="12" fill="#DDEEF7"/>
    <g stroke="#7F9BB5" stroke-width="1" opacity=".5">${Array.from({ length: 6 }, (_, i) => `<path d="M0 ${40 + i * 45} q50 -8 100 0 t100 0" fill="none"/>`).join("")}</g>
    <path d="M62 22 C74 12 92 10 104 18 C116 30 122 48 126 62 C140 92 162 128 170 164 C180 204 172 240 148 266 C130 284 102 290 82 280 C58 266 44 238 40 206 C34 168 38 130 50 98 C58 74 70 54 64 40 C60 32 56 28 62 22 Z"
      fill="#B9D184" stroke="#3B2E25" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M96 150 q10 -16 24 -8 q12 10 4 26 q-12 12 -24 2 q-8 -8 -4 -20z" fill="#8DB255" stroke="#3B2E25" stroke-width="1.6" opacity=".8"/>
  </svg>`);
}
