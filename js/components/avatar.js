/** Profile photo with the illustrated character as a graceful fallback. */
import { h } from "../utils/dom.js";
import { imageWithFallback } from "../utils/assets.js";
import { characterAvatarArt } from "../art/character-art.js";
import { getProfile } from "../services/portfolio-service.js";

export function createAvatar({ size = "6rem", lazy = true } = {}) {
  const profile = getProfile();
  return h(
    "div",
    { class: "avatar", style: { "--avatar-size": size } },
    imageWithFallback({
      src: profile.profileImage,
      alt: profile.profileImageAlt,
      lazy,
      fallback: () => {
        const art = characterAvatarArt();
        art.setAttribute("role", "img");
        art.setAttribute("aria-label", `Illustrated avatar of ${profile.displayName}`);
        art.removeAttribute("aria-hidden");
        return art;
      }
    })
  );
}
