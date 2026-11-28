/**
 * Contact form with client-side validation and honest submission states.
 *
 * - Errors appear on submit, then update live as the visitor fixes fields.
 * - When no form service is configured, the visitor is told so and offered a
 *   pre-filled email link instead. "Sent" is only shown when a configured
 *   endpoint actually accepted the message.
 */
import { h } from "../utils/dom.js";
import { icon } from "../art/icons.js";
import { validateContact } from "../utils/validation.js";
import { getContactConfig, getSocial } from "../services/portfolio-service.js";
import { submit, isConfigured, mailtoLink } from "../services/contact-service.js";
import { announce } from "../core/accessibility.js";

let formCount = 0;

export function createContactForm({ signal } = {}) {
  const prefix = `contact-${(formCount += 1)}`;
  const rules = getContactConfig();
  const configured = isConfigured();
  let attempted = false;
  let busy = false;

  const field = (name, label, control, hint = "") => {
    const error = h("p", { class: "field__error", id: `${prefix}-${name}-error`, attrs: { hidden: true } });
    control.id = `${prefix}-${name}`;
    control.name = name;
    control.setAttribute("aria-describedby", [hint && `${prefix}-${name}-hint`, `${prefix}-${name}-error`].filter(Boolean).join(" "));
    const wrapper = h(
      "div",
      { class: "field", dataset: { field: name } },
      h("label", { class: "field__label", htmlFor: control.id, text: label }),
      hint ? h("p", { class: "field__hint", id: `${prefix}-${name}-hint`, text: hint }) : null,
      control,
      error
    );
    return { wrapper, control, error };
  };

  const name = field("name", "Name", h("input", { class: "field__input", type: "text", attrs: { autocomplete: "name", required: true, maxlength: 100 } }));
  const email = field("email", "Email", h("input", { class: "field__input", type: "email", attrs: { autocomplete: "email", required: true, inputmode: "email", maxlength: 254 } }));
  const messageControl = h("textarea", { class: "field__input", attrs: { required: true, rows: 6, maxlength: rules.maxMessageLength } });
  const message = field("message", "Message", messageControl, `At least ${rules.minMessageLength} characters.`);
  const counter = h("span", { class: "field__counter", attrs: { "aria-hidden": "true" }, text: `0 / ${rules.maxMessageLength}` });
  message.wrapper.append(counter);

  const status = h("div", { class: "form-status-slot", attrs: { "aria-live": "polite" } });
  const submitButton = h("button", { class: "btn btn--primary", type: "submit" }, icon("send"), "Send message");

  const notice = configured
    ? null
    : h("p", { class: "field__hint" }, getSocial().email
        ? "Heads up: the online message service isn't connected yet, so this form checks your message and then helps you send it by email."
        : "Heads up: the online message service isn't connected yet, so this form can check your message but can't deliver it.");

  const form = h(
    "form",
    { class: "form", attrs: { novalidate: true, "aria-label": "Contact form" } },
    name.wrapper,
    email.wrapper,
    message.wrapper,
    notice,
    h("div", { class: "cluster" }, submitButton),
    status
  );

  const fields = { name, email, message };

  const showErrors = (errors) => {
    for (const [key, item] of Object.entries(fields)) {
      const text = errors[key];
      item.wrapper.classList.toggle("has-error", Boolean(text));
      item.control.setAttribute("aria-invalid", text ? "true" : "false");
      item.error.hidden = !text;
      item.error.replaceChildren(...(text ? [icon("alert"), h("span", { text })] : []));
    }
  };

  const read = () => ({ name: name.control.value, email: email.control.value, message: messageControl.value });

  const setStatus = (type, ...children) => {
    status.replaceChildren(h("div", { class: ["form-status", `form-status--${type}`], attrs: { role: type === "error" ? "alert" : "status" } }, ...children));
  };

  const onInput = () => {
    counter.textContent = `${messageControl.value.trim().length} / ${rules.maxMessageLength}`;
    if (attempted) showErrors(validateContact(read(), rules).errors);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (busy) return;
    attempted = true;
    const result = validateContact(read(), rules);
    showErrors(result.errors);
    status.replaceChildren();

    if (!result.valid) {
      const firstInvalid = Object.keys(fields).find((key) => result.errors[key]);
      fields[firstInvalid].control.focus();
      const count = Object.keys(result.errors).length;
      announce(`Please fix ${count} field${count > 1 ? "s" : ""} in the form.`);
      return;
    }

    busy = true;
    submitButton.setAttribute("aria-disabled", "true");
    submitButton.lastChild.textContent = configured ? "Sending…" : "Checking…";

    const outcome = await submit(result.values);

    busy = false;
    submitButton.removeAttribute("aria-disabled");
    submitButton.lastChild.textContent = "Send message";

    if (outcome.status === "sent") {
      setStatus("success", h("strong", { text: "Message sent. " }), "Thanks for reaching out — I'll get back to you soon.");
      form.reset();
      attempted = false;
      onInput();
      return;
    }

    const mailto = mailtoLink(result.values);
    if (outcome.status === "not-configured") {
      setStatus(
        "info",
        h("strong", { text: "Your message looks good — but it hasn't been sent. " }),
        "The online message service isn't connected yet. ",
        mailto
          ? h("a", { href: mailto, text: `Email it to ${getSocial().email} instead` })
          : "Please use one of the contact links on this page instead.",
        mailto ? " (your message will be pre-filled)." : ""
      );
      return;
    }

    setStatus(
      "error",
      h("strong", { text: "Your message wasn't sent. " }),
      outcome.message ?? "Something went wrong.",
      mailto ? [" You can ", h("a", { href: mailto, text: "send it by email" }), " instead."] : ""
    );
  };

  form.addEventListener("input", onInput, { signal });
  form.addEventListener("submit", onSubmit, { signal });

  return form;
}
