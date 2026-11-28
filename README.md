# Village Portfolio

An interactive, game-style personal portfolio. Visitors can walk a small cartoon character through a painted village, enter houses, explore a cozy developer room, read project case studies and notes, and get in touch. Recruiters who prefer a classic page can switch to **Basic Mode** at any time.

- **Village Mode:** a painted 2.5D village with 7 layers that move at different speeds as you walk. Walk with ← → / A D. On phones, drag the joystick, hold the left or right side of the screen, or tap a spot to walk there. Press **E** or tap to enter PROJECTS, ABOUT, EXPERIENCE or CONTACT. The ☀ button starts a slow day cycle from morning to golden sunset, and the speaker button turns on generated birdsong and a soft guitar loop.
- **Developer room:** click or tap the glowing objects (laptop, bookshelf, map, window, corkboard, typewriter, phone).
- **Basic Mode:** a conventional, scrollable portfolio in the same visual style.

## Technologies

- **HTML5:** semantic markup.
- **CSS3:** layout, illustrations, animation and responsiveness, with design tokens in `css/variables.css`.
- **Vanilla JavaScript (ES modules):** routing, state, game loop and rendering.
- **SVG:** all artwork is inline SVG, and any of it can be replaced by your own images.
- **Fonts:** Space Grotesk and Space Mono for headings and game UI, Inter for body text (Google Fonts).
- **Audio:** the Web Audio API generates a soft, optional ambience.

There are no frameworks, no build step, no npm and no backend. It deploys as a plain static site.

## Folder structure

```text
index.html               Entry point
css/
  main.css               Imports every stylesheet in order
  variables.css          Design tokens (colours, type, spacing, motion)
  reset.css layout.css components.css animations.css responsive.css
  scenes/                intro, village, room, case-study, experience, notes, contact
  modes/basic-mode.css
js/
  app.js                 Bootstrap: routes → scenes
  config/
    data.js              ★ ALL personal content lives here
    world.js             Village layout & game tuning
    room-layout.js       Room hotspot positions
  core/                  router, state, scene-manager, loop (single rAF), accessibility, audio
  services/              portfolio-service (reads DATA), contact-service (form submission)
  game/                  input, movement, collision, interaction, character, environment
  art/                   SVG illustrations: village, room, character, icons
  scenes/                intro, village, room, case-study, experience, notes, contact, basic-mode
  components/            navbar, modal, popup, tooltip, notification, project-card, timeline,
                         contact-form, contact-links, avatar, tool-grid, page-chrome
  utils/                 dom, helpers, validation, animation, assets
assets/
  images/{village,room,character,profile,projects,notes,icons}/
  audio/  documents/  fonts/
docs/
  customization.md       Step-by-step editing guide
  implementation-plan.md Architecture & plan
```

## Run locally

ES modules do **not** work when `index.html` is opened directly (`file://`). Serve the folder over HTTP instead:

```bash
# Python 3
python -m http.server 5173
# then open http://localhost:5173
```

The VS Code "Live Server" extension, or `npx serve` if you have Node, work too.

## Editing content

All personal content lives in **`js/config/data.js`** in one `DATA` object. Any field left empty (`""`, `[]` or `null`) hides its section or button automatically, so nothing ever shows up blank or broken.

| Task | Where |
|---|---|
| Name, role, tagline, bio, interests | `DATA.profile` |
| Social links (email, Facebook, Instagram, LinkedIn, GitHub, website) | `DATA.social` |
| Projects / case studies | `DATA.projects` |
| Experience | `DATA.experience` |
| Education | `DATA.education` |
| Skills (bookshelf + Basic Mode) | `DATA.skills` |
| "What I Do" cards (corkboard) | `DATA.services` |
| Journey map pins | `DATA.journey` |
| Notes | `DATA.notes` |
| Achievements / certificates | `DATA.achievements`, `DATA.certificates` |
| "Kind words" letters (room letter tray) | `DATA.testimonials` |
| Short popup intros | `DATA.copy` |
| Contact form service | `DATA.contactForm.endpoint` |
| Replacement artwork / audio | `DATA.assets` |

[docs/customization.md](docs/customization.md) has a copy-paste template for each entry type. In short:

- **Add a project:** copy a project object in `DATA.projects` and give it a unique `slug`. Fill in whichever sections you have; the case-study contents list only shows sections that have content. GitHub and Live demo buttons appear only for valid `https://` links.
- **Add experience:** add an object to `DATA.experience`. Use `"YYYY-MM"` dates and set `current: true` for an ongoing role. It then shows "Present" and calculates the duration automatically.
- **Add a note:** copy the draft template in `DATA.notes` and set `status: "published"`. Notes are built from typed blocks (`p`, `h2`, `h3`, `list`, `code`, `quote`, `image`). Reading time is calculated automatically when it isn't set.
- **Update social links:** manage them in the Admin panel, or fill in `DATA.social` for static/fallback content. Facebook, Instagram, LinkedIn, and GitHub appear in the shared footer when configured.
- **Replace the resume:** put your PDF at `assets/documents/resume.pdf` and set `DATA.profile.resume = "assets/documents/resume.pdf"`. Resume buttons then appear everywhere.

## Replacing artwork

Every illustration has an SVG fallback, so you can add your own images one at a time. Set a path in `DATA.assets`. If the file loads, it replaces the illustration; if it's missing, the SVG stays, so you never get a broken image.

- **Village layers** (`DATA.assets.village`) are drawn in world units, 1000 tall. Suggested files:
  - `assets/images/village/layer-sky.png`, `layer-clouds.png`, `layer-mountains.png`, `layer-hills.png` and `layer-trees.png` (the mid ground)
  - `layer-main.png` (the path strip, 4800×1000)
  - `layer-foreground.png`
  - `houses/start.png`, `work.png`, `skills.png`, `experience.png`, `about.png`, `contact.png` (one per station)

  Building positions are in `js/config/world.js`.
- **Room:** `DATA.assets.room.background` takes a 16:10 image. The books on the wall shelf are labelled automatically with your configured social links. If objects move in your artwork, adjust the hotspot percentages (`x`, `y`, `w`, `h`) in `js/config/room-layout.js`.
- **Character:** set `DATA.assets.character.image` for the idle pose and `walkSheet` for the walk cycle, for example `assets/images/character/character-walk.png`. The walk sheet holds frames side by side, each at a 3:5 width-to-height ratio. Set `walkFrames` to the number of frames (default 6). The built-in character is drawn the same way, as a generated 6-frame sheet.
- **Profile photo:** `DATA.profile.profileImage`. The illustrated avatar is used until you set one.
- **Project and note images:** `cover` and `screenshots` on each entry. They're lazy-loaded, with illustrated placeholders while missing.
- **Audio:** set `DATA.assets.audio.ambient` to an MP3 to replace the generated ambience. Sound is always off until the visitor turns it on.

## Contact form

The site has no backend, so the form validates input and then tells the visitor plainly that the message hasn't been sent, offering a pre-filled email link if `DATA.social.email` is set. It never claims success it can't verify.

To deliver messages, set `DATA.contactForm.endpoint` to a form-service URL that accepts public JSON `POST` requests, such as Formspree or Getform. The form then shows "Message sent" only after that service returns HTTP 2xx.

Never put secret keys in `data.js`, because it's public. Client-side validation is a convenience only; any backend must validate again on the server.

## Deploy

### GitHub Pages
1. Push this folder to a GitHub repository (the files at the repo root, `index.html` included).
2. Go to **Settings → Pages → Build and deployment**, set **Source: Deploy from a branch**, choose `main` and `/ (root)`, and save.
3. The site is published at `https://<user>.github.io/<repo>/`. The included `.nojekyll` file makes GitHub serve every file exactly as it is, and all paths are relative, so sub-paths work.

### Vercel
1. Import the repository at vercel.com/new.
2. Set **Framework Preset: Other**. Leave the build command empty and set the output directory to `.` (the root).
3. Deploy. No configuration file is needed.

Netlify, Cloudflare Pages and any other static host work the same way.

## Routes

`#home`, `#village`, `#room` (`#room/<object>` opens a popup), `#work/<project>`, `#experience`, `#notes`, `#notes/<note>`, `#contact`, `#basic` (`#basic/<section>`).

Browser Back and Forward work everywhere, including closing room popups. Unknown routes fall back safely.

## Accessibility and performance notes

- **Keyboard:** everything is reachable by keyboard, and focus is visible.
- **Dialogs:** they trap focus and return it when closed. Escape, the close button and clicking outside all close them.
- **Room hotspots:** these are real buttons, activated with Enter or Space.
- **Village shortcut:** a "Skip the walk" panel appears for keyboard users.
- **Reduced motion:** `prefers-reduced-motion` turns off ambient animation and camera easing.
- **Animation loop:** there is a single `requestAnimationFrame` loop, which stops when you leave the village and pauses while the tab is hidden. Movement uses transforms only.
- **Loading:** scenes load on demand and are prefetched during idle time.
