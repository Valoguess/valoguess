"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function ResultPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/game");
  }, [router]);

  return (
    <div className="min-h-screen bg-vg-canvas flex flex-col items-center justify-center text-vg-ink">
      <Loader2 className="h-10 w-10 text-accent animate-spin" />
      <span className="text-xs text-vg-ink-muted uppercase tracking-widest mt-4 font-display">
        Redirecting to Match Result...
      </span>
    </div>
  );
}

