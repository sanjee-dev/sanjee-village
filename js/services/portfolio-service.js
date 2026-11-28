/**
 * Portfolio content service — the only module that reads DATA.
 *
 * Every getter returns normalised, frozen data so the UI never has to guard
 * against missing fields. To move content to a REST API or CMS later, replace
 * the DATA import with a fetch + the same normalisers; the UI stays unchanged.
 */
import { DATA } from "../config/data.js";
import { asArray, asString, dateKey, deepFreeze, formatRange, hasItems, isNonEmptyString, readingTime } from "../utils/helpers.js";
import { isHttpUrl, isSafeUrl, isEmail } from "../utils/validation.js";

const safeUrl = (value) => (isSafeUrl(value) ? asString(value) : "");
const safeHttp = (value) => (isHttpUrl(value) ? asString(value) : "");
const image = (value) => {
  const src = safeUrl(value?.src ?? value);
  return src ? { src, alt: asString(value?.alt) } : null;
};

/* ---------------------------------------------------------------- normalisers */

function normaliseProfile(raw = {}) {
  const location = raw.location ?? {};
  return {
    name: asString(raw.name),
    displayName: asString(raw.displayName) || asString(raw.name),
    role: asString(raw.role),
    location: {
      city: asString(location.city),
      country: asString(location.country),
      label: [asString(location.city), asString(location.country)].filter(Boolean).join(", ")
    },
    tagline: asString(raw.tagline),
    bio: asString(raw.bio),
    shortBio: asString(raw.shortBio),
    interests: asArray(raw.interests).map(asString).filter(Boolean),
    direction: asString(raw.direction),
    profileImage: safeUrl(raw.profileImage),
    profileImageAlt: asString(raw.profileImageAlt) || `Portrait of ${asString(raw.name)}`,
    homeHeroImage: safeUrl(raw.homeHeroImage) || safeUrl(raw.profileImage),
    aboutSectionImage: safeUrl(raw.aboutSectionImage) || safeUrl(raw.profileImage),
    aboutPageImage: safeUrl(raw.aboutPageImage) || safeUrl(raw.profileImage),
    resume: safeUrl(raw.resume),
    availability: asString(raw.availability)
  };
}

function normaliseSocial(raw = {}) {
  const email = isEmail(raw.email) ? asString(raw.email) : "";
  return {
    email,
    facebook: safeHttp(raw.facebook),
    instagram: safeHttp(raw.instagram),
    linkedin: safeHttp(raw.linkedin),
    github: safeHttp(raw.github),
    website: safeHttp(raw.website),
    medium: safeHttp(raw.medium)
  };
}

function normaliseReference(raw = {}) {
  return {
    fullName: asString(raw.fullName),
    mobileNumber: asString(raw.mobileNumber),
    personalEmail: asString(raw.personalEmail),
    universityEmail: asString(raw.universityEmail),
    bedfordshireEmail: asString(raw.bedfordshireEmail),
    nationality: asString(raw.nationality),
    degree: asString(raw.degree),
    degreeAwardingUniversity: asString(raw.degreeAwardingUniversity),
    institution: asString(raw.institution),
    company: asString(raw.company),
    jobTitle: asString(raw.jobTitle)
  };
}

const MONTH_NAMES = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/**
 * LinkedIn-style dates: "YYYY-MM" (startDate / endDate) OR separate
 * startMonth + startYear / endMonth + endYear (month as 1–12 or "Jan"/"January").
 */
function composeDate(raw, prefix) {
  if (prefix === "") {
    // achievements: { month, year } or { date: "YYYY-MM" }
    return composeDate({ xDate: raw.date, xYear: raw.year, xMonth: raw.month }, "x");
  }
  const direct = asString(raw[`${prefix}Date`] ?? raw[`${prefix}_date`]);
  if (direct) return direct;
  const year = String(raw[`${prefix}Year`] ?? raw[`${prefix}_year`] ?? "").trim();
  if (!/^\d{4}$/.test(year)) return "";
  const monthRaw = String(raw[`${prefix}Month`] ?? raw[`${prefix}_month`] ?? "").trim().toLowerCase();
  let month = Number(monthRaw);
  if (!month) month = MONTH_NAMES.indexOf(monthRaw.slice(0, 3)) + 1;
  return month >= 1 && month <= 12 ? `${year}-${String(month).padStart(2, "0")}` : year;
}

const isPresent = (raw) => Boolean(raw.current ?? raw.present ?? raw.is_current ?? (String(raw.endDate ?? "").toLowerCase() === "present"));

/** Media attached to an entry: images (thumbnails) and links (documents, certificates…). */
function normaliseMedia(list) {
  return asArray(list)
    .map((item) => (typeof item === "string" ? { src: item } : item))
    .map((item) => ({
      title: asString(item?.title ?? item?.name),
      image: safeUrl(item?.image ?? item?.src ?? ""),
      url: safeHttp(item?.url ?? item?.link ?? "")
    }))
    .filter((item) => item.image || item.url);
}

/** Education, LinkedIn-style. Accepts backend aliases (school, degree, fieldOfStudy, skills). */
function normaliseEducation(raw) {
  const startDate = composeDate(raw, "start");
  const current = isPresent(raw);
  const endDate = current ? "" : composeDate(raw, "end");
  return {
    id: asString(raw.id ?? raw.slug),
    institution: asString(raw.institution ?? raw.school),
    qualification: asString(raw.qualification ?? raw.degree),
    field: asString(raw.field ?? raw.fieldOfStudy ?? raw.field_of_study),
    location: asString(raw.location),
    logo: image(raw.logo),
    startDate,
    endDate,
    current,
    period: formatRange(startDate, endDate, current && isNonEmptyString(startDate)),
    grade: asString(raw.grade),
    description: asString(raw.description),
    knowledge: asArray(raw.skills ?? raw.knowledge).map(asString).filter(Boolean),
    highlights: asArray(raw.highlights ?? raw.activities).map(asString).filter(Boolean),
    media: normaliseMedia(raw.media)
  };
}

function normaliseExperience(raw) {
  const current = isPresent(raw);
  return {
    id: asString(raw.id),
    company: asString(raw.company ?? raw.organization ?? raw.organisation),
    companyUrl: safeHttp(raw.companyUrl),
    logo: image(raw.logo),
    title: asString(raw.title),
    employmentType: asString(raw.employmentType ?? raw.employment_type),
    location: asString(raw.location),
    workArrangement: asString(raw.workArrangement ?? raw.locationType ?? raw.location_type ?? raw.type),
    startDate: composeDate(raw, "start"),
    endDate: current ? "" : composeDate(raw, "end"),
    current,
    description: asString(raw.description),
    responsibilities: asArray(raw.responsibilities).map(asString).filter(Boolean),
    achievements: asArray(raw.achievements).map(asString).filter(Boolean),
    technologies: asArray(raw.technologies).map(asString).filter(Boolean),
    skills: asArray(raw.skills).map(asString).filter(Boolean),
    media: normaliseMedia(raw.media)
  };
}

function normaliseSkill(raw) {
  return {
    id: asString(raw.id),
    name: asString(raw.name),
    category: asString(raw.category) || "Other",
    onBookshelf: raw.onBookshelf !== false,
    monogram: asString(raw.monogram),
    icon: safeUrl(raw.icon ?? raw.logo),
    color: /^#[0-9a-f]{6}$/i.test(asString(raw.color)) ? asString(raw.color) : ""
  };
}

/** "mobile" / "web" from an explicit `type` (string or list), else inferred from the category. */
function projectTypes(raw) {
  const explicit = asArray(Array.isArray(raw.type) ? raw.type : [raw.type]).map((t) => asString(t).toLowerCase());
  const found = explicit.filter((t) => t === "mobile" || t === "web");
  if (found.length) return found;
  const text = asString(raw.category).toLowerCase();
  return ["mobile", "web"].filter((t) => text.includes(t));
}

function normaliseProject(raw) {
  const architecture = raw.architecture ?? {};
  const links = raw.links ?? {};
  return {
    id: asString(raw.id),
    slug: asString(raw.slug) || asString(raw.id),
    name: asString(raw.name),
    category: asString(raw.category),
    types: projectTypes(raw),
    status: ["completed", "in-progress", "archived"].includes(raw.status) ? raw.status : "",
    completedDate: asString(raw.completedDate),
    featured: Boolean(raw.featured),
    order: Number.isFinite(raw.order) ? raw.order : 999,
    summary: asString(raw.summary),
    description: asString(raw.description),
    problem: asString(raw.problem),
    techStack: asArray(raw.techStack).map(asString).filter(Boolean),
    architecture: {
      summary: asString(architecture.summary),
      layers: asArray(architecture.layers)
        .map((layer) => ({ name: asString(layer?.name), detail: asString(layer?.detail) }))
        .filter((layer) => layer.name)
    },
    features: asArray(raw.features).map(asString).filter(Boolean),
    challenges: asArray(raw.challenges).map(asString).filter(Boolean),
    learnings: asArray(raw.learnings).map(asString).filter(Boolean),
    cover: image(raw.cover),
    screenshots: asArray(raw.screenshots)
      .map((shot) => ({ ...image(shot), caption: asString(shot?.caption) }))
      .filter((shot) => shot.src),
    links: { github: safeHttp(links.github), demo: safeHttp(links.demo) }
  };
}

const NOTE_BLOCKS = new Set(["p", "h2", "h3", "list", "code", "quote", "image"]);

function normaliseNote(raw) {
  const content = asArray(raw.content)
    .filter((block) => block && NOTE_BLOCKS.has(block.type))
    .map((block) => ({
      type: block.type,
      text: asString(block.text),
      items: asArray(block.items).map(asString).filter(Boolean),
      code: typeof block.code === "string" ? block.code : "",
      lang: asString(block.lang),
      src: safeUrl(block.src),
      alt: asString(block.alt),
      caption: asString(block.caption)
    }));
  return {
    id: asString(raw.id),
    slug: asString(raw.slug) || asString(raw.id),
    title: asString(raw.title),
    description: asString(raw.description),
    category: asString(raw.category),
    tags: asArray(raw.tags).map(asString).filter(Boolean),
    cover: image(raw.cover),
    publishDate: asString(raw.publishDate),
    readingTime: Number.isFinite(raw.readingTime) && raw.readingTime > 0 ? raw.readingTime : readingTime(content),
    status: raw.status === "published" ? "published" : "draft",
    sample: Boolean(raw.sample),
    externalUrl: safeHttp(raw.externalUrl),
    content
  };
}

/** Place → medal tier: 1 gold, 2 silver, 3 bronze, 0 other (finalist / participation / certificate). */
function placeTier(place) {
  const text = asString(place).toLowerCase();
  if (/(^|\b)(1st|first|winner|champion|gold)/.test(text)) return 1;
  if (/(^|\b)(2nd|second|runner|silver)/.test(text)) return 2;
  if (/(^|\b)(3rd|third|bronze)/.test(text)) return 3;
  return 0;
}

/** Competition / award entry. */
function normaliseAchievement(raw) {
  const team = raw.team && typeof raw.team === "object" ? raw.team : {};
  const members = asArray(raw.members ?? team.members).map(asString).filter(Boolean);
  const teamName = asString(raw.teamName ?? team.name);
  const date = composeDate(raw, "") || composeDate(raw, "date") || asString(raw.date ?? raw.issueDate);
  return {
    id: asString(raw.id),
    title: asString(raw.title ?? raw.competition ?? raw.name),
    place: asString(raw.place ?? raw.result ?? raw.award),
    tier: placeTier(raw.place ?? raw.result ?? raw.award),
    issuer: asString(raw.organizer ?? raw.issuer),
    date,
    description: asString(raw.description),
    skills: asArray(raw.skills).map(asString).filter(Boolean),
    media: normaliseMedia(raw.media),
    solo: !teamName && !members.length ? true : Boolean(raw.solo),
    teamName,
    members,
    url: safeHttp(raw.url)
  };
}

function normaliseSimpleRecord(raw) {
  return {
    id: asString(raw.id),
    title: asString(raw.title),
    issuer: asString(raw.issuer),
    date: asString(raw.date ?? raw.issueDate),
    description: asString(raw.description),
    credentialId: asString(raw.credentialId),
    url: safeHttp(raw.url)
  };
}

/* --------------------------------------------------------------- build store */

let store = deepFreeze(buildStore(DATA));

/**
 * Load content from the backend when DATA.api.baseUrl is set
 * (GET {baseUrl}/portfolio → same JSON shape as DATA, see docs/backend-api.md).
 * Falls back to the static DATA if the API is missing, slow or fails, so the
 * site always renders. Call once before the first scene renders.
 */
export async function loadPortfolio({ timeout = 6000 } = {}) {
  const configuredBaseUrl = asString(DATA.api?.baseUrl).trim();
  const hostname = globalThis.location?.hostname?.toLowerCase() ?? "";
  const isLocalHost = ["localhost", "127.0.0.1", "::1"].includes(hostname);
  const baseUrl = configuredBaseUrl === "auto"
    ? (isLocalHost ? "http://127.0.0.1:8000/api" : hostname ? "/api" : "")
    : configuredBaseUrl.replace(/\/+$/, "");
  if (!baseUrl) return { source: "static" };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(`${baseUrl}/portfolio?ts=${Date.now()}`, {
      headers: { Accept: "application/json", "Cache-Control": "no-cache" },
      cache: "no-store",
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    const remote = json?.data ?? json; // Laravel API resources wrap payloads in { data: … }
    // Remote sections override static ones; anything missing keeps the static value.
    store = deepFreeze(buildStore({ ...DATA, ...remote, api: DATA.api, assets: { ...DATA.assets, ...(remote.assets ?? {}) } }));
    return { source: "api" };
  } catch (error) {
    console.info("Portfolio API unavailable — using static content.", error?.message ?? error);
    return { source: "static" };
  } finally {
    clearTimeout(timer);
  }
}

function buildStore(data) {
  const profile = normaliseProfile(data.profile);
  const social = normaliseSocial(data.social);
  const education = asArray(data.education).map(normaliseEducation).filter((entry) => entry.institution);
  const experience = asArray(data.experience)
    .map(normaliseExperience)
    .filter((entry) => entry.company || entry.title)
    .sort((a, b) => Number(b.current) - Number(a.current) || dateKey(b.startDate) - dateKey(a.startDate));
  const skills = asArray(data.skills).map(normaliseSkill).filter((skill) => skill.name);
  const projects = asArray(data.projects)
    .map(normaliseProject)
    .filter((project) => project.name && project.slug)
    .sort((a, b) => a.order - b.order);
  const notes = asArray(data.notes)
    .map(normaliseNote)
    .filter((note) => note.title && note.slug && note.status === "published")
    .sort((a, b) => dateKey(b.publishDate) - dateKey(a.publishDate));

  const skillName = new Map(skills.map((skill) => [skill.id, skill.name]));
  const services = asArray(data.services)
    .map((raw) => ({
      id: asString(raw.id),
      title: asString(raw.title),
      description: asString(raw.description),
      icon: asString(raw.icon),
      skills: asArray(raw.skills).map((id) => skillName.get(id)).filter(Boolean)
    }))
    .filter((service) => service.title);

  const journey = asArray(data.journey)
    .map((raw) => resolveJourney(raw, { education, experience }))
    .filter((entry) => entry.title);

  const contact = data.contactForm ?? {};

  return {
    site: {
      title: asString(data.site?.title) || profile.name,
      siteLabel: asString(data.site?.siteLabel) || "portfolio.dev",
      description: asString(data.site?.description),
      lang: asString(data.site?.lang) || "en"
    },
    profile,
    reference: normaliseReference(data.reference),
    social,
    education,
    experience,
    skills,
    services,
    journey,
    projects,
    notes,
    testimonials: asArray(data.testimonials)
      .map((raw) => ({
        id: asString(raw.id),
        paragraphs: asString(raw.quote).split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean),
        name: asString(raw.name),
        role: asString(raw.role),
        company: asString(raw.company),
        url: safeHttp(raw.url),
        sample: Boolean(raw.sample)
      }))
      .filter((item) => item.paragraphs.length && item.name),
    achievements: asArray(data.achievements).map(normaliseAchievement).filter((item) => item.title)
      .sort((a, b) => dateKey(b.date) - dateKey(a.date)),
    certificates: asArray(data.certificates).map(normaliseSimpleRecord).filter((item) => item.title),
    features: {
      ctaDuck: data.features?.ctaDuck !== false,
      mascot: data.features?.mascot !== false
    },
    copy: {
      servicesIntro: asString(data.copy?.servicesIntro),
      toolsIntro: asString(data.copy?.toolsIntro)
    },
    contactForm: {
      endpoint: safeHttp(contact.endpoint),
      method: asString(contact.method).toUpperCase() || "POST",
      minMessageLength: Number.isFinite(contact.minMessageLength) ? contact.minMessageLength : 20,
      maxMessageLength: Number.isFinite(contact.maxMessageLength) ? contact.maxMessageLength : 2000
    },
    assets: normaliseAssets(data.assets)
  };
}

function resolveJourney(raw, { education, experience }) {
  const entry = {
    id: asString(raw.id),
    stage: asString(raw.stage),
    title: asString(raw.title),
    place: asString(raw.place),
    period: asString(raw.period),
    description: asString(raw.description),
    pin: {
      x: Number.isFinite(raw.pin?.x) ? raw.pin.x : 50,
      y: Number.isFinite(raw.pin?.y) ? raw.pin.y : 50
    }
  };
  const ref = raw.ref;
  if (ref?.type === "education") {
    const record = education.find((item) => item.id === ref.id);
    if (record) {
      entry.title ||= record.qualification || record.institution;
      entry.place ||= record.qualification ? record.institution : record.location;
      entry.period ||= record.period;
      entry.description ||= record.description;
    }
  } else if (ref?.type === "experience") {
    const record = experience.find((item) => item.id === ref.id);
    if (record) {
      entry.title ||= record.title;
      entry.place ||= record.company;
      entry.period ||= formatRange(record.startDate, record.endDate, record.current);
      entry.description ||= record.description;
    }
  }
  return entry;
}

function normaliseAssets(raw = {}) {
  const pick = (value) => safeUrl(value);
  const village = raw.village ?? {};
  const room = raw.room ?? {};
  const character = raw.character ?? {};
  const houses = village.houses ?? {};
  return {
    village: {
      sky: pick(village.sky),
      clouds: pick(village.clouds),
      mountains: pick(village.mountains),
      hills: pick(village.hills),
      trees: pick(village.trees),
      main: pick(village.main ?? village.background),
      foreground: pick(village.foreground),
      houses: Object.fromEntries(Object.entries(houses).map(([key, value]) => [key, pick(value)]))
    },
    room: { background: pick(room.background) },
    character: {
      image: pick(character.image),
      walkSheet: pick(character.walkSheet ?? character.spritesheet),
      walkFrames: Number.isFinite(character.walkFrames) && character.walkFrames > 0 ? character.walkFrames : 6
    },
    audio: { ambient: pick(raw.audio?.ambient) }
  };
}

/* ------------------------------------------------------------------- public */

export const getSite = () => store.site;
export const getProfile = () => store.profile;
export const getReference = () => store.reference;
export const getSocial = () => store.social;
export const getEducation = () => store.education;
export const getExperience = () => store.experience;
export const getSkills = () => store.skills;
export const getBookshelfSkills = () => store.skills.filter((skill) => skill.onBookshelf);
export const getServices = () => store.services;
export const getJourney = () => store.journey;
export const getProjects = () => store.projects;
export const getProject = (slug) => store.projects.find((project) => project.slug === slug) ?? null;
export const getNotes = () => store.notes;
export const getNote = (slug) => store.notes.find((note) => note.slug === slug) ?? null;
export const getAchievements = () => store.achievements;
export const getCertificates = () => store.certificates;
export const getContactConfig = () => store.contactForm;
export const getAssets = () => store.assets;
export const getCopy = () => store.copy;
export const getFeatures = () => store.features;
export const getTestimonials = () => store.testimonials;

/** Whether a named DATA list has content (used to show/hide optional UI). */
export const hasContent = (key) => Array.isArray(store[key]) && store[key].length > 0;

/** Labels of the configured social links, in display order. */
export function getSocialLabels() {
  const { github, linkedin, email, website } = store.social;
  return [github && "GitHub", linkedin && "LinkedIn", email && "Email", website && "Website"].filter(Boolean);
}

export const hasResume = () => isNonEmptyString(store.profile.resume);
export const hasSocialLinks = () => Object.values(store.social).some(Boolean);

/** Skills grouped by category, preserving DATA order. */
export function getSkillsByCategory() {
  const groups = new Map();
  for (const skill of store.skills) {
    if (!groups.has(skill.category)) groups.set(skill.category, []);
    groups.get(skill.category).push(skill);
  }
  return Array.from(groups, ([category, items]) => ({ category, items }));
}

/** Which case-study sections have content (drives the table of contents). */
export function projectSections(project) {
  return [
    { id: "overview", label: "Overview", present: Boolean(project.description || hasItems(project.screenshots)) },
    { id: "problem", label: "The Problem", present: Boolean(project.problem) },
    { id: "tech-stack", label: "Tech Stack", present: hasItems(project.techStack) },
    { id: "architecture", label: "Architecture", present: Boolean(project.architecture.summary || hasItems(project.architecture.layers)) },
    { id: "features", label: "Key Features", present: hasItems(project.features) },
    { id: "challenges", label: "Challenges", present: hasItems(project.challenges) },
    { id: "learnings", label: "What I Learned", present: hasItems(project.learnings) }
  ].filter((section) => section.present);
}

/** Note categories actually in use (for filters). */
export function getNoteCategories() {
  return Array.from(new Set(store.notes.map((note) => note.category).filter(Boolean)));
}
