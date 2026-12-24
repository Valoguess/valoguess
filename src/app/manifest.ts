import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ValoGuess — VALORANT Party & Deduction Games",
    short_name: "ValoGuess",
    description:
      "Play free multiplayer VALORANT browser games with friends: 1v1 Guess the Agent and 4–10 player Callouts (5×5 word deduction).",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#181A1C",
    theme_color: "#E8454E",
    categories: ["games", "entertainment", "strategy"],
    icons: [
      {
        src: "/logo.webp",
        sizes: "192x192 512x512",
        type: "image/webp",
        purpose: "any",
      },
      {
        src: "/logo.webp",
        sizes: "192x192 512x512",
        type: "image/webp",
        purpose: "maskable",
      },
    ],
  };
}
