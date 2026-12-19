"use client";

import Image from "next/image";
import { Sparkles } from "lucide-react";
import { AgentBanner } from "@/consts";

interface ProfileCardPreviewProps {
  currentBanner: AgentBanner;
  name: string;
  username: string;
  tagline: string;
  avatarUrl?: string | null;
}

export function ProfileCardPreview({
  currentBanner,
  name,
  username,
  tagline,
  avatarUrl,
}: ProfileCardPreviewProps) {
  const displayAvatar = avatarUrl || currentBanner.iconPath;

  return (
    <div className="w-full bg-vg-surface/95 border border-vg-line rounded-sm p-5 sm:p-6 backdrop-blur-xl relative overflow-hidden shadow-xs">
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#FF4655] to-transparent" />

      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col text-left space-y-1.5 max-w-md">
          <div className="flex items-center gap-2 text-xs font-sans uppercase tracking-wider text-[#FF4655] font-semibold">
            <Sparkles className="h-3 w-3" />
            <span>CARD PREVIEW</span>
          </div>
          <h2 className="font-valorant text-xl sm:text-2xl tracking-wider text-vg-ink">
            PLAYER CARD
          </h2>
          <p className="text-xs text-vg-ink-muted leading-relaxed font-sans">
            This is how your profile appears to other players in match lobbies and friends lists.
          </p>
        </div>

        <div className="w-full max-w-md sm:w-96 rounded-sm border border-vg-line-strong/40 overflow-hidden relative bg-[#0F1923] group shadow-md">
          <div className="relative h-28 w-full overflow-hidden">
            <Image
              src={currentBanner.bannerPath}
              alt={currentBanner.name}
              fill
              sizes="(max-width: 640px) 100vw, 384px"
              className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F1923] via-[#0F1923]/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0F1923]/80 via-transparent to-transparent" />

            <span className="absolute top-2.5 right-2.5 text-xs font-sans font-medium uppercase tracking-wider text-white/85 bg-[#0F1923]/70 px-2 py-0.5 rounded-xs border border-white/15 backdrop-blur-xs">
              {currentBanner.name} • {currentBanner.role}
            </span>
          </div>

          <div className="p-4 pt-0 relative flex items-start gap-3.5">
            <div className="relative -mt-8 h-16 w-16 rounded-sm overflow-hidden border-2 border-[#FF4655] shrink-0 bg-[#0B1219] shadow-md">
              <Image
                src={displayAvatar}
                alt={name || "Agent"}
                fill
                sizes="64px"
                className="object-cover object-center"
              />
              <div className="absolute bottom-0 right-0 h-3 w-3 bg-mint rounded-tl-sm border-t border-l border-[#0F1923]" />
            </div>

            <div className="flex flex-col text-left min-w-0 flex-1 pt-1">
              <span className="font-display font-bold text-lg sm:text-xl uppercase tracking-wider text-white truncate max-w-[200px]">
                {name || "AGENT"}
              </span>

              <span className="font-sans text-xs text-[#FF4655] truncate">
                @{username || "agent"}
              </span>

              <span className="mt-1 text-xs font-sans font-medium tracking-wide text-amber-400 uppercase truncate">
                {tagline || "CLUTCH SPECIALIST"}
              </span>
            </div>
          </div>

          <div className="px-4 py-2 border-t border-white/10 bg-white/[0.03] flex items-center justify-between text-xs font-sans text-white/55">
            <span>Profile Preview</span>
            <span className="text-mint font-medium">Ready</span>
          </div>
        </div>
      </div>
    </div>
  );
}
