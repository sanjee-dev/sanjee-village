/**
 * Screen 5 — Professional experience (the EXPERIENCE house).
 * Clean timeline with full details per role; "Present" for current roles;
 * durations only when both dates are known. Education follows as context.
 */
import { h } from "../utils/dom.js";
import { icon } from "../art/icons.js";
import { createPageNavbar, createPageHeader } from "../components/page-chrome.js";
import { createTimeline, experienceToItem, educationToItem } from "../components/timeline.js";
import { getEducation, getExperience } from "../services/portfolio-service.js";

export default function createScene() {
  return {
    layout: "page",
    title: () => "Experience",

    mount(root, { signal }) {
      root.classList.add("experience-page");
      const experience = getExperience();
      const education = getEducation();

      const experienceBlock = experience.length
        ? createTimeline(experience.map((entry) => experienceToItem(entry)), { className: "timeline--cards" })
        : h(
            "div",
            { class: "empty-state" },
            h("p", { class: "empty-state__title", text: "Experience details are on their way." }),
            h("p", { text: "Internship and professional experience will be listed here soon." }),
            h("p", { class: "cluster", style: { justifyContent: "center", marginTop: "var(--space-4)" } },
              h("a", { class: "btn btn--sm", href: "#work" }, icon("briefcase"), "See projects"),
              h("a", { class: "btn btn--sm", href: "#contact" }, icon("mail"), "Get in touch")
            )
          );

      root.append(
        createPageNavbar({ current: "experience", signal }),
        createPageHeader({
          eyebrow: "The office",
          title: "Experience",
          lead: "Internships, roles and the work I've been part of.",
          illustration: "experience"
        }),
        h(
          "div",
          { class: "container experience-body" },
          h("section", { class: "section", attrs: { "aria-labelledby": "experience-roles" } },
            h("h2", { class: "section__title", id: "experience-roles", text: "Professional experience" }),
            experienceBlock
          ),
          education.length
            ? h("section", { class: "section", attrs: { "aria-labelledby": "experience-education" } },
                h("h2", { class: "section__title", id: "experience-education", text: "Education" }),
                createTimeline(education.map(educationToItem), { className: "timeline--cards" })
              )
            : null
        )
      );
    }
  };
}
