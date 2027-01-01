import {
  OG_CONTENT_TYPE,
  OG_SIZE,
  renderModeOgImage,
} from "@/lib/seo/ogTemplate";

export const alt =
  "VALORANT Imposter — Daily & Endless Odd One Out Game | ValoGuess";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderModeOgImage({
    badge: "Solo · Daily & Endless",
    accentColor: "#E5A93C",
    title: "Imposter",
    subtitle: "Three agents share a hidden trait — spot the odd one out.",
    bullets: [
      "Endless mode with 3 hearts & scaling difficulty",
      "Shared 5-round Daily lineup at 00:00 UTC",
      "Roles, abilities, origins & release era traits",
    ],
    footerLeft: "Play free as guest",
    previewTitle: "Find the Imposter",
    previewTag: "4 Agents",
    previewItems: [
      { label: "Viper", sub: "Controller", tone: "mint" },
      { label: "Brimstone", sub: "Controller", tone: "mint" },
      { label: "Omen", sub: "Controller", tone: "mint" },
      { label: "Jett", sub: "Imposter · Duelist", tone: "red" },
    ],
  });
}
