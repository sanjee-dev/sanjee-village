/**
 * Village layout & game tuning. Pure scene configuration — no personal content.
 *
 * Coordinate system: world units. The world is WORLD.width × WORLD.height
 * units; x grows to the right, y grows downward, the walkable ground line is
 * at WORLD.groundY. The renderer scales world units uniformly to the screen.
 */
export const WORLD = Object.freeze({
  width: 4800,
  height: 1000,
  groundY: 830,

  /** At least this many world units stay visible horizontally. On portrait
   * phones the scene is therefore scaled by viewport height (nearly fills it). */
  minVisibleWidth: 480,

  /** Camera keeps the character at this fraction of the screen width. */
  cameraAnchor: 0.42,
  cameraSmoothing: 8, // higher = snappier follow

  /** Parallax factors (1 = moves with the path; >1 = foreground). */
  parallax: Object.freeze({
    clouds: 0.1,
    mountains: 0.2,
    hills: 0.4,
    mid: 0.7,
    ground: 1,
    foreground: 1.3
  }),

  character: Object.freeze({
    width: 96,
    height: 160,
    startX: 330,
    maxSpeed: 190,     // walk (units/s) — matches the rig's zero-slip stride
    runSpeed: 360,     // Shift / joystick fully pushed
    acceleration: 900,
    runAcceleration: 1300,
    deceleration: 1500,
    tapArriveDistance: 6
  }),

  /** Solid ranges the character cannot pass (end-of-world fences). */
  obstacles: Object.freeze([
    Object.freeze({ id: "fence-west", from: 0, to: 240 }),
    Object.freeze({ id: "fence-east", from: 4560, to: 4800 })
  ]),

  /** Distance from a door (in units) at which a building becomes enterable. */
  interactionRange: 170,

  /**
   * Six stations, left → right. `x` = centre of the building (world units),
   * `kind` = which illustration (js/art/village-theme.js), `route` = what
   * entering opens.
   */
  buildings: Object.freeze([
    Object.freeze({ id: "start", label: "START", hint: "Welcome cottage — home", route: "home", x: 560, kind: "start" }),
    Object.freeze({ id: "work", label: "PROJECTS", hint: "Dev Workshop — projects & case studies", route: "work", x: 1320, kind: "workshop" }),
    Object.freeze({ id: "skills", label: "SKILLS", hint: "Server Shed — tools I use", route: "room/bookshelf", x: 2080, kind: "shed" }),
    Object.freeze({ id: "experience", label: "EXPERIENCE", hint: "Office — internships & experience", route: "experience", x: 2840, kind: "office" }),
    Object.freeze({ id: "about", label: "ABOUT", hint: "Home — my developer room", route: "room", x: 3600, kind: "home" }),
    Object.freeze({ id: "contact", label: "CONTACT", hint: "Post office — say hello", route: "contact", x: 4330, kind: "post" })
  ])
});

/** Look up the building whose route matches (used to return to its door). */
export function buildingForRoute(route) {
  return WORLD.buildings.find((building) => building.route === route) ?? null;
}
