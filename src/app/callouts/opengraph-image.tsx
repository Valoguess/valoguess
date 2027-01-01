import {
  OG_CONTENT_TYPE,
  OG_SIZE,
  renderModeOgImage,
} from "@/lib/seo/ogTemplate";

export const alt =
  "Callouts — 4–10 Player VALORANT 5×5 Word Game | ValoGuess";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderModeOgImage({
    badge: "4–10 Players",
    accentColor: "#1D4ED8",
    title: "Callouts",
    subtitle: "5×5 team word deduction built for VALORANT squads & watch parties.",
    bullets: [
      "245+ Agents, Maps, Weapons, Abilities & VCT words",
      "Server-masked IGL keycard (zero peeking)",
      "Hidden Spike card & rotated-IGL rematches",
    ],
    footerLeft: "Play free as guest",
    previewTitle: "5×5 Keycard",
    previewTag: "Squads",
    previewItems: [
      { label: "Ascent", sub: "Attack card", tone: "red" },
      { label: "Vandal", sub: "Defense card", tone: "blue" },
      { label: "Clutch", sub: "Neutral", tone: "neutral" },
      { label: "Spike", sub: "Instant loss", tone: "brass" },
    ],
  });
}
