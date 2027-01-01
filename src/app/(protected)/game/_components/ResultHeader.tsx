"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { withAssetVersion } from "@/lib/assetUrl";

interface ResultHeaderProps {
  onBackToLobby: () => void;
}

export function ResultHeader({ onBackToLobby }: ResultHeaderProps) {
  return (
    <header className="flex h-14 sm:h-16 shrink-0 items-center justify-between border-b border-vg-line bg-vg-rail text-vg-ink px-3 sm:px-6 z-10">
      <Link
        href="/lobby"
        onClick={onBackToLobby}
        className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 token-btn-surface hover:bg-vg-surface text-xs font-semibold text-vg-ink transition"
      >
        <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        <span className="hidden sm:inline">Back to lobby</span>
        <span className="sm:hidden">Lobby</span>
      </Link>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <div className="relative w-6 h-6 rounded-md bg-vg-card-frame p-0.5 shadow-[0_1px_0_rgba(0,0,0,0.25)]">
          <Image src={withAssetVersion("/logo.webp")} width={20} height={20} alt="ValoGuess" />
        </div>
        <span className="font-display text-sm font-black tracking-tight text-vg-ink">
          Match report
        </span>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Link
          href="/history"
          onClick={onBackToLobby}
          className="flex items-center gap-2 px-3 sm:px-4 py-2 token-btn-surface hover:bg-vg-surface text-xs font-semibold text-vg-ink transition"
        >
          <span className="hidden sm:inline">Career</span>
          <span className="sm:hidden">Log</span>
        </Link>
      </div>
    </header>
  );
}
