/**
 * Timeline component + adapters for experience and education records.
 * Used by the Experience screen, the room laptop/map popups and Basic Mode.
 */
import { h } from "../utils/dom.js";
import { techTags } from "./project-card.js";
import { formatDuration, formatRange, hasItems } from "../utils/helpers.js";

/**
 * items: [{ id, period, duration, title, subtitle, meta: [string], body: Node|null, current }]
 */
export function createTimeline(items, { headingLevel = 3, className = "" } = {}) {
  return h(
    "ol",
    { class: ["timeline", className], attrs: { role: "list" } },
    items.map((item) =>
      h(
        "li",
        { class: ["timeline__item", item.current && "is-current"], id: item.id ? `tl-${item.id}` : null },
        h("span", { class: "timeline__marker", attrs: { "aria-hidden": "true" } }),
        item.period || item.duration
          ? h("p", { class: "timeline__period" }, [item.period, item.duration && `· ${item.duration}`].filter(Boolean).join(" "))
          : null,
        h(`h${headingLevel}`, { class: "timeline__title", text: item.title }),
        item.subtitle ? h("p", { class: "timeline__subtitle", text: item.subtitle }) : null,
        hasItems(item.meta) ? h("p", { class: "timeline__meta", text: item.meta.join(" · ") }) : null,
        item.body ? h("div", { class: "timeline__body stack" }, item.body) : null
      )
    )
  );
}

function list(title, items) {
  if (!hasItems(items)) return null;
  return h("div", {}, h("p", { class: "subheading", text: title }), h("ul", { class: "detail-list" }, items.map((text) => h("li", { text }))));
}

/** Full detail body for an experience entry. */
export function experienceDetails(entry, { compact = false } = {}) {
  const parts = [
    entry.description ? h("p", { text: entry.description }) : null,
    list("Responsibilities", entry.responsibilities),
    list("Achievements", entry.achievements),
    hasItems(entry.technologies) ? h("div", {}, h("p", { class: "subheading", text: "Technologies" }), techTags(entry.technologies)) : null,
    !compact && hasItems(entry.skills) ? h("div", {}, h("p", { class: "subheading", text: "Skills" }), techTags(entry.skills, { accent: true })) : null
  ].filter(Boolean);
  return parts.length ? parts : null;
}

export function experienceToItem(entry, options = {}) {
  return {
    id: entry.id,
    period: formatRange(entry.startDate, entry.endDate, entry.current),
    duration: formatDuration(entry.startDate, entry.endDate, entry.current),
    title: entry.title || entry.company,
    subtitle: entry.title ? entry.company : "",
    meta: [entry.employmentType, entry.location, entry.workArrangement].filter(Boolean),
    body: experienceDetails(entry, options),
    current: entry.current
  };
}

export function educationToItem(entry) {
  const body = [
    entry.grade ? h("p", { text: `Grade: ${entry.grade}` }) : null,
    entry.description ? h("p", { text: entry.description }) : null,
    hasItems(entry.knowledge) ? h("div", {}, h("p", { class: "subheading", text: "Knowledge gained" }), techTags(entry.knowledge, { accent: true })) : null,
    list("Activities", entry.highlights)
  ].filter(Boolean);
  return {
    id: entry.id,
    period: entry.period,
    duration: "",
    title: entry.qualification || entry.institution,
    subtitle: [entry.qualification ? entry.institution : "", entry.field].filter(Boolean).join(" · "),
    meta: [entry.location].filter(Boolean),
    body: body.length ? body : null,
    current: entry.current
  };
}
