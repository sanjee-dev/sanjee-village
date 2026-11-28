/**
 * Basic Mode inner pages: About (#about), Education (#education) and
 * Contact (#contact) — full versions of the home-page previews, with the
 * same Basic navbar and footer.
 */
import { h } from "../utils/dom.js";
import { aboutSection, experienceSection, educationSection, achievementsSection, contactSection, createBasicNav } from "./basic-mode.js";
import { createPageHeader } from "../components/page-chrome.js";

const PAGES = {
  about: { title: "About", hero: { eyebrow: "About", title: "About me", lead: "Who I am, what I do and the tools I use." }, build: () => aboutSection({ full: true }) },
  experience: { title: "Experience", hero: { eyebrow: "Experience", title: "Experience", lead: "Internships, roles and the work I've been part of." }, build: () => experienceSection({ full: true }) },
  achievements: { title: "Achievements", hero: { eyebrow: "Achievements", title: "Achievements & Certifications", lead: "Competitions, places won and certifications I've earned." }, build: () => achievementsSection({ full: true }) },
  education: { title: "Education", hero: { eyebrow: "Education", title: "Education", lead: "Where I studied and the knowledge I gained." }, build: () => educationSection({ full: true }) },
  contact: { title: "Contact", hero: { eyebrow: "Contact", title: "Let's talk", lead: "Projects, internships or a quick hello — I'd love to hear from you." }, build: (signal) => contactSection(signal, { full: true }) }
};

export function createPage(kind) {
  const page = PAGES[kind];
  return {
    layout: "page",
    title: () => page.title,
    mount(root, { signal }) {
      root.classList.add("basic-mode", "basic-page", `basic-page--${kind}`);
      const body = page.build(signal) ?? h("div", { class: "container empty-state" }, h("p", { class: "empty-state__title", text: "Coming soon." }));
      const hero = createPageHeader({ ...page.hero, illustration: kind, back: null });
      root.append(createBasicNav(kind, signal), hero, h("main", { class: "basic-page__main" }, body));
    }
  };
}
