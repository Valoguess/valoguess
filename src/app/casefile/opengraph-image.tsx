import {
  OG_CONTENT_TYPE,
  OG_SIZE,
  renderModeOgImage,
} from "@/lib/seo/ogTemplate";

export const alt =
  "VALORANT Daily Casefile — 4-Clue Agent Deduction Puzzle | ValoGuess";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderModeOgImage({
    badge: "Solo · Daily",
    accentColor: "#147555",
    title: "Daily Casefile",
    subtitle: "Ask 4 yes/no clue questions and crack today's secret agent in 1 guess.",
    bullets: [
      "Full 30-agent suspect board",
      "Shared daily secret agent at 00:00 UTC",
      "Server-salted & locked anti-cheat",
    ],
    footerLeft: "Play free as guest",
    previewTitle: "Clue Log",
    previewTag: "4 Max",
    previewItems: [
      { label: "Has a Wall?", sub: "YES", tone: "mint" },
      { label: "Female?", sub: "YES", tone: "mint" },
      { label: "Can Reveal?", sub: "NO", tone: "red" },
      { label: "Final Guess", sub: "1 shot to solve", tone: "brass" },
    ],
  });
}
