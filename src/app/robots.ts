import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/solo",
          "/map-callouts",
          "/ability-blitz",
          "/kill-or-tag",
          "/imposter",
          "/casefile",
          "/guess-agent",
          "/third-wheel",
          "/callouts",
          "/faq",
          "/privacy",
          "/terms",
          "/llms.txt",
          "/opengraph-image",
          "/twitter-image",
        ],
        disallow: [
          "/daily",
          "/daily/",
          "/lobby",
          "/lobby/",
          "/leaderboard",
          "/leaderboard/",
          "/p",
          "/p/",
          "/game",
          "/game/",
          "/r",
          "/r/",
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
