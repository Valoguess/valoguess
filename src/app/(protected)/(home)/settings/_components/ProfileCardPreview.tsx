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
    <div className="board-tray w-full p-5 sm:p-6 relative overflow-hidden">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col text-left space-y-1.5 max-w-md">
          <div className="flex items-center gap-1.5 text-[11px] font-display uppercase tracking-widest text-vg-accent font-extrabold">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Card Preview</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vg-ink">
            Player <span className="text-vg-accent">Settings</span>
          </h1>
          <p className="text-sm text-vg-ink-muted leading-relaxed font-body">
            Customize how your standee appears to rivals across match lobbies and friend lists.
          </p>
        </div>

        <div className="card-standee w-full max-w-md sm:w-96 overflow-hidden relative group p-2.5">
          <div className="rounded-lg overflow-hidden bg-vg-surface border border-vg-card-border">
            <div className="relative h-28 w-full overflow-hidden">
              <Image
                src={currentBanner.bannerPath}
                alt={currentBanner.name}
                fill
                sizes="(max-width: 640px) 100vw, 384px"
                className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

              <span className="absolute top-2.5 right-2.5 text-[10px] font-display font-bold uppercase tracking-wider text-white/95 bg-black/55 px-2 py-0.5 rounded-full border border-white/15 backdrop-blur-xs">
                {currentBanner.name} · {currentBanner.role}
              </span>
            </div>

            <div className="p-3.5 pt-0 relative flex items-start gap-3.5">
              <div className="relative -mt-8 h-16 w-16 rounded-lg overflow-hidden border-2 border-vg-accent shrink-0 bg-vg-well shadow-md">
                <Image
                  src={displayAvatar}
                  alt={name || "Agent"}
                  fill
                  sizes="64px"
                  className="object-cover object-center"
                />
                <div className="absolute bottom-0 right-0 h-3 w-3 bg-vg-mint rounded-tl-md border-t border-l border-vg-surface" />
              </div>

              <div className="flex flex-col text-left min-w-0 flex-1 pt-1">
                <span className="font-display font-black text-lg uppercase tracking-tight text-vg-card-ink truncate max-w-[200px]">
                  {name || "AGENT"}
                </span>

                <span className="font-mono text-xs text-vg-accent truncate">
                  @{username || "agent"}
                </span>

                <span className="mt-1 inline-flex self-start px-2 py-0.5 rounded-full bg-[#E5A93C] text-[#1D1E20] text-[10px] font-display font-extrabold tracking-wider uppercase truncate max-w-full">
                  {tagline || "CLUTCH SPECIALIST"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
