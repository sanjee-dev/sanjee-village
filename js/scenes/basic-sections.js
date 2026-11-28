/**
 * Basic Mode section ids/labels (shared by the router guard and Basic Mode).
 * `nav: true` sections appear in the top navigation when they have content.
 */
export const BASIC_SECTIONS = Object.freeze([
  Object.freeze({ id: "home", label: "Home", nav: false }),
  Object.freeze({ id: "work", label: "Work", nav: true }),
  Object.freeze({ id: "about", label: "About", nav: true }),
  Object.freeze({ id: "experience", label: "Experience", nav: true }),
  Object.freeze({ id: "kind-words", label: "Kind words", nav: false }),
  Object.freeze({ id: "achievements", label: "Achievements", nav: false }),
  Object.freeze({ id: "notes", label: "Notes", nav: true }),
  Object.freeze({ id: "contact", label: "Contact", nav: true })
]);
