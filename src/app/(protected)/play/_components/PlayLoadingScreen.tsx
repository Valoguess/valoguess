"use client";

interface PlayLoadingScreenProps {
  label?: string;
}

export function PlayLoadingScreen({ label = "Loading Game..." }: PlayLoadingScreenProps) {
  return (
    <main className="min-h-screen bg-protocol-grid flex flex-col items-center justify-center text-vg-ink select-none">
      <div className="flex flex-col items-center gap-3">
        <svg viewBox="0 0 100 100" className="w-12 h-12 animate-pulse">
          <path d="M15 15 L45 15 L25 85 Z" className="fill-vg-ink" />
          <path d="M32 15 L52 15 L37 75 Z" fill="#FF4655" />
          <path d="M58 15 L88 15 L78 85 Z" fill="#FF4655" />
        </svg>
        <span className="font-valorant text-xs font-extrabold text-vg-ink uppercase tracking-[0.2em] mt-1">
          {label}
        </span>
      </div>
    </main>
  );
}
