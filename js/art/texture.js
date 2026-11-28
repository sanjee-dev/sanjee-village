/**
 * Painterly grain texture for the SVG illustrations.
 *
 * A small speckle tile is generated once on a canvas (light + dark flecks
 * with transparency) and embedded as an SVG <pattern>. Because the big
 * layers are static, the grain is rasterised once with them — it costs
 * nothing per frame.
 */
let tileUrl = "";

function grainTile() {
  if (tileUrl) return tileUrl;
  const size = 96;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  let seed = 1337;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // 1) soft mottled blotches (brush texture), drawn wrapped so the tile repeats seamlessly
  ctx.filter = "blur(2.5px)";
  for (let i = 0; i < 46; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 3 + rand() * 9;
    const light = rand() > 0.5;
    ctx.fillStyle = light ? `rgba(255,250,235,${0.05 + rand() * 0.05})` : `rgba(70,45,25,${0.04 + rand() * 0.04})`;
    for (const [dx, dy] of [[0, 0], [size, 0], [-size, 0], [0, size], [0, -size]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.filter = "none";

  // 2) a few faint flecks
  for (let i = 0; i < 110; i += 1) {
    const light = rand() > 0.5;
    ctx.fillStyle = light ? `rgba(255,250,235,${0.06 + rand() * 0.06})` : `rgba(60,40,25,${0.05 + rand() * 0.05})`;
    ctx.fillRect(Math.floor(rand() * size), Math.floor(rand() * size), 1, 1);
  }
  tileUrl = canvas.toDataURL("image/png");
  return tileUrl;
}

/** <pattern> definition for the grain (put inside <defs>). */
export function grainPattern(id, scale = 2) {
  const url = grainTile();
  if (!url) return "";
  const size = 96 * scale;
  return `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><image href="${url}" width="${size}" height="${size}" preserveAspectRatio="none"/></pattern>`;
}

/** A rect that overlays the grain over the area (clipped to `clipPath` if given). */
export function grainOverlay(id, { x = 0, y = 0, width, height, clipPath = "", opacity = 1 }) {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="url(#${id})" opacity="${opacity}"${clipPath ? ` clip-path="url(#${clipPath})"` : ""} pointer-events="none"/>`;
}
