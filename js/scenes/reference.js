import { h } from "../utils/dom.js";
import { icon } from "../art/icons.js";
import { createPageNavbar, createPageHeader, createBackLink } from "../components/page-chrome.js";
import { notify } from "../components/notification.js";
import { getReference } from "../services/portfolio-service.js";

const PUBLIC_FIELDS = [
  ["Full name", "fullName"],
  ["Mobile number", "mobileNumber"],
  ["Personal email", "personalEmail"],
  ["University email", "universityEmail"],
  ["University of Bedfordshire email", "bedfordshireEmail"],
  ["Nationality", "nationality"],
  ["Degree", "degree"],
  ["Degree-awarding university", "degreeAwardingUniversity"],
  ["Institution", "institution"],
  ["Company / organization", "company"],
  ["Job title", "jobTitle"]
];

function copyButton(entries) {
  const text = entries.map(([label, value]) => `${label}: ${value}`).join("\n");
  return h("button", {
    class: "btn",
    type: "button",
    on: {
      click: async () => {
        try {
          await navigator.clipboard.writeText(text);
          notify("Personal and professional details copied.", { type: "success" });
        } catch (error) {
          console.error("Could not copy reference details:", error);
          notify("Could not copy automatically. Please select and copy the details.", { type: "error" });
        }
      }
    }
  }, icon("copy"), "Copy personal & professional details");
}

function detailsCard(entries) {
  return h(
    "section",
    { class: "reference-card", attrs: { "aria-labelledby": "reference-personal-title" } },
    h("h2", { class: "reference-card__title", id: "reference-personal-title", text: "Personal & Professional Details" }),
    entries.length
      ? h(
          "dl",
          { class: "reference-card__list" },
          entries.map(([label, value]) =>
            h("div", { class: "reference-detail" },
              h("dt", { text: label }),
              h("dd", { text: value })
            )
          )
        )
      : h("p", { text: "Reference details are not available yet." }),
    entries.length ? copyButton(entries) : null
  );
}

export default function createScene() {
  let root = null;
  let signal = null;

  const render = () => {
    const reference = getReference();
    const entries = PUBLIC_FIELDS.map(([label, key]) => [label, reference[key]]).filter(([, value]) => value);

    root.replaceChildren(
      createPageNavbar({ current: "reference", signal }),
      createPageHeader({
        eyebrow: "Professional information",
        title: "Reference",
        lead: "Personal, education and professional details for reference requests.",
        back: createBackLink({ href: "#basic", label: "Back to portfolio" })
      }),
      h("div", { class: "container reference-content" },
        h("div", { class: "reference-grid" }, detailsCard(entries))
      )
    );
  };

  return {
    layout: "page",
    title: () => "Reference",
    mount(element, { signal: sceneSignal }) {
      root = element;
      signal = sceneSignal;
      root.classList.add("reference-page");
      render();
    },
    update() {
      render();
      root?.querySelector("h1")?.focus({ preventScroll: true });
      return true;
    },
    unmount() {
      root = null;
      signal = null;
    }
  };
}
