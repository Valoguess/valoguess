import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Disc3, ShieldCheck, Sparkles, Split } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

const SITE_URL = "https://valoguess.fun";

export const metadata: Metadata = {
  title: "Third Wheel — 3-Player VALORANT Clue & Deduction Game (Beta)",
  description:
    "Play 3-player VALORANT Third Wheel: one player picks a secret agent and drops custom or preset clues to stump two rival guessers. Free in browser.",
  keywords: [
    "Valorant 3 player game",
    "Third Wheel Valorant",
    "Valorant party game",
    "Valorant guessing game",
    "Valorant custom clues",
    "ValoGuess Third Wheel",
    "ValoGuess",
  ],
  alternates: {
    canonical: "/play-third-wheel",
  },
  openGraph: {
    title: "Third Wheel — 3-Player VALORANT Clue & Deduction Game (Beta) | ValoGuess",
    description:
      "One player picks a secret VALORANT agent and drops custom hints or preset clues. The other two race to crack it first — free in browser.",
    url: `${SITE_URL}/play-third-wheel`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Third Wheel — 3-Player VALORANT Clue & Deduction Game | ValoGuess",
    description:
      "3-player 1v2 VALORANT mindgame on valoguess.fun. Custom hints, preset decks, Stump & Split scoring, and instant rematches.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "VideoGame",
  name: "ValoGuess — Third Wheel",
  url: `${SITE_URL}/play-third-wheel`,
  genre: ["Multiplayer", "Party Game", "Deduction", "Strategy"],
  gamePlatform: ["Web Browser", "PC", "Mobile"],
  playMode: "MultiPlayer",
  numberOfPlayers: {
    "@type": "QuantitativeValue",
    minValue: 3,
    maxValue: 3,
  },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

const FEATURES = [
  {
    icon: Sparkles,
    title: "Custom & Preset Clues",
    text: "Lead with your own sly custom hints or mix in curated VALORANT preset questions with YES, NO, and HINT tags.",
  },
  {
    icon: Split,
    title: "Stump & Split Scoring",
    text: "Play Stump to outlast both guessers, or Split where the Third Wheel only scores if exactly one guesser cracks it.",
  },
  {
    icon: ShieldCheck,
    title: "Server-Redacted Fair Play",
    text: "The secret agent and early winning guesses stay redacted on the server until round reveal so nobody can peek.",
  },
];

const STEPS = [
  "Seat 3 friends at one table via a private invite link or room code.",
  "Each round rotates the Third Wheel role so everyone takes a turn in the hot seat.",
  "The Third Wheel picks a secret agent and drops custom hints or preset clues.",
  "Both Guessers eliminate agents and can lock in a guess freely at any time.",
];

export default function PlayThirdWheelLandingPage() {
  return (
    <div className="min-h-dvh w-full bg-third-wheel-stage text-vg-ink font-body flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="relative z-10 flex flex-col min-h-dvh">
        <PublicHeader />

        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-14 flex flex-col gap-8">
          <section className="third-wheel-tray p-6 sm:p-10 flex flex-col items-start gap-5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5A93C] text-[#1D1E20] text-xs font-display font-extrabold uppercase tracking-wider">
                <Disc3 className="h-3.5 w-3.5" />
                3 Players · 1v2 Mindgame
              </span>
              <span className="font-mono text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#1D1E20] text-[#E5A93C] border border-[#E5A93C]/50">
                Beta
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-vg-ink leading-tight">
              VALORANT <span className="text-[#E5A93C]">Third Wheel</span>
            </h1>

            <p className="text-sm sm:text-base text-vg-ink-soft max-w-2xl leading-relaxed">
              The 3-player VALORANT deduction game built for trios. One player picks a secret agent and drops custom hints or preset clues — the other two race to crack it first.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/?mode=third-wheel"
                className="token-btn-red px-6 py-3 font-display text-sm font-extrabold uppercase tracking-wider inline-flex items-center gap-2 hover:brightness-105 transition"
              >
                <Disc3 className="h-4 w-4" />
                <span>Play Third Wheel</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/guess-agent"
                className="token-btn-surface px-4 py-3 font-display text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 hover:brightness-105 transition"
              >
                <span>1v1 Guess the Agent</span>
              </Link>

              <Link
                href="/play-callouts"
                className="token-btn-surface px-4 py-3 font-display text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 hover:brightness-105 transition"
              >
                <span>4–10p Callouts</span>
              </Link>
            </div>
          </section>

          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="third-wheel-tray p-5 flex flex-col gap-2.5"
                >
                  <div className="third-wheel-sub h-10 w-10 rounded-lg flex items-center justify-center text-[#E5A93C]">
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

          <section className="third-wheel-tray p-6 sm:p-8 flex flex-col gap-4">
            <h2 className="font-display text-xl font-black tracking-tight text-vg-ink">
              How to Play
            </h2>
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STEPS.map((step, index) => (
                <li
                  key={step}
                  className="third-wheel-sub rounded-xl p-3.5 flex items-start gap-3"
                >
                  <span className="h-6 w-6 rounded-md bg-[#E5A93C] text-[#1D1E20] font-display text-xs font-black flex items-center justify-center shrink-0">
                    {index + 1}
                  </span>
                  <span className="text-xs sm:text-sm text-vg-ink-soft leading-relaxed">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </main>

        <PublicFooter />
      </div>
    </div>
  );
}
