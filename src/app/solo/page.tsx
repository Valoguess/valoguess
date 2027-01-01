import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Crosshair,
  Flame,
  MapPin,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { SoloQuickPlayCard } from "@/components/SoloQuickPlayCard";

const SITE_URL = "https://valoguess.fun";

export const metadata: Metadata = {
  title: "Free VALORANT Solo Games — Daily Puzzles & Endless Modes",
  description:
    "Play free single-player VALORANT browser games while waiting in queue: GeoGuessr-style Map Callouts, Ability Blitz, Kill or Tag?, Imposter, and Daily Casefile.",
  keywords: [
    "Valorant solo games",
    "Valorant single player browser game",
    "Valorant games to play in queue",
    "Valorant daily puzzles",
    "Valorant mini games",
    "Valorant GeoGuessr",
    "ValoGuess Solo",
  ],
  alternates: {
    canonical: "/solo",
  },
  openGraph: {
    title: "Free VALORANT Solo Games — Daily Puzzles & Endless Modes | ValoGuess",
    description:
      "5 single-player VALORANT browser games with instant guest play: Map Callouts, Ability Blitz, Kill or Tag?, Imposter, and Daily Casefile.",
    url: `${SITE_URL}/solo`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free VALORANT Solo Games — Daily Puzzles & Endless Modes | ValoGuess",
    description:
      "Queue-time VALORANT mini-games: GeoGuessr-style Map Callouts, Ability Blitz, Kill or Tag?, Imposter & Daily Casefile.",
  },
};

const ENDLESS_MODES = [
  {
    href: "/map-callouts",
    playHref: "/daily/callouts",
    title: "Map Callouts",
    badge: "13 Maps",
    desc: "GeoGuessr for VALORANT — drop pins on 273 official Riot callouts with Attack/Defend flip and 4× zoom.",
    icon: MapPin,
    tone: "text-vg-mint",
  },
  {
    href: "/ability-blitz",
    playHref: "/daily/abilities",
    title: "Ability Blitz",
    badge: "Endless",
    desc: "Match C, Q, E, and X ability icons to the right agent across an escalating combo streak.",
    icon: Sparkles,
    tone: "text-vg-brass",
  },
  {
    href: "/kill-or-tag",
    playHref: "/daily/kill-or-tag",
    title: "Kill or Tag?",
    badge: "Patch 9.10+",
    desc: "Rapid-fire weapon damage and economy checks with exact formula math after every round.",
    icon: Crosshair,
    tone: "text-vg-accent",
  },
  {
    href: "/imposter",
    playHref: "/daily/endless",
    title: "Imposter",
    badge: "3 Hearts",
    desc: "Spot the 1 agent that breaks the hidden trait shared by the other three.",
    icon: Users,
    tone: "text-vg-brass",
  },
];

const DAILY_MODES = [
  {
    href: "/casefile",
    playHref: "/daily/casefile",
    title: "Daily Casefile",
    badge: "00:00 UTC",
    desc: "Ask 4 yes/no clue questions and crack today's secret VALORANT agent in 1 final guess.",
    icon: Search,
    tone: "text-vg-mint",
  },
  {
    href: "/imposter",
    playHref: "/daily/imposter",
    title: "Daily Imposter",
    badge: "5 Rounds",
    desc: "Shared 5-round daily odd-one-out lineup synced worldwide at 00:00 UTC.",
    icon: Flame,
    tone: "text-vg-brass",
  },
];

const FAQS = [
  {
    question: "Can I play ValoGuess solo without friends?",
    answer:
      "Yes. ValoGuess includes 4 Endless solo modes (Map Callouts, Ability Blitz, Kill or Tag?, Imposter) and 2 Daily puzzles (Casefile and Daily Imposter) built specifically for solo players and queue downtime.",
  },
  {
    question: "Do I need to sign up to play solo games?",
    answer:
      "No. Start instantly as a guest, track personal bests, and preview where you would rank on the leaderboard before deciding whether to create an account.",
  },
  {
    question: "Which mode is like GeoGuessr for VALORANT?",
    answer:
      "Map Callouts is a GeoGuessr-style pinpoint trainer covering 273 official Riot callouts across all 13 maps with Attack/Defend flip, 4× zoom, and 0–5,000 closeness scoring.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: "ValoGuess — Free VALORANT Solo Games",
      url: `${SITE_URL}/solo`,
      description:
        "Hub for free single-player VALORANT browser games: Map Callouts, Ability Blitz, Kill or Tag?, Imposter, and Daily Casefile.",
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

export default function SoloHubLandingPage() {
  return (
    <div className="min-h-dvh w-full bg-tabletop text-vg-ink font-body flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PublicHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-14 flex flex-col gap-10">
        <section className="board-tray p-6 sm:p-10 flex flex-col items-start gap-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#147555] text-[#FAF7F0] text-xs font-display font-extrabold uppercase tracking-wider">
            <Flame className="h-3.5 w-3.5" />
            1 Player · Instant Guest Play
          </span>

          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-vg-ink leading-[1.06]">
            VALORANT <span className="text-vg-mint">Solo Games</span>
          </h1>

          <p className="text-sm sm:text-base text-vg-ink-soft max-w-2xl leading-relaxed">
            Built for queue downtime and solo warmups. Play GeoGuessr-style Map Callouts, Ability Blitz, Kill or Tag?, Imposter, and Daily Casefile right in your browser — no sign-up required.
          </p>

          <SoloQuickPlayCard
            targetHref="/lobby?mode=solo"
            ctaLabel="Open Solo Hub"
            accent="mint"
          />
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-black text-vg-ink">
              Endless Modes
            </h2>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-vg-ink-muted">
              No daily limit
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ENDLESS_MODES.map((mode) => {
              const Icon = mode.icon;
              return (
                <Link
                  key={mode.title}
                  href={mode.href}
                  className="board-tray p-5 flex flex-col gap-3 hover:border-vg-line-strong transition group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`h-9 w-9 rounded-lg bg-vg-well border border-vg-line flex items-center justify-center ${mode.tone}`}>
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <h3 className="font-display text-lg font-black text-vg-ink">
                        {mode.title}
                      </h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-vg-well border border-vg-line font-mono text-[10px] font-bold text-vg-ink-soft">
                      {mode.badge}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-vg-ink-muted leading-relaxed">
                    {mode.desc}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-display font-bold text-vg-accent group-hover:underline underline-offset-4 mt-auto">
                    <span>Rules &amp; play</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-black text-vg-ink">
              Daily Puzzles
            </h2>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-vg-ink-muted">
              Resets 00:00 UTC
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {DAILY_MODES.map((mode) => {
              const Icon = mode.icon;
              return (
                <Link
                  key={mode.title}
                  href={mode.href}
                  className="board-tray p-5 flex flex-col gap-3 hover:border-vg-line-strong transition group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`h-9 w-9 rounded-lg bg-vg-well border border-vg-line flex items-center justify-center ${mode.tone}`}>
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <h3 className="font-display text-lg font-black text-vg-ink">
                        {mode.title}
                      </h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-vg-well border border-vg-line font-mono text-[10px] font-bold text-vg-ink-soft">
                      {mode.badge}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-vg-ink-muted leading-relaxed">
                    {mode.desc}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-display font-bold text-vg-mint group-hover:underline underline-offset-4 mt-auto">
                    <span>Rules &amp; play</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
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
      </main>

      <PublicFooter />
    </div>
  );
}
