/**
 * Contact / social link list. Each link renders only when configured.
 * Returns null when nothing is configured.
 */
import { h, externalLink } from "../utils/dom.js";
import { icon } from "../art/icons.js";
import { getSocial } from "../services/portfolio-service.js";

const displayUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export function createContactLinks({ className = "" } = {}) {
  const social = getSocial();
  const entries = [
    social.email && { key: "email", label: "Email", value: social.email, href: `mailto:${social.email}`, iconName: "mail", external: false },
    social.linkedin && { key: "linkedin", label: "LinkedIn", value: displayUrl(social.linkedin), href: social.linkedin, iconName: "profile", external: true },
    social.github && { key: "github", label: "GitHub", value: displayUrl(social.github), href: social.github, iconName: "code", external: true },
    social.website && { key: "website", label: "Website", value: displayUrl(social.website), href: social.website, iconName: "globe", external: true }
  ].filter(Boolean);

  if (!entries.length) return null;

  return h(
    "ul",
    { class: ["contact-links", className], attrs: { role: "list" } },
    entries.map((entry) => {
      const content = [
        icon(entry.iconName),
        h("span", {}, h("span", { class: "contact-link__label", text: entry.label }), h("span", { class: "contact-link__value", text: entry.value }))
      ];
      const props = { class: "contact-link", attrs: { "aria-label": `${entry.label}: ${entry.value}${entry.external ? " (opens in a new tab)" : ""}` } };
      return h("li", {}, entry.external ? externalLink(entry.href, props, ...content) : h("a", { ...props, href: entry.href }, ...content));
    })
  );
}
