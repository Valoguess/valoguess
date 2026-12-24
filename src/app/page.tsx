import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Crosshair,
  Skull,
  Swords,
  Users,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AgentPortrait } from "@/components/AgentPortrait";
import { HomePlayCard } from "./_components/HomePlayCard";

const PREVIEW_AGENTS = [
  { id: "jett", name: "Jett", out: false },
  { id: "omen", name: "Omen", out: true },
  { id: "chamber", name: "Chamber", out: false },
  { id: "reyna", name: "Reyna", out: false },
  { id: "clove", name: "Clove", out: true },
  { id: "sage", name: "Sage", out: false },
];

const PREVIEW_CALLOUTS = [
  {
    word: "Ascent",
    role: "Attack",
    style:
      "bg-[#D6363F] border-[#8F2229] text-[#FAF7F0] shadow-[0_3px_0_#721A20]",
  },
  {
    word: "Vandal",
    role: "Defense",
    style:
      "bg-[#1D4ED8] border-[#1E3A8A] text-[#FAF7F0] shadow-[0_3px_0_#172554]",
  },
  {
    word: "Spike",
    role: "Hazard",
    style:
      "bg-[#111316] border-[#E8454E] text-[#FAF7F0] shadow-[0_3px_0_#000000]",
    isSpike: true,
  },
];

const FAQS = [
  {
    q: "What games can you play on ValoGuess?",
    a: "Two real-time multiplayer VALORANT browser games: 1v1 Guess the Agent (all 30 agents with Easy, Balanced, Hard preset decks or Freeform) and 4–10 player Callouts (5×5 team word deduction with 245+ VALORANT and VCT words).",
  },
  {
    q: "Do I need an account to play?",
    a: "No. Pick a nickname, choose an agent avatar, and create or join a private room via link or code. Sign in with Google or email only if you want saved match history and a custom username.",
  },
  {
    q: "How many players can play Callouts?",
    a: "Callouts supports 4 to 10 players split into Attack and Defense. Each team has 1 IGL who sees the secret keycard and gives one-word clues while Operatives flip cards and try to avoid the Spike.",
  },
];

export default function RootPage() {
  return (
    <div className="min-h-dvh w-full bg-tabletop text-vg-ink font-body flex flex-col">
      <header className="w-full border-b border-vg-line bg-vg-rail/90 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent rounded-md"
          >
            <div className="relative w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-md bg-vg-card-frame p-1 border border-vg-card-border">
              <Image
                src="/logo.svg"
                alt="ValoGuess logo"
                fill
                priority
                className="object-contain p-0.5"
              />
            </div>
            <span className="font-display text-base sm:text-lg font-black tracking-tight leading-none">
              Valo<span className="text-vg-accent">Guess</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/guess-agent"
              className="px-3 py-1.5 rounded-lg text-sm font-semibold text-vg-ink-muted hover:text-vg-ink hover:bg-vg-surface-alt/60 transition"
            >
              Guess the Agent
            </Link>
            <Link
              href="/play-callouts"
              className="px-3 py-1.5 rounded-lg text-sm font-semibold text-vg-ink-muted hover:text-vg-ink hover:bg-vg-surface-alt/60 transition"
            >
              Callouts
            </Link>
            <Link
              href="/leaderboard"
              className="px-3 py-1.5 rounded-lg text-sm font-semibold text-vg-ink-muted hover:text-vg-ink hover:bg-vg-surface-alt/60 transition"
            >
              Ranks
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <Link
              href="/login"
              className="token-btn-surface h-9 px-3.5 text-xs font-display font-bold flex items-center justify-center hover:brightness-105 transition"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-16 flex flex-col gap-12 sm:gap-16">
        <section className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8 lg:gap-12 items-center">
          <div className="flex flex-col gap-5 items-start">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-black tracking-[-0.03em] leading-[1.04] text-vg-ink text-balance">
              VALORANT game night, straight in your browser.
            </h1>

            <p className="text-sm sm:text-base text-vg-ink-soft max-w-[54ch] leading-relaxed">
              Play 1v1 Guess the Agent or 4–10 player Callouts with friends. Pick a nickname, share a private room link, and deal cards in seconds.
            </p>

            <Suspense
              fallback={
                <div className="board-tray p-5 w-full max-w-md h-[360px] animate-pulse" />
              }
            >
              <HomePlayCard />
            </Suspense>
          </div>

          <div className="board-tray p-4 sm:p-5 flex flex-col gap-4 select-none">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm font-black tracking-tight text-vg-ink">
                Guess the Agent
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#147555] text-[#FAF7F0] text-[11px] font-display font-extrabold">
                1v1 · 30 agents
              </span>
            </div>

            <div className="tile-well p-2.5 border border-vg-line grid grid-cols-3 gap-2.5">
              {PREVIEW_AGENTS.map((agent) => (
                <div
                  key={agent.id}
                  className="rounded-lg overflow-hidden border border-vg-card-border bg-vg-card-frame flex flex-col shadow-[0_3px_0_var(--vg-card-edge)]"
                >
                  <div className="relative aspect-[4/4.2] w-full bg-[#1D1E20] overflow-hidden">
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
                        <span className="animate-stamp-in px-2 py-0.5 border-2 border-[#E8454E] bg-vg-card-frame/95 text-[#E8454E] font-display text-[11px] font-black tracking-widest uppercase rounded-sm">
                          OUT
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="px-1.5 py-1 text-center border-t border-vg-card-border/70">
                    <span
                      className={
                        agent.out
                          ? "text-[11px] font-bold text-vg-card-ink line-through opacity-60"
                          : "text-[11px] font-bold text-vg-card-ink"
                      }
                    >
                      {agent.name}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-vg-line flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-black tracking-tight text-vg-ink">
                  Callouts Board
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#1D4ED8] text-[#FAF7F0] text-[11px] font-display font-extrabold">
                  4–10p · 245+ words
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {PREVIEW_CALLOUTS.map((card) => (
                  <div
                    key={card.word}
                    className={`rounded-xl border p-2.5 sm:p-3 flex flex-col items-center justify-center gap-1 text-center ${card.style}`}
                  >
                    <div className="flex items-center gap-1">
                      {card.isSpike && (
                        <Skull className="h-3.5 w-3.5 text-[#E8454E]" />
                      )}
                      <span className="font-display text-sm sm:text-base font-black tracking-tight">
                        {card.word}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-85">
                      {card.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <Link
            href="/guess-agent"
            className="board-tray p-6 flex flex-col gap-3 hover:-translate-y-0.5 transition group"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-display font-extrabold text-vg-accent">
                <Swords className="h-4 w-4" />
                1v1 Deduction Duel
              </span>
              <ArrowRight className="h-4 w-4 text-vg-ink-muted group-hover:text-vg-accent group-hover:translate-x-0.5 transition" />
            </div>
            <h2 className="font-display text-2xl font-black tracking-tight text-vg-ink">
              Guess the Agent
            </h2>
            <p className="text-sm text-vg-ink-muted leading-relaxed">
              Full 30-agent roster with Easy, Balanced, and Hard question decks, optional turn timers, Freeform mode for Discord voice, and live rematch series scores.
            </p>
            <span className="mt-auto pt-2 inline-flex items-center gap-1.5 text-xs font-display font-bold text-vg-ink">
              <Crosshair className="h-3.5 w-3.5 text-vg-accent" />
              Explore Guess the Agent
            </span>
          </Link>

          <Link
            href="/play-callouts"
            className="board-tray p-6 flex flex-col gap-3 hover:-translate-y-0.5 transition group"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-display font-extrabold text-vg-defense">
                <Users className="h-4 w-4" />
                4–10 Player Team Game
              </span>
              <ArrowRight className="h-4 w-4 text-vg-ink-muted group-hover:text-vg-defense group-hover:translate-x-0.5 transition" />
            </div>
            <h2 className="font-display text-2xl font-black tracking-tight text-vg-ink">
              VALORANT Callouts
            </h2>
            <p className="text-sm text-vg-ink-muted leading-relaxed">
              Attack vs Defense on a 5×5 word grid with 245+ Agents, Maps, Weapons, Abilities, Terms, and optional VCT packs. Server-masked IGL keycards and instant-loss Spike card.
            </p>
            <span className="mt-auto pt-2 inline-flex items-center gap-1.5 text-xs font-display font-bold text-vg-ink">
              <Users className="h-3.5 w-3.5 text-vg-defense" />
              Explore Callouts
            </span>
          </Link>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="font-display text-2xl font-black tracking-tight text-vg-ink">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {FAQS.map((item) => (
              <div key={item.q} className="board-tray p-5 flex flex-col gap-2">
                <h3 className="font-display text-sm font-black text-vg-ink leading-snug">
                  {item.q}
                </h3>
                <p className="text-xs sm:text-sm text-vg-ink-muted leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-vg-line bg-vg-rail/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-vg-ink-muted">
          <div className="flex items-center gap-3">
            <span className="font-display font-black text-vg-ink">
              Valo<span className="text-vg-accent">Guess</span>
            </span>
            <span>Not affiliated with Riot Games.</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/guess-agent" className="hover:text-vg-ink transition">
              Guess the Agent
            </Link>
            <Link href="/play-callouts" className="hover:text-vg-ink transition">
              Callouts
            </Link>
            <Link href="/leaderboard" className="hover:text-vg-ink transition">
              Ranks
            </Link>
            <Link href="/login" className="hover:text-vg-ink transition">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
