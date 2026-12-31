"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Check, Lock, RotateCcw, Skull } from "lucide-react";
import { AgentPortrait } from "@/components/AgentPortrait";
import { HomePlayCard, type SelectedGameMode } from "./HomePlayCard";
import { cn } from "@/lib/utils";

const DEMO_IMPOSTER = [
  { id: "viper", name: "Viper", role: "Controller", imposter: false },
  { id: "brimstone", name: "Brimstone", role: "Controller", imposter: false },
  { id: "omen", name: "Omen", role: "Controller", imposter: false },
  { id: "jett", name: "Jett", role: "Duelist", imposter: true },
];

const DEMO_AGENTS = [
  { id: "jett", name: "Jett" },
  { id: "reyna", name: "Reyna" },
  { id: "omen", name: "Omen" },
  { id: "cypher", name: "Cypher" },
  { id: "killjoy", name: "Killjoy" },
  { id: "clove", name: "Clove" },
  { id: "sova", name: "Sova" },
  { id: "chamber", name: "Chamber" },
];

const INITIAL_OUT = ["omen", "cypher"];

const THIRD_WHEEL_ROW = [
  { id: "iso", name: "Iso", state: "active" as const },
  { id: "jett", name: "Jett", state: "secret" as const },
  { id: "raze", name: "Raze", state: "active" as const },
  { id: "yoru", name: "Yoru", state: "out" as const },
  { id: "cypher", name: "Cypher", state: "out" as const },
];

type CalloutColor = "ATTACK" | "DEFENSE" | "NEUTRAL" | "SPIKE";

const DEMO_CALLOUTS: { word: string; category: string; color: CalloutColor; revealed: boolean }[] = [
  { word: "Ascent", category: "Maps", color: "ATTACK", revealed: true },
  { word: "Vandal", category: "Weapons", color: "DEFENSE", revealed: false },
  { word: "Trailblazer", category: "Abilities", color: "ATTACK", revealed: true },
  { word: "Omen", category: "Agents", color: "DEFENSE", revealed: true },
  { word: "Bucky", category: "Weapons", color: "ATTACK", revealed: false },
  { word: "Clutch", category: "Terms", color: "NEUTRAL", revealed: true },
  { word: "Spike", category: "Terms", color: "SPIKE", revealed: false },
  { word: "Breeze", category: "Maps", color: "NEUTRAL", revealed: false },
  { word: "Phantom", category: "Weapons", color: "DEFENSE", revealed: false },
  { word: "Retake", category: "Terms", color: "ATTACK", revealed: false },
  { word: "Lockdown", category: "Abilities", color: "DEFENSE", revealed: true },
  { word: "Odin", category: "Weapons", color: "NEUTRAL", revealed: false },
];

function calloutTileStyle(color: CalloutColor, revealed: boolean) {
  if (!revealed) {
    return "bg-vg-card-frame border-vg-card-border text-vg-card-ink hover:border-vg-line-strong";
  }
  if (color === "ATTACK") {
    return "bg-[#D6363F] border-[#8F2229] text-[#FAF7F0]";
  }
  if (color === "DEFENSE") {
    return "bg-[#1D4ED8] border-[#1E3A8A] text-[#FAF7F0]";
  }
  if (color === "SPIKE") {
    return "bg-[#111316] border-[#E8454E] text-[#FAF7F0]";
  }
  return "bg-[#C7BEA9] dark:bg-[#494D56] border-[#998F7B] dark:border-[#343942] text-[#1D1E20] dark:text-[#E5E0D5]";
}

export function HomeHeroShowcase({ statsSlot }: { statsSlot: ReactNode }) {
  const searchParams = useSearchParams();
  const queryMode = searchParams.get("mode")?.toLowerCase();

  const [mode, setMode] = useState<SelectedGameMode>(
    queryMode === "callouts"
      ? "CALLOUTS"
      : queryMode === "third-wheel"
        ? "THIRD_WHEEL"
        : queryMode === "guess-agent"
          ? "GUESS_AGENT"
          : "SOLO_DAILY",
  );

  const [safeDemoPicks, setSafeDemoPicks] = useState<Set<string>>(() => new Set());
  const [caughtDemoImposter, setCaughtDemoImposter] = useState(false);

  const [outAgents, setOutAgents] = useState<Set<string>>(
    () => new Set(INITIAL_OUT),
  );
  const [revealedCallouts, setRevealedCallouts] = useState<Set<string>>(
    () => new Set(DEMO_CALLOUTS.filter((c) => c.revealed).map((c) => c.word)),
  );

  const toggleAgentOut = (id: string) => {
    setOutAgents((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleCallout = (word: string) => {
    setRevealedCallouts((prev) => {
      const next = new Set(prev);
      if (next.has(word)) {
        next.delete(word);
      } else {
        next.add(word);
      }
      return next;
    });
  };

  const toggleDemoImposter = (id: string, isImposter: boolean) => {
    if (caughtDemoImposter) return;
    if (isImposter) {
      setCaughtDemoImposter(true);
      return;
    }
    setSafeDemoPicks((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const resetDemoImposter = () => {
    setSafeDemoPicks(new Set());
    setCaughtDemoImposter(false);
  };

  const remainingAgents = DEMO_AGENTS.length - outAgents.size;

  return (
    <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 min-h-[calc(100dvh-4rem)] flex items-center py-5 lg:py-7">
      <div className="w-full flex flex-col lg:flex-row items-center lg:items-center gap-7 lg:gap-10">
        <div className="w-full max-w-[400px] lg:w-[400px] shrink-0 flex flex-col items-center lg:items-start text-center lg:text-left">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-black tracking-[-0.03em] leading-[1.06] text-vg-ink">
            VALORANT <span className="text-vg-accent">game night.</span>
          </h1>
          <p className="text-sm text-vg-ink-muted mt-2.5 mb-5 max-w-[38ch] leading-relaxed">
            Play Solo puzzles, 1v1 Guess the Agent, 3p Third Wheel, or 4–10p Callouts in your browser. No sign-up.
          </p>

          <HomePlayCard selectedMode={mode} onModeChange={setMode} />

          {statsSlot}
        </div>

        <div className="w-full flex-1 min-w-0">
          {mode === "SOLO_DAILY" && (
            <div className="board-tray p-4 sm:p-5 flex flex-col gap-3.5 select-none border-vg-mint/45">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-vg-line">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 rounded-md bg-[#147555] text-[#FAF7F0] text-[11px] font-display font-extrabold uppercase tracking-wide shrink-0">
                    Imposter
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-vg-mint-bg text-vg-mint border border-vg-mint/35 font-mono text-[9px] font-black uppercase tracking-wider shrink-0">
                    Daily
                  </span>
                  <span className="text-xs font-semibold text-vg-ink truncate">
                    {caughtDemoImposter
                      ? "Imposter caught — the other 3 are Controllers"
                      : "3 share a trait. Tap the 1 imposter."}
                  </span>
                </div>

                {(safeDemoPicks.size > 0 || caughtDemoImposter) && (
                  <button
                    type="button"
                    onClick={resetDemoImposter}
                    aria-label="Reset Daily Imposter demo"
                    className="p-1 rounded-md hover:bg-vg-canvas text-vg-ink-muted hover:text-vg-ink transition cursor-pointer shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {DEMO_IMPOSTER.map((agent) => {
                  const isSafe = safeDemoPicks.has(agent.id);
                  const isRevealedImposter = caughtDemoImposter && agent.imposter;
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      disabled={isSafe || caughtDemoImposter}
                      onClick={() => toggleDemoImposter(agent.id, agent.imposter)}
                      className={cn(
                        "rounded-xl overflow-hidden border bg-vg-card-frame flex flex-col transition text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
                        isRevealedImposter
                          ? "border-vg-mint ring-2 ring-vg-mint shadow-[0_3px_0_var(--vg-card-edge)]"
                          : isSafe
                            ? "border-vg-line opacity-75 cursor-not-allowed"
                            : "border-vg-card-border hover:border-vg-accent/60 shadow-[0_3px_0_var(--vg-card-edge)] cursor-pointer",
                      )}
                    >
                      <div className="relative aspect-square sm:aspect-[4/5] w-full bg-[#1D1E20] overflow-hidden">
                        <AgentPortrait
                          src={`/agents/icon/${agent.id}.webp`}
                          alt={agent.name}
                          sizes="(max-width: 640px) 42vw, 150px"
                          className={
                            isSafe
                              ? "object-cover object-top grayscale opacity-35"
                              : "object-cover object-top"
                          }
                        />
                        {isSafe && (
                          <div className="absolute inset-0 bg-[#14161A]/35 flex items-center justify-center">
                            <span className="animate-stamp-in px-2 py-0.5 border-2 border-vg-line-strong bg-vg-surface/95 text-vg-ink-muted font-display text-[10px] font-black tracking-widest uppercase rounded-sm">
                              SAFE
                            </span>
                          </div>
                        )}
                        {isRevealedImposter && (
                          <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#147555] text-[#FAF7F0] font-display text-[9px] font-black uppercase tracking-wide">
                            Imposter
                          </div>
                        )}
                      </div>
                      <div className="px-2 py-1.5 text-center border-t border-vg-card-border/70">
                        <span className="text-xs font-bold text-vg-card-ink block truncate">
                          {agent.name}
                        </span>
                        <span className="text-[10px] text-vg-card-muted block truncate">
                          {caughtDemoImposter ? agent.role : "Tap to pick"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2 text-xs text-vg-ink-muted flex-wrap">
                  <span className="font-semibold text-vg-ink">Casefile</span>
                  <span>· 4 clues, 1 guess</span>
                  <span className="text-vg-line-strong">|</span>
                  <span className="font-semibold text-vg-ink">Imposter</span>
                  <span>· 5 rounds, 2 hearts</span>
                </div>
                <Link
                  href="/lobby?mode=solo"
                  className="inline-flex items-center gap-1 text-xs font-display font-bold text-vg-mint hover:underline underline-offset-4 shrink-0"
                >
                  <span>Solo</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}

          {mode === "GUESS_AGENT" && (
            <div className="board-tray p-4 sm:p-5 flex flex-col gap-3.5 select-none">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-vg-line">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2.5 py-1 rounded-lg bg-vg-canvas border border-vg-line text-xs font-semibold text-vg-ink truncate">
                    Can Block Vision?
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#147555] text-[#FAF7F0] text-[11px] font-display font-extrabold uppercase tracking-wide shrink-0">
                    <Check className="h-3 w-3" />
                    Yes
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-vg-ink-muted">
                  <span className="hidden sm:inline">Tap an agent to mark OUT</span>
                  <span className="font-mono text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-md bg-vg-canvas border border-vg-line text-vg-ink">
                    {remainingAgents} left
                  </span>
                  {outAgents.size !== INITIAL_OUT.length && (
                    <button
                      type="button"
                      onClick={() => setOutAgents(new Set(INITIAL_OUT))}
                      aria-label="Reset demo board"
                      className="p-1 rounded-md hover:bg-vg-canvas text-vg-ink-muted hover:text-vg-ink transition cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
                {DEMO_AGENTS.map((agent) => {
                  const isOut = outAgents.has(agent.id);
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => toggleAgentOut(agent.id)}
                      className={cn(
                        "rounded-xl overflow-hidden border bg-vg-card-frame flex flex-col transition cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
                        isOut
                          ? "border-vg-line opacity-80"
                          : "border-vg-card-border hover:border-vg-accent/60 shadow-[0_3px_0_var(--vg-card-edge)]",
                      )}
                    >
                      <div className="relative aspect-[4/5] w-full bg-[#1D1E20] overflow-hidden">
                        <AgentPortrait
                          src={`/agents/icon/${agent.id}.webp`}
                          alt={agent.name}
                          sizes="(max-width: 640px) 22vw, 150px"
                          className={
                            isOut
                              ? "object-cover object-top grayscale opacity-30"
                              : "object-cover object-top"
                          }
                        />
                        {isOut && (
                          <div className="absolute inset-0 bg-[#14161A]/35 flex items-center justify-center">
                            <span className="animate-stamp-in px-2 py-0.5 border-2 border-[#E8454E] bg-vg-card-frame/95 text-[#E8454E] font-display text-[10px] sm:text-xs font-black tracking-widest uppercase rounded-sm -rotate-6">
                              OUT
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="px-1.5 py-1.5 text-center border-t border-vg-card-border/70">
                        <span
                          className={cn(
                            "text-[11px] sm:text-xs font-bold block truncate",
                            isOut
                              ? "text-vg-card-muted line-through"
                              : "text-vg-card-ink",
                          )}
                        >
                          {agent.name}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2 text-xs text-vg-ink-muted min-w-0">
                  <span className="font-semibold text-vg-ink shrink-0">1v1 Guess the Agent</span>
                  <span className="hidden sm:inline truncate">· 30 agents · Easy / Balanced / Hard decks</span>
                </div>
                <Link
                  href="/guess-agent"
                  className="inline-flex items-center gap-1 text-xs font-display font-bold text-vg-accent hover:underline underline-offset-4 shrink-0"
                >
                  <span>Full rules</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}

          {mode === "THIRD_WHEEL" && (
            <div className="board-tray p-4 sm:p-5 flex flex-col gap-3.5 select-none border-vg-brass/45">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-vg-line">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative h-9 w-9 rounded-lg overflow-hidden border-2 border-[#E5A93C] bg-[#1D1E20] shrink-0">
                    <AgentPortrait
                      src="/agents/icon/jett.webp"
                      alt="Jett"
                      sizes="48px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-display text-sm font-black text-vg-ink">Jett</span>
                      <Lock className="h-3 w-3 text-vg-brass" />
                    </div>
                    <span className="text-[11px] text-vg-ink-muted block truncate">
                      Secret agent picked by the Third Wheel
                    </span>
                  </div>
                </div>

                <span className="font-mono text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#E5A93C] text-[#1D1E20] shrink-0">
                  3p · Beta
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="tile-well border border-vg-line rounded-xl p-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-vg-ink">&ldquo;bottom frag energy&rdquo;</p>
                    <p className="text-[11px] text-vg-ink-muted mt-0.5">Custom clue</p>
                  </div>
                  <span className="font-mono text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#E5A93C] text-[#1D1E20] shrink-0">
                    Hint
                  </span>
                </div>
                <div className="tile-well border border-vg-line rounded-xl p-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-vg-ink">Can Jump or Fly High</p>
                    <p className="text-[11px] text-vg-ink-muted mt-0.5">Preset clue</p>
                  </div>
                  <span className="font-mono text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#147555] text-[#FAF7F0] shrink-0">
                    Yes
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {THIRD_WHEEL_ROW.map((agent) => (
                  <div
                    key={agent.id}
                    className={cn(
                      "rounded-lg overflow-hidden border bg-vg-card-frame flex flex-col",
                      agent.state === "secret"
                        ? "border-[#E5A93C] ring-1 ring-[#E5A93C]"
                        : "border-vg-card-border",
                    )}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#1D1E20]">
                      <AgentPortrait
                        src={`/agents/icon/${agent.id}.webp`}
                        alt={agent.name}
                        sizes="110px"
                        className={
                          agent.state === "out"
                            ? "object-cover object-top grayscale opacity-30"
                            : "object-cover object-top"
                        }
                      />
                      {agent.state === "out" && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="px-1.5 py-0.5 border border-[#E8454E] bg-vg-card-frame/95 text-[#E8454E] font-display text-[9px] font-black uppercase rounded-sm">
                            OUT
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="px-1 py-1 text-center border-t border-vg-card-border/70">
                      <span
                        className={cn(
                          "text-[10px] font-bold block truncate",
                          agent.state === "out"
                            ? "text-vg-card-muted line-through"
                            : agent.state === "secret"
                              ? "text-vg-brass"
                              : "text-vg-card-ink",
                        )}
                      >
                        {agent.name}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="px-2.5 py-1 rounded-full bg-vg-canvas border border-vg-line text-vg-ink font-semibold">
                    Player 1 · 1 guess left
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-vg-canvas border border-vg-line text-vg-ink-muted font-semibold">
                    Player 2 · thinking
                  </span>
                </div>
                <Link
                  href="/third-wheel"
                  className="inline-flex items-center gap-1 text-xs font-display font-bold text-vg-brass hover:underline underline-offset-4 shrink-0"
                >
                  <span>Full rules</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}

          {mode === "CALLOUTS" && (
            <div className="board-tray p-4 sm:p-5 flex flex-col gap-3.5 select-none">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-vg-line">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-[#D6363F] text-[#FAF7F0] text-[11px] font-display font-extrabold uppercase tracking-wide">
                    Attack Clue
                  </span>
                  <span className="font-display text-sm font-black text-vg-ink tracking-tight">
                    SMOKE <span className="font-mono text-vg-accent">2</span>
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-vg-ink-muted">
                  <span className="hidden sm:inline">Tap a tile to flip</span>
                  <span className="font-mono text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-md bg-[#D6363F]/15 border border-[#D6363F]/30 text-vg-ink">
                    A: 7
                  </span>
                  <span className="font-mono text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-md bg-[#1D4ED8]/15 border border-[#1D4ED8]/30 text-vg-ink">
                    D: 8
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-2.5">
                {DEMO_CALLOUTS.map((card) => {
                  const isRevealed = revealedCallouts.has(card.word);
                  return (
                    <button
                      key={card.word}
                      type="button"
                      onClick={() => toggleCallout(card.word)}
                      className={cn(
                        "rounded-xl border px-2.5 py-4 sm:py-5 flex flex-col items-center justify-center gap-1 text-center transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
                        calloutTileStyle(card.color, isRevealed),
                      )}
                    >
                      <span className="flex items-center gap-1 font-display text-xs sm:text-sm font-black tracking-tight leading-none">
                        {isRevealed && card.color === "SPIKE" && (
                          <Skull className="h-3.5 w-3.5 text-[#E8454E]" />
                        )}
                        {card.word}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                        {isRevealed
                          ? card.color === "SPIKE"
                            ? "Instant loss"
                            : card.color
                          : card.category}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2 text-xs text-vg-ink-muted min-w-0">
                  <span className="font-semibold text-vg-ink shrink-0">4–10p Callouts</span>
                  <span className="hidden sm:inline truncate">· 5×5 board · 245+ VALORANT words · secret IGL key</span>
                </div>
                <Link
                  href="/callouts"
                  className="inline-flex items-center gap-1 text-xs font-display font-bold text-vg-defense hover:underline underline-offset-4 shrink-0"
                >
                  <span>Full rules</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
