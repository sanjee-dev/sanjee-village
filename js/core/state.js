/**
 * Explicit application state. One small store instead of scattered globals.
 *
 *   getState()                 → current (read-only) snapshot
 *   setState({ key: value })   → shallow merge per top-level key (objects merged one level deep)
 *   subscribe("key", fn)       → fn(newValue, oldValue); returns an unsubscribe function
 */
const STORAGE_KEY = "village-portfolio:prefs";

const initialState = {
  scene: null,
  params: [],
  previousScene: null,
  /** Where the character stood when leaving the village, and via which building. */
  village: { characterX: null, lastBuilding: null },
  audio: { muted: true },
  /** "keyboard" | "touch" | "mouse" — drives on-screen hints. */
  inputMode: "mouse",
  reducedMotion: false,
  /** Village day cycle (morning → golden sunset), off by default. */
  dayCycle: false,
  dialogOpen: false
};

let state = structuredClone(initialState);
const listeners = new Map();

loadPreferences();

export function getState() {
  return state;
}

export function setState(patch) {
  const previous = state;
  const next = { ...state };
  const changed = [];

  for (const [key, value] of Object.entries(patch)) {
    const isPlainObject = value && typeof value === "object" && !Array.isArray(value);
    const merged = isPlainObject && previous[key] && typeof previous[key] === "object" ? { ...previous[key], ...value } : value;
    if (!shallowEqual(previous[key], merged)) {
      next[key] = merged;
      changed.push(key);
    }
  }

  if (!changed.length) return;
  state = next;
  for (const key of changed) {
    listeners.get(key)?.forEach((listener) => listener(state[key], previous[key]));
  }
  if (changed.includes("audio")) savePreferences();
}

export function subscribe(key, listener) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key).add(listener);
  return () => listeners.get(key)?.delete(listener);
}

function shallowEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  const keysA = Object.keys(a);
  if (keysA.length !== Object.keys(b).length) return false;
  return keysA.every((key) => Object.is(a[key], b[key]));
}

function loadPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved && typeof saved.muted === "boolean") state.audio = { muted: saved.muted };
  } catch {
    /* storage unavailable (private mode) — defaults are fine */
  }
}

function savePreferences() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ muted: state.audio.muted }));
  } catch {
    /* ignore */
  }
}
