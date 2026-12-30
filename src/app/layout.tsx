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
  variable: "--font-display",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

const jetbrainsMono = JetBrains_Mono({
  weight: ["500", "600", "700"],
  display: "swap",
  subsets: ["latin"],
  variable: "--font-mono-code",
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
    default: "ValoGuess — VALORANT Guess the Agent, Third Wheel & Callouts",
    template: "%s | ValoGuess",
  },
  description:
    "Play free multiplayer VALORANT browser games: 1v1 Guess the Agent, 3-player Third Wheel, and 4–10 player Callouts. Share a link — no sign-up.",
  applicationName: "ValoGuess",
  authors: [{ name: "ValoGuess", url: SITE_URL }],
  generator: "Next.js",
  keywords: [
    "ValoGuess",
    "valoguess.fun",
    "Valorant Guess Who",
    "Valorant guessing game",
    "Valorant Codenames",
    "Valorant Callouts game",
    "Valorant 3 player game",
    "Third Wheel Valorant",
    "Valorant party game",
    "Valorant browser game",
    "Valorant word game",
    "Valorant 1v1",
    "Valorant agent guesser",
    "guess the agent",
    "Valorant trivia",
    "Valorant mini game",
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
    title: "ValoGuess — VALORANT Guess the Agent, Third Wheel & Callouts",
    description:
      "Play free multiplayer VALORANT games in your browser: 1v1 Guess the Agent, 3-player Third Wheel, and 4–10 player Callouts (5×5 word deduction). Share a private party link and jump straight in.",
    url: SITE_URL,
    siteName: "ValoGuess",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ValoGuess — VALORANT Guess the Agent, Third Wheel & Callouts",
    description:
      "1v1 Guess the Agent, 3-player Third Wheel & 4–10 player Callouts in your browser on valoguess.fun. Instant guest play via private party link.",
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
        "Free multiplayer VALORANT browser games: 1v1 Guess the Agent, 3-player Third Wheel, and 4–10 player Callouts.",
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
        "Play real-time multiplayer VALORANT deduction and party games online: 1v1 Guess the Agent (30 agents), 3-player Third Wheel (one player picks a secret agent and gives clues while the other two guess), and 4–10 player Callouts (5×5 word game with 245+ VALORANT & VCT words).",
    },
    {
      "@type": "VideoGame",
      "@id": `${SITE_URL}/#game`,
      name: "ValoGuess",
      url: SITE_URL,
      genre: ["Multiplayer", "Party Game", "Deduction", "Word Game", "Trivia", "Strategy"],
      gamePlatform: ["Web Browser", "PC", "Mobile"],
      numberOfPlayers: {
        "@type": "QuantitativeValue",
        minValue: 2,
        maxValue: 10,
      },
      playMode: "MultiPlayer",
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What games can you play on ValoGuess?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "ValoGuess offers three real-time multiplayer VALORANT browser games: 1v1 Guess the Agent with all 30 agents, 3-player Third Wheel where the Third Wheel picks a secret agent and the other two guess who it is from their clues, and 4–10 player Callouts (5×5 team word deduction with 245+ VALORANT and VCT words).",
          },
        },
        {
          "@type": "Question",
          name: "Do I need an account to play ValoGuess?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. You can jump straight in as a guest and share a private party link or room code with friends. Signing in with Google or email is optional for saving match history and customizing your username.",
          },
        },
        {
          "@type": "Question",
          name: "How many players can play Callouts?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Callouts supports 4 to 10 players split into Attack and Defense teams. Each team has 1 IGL who sees the secret keycard and gives one-word clues, while Operatives flip cards on the 5×5 board and try to avoid the Spike.",
          },
        },
      ],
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
