/**
 * DOM helpers. Content is always inserted as text (never parsed as HTML) so
 * strings coming from DATA cannot inject markup. The only HTML parsing is
 * `svg()`, reserved for trusted, internal illustration markup.
 */

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Create an element.
 *   h("a", { class: "btn", href: "#x", on: { click: fn }, attrs: { "aria-label": "…" } }, "Text")
 * Props:
 *   class | className  string or array (falsy entries dropped)
 *   text               textContent
 *   attrs              attributes (null/false/undefined skipped, true → "")
 *   dataset            data-* attributes
 *   style              object of CSS properties / custom properties
 *   on                 event listeners { type: handler }; pass `signal` to auto-remove
 *   signal             AbortSignal for the listeners above
 *   any other key      set as property when it exists on the element, else attribute
 */
export function h(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  applyProps(element, props);
  append(element, children);
  return element;
}

function applyProps(element, props) {
  if (!props) return;
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    switch (key) {
      case "class":
      case "className":
        element.className = Array.isArray(value) ? value.filter(Boolean).join(" ") : value;
        break;
      case "text":
        element.textContent = String(value);
        break;
      case "attrs":
        setAttributes(element, value);
        break;
      case "dataset":
        for (const [dataKey, dataValue] of Object.entries(value)) {
          if (dataValue !== undefined && dataValue !== null) element.dataset[dataKey] = String(dataValue);
        }
        break;
      case "style":
        for (const [prop, styleValue] of Object.entries(value)) {
          if (styleValue === undefined || styleValue === null) continue;
          if (prop.startsWith("--")) element.style.setProperty(prop, String(styleValue));
          else element.style[prop] = styleValue;
        }
        break;
      case "on":
        for (const [type, handler] of Object.entries(value)) {
          element.addEventListener(type, handler, props.signal ? { signal: props.signal } : undefined);
        }
        break;
      case "signal":
        break;
      default:
        if (key in element) element[key] = value;
        else element.setAttribute(key, value === true ? "" : String(value));
    }
  }
}

export function setAttributes(element, attributes) {
  for (const [name, value] of Object.entries(attributes)) {
    if (value === undefined || value === null || value === false) continue;
    element.setAttribute(name, value === true ? "" : String(value));
  }
}

/** Append children: strings/numbers become text nodes; arrays are flattened. */
export function append(parent, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false || child === "") continue;
    parent.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return parent;
}

/** Parse TRUSTED internal SVG markup (illustrations/icons only — never DATA). */
export function svg(markup) {
  const template = document.createElement("template");
  template.innerHTML = markup.trim();
  const node = template.content.firstElementChild;
  if (node && node.namespaceURI === SVG_NS && !node.hasAttribute("focusable")) {
    node.setAttribute("focusable", "false");
  }
  return node;
}

/** Create an element inside a wrapper from trusted markup (several nodes). */
export function fragment(markup) {
  const template = document.createElement("template");
  template.innerHTML = markup.trim();
  return template.content;
}

export const qs = (selector, root = document) => root.querySelector(selector);
export const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));

export function clear(element) {
  element.replaceChildren();
  return element;
}

/**
 * Event delegation: one listener on `root` handles events from descendants
 * matching `selector`. Handler receives (event, matchedElement).
 */
export function delegate(root, type, selector, handler, signal) {
  root.addEventListener(
    type,
    (event) => {
      const target = event.target instanceof Element ? event.target.closest(selector) : null;
      if (target && root.contains(target)) handler(event, target);
    },
    signal ? { signal } : undefined
  );
}

/** Conditionally render: returns `render()` only when `condition` is truthy. */
export function when(condition, render) {
  return condition ? render() : null;
}

/** Build a link that is safe for external URLs. */
export function externalLink(href, props = {}, ...children) {
  return h(
    "a",
    { ...props, href, attrs: { target: "_blank", rel: "noopener noreferrer", ...(props.attrs ?? {}) } },
    ...children
  );
}
