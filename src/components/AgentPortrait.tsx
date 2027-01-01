"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface AgentPortraitProps {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  draggable?: boolean;
  className?: string;
  fallbackClassName?: string;
}

export function AgentPortrait({
  src,
  alt,
  sizes,
  priority = false,
  draggable = true,
  className,
  fallbackClassName,
}: AgentPortraitProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;

  if (failed) {
    return (
      <div
        className={cn(
          "absolute inset-0 flex items-center justify-center bg-[#0F1923] text-[#ECE8E1] font-valorant font-black tracking-wider uppercase select-none",
          fallbackClassName,
        )}
      >
        <span className="text-xl sm:text-2xl opacity-90">
          {alt.slice(0, 2)}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      decoding="async"
      draggable={draggable}
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
