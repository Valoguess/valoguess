"use client";

import Image from "next/image";
import { Tag, Image as ImageIcon, Search, Check, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { PlayerBanner, PRESET_TAGLINES } from "@/consts";

interface BannerTaglineTabProps {
  tagline: string;
  setTagline: (val: string) => void;
  bannerSearch: string;
  setBannerSearch: (val: string) => void;
  selectedRole: string;
  setSelectedRole: (val: string) => void;
  filteredBanners: PlayerBanner[];
  selectedBannerId: string;
  setSelectedBannerId: (val: string) => void;
  onSave?: () => void;
  isSaving?: boolean;
}

export function BannerTaglineTab({
  tagline,
  setTagline,
  bannerSearch,
  setBannerSearch,
  selectedRole,
  setSelectedRole,
  filteredBanners,
  selectedBannerId,
  setSelectedBannerId,
  onSave,
  isSaving = false,
}: BannerTaglineTabProps) {
  return (
    <div className="space-y-6 text-left">
      <div className="board-tray p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <span className="font-display font-extrabold text-xs sm:text-sm tracking-wider text-vg-ink flex items-center gap-2 uppercase">
            <Tag className="h-4 w-4 text-vg-brass" /> Player Title
          </span>
          <p className="text-xs text-vg-ink-muted leading-relaxed font-body">
            A title displayed on your player card under your display name.
          </p>
        </div>

        <div className="space-y-3">
          <Input
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value.toUpperCase().slice(0, 36))}
            placeholder="E.G. CLUTCH SPECIALIST"
            className="bg-vg-well border-vg-line text-vg-ink placeholder:text-vg-ink-muted font-display font-bold text-sm tracking-wide uppercase h-11 focus:border-vg-brass"
          />

          <div className="space-y-1.5">
            <span className="text-xs font-body text-vg-ink-muted block">
              Preset Titles:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_TAGLINES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTagline(preset)}
                  className={cn(
                    "px-2.5 py-1 rounded-full text-[11px] font-display font-bold uppercase tracking-wider transition border cursor-pointer",
                    tagline === preset
                      ? "bg-[#E5A93C] border-[#E5A93C] text-[#1D1E20]"
                      : "bg-vg-surface-alt border-vg-line text-vg-ink-soft hover:text-vg-ink hover:border-vg-line-strong"
                  )}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="board-tray p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="font-display font-extrabold text-xs sm:text-sm tracking-wider text-vg-ink flex items-center gap-2 uppercase">
              <ImageIcon className="h-4 w-4 text-vg-accent" /> Player Card Banner
            </span>
            <p className="text-xs text-vg-ink-muted font-body">
              Choose the VALORANT player card shown on your lobby standee.
            </p>
          </div>

          <div className="relative w-full sm:w-60">
            <Search className="h-3.5 w-3.5 text-vg-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              value={bannerSearch}
              onChange={(e) => setBannerSearch(e.target.value)}
              placeholder="Search player card..."
              className="pl-8 bg-vg-well border-vg-line text-xs font-body h-9 text-vg-ink placeholder:text-vg-ink-muted"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {["ALL", "MEME", "CUTE", "FUN", "TACTICAL", "COLLECTION"].map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setSelectedRole(role)}
              className={cn(
                "py-1 px-3 rounded-full text-[11px] font-display font-bold uppercase tracking-wider transition border cursor-pointer",
                selectedRole === role
                  ? "bg-vg-accent border-vg-accent text-white"
                  : "bg-vg-surface-alt border-vg-line text-vg-ink-soft hover:text-vg-ink hover:border-vg-line-strong"
              )}
            >
              {role}
            </button>
          ))}
        </div>

        <div className="tile-well p-2.5 border border-vg-line grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[420px] overflow-y-auto scrollbar-thin">
          {filteredBanners.map((banner) => {
            const isSelected = selectedBannerId === banner.id;
            return (
              <div
                key={banner.id}
                onClick={() => setSelectedBannerId(banner.id)}
                className={cn(
                  "relative rounded-md overflow-hidden border transition-all cursor-pointer group flex flex-col bg-vg-well aspect-[452/128]",
                  isSelected
                    ? "border-vg-accent ring-2 ring-vg-accent"
                    : "border-vg-line hover:border-vg-line-strong opacity-90 hover:opacity-100"
                )}
              >
                <Image
                  src={banner.widePath}
                  alt={banner.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {isSelected && (
                  <div className="absolute top-1.5 right-1.5 h-5 w-5 bg-vg-accent text-white rounded-full flex items-center justify-center shadow-sm">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </div>
                )}

                <div className="absolute bottom-1.5 left-2 right-2 flex flex-col">
                  <span className="font-display font-extrabold text-xs text-white tracking-tight leading-none truncate">
                    {banner.name}
                  </span>
                  <span className="text-[10px] font-mono text-white/75 tracking-wide mt-0.5 uppercase">
                    {banner.category}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {onSave && (
        <div className="board-tray flex flex-col sm:flex-row items-center justify-between gap-3 p-4">
          <span className="text-xs text-vg-ink-muted font-body">
            Unsaved changes will apply immediately to your card.
          </span>

          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="token-btn-red w-full sm:w-auto py-2.5 px-6 font-display font-extrabold text-xs uppercase tracking-wider transition hover:brightness-105 cursor-pointer disabled:opacity-50 active:translate-y-0.5 flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <>
                <div className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>SAVING...</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>SAVE CHANGES</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
