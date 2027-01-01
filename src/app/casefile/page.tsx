import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, Flame, HelpCircle, Search } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { SoloQuickPlayCard } from "@/components/SoloQuickPlayCard";

const SITE_URL = "https://valoguess.fun";

export const metadata: Metadata = {
  title: "VALORANT Daily Casefile — 4-Clue Agent Deduction Puzzle",
  description:
    "Crack today's secret VALORANT agent using only 4 yes/no clue questions and 1 final guess. A daily puzzle resetting at 00:00 UTC — free in your browser.",
  keywords: [
    "Valdle alternative",
    "Valorant daily guessing game",
    "Valorant Wordle",
    "daily Valorant agent puzzle",
    "Valorant Casefile",
    "ValoGuess Casefile",
  ],
  alternates: {
    canonical: "/casefile",
  },
  openGraph: {
    title: "VALORANT Daily Casefile — 4-Clue Agent Deduction Puzzle | ValoGuess",
    description:
      "Ask 4 yes/no questions, eliminate suspects, and lock in 1 final guess to crack today's daily VALORANT agent. Resets every day at 00:00 UTC.",
    url: `${SITE_URL}/casefile`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VALORANT Daily Casefile — 4-Clue Agent Deduction Puzzle | ValoGuess",
    description:
      "A daily VALORANT deduction puzzle: 4 clues, 1 final guess, 1 shared secret agent per day at 00:00 UTC.",
  },
};

const FEATURES = [
  {
    icon: HelpCircle,
    title: "4 Strategic Clue Questions",
    text: "Pick 4 questions from the Clue Deck — walls, flashes, recon, gender, ult range, and more — to slice down the 30-agent board.",
  },
  {
    icon: Search,
    title: "Tactile Suspect Board",
    text: "Stamp suspects out as answers roll in, then commit to your 1 final guess when you think you know the agent.",
  },
  {
    icon: CalendarClock,
    title: "Daily 00:00 UTC Reset",
    text: "One shared secret agent worldwide every day, server-seeded with salted hashing so nobody can peek ahead.",
  },
];

const STEPS = [
  "Open today's Casefile puzzle with a full board of 30 VALORANT agents.",
  "Choose up to 4 yes/no questions from the Clue Deck to reveal evidence.",
  "Filter and stamp out agents that contradict your Clue Log.",
  "Submit your 1 final guess to solve today's case and build your daily streak.",
];

const FAQS = [
  {
    question: "How is Daily Casefile different from Valdle?",
    answer:
      "Instead of blindly typing agent names, Daily Casefile plays like solo Guess Who?: you choose 4 strategic yes/no questions from a curated deck to narrow the 30-agent suspect board before making 1 final guess.",
  },
  {
    question: "When does the new Daily Casefile reset?",
    answer:
      "A fresh secret agent rotates globally every day at 00:00 UTC, shared across every player.",
  },
  {
    question: "Can I cheat or check the secret agent in DevTools?",
    answer:
      "No. The secret agent ID never leaves the server, question counts are enforced under Postgres row locks, and daily seeds are salted server-side.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "VideoGame",
      name: "ValoGuess — Daily Casefile",
      url: `${SITE_URL}/casefile`,
      description:
        "Daily VALORANT deduction puzzle: ask 4 yes/no clue questions and lock in 1 final guess to crack the secret agent.",
      genre: ["Puzzle", "Deduction", "Word Game"],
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

export default function CasefileLandingPage() {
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
                <Flame className="h-3.5 w-3.5" />
                Solo · Daily Puzzle
              </span>
              <span className="font-mono text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-vg-well border border-vg-line text-vg-ink-soft">
                Resets 00:00 UTC
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-vg-ink leading-[1.06]">
              VALORANT Daily <span className="text-vg-mint">Casefile</span>
            </h1>

            <p className="text-sm sm:text-base text-vg-ink-soft leading-relaxed max-w-xl">
              A daily VALORANT deduction puzzle. Ask 4 yes/no clue questions, stamp out suspects on the 30-agent board, and crack the secret agent in 1 final guess.
            </p>

            <SoloQuickPlayCard
              targetHref="/daily/casefile"
              ctaLabel="Play Today's Casefile"
              accent="mint"
            />
          </div>

          <div className="tile-well p-4 border border-vg-line flex flex-col gap-2.5 select-none">
            <div className="flex items-center justify-between text-xs font-display font-bold pb-1 border-b border-vg-line">
              <span className="text-vg-ink">Clue Log</span>
              <span className="font-mono text-[10px] text-vg-mint">4 / 4 max</span>
            </div>
            {[
              { q: "Can Make a Wall?", a: "YES", tone: "bg-[#147555]/25 text-vg-mint border-vg-mint/40" },
              { q: "Female Agent?", a: "YES", tone: "bg-[#147555]/25 text-vg-mint border-vg-mint/40" },
              { q: "Can Reveal Enemies?", a: "NO", tone: "bg-vg-accent/20 text-vg-accent border-vg-accent/40" },
              { q: "Clue slot 4", a: "?", tone: "bg-vg-surface text-vg-ink-muted border-vg-line" },
            ].map((row) => (
              <div
                key={row.q}
                className="rounded-lg bg-vg-surface border border-vg-line px-3 py-2 flex items-center justify-between gap-2"
              >
                <span className="text-xs font-semibold text-vg-ink truncate">
                  {row.q}
                </span>
                <span
                  className={`px-2 py-0.5 rounded border text-[10px] font-mono font-black shrink-0 ${row.tone}`}
                >
                  {row.a}
                </span>
              </div>
            ))}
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
            How to Play
          </h2>
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {STEPS.map((step, i) => (
              <li key={step} className="flex items-start gap-3">
                <span className="h-6 w-6 rounded-md bg-[#147555] text-[#FAF7F0] font-display text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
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
            <Link href="/imposter" className="hover:text-vg-ink transition">
              Imposter
            </Link>
            <Link href="/map-callouts" className="hover:text-vg-ink transition">
              Map Callouts
            </Link>
            <Link href="/guess-agent" className="hover:text-vg-ink transition">
              Guess the Agent (1v1)
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
