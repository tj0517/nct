import type { Locale } from "@/dictionaries";

/**
 * A testimonial wrapped in the language's own quotation marks (Anthony
 * 2026-12-13), whatever the editor typed in Sanity:
 * - Polish: „…”, with the closing full stop after the closing mark — „… w Polsce”.
 * - English: “…”, with the full stop inside — “… in Poland.”
 * A quote ending in an ellipsis, ? or ! keeps it inside and gets no extra
 * full stop (the Business English quote ends in "…"). Marks the editor typed
 * around the text are dropped first, so they are never doubled.
 */
export function formatQuote(text: string, locale: Locale): string {
  const body = text.trim().replace(/^["“”„«»]+|["“”„«»]+$/g, "").trim();
  const endsOpen = /(\.\.\.|…|[?!])$/.test(body);

  if (locale === "pl") {
    const inner = endsOpen ? body : body.replace(/\.$/, "");
    return `„${inner}”${endsOpen ? "" : "."}`;
  }
  const inner = endsOpen || body.endsWith(".") ? body : `${body}.`;
  return `“${inner}”`;
}
