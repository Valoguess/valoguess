import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How ValoGuess handles guest sessions, Google or email accounts, match history, essential cookies, third-party services, and data deletion.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy Policy | ValoGuess",
    description:
      "Learn what minimal data ValoGuess stores and how to request deletion.",
    url: "/privacy",
  },
};

const SECTIONS = [
  {
    title: "1. What we collect",
    body: [
      "Guest sessions: a temporary anonymous identifier, the nickname you choose, and your selected player card so you can join rooms without creating an account.",
      "Signed-in accounts: your email address, display name, username, tagline, selected player card, and optional profile picture (either from Google OAuth or an image you upload).",
      "Gameplay data: completed matches, participants, outcomes, scores, turn summaries, and friendships so Match History, Friends, and the Table Board work properly.",
      "Operational logs: minimal server logs for reliability, rate limiting, and debugging. Tokens, passwords, cookies, and authorization headers are automatically redacted.",
    ],
  },
  {
    title: "2. Cookies & local storage",
    body: [
      "ValoGuess uses essential authentication cookies and local preferences (such as dark/light theme) strictly to keep your session signed in and the app functional.",
      "We do not sell your personal information and do not run third-party advertising trackers.",
    ],
  },
  {
    title: "3. Third-party services",
    body: [
      "Google OAuth is used when you choose to sign in with Google.",
      "Resend is used to deliver email magic links when you choose email sign-in.",
      "Cloudinary is used to host custom profile avatars you voluntarily upload.",
    ],
  },
  {
    title: "4. Real-time state & retention",
    body: [
      "Live parties, presence, and active match state are stored temporarily in Redis and expire automatically after games end or players disconnect.",
      "Completed match history and signed-in accounts remain in PostgreSQL until you ask us to remove them. Stale guest accounts with no activity may be periodically cleaned up.",
    ],
  },
  {
    title: "5. Your choices & deletion",
    body: [
      "You can update your display name, tagline, player card, or remove your custom avatar at any time in Settings.",
      "To request full account or data deletion, reach out on our Discord server or open an issue on GitHub.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-dvh w-full bg-tabletop text-vg-ink font-body flex flex-col">
      <PublicHeader />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="space-y-3 pb-8 border-b border-vg-line">
          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-[-0.02em] text-vg-ink">
            Privacy <span className="text-vg-accent">Policy</span>
          </h1>
          <p className="text-xs font-mono text-vg-ink-muted">
            Last updated: December 26, 2026
          </p>
          <p className="text-sm sm:text-base text-vg-ink-soft max-w-[65ch] leading-relaxed">
            ValoGuess collects only the minimum data needed to run real-time multiplayer matches with your friends.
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
          <Link href="/terms" className="text-vg-ink underline underline-offset-2">
            Read Terms of Service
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
