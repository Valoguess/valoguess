import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service for ValoGuess covering free community play, acceptable conduct, guest cleanup, MIT open-source licensing, and Riot Games.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Terms of Service | ValoGuess",
    description:
      "Rules and terms for using ValoGuess.",
    url: "/terms",
  },
};

const SECTIONS = [
  {
    title: "1. Free community service",
    body: [
      "ValoGuess is provided free of charge on an \"as is\" and \"as available\" basis without warranties of uptime or uninterrupted access.",
      "Features, game modes, and word/question decks may change, be updated, or be reset over time.",
    ],
  },
  {
    title: "2. Acceptable conduct",
    body: [
      "Keep nicknames, usernames, taglines, avatars, and party chat respectful. Harassment, hate speech, impersonation, and illegal or explicit content are not allowed.",
      "Do not abuse, flood, scrape, or attempt to disrupt the web app, API endpoints, or WebSocket server, and do not exploit rate limits or game state.",
      "We may remove offending content or suspend/delete accounts that violate these rules.",
    ],
  },
  {
    title: "3. Accounts & guest cleanup",
    body: [
      "Guest accounts are meant for quick, temporary play. Inactive guest accounts with no match history may be deleted during routine cleanup.",
      "You are responsible for keeping access to the Google or email account linked to your ValoGuess profile.",
    ],
  },
  {
    title: "4. Riot Games disclaimer",
    body: [
      "ValoGuess is a fan-made community project and is not endorsed by Riot Games or affiliated with Riot Games in any way.",
      "VALORANT, agent names, artwork, and related trademarks are the property of Riot Games, Inc.",
    ],
  },
  {
    title: "5. Open source",
    body: [
      "The ValoGuess codebase is published under the MIT License on GitHub. Contributions submitted through pull requests are covered by that license.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-dvh w-full bg-tabletop text-vg-ink font-body flex flex-col">
      <PublicHeader />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="space-y-3 pb-8 border-b border-vg-line">
          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-[-0.02em] text-vg-ink">
            Terms of <span className="text-vg-accent">Service</span>
          </h1>
          <p className="text-xs font-mono text-vg-ink-muted">
            Last updated: December 26, 2026
          </p>
          <p className="text-sm sm:text-base text-vg-ink-soft max-w-[65ch] leading-relaxed">
            By accessing or playing on valoguess.fun, you agree to these simple community rules.
          </p>
        </div>

        <div className="divide-y divide-vg-line">
          {SECTIONS.map((section) => (
            <section key={section.title} className="py-6 space-y-2.5">
              <h2 className="font-display text-lg font-extrabold tracking-tight text-vg-ink">
                {section.title}
              </h2>
              <ul className="space-y-2 text-sm sm:text-[15px] text-vg-ink-soft leading-relaxed max-w-[68ch]">
                {section.body.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-6 text-xs text-vg-ink-muted flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/privacy" className="text-vg-ink underline underline-offset-2">
            Read Privacy Policy
          </Link>
          <a
            href="https://discord.gg/tRe56STQd"
            target="_blank"
            rel="noopener noreferrer"
            className="text-vg-ink underline underline-offset-2"
          >
            Discord
          </a>
          <a
            href="https://github.com/valoguess"
            target="_blank"
            rel="noopener noreferrer"
            className="text-vg-ink underline underline-offset-2"
          >
            GitHub
          </a>
          <a
            href="mailto:playvaloguess@gmail.com"
            className="text-vg-ink underline underline-offset-2"
          >
            playvaloguess@gmail.com
          </a>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
