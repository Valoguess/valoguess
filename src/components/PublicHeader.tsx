import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { withAssetVersion } from "@/lib/assetUrl";

export function PublicHeader() {
  return (
    <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 shrink-0">
      <Link
        href="/"
        className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent rounded-md"
      >
        <div className="relative w-7 h-7 flex items-center justify-center rounded-md bg-vg-card-frame p-1 border border-vg-card-border">
          <Image
            src={withAssetVersion("/logo.webp")}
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
          href="/solo"
          className="hidden sm:inline-flex px-3 py-1.5 rounded-lg text-xs font-display font-bold text-vg-ink-muted hover:text-vg-ink hover:bg-vg-surface transition"
        >
          Solo
        </Link>
        <Link
          href="/faq"
          className="hidden sm:inline-flex px-3 py-1.5 rounded-lg text-xs font-display font-bold text-vg-ink-muted hover:text-vg-ink hover:bg-vg-surface transition"
        >
          FAQ
        </Link>
        <Link
          href="/login"
          className="px-3 py-1.5 rounded-lg text-xs font-display font-bold text-vg-ink-muted hover:text-vg-ink hover:bg-vg-surface transition"
        >
          Sign in
        </Link>
        <Link
          href="/"
          className="token-btn-red px-3.5 py-1.5 text-xs font-display font-extrabold uppercase tracking-wider hover:brightness-105 transition"
        >
          Play
        </Link>
      </div>
    </header>
  );
}
