"use client";

import Image from "next/image";

export function AuthBackground() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none select-none">
      <Image
        src="/bg/bg4.webp"
        alt="ValoGuess Auth Background"
        fill
        priority
        quality={100}
        className="object-cover object-center scale-[1.01] opacity-25 dark:opacity-100"
      />
      <div className="absolute inset-0 bg-linear-to-t from-vg-canvas via-vg-canvas/80 to-vg-canvas dark:from-[#040609] dark:via-[#040609]/70 dark:to-[#040609]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,var(--vg-canvas)_90%)] dark:bg-[radial-gradient(circle_at_center,transparent_0%,#040609_90%)]" />
    </div>
  );
}
