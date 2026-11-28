/**
 * Contact submission service.
 *
 * The site is frontend-only, so by default there is no delivery backend.
 * `submit()` therefore returns an honest status:
 *
 *   { status: "not-configured" }   no endpoint set → UI offers an email fallback
 *   { status: "sent" }             endpoint accepted the message (HTTP 2xx)
 *   { status: "error", message }   endpoint rejected / network failure
 *
 * To connect a form service later (Formspree, Getform, your own API), set
 * DATA.contactForm.endpoint. Nothing else needs to change. Never place API
 * secrets in frontend code — use a service that accepts public submissions or
 * a backend that holds the secret.
 */
import { getContactConfig, getSocial } from "./portfolio-service.js";

const TIMEOUT_MS = 15000;

export const isConfigured = () => Boolean(getContactConfig().endpoint);

export async function submit({ name, email, message }) {
  const { endpoint, method } = getContactConfig();
  if (!endpoint) return { status: "not-configured" };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ name, email, message }),
      signal: controller.signal
    });
    if (response.ok) return { status: "sent" };
    return { status: "error", message: `The message service responded with an error (${response.status}).` };
  } catch (error) {
    const timedOut = error?.name === "AbortError";
    return {
      status: "error",
      message: timedOut ? "The message service took too long to respond." : "Couldn't reach the message service. Check your connection."
    };
  } finally {
    clearTimeout(timer);
  }
}

/** Pre-filled mailto: link (or "" when no email is configured). */
export function mailtoLink({ name = "", message = "" } = {}) {
  const { email } = getSocial();
  if (!email) return "";
  const subject = encodeURIComponent(name ? `Portfolio enquiry from ${name}` : "Portfolio enquiry");
  const body = encodeURIComponent(message);
  return `mailto:${email}?subject=${subject}${body ? `&body=${body}` : ""}`;
}
