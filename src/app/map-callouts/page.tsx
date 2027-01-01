import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Compass, Crosshair, MapPin, RotateCw, ZoomIn } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { SoloQuickPlayCard } from "@/components/SoloQuickPlayCard";

const SITE_URL = "https://valoguess.fun";

export const metadata: Metadata = {
  title: "VALORANT Map Callouts Quiz — GeoGuessr-Style Pinpoint Game",
  description:
    "Play GeoGuessr for VALORANT: pinpoint 273 official Riot callouts across all 13 maps with Attack/Defend flip, 4× zoom, and 0–5,000 closeness scoring. Free in browser.",
  keywords: [
    "Valorant GeoGuessr",
    "GeoGuessr for Valorant",
    "Valorant map callouts quiz",
    "Valorant map guesser",
    "Valorant minimap quiz",
    "learn Valorant callouts",
    "Valorant callout trainer",
    "ValoGuess Map Callouts",
  ],
  alternates: {
    canonical: "/map-callouts",
  },
  openGraph: {
    title: "VALORANT Map Callouts Quiz — GeoGuessr-Style Pinpoint Game | ValoGuess",
    description:
      "GeoGuessr for VALORANT: drop pins on 273 official Riot callouts across 13 maps. Attack/Defend flip, 4× zoom, and distance scoring free in your browser.",
    url: `${SITE_URL}/map-callouts`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VALORANT Map Callouts Quiz — GeoGuessr-Style Pinpoint Game | ValoGuess",
    description:
      "Drop pins on 273 official Riot callouts across all 13 VALORANT maps. Up to 5,000 pts per round — no sign-up required.",
  },
};

const MAPS = [
  "Ascent",
  "Bind",
  "Haven",
  "Split",
  "Icebox",
  "Breeze",
  "Fracture",
  "Pearl",
  "Lotus",
  "Sunset",
  "Abyss",
  "Corrode",
  "Summit",
];

const FEATURES = [
  {
    icon: MapPin,
    title: "273 Official Riot Callouts",
    text: "Every coordinate is verified against official VALORANT minimaps across all 13 maps so exact holds and angles pay off.",
  },
  {
    icon: RotateCw,
    title: "Attack & Defend Flip",
    text: "Toggle Attack or Defend orientation (or press R) to practice callouts from whichever side your team starts on.",
  },
  {
    icon: ZoomIn,
    title: "4× Zoom & GeoGuessr Scoring",
    text: "Scroll to zoom up to 4×, drag to pan, and lock your pin for a dashed distance line and 0–5,000 closeness score.",
  },
];

const STEPS = [
  "Read the target map and callout name (for example, Ascent — A Tree or Icebox — Kitchen).",
  "Flip between Attack and Defend orientation or zoom in up to 4× for tight angles.",
  "Drop your pin on the minimap and press Lock Pin to submit your guess.",
  "See the exact spot linked by a dashed distance line and score up to 5,000 points per round.",
];

const FAQS = [
  {
    question: "Is there a GeoGuessr for VALORANT?",
    answer:
      "Yes. ValoGuess Map Callouts is a free GeoGuessr-style VALORANT minimap game where you get a map and callout name, drop a pin, and earn up to 5,000 points based on how many meters off you are.",
  },
  {
    question: "Which VALORANT maps are included in the callouts quiz?",
    answer:
      "All 13 maps are included: Ascent, Bind, Haven, Split, Icebox, Breeze, Fracture, Pearl, Lotus, Sunset, Abyss, Corrode, and Summit — covering 273 official Riot callouts.",
  },
  {
    question: "Can I flip the minimap between Attack and Defend side?",
    answer:
      "Yes. Use the Attack/Defend toggle or press R at any time without losing your dropped pin, and use scroll zoom up to 4× to inspect corners.",
  },
  {
    question: "Do I need an account to play Map Callouts?",
    answer:
      "No. Click Play Map Callouts above to jump straight in as a guest with instant personal-best tracking and a preview of where you would rank on the leaderboard.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "VideoGame",
      name: "ValoGuess — Map Callouts (GeoGuessr for VALORANT)",
      url: `${SITE_URL}/map-callouts`,
      description:
        "Free GeoGuessr-style VALORANT map callouts quiz with 273 official Riot coordinates across 13 maps, Attack/Defend flip, 4× zoom, and 0–5,000 closeness scoring.",
      genre: ["Quiz", "Geography", "Trivia", "Strategy"],
      gamePlatform: ["Web Browser", "PC", "Mobile"],
      playMode: "SinglePlayer",
      numberOfPlayers: {
        "@type": "QuantitativeValue",
        minValue: 1,
        maxValue: 1,
      },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ],
};

export default function MapCalloutsLandingPage() {
  return (
    <div className="min-h-dvh w-full bg-tabletop text-vg-ink font-body flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PublicHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-14 flex flex-col gap-10">
        <section className="board-tray p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-center">
          <div className="flex flex-col items-start gap-5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#147555] text-[#FAF7F0] text-xs font-display font-extrabold uppercase tracking-wider">
                <Compass className="h-3.5 w-3.5" />
                Solo · Endless
              </span>
              <span className="font-mono text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-vg-well border border-vg-brass/50 text-vg-brass">
                13 Maps · 273 Callouts
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-vg-ink leading-[1.06]">
              VALORANT <span className="text-vg-accent">Map Callouts</span> Quiz
            </h1>

            <p className="text-sm sm:text-base text-vg-ink-soft leading-relaxed max-w-xl">
              GeoGuessr for VALORANT — drop pins on official Riot minimaps across all 13 maps, flip Attack or Defend orientation, zoom up to 4×, and score up to 5,000 points per callout.
            </p>

            <SoloQuickPlayCard
              targetHref="/daily/callouts"
              ctaLabel="Play Map Callouts"
              accent="red"
            />
          </div>

          <div className="tile-well p-3 border border-vg-line flex flex-col gap-2.5 select-none">
            <div className="flex items-center justify-between text-[11px] font-display font-extrabold">
              <span className="text-vg-ink">Ascent · A Tree</span>
              <span className="px-2 py-0.5 rounded bg-[#147555]/20 text-vg-mint border border-vg-mint/40 font-mono">
                4,820 / 5,000 pts
              </span>
            </div>
            <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-[#1D1E20] border border-vg-line">
              <Image
                src="/maps/minimap/ascent.webp"
                alt="Ascent VALORANT minimap callouts preview"
                fill
                sizes="(max-width: 1024px) 90vw, 360px"
                className="object-contain p-1.5 opacity-90"
              />
              <svg
                viewBox="0 0 100 100"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <line
                  x1="38"
                  y1="44"
                  x2="51"
                  y2="34"
                  stroke="#FAF7F0"
                  strokeWidth="1.2"
                  strokeDasharray="2.5 2"
                />
                <circle cx="38" cy="44" r="3.2" fill="#E8454E" stroke="#FAF7F0" strokeWidth="1" />
                <circle cx="51" cy="34" r="3.2" fill="#147555" stroke="#FAF7F0" strokeWidth="1" />
              </svg>
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-vg-ink-muted">
              <span className="inline-flex items-center gap-1">
                <Crosshair className="h-3 w-3 text-vg-accent" />
                Your pin
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3 text-vg-mint" />
                Official spot
              </span>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="board-tray p-5 flex flex-col gap-2.5">
              <div className="h-9 w-9 rounded-lg bg-vg-well border border-vg-line flex items-center justify-center text-vg-mint">
                <Icon className="h-4.5 w-4.5" />
              </div>
              <h2 className="font-display text-base font-black text-vg-ink">
                {title}
              </h2>
              <p className="text-xs sm:text-sm text-vg-ink-muted leading-relaxed">
                {text}
              </p>
            </div>
          ))}
        </section>

        <section className="board-tray p-6 sm:p-8 flex flex-col gap-4">
          <h2 className="font-display text-xl sm:text-2xl font-black text-vg-ink">
            All 13 VALORANT Maps Included
          </h2>
          <p className="text-sm text-vg-ink-soft">
            Train competitive, rotated, and new-pool callouts from one trainer — 273 official Riot positions total.
          </p>
          <div className="flex flex-wrap gap-2">
            {MAPS.map((mapName) => (
              <span
                key={mapName}
                className="px-3 py-1.5 rounded-lg bg-vg-well border border-vg-line text-xs font-display font-bold text-vg-ink"
              >
                {mapName}
              </span>
            ))}
          </div>
        </section>

        <section className="board-tray p-6 sm:p-8 flex flex-col gap-4">
          <h2 className="font-display text-xl sm:text-2xl font-black text-vg-ink">
            How to Play
          </h2>
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {STEPS.map((step, i) => (
              <li key={step} className="flex items-start gap-3">
                <span className="h-6 w-6 rounded-md bg-vg-accent text-[#FAF7F0] font-display text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span className="text-sm text-vg-ink-soft leading-relaxed">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="board-tray p-6 sm:p-8 flex flex-col gap-4">
          <h2 className="font-display text-xl sm:text-2xl font-black text-vg-ink">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-vg-line">
            {FAQS.map((faq) => (
              <div key={faq.question} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                <h3 className="font-display text-sm sm:text-base font-extrabold text-vg-ink">
                  {faq.question}
                </h3>
                <p className="text-xs sm:text-sm text-vg-ink-muted leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 text-xs font-display font-bold text-vg-ink-muted pt-1">
          <Link href="/solo" className="hover:text-vg-ink transition">
            ← Explore all Solo Modes
          </Link>
          <div className="flex flex-wrap gap-4">
            <Link href="/ability-blitz" className="hover:text-vg-ink transition">
              Ability Blitz
            </Link>
            <Link href="/kill-or-tag" className="hover:text-vg-ink transition">
              Kill or Tag?
            </Link>
            <Link href="/callouts" className="hover:text-vg-ink transition">
              Team Callouts (4–10p)
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
