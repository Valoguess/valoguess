"use client";

import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { withAssetVersion } from "@/lib/assetUrl";

interface AuthHeaderProps {
  mode: "login" | "signup";
}

export function AuthHeader({ mode }: AuthHeaderProps) {
  const isLogin = mode === "login";

  return (
    <header className="w-full max-w-5xl relative z-10 flex items-center justify-between shrink-0 mb-6 md:mb-0">
      <Link href="/" className="flex items-center gap-3 group">
        <div className="relative w-9 h-9 flex items-center justify-center">
          <Image
            src={withAssetVersion("/logo.webp")}
            alt="ValoGuess Logo"
            fill
            className="object-contain transition-transform duration-200 group-hover:scale-105"
            priority
          />
        </div>
        <div className="flex flex-col text-left leading-tight">
          <span className="font-bold text-base tracking-wider text-vg-ink">
            VALOGUESS
          </span>
          <span className="text-[10px] font-medium uppercase tracking-widest text-[#FF4655]">
            {isLogin ? "Sign In" : "Sign Up"}
          </span>
        </div>
      </Link>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <span className="text-xs text-vg-ink-muted font-medium hidden sm:inline">
          {isLogin ? "New User?" : "Already registered?"}
        </span>
        <Link
          href={isLogin ? "/signup" : "/login"}
          className="text-xs font-semibold text-vg-ink-soft hover:text-vg-ink transition px-3.5 py-1.5 rounded-lg border border-vg-line bg-vg-surface/80 hover:bg-vg-surface-alt"
        >
          {isLogin ? "Create Account" : "Sign In"}
        </Link>
      </div>
    </header>
  );
}
