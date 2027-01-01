import type { Metadata } from "next";
import Link from "next/link";
import { Calculator, Coins, Crosshair, ShieldAlert } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { SoloQuickPlayCard } from "@/components/SoloQuickPlayCard";

const SITE_URL = "https://valoguess.fun";

export const metadata: Metadata = {
  title: "VALORANT Damage & Economy Quiz — Kill or Tag?",
  description:
    "Master VALORANT weapon damage and buy math with Kill or Tag?. Rapid-fire Patch 9.10+ damage checks and economy questions — free in your browser.",
  keywords: [
    "Valorant damage quiz",
    "Valorant weapon damage test",
    "Valorant economy quiz",
    "Valorant gun math quiz",
    "Kill or Tag Valorant",
    "Phantom vs Vandal damage quiz",
    "ValoGuess Kill or Tag",
  ],
  alternates: {
    canonical: "/kill-or-tag",
  },
  openGraph: {
    title: "VALORANT Damage & Economy Quiz — Kill or Tag? | ValoGuess",
    description:
      "Dead or alive? Rapid-fire VALORANT damage falloff and buy-round economy checks with instant math breakdowns free in your browser.",
    url: `${SITE_URL}/kill-or-tag`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VALORANT Damage & Economy Quiz — Kill or Tag? | ValoGuess",
    description:
      "Test your Phantom, Vandal, Operator, and economy knowledge in Kill or Tag?. Instant feedback math on every round.",
  },
};

const FEATURES = [
  {
    icon: Crosshair,
    title: "Patch 9.10+ Damage Falloff",
    text: "Updated weapon damage tiers including the 2-tier Phantom (0–20m / 20–50m), Vandal, Operator, Spectre, and Classic.",
  },
  {
    icon: Coins,
    title: "Buy & Economy Math",
    text: "Quick-fire credit checks so you know when your squad can force, bonus, or full-buy with full shields and utility.",
  },
  {
    icon: Calculator,
    title: "Instant Math Breakdown",
    text: "Every round advances immediately with the exact formula (for example: 1×120 = 120 dmg vs 125 HP, 5 HP left).",
  },
];

const STEPS = [
  "Read the scenario card: weapon, distance range, target HP/armor, and hit locations (or credit buy scenario).",
  "Choose DEAD / ALIVE for damage checks or YES / NO for economy checks.",
  "Check the instant math explanation strip to lock in the exact numbers.",
  "Keep your 3 hearts alive across escalating rounds to set a new personal best.",
];

const FAQS = [
  {
    question: "Are the weapon damage numbers up to date?",
    answer:
      "Yes. Kill or Tag? uses current Patch 9.10+ damage tables, including the updated 2-tier Phantom falloff ranges (0–20m and 20–50m).",
  },
  {
    question: "What happens when I miss a Kill or Tag? question?",
    answer:
      "You lose 1 heart, the round advances to a fresh question, and a feedback strip shows the exact damage or credit calculation so you learn the breakpoint immediately.",
  },
  {
    question: "Do I need an account to play?",
    answer:
      "No. Launch straight in as a guest and see where your run would place on the Endless leaderboard.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "VideoGame",
      name: "ValoGuess — Kill or Tag?",
      url: `${SITE_URL}/kill-or-tag`,
      description:
        "Rapid-fire VALORANT weapon damage and economy math quiz with Patch 9.10+ damage tables and instant formula feedback.",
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

export default function KillOrTagLandingPage() {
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
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-vg-accent text-[#FAF7F0] text-xs font-display font-extrabold uppercase tracking-wider">
                <ShieldAlert className="h-3.5 w-3.5" />
                Solo · Endless
              </span>
              <span className="font-mono text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-vg-well border border-vg-line text-vg-ink-soft">
                Patch 9.10+ Math
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-vg-ink leading-[1.06]">
              VALORANT <span className="text-vg-accent">Kill or Tag?</span>
            </h1>

            <p className="text-sm sm:text-base text-vg-ink-soft leading-relaxed max-w-xl">
              Rapid-fire weapon damage and economy quiz. Decide DEAD or ALIVE from range, shield, and hit count — with exact math breakdowns after every call.
            </p>

            <SoloQuickPlayCard
              targetHref="/daily/kill-or-tag"
              ctaLabel="Play Kill or Tag?"
              accent="red"
            />
          </div>

          <div className="tile-well p-4 border border-vg-line flex flex-col gap-3 select-none">
            <div className="flex items-center justify-between text-xs font-display font-bold">
              <span className="text-vg-ink">Damage Check</span>
              <span className="px-2 py-0.5 rounded-full bg-vg-accent/15 text-vg-accent border border-vg-accent/40 text-[10px] font-mono font-bold">
                Sample Round
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Weapon", value: "Operator" },
                { label: "Range", value: "27m" },
                { label: "Target", value: "125 HP" },
                { label: "Hits", value: "1 Leg" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg bg-vg-surface border border-vg-line px-3 py-2"
                >
                  <span className="block text-[10px] font-mono uppercase text-vg-ink-muted">
                    {item.label}
                  </span>
                  <span className="font-display text-sm font-black text-vg-ink">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-vg-accent/20 border border-vg-accent/50 py-2 text-center font-display text-xs font-black text-vg-accent">
                DEAD
              </div>
              <div className="rounded-lg bg-[#147555]/25 border border-vg-mint/60 py-2 text-center font-display text-xs font-black text-vg-mint">
                ALIVE (5 HP)
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="board-tray p-5 flex flex-col gap-2.5">
              <div className="h-9 w-9 rounded-lg bg-vg-well border border-vg-line flex items-center justify-center text-vg-accent">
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
            <Link href="/map-callouts" className="hover:text-vg-ink transition">
              Map Callouts
            </Link>
            <Link href="/ability-blitz" className="hover:text-vg-ink transition">
              Ability Blitz
            </Link>
            <Link href="/imposter" className="hover:text-vg-ink transition">
              Imposter
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
