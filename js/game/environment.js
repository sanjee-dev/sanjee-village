/**
 * Village environment: builds the parallax layers and owns the camera
 * transform. Each layer is drawn in world units and moved with ONE transform
 * (translate + uniform scale) — camera movement never causes layout.
 *
 * Layers (back → front, factor):
 *   sky (fixed CSS gradient) · clouds 0.1 (also drift) · mountains 0.2 ·
 *   hills 0.4 · trees + fence 0.7 · path, stations, props 1.0 ·
 *   foreground grass 1.3
 *
 * Small animated details (lamp halos, smoke, paper plane, LEDs) are separate
 * light elements, so the big painted layers are rasterised once.
 */
import { h } from "../utils/dom.js";
import { artOrFallback } from "../utils/assets.js";
import { WORLD } from "../config/world.js";
import { cloudArt, birdArt } from "../art/village-art.js";
import {
  mountainsLayer, hillsLayer, roundTree, groundLayer, foregroundLayer, fenceArt, signpostArt,
  lampArt, benchArt, potArt, paperPlaneArt, stationArt, stationSize, stationChimney
} from "../art/village-theme.js";

const LAYER_MARGIN = 2800;
const layerWidth = (factor) => Math.ceil(WORLD.width * factor + LAYER_MARGIN);

function place(node, { x, y, z }) {
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  if (z !== undefined) node.style.zIndex = String(z);
  return node;
}

function layerArt(src, fallback) {
  return artOrFallback({ src, alt: "", className: "world-layer__image", fallback });
}

/* ---------------------------------------------------------------- layers */

function cloudsLayer(width) {
  const layer = h("div", { class: "world-layer__content world-clouds" });
  const count = Math.ceil(width / 560);
  for (let index = 0; index < count; index += 1) {
    const cloud = h("div", {
      class: "world-cloud",
      style: {
        "--cloud-scale": (0.8 + ((index * 37) % 7) / 10).toFixed(2),
        animationDuration: `${100 + ((index * 23) % 60)}s`,
        animationDelay: `${-((index * 41) % 120)}s`
      }
    }, cloudArt(index));
    layer.append(place(cloud, { x: index * 560 + ((index * 97) % 200), y: 70 + ((index * 53) % 180) }));
  }
  return layer;
}

/** A few rounded trees + a long fence behind the path (factor 0.7). */
function treesLayer(width) {
  const layer = h("div", { class: "world-layer__content" });
  for (let x = 0; x < width; x += 1400) {
    layer.append(place(h("div", { class: "world-fence" }, fenceArt(1380)), { x, y: 716, z: 1 }));
  }
  for (let x = 220, index = 0; x < width; x += 560 + ((index * 131) % 300), index += 1) {
    const size = 240 + ((index * 47) % 90);
    const tree = h("div", { class: ["world-tree", index % 2 === 0 && "sway-tree"], style: { animationDelay: `${-index * 1.1}s` } }, roundTree(size, index));
    layer.append(place(tree, { x, y: 812 - size, z: 2 }));
  }
  return layer;
}

/** Props between stations (x in world units). */
const PROPS = [
  { type: "lamp", x: 930 },
  { type: "pot", x: 1000 },
  { type: "bench", x: 1700 },
  { type: "lamp", x: 2460 },
  { type: "pot", x: 2530 },
  { type: "bench", x: 3220 },
  { type: "lamp", x: 3960 },
  { type: "pot", x: 4030 }
];

function mainLayer(assets, refs, labels) {
  const { groundY } = WORLD;
  const layer = h("div", { class: "world-layer__content world-ground", dataset: { walkable: "" } });
  layer.append(layerArt(assets.village.main, () => groundLayer(WORLD.width, { groundY })));

  for (const [index, item] of PROPS.entries()) {
    if (item.type === "lamp") {
      layer.append(place(h("div", { class: "world-lamp" }, lampArt(), h("span", { class: "world-lamp__halo" })), { x: item.x - 40, y: groundY - 296, z: 3 }));
    } else if (item.type === "bench") {
      layer.append(place(h("div", { class: "world-bench" }, benchArt()), { x: item.x - 85, y: groundY - 86, z: 3 }));
    } else {
      layer.append(place(h("div", { class: "world-pot" }, potArt(index % 2 ? "#FFFFFF" : "#FFD36B")), { x: item.x - 35, y: groundY - 78, z: 5 }));
    }
  }

  for (const obstacle of WORLD.obstacles) {
    layer.append(place(h("div", { class: "world-fence" }, fenceArt(obstacle.to - obstacle.from)), { x: obstacle.from, y: groundY - 90, z: 6 }));
  }

  for (const building of WORLD.buildings) {
    const { width, height } = stationSize(building.kind);
    const house = h(
      "div",
      { class: ["house", `house--${building.id}`], dataset: { building: building.id }, attrs: { "aria-hidden": "true" } },
      artOrFallback({
        src: assets.village.houses?.[building.id],
        alt: "",
        className: "house__image",
        fallback: () => stationArt(building.kind, { label: labels.greeting })
      })
    );
    const chimney = stationChimney(building.kind);
    if (chimney) house.append(h("span", { class: "house__smoke", style: { left: `${chimney.x}px`, top: `${chimney.y}px` } }, h("i"), h("i"), h("i")));
    if (building.kind === "post") house.append(h("span", { class: "paper-plane" }, paperPlaneArt()));
    place(house, { x: building.x - width / 2, y: groundY - height + 4, z: 4 });
    house.style.width = `${width}px`;
    house.style.height = `${height}px`;
    refs.houses.set(building.id, house);
    layer.append(house);

    const sign = h("div", { class: "world-signpost", dataset: { sign: building.id } }, signpostArt(building.label));
    layer.append(place(sign, { x: building.x - width / 2 - 150, y: groundY - 186, z: 6 }));
    refs.signs.set(building.id, sign);
  }
  return layer;
}

function birdsOverlay() {
  return h("div", { class: "village-birds", attrs: { "aria-hidden": "true" } },
    [0, 1, 2].map((index) => h("div", { class: "bird", style: { "--bird-delay": `${-index * 8 - 2}s`, "--bird-top": `${9 + index * 6}%`, "--bird-scale": 1 - index * 0.15 } }, birdArt()))
  );
}

/**
 * @param {object} assets  normalised DATA.assets
 * @param {{ greeting: string }} labels  text for the welcome sign
 */
export function createEnvironment(assets, labels = { greeting: "" }) {
  const refs = { houses: new Map(), signs: new Map() };
  const v = assets.village;
  const P = WORLD.parallax;
  const definitions = [
    { key: "clouds", factor: P.clouds, build: (w) => layerArt(v.clouds, () => cloudsLayer(w)) },
    { key: "mountains", factor: P.mountains, build: (w) => h("div", { class: "world-layer__content" }, layerArt(v.mountains, () => mountainsLayer(w))) },
    { key: "hills", factor: P.hills, build: (w) => h("div", { class: "world-layer__content" }, layerArt(v.hills, () => hillsLayer(w))) },
    { key: "mid", factor: P.mid, build: (w) => h("div", { class: "world-layer__content" }, layerArt(v.trees, () => treesLayer(w))) },
    { key: "ground", factor: P.ground, build: () => mainLayer(assets, refs, labels) },
    { key: "foreground", factor: P.foreground, build: (w) => h("div", { class: "world-layer__content" }, layerArt(v.foreground, () => foregroundLayer(w))) }
  ];

  const layers = definitions.map((definition) => {
    const width = definition.key === "ground" ? WORLD.width : layerWidth(definition.factor);
    const content = definition.build(width);
    const element = h("div", { class: ["world-layer", `world-layer--${definition.key}`], style: { width: `${width}px`, height: `${WORLD.height}px` } }, content);
    return { ...definition, element, content, lastTransform: "" };
  });
  const ground = layers.find((layer) => layer.key === "ground");
  const foreground = layers.find((layer) => layer.key === "foreground");
  const skyImage = v.sky ? artOrFallback({ src: v.sky, alt: "", className: "village-sky__image", fallback: () => h("div") }) : null;

  const element = h(
    "div",
    { class: "village-world", dataset: { walkable: "" } },
    h("div", { class: "village-sky", attrs: { "aria-hidden": "true" } }, skyImage, h("div", { class: "village-sky__sunset" }), h("div", { class: "village-sun" })),
    layers.filter((layer) => layer !== foreground).map((layer) => layer.element),
    birdsOverlay(),
    h("div", { class: "village-tint", attrs: { "aria-hidden": "true" } }),
    foreground.element
  );

  const view = { scale: 1, offsetY: 0, visibleWidth: WORLD.width };

  return {
    element,
    groundContent: ground.content,
    houses: refs.houses,
    signs: refs.signs,
    view,

    layout(stageWidth, stageHeight) {
      const byHeight = stageHeight / WORLD.height;
      const byWidth = stageWidth / WORLD.minVisibleWidth;
      const noGaps = stageWidth / WORLD.width;
      view.scale = Math.max(noGaps, Math.min(byHeight, byWidth));
      view.offsetY = stageHeight - WORLD.height * view.scale;
      view.visibleWidth = stageWidth / view.scale;
      for (const layer of layers) layer.lastTransform = "";
      return view;
    },

    setCamera(cameraX) {
      for (const layer of layers) {
        const x = -cameraX * layer.factor * view.scale;
        const transform = `translate3d(${x.toFixed(1)}px, ${view.offsetY.toFixed(1)}px, 0) scale(${view.scale.toFixed(4)})`;
        if (transform !== layer.lastTransform) {
          layer.element.style.transform = transform;
          layer.lastTransform = transform;
        }
      }
    }
  };
}
