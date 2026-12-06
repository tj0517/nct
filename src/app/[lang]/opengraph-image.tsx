import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { hasLocale } from "@/dictionaries";
import { OG_IMAGE_ALT } from "@/lib/seo-locale";

// Link-preview image shared by every page under [lang] (home + all course
// pages), one per language:
// - og-pl.png: Anthony's own 1200×630 design (Tenniel's Alice, the site's
//   type and colours), supplied 2026-12-06.
// - og-en.png: the same card with the English hero headline, "Speak the
//   King's English", set in Fraunces like the site (2026-12-06).
// Served as files rather than drawn with ImageResponse so they match his
// design exactly.
export const alt = OG_IMAGE_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Literal paths, one per file: Next only bundles a file read at runtime when
// it can see the full path, so a template like `og-${lang}.png` would leave
// both images out of the deployed function.
const FILES = {
  pl: () => readFile(join(process.cwd(), "src/app/[lang]/og-pl.png")),
  en: () => readFile(join(process.cwd(), "src/app/[lang]/og-en.png")),
};

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const png = await FILES[hasLocale(lang) ? lang : "en"]();
  return new Response(png, { headers: { "Content-Type": contentType } });
}
