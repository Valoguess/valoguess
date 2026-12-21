"use client";

interface PlayLoadingScreenProps {
  label?: string;
}

export function PlayLoadingScreen({ label = "Loading Game..." }: PlayLoadingScreenProps) {
  return (
    <main className="min-h-screen bg-tabletop flex flex-col items-center justify-center text-vg-ink select-none">
      <div className="board-tray px-8 py-7 flex flex-col items-center gap-3">
        <svg viewBox="0 0 100 100" className="w-11 h-11 animate-pulse">
          <path d="M15 15 L45 15 L25 85 Z" className="fill-vg-ink" />
          <path d="M32 15 L52 15 L37 75 Z" className="fill-vg-accent" />
          <path d="M58 15 L88 15 L78 85 Z" className="fill-vg-accent" />
        </svg>
        <span className="font-display text-xs font-extrabold text-vg-ink uppercase tracking-widest mt-1">
          {label}
        </span>
      </div>
    </main>
  );
}
