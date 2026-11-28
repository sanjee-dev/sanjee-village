# Backend API contract (Laravel + Filament)

The frontend loads all content from **one endpoint** on startup:

```
GET {DATA.api.baseUrl}/portfolio      →  200 application/json
```

Set the base URL in `js/config/data.js`:

```js
api: { baseUrl: "auto" }
```

`"auto"` uses `http://127.0.0.1:8000/api` on localhost and `/api` on a hosted
site, allowing the frontend and Laravel backend to share a domain without CORS.
Use an explicit URL such as `https://api.your-domain.com/api` for a separate API
host, or `""` to disable the API. If the API is slow (6 s timeout) or fails,
the site falls back to the static content in `data.js`, so it never breaks.
The response may be wrapped in
`{ "data": { … } }` (Laravel API Resources) or returned bare. Enable CORS for
your site's origin.

## Response shape

Same keys as `DATA` (camelCase). Any section you omit keeps its static value.

```json
{
  "profile": { "name": "", "displayName": "", "role": "", "location": { "city": "", "country": "" },
               "tagline": "", "bio": "", "shortBio": "", "interests": [], "direction": "",
               "profileImage": "https://…/photo.jpg", "resume": "https://…/cv.pdf", "availability": "" },
  "social": { "email": "", "facebook": "", "instagram": "", "linkedin": "", "github": "", "website": "", "medium": "" },

  "education": [{
    "id": "sliit", "institution": "SLIIT", "qualification": "BSc (Hons) in IT",
    "field": "Software Engineering", "location": "Malabe, Sri Lanka",
    "logo": { "src": "https://…/sliit.png", "alt": "SLIIT" },
    "startDate": "2022-03", "endDate": "", "current": true,
    "grade": "", "description": "Short summary of what you studied.",
    "knowledge": ["Data structures", "Laravel", "Agile"],
    "highlights": ["IEEE student branch member"]
  }],

  "experience": [{ "id": "", "company": "", "title": "", "employmentType": "Internship",
                   "location": "", "workArrangement": "Hybrid", "startDate": "2025-01", "endDate": "",
                   "current": true, "description": "", "responsibilities": [], "achievements": [],
                   "technologies": [], "skills": [] }],

  "skills": [{ "id": "laravel", "name": "Laravel", "category": "Frameworks",
               "icon": "https://…/laravel.svg", "onBookshelf": true }],

  "projects": [{ "id": "task-manager", "slug": "task-manager", "name": "Task Manager",
                 "category": "Mobile & Web", "status": "completed", "completedDate": "2025-04",
                 "featured": true, "order": 1, "summary": "", "description": "", "problem": "",
                 "techStack": ["Flutter", "Laravel"],
                 "architecture": { "summary": "", "layers": [{ "name": "API", "detail": "Laravel" }] },
                 "features": [], "challenges": [], "learnings": [],
                 "cover": { "src": "https://…/cover.png", "alt": "" },
                 "screenshots": [{ "src": "https://…/1.png", "alt": "", "caption": "" }],
                 "links": { "github": "https://github.com/…", "demo": "https://…" } }],

  "services": [], "testimonials": [], "achievements": [], "certificates": [], "notes": []
}
```

### Field notes
- Dates: `"YYYY-MM"` (or `"YYYY-MM-DD"`); `current: true` shows **Present**.
- Images and files: absolute URLs (e.g. Laravel `Storage::url()`), or paths relative to the site.
- Aliases also accepted for education: `school`, `degree`, `fieldOfStudy`, `start_date`, `end_date`, `is_current`, `skills` (→ knowledge), `activities` (→ highlights).
- Only `https`/`http` links are rendered; unsafe URLs are ignored.

## Suggested Filament resources
`Profile` (single record), `SocialLink`, `Education` (with a repeater/tags field for knowledge),
`Experience`, `Skill` (with icon upload), `Project` (cover + screenshots uploads, GitHub/demo URLs, order),
`Service`, `Testimonial`, `Note`. One controller assembles them into the response above.
