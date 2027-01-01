import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Frequently asked questions about ValoGuess — guest play, Guess the Agent, Third Wheel, Callouts, reconnects, anti-cheat, and community links.",
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    title: "FAQ | ValoGuess",
    description:
      "Answers to common questions about playing ValoGuess with friends.",
    url: "/faq",
  },
};

const FAQ_ITEMS = [
  {
    q: "Do I need an account to play?",
    a: "No. Pick a nickname and player card on the home page and start or join a private room right away as a guest. Signing in with Google or an email magic link is optional and lets you save match history, claim a unique username, upload a custom avatar, and appear on the Table Board.",
  },
  {
    q: "What game modes are available?",
    a: "ValoGuess ships 5 Solo modes for queue downtime — Map Callouts (GeoGuessr-style pinpoint across 13 maps / 273 callouts), Ability Blitz (icon-to-agent quiz), Kill or Tag? (Patch 9.10+ damage and economy math), Imposter (Daily & Endless odd-one-out), and Daily Casefile (4-clue deduction puzzle) — plus 3 real-time multiplayer modes: Guess the Agent (1v1), Third Wheel (Beta, 3p), and Callouts (4–10p 5×5 word deduction).",
  },
  {
    q: "Is there a GeoGuessr for VALORANT?",
    a: "Yes. Map Callouts lets you drop pins on official Riot minimaps across all 13 maps (Ascent, Bind, Haven, Split, Icebox, Breeze, Fracture, Pearl, Lotus, Sunset, Abyss, Corrode, and Summit) with Attack/Defend flip, 4× zoom, and 0–5,000 closeness scoring.",
  },
  {
    q: "When do Daily solo puzzles reset?",
    a: "Daily Casefile and Daily Imposter reset globally at 00:00 UTC with the same server-salted puzzle for every player.",
  },
  {
    q: "Why do guests see a rank preview on the leaderboard?",
    a: "Because anyone can spin up guest sessions instantly, guests aren't permanently listed on the public leaderboard — instead they see a preview card and table row showing where they would rank if they sign in to save their runs.",
  },
  {
    q: "How does Callouts prevent peeking or cheating?",
    a: "Unrevealed card colors are stripped on the server before broadcasts are sent to Operatives. Only each team's IGL receives the full keycard colors until a card is flipped or the match ends.",
  },
  {
    q: "Why aren't guest accounts shown on the leaderboard?",
    a: "Because anyone can spin up guest or incognito sessions instantly, the Table Board only tracks signed-in accounts. It focuses on fun game-night stats (games played, IGL wins, Operative wins, and weekly regulars) instead of ELO or sweaty rankings.",
  },
  {
    q: "What happens if I disconnect mid-game?",
    a: "Your seat and match state are held for a 60-second grace period so you can refresh or reconnect without losing your spot. During server restarts, active games automatically rehydrate and display a reconnecting banner.",
  },
  {
    q: "Is ValoGuess free and open source?",
    a: "Yes. Both the Next.js web app and the Socket.IO game server are free to play and open source under the MIT license on GitHub.",
  },
  {
    q: "Is ValoGuess affiliated with Riot Games?",
    a: "No. ValoGuess is a fan-made community project and is not affiliated with, endorsed by, or sponsored by Riot Games. VALORANT and its related assets belong to Riot Games.",
  },
  {
    q: "How can I report a bug, suggest words, or request data deletion?",
    a: "Join our Discord server for quick support or open an issue/pull request on GitHub.",
  },
];

export default function FaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="min-h-dvh w-full bg-tabletop text-vg-ink font-body flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <PublicHeader />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="space-y-3 pb-8 border-b border-vg-line">
          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-[-0.02em] text-vg-ink">
            Frequently Asked <span className="text-vg-accent">Questions</span>
          </h1>
          <p className="text-sm sm:text-base text-vg-ink-muted max-w-[65ch] leading-relaxed">
            Quick answers on playing with friends, accounts, anti-cheat, and contributing.
          </p>
        </div>

        <div className="divide-y divide-vg-line">
          {FAQ_ITEMS.map((item) => (
            <section key={item.q} className="py-6 space-y-2">
              <h2 className="font-display text-lg font-extrabold tracking-tight text-vg-ink">
                {item.q}
              </h2>
              <p className="text-sm sm:text-[15px] text-vg-ink-soft leading-relaxed max-w-[68ch]">
                {item.a}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-8 board-tray p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-black text-vg-ink">
              Still need help?
            </h2>
            <p className="text-xs sm:text-sm text-vg-ink-muted">
              Ask in Discord, email{" "}
              <a
                href="mailto:playvaloguess@gmail.com"
                className="text-vg-ink underline underline-offset-2"
              >
                playvaloguess@gmail.com
              </a>
              , open an issue on GitHub, or read our{" "}
              <Link href="/privacy" className="text-vg-ink underline underline-offset-2">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/terms" className="text-vg-ink underline underline-offset-2">
                Terms of Service
              </Link>
              .
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="https://discord.gg/tRe56STQd"
              target="_blank"
              rel="noopener noreferrer"
              className="token-btn-red px-4 py-2 text-xs font-display font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 hover:brightness-105 transition"
            >
              <span>Discord</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="mailto:playvaloguess@gmail.com"
              className="token-btn-surface px-4 py-2 text-xs font-display font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 hover:brightness-105 transition"
            >
              <span>Email</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://github.com/valoguess"
              target="_blank"
              rel="noopener noreferrer"
              className="token-btn-surface px-4 py-2 text-xs font-display font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 hover:brightness-105 transition"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
