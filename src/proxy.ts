import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { logger } from "./lib/logger";

const authRoutes = ["/login", "/signup", "/register"];
const publicRoutes = new Set([
  "/",
  "/guess-agent",
  "/play-third-wheel",
  "/play-callouts",
  "/faq",
  "/privacy",
  "/terms",
  "/opengraph-image",
  "/twitter-image",
]);

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isPublicRoute = publicRoutes.has(path);

  if (path.startsWith("/join/")) {
    let session = null;
    try {
      session = await auth.api.getSession({
        headers: request.headers,
      });
    } catch (error) {
      logger.error({ err: error }, "Failed to get session");
    }

    if (!session) {
      const rawCode = path.slice("/join/".length);
      const cleanCode = decodeURIComponent(rawCode)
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
        new URL(`/join/${encodeURIComponent(joinCode.toLowerCase())}`, request.url),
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
    /*
     * Match all request paths except for:
     * - api routes
     * - _next/static, _next/image
     * - all static media, fonts, and assets (.png, .jpg, .svg, .ttf, etc.)
     * - metadata files (favicon, sitemap, robots, webmanifest)
     */
    "/((?!api|_next/static|_next/image|.*\\.(?:png|avif|jpg|jpeg|gif|webp|svg|ico|ttf|woff|woff2|mp3|wav|webmanifest)$|favicon\\.ico|sitemap\\.xml|robots\\.txt|llms\\.txt|sw\\.js).*)",
  ],
};
