/**
 * Tool / skill tiles drawn as paper "book spine" monograms in the site's own
 * style (no third-party logos). Used by the bookshelf popup and Basic Mode.
 */
import { h } from "../utils/dom.js";
import { colorFor, contrastText, monogram } from "../utils/helpers.js";

export function createToolGrid(skills, { label = "Tools" } = {}) {
  return h(
    "ul",
    { class: "tool-grid", attrs: { role: "list", "aria-label": label } },
    skills.map((skill) => {
      const background = skill.color || colorFor(skill.name);
      const mark = skill.icon
        ? h("span", { class: "tool-tile__mark tool-tile__mark--logo", attrs: { "aria-hidden": "true" } }, h("img", { src: skill.icon, alt: "", attrs: { loading: "lazy", decoding: "async" } }))
        : h("span", {
            class: "tool-tile__mark",
            text: skill.monogram || monogram(skill.name),
            attrs: { "aria-hidden": "true" },
            style: { "--tile-bg": background, "--tile-fg": contrastText(background) }
          });
      return h(
        "li",
        { class: "tool-tile" },
        mark,
        h("span", { class: "tool-tile__name", text: skill.name })
      );
    })
  );
}
