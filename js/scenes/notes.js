/**
 * Screen 7 — Notes (technical notes, tutorials, learning updates…).
 *
 * #notes         → list with category filter
 * #notes/<slug>  → article detail
 * Notes come from DATA; drafts are never shown. Note content is rendered from
 * typed blocks as text nodes (no HTML parsing), so it is injection-safe.
 */
import { h } from "../utils/dom.js";
import { icon } from "../art/icons.js";
import { href } from "../core/router.js";
import { createPageNavbar, createPageHeader, createBackLink } from "../components/page-chrome.js";
import { imageWithFallback } from "../utils/assets.js";
import { getNote, getNoteCategories, getNotes } from "../services/portfolio-service.js";
import { formatDate, hasItems } from "../utils/helpers.js";

function noteMeta(note) {
  const parts = [
    note.publishDate && h("span", {}, icon("calendar"), h("time", { attrs: { datetime: note.publishDate }, text: formatDate(note.publishDate) })),
    h("span", {}, icon("clock"), `${note.readingTime} min read`)
  ].filter(Boolean);
  return h("p", { class: "note-meta" }, parts);
}

function noteCard(note) {
  return h(
    "article",
    { class: "note-card", dataset: { category: note.category } },
    note.cover
      ? h("div", { class: "media-frame", style: { "--media-ratio": "16 / 8" } }, imageWithFallback({ src: note.cover.src, alt: note.cover.alt, fallback: () => h("div", { class: "media-fallback", text: note.category || "Note" }) }))
      : null,
    h(
      "div",
      { class: "note-card__body" },
      note.sample ? h("span", { class: "quote-card__sample", text: "Sample" }) : null,
      note.category ? h("p", { class: "note-card__category", text: note.category }) : null,
      h("h2", { class: "note-card__title" }, h("a", { href: href("notes", note.slug), text: note.title })),
      note.description ? h("p", { class: "note-card__text", text: note.description }) : null,
      noteMeta(note),
      hasItems(note.tags) ? h("ul", { class: "tag-list", attrs: { role: "list", "aria-label": "Tags" } }, note.tags.map((tag) => h("li", { class: "tag", text: `#${tag}` }))) : null,
      h("a", { class: "btn btn--sm", href: href("notes", note.slug) }, "Read note", icon("arrowRight"))
    )
  );
}

function renderBlock(block) {
  switch (block.type) {
    case "h2":
      return h("h2", { text: block.text });
    case "h3":
      return h("h3", { text: block.text });
    case "list":
      return h("ul", {}, block.items.map((item) => h("li", { text: item })));
    case "code":
      return h("pre", { class: "note-code", attrs: { tabindex: "0", "aria-label": block.lang ? `${block.lang} code` : "Code" } }, h("code", { text: block.code }));
    case "quote":
      return h("blockquote", { text: block.text });
    case "image":
      return block.src
        ? h("figure", {}, h("div", { class: "media-frame", style: { "--media-ratio": "auto" } }, imageWithFallback({ src: block.src, alt: block.alt, fallback: () => h("div", { class: "media-fallback", text: "Image unavailable" }) })), block.caption ? h("figcaption", { text: block.caption }) : null)
        : null;
    default:
      return block.text ? h("p", { text: block.text }) : null;
  }
}

export default function createScene() {
  let root = null;
  let body = null;
  let signal = null;

  const renderList = () => {
    const notes = getNotes();
    const categories = getNoteCategories();
    let activeCategory = "all";

    const grid = h("div", { class: "notes-grid" });
    const status = h("p", { class: "visually-hidden", attrs: { "aria-live": "polite" } });
    const paint = () => {
      const visible = activeCategory === "all" ? notes : notes.filter((note) => note.category === activeCategory);
      grid.replaceChildren(...visible.map(noteCard));
      status.textContent = `${visible.length} note${visible.length === 1 ? "" : "s"} shown`;
    };

    const filters =
      categories.length > 1
        ? h(
            "div",
            { class: "cluster notes-filters", attrs: { role: "group", "aria-label": "Filter notes by category" } },
            ["all", ...categories].map((category) =>
              h("button", {
                class: "chip",
                type: "button",
                dataset: { category },
                attrs: { "aria-pressed": String(category === "all") },
                text: category === "all" ? "All" : category
              })
            )
          )
        : null;

    filters?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-category]");
      if (!button) return;
      activeCategory = button.dataset.category;
      filters.querySelectorAll("[data-category]").forEach((chip) => chip.setAttribute("aria-pressed", String(chip === button)));
      paint();
    }, { signal });

    if (notes.length) paint();

    body.replaceChildren(
      createPageHeader({
        eyebrow: "The typewriter",
        title: "Notes on Tech",
        lead: "Technical notes, tutorials, learning updates, development stories and research thoughts.",
        illustration: "notes"
      }),
      h(
        "div",
        { class: "container section" },
        notes.length
          ? [filters, status, grid]
          : h("div", { class: "empty-state" },
              h("p", { class: "empty-state__title", text: "No notes published yet." }),
              h("p", { text: "Technical notes, tutorials and learning updates will appear here soon." })
            )
      )
    );
  };

  const renderDetail = (note) => {
    body.replaceChildren(
      h(
        "article",
        { class: "note-article container container--reading", attrs: { "aria-labelledby": "note-title" } },
        h(
          "header",
          { class: "note-article__header stack" },
          createBackLink({ href: "#notes", label: "All notes" }),
          note.category ? h("p", { class: "page-header__eyebrow", text: note.sample ? `${note.category} · Sample` : note.category }) : null,
          h("h1", { class: "note-article__title", id: "note-title", dataset: { sceneFocus: "" }, text: note.title }),
          note.description ? h("p", { class: "page-header__lead", text: note.description }) : null,
          noteMeta(note),
          hasItems(note.tags) ? h("ul", { class: "tag-list", attrs: { role: "list", "aria-label": "Tags" } }, note.tags.map((tag) => h("li", { class: "tag", text: `#${tag}` }))) : null
        ),
        note.cover ? h("div", { class: "media-frame note-article__cover" }, imageWithFallback({ src: note.cover.src, alt: note.cover.alt, lazy: false, fallback: () => h("div", { class: "media-fallback", text: note.category || "Note" }) })) : null,
        h("div", { class: "note-content" }, note.content.map(renderBlock)),
        h("footer", { class: "note-article__footer" }, h("a", { class: "btn", href: "#notes" }, icon("arrowLeft"), "Back to all notes"))
      )
    );
  };

  const show = (slug) => {
    const note = slug ? getNote(slug) : null;
    if (note) renderDetail(note);
    else renderList();
    window.scrollTo(0, 0);
  };

  return {
    layout: "page",
    title: (params) => getNote(params[0])?.title ?? "Notes",

    mount(element, { params, signal: sceneSignal }) {
      root = element;
      signal = sceneSignal;
      root.classList.add("notes-page");
      body = h("div", { class: "notes-body" });
      root.append(createPageNavbar({ current: "notes", signal }), body);
      show(params[0]);
    },

    update(params) {
      show(params[0]);
      root?.querySelector("h1")?.focus({ preventScroll: true });
      return true;
    },

    unmount() {
      root = null;
      body = null;
    }
  };
}
