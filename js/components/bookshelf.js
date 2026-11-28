/**
 * "Let's talk" bookshelf: colourful standing books, each one a link to a
 * configured profile (GitHub, LinkedIn, Gmail, Medium, Website), with potted
 * plants on both ends. Books slide up on hover/focus. Only configured links
 * become books; returns null when there are none.
 */
import { h, svg } from "../utils/dom.js";
import { getSocial } from "../services/portfolio-service.js";

const BOOKS = [
  { key: "github", label: "GitHub", color: "#2B2B2B", text: "#FFFFFF" },
  { key: "linkedin", label: "LinkedIn", color: "#2C64B6", text: "#FFFFFF" },
  { key: "email", label: "Gmail", color: "#D1493B", text: "#FFFFFF" },
  { key: "medium", label: "Medium", color: "#3A3A3A", text: "#FFFFFF" },
  { key: "website", label: "Website", color: "#3E8E8A", text: "#FFFFFF" }
];

function plant(kind) {
  return svg(kind === "hanging"
    ? `<svg class="shelf-plant shelf-plant--hanging" viewBox="0 0 90 150" aria-hidden="true">
        <path d="M22 44 h46 l-6 34 h-34z" fill="#EADBC3"/><rect x="18" y="38" width="54" height="10" rx="3" fill="#F3E7D3"/>
        <circle cx="38" cy="58" r="2.4" fill="#C8693E"/><circle cx="52" cy="58" r="2.4" fill="#C8693E"/>
        <g fill="#5E8B3E">
          <ellipse cx="30" cy="34" rx="12" ry="8" transform="rotate(-30 30 34)"/><ellipse cx="58" cy="30" rx="13" ry="8" transform="rotate(25 58 30)"/>
          <ellipse cx="44" cy="24" rx="10" ry="7" fill="#7FA845"/>
        </g>
        <path d="M24 70 q-10 30 -2 70 M66 72 q8 24 2 56" fill="none" stroke="#4F7F34" stroke-width="2.4"/>
        <g fill="#6E9A3C">${[[20, 86], [26, 104], [18, 122], [24, 138], [70, 92], [64, 110], [72, 124]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="5" transform="rotate(${i % 2 ? 30 : -30} ${x} ${y})"/>`).join("")}</g>
      </svg>`
    : `<svg class="shelf-plant" viewBox="0 0 80 90" aria-hidden="true">
        <path d="M16 50 h48 l-6 38 h-36z" fill="#C8693E"/><rect x="12" y="44" width="56" height="10" rx="3" fill="#D97B4A"/>
        <path d="M40 58 l3 6 l-6 0z" fill="#FFF1D6"/>
        <g fill="#5E8B3E"><circle cx="28" cy="30" r="11"/><circle cx="52" cy="28" r="12"/><circle cx="40" cy="18" r="10" fill="#7FA845"/><circle cx="20" cy="42" r="8"/><circle cx="60" cy="42" r="8" fill="#7FA845"/></g>
      </svg>`);
}

export function createBookshelf() {
  const social = getSocial();
  const books = BOOKS.filter((book) => social[book.key]).map((book, index) => {
    const href = book.key === "email" ? `mailto:${social.email}` : social[book.key];
    const external = book.key !== "email";
    return h(
      "a",
      {
        class: "book",
        href,
        style: { "--book": book.color, "--book-text": book.text, "--book-h": `${118 + ((index * 17) % 30)}px` },
        attrs: {
          "aria-label": `${book.label}${external ? " (opens in a new tab)" : ""}`,
          target: external ? "_blank" : null,
          rel: external ? "noopener noreferrer" : null
        }
      },
      h("span", { class: "book__bands", attrs: { "aria-hidden": "true" } }),
      h("span", { class: "book__title", text: book.label })
    );
  });
  if (!books.length) return null;
  return h(
    "div",
    { class: "bookshelf" },
    h("div", { class: "bookshelf__items" }, plant("hanging"), h("nav", { class: "bookshelf__books", attrs: { "aria-label": "Find me online" } }, books), plant("pot")),
    h("div", { class: "bookshelf__board", attrs: { "aria-hidden": "true" } })
  );
}
