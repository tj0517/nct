import type { Metadata } from "next";
import { servedLocale } from "@/lib/locale-content";
import { localePath } from "@/lib/locale-path";
import { getPolishLive } from "@/lib/polish-live";
import type { Locale } from "@/dictionaries";

/**
 * The public address of a page in a locale — the same one the navigation
 * links to (localePath): "/business" for Polish while it is live, "/en/business"
 * for English. The home page is "/" or "/en", never an empty string.
 */
export function publicPath(locale: Locale, path: string, polishLive: boolean): string {
  return localePath(path, locale, polishLive) || "/";
}

/**
 * `alternates` (canonical + hreflang) + `robots` for a page, driven entirely by
 * the "Polish version live" switch in Sanity (see locale-content.ts):
 * - the locale actually serving the content → canonical to its public address
 *   (the one in the navigation and sitemap), indexable
 * - any other locale ("pl" while the switch is off) → canonical to the serving locale's
 *   address, `noindex` so Google doesn't treat it as a duplicate
 * - while both languages are live, each page names its pair with hreflang, and
 *   the unprefixed Polish address doubles as x-default (Anthony 2026-12-13).
 *
 * `path` is the unprefixed page path, e.g. "" for the home page or "/adults".
 */
export async function localeMetadata(
  locale: Locale,
  path: string
): Promise<Pick<Metadata, "alternates" | "robots">> {
  const polishLive = await getPolishLive();
  const canonicalLocale = servedLocale(locale, polishLive) as Locale;
  const metadata: Pick<Metadata, "alternates" | "robots"> = {
    alternates: { canonical: publicPath(canonicalLocale, path, polishLive) },
  };
  if (polishLive) {
    const pl = publicPath("pl", path, polishLive);
    metadata.alternates!.languages = { pl, en: publicPath("en", path, polishLive), "x-default": pl };
  }
  if (locale !== canonicalLocale) {
    metadata.robots = { index: false };
  }
  return metadata;
}

// What the shared app/[lang]/opengraph-image.tsx (and twitter-image.tsx,
// which re-exports it) actually shows — used as the alt text wherever that
// image is referenced, independent of which page links to it.
export const OG_IMAGE_ALT = "A Nice Cup of Tea — English Lessons";

// Per-locale tagline used in the image alt text (the images themselves are
// files since 2026-12-06 — see opengraph-image.tsx).
export const OG_TAGLINE: Record<Locale, string> = {
  en: "English Lessons in Warsaw",
  pl: "Lekcje angielskiego w Warszawie",
};
const ogImageAlt = (locale: Locale) =>
  locale === "pl" ? "A Nice Cup of Tea — lekcje angielskiego" : OG_IMAGE_ALT;

/**
 * Open Graph + Twitter Card metadata for a page. Next.js replaces a
 * segment's entire `openGraph`/`twitter` object when that segment sets it at
 * all — it does not merge individual fields with the layout's. That also
 * applies to the image Next auto-attaches from the file-based
 * `opengraph-image.tsx`/`twitter-image.tsx`: once a page below it sets its
 * own `openGraph`/`twitter`, that auto-attached image is replaced away too,
 * so this must re-link it explicitly by its resolved route
 * (`/<locale>/opengraph-image`) rather than relying on inheritance.
 */
export function socialMetadata(
  locale: Locale,
  title: string,
  description: string
): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      title,
      description,
      siteName: "A Nice Cup of Tea",
      type: "website",
      images: [
        {
          url: `/${locale}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: ogImageAlt(locale),
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [
        {
          url: `/${locale}/twitter-image`,
          width: 1200,
          height: 630,
          alt: ogImageAlt(locale),
          type: "image/png",
        },
      ],
    },
  };
}
