import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { resolveAbilityByIconToken } from "@/lib/solo/abilityIconToken";

const iconCache = new Map<string, Uint8Array>();

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  const entry = resolveAbilityByIconToken(token);
  if (!entry) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const cacheKey = `${entry.agentId}:${entry.slot}`;
  const cached = iconCache.get(cacheKey);
  if (cached) {
    return new NextResponse(Buffer.from(cached), {
      status: 200,
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  const filePath = path.join(
    process.cwd(),
    "public",
    "abilities",
    entry.agentId,
    `${entry.slot.toLowerCase()}.webp`,
  );

  try {
    const fileBuffer = await readFile(filePath);
    const bytes = new Uint8Array(fileBuffer);
    iconCache.set(cacheKey, bytes);
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    if (
      err &&
      typeof err === "object" &&
      "code" in err &&
      (err as { code?: string }).code === "ENOENT"
    ) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Failed to load ability icon" },
      { status: 500 },
    );
  }
}
