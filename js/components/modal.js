/**
 * Accessible modal dialog.
 *  - role="dialog", aria-modal, labelled by its title
 *  - focus moves in on open, is trapped while open, and returns on close
 *  - Escape, the close button and (optionally) the backdrop close it
 *  - the rest of the app is made inert while it is open
 * Only one modal is open at a time; opening another closes the first.
 */
import { h } from "../utils/dom.js";
import { icon } from "../art/icons.js";
import { trapFocus, inertSiblings, getFocusable, focusElement } from "../core/accessibility.js";
import { setState } from "../core/state.js";
import { cssDuration } from "../utils/animation.js";

let current = null;
let counter = 0;

/**
 * @param {object} options
 * @param {string} options.title
 * @param {string} [options.eyebrow]       small label above the title
 * @param {Node}   options.content
 * @param {string} [options.variant]       "paper" for room popups
 * @param {string} [options.width]         CSS width, e.g. "44rem"
 * @param {boolean}[options.closeOnBackdrop=true]
 * @param {(reason: string) => void} [options.onClose]
 * @returns {{ close: (reason?: string) => Promise<void>, element: HTMLElement }}
 */
export function openModal({ title, eyebrow = "", content, variant = "", width, closeOnBackdrop = true, onClose, className = "" }) {
  if (current) current.close("replaced", { silent: true });

  const id = `modal-${(counter += 1)}`;
  const returnFocusTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  const closeButton = h("button", { class: "modal__close", type: "button", attrs: { "aria-label": "Close" } }, icon("close"));
  const dialog = h(
    "section",
    {
      class: "modal__dialog",
      attrs: { role: "dialog", "aria-modal": "true", "aria-labelledby": `${id}-title`, tabindex: "-1" },
      style: width ? { "--modal-width": width } : undefined
    },
    h(
      "header",
      { class: "modal__header" },
      h(
        "div",
        {},
        eyebrow ? h("p", { class: "modal__eyebrow", text: eyebrow }) : null,
        h("h2", { class: "modal__title", id: `${id}-title`, text: title })
      ),
      closeButton
    ),
    h("div", { class: "modal__body" }, content)
  );
  const backdrop = h("div", { class: "modal__backdrop", attrs: { "aria-hidden": "true" } });
  const wrapper = h("div", { class: ["modal", variant && `modal--${variant}`, className] }, backdrop, dialog);

  document.getElementById("dialog-root").append(wrapper);
  const releaseTrap = trapFocus(dialog);
  const restoreInert = inertSiblings(wrapper);
  setState({ dialogOpen: true });

  let closed = false;
  const close = async (reason = "dismiss", { silent = false } = {}) => {
    if (closed) return;
    closed = true;
    wrapper.removeEventListener("keydown", onKeydown);
    releaseTrap();
    restoreInert();
    if (current?.element === wrapper) current = null;
    if (!current) setState({ dialogOpen: false });

    if (silent) {
      wrapper.remove();
    } else {
      wrapper.classList.add("is-closing");
      const duration = cssDuration("--dur-fast", 0);
      if (duration) await new Promise((resolve) => setTimeout(resolve, duration));
      wrapper.remove();
      if (returnFocusTo?.isConnected) focusElement(returnFocusTo);
    }
    onClose?.(reason);
  };

  const onKeydown = (event) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      event.preventDefault();
      close("escape");
    }
  };
  wrapper.addEventListener("keydown", onKeydown);
  closeButton.addEventListener("click", () => close("button"));
  if (closeOnBackdrop) backdrop.addEventListener("click", () => close("backdrop"));

  // Move focus to the first meaningful control (or the dialog itself).
  requestAnimationFrame(() => {
    const focusable = getFocusable(dialog).filter((element) => element !== closeButton);
    focusElement(focusable[0] ?? dialog);
  });

  current = { element: wrapper, close };
  return { close, element: wrapper, dialog };
}

export function closeActiveModal(reason = "programmatic") {
  return current?.close(reason);
}

export const isModalOpen = () => Boolean(current);
