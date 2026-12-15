"use client";

import { usePathname } from "next/navigation";
import { useConsent } from "@/lib/use-consent";

const EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2444.0!2d20.9855!3d52.2175!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x471932e0a5f5b8c1%3A0x2e1b0f3c8a9d7e6b!2sS%C5%82upecka%204%2C%2002-309%20Warszawa!5e0!3m2!1sen!2spl!4v1700000000000!5m2!1sen!2spl";
const MAPS_LINK = "https://www.google.com/maps/search/?api=1&query=S%C5%82upecka+4%2C+02-309+Warszawa";

const COPY = {
  pl: {
    note: "Mapa Google pojawi się po zaakceptowaniu marketingowych plików cookies.",
    open: "Otwórz w Mapach Google",
  },
  en: {
    note: "The Google map appears once marketing cookies are accepted.",
    open: "Open in Google Maps",
  },
} as const;

/* The Google map loads only after the visitor allows marketing cookies in the
   banner — the embed sends data to Google — and appears straight away when
   they do, with no extra button (Anthony 2026-12-14). Until then the same
   frame holds the address and a plain link to Google Maps. */
export default function MapEmbed({ title }: { title: string }) {
  const consent = useConsent();
  const lang = usePathname()?.startsWith("/en") ? "en" : "pl";

  if (consent?.marketing) {
    return (
      <iframe
        src={EMBED_URL}
        width="100%"
        height="100%"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title={title}
      />
    );
  }

  return (
    <div className="w-full h-full bg-second-bg flex flex-col items-center justify-center gap-3 px-6 text-center">
      <p className="font-inter text-sm md:text-base text-main/70 max-w-[420px]">{COPY[lang].note}</p>
      <a
        href={MAPS_LINK}
        target="_blank"
        rel="noopener noreferrer"
        className="font-inter text-sm md:text-base text-main underline underline-offset-2 hover:text-accent-text"
      >
        {COPY[lang].open}
      </a>
    </div>
  );
}
