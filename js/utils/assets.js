/**
 * Asset loading with graceful fallbacks. If a configured image path exists
 * and loads, it is used; otherwise the provided fallback (usually inline SVG
 * artwork or a styled placeholder) is shown. No broken-image icons, ever.
 */
import { h } from "./dom.js";
import { isNonEmptyString } from "./helpers.js";
import { isSafeUrl } from "./validation.js";

const loadCache = new Map();

/** Resolves true if the image at `src` loads, false otherwise (cached). */
export function imageExists(src) {
  if (!isNonEmptyString(src) || !isSafeUrl(src)) return Promise.resolve(false);
  if (!loadCache.has(src)) {
    loadCache.set(
      src,
      new Promise((resolve) => {
        const probe = new Image();
        probe.onload = () => resolve(true);
        probe.onerror = () => resolve(false);
        probe.src = src;
      })
    );
  }
  return loadCache.get(src);
}

/**
 * Render an <img> that swaps itself for `fallback()` if it fails to load.
 * @param {object} options { src, alt, className, lazy=true, fallback: () => Node }
 */
export function imageWithFallback({ src, alt = "", className = "", lazy = true, fallback, width, height }) {
  if (!isNonEmptyString(src) || !isSafeUrl(src)) return fallback ? fallback() : null;
  const image = h("img", {
    src,
    alt,
    className,
    attrs: { loading: lazy ? "lazy" : "eager", decoding: "async", width, height }
  });
  image.addEventListener(
    "error",
    () => {
      if (fallback && image.isConnected) image.replaceWith(fallback());
      else image.remove();
    },
    { once: true }
  );
  return image;
}

/**
 * Use configured artwork when it loads, otherwise keep the SVG fallback.
 * The fallback renders immediately (no flash of nothing); the image replaces
 * it only after it has loaded successfully.
 */
export function artOrFallback({ src, alt = "", className = "", fallback }) {
  const placeholder = fallback();
  if (!isNonEmptyString(src)) return placeholder;
  imageExists(src).then((ok) => {
    if (!ok || !placeholder.isConnected) return;
    const image = h("img", { src, alt, className, attrs: { decoding: "async", draggable: "false" } });
    placeholder.replaceWith(image);
  });
  return placeholder;
}
