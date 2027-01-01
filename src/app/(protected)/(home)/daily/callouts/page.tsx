import { Suspense } from "react";
import { connection } from "next/server";
import { getMapCalloutsAction } from "@/actions/soloEndless";
import { MapCalloutsClient } from "../_components/MapCalloutsClient";

export const instant = false;

function MapCalloutsLoadingShell() {
  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-3.5">
      <div className="h-12 w-full rounded-xl bg-vg-surface border border-vg-line animate-pulse" />
      <div className="board-tray p-4 sm:p-5 h-[480px] animate-pulse" />
    </div>
  );
}

async function MapCalloutsContent() {
  await connection();
  const res = await getMapCalloutsAction();
  return (
    <MapCalloutsClient
      initialData={res.success ? res.data : undefined}
      initialError={!res.success ? res.error || "Could not load Map Callouts." : undefined}
    />
  );
}

export default function MapCalloutsPage() {
  return (
    <div className="bg-tabletop min-h-full w-full px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
      <Suspense fallback={<MapCalloutsLoadingShell />}>
        <MapCalloutsContent />
      </Suspense>
    </div>
  );
}
