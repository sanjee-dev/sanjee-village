/**
 * Lightweight hash router.
 *
 * Hash format: #<route>[/<param>[/<param>]]   e.g. #work/task-manager
 *
 * Routes are registered with an optional `resolve(params)` guard that returns
 *   true                         → accept
 *   { redirect: "work", message } → replace the URL with another route
 * Unknown routes fall back to `fallbackRoute`.
 *
 * Browser back/forward work natively because every navigation is a real
 * history entry (except `replace` navigations).
 */
const routes = new Map();
let fallbackRoute = "home";
let onRouteHandler = null;
let onRedirectHandler = null;
let current = { name: null, params: [], path: "" };

export function defineRoutes(definitions, { fallback = "home", onRedirect } = {}) {
  for (const definition of definitions) routes.set(definition.name, definition);
  fallbackRoute = fallback;
  onRedirectHandler = onRedirect ?? null;
}

/** Parse "#work/task-manager" → { name: "work", params: ["task-manager"] } */
export function parseHash(hash = window.location.hash) {
  const raw = hash.replace(/^#\/?/, "").trim();
  const [name = "", ...params] = raw
    .split("/")
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return "";
      }
    })
    .filter(Boolean);
  return { name: name.toLowerCase(), params };
}

export function buildPath(name, ...params) {
  return [name, ...params.filter(Boolean).map(encodeURIComponent)].join("/");
}

/** Link target for templates: href("work", slug) → "#work/slug" */
export const href = (name, ...params) => `#${buildPath(name, ...params)}`;

/**
 * Navigate. `path` is "work/task-manager" (no leading #).
 * { replace: true } swaps the current history entry instead of adding one.
 */
export function go(path, { replace = false } = {}) {
  const target = `#${path.replace(/^#/, "")}`;
  if (target === window.location.hash) {
    handleChange();
    return;
  }
  if (replace) {
    history.replaceState(history.state, "", target);
    handleChange();
  } else {
    window.location.hash = target;
  }
}

export function currentRoute() {
  return current;
}

export function start(onRoute) {
  onRouteHandler = onRoute;
  window.addEventListener("hashchange", handleChange);
  handleChange();
}

function handleChange() {
  const parsed = parseHash();

  if (!parsed.name) {
    go(fallbackRoute, { replace: true });
    return;
  }

  const definition = routes.get(parsed.name);
  if (!definition) {
    onRedirectHandler?.(`That page doesn't exist — taking you home.`);
    go(fallbackRoute, { replace: true });
    return;
  }

  const verdict = definition.resolve ? definition.resolve(parsed.params) : true;
  if (verdict !== true) {
    if (verdict?.message) onRedirectHandler?.(verdict.message);
    go(verdict?.redirect ?? fallbackRoute, { replace: true });
    return;
  }

  current = { name: parsed.name, params: parsed.params, path: buildPath(parsed.name, ...parsed.params) };
  onRouteHandler?.(definition, parsed.params);
}
