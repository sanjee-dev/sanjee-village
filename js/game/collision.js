/**
 * One-dimensional collision for the side-scrolling village: the character's
 * body [x - half, x + half] may not leave the world or overlap a solid
 * obstacle range. Pure logic — no DOM.
 *
 * @returns {{ x: number, blocked: boolean }}
 */
export function resolveCollisions(x, previousX, halfWidth, { worldWidth, obstacles }) {
  let resolved = x;
  let blocked = false;

  for (const obstacle of obstacles) {
    const overlaps = resolved + halfWidth > obstacle.from && resolved - halfWidth < obstacle.to;
    if (!overlaps) continue;
    blocked = true;
    // Push out on the side the character came from.
    resolved = previousX <= (obstacle.from + obstacle.to) / 2 ? obstacle.from - halfWidth : obstacle.to + halfWidth;
  }

  const min = halfWidth;
  const max = worldWidth - halfWidth;
  if (resolved < min || resolved > max) {
    blocked = true;
    resolved = Math.min(max, Math.max(min, resolved));
  }
  return { x: resolved, blocked };
}

/** The walkable span between the outermost obstacles (for clamping targets). */
export function walkableRange(halfWidth, { worldWidth, obstacles }) {
  let min = halfWidth;
  let max = worldWidth - halfWidth;
  for (const obstacle of obstacles) {
    if (obstacle.from <= 0) min = Math.max(min, obstacle.to + halfWidth);
    if (obstacle.to >= worldWidth) max = Math.min(max, obstacle.from - halfWidth);
  }
  return { min, max };
}
