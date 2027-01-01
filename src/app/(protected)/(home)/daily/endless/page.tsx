import { Suspense } from "react";
import { connection } from "next/server";
import { getEndlessImposterAction } from "@/actions/soloEndless";
import { EndlessImposterClient } from "../_components/EndlessImposterClient";

export const instant = false;

function EndlessImposterLoadingShell() {
  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-3.5">
      <div className="h-12 w-full rounded-xl bg-vg-surface border border-vg-line animate-pulse" />
      <div className="board-tray p-3.5 sm:p-5 flex flex-col gap-3.5">
        <div className="h-10 w-64 rounded-lg bg-vg-well animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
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

async function EndlessImposterContent() {
  await connection();
  const res = await getEndlessImposterAction();
  return (
    <EndlessImposterClient
      initialData={res.success ? res.data : undefined}
      initialError={!res.success ? res.error || "Could not load Imposter Endless." : undefined}
    />
  );
}

export default function EndlessImposterPage() {
  return (
    <div className="bg-tabletop min-h-full w-full px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
      <Suspense fallback={<EndlessImposterLoadingShell />}>
        <EndlessImposterContent />
      </Suspense>
    </div>
  );
}
