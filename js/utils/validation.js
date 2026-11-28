/**
 * Client-side validation. This improves the visitor's experience only — it is
 * NOT a security boundary. Any future backend must validate again server-side.
 */
import { asString } from "./helpers.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isEmail(value) {
  const text = asString(value);
  return text.length <= 254 && EMAIL_PATTERN.test(text);
}

/**
 * True for http(s) URLs, mailto: links and same-site relative paths.
 * Rejects javascript:, data: and other schemes so DATA links are always safe.
 */
export function isSafeUrl(value) {
  const text = asString(value);
  if (!text) return false;
  if (/^(mailto:|tel:)/i.test(text)) return true;
  if (/^[a-z][a-z0-9+.-]*:/i.test(text)) {
    try {
      const url = new URL(text);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  }
  // Relative path (assets/..., ./..., /...) — but not protocol-relative "//"
  return !text.startsWith("//") && !/\s/.test(text);
}

/** True only for absolute http(s) URLs (external project/social links). */
export function isHttpUrl(value) {
  const text = asString(value);
  if (!/^https?:\/\//i.test(text)) return false;
  try {
    new URL(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate the contact form.
 * @returns {{ valid: boolean, errors: Record<string,string>, values: {name,email,message} }}
 */
export function validateContact(input, { minMessageLength = 20, maxMessageLength = 2000 } = {}) {
  const values = {
    name: asString(input.name),
    email: asString(input.email),
    message: asString(input.message)
  };
  const errors = {};

  if (!values.name) errors.name = "Please enter your name.";
  else if (values.name.length < 2) errors.name = "Your name should be at least 2 characters.";
  else if (values.name.length > 100) errors.name = "Please keep your name under 100 characters.";

  if (!values.email) errors.email = "Please enter your email address.";
  else if (!isEmail(values.email)) errors.email = "That email address doesn't look right (example: name@domain.com).";

  if (!values.message) errors.message = "Please write a message.";
  else if (values.message.length < minMessageLength)
    errors.message = `Your message should be at least ${minMessageLength} characters (currently ${values.message.length}).`;
  else if (values.message.length > maxMessageLength)
    errors.message = `Please keep your message under ${maxMessageLength} characters.`;

  return { valid: Object.keys(errors).length === 0, errors, values };
}
