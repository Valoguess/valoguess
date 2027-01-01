import type { Metadata } from "next";
import Link from "next/link";
import { Flame, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { SoloQuickPlayCard } from "@/components/SoloQuickPlayCard";
import { AgentPortrait } from "@/components/AgentPortrait";

const SITE_URL = "https://valoguess.fun";

export const metadata: Metadata = {
  title: "VALORANT Ability Quiz — Ability Blitz Icon Guesser",
  description:
    "Test your VALORANT ability knowledge in Ability Blitz. Match obfuscated C, Q, E, and X ability icons to the right agent across an endless escalating streak.",
  keywords: [
    "Valorant ability quiz",
    "guess the Valorant ability",
    "Valorant ability icon quiz",
    "Valdle ability",
    "Valorant agent skills quiz",
    "ValoGuess Ability Blitz",
  ],
  alternates: {
    canonical: "/ability-blitz",
  },
  openGraph: {
    title: "VALORANT Ability Quiz — Ability Blitz Icon Guesser | ValoGuess",
    description:
      "Can you name the agent from a single ability icon? Endless escalating rounds across all C, Q, E, and X slots free in your browser.",
    url: `${SITE_URL}/ability-blitz`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VALORANT Ability Quiz — Ability Blitz Icon Guesser | ValoGuess",
    description:
      "Match VALORANT ability icons to the right agent before running out of hearts. Free instant guest play on valoguess.fun.",
  },
};

const PREVIEW_AGENTS = [
  { id: "jett", name: "Jett", role: "Duelist" },
  { id: "kayo", name: "KAY/O", role: "Initiator" },
  { id: "omen", name: "Omen", role: "Controller" },
  { id: "sage", name: "Sage", role: "Sentinel" },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: "All Ability Slots (C, Q, E, X)",
    text: "Basic, signature, and ultimate icons across the agent roster keep every streak fresh and challenging.",
  },
  {
    icon: Flame,
    title: "Escalating Combo Multipliers",
    text: "Build streaks from Easy through Expert difficulty while protecting your 3 hearts for higher personal-best scores.",
  },
  {
    icon: ShieldCheck,
    title: "Anti-Cheat Opaque Icon Proxy",
    text: "Ability icon URLs are HMAC-signed and proxied server-side so inspecting network requests never reveals the agent.",
  },
];

const STEPS = [
  "Inspect the featured ability icon and slot badge (C, Q, E, or X).",
  "Choose the matching agent from the suspect cards before losing your 3 hearts.",
  "Chain correct answers to build combo multipliers and climb difficulty tiers.",
  "Compare your personal-best rounds on the Endless leaderboard.",
];

const FAQS = [
  {
    question: "How does VALORANT Ability Blitz work?",
    answer:
      "Each round shows one ability icon and slot clue. Pick the agent that owns that ability from the cards below. Wrong picks stamp WRONG and cost a heart — play until all 3 hearts are gone.",
  },
  {
    question: "Can players cheat by inspecting the ability image URL?",
    answer:
      "No. ValoGuess serves Ability Blitz icons through an HMAC-signed server proxy with opaque tokens, so agent names and slot paths are never exposed in the DOM or network URL.",
  },
  {
    question: "Is Ability Blitz free to play between matches?",
    answer:
      "Yes. It runs right in your browser with instant guest play — ideal for queue downtime or dead-screen warmups.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "VideoGame",
      name: "ValoGuess — Ability Blitz",
      url: `${SITE_URL}/ability-blitz`,
      description:
        "Endless VALORANT ability icon quiz where players match C, Q, E, and X icons to the right agent.",
      genre: ["Quiz", "Trivia", "Strategy"],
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

export default function AbilityBlitzLandingPage() {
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
                <Zap className="h-3.5 w-3.5" />
                Solo · Endless
              </span>
              <span className="font-mono text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-vg-well border border-vg-line text-vg-ink-soft">
                C · Q · E · X Slots
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-vg-ink leading-[1.06]">
              VALORANT <span className="text-vg-brass">Ability Blitz</span>
            </h1>

            <p className="text-sm sm:text-base text-vg-ink-soft leading-relaxed max-w-xl">
              Guess the VALORANT agent from a single ability icon. Build endless combo streaks across C, Q, E, and X slots with zero peeking and instant guest play.
            </p>

            <SoloQuickPlayCard
              targetHref="/daily/abilities"
              ctaLabel="Play Ability Blitz"
              accent="brass"
            />
          </div>

          <div className="tile-well p-4 border border-vg-line flex flex-col gap-3 select-none">
            <div className="flex items-center justify-center gap-2 py-3">
              {["C", "Q", "E", "X"].map((slot) => (
                <span
                  key={slot}
                  className={
                    slot === "E"
                      ? "h-12 w-12 rounded-xl bg-vg-brass text-[#1D1E20] border border-[#9A6D1D] font-display text-lg font-black flex items-center justify-center shadow-[0_3px_0_#7F5814]"
                      : "h-10 w-10 rounded-lg bg-vg-surface border border-vg-line text-vg-ink-muted font-display text-sm font-black flex items-center justify-center"
                  }
                >
                  {slot}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PREVIEW_AGENTS.map((agent) => (
                <div
                  key={agent.id}
                  className="rounded-lg overflow-hidden border border-vg-card-border bg-vg-card-frame flex flex-col"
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
            <Link href="/map-callouts" className="hover:text-vg-ink transition">
              Map Callouts
            </Link>
            <Link href="/kill-or-tag" className="hover:text-vg-ink transition">
              Kill or Tag?
            </Link>
            <Link href="/casefile" className="hover:text-vg-ink transition">
              Daily Casefile
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
