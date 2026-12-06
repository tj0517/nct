// Single source of truth for the site's absolute base address, shared by
// `metadataBase` (layout.tsx), sitemap.ts, robots.ts and the JSON-LD so they
// can never drift apart.
//
// Production is pinned to the school's own domain. It used to come from
// VERCEL_PROJECT_PRODUCTION_URL, but Vercel fills that in at build time, so
// the last build before anicecupoftea.pl was attached kept pointing canonical,
// og:image and JSON-LD at nct-ten.vercel.app (Anthony 2026-12-06).
// Preview deployments use their own address so their link previews work;
// locally it falls back to http://localhost:3000.
const PRODUCTION_URL = "https://anicecupoftea.pl";

export const siteUrl =
  process.env.VERCEL_ENV === "production"
    ? PRODUCTION_URL
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000";
