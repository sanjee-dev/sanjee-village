/**
 * Screen 3 — Project case studies (the WORK house).
 *
 * #work          → first project (featured order)
 * #work/<slug>   → a specific project; switching projects re-renders in place
 *
 * Desktop: sticky table of contents on the left, long-form content right.
 * The active section gets a left-border indicator (IntersectionObserver).
 * Phones: the TOC becomes a horizontally scrollable chip bar.
 * Only sections that have content are rendered and listed.
 */
import { h } from "../utils/dom.js";
import { icon } from "../art/icons.js";
import { href, go } from "../core/router.js";
import { createPageNavbar, createBackLink, createPageHeader } from "../components/page-chrome.js";
import { projectCover, projectLinks, projectMeta, techTags, createWorkCard } from "../components/project-card.js";
import { imageWithFallback } from "../utils/assets.js";
import { getProject, getProjects, projectSections } from "../services/portfolio-service.js";
import { prefersReducedMotion } from "../utils/animation.js";
import { hasItems } from "../utils/helpers.js";

function bulletList(items, className = "detail-list") {
  return h("ul", { class: className }, items.map((text) => h("li", { text })));
}

function architectureDiagram(layers) {
  if (!hasItems(layers)) return null;
  return h(
    "ol",
    { class: "arch-diagram", attrs: { role: "list", "aria-label": "Architecture layers" } },
    layers.map((layer, index) =>
      h(
        "li",
        { class: "arch-diagram__layer" },
        h("span", { class: "arch-diagram__name", text: layer.name }),
        layer.detail ? h("span", { class: "arch-diagram__detail", text: layer.detail }) : null,
        index < layers.length - 1 ? h("span", { class: "arch-diagram__link", attrs: { "aria-hidden": "true" } }) : null
      )
    )
  );
}

function screenshots(project) {
  if (!hasItems(project.screenshots)) return null;
  return h(
    "div",
    { class: "case-gallery" },
    project.screenshots.map((shot) =>
      h(
        "figure",
        { class: "case-gallery__item" },
        h("div", { class: "media-frame" }, imageWithFallback({ src: shot.src, alt: shot.alt || `${project.name} screenshot`, fallback: () => h("div", { class: "media-fallback", text: "Screenshot unavailable" }) })),
        shot.caption ? h("figcaption", { text: shot.caption }) : null
      )
    )
  );
}

function sectionBody(id, project) {
  switch (id) {
    case "overview":
      return [project.description ? h("p", { text: project.description }) : null, screenshots(project)];
    case "problem":
      return h("p", { text: project.problem });
    case "tech-stack":
      return techTags(project.techStack, { accent: true });
    case "architecture":
      return [project.architecture.summary ? h("p", { text: project.architecture.summary }) : null, architectureDiagram(project.architecture.layers)];
    case "features":
      return bulletList(project.features, "check-list");
    case "challenges":
      return bulletList(project.challenges);
    case "learnings":
      return bulletList(project.learnings);
    default:
      return null;
  }
}

function renderProject(project, signal) {
  const sections = projectSections(project);
  const projects = getProjects();
  const index = projects.findIndex((item) => item.slug === project.slug);
  const previous = projects[index - 1];
  const next = projects[index + 1];
  const hasDetail = sections.some((section) => section.id !== "overview" && section.id !== "tech-stack") || project.description;

  const toc = h(
    "nav",
    { class: "case-toc", attrs: { "aria-label": "Case study sections" } },
    h("p", { class: "case-toc__title", text: "Contents" }),
    h("ol", { class: "case-toc__list", attrs: { role: "list" } },
      sections.map((section) => h("li", {}, h("a", { class: "case-toc__link", href: href("work", project.slug), dataset: { section: section.id }, text: section.label })))
    )
  );

  const article = h(
    "article",
    { class: "case-article", attrs: { "aria-labelledby": "case-title" } },
    h(
      "header",
      { class: "case-article__header stack" },
      projectMeta(project),
      h("h1", { class: "case-article__title", id: "case-title", dataset: { sceneFocus: "" }, text: project.name }),
      project.summary ? h("p", { class: "case-article__lead", text: project.summary }) : null,
      projectLinks(project, { size: "" }),
      projectCover(project, { lazy: false })
    ),
    sections.map((section) =>
      h(
        "section",
        { class: "case-section", id: `case-${section.id}`, dataset: { section: section.id }, attrs: { "aria-labelledby": `case-${section.id}-title` } },
        h("h2", { class: "case-section__title", id: `case-${section.id}-title`, text: section.label }),
        h("div", { class: "case-section__body stack" }, sectionBody(section.id, project))
      )
    ),
    hasDetail
      ? null
      : h("div", { class: "empty-state" }, h("p", { class: "empty-state__title", text: "Full case study coming soon." }), h("p", { text: "The detailed write-up for this project is still being prepared." })),
    h(
      "nav",
      { class: "case-pager", attrs: { "aria-label": "More projects" } },
      previous ? h("a", { class: "case-pager__link", href: href("work", previous.slug) }, icon("arrowLeft"), h("span", {}, h("small", { text: "Previous" }), previous.name)) : h("span"),
      next ? h("a", { class: "case-pager__link case-pager__link--next", href: href("work", next.slug) }, h("span", {}, h("small", { text: "Next" }), next.name), icon("arrowRight")) : h("span")
    )
  );

  // TOC links scroll instead of routing.
  toc.addEventListener("click", (event) => {
    const link = event.target.closest("[data-section]");
    if (!link) return;
    event.preventDefault();
    const target = article.querySelector(`#case-${link.dataset.section}`);
    target?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    target?.querySelector("h2")?.setAttribute("tabindex", "-1");
    target?.querySelector("h2")?.focus({ preventScroll: true });
  }, { signal });

  return { toc, article, sections };
}

/** All works grid with All / Mobile apps / Web apps filter buttons. */
function worksIndex(projects, signal) {
  if (!projects.length) return h("div", { class: "empty-state" }, h("p", { class: "empty-state__title", text: "Projects are on their way." }));
  const filters = [
    { id: "all", label: "All", count: projects.length },
    { id: "mobile", label: "Mobile apps", count: projects.filter((p) => p.types.includes("mobile")).length },
    { id: "web", label: "Web apps", count: projects.filter((p) => p.types.includes("web")).length }
  ];
  const grid = h("div", { class: "work-grid" });
  const status = h("p", { class: "visually-hidden", attrs: { "aria-live": "polite" } });
  const paint = (id) => {
    const list = id === "all" ? projects : projects.filter((p) => p.types.includes(id));
    grid.replaceChildren(...(list.length
      ? list.map((project, index) => createWorkCard(project, index))
      : [h("div", { class: "empty-state" }, h("p", { class: "empty-state__title", text: "No projects in this category yet." }))]));
    status.textContent = `${list.length} project${list.length === 1 ? "" : "s"} shown`;
  };
  const bar = h("div", { class: "works-filter", attrs: { role: "group", "aria-label": "Filter projects" } },
    filters.map((f) => h("button", { class: "works-filter__btn", type: "button", dataset: { filter: f.id }, attrs: { "aria-pressed": String(f.id === "all") } },
      f.label, h("span", { class: "works-filter__count", text: String(f.count) })))
  );
  bar.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    bar.querySelectorAll("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    paint(button.dataset.filter);
  }, { signal });
  paint("all");
  return [bar, status, grid];
}

export default function createScene() {
  let root = null;
  let layout = null;
  let observer = null;
  let renderController = null;
  let parentSignal = null;
  let currentSlug = null;
  let mode = "detail";

  const show = (slug) => {
    const project = (slug && getProject(slug)) || getProjects()[0];
    observer?.disconnect();
    renderController?.abort();
    renderController = new AbortController();
    parentSignal.addEventListener("abort", () => renderController.abort(), { once: true });

    if (!project) {
      layout.replaceChildren(h("div", { class: "empty-state" }, h("p", { class: "empty-state__title", text: "Projects are on their way." })));
      return null;
    }

    switcher.querySelectorAll("a").forEach((link) => {
      if (link.dataset.slug === project.slug) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });

    currentSlug = project.slug;
    const { toc, article } = renderProject(project, renderController.signal);
    layout.replaceChildren(h("aside", { class: "case-layout__toc" }, toc), article);

    const links = new Map(Array.from(toc.querySelectorAll("[data-section]"), (link) => [link.dataset.section, link]));
    const setActive = (id) => {
      for (const [key, link] of links) {
        if (key === id) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
      const active = links.get(id);
      if (active && toc.scrollWidth > toc.clientWidth) {
        const list = active.closest("ol");
        list.scrollTo({ left: active.offsetLeft - 16, behavior: "auto" });
      }
    };
    observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.dataset.section);
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    article.querySelectorAll(".case-section").forEach((section) => observer.observe(section));
    const first = toc.querySelector("[data-section]");
    if (first) setActive(first.dataset.section);
    return project;
  };

  let switcher = null;

  return {
    layout: "page",
    title: (params) => {
      if (!params[0]) return "All works";
      const project = (params[0] && getProject(params[0])) || getProjects()[0];
      return project ? `${project.name} · Work` : "Work";
    },

    mount(element, { params, signal }) {
      // #work → the All works index page
      if (!params[0]) {
        mode = "index";
        element.classList.add("works-page");
        const projects = getProjects();
        element.append(
          createPageNavbar({ current: "work", signal }),
          createPageHeader({ eyebrow: "Work", title: "All works", lead: "Projects and case studies — pick one to read the full story.", illustration: "work" }),
          h("div", { class: "container works-page__body" }, worksIndex(projects, signal))
        );
        return;
      }
      mode = "detail";
      root = element;
      parentSignal = signal;
      root.classList.add("case-study");

      switcher = h(
        "nav",
        { class: "case-switcher", attrs: { "aria-label": "Projects" } },
        h("ul", { attrs: { role: "list" } },
          getProjects().map((project) => h("li", {}, h("a", { class: "chip", href: href("work", project.slug), dataset: { slug: project.slug }, text: project.name })))
        )
      );

      layout = h("div", { class: "case-layout container" });

      root.append(
        createPageNavbar({ current: "work", signal }),
        h("div", { class: "case-top container" }, createBackLink(), h("p", { class: "page-header__eyebrow", text: "Work · Case studies" }), switcher),
        layout
      );

      const project = show(params[0]);
      // Normalise #work → #work/<first-slug> without adding a history entry.
      void project;
    },

    update(params) {
      // switching between the index and a case study needs a fresh mount
      if (!params[0] || mode === "index") return false;
      if (params[0] && params[0] === currentSlug) return true; // e.g. #work → #work/<slug> normalisation
      show(params[0]);
      window.scrollTo({ top: 0, behavior: "auto" });
      root?.querySelector("#case-title")?.focus({ preventScroll: true });
      return true;
    },

    unmount() {
      observer?.disconnect();
      renderController?.abort();
      root = null;
    }
  };
}
