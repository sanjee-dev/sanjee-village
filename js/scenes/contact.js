/**
 * Screen 6 — Contact (the CONTACT post office, or the room phone).
 * Direct links (each shown only when configured) + the validated form.
 */
import { h } from "../utils/dom.js";
import { houseArt } from "../art/village-art.js";
import { createPageNavbar, createPageHeader } from "../components/page-chrome.js";
import { createContactLinks } from "../components/contact-links.js";
import { createContactForm } from "../components/contact-form.js";

export default function createScene() {
  return {
    layout: "page",
    title: () => "Contact",

    mount(root, { signal }) {
      root.classList.add("contact-page");
      const links = createContactLinks();

      root.append(
        createPageNavbar({ current: "contact", signal }),
        createPageHeader({
          eyebrow: "The post office",
          title: "Get in touch",
          lead: "Questions, opportunities or just a hello — drop me a note.",
          art: houseArt({ variant: "post", label: "CONTACT" })
        }),
        h(
          "div",
          { class: ["container", "contact-body", !links && "contact-body--single"] },
          links
            ? h("section", { class: "contact-body__links", attrs: { "aria-labelledby": "contact-direct" } },
                h("h2", { class: "section__title", id: "contact-direct", text: "Direct links" }),
                links
              )
            : null,
          h("section", { class: "paper-card contact-body__form", attrs: { "aria-labelledby": "contact-form-title" } },
            h("h2", { class: "section__title", id: "contact-form-title", text: "Send a message" }),
            createContactForm({ signal })
          )
        )
      );
    }
  };
}
