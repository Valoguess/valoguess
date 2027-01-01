import { Suspense } from "react";
import { connection } from "next/server";
import { getAbilityBlitzAction } from "@/actions/soloEndless";
import { AbilityBlitzClient } from "../_components/AbilityBlitzClient";

export const instant = false;

function AbilityBlitzLoadingShell() {
  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-3.5">
      <div className="h-12 w-full rounded-xl bg-vg-surface border border-vg-line animate-pulse" />
      <div className="board-tray p-4 sm:p-6 flex flex-col items-center gap-4">
        <div className="h-28 w-28 rounded-2xl bg-vg-well border border-vg-line animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5 w-full">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-square sm:aspect-[4/5] rounded-xl bg-vg-well border border-vg-line animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

async function AbilityBlitzContent() {
  await connection();
  const res = await getAbilityBlitzAction();
  return (
    <AbilityBlitzClient
      initialData={res.success ? res.data : undefined}
      initialError={!res.success ? res.error || "Could not load Ability Blitz." : undefined}
    />
  );
}

export default function AbilityBlitzPage() {
  return (
    <div className="bg-tabletop min-h-full w-full px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
      <Suspense fallback={<AbilityBlitzLoadingShell />}>
        <AbilityBlitzContent />
      </Suspense>
    </div>
  );
}
