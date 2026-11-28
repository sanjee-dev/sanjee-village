/**
 * Paper-style popup for room hotspots: warm paper, thin ink border, taped
 * top, slight tilt, fade + scale in. Built on the accessible modal.
 */
import { openModal } from "./modal.js";

export function openPopup({ title, eyebrow, content, onClose, width = "40rem" }) {
  return openModal({ title, eyebrow, content, onClose, width, variant: "paper", className: "popup" });
}
