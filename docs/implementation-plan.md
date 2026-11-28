# Phase 1 — Implementation Plan

Status: **Phases 1–7 implemented and browser-tested** (2026-11-21). Remaining: the owner's real content in `js/config/data.js`.
Date: 2026-11-21
Workspace inspected: `d:\Village` is empty (no files, assets, or git repo) — nothing to preserve or reuse.

---

## 1. Project root

`d:\Village` **is** the `portfolio/` root from the brief (no extra nested folder).

## 2. Final folder structure

Baseline from the brief, plus additions marked `+` (each justified in §2.1).

```text
d:\Village\
├── index.html
├── README.md
├── .nojekyll                          + GitHub Pages: serve files as-is
│
├── assets/
│   ├── images/
│   │   ├── village/  (village-bg.png, sky.png, mountains.png, trees.png, houses/)
│   │   ├── room/     (room-bg.png, desk.png, bookshelf.png, objects/)
│   │   ├── character/(character.png, character-spritesheet.png)
│   │   ├── profile/
│   │   ├── projects/
│   │   ├── notes/                     + note cover images
│   │   └── icons/
│   ├── audio/        (village-ambient.mp3 — optional)
│   ├── documents/                     + resume.pdf (DATA already points here)
│   └── fonts/
│
├── css/
│   ├── main.css                       imports everything in cascade order
│   ├── variables.css                  design tokens
│   ├── reset.css
│   ├── layout.css                     app shell, scene containers, stage
│   ├── components.css                 buttons, cards, navbar, popup, tooltip, toast, form
│   ├── animations.css                 shared keyframes + reduced-motion overrides
│   ├── responsive.css                 cross-cutting breakpoint adjustments
│   ├── scenes/
│   │   ├── intro.css
│   │   ├── village.css
│   │   ├── room.css
│   │   ├── case-study.css
│   │   ├── experience.css             + Screen 5
│   │   ├── notes.css                  + Screen 7
│   │   └── contact.css                + Screen 6
│   └── modes/
│       └── basic-mode.css
│
├── js/
│   ├── app.js                         bootstrap: register scenes, start router
│   ├── config/
│   │   ├── data.js                    THE single DATA object (all personal content)
│   │   ├── world.js                   + village layout: world size, building positions, speeds, ranges
│   │   └── room-layout.js             + room hotspot positions/sizes (% of stage)
│   ├── core/
│   │   ├── router.js                  hash routing, params, invalid-route fallback
│   │   ├── state.js                   small store: get / set / subscribe
│   │   ├── scene-manager.js           mount/unmount lifecycle + transitions
│   │   ├── accessibility.js           focus trap, focus restore, reduced-motion, live region
│   │   ├── loop.js                    + single rAF loop, pauses on hidden tab
│   │   └── audio.js                   + optional ambient audio + mute state
│   ├── services/                      + required by §20
│   │   ├── portfolio-service.js       read-only access to DATA (swap for API later)
│   │   └── contact-service.js         submission interface (not-configured / endpoint)
│   ├── game/
│   │   ├── character.js               character view: sprite/SVG, facing, walk/idle state
│   │   ├── movement.js                velocity, acceleration, bounds
│   │   ├── input.js                   + keyboard, hold buttons, tap-to-walk (pointer events)
│   │   ├── collision.js               world bounds + solid obstacles (fences/signposts)
│   │   ├── interaction.js             proximity detection, prompt bubble, E/tap to enter
│   │   └── environment.js             parallax layers, camera, ambient (clouds/birds/trees)
│   ├── art/                           + inline SVG illustrations (fallbacks for PNG artwork)
│   │   ├── village-art.js
│   │   ├── room-art.js
│   │   ├── character-art.js
│   │   └── icons.js                   UI icons + tool monogram tiles
│   ├── scenes/
│   │   ├── intro.js                   #home
│   │   ├── village.js                 #village
│   │   ├── room.js                    #room, #room/<hotspot>
│   │   ├── case-study.js              #work, #work/<project-slug>
│   │   ├── experience.js              + #experience (Screen 5)
│   │   ├── notes.js                   + #notes, #notes/<note-slug> (Screen 7)
│   │   ├── contact.js                 #contact
│   │   └── basic-mode.js              #basic, #basic/<section>
│   ├── components/
│   │   ├── navbar.js                  intro / village / basic variants + mobile menu
│   │   ├── modal.js                   generic accessible dialog (focus trap, Esc, backdrop)
│   │   ├── popup.js                   paper-style tilted popup built on modal.js
│   │   ├── tooltip.js                 hover + focus tooltips (event delegation)
│   │   ├── notification.js            toasts (aria-live)
│   │   ├── project-card.js            shared by Basic Mode + Work index
│   │   ├── timeline.js                + shared by Experience screen, Map popup, Basic Mode
│   │   └── contact-form.js            + shared by Contact screen + Basic Mode contact section
│   └── utils/
│       ├── dom.js                     safe element builder h(), qs, delegation helper
│       ├── animation.js               easing, lerp, clamp, reduced-motion-aware transitions
│       ├── validation.js              email/required/length validators + URL check
│       ├── helpers.js                 dates, durations, slugify, reading time
│       └── assets.js                  + "use image if present, else SVG fallback" loader
│
└── docs/
    ├── customization.md
    └── implementation-plan.md         this file
```

### 2.1 Why each addition exists

| Addition | Reason |
|---|---|
| `config/world.js`, `config/room-layout.js` | Building and hotspot positions are scene layout, not personal content. Keeps DATA clean and lets the artwork change without touching game code. |
| `core/loop.js` | One rAF loop shared by the scene that needs it. Prevents duplicate loops and handles tab-hidden pausing in one place (§15). |
| `core/audio.js` | Ambient audio + mute toggle as an isolated, optional module (§7). |
| `services/*` | Required by §20 (future backend / CMS). |
| `game/input.js` | Separates *where input comes from* (keys, touch, tap) from *how the character moves* (movement.js). |
| `art/*` | §18: artwork is inline SVG at first and stays replaceable. Scene code asks `utils/assets.js` for an asset. If a PNG path is configured and loads, the PNG is used. Otherwise the SVG fallback is used. |
| `scenes/experience.js`, `scenes/notes.js` + CSS | Screens 5 and 7 have no files in the baseline. |
| `components/timeline.js`, `components/contact-form.js` | Each is used in 2–3 places, so this avoids duplicated code (§19). |
| `assets/documents/`, `assets/images/notes/` | Paths referenced by DATA (resume, note covers). |

---

## 3. Application architecture

```text
index.html ──> js/app.js
                 │ registers scenes, mounts persistent UI (toast region, audio)
                 ▼
            core/router.js ── hashchange/popstate ──> parse "#scene/param"
                 │                                    invalid → #home (+ toast)
                 ▼
         core/scene-manager.js
           1. current.unmount()   → AbortController aborts all listeners,
                                    loop.stop(), DOM removed
           2. transition (fade; instant under reduced motion)
           3. next.mount(container, params, ctx)
           4. focus scene heading, update document.title
                 │
   ┌─────────────┼──────────────────────────────┐
   ▼             ▼                              ▼
 scenes/*    components/*                 game/* (village only)
   │  read content only through              input → movement → collision
   ▼                                         → character view + environment camera
 services/portfolio-service.js ──> config/data.js (DATA)
 services/contact-service.js   ──> DATA.contactForm.endpoint (optional)
                 ▲
           core/state.js  (scene, previousScene, village.characterX,
                           audio.muted, reducedMotion, activeDialog)
```

**Scene contract.** Every scene module exports the same shape:

```js
export default {
  id: 'village',
  title: 'Village',
  mount(root, params, ctx) { /* build DOM, attach listeners with ctx.signal */ },
  unmount() { /* stop loop, release resources */ }
};
```

`ctx.signal` is an `AbortSignal`. All `addEventListener` calls pass `{ signal }`, so a scene cannot leak listeners.

**Rules (§19):**
- Game modules never import DATA.
- Scenes never touch `location.hash` directly; they call `router.go()`.
- Components receive data as arguments.
- Everything is rendered with `h()` / `textContent`. `innerHTML` is used only for trusted internal SVG art, never for DATA strings, so content stays injection-safe.

---

## 4. Routing

| Route | Scene | Notes |
|---|---|---|
| `#home` (or empty) | intro | default |
| `#village` | village | restores last character X from state |
| `#room` | room | ABOUT house |
| `#room/<hotspot>` | room + popup | Back button closes the popup (expected on mobile) |
| `#work` | case-study | project switcher; opens first featured project |
| `#work/<slug>` | case-study | deep link to one project |
| `#experience` | experience | EXPERIENCE house |
| `#notes` / `#notes/<slug>` | notes | list / article detail |
| `#contact` | contact | CONTACT house or room phone |
| `#basic` / `#basic/<section>` | basic-mode | section links scroll smoothly and don't clash with hash routing |

Unknown routes, slugs, or hotspots fall back to the nearest valid parent (e.g. `#work/unknown` → `#work`) and show a toast. They never break the app.

"Back" buttons inside houses return to `#village`, with the character standing at that house's door.

---

## 5. Scene organization and screen mapping

| Screen (brief §) | Scene | Key pieces |
|---|---|---|
| 1 Intro (§6) | `intro.js` | navbar (Home, About, Experience, Notes, Contact, Resume); "Hello, I'm {name}"; tagline; Basic and Village mode cards; "Curious about the illustrated version?" + "Switch to village"; idle character at bottom-right; drifting cream clouds |
| 2 Village (§7) | `village.js` | sky, clouds, 2–3 mountain layers, hills, trees, grass + flowers, fences, signposts, 4 houses (WORK, ABOUT, EXPERIENCE, CONTACT); top-left `{siteLabel}`; top-right Home, Contact, Notes, Resume, Back to Basic; mute toggle; birds |
| 3 Case studies (§8) | `case-study.js` | back arrow; sticky TOC (IntersectionObserver marks the active section with a left border); sections Overview → What I Learned; GitHub/Demo buttons only when the URL is valid |
| 4 Room (§9) | `room.js` | all listed objects; hotspots: laptop → Experience, bookshelf → Tools, map → Journey, window → About me, corkboard → What I Do, notebook/typewriter → Notes, **phone → Contact** (§11 mentions a room mailbox/phone); "Back to village" at top-left |
| 5 Experience (§10) | `experience.js` | timeline; "Present" for current roles; duration shown only when both dates exist |
| 6 Contact (§11) | `contact.js` | email, LinkedIn, GitHub, website (each hidden if empty) + validated form |
| 7 Notes (§12) | `notes.js` | filter by category/tag; drafts hidden; reading time computed if missing; article view |
| Basic Mode (§13) | `basic-mode.js` | Hero, About, Skills, Projects, Experience, Education, Achievements, Contact; sticky nav + mobile menu; resume; "Switch to Village" always visible |

Decorative room objects (mug, duck, plants, chair, monitors) are **not** focusable and don't look clickable. This follows rule 12: no fake buttons.

---

## 6. Village game design

**Coordinate system.** The world uses fixed units: `WORLD_H = 1000`, `WORLD_W ≈ 4800`, with the ground line at y = 820. Every position in `world.js` is in world units.

**Scale.** `scale = min(stageH / 1000, stageW / MIN_VISIBLE_W)`, where `MIN_VISIBLE_W ≈ 900`.
- Landscape screens are height-bound.
- Narrow portrait phones still show at least about 900 units of world, so a whole house plus its surroundings fits on screen.
- The world is anchored to the bottom. Any extra height is filled by the sky layer.
- Artwork is never stretched (uniform scale only).

**Loop** (rAF via `core/loop.js`, fixed `dt` clamp):
`input → movement (accel/decel, max speed) → collision (world bounds, fences) → interaction (nearest building within range) → render`

Render touches only `transform` on the character and about 5 parallax layers. Values are cached, so DOM writes happen only when they change.

**Parallax factors:** sky 0.05, mountains 0.15, hills 0.35, trees 0.6, ground/houses 1.0.

**Camera:** follows the character with lerp smoothing and is clamped to the world edges.

**Character:** inline SVG by default, with CSS walk-cycle (legs/arms bob) and idle (breathing/blink). If `DATA.assets.character.spritesheet` is set, the code switches to sprite frames via `background-position` steps. The character flips by facing direction.

**Controls:**
- Desktop: ← → / A D to walk; E / Enter to enter.
- Mobile: two large hold-to-walk buttons (◀ ▶) at bottom-left, plus tap-to-walk anywhere on the ground. When in range, an **Enter** button appears at bottom-right.
- Houses are tappable when in range.
- `touch-action: none` and `overscroll-behavior: none` on the stage prevent page scroll and pull-to-refresh during play.

**Interaction:** a building is active when `|charX − doorX| < range`. When active:
- a prompt bubble appears: "Press E / Tap to enter" (the text adapts to the input type)
- the building gets a warm outline glow
- the prompt is announced through an aria-live region

Outside the range, E does nothing.

**Accessibility:** the houses are also real `<button>`s in an off-canvas "Go to…" list for keyboard and screen-reader users. This is a skip path; the game is not replaced.

**Ambient:**
- clouds: CSS drift
- trees: CSS sway (transform-origin at the base)
- birds: 3–4 SVG birds with CSS flap + flight path

All of this pauses when the tab is hidden and is reduced or static under `prefers-reduced-motion`.

---

## 7. Developer room design

- **Stage:** a fixed 16:10 composition, positioned with %-based hotspots from `room-layout.js`, so the art and hotspots scale together.
- **Desktop/tablet:** the stage fits the viewport.
- **Mobile portrait:** the stage fills the height and **pans horizontally**. Drag/swipe and the native scroll container both work, with snap points per object area. It opens centred on the desk. The composition is preserved, not squashed.
- **Mobile object chips:** a "Room objects" bar at the bottom lists every hotspot as a chip, so all of them are discoverable and tappable. Tap targets are at least 44×44 px.
- **Hotspots:** `<button>` elements with an aria-label, a subtle pulsing outline (static under reduced motion), and a tooltip on hover/focus.
- **Popup** (`popup.js` on top of `modal.js`): paper background, thin ink border, soft shadow, radius, about 1° tilt, fade + scale in. It traps focus, closes on Escape / backdrop / close button, returns focus to the hotspot, and is scrollable within `90dvh`.

---

## 8. Centralized DATA configuration (`js/config/data.js`)

Conventions:
- Dates are `"YYYY-MM"` or `"YYYY-MM-DD"`.
- `""` / `[]` / `null` means *not provided*: the field, section, or button is hidden.
- `id` and `slug` are kebab-case.

```js
export const DATA = {
  site: {
    title: "Sanjeev V — Portfolio",
    siteLabel: "sanjee.dev",            // village top-left "yourname.dev" (confirm)
    description: "",
    lang: "en"
  },

  profile: {
    name: "Sanjeev Vijayaratnam",
    displayName: "Sanjeev V",
    role: "Computer Science Undergraduate",
    location: { city: "", country: "Sri Lanka" },
    tagline: "IT student & software engineer. Pick your path into my world.",
    bio: "",                            // long bio (Window popup, Basic About)
    shortBio: "",                       // one-liner for cards
    interests: [],                      // ["..."]
    direction: "",                      // professional direction statement
    profileImage: "assets/images/profile/profile.png",
    profileImageAlt: "Portrait of Sanjeev Vijayaratnam",
    resume: ""                          // "assets/documents/resume.pdf" — Resume buttons hidden while empty
  },

  social: {
    email: "",
    facebook: "",
    instagram: "",
    linkedin: "",
    github: "",
    website: "https://sanjee.co"
  },

  education: [
    // { id, institution, qualification, field, location,
    //   startDate, endDate, current, grade, description, highlights: [] }
  ],

  experience: [
    // { id, company, companyUrl, logo, title, employmentType /* Internship | Full-time | ... */,
    //   location, workArrangement /* On-site | Hybrid | Remote */,
    //   startDate, endDate, current,
    //   description, responsibilities: [], achievements: [],
    //   technologies: [], skills: [] }
  ],

  skills: [
    // { id: "javascript", name: "JavaScript", category: "Languages" | "Frameworks" |
    //   "Databases" | "Tools" | "Design" | "Platforms", onBookshelf: true }
    // No proficiency levels or percentages (they would be invented).
  ],

  services: [
    // { id: "web", title: "Web Development", description: "", icon: "globe", skills: ["javascript"] }
    // Corkboard cards: Web Development, Backend & APIs, Databases,
    // Mobile Applications, UI Design, Cloud & Deployment
  ],

  journey: [
    // Map timeline. Entries reference existing records so content isn't duplicated:
    // { id, stage: "school" | "university" | "internship" | "current",
    //   ref: { type: "education" | "experience", id } | null,
    //   title, place, period, description,   // used only when ref is null
    //   pin: { x: 0..100, y: 0..100 } }      // position on the Sri Lanka map
  ],

  projects: [
    // { id, slug, name, category, status: "completed" | "in-progress" | "archived",
    //   completedDate, featured, order,
    //   summary, description, problem,
    //   techStack: [],
    //   architecture: { summary: "", layers: [{ name, detail }] },
    //   features: [], challenges: [], learnings: [],
    //   cover: { src, alt },
    //   screenshots: [{ src, alt, caption }],
    //   links: { github: "", demo: "" } }
  ],

  achievements: [
    // { id, title, issuer, date, description, url }
  ],

  certificates: [
    // { id, title, issuer, issueDate, credentialId, url }
  ],

  notes: [
    // { id, slug, title, description, category, tags: [],
    //   cover: { src, alt }, publishDate, readingTime /* auto if omitted */,
    //   status: "published" | "draft",
    //   content: [ { type: "p", text }, { type: "h2", text },
    //              { type: "list", items: [] }, { type: "code", lang, code },
    //              { type: "quote", text }, { type: "image", src, alt, caption } ] }
  ],

  contactForm: {
    endpoint: "",          // e.g. a Formspree/Getform URL later; empty = not configured
    method: "POST",
    minMessageLength: 20,
    maxMessageLength: 2000
  },

  assets: {
    // Optional artwork overrides. Empty = inline SVG fallback is used.
    village: { background: "", sky: "", mountains: "", trees: "",
               houses: { work: "", about: "", experience: "", contact: "" } },
    room:    { background: "", desk: "", bookshelf: "", objects: {} },
    character: { image: "", spritesheet: "", frameWidth: 0, frameHeight: 0,
                 walkFrames: 0, idleFrames: 0 },
    audio:   { ambient: "" }  // "assets/audio/village-ambient.mp3"
  }
};
```

**Seed content (only facts already in the brief):**
- **Profile:** name, displayName, role, country, tagline, website.
- **Task Manager:** Flutter + Laravel.
- **MY SLIIT:** Android Studio, Java, SQLite.
- **RentWheels, FastTrack Logistics, Patient Record:** names only.
- **SLIIT:** institution name only.

Everything else stays empty and hidden until real data is supplied. The case-study TOC lists only the sections that have content.

**Contact honesty (§11):** `contact-service.submit()` returns `{ status: "not-configured" }` when there is no endpoint. The UI then says the form service isn't connected yet and offers a prefilled `mailto:` link when an email is configured. It never shows "Message sent" unless a configured endpoint actually returns 2xx.

---

## 9. Design tokens (`css/variables.css`)

```css
:root {
  /* Palette (exact, from brief) */
  --sky-blue: #8EC9F0;
  --mountain-blue: #7F9BB5;
  --grass-green: #8DB255;
  --roof-red: #D1493B;
  --cream: #FFF4DC;
  --wood-brown: #8B5A2B;
  --paper: #FBF1DE;
  --ink: #2B2B2B;

  /* Supporting shades (derived, same family) */
  --sky-light: #BFE1F7;
  --mountain-far: #A7BCCF;
  --mountain-near: #6A87A3;
  --hill-green: #A6C46A;
  --grass-dark: #6F9440;
  --tree-olive: #7E8F3A;
  --tree-green: #5E8B3E;
  --roof-orange: #E07A3F;
  --roof-shadow: #A8382D;
  --wood-dark: #6B4421;
  --wood-light: #B07A45;
  --chair-green: #5C8A57;
  --flower-pink: #F2A7B5;
  --flower-yellow: #F6D365;
  --glow: #FFE9A8;                 /* laptop/window glow, interaction highlight */
  --ink-soft: #4A4A4A;             /* secondary text (AA on paper) */
  --ink-muted: #6B6358;            /* tertiary text (AA on paper for ≥14px) */
  --white: #FFFFFF;
  --danger: #B3261E;
  --success: #2E7D32;

  /* Semantic roles */
  --color-bg: var(--paper);
  --color-surface: var(--cream);
  --color-text: var(--ink);
  --color-border: var(--ink);
  --color-accent: var(--roof-red);
  --color-focus: #1F5FAD;          /* visible on sky, grass and paper */

  /* Typography */
  --font-heading: "Space Grotesk", system-ui, sans-serif;
  --font-ui: "Space Mono", ui-monospace, monospace;    /* game UI, pixel-style buttons, labels */
  --font-body: "Inter", system-ui, sans-serif;
  --fs-xs: clamp(0.75rem, 0.72rem + 0.15vw, 0.8125rem);
  --fs-sm: clamp(0.875rem, 0.84rem + 0.18vw, 0.9375rem);
  --fs-base: clamp(1rem, 0.96rem + 0.2vw, 1.0625rem);
  --fs-lg: clamp(1.125rem, 1.05rem + 0.4vw, 1.25rem);
  --fs-xl: clamp(1.375rem, 1.2rem + 0.9vw, 1.75rem);
  --fs-2xl: clamp(1.75rem, 1.4rem + 1.8vw, 2.75rem);
  --fs-3xl: clamp(2.25rem, 1.7rem + 2.8vw, 4rem);
  --lh-tight: 1.15;
  --lh-body: 1.6;

  /* Spacing (4px base) */
  --space-1: 0.25rem;  --space-2: 0.5rem;  --space-3: 0.75rem;
  --space-4: 1rem;     --space-5: 1.5rem;  --space-6: 2rem;
  --space-7: 3rem;     --space-8: 4rem;    --space-9: 6rem;
  --gutter: clamp(1rem, 4vw, 2.5rem);
  --content-max: 72rem;
  --reading-max: 42rem;

  /* Shape */
  --border-thin: 1.5px solid var(--ink);
  --border-thick: 2.5px solid var(--ink);
  --radius-sm: 4px;    /* pixel-style buttons */
  --radius-md: 10px;   /* cards, popups */
  --radius-lg: 18px;
  --radius-pill: 999px;
  --shadow-soft: 0 6px 18px rgb(43 43 43 / 0.12);
  --shadow-card: 0 2px 0 rgb(43 43 43 / 0.9), 0 10px 24px rgb(43 43 43 / 0.10);
  --shadow-pixel: 3px 3px 0 var(--ink);   /* pixel-inspired button offset */
  --popup-tilt: -1deg;

  /* Motion */
  --dur-fast: 150ms;  --dur-base: 250ms;  --dur-slow: 450ms;  --dur-scene: 500ms;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);

  /* Layers */
  --z-world: 0; --z-hud: 20; --z-nav: 30; --z-tooltip: 40;
  --z-modal: 50; --z-toast: 60;

  /* Touch */
  --tap-min: 44px;
}

@media (prefers-reduced-motion: reduce) {
  :root { --dur-fast: 0ms; --dur-base: 0ms; --dur-slow: 0ms; --dur-scene: 0ms; --popup-tilt: 0deg; }
}
```

**Breakpoints (mobile-first, documented here because CSS vars can't be used in `@media`):**

| Width | Target |
|---|---|
| base | 320–479 (320/375/390/430 phones) |
| `min-width: 480px` | large phones |
| `min-width: 768px` | tablets |
| `min-width: 1024px` | laptops |
| `min-width: 1440px` | desktops |
| `min-width: 1920px` | large screens |

Orientation and `(hover: hover) and (pointer: fine)` queries switch the control hints and the hover-only tooltip behavior.

**Fonts:** Google Fonts with `display=swap` and preconnect. Families: Space Grotesk 500/700, Space Mono 400/700, Inter 400/500/600.

**Tool icons:** paper "book-spine" monogram tiles drawn in our own style (e.g. `JS`, `PY`, `GIT`). Trademarked brand logos are not embedded. Lucide-style line icons are inlined for UI (close, arrow, mail, volume) — no CDN dependency.

---

## 10. Mobile responsiveness (built in from Phase 2, not added at the end)

- `100dvh` scene containers with a `100vh` fallback; safe-area insets (`env(safe-area-inset-*)`) for HUD/nav on notched phones.
- **Village:** the scale rule from §6; hold buttons + tap-to-walk; Enter button; nav collapses into a compact menu button; prompt bubble font ≥ 14px.
- **Room:** pannable stage + object chip bar; popups use a bottom-sheet-like layout under 480px, scroll inside, and never overflow horizontally.
- **Case study:** the TOC becomes a horizontal scroll chip bar under 1024px.
- **Basic Mode:** single column → 2 → 3 columns; hamburger menu with focus trap.
- **Global:** `overflow-x: clip` on the root, 44px minimum tap targets, no hover-only information.
- **Test matrix:** 320, 375, 390, 430, 768, 1024, 1440, 1920 widths, plus phone landscape.

---

## 11. Implementation plan (phases 2–8)

| Phase | Deliverables | Done when |
|---|---|---|
| **2 Foundation** | `index.html`, all CSS architecture files, variables, reset, layout, `app.js`, DATA + world/room-layout configs, services, router, state, scene-manager, loop, accessibility utils, dom/helpers/validation utils, stub scenes that mount and unmount | every route loads its stub; back/forward works; invalid routes fall back; no console errors over a local HTTP server |
| **3 Intro + Basic** | intro scene (clouds, idle character, mode cards), navbar variants, project-card, timeline, contact-form component (shared), full Basic Mode | Basic Mode is complete and responsive at all widths; empty data is hidden cleanly |
| **4 Village** | village SVG art, parallax environment, character + sprite support, input/movement/collision/interaction, mobile controls, HUD/nav, birds/trees/clouds, optional audio + mute | walking, bounds, E/tap enter on all 4 houses, mobile controls, reduced motion, tab-hidden pause all verified |
| **5 Room** | room SVG art, hotspots, popup system, all 7 hotspot contents from DATA, mobile pan + chips | keyboard (Tab/Enter/Space/Esc), touch, and focus restore verified |
| **6 Content screens** | case studies (TOC + active section), experience, notes list/article, contact screen + service | all DATA-driven; links validated; honest submission states |
| **7 Polish + QA** | art and animation refinement, responsiveness pass, accessibility audit, performance check (one rAF loop, no per-frame DOM creation), README + customization.md | §21 checklist passes in a real browser |
| **8 Final review** | completed structure, feature list, files, test results, remaining placeholders, run + deploy instructions | — |

**Testing approach:** serve locally with `python -m http.server` (or VS Code Live Server) and check in a real browser. If a headless browser is available on this machine, it will be used for scripted checks (responsive screenshots, console errors). Otherwise, each phase ends with an explicit manual checklist.
