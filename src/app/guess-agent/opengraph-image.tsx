import {
  OG_CONTENT_TYPE,
  OG_SIZE,
  renderModeOgImage,
} from "@/lib/seo/ogTemplate";

export const alt =
  "Guess the Agent — 1v1 VALORANT Guess Who | ValoGuess";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderModeOgImage({
    badge: "1v1 Duel",
    accentColor: "#147555",
    title: "Guess the Agent",
    subtitle: "Real-time 1v1 VALORANT Guess Who across all 30 agents.",
    bullets: [
      "Easy, Balanced, Hard preset decks & Freeform",
      "Stamp out suspects and track live series score",
      "Private party link with instant rematches",
    ],
    footerLeft: "Play free as guest",
    previewTitle: "Suspect Board",
    previewTag: "30 Agents",
    previewItems: [
      { label: "Jett", sub: "Active suspect", tone: "mint" },
      { label: "Omen", sub: "Stamped OUT", tone: "red" },
      { label: "Chamber", sub: "Active suspect", tone: "mint" },
      { label: "Clove", sub: "Stamped OUT", tone: "red" },
    ],
  });
}
