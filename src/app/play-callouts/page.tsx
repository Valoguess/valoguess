import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Crown, Skull, Users } from "lucide-react";

const SITE_URL = "https://valoguess.fun";

export const metadata: Metadata = {
  title: "Callouts — 4–10 Player VALORANT 5×5 Word Game",
  description:
    "Play Callouts on ValoGuess: a 4–10 player VALORANT 5×5 team word deduction game with 245+ Agents, Maps, Weapons, Abilities, Terms, and optional VCT words. One IGL gives clues, Operatives flip cards, avoid the Spike.",
  keywords: [
    "Valorant Codenames",
    "Valorant Callouts game",
    "Valorant word game",
    "Valorant party game",
    "5x5 word deduction",
    "VCT party game",
    "ValoGuess",
  ],
  alternates: {
    canonical: "/play-callouts",
  },
  openGraph: {
    title: "Callouts — 4–10 Player VALORANT 5×5 Word Game | ValoGuess",
    description:
      "Squad up for Attack vs Defense 5×5 word deduction with 245+ VALORANT & VCT words. One IGL gives one-word clues — avoid the Spike.",
    url: `${SITE_URL}/play-callouts`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Callouts — 4–10 Player VALORANT 5×5 Word Game | ValoGuess",
    description:
      "4–10 player VALORANT team word game on valoguess.fun. Secret IGL keycard, customizable word packs, and optional turn timers.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "VideoGame",
  name: "ValoGuess — Callouts",
  url: `${SITE_URL}/play-callouts`,
  genre: ["Multiplayer", "Party Game", "Word Game", "Deduction", "Strategy"],
  gamePlatform: ["Web Browser", "PC", "Mobile"],
  playMode: "MultiPlayer",
  numberOfPlayers: {
    "@type": "QuantitativeValue",
    minValue: 4,
    maxValue: 10,
  },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

const FEATURES = [
  {
    icon: BookOpen,
    title: "245+ VALORANT & VCT Words",
    text: "Mix and match Agents, Maps, Weapons, Abilities, Terms, and an optional VCT esports word pack.",
  },
  {
    icon: Crown,
    title: "Secret IGL Keycard",
    text: "Only each team's IGL receives the server-masked color keycard, preventing accidental leaks or peeking.",
  },
  {
    icon: Skull,
    title: "Avoid the Spike",
    text: "Flip the hidden Spike card and your team loses instantly. Optional turn timers keep every round fast.",
  },
];

const STEPS = [
  "Gather 4–10 friends in one room via private invite link or code.",
  "Split into Attack and Defense teams, each with 1 IGL and 1+ Operatives.",
  "The active IGL gives a single-word clue and number linking their team's cards.",
  "Operatives flip cards on the 5×5 board to find all team cards first without hitting the Spike.",
];

export default function PlayCalloutsLandingPage() {
  return (
    <main className="min-h-dvh w-full bg-tabletop text-vg-ink font-body">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 flex flex-col gap-8">
        <nav className="flex items-center justify-between">
          <Link
            href="/lobby"
            className="font-display text-lg font-black tracking-tight text-vg-ink"
          >
            Valo<span className="text-vg-accent">Guess</span>
          </Link>
          <Link
            href="/guess-agent"
            className="text-xs font-display font-bold uppercase tracking-wider text-vg-ink-muted hover:text-vg-ink transition"
          >
            1v1 Guess the Agent →
          </Link>
        </nav>

        <section className="board-tray p-6 sm:p-10 flex flex-col items-start gap-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1D4ED8] text-[#FAF7F0] text-xs font-display font-extrabold uppercase tracking-wider">
            <Users className="h-3.5 w-3.5" />
            4–10 Players · Attack vs Defense
          </span>

          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-vg-ink leading-tight">
            VALORANT <span className="text-vg-accent">Callouts</span>
          </h1>

          <p className="text-sm sm:text-base text-vg-ink-soft max-w-2xl leading-relaxed">
            A fast 5×5 team word deduction game built for Discord squads and watch parties. One IGL gives one-word clues from a secret keycard while Operatives clear the board and dodge the Spike.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/lobby?mode=callouts"
              className="token-btn-red px-6 py-3 font-display text-sm font-extrabold uppercase tracking-wider inline-flex items-center gap-2 hover:brightness-105 transition"
            >
              <Users className="h-4 w-4" />
              <span>Play Callouts</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/guess-agent"
              className="token-btn-surface px-5 py-3 font-display text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 hover:brightness-105 transition"
            >
              <span>Try 1v1 Guess the Agent</span>
            </Link>
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="board-tray p-5 flex flex-col gap-2.5">
                <div className="tile-well h-10 w-10 border border-vg-line flex items-center justify-center text-vg-defense">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="font-display text-base font-black tracking-tight text-vg-ink">
                  {item.title}
                </h2>
                <p className="text-xs text-vg-ink-muted leading-relaxed">
                  {item.text}
                </p>
              </div>
            );
          })}
        </section>

        <section className="board-tray p-6 sm:p-8 flex flex-col gap-4">
          <h2 className="font-display text-xl font-black tracking-tight text-vg-ink">
            How to Play
          </h2>
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STEPS.map((step, index) => (
              <li
                key={step}
                className="tile-well p-3.5 border border-vg-line flex items-start gap-3"
              >
                <span className="h-6 w-6 rounded-md bg-[#1D4ED8] text-[#FAF7F0] font-display text-xs font-black flex items-center justify-center shrink-0">
                  {index + 1}
                </span>
                <span className="text-xs sm:text-sm text-vg-ink-soft leading-relaxed">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
