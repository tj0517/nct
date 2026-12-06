import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { hasLocale } from "@/dictionaries";
import { OG_IMAGE_ALT, OG_TAGLINE } from "@/lib/seo-locale";

// Shared across every page under [lang] (home + all 7 indexable pages) —
// none of the course-page illustrations in public/images/ are landscape or
// have a solid background, so a small generated brand card is less code
// than cropping/flattening one of them to fit a link-preview shape.
export const alt = OG_IMAGE_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Copied from globals.css --union-blue/--union-crimson/--union-white: fixed
// brand colours, not the light/dark theme tokens. satori (which renders this)
// cannot read CSS custom properties, so the hex values are duplicated here.
const NAVY = "#012169";
const CRIMSON = "#C8102E";
const WHITE = "#FFFFFF";
// --second-bg's light ("muted text on dark sections") value per CLAUDE.md's
// colour-system table — used here for the tagline instead of CRIMSON, which
// read poorly against NAVY. tj decision 2026-10-03.
const MUTED_LIGHT = "#E8ECF2";

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;

  // Polish pages: Anthony's own 1200×630 design (Tenniel's Alice, the site's
  // type and colours), supplied 2026-12-06. Its headline is Polish, so the
  // English pages keep the generated card below.
  if (lang === "pl") {
    const png = await readFile(join(process.cwd(), "src/app/[lang]/og-pl.png"));
    return new Response(png, { headers: { "Content-Type": contentType } });
  }

  const tagline = OG_TAGLINE[hasLocale(lang) ? lang : "en"];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: NAVY,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ width: 160, height: 8, background: CRIMSON }} />
        <div
          style={{
            marginTop: 40,
            fontSize: 72,
            fontWeight: 700,
            color: WHITE,
            textAlign: "center",
          }}
        >
          A Nice Cup of Tea
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 32,
            color: MUTED_LIGHT,
            textAlign: "center",
          }}
        >
          {tagline}
        </div>
      </div>
    ),
    { ...size }
  );
}
