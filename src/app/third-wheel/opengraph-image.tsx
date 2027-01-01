import {
  OG_CONTENT_TYPE,
  OG_SIZE,
  renderModeOgImage,
} from "@/lib/seo/ogTemplate";

export const alt =
  "Third Wheel — 3-Player VALORANT Guessing Game | ValoGuess";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderModeOgImage({
    badge: "3 Players · Beta",
    accentColor: "#E5A93C",
    title: "Third Wheel",
    subtitle: "One player picks a secret agent and gives clues while the other two guess.",
    bullets: [
      "Unlimited custom clues + Clue Ideas deck",
      "Stump & Split scoring modes for trios",
      "Server-redacted fair play until reveal",
    ],
    footerLeft: "Play free as guest",
    previewTitle: "Clue Table",
    previewTag: "3P Trio",
    previewItems: [
      { label: "Secret Pick", sub: "Locked on server", tone: "brass" },
      { label: "Custom Clues", sub: "Unlimited by default", tone: "mint" },
      { label: "Stump Mode", sub: "Outlast both guessers", tone: "red" },
      { label: "Split Mode", sub: "Crack exactly one", tone: "neutral" },
    ],
  });
}
