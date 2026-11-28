/**
 * Developer room hotspot layout. Positions are percentages of the room stage
 * (which has a fixed aspect ratio), so they stay aligned with the artwork at
 * every screen size. If you replace the room artwork, adjust x/y/w/h here.
 *
 * `panel` names the popup content renderer in scenes/room.js.
 * `requires` hides a hotspot until that DATA list has content.
 */
export const ROOM = Object.freeze({
  aspectRatio: 16 / 10,

  hotspots: Object.freeze([
    Object.freeze({ id: "laptop", label: "Laptop", title: "Experience", tooltip: "Laptop — Experience", panel: "experience", x: 41, y: 49, w: 13, h: 13 }),
    Object.freeze({ id: "bookshelf", label: "Bookshelf", title: "Tools I Use", tooltip: "Bookshelf — Tools I use", panel: "tools", x: 3, y: 18, w: 17, h: 64 }),
    Object.freeze({ id: "map", label: "Trail map", title: "Journey", tooltip: "Map — My journey", panel: "journey", x: 23, y: 13, w: 15, h: 23 }),
    Object.freeze({ id: "window", label: "Window", title: "A Little About Me", tooltip: "Window — About me", panel: "about", x: 62, y: 9, w: 17, h: 30 }),
    Object.freeze({ id: "corkboard", label: "Corkboard", title: "What I Do", tooltip: "Corkboard — What I do", panel: "services", x: 41, y: 9, w: 17, h: 22 }),
    Object.freeze({ id: "typewriter", label: "Notebook & typewriter", title: "Notes on Tech", tooltip: "Typewriter — Notes on tech", panel: "notes", x: 57, y: 52, w: 11, h: 11 }),
    Object.freeze({ id: "shelf", label: "Wall shelf", title: "Find Me Online", tooltip: "Books — Find me online", panel: "social", x: 82, y: 13, w: 16, h: 23 }),
    Object.freeze({ id: "letters", label: "Letter tray", title: "Kind Words from Colleagues", tooltip: "Letters — Kind words", panel: "testimonials", requires: "testimonials", x: 21, y: 58, w: 10, h: 7 }),
    Object.freeze({ id: "phone", label: "Phone", title: "Get in Touch", tooltip: "Phone — Contact", panel: "contact", x: 84, y: 55, w: 9, h: 13 })
  ])
});
