/**
 * Screen 4 — Cozy developer room (the ABOUT house).
 *
 * Every object of interest is a real <button> hotspot positioned in % of the
 * fixed-ratio stage, so it stays aligned with the artwork at every size.
 * Hotspots open paper popups. Each popup has its own route (#room/<id>), so
 * the browser Back button closes it — the expected behaviour on phones.
 *
 * Phones: the stage keeps its composition and pans horizontally; a chip bar
 * lists every object for quick, reliable tapping.
 */
import { h } from "../utils/dom.js";
import { icon, hasIcon } from "../art/icons.js";
import { roomArt, sriLankaMapArt } from "../art/room-art.js";
import { ROOM } from "../config/room-layout.js";
import { go, href } from "../core/router.js";
import { setState } from "../core/state.js";
import { openPopup } from "../components/popup.js";
import { initTooltips } from "../components/tooltip.js";
import { createTimeline, experienceToItem, educationToItem } from "../components/timeline.js";
import { createToolGrid } from "../components/tool-grid.js";
import { createAvatar } from "../components/avatar.js";
import { createContactLinks } from "../components/contact-links.js";
import { artOrFallback } from "../utils/assets.js";
import * as content from "../services/portfolio-service.js";
import { formatDate, hasItems, pluralize } from "../utils/helpers.js";

/* ------------------------------------------------------------ popup panels */

function emptyState(title, text, action) {
  return h("div", { class: "empty-state" }, h("p", { class: "empty-state__title", text: title }), text ? h("p", { text }) : null, action ? h("p", { class: "empty-state__action" }, action) : null);
}

function moreLink(label, target) {
  return h("p", { class: "popup-more" }, h("a", { class: "btn btn--sm", href: target }, label, icon("arrowRight")));
}

const PANELS = {
  experience() {
    const experience = content.getExperience();
    if (!experience.length) {
      return emptyState("Experience details are on their way.", "Internship and work experience will appear here soon.");
    }
    return [createTimeline(experience.map((entry) => experienceToItem(entry, { compact: true }))), moreLink("Open the Experience page", "#experience")];
  },

  tools() {
    const skills = content.getBookshelfSkills();
    if (!skills.length) return emptyState("The bookshelf is being stocked.", "Tools and technologies will appear here soon.");
    return [h("p", { class: "popup-lead", text: content.getCopy().toolsIntro || "The tools and technologies on my shelf:" }), createToolGrid(skills, { label: "Tools I use" })];
  },

  journey() {
    const journey = content.getJourney();
    if (!journey.length) return emptyState("The map is still being drawn.", "");
    const map = h(
      "div",
      { class: "journey-map", attrs: { role: "img", "aria-label": "Map of Sri Lanka with numbered journey pins" } },
      sriLankaMapArt(),
      journey.map((entry, index) =>
        h("span", { class: ["journey-pin", `journey-pin--${entry.stage}`], style: { left: `${entry.pin.x}%`, top: `${entry.pin.y}%` }, attrs: { "aria-hidden": "true" }, text: String(index + 1) })
      ),
      h("span", { class: "journey-map__label", attrs: { "aria-hidden": "true" }, text: "SRI LANKA" })
    );
    const steps = h(
      "ol",
      { class: "journey-steps", attrs: { role: "list" } },
      journey.map((entry, index) =>
        h(
          "li",
          { class: ["journey-step", entry.stage === "current" && "is-current"] },
          h("span", { class: "journey-step__number", text: String(index + 1), attrs: { "aria-hidden": "true" } }),
          h(
            "div",
            {},
            h("p", { class: "timeline__period", text: uniqueLabels(stageLabel(entry.stage), entry.period) }),
            h("h3", { class: "journey-step__title", text: entry.title }),
            entry.place ? h("p", { class: "timeline__subtitle", text: entry.place }) : null,
            entry.description ? h("p", { text: entry.description }) : null
          )
        )
      )
    );
    return h("div", { class: "journey" }, map, steps);
  },

  about() {
    const profile = content.getProfile();
    const education = content.getEducation();
    return h(
      "div",
      { class: "stack popup-about" },
      h(
        "div",
        { class: "popup-about__head" },
        createAvatar({ size: "5.5rem" }),
        h("div", {}, h("p", { class: "popup-about__name", text: profile.name }), h("p", { class: "timeline__subtitle", text: [profile.role, profile.location.label].filter(Boolean).join(" · ") }))
      ),
      profile.bio ? h("p", { text: profile.bio }) : null,
      education.length ? h("div", {}, h("p", { class: "subheading", text: "Education" }), createTimeline(education.map(educationToItem), { headingLevel: 4, className: "timeline--compact" })) : null,
      hasItems(profile.interests) ? h("div", {}, h("p", { class: "subheading", text: "Interests" }), h("ul", { class: "tag-list", attrs: { role: "list" } }, profile.interests.map((item) => h("li", { class: "tag", text: item })))) : null,
      profile.direction ? h("div", {}, h("p", { class: "subheading", text: "Where I'm heading" }), h("p", { text: profile.direction })) : null,
      moreLink("See the full portfolio", href("basic", "about"))
    );
  },

  services() {
    const services = content.getServices();
    if (!services.length) return emptyState("The corkboard is empty for now.", "");
    const intro = content.getCopy().servicesIntro;
    return [
      intro ? h("p", { class: "popup-lead", text: intro }) : null,
      h(
        "ul",
        { class: "service-grid", attrs: { role: "list" } },
        services.map((service, index) =>
          h(
            "li",
            { class: "service-item", style: { "--service-tint": SERVICE_TINTS[index % SERVICE_TINTS.length] } },
            h("span", { class: "service-item__icon", attrs: { "aria-hidden": "true" } }, icon(hasIcon(service.icon) ? service.icon : "sparkle")),
            h(
              "div",
              { class: "service-item__text" },
              h("h3", { class: "service-item__title", text: service.title }),
              service.description ? h("p", { class: "service-item__desc", text: service.description }) : null,
              hasItems(service.skills) ? h("p", { class: "service-item__skills", text: service.skills.join(" · ") }) : null
            )
          )
        )
      )
    ];
  },

  testimonials() {
    const letters = content.getTestimonials();
    if (!letters.length) return emptyState("No letters in the tray yet.", "");
    return h(
      "div",
      { class: "letters" },
      letters.map((letter) =>
        h(
          "article",
          { class: "letter" },
          letter.paragraphs.map((text) => h("p", { text })),
          h("p", { class: "letter__name", text: letter.name }),
          [letter.role, letter.company].filter(Boolean).length ? h("p", { class: "letter__role", text: [letter.role, letter.company].filter(Boolean).join(", ") }) : null
        )
      )
    );
  },

  social() {
    const links = createContactLinks();
    if (!links) return emptyState("No links on the shelf yet.", "");
    return [h("p", { class: "popup-lead", text: "Each book on the shelf is a place you can find me:" }), links];
  },

  notes() {
    const notes = content.getNotes().slice(0, 5);
    if (!notes.length) return [emptyState("No notes published yet.", "Technical notes, tutorials and learning updates will be typed up here soon."), moreLink("Visit the Notes page", "#notes")];
    return [
      h(
        "ul",
        { class: "popup-notes", attrs: { role: "list" } },
        notes.map((note) =>
          h(
            "li",
            {},
            h(
              "a",
              { class: "popup-note", href: href("notes", note.slug) },
              h("span", { class: "popup-note__meta", text: [note.category, formatDate(note.publishDate), `${note.readingTime} min read`].filter(Boolean).join(" · ") }),
              h("span", { class: "popup-note__title", text: note.title }),
              note.description ? h("span", { class: "popup-note__text", text: note.description }) : null
            )
          )
        )
      ),
      moreLink(`All notes (${pluralize(content.getNotes().length, "note")})`, "#notes")
    ];
  },

  contact() {
    const links = createContactLinks();
    return [
      h("p", { class: "popup-lead", text: "Ring ring! Here's how to reach me:" }),
      links,
      h("p", { class: "popup-more" }, h("a", { class: "btn btn--primary btn--sm", href: "#contact" }, icon("send"), "Open the contact form"))
    ];
  }
};

/** Join labels, dropping empty and repeated ones ("Now · Now" → "Now"). */
function uniqueLabels(...labels) {
  return [...new Set(labels.filter(Boolean).map((label) => label.trim()))].join(" · ");
}

const SERVICE_TINTS = ["#F6E3B4", "#DCE8C4", "#D9E8F3", "#F5D9D2", "#E8DDF0", "#F3E0C7"];

function stageLabel(stage) {
  return { school: "School", university: "University", internship: "Internship", current: "Now" }[stage] ?? "";
}

/* ------------------------------------------------------------------ scene */

export default function createScene() {
  let popup = null; // { id, close }
  let pushedPopup = false;
  let viewport = null;

  const openHotspot = (id) => {
    const spot = ROOM.hotspots.find((item) => item.id === id);
    if (!spot) return;
    if (popup?.id === id) return;
    if (popup) popup.silent = true; // openPopup replaces it silently
    const builder = PANELS[spot.panel];
    const record = { id, silent: false };
    record.handle = openPopup({
      eyebrow: spot.label,
      title: spot.title,
      content: h("div", { class: "popup-content" }, builder ? builder() : null),
      onClose: () => {
        if (popup === record) popup = null;
        if (record.silent) return;
        // Closed by the visitor → leave #room/<id>.
        if (pushedPopup) {
          pushedPopup = false;
          history.back();
        } else {
          go("room", { replace: true });
        }
      }
    });
    popup = record;
  };

  const closePopup = () => {
    if (!popup) return;
    popup.silent = true;
    popup.handle.close("route");
    popup = null;
  };

  return {
    layout: "stage",
    title: (params) => {
      const spot = ROOM.hotspots.find((item) => item.id === params[0]);
      return spot ? `${spot.title} · Developer Room` : "Developer Room";
    },

    mount(root, { params, signal }) {
      root.classList.add("room");
      const assets = content.getAssets();

      const spots = ROOM.hotspots.filter((spot) => !spot.requires || content.hasContent(spot.requires));
      const hotspots = spots.map((spot) =>
        h("button", {
          class: "hotspot",
          type: "button",
          dataset: { hotspot: spot.id, tooltip: spot.tooltip },
          attrs: { "aria-label": `${spot.label}: ${spot.title}`, "aria-haspopup": "dialog" },
          style: { left: `${spot.x}%`, top: `${spot.y}%`, width: `${spot.w}%`, height: `${spot.h}%` }
        }, h("span", { class: "hotspot__ring", attrs: { "aria-hidden": "true" } }))
      );

      const stage = h(
        "div",
        { class: "room-stage", style: { aspectRatio: String(ROOM.aspectRatio) } },
        artOrFallback({ src: assets.room.background, alt: "", className: "room-stage__image", fallback: () => roomArt({ socialLabels: content.getSocialLabels() }) }),
        h("div", { class: "room-hotspots", attrs: { role: "group", "aria-label": "Objects in the room" } }, hotspots)
      );
      viewport = h("div", { class: "room-viewport" }, stage);

      const backLink = h("a", {
        class: "btn room-back",
        href: "#village",
        on: { click: () => setState({ village: { lastBuilding: "about", characterX: null } }) },
        signal
      }, icon("arrowLeft"), "Back to village");

      const header = h(
        "header",
        { class: "room-header" },
        backLink,
        h("div", { class: "room-title" },
          h("h1", { class: "room-title__heading", dataset: { sceneFocus: "" }, text: "Developer room" }),
          h("p", { class: "room-title__hint", text: "Explore the glowing objects" })
        )
      );

      const chips = h(
        "nav",
        { class: "room-chips", attrs: { "aria-label": "Room objects" } },
        h("ul", { attrs: { role: "list" } },
          spots.map((spot) => h("li", {}, h("button", { class: "chip", type: "button", dataset: { hotspot: spot.id }, attrs: { "aria-haspopup": "dialog" }, text: spot.title })))
        )
      );

      root.append(viewport, header, chips);

      // One delegated listener for hotspots + chips.
      root.addEventListener("click", (event) => {
        const trigger = event.target.closest?.("[data-hotspot]");
        if (!trigger) return;
        pushedPopup = true;
        go(`room/${trigger.dataset.hotspot}`);
      }, { signal });

      initTooltips(root, signal);

      // Phones: start the pan centred on the desk.
      const pan = viewport;
      requestAnimationFrame(() => {
        if (!pan.isConnected) return; // scene already left
        const overflow = pan.scrollWidth - pan.clientWidth;
        if (overflow > 0) pan.scrollLeft = stage.offsetWidth * 0.52 - pan.clientWidth / 2;
      });

      if (params[0]) {
        pushedPopup = false; // deep link: closing should replace, not go back out of the site
        requestAnimationFrame(() => openHotspot(params[0]));
      }
    },

    update(params) {
      if (params[0]) openHotspot(params[0]);
      else closePopup();
      return true;
    },

    unmount() {
      if (popup) {
        popup.silent = true;
        popup.handle.close("unmount", { silent: true });
        popup = null;
      }
      viewport = null;
    }
  };
}

