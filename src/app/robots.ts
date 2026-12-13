import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// Everything stays crawlable on purpose — what must not be indexed says so
// itself, and blocking crawl would hide that signal from Google rather than
// keep the page out of the index:
// - /studio (the CMS) and preview deployments send `X-Robots-Tag: noindex`
//   (proxy.ts); the Vercel alias redirects to the domain in production
// - "/pl" pages carry their own noindex + canonical while Polish is off
//   (see seo-locale.ts)
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
