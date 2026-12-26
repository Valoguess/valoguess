import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "ValoGuess — VALORANT Party & Deduction Games",
    short_name: "ValoGuess",
    description:
      "Play free multiplayer VALORANT browser games with friends: 1v1 Guess the Agent and 4–10 player Callouts (5×5 word deduction).",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#181A1C",
    theme_color: "#181A1C",
    categories: ["games", "entertainment", "strategy"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Guess the Agent",
        short_name: "1v1 Agent",
        description: "Start a 1v1 Guess the Agent match",
        url: "/guess-agent",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Third Wheel",
        short_name: "Third Wheel",
        description: "Start a 3-player Third Wheel match",
        url: "/third-wheel",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Callouts",
        short_name: "Callouts",
        description: "Start a 4–10 player Callouts match",
        url: "/callouts",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
