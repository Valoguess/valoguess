import { Suspense } from "react";
import { connection } from "next/server";
import { getKillOrTagAction } from "@/actions/soloEndless";
import { KillOrTagClient } from "../_components/KillOrTagClient";

export const instant = false;

function KillOrTagLoadingShell() {
  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-3.5">
      <div className="h-12 w-full rounded-xl bg-vg-surface border border-vg-line animate-pulse" />
      <div className="board-tray p-4 sm:p-6 h-80 animate-pulse" />
    </div>
  );
}

async function KillOrTagContent() {
  await connection();
  const res = await getKillOrTagAction();
  return (
    <KillOrTagClient
      initialData={res.success ? res.data : undefined}
      initialError={!res.success ? res.error || "Could not load Kill or Tag?." : undefined}
    />
  );
}

export default function KillOrTagPage() {
  return (
    <div className="bg-tabletop min-h-full w-full px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
      <Suspense fallback={<KillOrTagLoadingShell />}>
        <KillOrTagContent />
      </Suspense>
    </div>
  );
}
