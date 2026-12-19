"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

interface ResultHeaderProps {
  onBackToLobby: () => void;
}

export function ResultHeader({ onBackToLobby }: ResultHeaderProps) {
  return (
    <header className="flex h-14 sm:h-16 shrink-0 items-center justify-between border-b-2 border-[#0F1923] bg-[#0F1923] text-[#ECE8E1] px-3 sm:px-6 z-10">
      <Link
        href="/lobby"
        onClick={onBackToLobby}
        className="flex items-center gap-1.5 sm:gap-2 rounded-xs border border-[#ECE8E1]/20 bg-[#1B2733] hover:bg-[#223140] px-3 sm:px-4 py-2 text-xs font-display font-bold uppercase tracking-wider text-white transition"
      >
        <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        <span className="hidden sm:inline">Back to Lobby</span>
        <span className="sm:hidden">Lobby</span>
      </Link>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <Image src="/logo.svg" width={22} height={22} alt="ValoGuess" />
        <span className="font-valorant text-xs sm:text-sm font-extrabold tracking-[0.2em] uppercase text-white">
          Match Report
        </span>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Link
          href="/history"
          onClick={onBackToLobby}
          className="flex items-center gap-2 rounded-xs border border-[#ECE8E1]/20 bg-[#1B2733] hover:bg-[#223140] px-3 sm:px-4 py-2 text-xs font-display font-bold uppercase tracking-wider text-white transition"
        >
          <span className="hidden sm:inline">Career</span>
          <span className="sm:hidden">Log</span>
        </Link>
      </div>
    </header>
  );
}
