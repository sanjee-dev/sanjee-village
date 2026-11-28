/**
 * Reusable project rendering: card, cover (with illustrated fallback) and
 * external link buttons. Used by Basic Mode and the Work case-study index.
 */
import { h, svg, externalLink } from "../utils/dom.js";
import { icon } from "../art/icons.js";
import { imageWithFallback } from "../utils/assets.js";
import { href } from "../core/router.js";
import { colorFor, formatDate, initials, hasItems } from "../utils/helpers.js";

const STATUS_LABEL = { completed: "Completed", "in-progress": "In progress", archived: "Archived" };

/** Illustrated placeholder cover: a little blueprint board with initials. */
export function projectCoverFallback(project) {
  const color = colorFor(project.name);
  const text = initials(project.name) || "•";
  return h(
    "div",
    { class: "media-fallback project-cover-fallback", attrs: { role: "img", "aria-label": `${project.name} (illustration placeholder)` } },
    svg(`<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="320" height="200" fill="#FFF4DC"/>
      <g stroke="#7F9BB5" stroke-width="1" opacity=".45">${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 20} 0 V200"/>`).join("")}${Array.from({ length: 10 }, (_, i) => `<path d="M0 ${i * 20} H320"/>`).join("")}</g>
      <rect x="94" y="38" width="132" height="96" rx="8" fill="${color}" stroke="#2B2B2B" stroke-width="3"/>
      <rect x="94" y="38" width="132" height="18" rx="4" fill="#2B2B2B" opacity=".18"/>
      <circle cx="106" cy="47" r="3.5" fill="#FFF4DC"/><circle cx="117" cy="47" r="3.5" fill="#FFF4DC"/>
      <path d="M126 160 h68 M160 134 v26" stroke="#2B2B2B" stroke-width="3" stroke-linecap="round"/>
    </svg>`),
    h("span", { class: "project-cover-fallback__text", text })
  );
}

export function projectCover(project, { lazy = true } = {}) {
  return h(
    "div",
    { class: "media-frame" },
    imageWithFallback({
      src: project.cover?.src,
      alt: project.cover?.alt || `${project.name} preview`,
      lazy,
      fallback: () => projectCoverFallback(project)
    })
  );
}

/** GitHub / Live Demo buttons — only for valid links. Returns null if none. */
export function projectLinks(project, { size = "btn--sm" } = {}) {
  const buttons = [
    project.links.github &&
      externalLink(project.links.github, { class: ["btn", size], attrs: { "aria-label": `${project.name} source code on GitHub (opens in a new tab)` } }, icon("code"), "GitHub"),
    project.links.demo &&
      externalLink(project.links.demo, { class: ["btn", "btn--green", size], attrs: { "aria-label": `${project.name} live demo (opens in a new tab)` } }, icon("external"), "Live demo")
  ].filter(Boolean);
  return buttons.length ? h("div", { class: "cluster" }, buttons) : null;
}

export function projectMeta(project) {
  const items = [
    project.category && h("span", { text: project.category }),
    project.status && h("span", { class: ["status-badge", project.status === "in-progress" && "status-badge--progress"], text: STATUS_LABEL[project.status] }),
    project.completedDate && h("span", { text: formatDate(project.completedDate) })
  ].filter(Boolean);
  return items.length ? h("div", { class: "project-card__meta" }, items) : null;
}

export function techTags(list, { accent = false } = {}) {
  if (!hasItems(list)) return null;
  return h("ul", { class: "tag-list", attrs: { role: "list", "aria-label": "Technologies" } }, list.map((item) => h("li", { class: ["tag", accent && "tag--accent"], text: item })));
}

/* ------------------------------------------------------------ work cards */

const THUMB_COLORS = ["#6A3DF0", "#FF7A1A", "#3E8E8A", "#D1493B", "#2C64B6"];

/** Generic UI mock (phones for mobile projects, a browser + panels otherwise). */
function uiMock(project, color) {
  const mobile = /mobile|android|flutter|ios/i.test(`${project.category} ${project.techStack.join(" ")}`);
  if (mobile) {
    const phone = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
      <rect width="70" height="140" rx="12" fill="#1F1F24"/><rect x="5" y="6" width="60" height="128" rx="8" fill="#FFFFFF"/>
      <rect x="12" y="16" width="30" height="5" rx="2" fill="#2B2B2B"/><rect x="12" y="28" width="46" height="16" rx="4" fill="${color}"/>
      <rect x="12" y="50" width="21" height="21" rx="4" fill="#EDEAF7"/><rect x="37" y="50" width="21" height="21" rx="4" fill="#FCE7D6"/>
      <rect x="12" y="76" width="46" height="6" rx="3" fill="#E5E5EA"/><rect x="12" y="88" width="36" height="6" rx="3" fill="#E5E5EA"/>
      <rect x="12" y="104" width="46" height="18" rx="5" fill="#F2F2F5"/></g>`;
    return `${phone(95, 30, 0.95)}${phone(160, 18, 1.05)}${phone(232, 30, 0.95)}`;
  }
  return `<g transform="translate(60 26)">
    <rect width="200" height="128" rx="8" fill="#FFFFFF"/><rect width="200" height="18" rx="8" fill="#F1F1F4"/>
    <circle cx="12" cy="9" r="3" fill="#FF6B5E"/><circle cx="22" cy="9" r="3" fill="#FFC64F"/><circle cx="32" cy="9" r="3" fill="#4CC76B"/>
    <rect x="12" y="28" width="60" height="88" rx="5" fill="#F4F2FB"/>
    <rect x="82" y="28" width="106" height="40" rx="5" fill="${color}" opacity=".85"/>
    <rect x="82" y="76" width="50" height="40" rx="5" fill="#FCE7D6"/><rect x="138" y="76" width="50" height="40" rx="5" fill="#E3F1FB"/>
  </g>
  <g transform="translate(232 92)"><rect width="56" height="70" rx="6" fill="#FFFFFF"/><rect x="8" y="10" width="40" height="22" rx="4" fill="#EDEAF7"/><rect x="8" y="40" width="30" height="5" rx="2" fill="#2B2B2B"/><rect x="8" y="52" width="40" height="8" rx="4" fill="${color}"/></g>`;
}

export function workThumb(project, index) {
  const color = THUMB_COLORS[index % THUMB_COLORS.length];
  const fallback = () =>
    h("div", { class: "work-thumb__art", attrs: { role: "img", "aria-label": `${project.name} illustration` } },
      svg(`<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${uiMock(project, color)}</svg>`));
  return h(
    "div",
    { class: "work-thumb", style: { "--thumb": color } },
    imageWithFallback({ src: project.cover?.src, alt: project.cover?.alt || `${project.name} preview`, fallback })
  );
}

/** One-line description: summary, else the tech stack, else the category. */
export function oneLiner(project) {
  return project.summary || project.techStack.join(" · ") || project.category || "";
}

/** Big colourful work card (Basic Mode "Work" grid). The whole card is the link. */
/** Short description for a card: summary → first sentence of description → placeholder. */
function cardDescription(project) {
  if (project.summary) return project.summary;
  if (project.description) {
    const first = project.description.split(/(?<=[.!?])\s/)[0];
    return first.length > 160 ? `${first.slice(0, 157)}…` : first;
  }
  return "Short description coming soon.";
}

/** A link button when the URL exists, otherwise a clearly disabled "soon" chip. */
function workLink(url, label, iconName, extra, projectName) {
  if (url) {
    return externalLink(url, { class: ["btn", "btn--sm", extra], attrs: { "aria-label": `${projectName} ${label} (opens in a new tab)` } }, icon(iconName), label);
  }
  return h("span", { class: ["btn", "btn--sm", "work-card__soon"], attrs: { "aria-disabled": "true", title: `${label} link coming soon` } }, icon(iconName), `${label} · soon`);
}

/** Work card: thumbnail, title, short description, tech line, GitHub + Live demo buttons. */
export function createWorkCard(project, index) {
  return h(
    "article",
    { class: "work-card" },
    h(
      "a",
      { class: "work-card__main", href: href("work", project.slug), attrs: { "aria-label": `${project.name} — read the case study` } },
      workThumb(project, index),
      h("span", { class: "work-card__body" },
        h("span", { class: "work-card__title", text: project.name }),
        h("span", { class: "work-card__desc", text: cardDescription(project) }),
        project.techStack.length ? h("span", { class: "work-card__text", text: project.techStack.join(" · ") }) : null
      )
    ),
    h("div", { class: "work-card__links cluster" },
      workLink(project.links.github, "GitHub", "code", "", project.name),
      workLink(project.links.demo, "Live demo", "external", "btn--green", project.name)
    )
  );
}

/**
 * @param {object} project normalised project
 * @param {{ headingLevel?: number }} options
 */
export function createProjectCard(project, { headingLevel = 3 } = {}) {
  const caseStudyHref = href("work", project.slug);
  return h(
    "article",
    { class: "project-card", attrs: { "aria-labelledby": `project-${project.slug}` } },
    projectCover(project),
    h(
      "div",
      { class: "project-card__body" },
      projectMeta(project),
      h(`h${headingLevel}`, { class: "project-card__title", id: `project-${project.slug}` },
        h("a", { href: caseStudyHref, class: "project-card__link", text: project.name })
      ),
      project.summary ? h("p", { class: "project-card__summary", text: project.summary }) : null,
      techTags(project.techStack),
      h(
        "div",
        { class: "project-card__actions cluster" },
        h("a", { class: "btn btn--sm btn--primary", href: caseStudyHref, attrs: { "aria-label": `Read the ${project.name} case study` } }, "Case study", icon("arrowRight")),
        projectLinks(project)
      )
    )
  );
}
