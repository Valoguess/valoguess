import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Crosshair, HelpCircle, Link2, Swords, Users } from "lucide-react";

const SITE_URL = "https://valoguess.fun";

export const metadata: Metadata = {
  title: "Guess the Agent — 1v1 VALORANT Guess Who",
  description:
    "Play 1v1 VALORANT Guess Who in your browser with all 30 agents. Ask yes/no questions with Easy, Balanced, or Hard decks or Freeform mode, stamp out suspects, and guess your rival's secret agent first.",
  keywords: [
    "Valorant Guess Who",
    "guess the agent",
    "Valorant 1v1 game",
    "Valorant agent guesser",
    "Valorant browser game",
    "ValoGuess",
  ],
  alternates: {
    canonical: "/guess-agent",
  },
  openGraph: {
    title: "Guess the Agent — 1v1 VALORANT Guess Who | ValoGuess",
    description:
      "Challenge a friend to a real-time 1v1 VALORANT deduction duel with all 30 agents. Share a private party link and jump straight in.",
    url: `${SITE_URL}/guess-agent`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Guess the Agent — 1v1 VALORANT Guess Who | ValoGuess",
    description:
      "Play 1v1 VALORANT Guess Who online with all 30 agents. Easy, Balanced, Hard preset decks or Freeform mode.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "VideoGame",
  name: "ValoGuess — Guess the Agent",
  url: `${SITE_URL}/guess-agent`,
  genre: ["Multiplayer", "Deduction", "Guess Who", "Trivia", "Strategy"],
  gamePlatform: ["Web Browser", "PC", "Mobile"],
  playMode: "MultiPlayer",
  numberOfPlayers: {
    "@type": "QuantitativeValue",
    minValue: 2,
    maxValue: 2,
  },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

const FEATURES = [
  {
    icon: Users,
    title: "Full 30-Agent Roster",
    text: "Duelists, Initiators, Controllers, and Sentinels — every agent ready to stamp out on a tactile tabletop board.",
  },
  {
    icon: HelpCircle,
    title: "Preset & Freeform Decks",
    text: "Choose Easy, Balanced, or Hard veteran question decks with turn timers, or go Freeform over voice chat.",
  },
  {
    icon: Link2,
    title: "Instant Private Party Link",
    text: "Create a room and share a link or hidden code. No downloads, no friend requests required, instant rematches.",
  },
];

const STEPS = [
  "Share a private room link or code with your rival.",
  "Both players are dealt a hidden VALORANT secret agent.",
  "Take turns asking yes/no questions and stamp eliminated agents OUT.",
  "Lock in your final guess first to take the point and track your series score.",
];

export default function GuessAgentLandingPage() {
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
            href="/play-callouts"
            className="text-xs font-display font-bold uppercase tracking-wider text-vg-ink-muted hover:text-vg-ink transition"
          >
            Callouts (4–10p) →
          </Link>
        </nav>

        <section className="board-tray p-6 sm:p-10 flex flex-col items-start gap-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#147555] text-[#FAF7F0] text-xs font-display font-extrabold uppercase tracking-wider">
            <Swords className="h-3.5 w-3.5" />
            1v1 Duel · 30 Agents
          </span>

          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-vg-ink leading-tight">
            Guess the <span className="text-vg-accent">Agent</span>
          </h1>

          <p className="text-sm sm:text-base text-vg-ink-soft max-w-2xl leading-relaxed">
            Real-time 1v1 VALORANT Guess Who built for fast matches with friends. Ask yes/no questions about abilities, roles, and origins, stamp suspects OUT, and deduce your rival&apos;s secret agent first.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/lobby?mode=guess-agent"
              className="token-btn-red px-6 py-3 font-display text-sm font-extrabold uppercase tracking-wider inline-flex items-center gap-2 hover:brightness-105 transition"
            >
              <Crosshair className="h-4 w-4" />
              <span>Play Guess the Agent</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/play-callouts"
              className="token-btn-surface px-5 py-3 font-display text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 hover:brightness-105 transition"
            >
              <span>Try Callouts (4–10p)</span>
            </Link>
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="board-tray p-5 flex flex-col gap-2.5">
                <div className="tile-well h-10 w-10 border border-vg-line flex items-center justify-center text-vg-accent">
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
                <span className="h-6 w-6 rounded-md bg-vg-accent text-[#FAF7F0] font-display text-xs font-black flex items-center justify-center shrink-0">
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
