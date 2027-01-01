import type { Metadata, Viewport } from "next";
import { Archivo, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner"
import { AuthInitializer } from "@/components/AuthInitializer";
import { ThemeProvider } from "@/components/ThemeProvider";
import { PwaRegistrar } from "@/components/PwaRegistrar";
import { VersionWatcher } from "@/components/VersionWatcher";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-archivo",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["500", "600", "700"],
  display: "swap",
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#181A1C" },
    { media: "(prefers-color-scheme: light)", color: "#DCE6F2" },
  ],
  colorScheme: "dark light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const SITE_URL = "https://valoguess.fun";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ValoGuess — Free VALORANT Solo & Multiplayer Browser Games",
    template: "%s | ValoGuess",
  },
  description:
    "Play free VALORANT browser games with no sign-up: GeoGuessr-style Map Callouts, Ability Blitz, Kill or Tag?, Daily Casefile, Imposter, 1v1 Guess the Agent, Third Wheel & Callouts.",
  applicationName: "ValoGuess",
  authors: [{ name: "ValoGuess", url: SITE_URL }],
  generator: "Next.js",
  keywords: [
    "ValoGuess",
    "valoguess.fun",
    "Valorant GeoGuessr",
    "GeoGuessr for Valorant",
    "Valorant map callouts quiz",
    "Valorant ability quiz",
    "Valorant damage quiz",
    "Valorant daily game",
    "Valdle alternative",
    "Valorant Guess Who",
    "Valorant Codenames",
    "Valorant Callouts game",
    "Valorant 3 player game",
    "Third Wheel Valorant",
    "Valorant solo games",
    "Valorant party game",
    "Valorant browser game",
  ],
  referrer: "origin-when-cross-origin",
  creator: "ValoGuess",
  publisher: "ValoGuess",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "ValoGuess — Free VALORANT Solo & Multiplayer Browser Games",
    description:
      "Play GeoGuessr-style Map Callouts, Ability Blitz, Kill or Tag?, Daily Casefile, Imposter, 1v1 Guess the Agent, 3p Third Wheel & 4–10p Callouts free in your browser.",
    url: SITE_URL,
    siteName: "ValoGuess",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ValoGuess — Free VALORANT Solo & Multiplayer Browser Games",
    description:
      "Solo Map Callouts (Valorant GeoGuessr), Ability Blitz, Kill or Tag?, Daily Casefile, Imposter & multiplayer party games on valoguess.fun. Instant guest play.",
    site: "@playvaloguess",
    creator: "@playvaloguess",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ValoGuess",
  },
  manifest: "/manifest.webmanifest",
  category: "game",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "ValoGuess",
      description:
        "Free solo & multiplayer VALORANT browser games: GeoGuessr-style Map Callouts, Ability Blitz, Kill or Tag?, Daily Casefile, Imposter, 1v1 Guess the Agent, 3-player Third Wheel, and 4–10 player Callouts.",
      publisher: {
        "@type": "Organization",
        name: "ValoGuess",
        url: SITE_URL,
        email: "playvaloguess@gmail.com",
        sameAs: [
          "https://x.com/playvaloguess",
          "https://youtube.com/@playvaloguess",
          "https://discord.gg/tRe56STQd",
          "https://github.com/valoguess",
        ],
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/logo.webp`,
        },
      },
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#webapp`,
      url: SITE_URL,
      name: "ValoGuess",
      applicationCategory: "GameApplication",
      operatingSystem: "All",
      browserRequirements: "Requires JavaScript. Requires HTML5.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      description:
        "Play solo & multiplayer VALORANT deduction and trivia games online: Map Callouts (GeoGuessr for VALORANT), Ability Blitz, Kill or Tag?, Daily Casefile, Imposter, 1v1 Guess the Agent, 3-player Third Wheel, and 4–10 player Callouts.",
    },
    {
      "@type": "VideoGame",
      "@id": `${SITE_URL}/#game`,
      name: "ValoGuess",
      url: SITE_URL,
      genre: ["SinglePlayer", "Multiplayer", "Party Game", "Deduction", "Word Game", "Trivia", "Strategy"],
      gamePlatform: ["Web Browser", "PC", "Mobile"],
      numberOfPlayers: {
        "@type": "QuantitativeValue",
        minValue: 1,
        maxValue: 10,
      },
      playMode: ["SinglePlayer", "MultiPlayer"],
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(archivo.variable, inter.variable, jetbrainsMono.variable, "font-sans")}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-body antialiased bg-vg-canvas text-vg-ink">
        <ThemeProvider>
          <PwaRegistrar />
          <VersionWatcher />
          <AuthInitializer>
            {children}
            <Toaster />
          </AuthInitializer>
        </ThemeProvider>
      </body>
    </html>
  );
}
