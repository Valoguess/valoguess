import Link from "next/link";
import { ExternalLink } from "lucide-react";

const DISCORD_URL = "https://discord.gg/tRe56STQd";
const GITHUB_URL = "https://github.com/valoguess";
const X_URL = "https://x.com/playvaloguess";
const YOUTUBE_URL = "https://youtube.com/@playvaloguess";

export function PublicFooter() {
  return (
    <footer className="border-t border-vg-line bg-vg-rail/40">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-vg-ink-muted">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="font-display font-black text-sm text-vg-ink hover:opacity-90 transition"
            >
              Valo<span className="text-vg-accent">Guess</span>
            </Link>
            <span className="text-vg-ink-muted/70">·</span>
            <span>Free community VALORANT party games</span>
          </div>
          <p className="text-[11px] text-vg-ink-muted">
            Fan-made project. Not affiliated with, endorsed by, or sponsored by Riot Games.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-4 gap-y-2"
        >
          <Link href="/solo" className="hover:text-vg-ink transition">
            Solo
          </Link>
          <Link href="/map-callouts" className="hover:text-vg-ink transition">
            Map Callouts
          </Link>
          <Link href="/ability-blitz" className="hover:text-vg-ink transition">
            Ability Blitz
          </Link>
          <Link href="/kill-or-tag" className="hover:text-vg-ink transition">
            Kill or Tag?
          </Link>
          <Link href="/imposter" className="hover:text-vg-ink transition">
            Imposter
          </Link>
          <Link href="/casefile" className="hover:text-vg-ink transition">
            Casefile
          </Link>
          <Link href="/guess-agent" className="hover:text-vg-ink transition">
            Guess the Agent
          </Link>
          <Link href="/third-wheel" className="hover:text-vg-ink transition">
            Third Wheel
          </Link>
          <Link href="/callouts" className="hover:text-vg-ink transition">
            Callouts
          </Link>
          <Link href="/faq" className="hover:text-vg-ink transition">
            FAQ
          </Link>
          <Link href="/privacy" className="hover:text-vg-ink transition">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-vg-ink transition">
            Terms
          </Link>
          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-vg-ink-soft hover:text-vg-ink transition"
          >
            <span>Discord</span>
            <ExternalLink className="h-3 w-3 opacity-65" />
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-vg-ink-soft hover:text-vg-ink transition"
          >
            <span>GitHub</span>
            <ExternalLink className="h-3 w-3 opacity-65" />
          </a>
          <a
            href={X_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-vg-ink-soft hover:text-vg-ink transition"
          >
            <span>X</span>
            <ExternalLink className="h-3 w-3 opacity-65" />
          </a>
          <a
            href={YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-vg-ink-soft hover:text-vg-ink transition"
          >
            <span>YouTube</span>
            <ExternalLink className="h-3 w-3 opacity-65" />
          </a>
        </nav>
      </div>
    </footer>
  );
}
