import { Suspense } from "react";
import { connection } from "next/server";
import { getDailySoloHubAction } from "@/actions/soloDaily";
import { getAllEndlessPersonalBestsAction } from "@/actions/soloEndless";
import { LobbyClient } from "./_components/LobbyClient";

export const instant = false;

async function LobbyContent() {
  await connection();
  const [hubRes, pbRes] = await Promise.all([
    getDailySoloHubAction(),
    getAllEndlessPersonalBestsAction(),
  ]);

  return (
    <LobbyClient
      initialSoloHub={hubRes.success ? hubRes.data ?? null : null}
      initialEndlessPbs={pbRes.success ? pbRes.data ?? null : null}
      initialSoloHubError={
        !hubRes.success ? hubRes.error || "Could not load today's solo modes." : null
      }
    />
  );
}

export default function LobbyPage() {
  return (
    <Suspense fallback={null}>
      <LobbyContent />
    </Suspense>
  );
}
