import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

let cachedBuildId = "dev";

try {
  const raw = fs.readFileSync(
    path.join(process.cwd(), ".next", "BUILD_ID"),
    "utf8",
  );
  const trimmed = raw.trim();
  if (trimmed) {
    cachedBuildId = trimmed;
  }
} catch {
  cachedBuildId = "dev";
}

export async function GET() {
  return NextResponse.json(
    { buildId: cachedBuildId },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}
