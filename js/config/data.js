/**
 * DATA — the single source of truth for all personal portfolio content.
 *
 * Edit this file to update the site. Nothing personal is hard-coded elsewhere.
 *
 * Conventions
 *  - Dates: "YYYY-MM" or "YYYY-MM-DD".
 *  - Empty string "", empty array [] or null = "not provided". The matching
 *    field, section or button is hidden automatically.
 *  - `id` / `slug` values are kebab-case and must be unique within their list.
 *  - Image paths are relative to index.html. Missing images fall back to
 *    illustrated placeholders automatically.
 *
 * Content policy: only real information belongs here. Fields left empty are
 * placeholders awaiting the owner's details (see docs/customization.md).
 */
export const DATA = {
  /**
   * Backend (e.g. Laravel + Filament). When baseUrl is set, the site loads
   * GET {baseUrl}/portfolio on startup and uses it instead of the static
   * content below (which stays as the fallback). See docs/backend-api.md.
   * "auto" uses the local Laravel API during development and same-origin /api
   * when hosted alongside the backend. Set "" to use static content only.
   */
  api: { baseUrl: "auto" },

  site: {
    title: "Sanjeev",
    /** Shown top-left in the village ("yourname.dev"). */
    siteLabel: "sanjee.dev",
    description:
      "Interactive game-style portfolio of Sanjeev Vijayaratnam — explore a cozy cartoon village or switch to a classic portfolio.",
    lang: "en"
  },

  profile: {
    name: "Sanjeev Vijayaratnam",
    displayName: "Sanjeev V",
    role: "Computer Science Undergraduate",
    location: { city: "", country: "Sri Lanka" },
    tagline: "IT student & software engineer. Pick your path into my world.",
    /** Long biography — Window popup and Basic Mode "About". */
    bio: "",
    /** One-line summary used on cards and the Basic Mode hero. */
    shortBio: "",
    /** e.g. ["Backend systems", "Mobile apps"] */
    interests: [],
    /** Professional direction / what you are looking for. */
    direction: "",
    /** e.g. "assets/images/profile/profile.png" — the illustrated avatar is used while empty. */
    profileImage: "",
    profileImageAlt: "Portrait of Sanjeev Vijayaratnam",
    /** e.g. "assets/documents/resume.pdf". All Resume buttons stay hidden while empty. */
    resume: "",
    /** e.g. "Open to internships" — hidden while empty. */
    availability: ""
  },

  social: {
    email: "",
    facebook: "https://www.facebook.com/share/1M9GaUWoDy/?mibextid=wwXIfr",
    instagram: "https://www.instagram.com/sanjeeee_?lqvp=MXFtOWl4cHZmejZ0Mg%3D%3D&utm_source=qr",
    linkedin: "https://www.linkedin.com/in/sanjeevvijay?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
    github: "https://github.com/sanjee-dev",
    website: "https://sanjee.co",
    medium: ""          // e.g. "https://medium.com/@you" — adds a Medium book to the shelf
  },

  /** Optional Basic Mode extras. */
  features: {
    ctaDuck: true,      // little duck waddling behind the runner in the "illustrated version" scene
    mascot: true        // developer mascot in the bottom-right corner (desktop)
  },

  /**
   * LinkedIn-style education:
   * {
   *   id, institution (school), qualification (degree), field (field of study),
   *   location, logo: { src, alt },
   *   startDate: "YYYY-MM", endDate: "YYYY-MM", current: false,   // current → "Present"
   *   grade, description (short summary),
   *   knowledge: [],      // knowledge / skills gained there
   *   highlights: []      // activities, societies, awards
   * }
   */
  education: [
    // LinkedIn-style fields you can use for each entry:
    //   school (or institution), degree (or qualification), fieldOfStudy (or field),
    //   startMonth/startYear, endMonth/endYear (or present: true), grade,
    //   description, skills: [], media: [{ title, image } | { title, url }]
    {
      id: "sliit",
      institution: "SLIIT",
      qualification: "",
      field: "",
      location: "Sri Lanka",
      startDate: "",
      endDate: "",
      current: true,
      grade: "",
      description: "",
      knowledge: [],
      highlights: []
    }
  ],

  /**
   * {
   *   id, company, companyUrl, logo,
   *   title, employmentType,      // "Internship" | "Full-time" | "Part-time" | "Contract" | "Freelance"
   *   location, workArrangement,  // "On-site" | "Hybrid" | "Remote"
   *   startDate, endDate, current: false,
   *   description, responsibilities: [], achievements: [],
   *   technologies: [], skills: []
   * }
   */
  experience: [
    // LinkedIn-style example — copy it, remove the // marks and fill it in:
    // {
    //   id: "company-intern",
    //   title: "Software Engineering Intern",          // job title
    //   organization: "Company name",                  // company / organization
    //   location: "Colombo, Sri Lanka",
    //   locationType: "Hybrid",                        // On-site | Hybrid | Remote
    //   employmentType: "Internship",                  // Full-time | Part-time | Internship | Contract | Freelance
    //   startMonth: "Jan", startYear: 2025,
    //   endMonth: "Jun", endYear: 2025,                // or: present: true
    //   description: "Short description of the role.",
    //   skills: ["Laravel", "MySQL", "REST APIs"],
    //   media: [
    //     { title: "Internship certificate", image: "assets/images/experience/cert.jpg" },
    //     { title: "Project I shipped", url: "https://…" }
    //   ],
    //   responsibilities: [], achievements: []          // optional bullet points
    // }
  ],

  /**
   * { id, name, category, onBookshelf: true, monogram?, color?, icon? }
   * icon: optional logo image path/URL (e.g. "assets/images/icons/java.svg")
   * category: "Languages" | "Frameworks" | "Databases" | "Tools" | "Platforms" | "Design"
   * No proficiency levels or percentages are shown — they would be invented.
   *
   * Candidate tools from the brief (add only the ones you really use):
   * HTML, CSS, JavaScript, React, Node.js, PHP, Python, FastAPI, MySQL,
   * Supabase, Git/GitHub, Docker, VS Code, Figma, Linux.
   */
  skills: [
    { id: "java", name: "Java", category: "Languages", onBookshelf: true },
    { id: "flutter", name: "Flutter", category: "Frameworks", onBookshelf: true },
    { id: "laravel", name: "Laravel", category: "Frameworks", onBookshelf: true },
    { id: "sqlite", name: "SQLite", category: "Databases", onBookshelf: true },
    { id: "android-studio", name: "Android Studio", category: "Tools", onBookshelf: true }
  ],

  /** Optional one-line intros shown at the top of room popups (hidden while empty). */
  copy: {
    servicesIntro: "",  // e.g. "The work I take on, from idea to deployment."
    toolsIntro: ""
  },

  /**
   * Corkboard "What I Do" cards.
   * { id, title, description, icon, skills: [skill ids] }
   * icon: "web" | "api" | "database" | "mobile" | "design" | "cloud"
   */
  services: [
    { id: "web", title: "Web Development", description: "", icon: "web", skills: [] },
    { id: "backend", title: "Backend and APIs", description: "", icon: "api", skills: ["laravel"] },
    { id: "databases", title: "Databases", description: "", icon: "database", skills: ["sqlite"] },
    { id: "mobile", title: "Mobile Applications", description: "", icon: "mobile", skills: ["flutter", "java", "android-studio"] },
    { id: "ui", title: "UI Design", description: "", icon: "design", skills: [] },
    { id: "cloud", title: "Cloud and Deployment", description: "", icon: "cloud", skills: [] }
  ],

  /**
   * Map "Journey" timeline (Sri Lanka). Entries can reference an education or
   * experience record so details are never duplicated.
   * {
   *   id, stage: "school" | "university" | "internship" | "current",
   *   ref: { type: "education" | "experience", id } | null,
   *   title, place, period, description,   // used when ref is null (or to override)
   *   pin: { x: 0-100, y: 0-100 }          // position on the map illustration
   * }
   * Entries without a title (after resolving ref) are hidden.
   */
  journey: [
    {
      id: "school",
      stage: "school",
      ref: null,
      title: "",
      place: "",
      period: "",
      description: "",
      pin: { x: 42, y: 30 }
    },
    {
      id: "sliit",
      stage: "university",
      ref: { type: "education", id: "sliit" },
      title: "",
      place: "",
      period: "",
      description: "",
      pin: { x: 30, y: 72 }
    },
    {
      id: "internship",
      stage: "internship",
      ref: null,
      title: "",
      place: "",
      period: "",
      description: "",
      pin: { x: 36, y: 78 }
    },
    {
      id: "current",
      stage: "current",
      ref: null,
      title: "Computer Science Undergraduate",
      place: "Sri Lanka",
      period: "Now",
      description: "",
      pin: { x: 55, y: 55 }
    }
  ],

  /**
   * {
   *   id, slug, name, category, status: "completed" | "in-progress" | "archived",
   *   type: ["mobile"] | ["web"] | ["mobile", "web"],   // All works filter buttons
   *   completedDate, featured: false, order: 0,
   *   summary, description, problem,
   *   techStack: [],
   *   architecture: { summary: "", layers: [{ name, detail }] },
   *   features: [], challenges: [], learnings: [],
   *   cover: { src, alt },
   *   screenshots: [{ src, alt, caption }],
   *   links: { github: "", demo: "" }
   * }
   */
  projects: [
    {
      id: "task-manager",
      slug: "task-manager",
      name: "Task Manager",
      category: "Mobile & Web",
      type: ["mobile", "web"],
      status: "",
      completedDate: "",
      featured: true,
      order: 1,
      summary: "",
      description: "",
      problem: "",
      techStack: ["Flutter", "Laravel"],
      architecture: {
        summary: "",
        layers: [
          { name: "Frontend", detail: "Flutter" },
          { name: "Backend", detail: "Laravel" }
        ]
      },
      features: [],
      challenges: [],
      learnings: [],
      cover: { src: "", alt: "" },
      screenshots: [],
      links: { github: "", demo: "" }
    },
    {
      id: "rentwheels",
      slug: "rentwheels",
      name: "RentWheels",
      category: "",
      type: [],   // set to ["web"] or ["mobile"]
      status: "",
      completedDate: "",
      featured: true,
      order: 2,
      summary: "",
      description: "",
      problem: "",
      techStack: [],
      architecture: { summary: "", layers: [] },
      features: [],
      challenges: [],
      learnings: [],
      cover: { src: "", alt: "" },
      screenshots: [],
      links: { github: "", demo: "" }
    },
    {
      id: "my-sliit",
      slug: "my-sliit",
      name: "MY SLIIT",
      category: "Mobile",
      type: ["mobile"],
      status: "",
      completedDate: "",
      featured: true,
      order: 3,
      summary: "",
      description: "",
      problem: "",
      techStack: ["Android Studio", "Java", "SQLite"],
      architecture: { summary: "", layers: [] },
      features: [],
      challenges: [],
      learnings: [],
      cover: { src: "", alt: "" },
      screenshots: [],
      links: { github: "", demo: "" }
    },
    {
      id: "fasttrack-logistics",
      slug: "fasttrack-logistics",
      name: "FastTrack Logistics",
      category: "",
      type: [],   // set to ["web"] or ["mobile"]
      status: "",
      completedDate: "",
      featured: false,
      order: 4,
      summary: "",
      description: "",
      problem: "",
      techStack: [],
      architecture: { summary: "", layers: [] },
      features: [],
      challenges: [],
      learnings: [],
      cover: { src: "", alt: "" },
      screenshots: [],
      links: { github: "", demo: "" }
    },
    {
      id: "patient-record",
      slug: "patient-record",
      name: "Patient Record",
      category: "",
      type: [],   // set to ["web"] or ["mobile"]
      status: "",
      completedDate: "",
      featured: false,
      order: 5,
      summary: "",
      description: "",
      problem: "",
      techStack: [],
      architecture: { summary: "", layers: [] },
      features: [],
      challenges: [],
      learnings: [],
      cover: { src: "", alt: "" },
      screenshots: [],
      links: { github: "", demo: "" }
    }
  ],

  /**
   * Competitions & Awards. Example — copy it, remove the // marks and fill it in:
   * place: "1st Place" | "2nd Place" | "3rd Place" | "Finalist" | "Participation" | "Certificate"
   */
  achievements: [
    // {
    //   id: "hackathon-2025",
    //   competition: "Codefest Hackathon 2025",
    //   place: "1st Place",
    //   organizer: "SLIIT FCSC",
    //   month: "Aug", year: 2025,
    //   description: "Built a smart attendance system in 24 hours.",
    //   skills: ["Flutter", "Firebase", "Teamwork"],
    //   teamName: "Byte Busters",                  // leave empty for solo
    //   members: ["Sanjeev V", "Member 2", "Member 3"],
    //   media: [{ title: "Winning moment", image: "assets/images/awards/codefest.jpg" }, { title: "Certificate", url: "https://…" }]
    // }
  ],

  /**
   * Letter tray in the room: "Kind words from colleagues".
   * Only real recommendations you have permission to show (e.g. from LinkedIn).
   * { id, quote: "Paragraph one.\n\nParagraph two.", name, role, company, url }
   * The letter tray hotspot appears once this list has an entry.
   */
  // SAMPLE data for frontend development — shown with a "Sample" tag.
  // Replace with real recommendations (or load them from the backend) before publishing.
  testimonials: [
    {
      id: "sample-1", sample: true,
      quote: "Sample recommendation: a dependable teammate who breaks big problems into clear, testable steps and keeps the team moving.\n\nAlways happy to review code and explain the reasoning behind a design.",
      name: "Colleague name", role: "Software Engineer", company: "Company"
    },
    {
      id: "sample-2", sample: true,
      quote: "Sample recommendation: picks up new frameworks quickly and ships clean, well-documented features on time.",
      name: "Team lead name", role: "Tech Lead", company: "Company"
    },
    {
      id: "sample-3", sample: true,
      quote: "Sample recommendation: great communicator in group projects — organised, curious and always ready to help others debug.",
      name: "Lecturer name", role: "Senior Lecturer", company: "University"
    }
  ],

  /** { id, title, issuer, issueDate, credentialId, url } */
  certificates: [],

  /**
   * {
   *   id, slug, title, description, category, tags: [],
   *   cover: { src, alt }, publishDate, readingTime,   // minutes; computed when omitted
   *   status: "published" | "draft",
   *   content: [
   *     { type: "p", text }, { type: "h2", text }, { type: "h3", text },
   *     { type: "list", items: [] }, { type: "code", lang, code },
   *     { type: "quote", text }, { type: "image", src, alt, caption }
   *   ]
   * }
   * category: "Technical Notes" | "Tutorials" | "Learning Updates" |
   *           "Development Experiences" | "Research Thoughts" | "Software Engineering"
   * Drafts are never shown on the site.
   */
  notes: [
    // SAMPLE notes for frontend development — shown with a "Sample" tag.
    // Replace with your real notes (or load them from the backend) before publishing.
    {
      id: "sample-laravel-api", slug: "laravel-rest-api-basics", sample: true,
      title: "Building a clean REST API with Laravel",
      description: "Routes, controllers, resources and validation — the structure I use for small APIs.",
      category: "Tutorials", tags: ["laravel", "php", "api"],
      cover: { src: "", alt: "" }, publishDate: "2026-10-12", readingTime: null, status: "published", externalUrl: "",
      content: [
        { type: "p", text: "Sample note: a small REST API stays easy to maintain when each layer has one job." },
        { type: "h2", text: "The structure" },
        { type: "list", items: ["Routes in routes/api.php", "Thin controllers", "Form Requests for validation", "API Resources for responses"] },
        { type: "code", lang: "php", code: "Route::apiResource('tasks', TaskController::class);" },
        { type: "p", text: "Sample note: replace this text with your own write-up." }
      ]
    },
    {
      id: "sample-flutter-state", slug: "flutter-state-management", sample: true,
      title: "Flutter state management, simply explained",
      description: "When setState is enough, and when to reach for Provider or Riverpod.",
      category: "Technical Notes", tags: ["flutter", "dart", "mobile"],
      cover: { src: "", alt: "" }, publishDate: "2026-09-02", readingTime: null, status: "published", externalUrl: "",
      content: [
        { type: "p", text: "Sample note: start with setState for local UI state, then lift state up only when two widgets need it." },
        { type: "h2", text: "Rule of thumb" },
        { type: "list", items: ["Local state: setState", "Shared state: Provider / Riverpod", "Server data: a repository + caching"] }
      ]
    },
    {
      id: "sample-git-workflow", slug: "git-workflow-for-teams", sample: true,
      title: "A simple Git workflow for student teams",
      description: "Branches, pull requests and commit messages that keep group projects calm.",
      category: "Software Engineering", tags: ["git", "github", "teamwork"],
      cover: { src: "", alt: "" }, publishDate: "2026-07-20", readingTime: null, status: "published", externalUrl: "",
      content: [
        { type: "p", text: "Sample note: one feature per branch, small pull requests and a short review checklist." },
        { type: "code", lang: "bash", code: "git switch -c feature/login-form" }
      ]
    },
    {
      id: "sample-sql-indexes", slug: "sql-indexes-101", sample: true,
      title: "SQL indexes 101",
      description: "Why a query got 50x faster after adding one index — and when indexes hurt.",
      category: "Learning Updates", tags: ["sql", "mysql", "performance"],
      cover: { src: "", alt: "" }, publishDate: "2026-05-08", readingTime: null, status: "published", externalUrl: "",
      content: [
        { type: "p", text: "Sample note: an index is a sorted lookup table. It speeds up reads on the indexed columns but slows down writes a little." },
        { type: "code", lang: "sql", code: "CREATE INDEX idx_tasks_user ON tasks(user_id);" }
      ]
    },
    {
      id: "note-template",
      slug: "note-template",
      title: "Example note (draft template)",
      description: "Copy this entry, change the fields and set status to \"published\".",
      category: "Technical Notes",
      tags: ["template"],
      cover: { src: "", alt: "" },
      publishDate: "",
      readingTime: null,
      externalUrl: "",   // e.g. the Medium article URL → shows "Read on Medium ↗"
      status: "draft",
      content: [
        { type: "p", text: "Write your first paragraph here." },
        { type: "h2", text: "A section heading" },
        { type: "list", items: ["Point one", "Point two"] },
        { type: "code", lang: "js", code: "console.log('hello village');" }
      ]
    }
  ],

  contactForm: {
    /**
     * Form service endpoint (e.g. Formspree / Getform URL). Leave empty until a
     * service is connected — the form still validates and offers an email
     * fallback, but never pretends a message was delivered.
     * Never put secrets or API keys here: this file is public.
     */
    endpoint: "",
    method: "POST",
    minMessageLength: 20,
    maxMessageLength: 2000
  },

  /**
   * Optional artwork overrides. Leave empty to use the built-in SVG artwork.
   * When a path is set and the file loads, it replaces the illustration.
   */
  assets: {
    village: {
      sky: "",          // assets/images/village/layer-sky.png
      clouds: "",       // assets/images/village/layer-clouds.png
      mountains: "",    // assets/images/village/layer-mountains.png
      hills: "",        // assets/images/village/layer-hills.png
      trees: "",        // assets/images/village/layer-trees.png      (mid ground)
      main: "",         // assets/images/village/layer-main.png       (path strip, 4800×1000)
      foreground: "",   // assets/images/village/layer-foreground.png
      houses: { start: "", work: "", skills: "", experience: "", about: "", contact: "" } // assets/images/village/houses/*.png (one per station)
    },
    room: {
      background: ""    // assets/images/room/room-bg.png (16:10)
    },
    character: {
      image: "",        // assets/images/character/character.png      (idle pose)
      walkSheet: "",    // assets/images/character/character-walk.png (frames side by side, 3:5 each)
      walkFrames: 6
    },
    audio: {
      ambient: ""       // assets/audio/village-ambient.mp3 — empty = generated birds + soft guitar
    }
  }
};
