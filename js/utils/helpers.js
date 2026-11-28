/** General-purpose, side-effect-free helpers. */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;
export const hasItems = (value) => Array.isArray(value) && value.length > 0;
export const asArray = (value) => (Array.isArray(value) ? value.filter((item) => item !== null && item !== undefined && item !== "") : []);
export const asString = (value) => (typeof value === "string" ? value.trim() : "");

/** Parse "YYYY", "YYYY-MM" or "YYYY-MM-DD" into { year, month (0-11|null), day|null } or null. */
export function parseDate(value) {
  if (!isNonEmptyString(value)) return null;
  const match = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = match[2] ? Number(match[2]) - 1 : null;
  const day = match[3] ? Number(match[3]) : null;
  if (month !== null && (month < 0 || month > 11)) return null;
  return { year, month, day };
}

/** "2024-03" → "Mar 2024"; "2024" → "2024"; "2024-03-05" → "5 Mar 2024". */
export function formatDate(value) {
  const date = parseDate(value);
  if (!date) return "";
  if (date.month === null) return String(date.year);
  if (date.day === null) return `${MONTHS[date.month]} ${date.year}`;
  return `${date.day} ${MONTHS[date.month]} ${date.year}`;
}

/** Date range; "Present" for current roles. Empty string when nothing is known. */
export function formatRange(start, end, current = false) {
  const from = formatDate(start);
  const to = current ? "Present" : formatDate(end);
  if (from && to) return `${from} – ${to}`;
  if (from) return current ? `${from} – Present` : from;
  if (current) return "Present";
  return to;
}

/**
 * Duration between two dates in years/months, e.g. "1 yr 3 mos".
 * Only computed when the start date (with month) and an end date (or current)
 * are known — otherwise returns "".
 */
export function formatDuration(start, end, current = false, now = new Date()) {
  const from = parseDate(start);
  if (!from || from.month === null) return "";
  let to;
  if (current) to = { year: now.getFullYear(), month: now.getMonth() };
  else {
    const parsedEnd = parseDate(end);
    if (!parsedEnd || parsedEnd.month === null) return "";
    to = parsedEnd;
  }
  const totalMonths = (to.year - from.year) * 12 + (to.month - from.month) + 1; // inclusive
  if (totalMonths <= 0) return "";
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts = [];
  if (years) parts.push(`${years} yr${years > 1 ? "s" : ""}`);
  if (months) parts.push(`${months} mo${months > 1 ? "s" : ""}`);
  return parts.join(" ");
}

/** Sortable numeric key for a date string (missing dates sort last). */
export function dateKey(value) {
  const date = parseDate(value);
  if (!date) return -Infinity;
  return date.year * 10000 + ((date.month ?? 0) + 1) * 100 + (date.day ?? 0);
}

export function slugify(text) {
  return asString(text)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Estimated reading minutes from note content blocks (200 wpm, min 1). */
export function readingTime(blocks) {
  const words = asArray(blocks).reduce((count, block) => {
    const text = [block.text, block.code, ...(block.items ?? [])].filter(Boolean).join(" ");
    return count + (text.trim() ? text.trim().split(/\s+/).length : 0);
  }, 0);
  return Math.max(1, Math.round(words / 200));
}

/** Initials for avatar fallbacks: "Sanjeev Vijayaratnam" → "SV". */
export function initials(name) {
  return asString(name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

/** Short monogram for a tool tile: "JavaScript" → "JS", "Android Studio" → "AS". */
export function monogram(name) {
  const clean = asString(name);
  const words = clean.split(/[\s./-]+/).filter(Boolean);
  if (words.length > 1) return words.slice(0, 3).map((word) => word[0].toUpperCase()).join("");
  const capitals = clean.replace(/[^A-Z]/g, "");
  if (capitals.length >= 2) return capitals.slice(0, 3);
  return clean.slice(0, 2).toUpperCase();
}

/** Stable pastel colour for a string (tool tiles, book spines). */
const SPINE_COLORS = ["#D1493B", "#8DB255", "#7F9BB5", "#E07A3F", "#F6D365", "#5C8A57", "#B07A45", "#8EC9F0", "#F2A7B5"];
export function colorFor(text) {
  let hash = 0;
  for (const char of asString(text)) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return SPINE_COLORS[hash % SPINE_COLORS.length];
}

/** Readable text colour (ink or cream) for a hex background. */
export function contrastText(hex) {
  const value = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16) / 255);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.55 ? "#2B2B2B" : "#FFFFFF";
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** Debounce a function (resize handlers etc.). */
export function debounce(fn, wait = 150) {
  let timer = 0;
  const debounced = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

/** Deep-freeze plain data so consumers cannot mutate DATA by accident. */
export function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value)) deepFreeze(value[key]);
  }
  return value;
}
