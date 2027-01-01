import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Crosshair,
  Disc3,
  Lock,
  MapPin,
  Search,
  Skull,
  Sparkles,
  Users,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AgentPortrait } from "@/components/AgentPortrait";
import { PublicFooter } from "@/components/PublicFooter";
import { HomeHeroShowcase } from "./_components/HomeHeroShowcase";
import { HomeStatsStrip } from "./_components/HomeStatsStrip";

const PREVIEW_AGENTS = [
  { id: "jett", name: "Jett", out: false },
  { id: "omen", name: "Omen", out: true },
  { id: "chamber", name: "Chamber", out: false },
  { id: "clove", name: "Clove", out: true },
];

const PREVIEW_CALLOUTS = [
  {
    word: "Ascent",
    label: "Attack",
    style:
      "bg-[#D6363F] border-[#8F2229] text-[#FAF7F0] shadow-[0_2px_0_#721A20]",
  },
  {
    word: "Vandal",
    label: "Defense",
    style:
      "bg-[#1D4ED8] border-[#1E3A8A] text-[#FAF7F0] shadow-[0_2px_0_#172554]",
  },
  {
    word: "Clutch",
    label: "Neutral",
    style:
      "bg-[#C7BEA9] dark:bg-[#494D56] border-[#998F7B] dark:border-[#343942] text-[#1D1E20] dark:text-[#E5E0D5] shadow-[0_2px_0_rgba(0,0,0,0.22)]",
  },
  {
    word: "Spike",
    label: "Instant loss",
    style:
      "bg-[#111316] border-[#E8454E] text-[#FAF7F0] shadow-[0_2px_0_#000000]",
    isSpike: true,
  },
];

const SOLO_MODE_LINKS = [
  {
    href: "/map-callouts",
    title: "Map Callouts",
    badge: "13 Maps",
    text: "GeoGuessr-style pinpoint across 273 official Riot callouts.",
    icon: MapPin,
    tone: "text-vg-mint",
  },
  {
    href: "/ability-blitz",
    title: "Ability Blitz",
    badge: "Endless",
    text: "Match C, Q, E, and X ability icons to the right agent.",
    icon: Sparkles,
    tone: "text-vg-brass",
  },
  {
    href: "/kill-or-tag",
    title: "Kill or Tag?",
    badge: "9.10+ Math",
    text: "Rapid-fire weapon damage and economy checks.",
    icon: Crosshair,
    tone: "text-vg-accent",
  },
  {
    href: "/imposter",
    title: "Imposter",
    badge: "Daily & Endless",
    text: "Three agents share a trait — spot the odd one out.",
    icon: Users,
    tone: "text-vg-brass",
  },
  {
    href: "/casefile",
    title: "Daily Casefile",
    badge: "00:00 UTC",
    text: "4 yes/no clue questions, 1 final agent guess.",
    icon: Search,
    tone: "text-vg-mint",
  },
];

const GUESS_AGENT_POINTS = [
  "All 30 VALORANT agents",
  "Easy, Balanced, Hard decks or Freeform",
  "Live series score across rematches",
];

const THIRD_WHEEL_POINTS = [
  "Custom hints & preset clue tags (YES, NO, HINT)",
  "Stump & Split scoring modes for trios",
  "Server-redacted guesses for fair play",
];

const CALLOUTS_POINTS = [
  "245+ Agents, Maps, Weapons, Abilities, Terms & VCT words",
  "Server-masked IGL keycard (zero peeking)",
  "Optional turn timers & auto-rotated IGL rematches",
];

const MATCH_STEPS = [
  {
    num: "1",
    title: "Pick a name & mode",
    text: "Choose an agent avatar, type any nickname, and pick 1v1 or squad Callouts.",
  },
  {
    num: "2",
    title: "Share a private link",
    text: "Drop the invite link in Discord. Room codes stay hidden by default on stream.",
  },
  {
    num: "3",
    title: "Play anywhere & rematch",
    text: "Built for desktop, tablet, and mobile in bed — hit Rematch to go again instantly.",
  },
];

export default function RootPage() {
  return (
    <div id="top" className="min-h-dvh w-full bg-tabletop text-vg-ink font-body flex flex-col">
      <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 shrink-0">
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent rounded-md"
        >
          <div className="relative w-7 h-7 flex items-center justify-center rounded-md bg-vg-card-frame p-1 border border-vg-card-border">
            <Image
              src="/logo.webp"
              alt="ValoGuess logo"
              fill
              priority
              className="object-contain p-0.5"
            />
          </div>
          <span className="font-display text-base font-black tracking-tight leading-none">
            Valo<span className="text-vg-accent">Guess</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />
          <Link
            href="/login"
            className="px-3 py-1.5 rounded-lg text-xs font-display font-bold text-vg-ink-muted hover:text-vg-ink hover:bg-vg-surface transition"
          >
            Sign in
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full">
        <Suspense
          fallback={
            <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 min-h-[calc(100dvh-4rem)] flex items-center py-6">
              <div className="w-full h-[380px] rounded-2xl border border-vg-line bg-vg-surface/40 animate-pulse" />
            </section>
          }
        >
          <HomeHeroShowcase
            statsSlot={
              <Suspense
                fallback={
                  <div className="w-full max-w-[400px] mt-3 h-[56px] rounded-xl border border-vg-line bg-vg-surface/60 animate-pulse" />
                }
              >
                <HomeStatsStrip />
              </Suspense>
            }
          />
        </Suspense>

        <section
          id="modes"
          className="max-w-5xl mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-12 sm:space-y-16 border-t border-vg-line"
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-display text-2xl sm:text-4xl font-black tracking-[-0.02em] text-vg-ink">
                Solo &amp; party games, one table.
              </h2>
              <Link
                href="/solo"
                className="inline-flex items-center gap-1.5 text-sm font-display font-bold text-vg-mint hover:underline underline-offset-4"
              >
                <span>Browse all Solo modes</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {SOLO_MODE_LINKS.map((mode) => {
                const Icon = mode.icon;
                return (
                  <Link
                    key={mode.href}
                    href={mode.href}
                    className="board-tray p-4 flex flex-col gap-2 hover:border-vg-line-strong transition group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Icon className={`h-4 w-4 ${mode.tone}`} />
                      <span className="font-mono text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-vg-well border border-vg-line text-vg-ink-muted whitespace-nowrap">
                        {mode.badge}
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-black text-vg-ink group-hover:text-vg-accent transition">
                      {mode.title}
                    </h3>
                    <p className="text-[11px] text-vg-ink-muted leading-snug">
                      {mode.text}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_1.05fr] gap-8 items-center">
            <div className="flex flex-col items-start gap-4">
              <div className="flex items-center gap-3 flex-wrap">
                <h3 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vg-ink">
                  Guess the Agent
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-[#147555] text-[#FAF7F0] text-xs font-display font-extrabold">
                  1v1
                </span>
              </div>

              <p className="text-sm sm:text-base text-vg-ink-soft leading-relaxed max-w-[52ch]">
                VALORANT Guess Who — ask yes/no questions about roles, abilities, and origins, stamp out suspects, and guess your rival&apos;s secret agent first.
              </p>

              <ul className="space-y-2 text-sm text-vg-ink-soft">
                {GUESS_AGENT_POINTS.map((point) => (
                  <li key={point} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-vg-mint shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/guess-agent"
                className="inline-flex items-center gap-1.5 text-sm font-display font-bold text-vg-accent hover:underline underline-offset-4 pt-1"
              >
                <span>See full rules &amp; details</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="tile-well p-3 border border-vg-line grid grid-cols-4 gap-2.5 select-none">
              {PREVIEW_AGENTS.map((agent) => (
                <div
                  key={agent.id}
                  className="rounded-lg overflow-hidden border border-vg-card-border bg-vg-card-frame flex flex-col shadow-[0_3px_0_var(--vg-card-edge)]"
                >
                  <div className="relative aspect-[4/5] w-full bg-[#1D1E20] overflow-hidden">
                    <AgentPortrait
                      src={`/agents/icon/${agent.id}.webp`}
                      alt={agent.name}
                      sizes="140px"
                      className={
                        agent.out
                          ? "object-cover object-top grayscale opacity-35"
                          : "object-cover object-top"
                      }
                    />
                    {agent.out && (
                      <div className="absolute inset-0 bg-[#1D1E20]/35 flex items-center justify-center">
                        <span className="animate-stamp-in px-1.5 py-0.5 border-2 border-[#E8454E] bg-vg-card-frame/95 text-[#E8454E] font-display text-[10px] font-black tracking-widest uppercase rounded-sm">
                          OUT
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="px-1 py-1.5 text-center border-t border-vg-card-border/70">
                    <span
                      className={
                        agent.out
                          ? "text-[11px] font-bold text-vg-card-ink line-through opacity-60 block truncate"
                          : "text-[11px] font-bold text-vg-card-ink block truncate"
                      }
                    >
                      {agent.name}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1.05fr_1fr] gap-8 items-center">
            <div className="order-2 md:order-1 tile-well p-3 border border-vg-line grid grid-cols-2 gap-2.5 select-none">
              {PREVIEW_CALLOUTS.map((card) => (
                <div
                  key={card.word}
                  className={`rounded-xl border p-4 sm:p-5 flex flex-col items-center justify-center gap-1 text-center ${card.style}`}
                >
                  <div className="flex items-center gap-1.5">
                    {card.isSpike && (
                      <Skull className="h-4 w-4 text-[#E8454E]" />
                    )}
                    <span className="font-display text-base sm:text-lg font-black tracking-tight">
                      {card.word}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider opacity-85">
                    {card.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="order-1 md:order-2 flex flex-col items-start gap-4">
              <div className="flex items-center gap-3 flex-wrap">
                <h3 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vg-ink">
                  Callouts
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-[#1D4ED8] text-[#FAF7F0] text-xs font-display font-extrabold">
                  4–10 players
                </span>
              </div>

              <p className="text-sm sm:text-base text-vg-ink-soft leading-relaxed max-w-[52ch]">
                5×5 team word deduction — each team&apos;s IGL gives one-word clues from a secret keycard while Operatives flip cards and dodge the Spike.
              </p>

              <ul className="space-y-2 text-sm text-vg-ink-soft">
                {CALLOUTS_POINTS.map((point) => (
                  <li key={point} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-vg-defense shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/callouts"
                className="inline-flex items-center gap-1.5 text-sm font-display font-bold text-vg-defense hover:underline underline-offset-4 pt-1"
              >
                <span>See full rules &amp; details</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_1.05fr] gap-8 items-center">
            <div className="flex flex-col items-start gap-4">
              <div className="flex items-center gap-3 flex-wrap">
                <h3 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vg-ink">
                  Third Wheel
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-[#E5A93C] text-[#1D1E20] text-xs font-display font-extrabold">
                  3 players
                </span>
                <span className="font-mono text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-vg-surface border border-vg-brass/50 text-vg-brass">
                  Beta
                </span>
              </div>

              <p className="text-sm sm:text-base text-vg-ink-soft leading-relaxed max-w-[52ch]">
                A 3-player mindgame for trios. One player picks a secret agent and drops custom hints or preset clues — the other two race to crack it first.
              </p>

              <ul className="space-y-2 text-sm text-vg-ink-soft">
                {THIRD_WHEEL_POINTS.map((point) => (
                  <li key={point} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-vg-brass shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/third-wheel"
                className="inline-flex items-center gap-1.5 text-sm font-display font-bold text-vg-brass hover:underline underline-offset-4 pt-1"
              >
                <span>See full rules &amp; details</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="board-tray p-4 flex flex-col gap-3 select-none border-vg-brass/45">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-display font-black text-vg-ink">
                  <Disc3 className="h-4 w-4 text-vg-brass" />
                  <span>Secret Agent Locked</span>
                  <Lock className="h-3.5 w-3.5 text-vg-brass" />
                </div>
                <span className="font-mono text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#E5A93C] text-[#1D1E20]">
                  3p
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="tile-well border border-vg-line rounded-xl p-3">
                  <p className="text-xs font-semibold text-vg-ink">&ldquo;bottom frag&rdquo;</p>
                  <span className="inline-block mt-1.5 font-mono text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#E5A93C] text-[#1D1E20]">
                    Hint
                  </span>
                </div>
                <div className="tile-well border border-vg-line rounded-xl p-3">
                  <p className="text-xs font-semibold text-vg-ink">Has a Smoke</p>
                  <span className="inline-block mt-1.5 font-mono text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#E8454E] text-[#FAF7F0]">
                    No
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 border-t border-vg-line flex flex-col gap-8">
          <h2 className="font-display text-2xl sm:text-4xl font-black tracking-[-0.02em] text-vg-ink">
            Jump in within seconds.
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {MATCH_STEPS.map((step) => (
              <div key={step.num} className="flex flex-col gap-2.5">
                <span className="h-7 w-7 rounded-md bg-vg-accent text-[#FAF7F0] font-display text-xs font-black flex items-center justify-center">
                  {step.num}
                </span>
                <h3 className="font-display text-lg font-black tracking-tight text-vg-ink">
                  {step.title}
                </h3>
                <p className="text-sm text-vg-ink-muted leading-relaxed">
                  {step.text}
                </p>
              </div>
            ))}
          </div>

          <div className="flex justify-center pt-4">
            <a
              href="#top"
              className="token-btn-red px-6 py-3 font-display text-sm font-extrabold uppercase tracking-wider inline-flex items-center gap-2 hover:brightness-105 transition"
            >
              <span>Start a Table</span>
            </a>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
