import {
  OG_CONTENT_TYPE,
  OG_SIZE,
  renderModeOgImage,
} from "@/lib/seo/ogTemplate";

export const alt =
  "VALORANT Ability Quiz — Ability Blitz Icon Guesser | ValoGuess";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderModeOgImage({
    badge: "Solo · Endless",
    accentColor: "#E5A93C",
    title: "Ability Blitz",
    subtitle: "Match VALORANT ability icons to the right agent before running out of hearts.",
    bullets: [
      "Covers C, Q, E, and X ability slots",
      "Escalating difficulty & combo multipliers",
      "HMAC-signed opaque icon proxy (no peeking)",
    ],
    footerLeft: "Play free as guest",
    previewTitle: "Signature Slot",
    previewTag: "Slot E",
    previewItems: [
      { label: "C · Basic", sub: "Utility icon", tone: "neutral" },
      { label: "Q · Basic", sub: "Tactical icon", tone: "neutral" },
      { label: "E · Signature", sub: "Match the agent", tone: "brass" },
      { label: "X · Ultimate", sub: "High-impact icon", tone: "red" },
    ],
  });
}
