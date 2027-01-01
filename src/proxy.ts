import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { logger } from "./lib/logger";

const authRoutes = ["/login", "/signup", "/register"];
const publicRoutes = new Set([
  "/",
  "/solo",
  "/map-callouts",
  "/ability-blitz",
  "/kill-or-tag",
  "/imposter",
  "/casefile",
  "/guess-agent",
  "/third-wheel",
  "/callouts",
  "/faq",
  "/privacy",
  "/terms",
  "/opengraph-image",
  "/twitter-image",
]);

function safeDecodeSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return "";
  }
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  if (path === "/play-callouts") {
    return NextResponse.redirect(new URL("/callouts", request.url), 308);
  }
  if (path === "/play-third-wheel") {
    return NextResponse.redirect(new URL("/third-wheel", request.url), 308);
  }
  if (path === "/valorant-geoguessr") {
    return NextResponse.redirect(new URL("/map-callouts", request.url), 308);
  }
  if (path.startsWith("/join/")) {
    const rawCode = path.slice("/join/".length);
    return NextResponse.redirect(new URL(`/r/${rawCode}`, request.url), 308);
  }

  const isPublicRoute =
    publicRoutes.has(path) ||
    path.endsWith("/opengraph-image") ||
    path.endsWith("/twitter-image");

  if (isPublicRoute && path !== "/") {
    return NextResponse.next();
  }

  if (path.startsWith("/r/")) {
    let session = null;
    try {
      session = await auth.api.getSession({
        headers: request.headers,
      });
    } catch (error) {
      logger.error({ err: error }, "Failed to get session");
    }

    if (!session) {
      const rawCode = path.slice("/r/".length);
      const cleanCode = safeDecodeSegment(rawCode)
        .trim()
        .replace(/^#/, "")
        .toLowerCase();
      const target = new URL("/", request.url);
      if (cleanCode) {
        target.searchParams.set("join", cleanCode);
      }
      return NextResponse.redirect(target);
    }

    return NextResponse.next();
  }

  let session = null;
  try {
    session = await auth.api.getSession({
      headers: request.headers,
    });
  } catch (error) {
    logger.error({ err: error }, "Failed to get session");
  }

  const isAuthRoute = authRoutes.some((route) => path.startsWith(route));

  if (!session && !isAuthRoute && !isPublicRoute) {
    const loginUrl = new URL("/login", request.url);
    const fullPath = `${path}${request.nextUrl.search}`;
    if (fullPath && fullPath !== "/" && fullPath !== "/lobby") {
      loginUrl.searchParams.set("redirect", fullPath);
    }
    return NextResponse.redirect(loginUrl);
  }

  if (session && path === "/") {
    const joinCode = request.nextUrl.searchParams.get("join")?.trim();
    if (joinCode) {
      return NextResponse.redirect(
        new URL(`/r/${encodeURIComponent(joinCode.toLowerCase())}`, request.url),
      );
    }

    const mode = request.nextUrl.searchParams.get("mode")?.trim();
    const lobbyUrl = new URL("/lobby", request.url);
    if (mode) {
      lobbyUrl.searchParams.set("mode", mode);
    }
    return NextResponse.redirect(lobbyUrl);
  }

  if (session && isAuthRoute && !session.user.isAnonymous) {
    return NextResponse.redirect(new URL("/lobby", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|.*\\.(?:png|avif|jpg|jpeg|gif|webp|svg|ico|ttf|woff|woff2|mp3|wav|webmanifest)$|favicon\\.ico|sitemap\\.xml|robots\\.txt|llms\\.txt|sw\\.js).*)",
  ],
};
