/**
 * Basic Mode — the conventional, scrollable portfolio.
 *
 * Sections: Hero · Work · A little about me (+ What I do / Tools I use) ·
 * Experience · Kind words · Achievements · Notes on tech · Let's talk.
 *
 * Style: white pages, bold Space Mono headings, white cards with a 2px ink
 * border and hard offset shadow, hairline dividers, a sky hero with pixel
 * clouds, and the developer mascot. Sections with no data are not rendered
 * (and drop out of the nav). Routes: #basic and #basic/<section>.
 */
import { h, svg, externalLink } from "../utils/dom.js";
import { imageWithFallback } from "../utils/assets.js";
import { icon } from "../art/icons.js";
import { pixelCloudArt } from "../art/village-art.js";
import { characterArt } from "../art/character-art.js";
import { createNavbar, mainNavLinks, resumeButton } from "../components/navbar.js";
import { createWorkCard } from "../components/project-card.js";
import { createContactForm } from "../components/contact-form.js";
import { createToolGrid } from "../components/tool-grid.js";
import { createCarousel } from "../components/carousel.js";
import { createBookshelf } from "../components/bookshelf.js";
import { createCornerMascot, createCardPerch } from "../components/mascot.js";
import { BASIC_SECTIONS } from "./basic-sections.js";
import { href } from "../core/router.js";
import * as content from "../services/portfolio-service.js";
import { formatDate, formatDuration, formatRange, hasItems } from "../utils/helpers.js";
import { prefersReducedMotion } from "../utils/animation.js";

/* ------------------------------------------------------------------ helpers */

/** "Kind words from colleagues" → ["Kind words from ", <mark>colleagues</mark>] */
function highlightTitle(title) {
  const words = title.trim().split(/\s+/);
  const last = words.pop();
  return [words.length ? `${words.join(" ")} ` : "", h("mark", { class: "b-hl", text: last })];
}

/** Dark ticker strip under the hero: role, location and skills from DATA. */
function tickerStrip() {
  const profile = content.getProfile();
  const items = [profile.role, profile.location.label, ...content.getBookshelfSkills().map((s) => s.name), "Village mode inside"].filter(Boolean);
  const run = () => items.flatMap((item) => [h("span", { text: item }), h("span", { class: "b-ticker__dot", attrs: { "aria-hidden": "true" }, text: "✦" })]);
  return h("div", { class: "b-ticker", attrs: { "aria-hidden": "true" } }, h("div", { class: "b-ticker__track" }, run(), run()));
}

function section(id, title, ...children) {
  return h(
    "section",
    { class: ["b-section", `b-section--${id}`, "reveal"], id: `basic-${id}`, attrs: { "aria-labelledby": `basic-${id}-title` } },
    h("div", { class: "container" }, h("h2", { class: "b-title", id: `basic-${id}-title` }, ...highlightTitle(title)), ...children)
  );
}

const arrowLink = (url, label, external = true) =>
  external
    ? externalLink(url, { class: "b-link" }, label, h("span", { attrs: { "aria-hidden": "true" }, text: " ↗" }))
    : h("a", { class: "b-link", href: url }, label, h("span", { attrs: { "aria-hidden": "true" }, text: " →" }));

/* ---------------------------------------------------------------- sections */

/** Profile photo for a Basic Mode surface, with the shared profile image as fallback. */
function heroPhoto(className, imageKey = "homeHeroImage") {
  const profile = content.getProfile();
  return h("div", { class: className },
    imageWithFallback({
      src: profile[imageKey] || profile.profileImage,
      alt: profile.profileImageAlt,
      lazy: false,
      fallback: () => h("div", { class: "studio-photo-placeholder", attrs: { role: "img", "aria-label": "Photo placeholder" } },
        svg('<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="44" r="22" fill="#C9D3DE"/><path d="M18 116 q4 -42 42 -42 q38 0 42 42z" fill="#C9D3DE"/></svg>'))
    })
  );
}

/** Hero — studio layout: heading + actions on the left, photo card collage on the right. */
function heroSection() {
  const profile = content.getProfile();
  const education = content.getEducation()[0];
  const intro = profile.shortBio || profile.tagline;
  const [first, ...rest] = profile.displayName.split(/\s+/);
  const fact = [profile.role, education && `at ${education.institution}`, profile.location.label].filter(Boolean).join(" · ");
  const skills = content.getBookshelfSkills().slice(0, 3);
  const social = content.getSocial();

  return h(
    "section",
    { class: "b-hero b-hero--studio", id: "basic-home", attrs: { "aria-labelledby": "basic-home-title" } },
    h("div", { class: "b-hero__sky", attrs: { "aria-hidden": "true" } },
      [{ top: 16, left: 4, v: 0, d: 70 }, { top: 10, left: 44, v: 2, d: 90 }, { top: 74, left: 8, v: 1, d: 80 }, { top: 82, left: 60, v: 2, d: 110 }].map((cloud) =>
        h("span", { class: "pixel-drift", style: { top: `${cloud.top}%`, left: `${cloud.left}%`, animationDuration: `${cloud.d}s` } }, pixelCloudArt(cloud.v)))
    ),
    h(
      "div",
      { class: "container studio" },
      h(
        "div",
        { class: "studio__text" },
        h("span", { class: "studio__blob", attrs: { "aria-hidden": "true" } }),
        h("h1", { class: "studio__title", id: "basic-home-title", dataset: { sceneFocus: "" } },
          "Hello, I'm ", h("em", { class: "studio__accent", text: first }), rest.length ? ` ${rest.join(" ")}` : "",
          svg('<svg class="studio__squiggle" viewBox="0 0 90 40" aria-hidden="true"><path d="M88 6 q-30 -6 -44 10 q-10 12 -26 14 M18 30 l10 -10 M18 30 l14 4" fill="none" stroke="#2B2B2B" stroke-width="2" stroke-linecap="round"/></svg>')
        ),
        intro ? h("p", { class: "studio__intro", text: intro }) : null,
        h("div", { class: "cluster studio__actions" },
          content.getProjects().length ? h("a", { class: "studio-btn studio-btn--yellow", href: href("basic", "work"), text: "View my work" }) : null,
          h("a", { class: "studio-btn", href: href("basic", "contact"), text: "Let's talk" })
        ),
        fact ? h("p", { class: "studio__fact" }, h("span", { class: "studio__star", attrs: { "aria-hidden": "true" }, text: "★" }), fact) : null,
        h("div", { class: "cluster studio__actions studio-social-actions" },
          social.github ? externalLink(social.github, { class: "studio-btn" }, icon("github"), "GitHub") : null,
          social.linkedin ? externalLink(social.linkedin, { class: "studio-btn studio-btn--yellow" }, icon("linkedin"), "LinkedIn") : null
        )
      ),
      h(
        "div",
        { class: "studio__art", attrs: { "aria-hidden": "true" } },
        h("span", { class: "studio-shape studio-shape--coral" }),
        h("span", { class: "studio-shape studio-shape--dark" }),
        h("span", { class: "studio-dot studio-dot--blue" }), h("span", { class: "studio-dot studio-dot--orange" }),
        h("span", { class: "studio-dot studio-dot--green" }), h("span", { class: "studio-dot studio-dot--yellow" }),
        h("div", { class: "studio-card studio-card--main" },
          heroPhoto("studio-card__photo"),
          h("p", { class: "studio-card__rec" }, h("span", { class: "studio-card__play", text: "▶" }), profile.availability || "Hello there!")
        ),
        skills.length
          ? h("div", { class: "studio-card studio-card--list" },
              skills.map((skill, index) => h("p", { class: ["studio-row", index === 0 && "is-on"] }, index === 0 ? h("span", { class: "studio-row__radio" }) : null, skill.name)))
          : null,
        h("div", { class: "studio-card studio-card--ask" },
          h("span", { class: "studio-card__x", text: "×" }),
          h("p", { class: "studio-card__q", text: "Quick question! Want to build something together?" }),
          h("span", { class: "studio-line" }), h("span", { class: "studio-line studio-line--short" }),
          h("span", { class: "studio-card__launch", text: "Let's talk" })
        )
      )
    )
  );
}

function workSection() {
  const projects = content.getProjects();
  if (!projects.length) return null;
  return section(
    "work",
    "Work",
    h("div", { class: "work-grid" }, projects.slice(0, 4).map((project, index) => createWorkCard(project, index))),
    h("p", { class: "work-more" }, h("a", { class: "b-btn", href: "#work" }, "View all works →"))
  );
}

export function aboutSection({ full = false } = {}) {
  const profile = content.getProfile();
  const education = content.getEducation()[0];
  const services = content.getServices();
  const skills = content.getBookshelfSkills();

  // Bio paragraphs; when no bio is written yet, state only known facts.
  const paragraphs = profile.bio
    ? profile.bio.split(/\n\s*\n/).map((text) => text.trim()).filter(Boolean)
    : [[profile.role, profile.location.label && `based in ${profile.location.label}`].filter(Boolean).join(" ") + (education ? `, studying at ${education.institution}.` : ".")];
  if (profile.direction) paragraphs.push(profile.direction);
  if (hasItems(profile.interests)) paragraphs.push(`Interests: ${profile.interests.join(", ")}.`);

  const portrait = heroPhoto("about-photo", "aboutSectionImage");
  const text = full ? paragraphs : paragraphs.slice(0, 2);

  return section(
    "about",
    full ? "About me" : "A little about me",
    h("div", { class: "about-grid" }, portrait, h("div", { class: "about-text" }, text.map((line) => h("p", { text: line })),
      full ? null : h("p", {}, h("a", { class: "b-btn", href: "#about", text: "More about me →" }))
    )),
    full && (services.length || skills.length)
      ? h(
          "div",
          { class: "about-columns" },
          services.length ? h("div", {}, h("h3", { class: "b-subtitle", text: "What I do" }), h("p", { class: "about-services", text: services.map((service) => service.title).join(" · ") })) : null,
          skills.length ? h("div", {}, h("h3", { class: "b-subtitle", text: "Tools I use" }), createToolGrid(skills, { label: "Tools I use" })) : null
        )
      : null
  );
}

/** Shared info card (experience + education). */
function mediaRow(media) {
  if (!hasItems(media)) return null;
  return h("div", { class: "exp-media" },
    h("p", { class: "exp-card__label", text: "Media" }),
    h("ul", { class: "exp-media__list", attrs: { role: "list" } },
      media.map((item) => h("li", {},
        item.image
          ? h("a", { class: "exp-media__thumb", href: item.url || item.image, attrs: { target: "_blank", rel: "noopener noreferrer", "aria-label": `${item.title || "Media"} (opens in a new tab)` } },
              h("img", { src: item.image, alt: item.title || "", attrs: { loading: "lazy" } }),
              item.title ? h("span", { text: item.title }) : null)
          : externalLink(item.url, { class: "exp-media__link" }, "🔗 ", item.title || "View")
      ))
    )
  );
}

function infoCard({ period, title, subtitle, text, bullets, tags, tagLabel, logo, media }) {
  return h(
    "article",
    { class: "b-card exp-card" },
    h("div", { class: "exp-card__head" },
      logo ? h("img", { class: "exp-card__logo", src: logo.src, alt: logo.alt || "", attrs: { loading: "lazy" } }) : null,
      h("div", {},
        period ? h("p", { class: "exp-card__period", text: period }) : null,
        h("h3", { class: "exp-card__title", text: title }),
        subtitle ? h("p", { class: "exp-card__sub", text: subtitle }) : null
      )
    ),
    text ? h("p", { class: "exp-card__text", text }) : null,
    hasItems(bullets) ? h("ul", { class: "exp-card__list" }, bullets.map((item) => h("li", { text: item }))) : null,
    hasItems(tags) ? h("div", {}, h("p", { class: "exp-card__label", text: tagLabel }), h("ul", { class: "tag-list", attrs: { role: "list" } }, tags.map((tag) => h("li", { class: "tag", text: tag })))) : null,
    mediaRow(media)
  );
}

/** Experience — home preview (latest 2 + button) or the full page. */
export function experienceSection({ full = false } = {}) {
  const experience = content.getExperience();
  const cards = experience.map((entry) => {
    const duration = formatDuration(entry.startDate, entry.endDate, entry.current);
    const bullets = [...entry.responsibilities, ...entry.achievements];
    return infoCard({
      period: [formatRange(entry.startDate, entry.endDate, entry.current), duration].filter(Boolean).join(" · "),
      title: entry.title || entry.company,
      subtitle: [entry.title ? entry.company : "", entry.employmentType, entry.workArrangement, entry.location].filter(Boolean).join(" · "),
      text: entry.description,
      bullets: full ? bullets : bullets.slice(0, 3),
      tags: [...new Set([...entry.skills, ...entry.technologies])],
      tagLabel: "Skills",
      logo: entry.logo,
      media: full ? entry.media : entry.media.slice(0, 3)
    });
  });
  const body = cards.length
    ? h("div", { class: "exp-grid" }, full ? cards : cards.slice(0, 2))
    : h("div", { class: "empty-state" }, h("p", { class: "empty-state__title", text: "Experience details are on their way." }));
  return section(
    "experience",
    "Experience",
    body,
    !full && cards.length ? h("p", { class: "work-more" }, h("a", { class: "b-btn", href: "#experience", text: "View all experience →" })) : null
  );
}

/** Education — home preview (latest 2 + button) or the full page. */
export function educationSection({ full = false } = {}) {
  const education = content.getEducation();
  if (!education.length) return null;
  const cards = education.map((entry) =>
    infoCard({
      period: entry.period,
      title: entry.institution,
      subtitle: [entry.qualification, entry.field].filter(Boolean).join(" · ") + (entry.grade ? ` · ${entry.grade}` : ""),
      text: entry.description,
      bullets: full ? entry.highlights : entry.highlights.slice(0, 3),
      tags: entry.knowledge,
      tagLabel: "Skills",
      logo: entry.logo,
      media: full ? entry.media : entry.media.slice(0, 3)
    })
  );
  return section(
    "education",
    "Education",
    h("div", { class: "exp-grid" }, full ? cards : cards.slice(0, 2)),
    full ? null : h("p", { class: "work-more" }, h("a", { class: "b-btn", href: "#education", text: "View all education →" }))
  );
}

function kindWordsSection(signal) {
  const letters = content.getTestimonials();
  if (!letters.length) return null;
  const cards = letters.map((letter) =>
    h(
      "article",
      { class: "b-card quote-card" },
      letter.sample ? h("span", { class: "quote-card__sample", text: "Sample" }) : null,
      h("h3", { class: "quote-card__name", text: letter.name }),
      [letter.role, letter.company].filter(Boolean).length ? h("p", { class: "quote-card__role", text: [letter.role, letter.company].filter(Boolean).join(" · ") }) : null,
      letter.paragraphs.map((text) => h("p", { class: "quote-card__text", text }))
    )
  );
  return section("kind-words", "Kind words from colleagues", createCarousel({ items: cards, label: "Testimonials", signal }));
}

const MEDALS = { 1: "🥇", 2: "🥈", 3: "🥉", 0: "🏅" };

function awardCard(item, full) {
  const people = item.solo
    ? "Individual"
    : [item.teamName && `Team ${item.teamName}`, item.members.length ? item.members.join(", ") : ""].filter(Boolean).join(" — ");
  return h(
    "article",
    { class: ["b-card", "award-card", `award-card--tier${item.tier}`] },
    h("div", { class: "award-card__head" },
      h("span", { class: "award-card__medal", attrs: { "aria-hidden": "true" }, text: MEDALS[item.tier] }),
      h("div", {},
        item.place ? h("p", { class: "award-card__place", text: item.place }) : null,
        h("h3", { class: "exp-card__title", text: item.title }),
        [item.issuer, formatDate(item.date)].filter(Boolean).length ? h("p", { class: "exp-card__sub", text: [item.issuer, formatDate(item.date)].filter(Boolean).join(" · ") }) : null
      )
    ),
    h("p", { class: "award-card__people" }, h("strong", { text: item.solo ? "Participation: " : "Team: " }), people),
    item.description ? h("p", { class: "exp-card__text", text: item.description }) : null,
    hasItems(item.skills) ? h("div", {}, h("p", { class: "exp-card__label", text: "Skills" }), h("ul", { class: "tag-list", attrs: { role: "list" } }, item.skills.map((tag) => h("li", { class: "tag", text: tag })))) : null,
    mediaRow(full ? item.media : item.media.slice(0, 3)),
    item.url ? arrowLink(item.url, "View") : null
  );
}

/** Achievements & Certifications — home preview (latest 3 + button) or the full page. */
export function achievementsSection({ full = false } = {}) {
  const items = content.getAchievements();
  if (!items.length && !full) return null;
  const certificates = full ? content.getCertificates() : [];
  return section(
    "achievements",
    "Achievements & Certifications",
    items.length
      ? h("div", { class: "exp-grid" }, (full ? items : items.slice(0, 3)).map((item) => awardCard(item, full)))
      : h("div", { class: "empty-state" }, h("p", { class: "empty-state__title", text: "Achievements and certifications are on their way." })),
    certificates.length
      ? h("div", { class: "basic-certificates" }, h("h3", { class: "b-subtitle", text: "Certificates" }),
          h("div", { class: "exp-grid" }, certificates.map((item) => h("article", { class: "b-card exp-card" },
            h("h3", { class: "exp-card__title", text: item.title }),
            [item.issuer, formatDate(item.date)].filter(Boolean).length ? h("p", { class: "exp-card__sub", text: [item.issuer, formatDate(item.date)].filter(Boolean).join(" · ") }) : null,
            item.url ? arrowLink(item.url, "View credential") : null))))
      : null,
    !full && items.length ? h("p", { class: "work-more" }, h("a", { class: "b-btn", href: "#achievements", text: "View all achievements →" })) : null
  );
}

function notesSection(signal) {
  const notes = content.getNotes();
  if (!notes.length) return null;
  const cards = notes.map((note) =>
    h(
      "article",
      { class: "b-card note-tile quote-card" },
      note.sample ? h("span", { class: "quote-card__sample", text: "Sample" }) : null,
      note.category ? h("p", { class: "note-tile__cat", text: note.category }) : null,
      h("h3", { class: "note-tile__title", text: note.title }),
      note.description ? h("p", { class: "note-tile__text", text: note.description }) : null,
      note.externalUrl ? arrowLink(note.externalUrl, /medium\.com/i.test(note.externalUrl) ? "Read on Medium" : "Read article") : arrowLink(href("notes", note.slug), "Read note", false)
    )
  );
  return section(
    "notes",
    "Notes on tech",
    createCarousel({ items: cards, label: "Notes on tech", signal }),
    h("p", { class: "work-more" }, h("a", { class: "b-btn", href: "#notes", text: "View all notes →" }))
  );
}

export function contactSection(signal, { full = false } = {}) {
  const shelf = createBookshelf();
  const lead = h("p", { class: "talk-lead", text: full
    ? "Have a project, an internship or just a question? Send me a note — or pick a book from the shelf."
    : "Have a project, an internship or just a question? I'd love to hear from you — send me a note." });
  return section(
    "contact",
    "Let's talk.",
    full
      ? h("div", { class: "talk-grid" }, lead, h("div", { class: "b-card talk-form" }, createContactForm({ signal })))
      : h("div", { class: "talk-grid talk-grid--preview" },
          h("div", { class: "talk-copy" }, lead, h("p", {}, h("a", { class: "b-btn", href: "#contact", text: "Contact me →" }))),
          h("figure", { class: "dev-comic" },
            h("img", {
              src: "assets/images/home/being-a-developer.webp",
              alt: "Comic: Being a software developer — what people think versus what it really is",
              attrs: { width: 1080, height: 1350, loading: "lazy", decoding: "async" }
            }))),
    full ? shelf : null
  );
}

/** Nav actions: CV download button + Basic/Village toggle. */
function navActions() {
  const items = [];
  const downloadCv = resumeButton({ className: "btn btn--sm b-navbtn", label: "Download CV" });
  if (downloadCv) items.push(downloadCv);
  items.push(
    h("div", { class: "mode-toggle", attrs: { role: "group", "aria-label": "Portfolio mode" } },
      h("a", { class: "mode-toggle__opt is-active", href: "#basic", attrs: { "aria-current": "page" }, text: "Basic" }),
      h("a", { class: "mode-toggle__opt", href: "#village", text: "Village" })
    )
  );
  return items;
}

/** Basic Mode navbar: Home · Work · About · Education · Contact (separate pages). */
export function createBasicNav(current, signal) {
  const navbar = createNavbar({
    variant: "basic",
    brand: { label: content.getSite().siteLabel, href: "#basic" },
    links: mainNavLinks(current),
    label: "Main",
    actions: navActions,
    signal
  });
  navbar.classList.add("navbar--fixed", "b-nav");
  return navbar;
}

/* ------------------------------------------------------------------- scene */

export default function createScene() {
  let root = null;
  const observers = [];

  const scrollToSection = (id, { instant = false } = {}) => {
    const target = root?.querySelector(`#basic-${id}`);
    if (!target) return;
    const behavior = instant || prefersReducedMotion() ? "auto" : "smooth";
    if (id === "home") window.scrollTo({ top: 0, behavior });
    else target.scrollIntoView({ behavior, block: "start" });
    const heading = target.querySelector("h1, h2");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  };

  return {
    layout: "page",
    title: () => "Portfolio",

    mount(element, { params, signal }) {
      root = element;
      root.classList.add("basic-mode");

      const sections = [
        heroSection(),
        workSection(),
        aboutSection(),
        experienceSection(),
        educationSection(),
        achievementsSection(),
        kindWordsSection(signal),
        notesSection(signal),
        contactSection(signal)
      ].filter(Boolean);

      const navbar = createBasicNav("basic", signal);

      const main = h("div", { class: "basic-mode__content" }, sections[0], tickerStrip(), sections.slice(1));
      root.append(navbar, main);

      // Sections fade / slide up as they enter
      const revealObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        }
      }, { rootMargin: "0px 0px -10% 0px" });
      root.querySelectorAll(".reveal").forEach((node) => revealObserver.observe(node));
      observers.push(revealObserver);


      if (params[0]) requestAnimationFrame(() => scrollToSection(params[0], { instant: true }));
    },

    update(params) {
      scrollToSection(params[0] ?? "home");
      return true;
    },

    unmount() {
      observers.forEach((observer) => observer.disconnect());
      root = null;
    }
  };
}
