import {
  OG_CONTENT_TYPE,
  OG_SIZE,
  renderModeOgImage,
} from "@/lib/seo/ogTemplate";

export const alt =
  "VALORANT Map Callouts Quiz — GeoGuessr-Style Pinpoint Game | ValoGuess";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderModeOgImage({
    badge: "Solo · Endless",
    accentColor: "#147555",
    title: "Map Callouts",
    subtitle: "GeoGuessr for VALORANT. Drop pins on 273 official Riot callouts.",
    bullets: [
      "All 13 maps including Abyss, Corrode & Summit",
      "Attack / Defend flip and 4× scroll zoom",
      "0–5,000 closeness score with distance line",
    ],
    footerLeft: "Play free as guest",
    previewTitle: "Ascent · A Tree",
    previewTag: "4,820 pts",
    previewItems: [
      { label: "13 Maps", sub: "Official Riot layouts", tone: "mint" },
      { label: "273 Spots", sub: "Verified coordinates", tone: "neutral" },
      { label: "Flip Side", sub: "Attack / Defend (R)", tone: "brass" },
      { label: "4× Zoom", sub: "Pinpoint precision", tone: "red" },
    ],
  });
}
