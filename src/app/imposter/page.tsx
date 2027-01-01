import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Flame, ShieldAlert, Users } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { SoloQuickPlayCard } from "@/components/SoloQuickPlayCard";
import { AgentPortrait } from "@/components/AgentPortrait";

const SITE_URL = "https://valoguess.fun";

export const metadata: Metadata = {
  title: "VALORANT Imposter — Daily & Endless Odd One Out Game",
  description:
    "Spot the 1 VALORANT agent that doesn't belong in a 4-agent lineup. Play Endless with 3 hearts or take on today's 5-round Daily Imposter free in your browser.",
  keywords: [
    "Valorant imposter game",
    "Valorant odd one out",
    "Valorant agent trivia",
    "Valorant daily imposter",
    "Valorant 4 agents puzzle",
    "ValoGuess Imposter",
  ],
  alternates: {
    canonical: "/imposter",
  },
  openGraph: {
    title: "VALORANT Imposter — Daily & Endless Odd One Out Game | ValoGuess",
    description:
      "Three agents share a hidden trait — tap the imposter. Play Endless survival or today's shared 5-round Daily puzzle free on valoguess.fun.",
    url: `${SITE_URL}/imposter`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VALORANT Imposter — Daily & Endless Odd One Out Game | ValoGuess",
    description:
      "Spot the odd VALORANT agent out across 4 cards. Daily 5-round puzzle & Endless 3-heart streak mode.",
  },
};

const PREVIEW_AGENTS = [
  { id: "viper", name: "Viper", role: "Controller", imposter: false },
  { id: "brimstone", name: "Brimstone", role: "Controller", imposter: false },
  { id: "omen", name: "Omen", role: "Controller", imposter: false },
  { id: "jett", name: "Jett", role: "Duelist", imposter: true },
];

const FEATURES = [
  {
    icon: Users,
    title: "Hidden Trait Deduction",
    text: "Three agents share one trait — roles, abilities, origins, release eras, or ult effects. Only one agent breaks the pattern.",
  },
  {
    icon: Flame,
    title: "Endless Survival Mode",
    text: "Keep playing with 3 hearts as rounds scale upward from Easy to Expert to chase your personal-best streak.",
  },
  {
    icon: Calendar,
    title: "Shared 5-Round Daily",
    text: "Every player gets the same 5 lineups resetting at 00:00 UTC — compare your Daily score on the leaderboard.",
  },
];

const STEPS = [
  "Scan all 4 agent cards carefully for what three of them share.",
  "Tap the 1 imposter that breaks the hidden trait.",
  "Reveal the trait rule after each round to learn sharper Valorant trivia.",
  "Play Endless to climb the board or Daily for a fresh 5-round seed every day.",
];

const FAQS = [
  {
    question: "What is the difference between Daily and Endless Imposter?",
    answer:
      "Daily Imposter gives every player the same 5 rounds each day (resetting at 00:00 UTC). Endless Imposter lets you keep playing infinitely with 3 hearts to build a high score and streak.",
  },
  {
    question: "What kind of hidden traits appear in Imposter?",
    answer:
      "Traits cover agent roles, ability mechanics (walls, smokes, flashes, recon, movement), release windows, and other curated agent attributes.",
  },
  {
    question: "Can I play Imposter without creating an account?",
    answer:
      "Yes. Choose Endless or Daily above to launch immediately as a guest with live leaderboard rank previews.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "VideoGame",
      name: "ValoGuess — Imposter",
      url: `${SITE_URL}/imposter`,
      description:
        "Daily and Endless VALORANT odd-one-out puzzle: 3 agents share a hidden trait, tap the 1 imposter that doesn't fit.",
      genre: ["Puzzle", "Trivia", "Deduction"],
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

export default function ImposterLandingPage() {
  return (
    <div className="min-h-dvh w-full bg-tabletop text-vg-ink font-body flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PublicHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-14 flex flex-col gap-10">
        <section className="board-tray p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 items-center">
          <div className="flex flex-col items-start gap-5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5A93C] text-[#1D1E20] text-xs font-display font-extrabold uppercase tracking-wider">
                <ShieldAlert className="h-3.5 w-3.5" />
                Solo · Endless &amp; Daily
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-vg-ink leading-[1.06]">
              VALORANT <span className="text-vg-brass">Imposter</span>
            </h1>

            <p className="text-sm sm:text-base text-vg-ink-soft leading-relaxed max-w-xl">
              Three agents share a hidden trait — spot the odd one out. Run Endless with 3 hearts or solve today&apos;s shared 5-round Daily lineup.
            </p>

            <SoloQuickPlayCard
              targetHref="/daily/endless"
              ctaLabel="Play Endless Imposter"
              secondaryTargetHref="/daily/imposter"
              secondaryCtaLabel="Play Daily (5 Rounds)"
              accent="brass"
            />
          </div>

          <div className="tile-well p-4 border border-vg-line flex flex-col gap-3 select-none">
            <div className="flex items-center justify-between text-xs font-display font-bold">
              <span className="text-vg-ink">Example Lineup</span>
              <span className="text-[10px] font-mono uppercase text-vg-brass">
                1 Imposter
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PREVIEW_AGENTS.map((agent) => (
                <div
                  key={agent.id}
                  className={
                    agent.imposter
                      ? "rounded-lg overflow-hidden border-2 border-vg-accent bg-vg-card-frame flex flex-col"
                      : "rounded-lg overflow-hidden border border-vg-card-border bg-vg-card-frame flex flex-col"
                  }
                >
                  <div className="relative aspect-[4/5] w-full bg-[#1D1E20]">
                    <AgentPortrait
                      src={`/agents/icon/${agent.id}.webp`}
                      alt={agent.name}
                      sizes="110px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="px-1.5 py-1 text-center border-t border-vg-card-border/70">
                    <span className="text-[10px] font-bold text-vg-card-ink block truncate">
                      {agent.name}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[11px] font-mono text-vg-ink-muted text-center">
              Trait: Controllers — Jett is the imposter
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="board-tray p-5 flex flex-col gap-2.5">
              <div className="h-9 w-9 rounded-lg bg-vg-well border border-vg-line flex items-center justify-center text-vg-brass">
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
                <span className="h-6 w-6 rounded-md bg-vg-brass text-[#1D1E20] font-display text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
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
            <Link href="/casefile" className="hover:text-vg-ink transition">
              Daily Casefile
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
