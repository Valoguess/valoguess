import type { NextConfig } from "next";

function buildConnectSrc(): string {
  const sources = new Set<string>([
    "'self'",
    "https://res.cloudinary.com",
    "https://valoguess.fun",
  ]);
  const rawSocketUrl = process.env.NEXT_PUBLIC_SOCKET_SERVER_URL?.trim();
  if (rawSocketUrl) {
    try {
      const parsed = new URL(rawSocketUrl);
      sources.add(parsed.origin);
      if (parsed.protocol === "https:") {
        sources.add(`wss://${parsed.host}`);
      } else if (parsed.protocol === "http:") {
        sources.add(`ws://${parsed.host}`);
      }
    } catch {
    }
  }
  return Array.from(sources).join(" ");
}

const contentSecurityPolicy = [
  "default-src 'self'",
  process.env.NODE_ENV === "production"
    ? "script-src 'self' 'unsafe-inline'"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://res.cloudinary.com https://*.googleusercontent.com https://lh3.googleusercontent.com",
  "font-src 'self' data:",
  "media-src 'self' data: blob:",
  `connect-src ${buildConnectSrc()}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: contentSecurityPolicy,
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
];

const nextConfig: NextConfig = {
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  cacheMaxMemorySize: 16 * 1024 * 1024,
  serverExternalPackages: ["pino", "pino-pretty"],
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  images: {
    unoptimized: true,
    qualities: [75, 90, 100],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  poweredByHeader: false,

  async redirects() {
    return [
      {
        source: "/play-callouts",
        destination: "/callouts",
        permanent: true,
      },
      {
        source: "/play-third-wheel",
        destination: "/third-wheel",
        permanent: true,
      },
      {
        source: "/join/:code",
        destination: "/r/:code",
        permanent: true,
      },
    ];
  },

  async headers() {
    const immutableCache = [
      {
        key: "Cache-Control",
        value: "public, max-age=31536000, immutable",
      },
    ];
    const weeklyCache = [
      {
        key: "Cache-Control",
        value: "public, max-age=604800, stale-while-revalidate=86400",
      },
    ];

    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/agents/:path*",
        headers: immutableCache,
      },
      {
        source: "/banners/:path*",
        headers: immutableCache,
      },
      {
        source: "/callouts/:path+",
        headers: immutableCache,
      },
      {
        source: "/showcase/:path*",
        headers: immutableCache,
      },
      {
        source: "/sounds/:path*",
        headers: immutableCache,
      },
      {
        source: "/icons/:path*",
        headers: immutableCache,
      },
      {
        source: "/logo.svg",
        headers: weeklyCache,
      },
      {
        source: "/logo.webp",
        headers: weeklyCache,
      },
      {
        source: "/favicon.ico",
        headers: weeklyCache,
      },
      {
        source: "/llms.txt",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400",
          },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
