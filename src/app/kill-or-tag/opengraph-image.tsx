import {
  OG_CONTENT_TYPE,
  OG_SIZE,
  renderModeOgImage,
} from "@/lib/seo/ogTemplate";

export const alt =
  "VALORANT Damage & Economy Quiz — Kill or Tag? | ValoGuess";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderModeOgImage({
    badge: "Solo · Endless",
    accentColor: "#E8454E",
    title: "Kill or Tag?",
    subtitle: "Rapid-fire VALORANT weapon damage falloff and buy-round economy quiz.",
    bullets: [
      "Updated Patch 9.10+ damage tables",
      "Operator, Vandal, Phantom, Spectre & more",
      "Instant math breakdown after every call",
    ],
    footerLeft: "Play free as guest",
    previewTitle: "Operator · 27m",
    previewTag: "1 Leg Hit",
    previewItems: [
      { label: "125 HP", sub: "Light Shield target", tone: "brass" },
      { label: "120 DMG", sub: "1×120 leg damage", tone: "red" },
      { label: "ALIVE", sub: "Survives on 5 HP", tone: "mint" },
      { label: "Eco Math", sub: "Credits & buy calls", tone: "neutral" },
    ],
  });
}
