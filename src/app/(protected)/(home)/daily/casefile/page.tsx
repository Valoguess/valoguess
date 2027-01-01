import { Suspense } from "react";
import { connection } from "next/server";
import { getDailyCasefileAction } from "@/actions/soloDaily";
import { DailyCasefileClient } from "../_components/DailyCasefileClient";

export const instant = false;

function DailyCasefileLoadingShell() {
  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-3.5">
      <div className="h-12 w-full rounded-xl bg-vg-surface border border-vg-line animate-pulse" />
      <div className="board-tray h-96 animate-pulse" />
    </div>
  );
}

async function DailyCasefileContent() {
  await connection();
  const res = await getDailyCasefileAction();
  return (
    <DailyCasefileClient
      initialData={res.success ? res.data : undefined}
      initialError={!res.success ? res.error || "Could not load Daily Casefile." : undefined}
    />
  );
}

export default function DailyCasefilePage() {
  return (
    <div className="bg-tabletop min-h-full w-full px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
      <Suspense fallback={<DailyCasefileLoadingShell />}>
        <DailyCasefileContent />
      </Suspense>
    </div>
  );
}
