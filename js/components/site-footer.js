import { h } from "../utils/dom.js";
import { icon } from "../art/icons.js";
import { getProfile, getSite, getSocial } from "../services/portfolio-service.js";

const FOOTER_PAGES = [
  ["Home", "#basic"],
  ["Reference", "#reference"],
  ["Work", "#work"],
  ["About", "#about"],
  ["Experience", "#experience"],
  ["Education", "#education"],
  ["Achievements", "#achievements"],
  ["Notes", "#notes"],
  ["Contact", "#contact"]
];

const SOCIAL_PLATFORMS = [
  ["facebook", "Facebook"],
  ["instagram", "Instagram"],
  ["linkedin", "LinkedIn"],
  ["github", "GitHub"]
];

export function createSiteFooter() {
  const profile = getProfile();
  const site = getSite();
  const social = getSocial();
  const socials = SOCIAL_PLATFORMS
    .filter(([platform]) => social[platform])
    .map(([platform, label]) =>
      h("a", {
        class: ["site-footer__social-link", `site-footer__social-link--${platform}`],
        href: social[platform],
        attrs: { target: "_blank", rel: "noopener noreferrer", "aria-label": `Visit ${label}` }
      }, icon(platform))
    );

  return h(
    "footer",
    { class: "site-footer" },
    h(
      "div",
      { class: "container site-footer__cta-shell" },
      h(
        "section",
        { class: "site-footer__cta", attrs: { "aria-labelledby": "site-footer-cta-title" } },
        h(
          "div",
          { class: "site-footer__cta-copy" },
          h("p", { class: "site-footer__eyebrow", text: "Have a project in mind?" }),
          h("h2", { id: "site-footer-cta-title", text: "Let's build something great." }),
          h("p", { text: "Tell me what you're working on and let's make it happen." }),
          h("a", { class: "site-footer__cta-button", href: "#contact" }, "Let's chat", icon("arrowRight"))
        )
      )
    ),
    h(
      "div",
      { class: "container site-footer__main" },
      h("a", { class: "site-footer__brand", href: "#basic", text: site.siteLabel }),
      h(
        "nav",
        { class: "site-footer__nav", attrs: { "aria-label": "Footer" } },
        FOOTER_PAGES.map(([label, href]) => h("a", { href, text: label }))
      ),
      socials.length ? h("div", { class: "site-footer__socials", attrs: { role: "group", "aria-label": "Social links" } }, socials) : null,
      h(
        "div",
        { class: "site-footer__bottom" },
        h("p", { text: `© ${new Date().getFullYear()} ${profile.name || site.siteLabel}` }),
        h("a", { href: "#basic", text: "Home ↑" })
      )
    )
  );
}
