import {
  OG_CONTENT_TYPE,
  OG_SIZE,
  renderModeOgImage,
} from "@/lib/seo/ogTemplate";

export const alt =
  "Free VALORANT Solo Games — Daily Puzzles & Endless Modes | ValoGuess";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderModeOgImage({
    badge: "1 Player · Free",
    accentColor: "#147555",
    title: "Solo Modes",
    subtitle: "Endless drills and daily VALORANT puzzles for queue downtime.",
    bullets: [
      "GeoGuessr-style Map Callouts across 13 maps",
      "Ability Blitz, Kill or Tag? & Imposter",
      "Shared Daily Casefile at 00:00 UTC",
    ],
    footerLeft: "Play free as guest",
    previewTitle: "Solo Hub",
    previewTag: "5 Games",
    previewItems: [
      { label: "Map Callouts", sub: "13 maps · 273 spots", tone: "mint" },
      { label: "Ability Blitz", sub: "Icon streak quiz", tone: "brass" },
      { label: "Kill or Tag?", sub: "Damage & buy math", tone: "red" },
      { label: "Casefile", sub: "Daily 4-clue puzzle", tone: "neutral" },
    ],
  });
}
