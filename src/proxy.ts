import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { hasOwnContent } from "@/lib/locale-content";
import { getClient } from "@/sanity/client";
import { polishLiveQuery } from "@/sanity/queries";

const locales = ["pl", "en"];

/* The "Polish version live" switch from Sanity (see polish-live.ts, which
   pages use). The proxy runs on every page request, so the answer is kept in
   memory for a minute — the same window the pages' own fetch uses. Any
   failure counts as off: the English site is the safe default. */
const POLISH_LIVE_TTL_MS = 60_000;
let polishLiveMemo: { value: boolean; at: number } | null = null;

async function polishLive(): Promise<boolean> {
  if (polishLiveMemo && Date.now() - polishLiveMemo.at < POLISH_LIVE_TTL_MS) {
    return polishLiveMemo.value;
  }
  let value = false;
  try {
    value = (await getClient()?.fetch<boolean | null>(polishLiveQuery)) === true;
  } catch {
    value = polishLiveMemo?.value ?? false;
  }
  polishLiveMemo = { value, at: Date.now() };
  return value;
}

/* The school's own domain. In production any other host (the Vercel alias
   nct-ten.vercel.app) is redirected there, so Google only ever sees one copy
   of the site; preview deployments ("wersja testowa") stay reachable but tell
   search engines not to index them (Anthony 2026-12-13). */
const PRODUCTION_HOST = "anicecupoftea.pl";
const isProduction = process.env.VERCEL_ENV === "production";
const isPreview = process.env.VERCEL_ENV === "preview";

/* Route handlers inside [lang] (the link-preview images) keep their prefixed
   address — page metadata points at /pl/opengraph-image directly. */
const isLocaleAsset = (pathname: string) => /\/(opengraph|twitter)-image(\/|$)/.test(pathname);

function noindex(response: NextResponse = NextResponse.next()) {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host")?.split(":")[0] ?? "";

  if (isProduction && host.endsWith(".vercel.app")) {
    const url = request.nextUrl.clone();
    url.protocol = "https";
    url.host = PRODUCTION_HOST;
    url.port = "";
    return NextResponse.redirect(url, 308);
  }

  // Sanity Studio is not localised — rewriting it to /pl/studio gives a 404.
  // It is the CMS, not a public page: never indexed.
  if (pathname === "/studio" || pathname.startsWith("/studio/")) return noindex();

  const response = await route(request, pathname);
  return isPreview ? noindex(response ?? NextResponse.next()) : response;
}

async function route(request: NextRequest, pathname: string) {
  // Check if path already has a locale prefix
  const pathnameHasLocale = locales.some(
    (locale) =>
      pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameHasLocale) {
    // While Polish is live its public address is the unprefixed one (as in the
    // navigation, canonical and sitemap), so /pl/... is a permanent redirect
    // there. The query string rides along, so campaign parameters
    // (utm_*, gclid) survive the hop.
    if (
      (pathname === "/pl" || pathname.startsWith("/pl/")) &&
      !isLocaleAsset(pathname) &&
      hasOwnContent("pl", await polishLive())
    ) {
      const url = request.nextUrl.clone();
      url.pathname = pathname.slice(3) || "/";
      return NextResponse.redirect(url, 308);
    }
    return;
  }

  // Once "pl" has its own content, serve it at the unprefixed path as before.
  if (hasOwnContent("pl", await polishLive())) {
    request.nextUrl.pathname = `/pl${pathname}`;
    return NextResponse.rewrite(request.nextUrl);
  }

  // Until then, the unprefixed path has nothing of its own to rewrite to —
  // send it to the English address with a temporary (307) redirect.
  request.nextUrl.pathname = `/en${pathname}`;
  return NextResponse.redirect(request.nextUrl, 307);
}

export const config = {
  matcher: [
    // Skip internal paths, static files, images, and common assets.
    // Anything served straight out of `public/` must be listed here, or it is
    // redirected into the locale prefix and 404s — `videos/` was added when
    // the teacher intro films landed (Anthony 2026-10-11). `icon.png` and
    // `apple-icon.png` are the app/ icon files (the cup, Anthony 2026-12-06).
    "/((?!api|_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|sitemap.xml|robots.txt|images/|videos/).*)",
  ],
};
