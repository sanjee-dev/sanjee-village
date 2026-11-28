# Customization guide

Everything personal lives in `js/config/data.js`. Edit it, save, and refresh. There's nothing to build.

**Rules of thumb**
- Empty values (`""`, `[]`, `null`) hide the related section or button.
- Dates use the format `"2025-06"` (or `"2025-06-15"`).
- `id` and `slug` values must be lowercase-kebab-case and unique.
- Only real information belongs here. Leave a field empty rather than guessing.
- Links must be full `https://…` URLs. Invalid or unsafe links are ignored.

---

## Profile

```js
profile: {
  name: "Sanjeev Vijayaratnam",
  displayName: "Sanjeev V",
  role: "Computer Science Undergraduate",
  location: { city: "Colombo", country: "Sri Lanka" },
  tagline: "IT student & software engineer. Pick your path into my world.",
  bio: "Two or three sentences about you.",
  shortBio: "One line for the Basic Mode hero.",
  interests: ["Backend systems", "Mobile apps"],
  direction: "What you're working towards / looking for.",
  profileImage: "assets/images/profile/profile.png",
  profileImageAlt: "Portrait of Sanjeev Vijayaratnam",
  resume: "assets/documents/resume.pdf",
  availability: "Open to internships"
}
```

## Social links

```js
social: {
  email: "you@example.com",
  facebook: "https://www.facebook.com/your-profile",
  instagram: "https://www.instagram.com/your-handle",
  linkedin: "https://www.linkedin.com/in/your-handle",
  github: "https://github.com/your-handle",
  website: "https://sanjee.co"
}
```

## Project

```js
{
  id: "task-manager",
  slug: "task-manager",               // URL: #work/task-manager
  name: "Task Manager",
  category: "Mobile & Web",
  status: "completed",                // "completed" | "in-progress" | "archived"
  completedDate: "2025-04",
  featured: true,
  order: 1,                           // lower = earlier
  summary: "One-sentence pitch shown on cards.",
  description: "Overview paragraph.",
  problem: "What problem it solves.",
  techStack: ["Flutter", "Laravel"],
  architecture: {
    summary: "How the pieces fit together.",
    layers: [
      { name: "Frontend", detail: "Flutter app" },
      { name: "API", detail: "Laravel REST API" },
      { name: "Database", detail: "MySQL" }
    ]
  },
  features: ["Feature one", "Feature two"],
  challenges: ["A hard problem and how you solved it"],
  learnings: ["Something you learned"],
  cover: { src: "assets/images/projects/task-manager.png", alt: "Task Manager dashboard" },
  screenshots: [{ src: "assets/images/projects/task-manager-2.png", alt: "Task list", caption: "Task list view" }],
  links: { github: "https://github.com/…", demo: "https://…" }
}
```

## Experience

```js
{
  id: "acme-intern",
  company: "Acme Pvt Ltd",
  companyUrl: "https://acme.example",
  title: "Software Engineering Intern",
  employmentType: "Internship",       // Internship | Full-time | Part-time | Contract | Freelance
  location: "Colombo, Sri Lanka",
  workArrangement: "Hybrid",          // On-site | Hybrid | Remote
  startDate: "2025-01",
  endDate: "",                        // leave empty when current
  current: true,                      // shows "Present" + live duration
  description: "Short summary of the role.",
  responsibilities: ["…"],
  achievements: ["…"],
  technologies: ["Laravel", "MySQL"],
  skills: ["API design", "Code review"]
}
```

The laptop in the room, the EXPERIENCE house and Basic Mode all read this one list.

To pin the internship on the journey map, link its journey entry to it:

```js
{ id: "internship", stage: "internship", ref: { type: "experience", id: "acme-intern" }, pin: { x: 36, y: 78 } }
```

## Education

```js
{ id: "sliit", institution: "SLIIT", qualification: "BSc (Hons) in Information Technology",
  field: "Software Engineering", location: "Malabe, Sri Lanka",
  startDate: "2022-03", endDate: "", current: true, grade: "", description: "", highlights: [] }
```

## Skills (bookshelf)

```js
{ id: "javascript", name: "JavaScript", category: "Languages", onBookshelf: true }
```

Optional fields:
- `monogram: "JS"`: the letters on the tile.
- `color: "#F6D365"`: the tile colour. Text contrast is picked automatically.

## Notes

```js
{
  id: "first-note", slug: "first-note",
  title: "Building a village portfolio", description: "Why and how.",
  category: "Development Experiences", tags: ["javascript", "svg"],
  cover: { src: "", alt: "" }, publishDate: "2026-11-21", readingTime: null,
  status: "published",                // drafts are never shown
  content: [
    { type: "p", text: "Paragraph." },
    { type: "h2", text: "Heading" },
    { type: "list", items: ["One", "Two"] },
    { type: "code", lang: "js", code: "const x = 1;" },
    { type: "quote", text: "A quote." },
    { type: "image", src: "assets/images/notes/pic.png", alt: "…", caption: "…" }
  ]
}
```

## Journey map pins

`pin.x` and `pin.y` are percentages (0–100) on the Sri Lanka illustration. Entries without a title (after following `ref`) are hidden.

## Village and room layout

- `js/config/world.js` sets building positions (`x` in world units), walking speed, interaction range, parallax factors and end-of-world fences.
- `js/config/room-layout.js` sets hotspot rectangles as percentages of the 16:10 room artwork.

## Artwork and audio

See the "Replacing artwork" section of the README.
