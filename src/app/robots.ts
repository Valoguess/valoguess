import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/guess-agent",
          "/play-callouts",
          "/faq",
          "/privacy",
          "/terms",
          "/llms.txt",
          "/opengraph-image",
          "/twitter-image",
        ],
        disallow: [
          "/lobby",
          "/lobby/",
          "/leaderboard",
          "/leaderboard/",
          "/play",
          "/play/",
          "/callouts",
          "/callouts/",
          "/game",
          "/game/",
          "/join",
          "/join/",
          "/admin",
          "/admin/",
          "/api/",
          "/settings",
          "/history",
          "/welcome",
        ],
      },
    ],
    sitemap: "https://valoguess.fun/sitemap.xml",
    host: "https://valoguess.fun",
  };
}
