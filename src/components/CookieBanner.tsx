"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { PRIVACY_LINK_LABEL, privacyHref } from "@/lib/privacy-policy";
import {
  CONSENT_SAVED_EVENT,
  CONSENT_STORAGE_KEY,
  OPEN_CONSENT_EVENT,
  allowsTags,
  clearGoogleCookies,
  consentSignals,
  gtag,
  gtmLoaded,
  loadGtm,
  readConsent,
  pushDataLayer,
  type ConsentChoice,
} from "@/lib/consent";

/*
 * Cookie banner feeding Google Consent Mode v2, basic mode (see lib/consent.ts):
 * Google Tag Manager is loaded only once the visitor allows analytics or
 * marketing, and withdrawing clears Google's cookies. Shown on
 * the first visit until the visitor chooses; "Cookie settings" in the footer
 * opens it again so consent can be withdrawn at any time. "Reject" sits next
 * to "Accept" with equal weight, as the Polish DPA (UODO) expects.
 *
 * The copy lives here rather than in Sanity: it is legal boilerplate, not
 * marketing text, and both languages need it before Sanity has answered.
 */
const COPY = {
  pl: {
    title: "Pliki cookies",
    body: "Używamy plików cookies, aby mierzyć ruch na stronie i skuteczność naszych reklam. Możesz zaakceptować wszystkie, odrzucić te niekonieczne albo wybrać sam(a).",
    accept: "Akceptuję wszystkie",
    reject: "Odrzucam",
    customise: "Ustawienia",
    save: "Zapisz wybór",
    necessary: "Niezbędne",
    necessaryNote: "zawsze włączone",
    analytics: "Analityczne",
    analyticsNote: "statystyki odwiedzin",
    marketing: "Marketingowe",
    marketingNote: "pomiar i dopasowanie reklam Google, mapa Google",
  },
  en: {
    title: "Cookies",
    body: "We use cookies to measure traffic on this site and how well our ads work. You can accept them all, reject the non-essential ones, or choose for yourself.",
    accept: "Accept all",
    reject: "Reject",
    customise: "Settings",
    save: "Save my choice",
    necessary: "Necessary",
    necessaryNote: "always on",
    analytics: "Analytics",
    analyticsNote: "visit statistics",
    marketing: "Marketing",
    marketingNote: "Google ads measurement and personalisation, Google map",
  },
} as const;

function readStoredRaw(): string | null {
  try {
    return localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null): ConsentChoice | null {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function subscribeStored(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CONSENT_SAVED_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CONSENT_SAVED_EVENT, cb);
  };
}

/** `lang` is the served language, from the server — never a flash of English. */
export default function CookieBanner({ lang }: { lang: "pl" | "en" }) {
  // "pending" on the server and in the first client render, so the banner
  // never flashes for a visitor who already chose; null = not chosen yet.
  const storedRaw = useSyncExternalStore(subscribeStored, readStoredRaw, () => "pending");
  const [reopened, setReopened] = useState(false);
  const [detailed, setDetailed] = useState(false);
  const [choice, setChoice] = useState<ConsentChoice>({ analytics: false, marketing: false });

  useEffect(() => {
    const reopen = () => {
      setChoice(parse(readStoredRaw()) ?? { analytics: false, marketing: false });
      setDetailed(true);
      setReopened(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  const open = reopened || storedRaw === null;

  function save(next: ConsentChoice) {
    const prev = readConsent();
    const withdrawn = {
      analytics: Boolean(prev?.analytics && !next.analytics),
      marketing: Boolean(prev?.marketing && !next.marketing),
    };
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* private mode etc. — the choice still applies to this page view */
    }
    gtag("consent", "update", consentSignals(next));
    pushDataLayer({ event: "consent_update", consent_analytics: next.analytics, consent_marketing: next.marketing });
    if (withdrawn.analytics || withdrawn.marketing) clearGoogleCookies(withdrawn);
    // A running container can't be unloaded, and Google's tags may still send
    // cookieless pings under "denied". So withdrawing anything on a page where
    // GTM runs reloads it: from then on the container starts only if some
    // consent remains (Anthony 2026-12-15 — nothing sent after withdrawal,
    // even without leaving the page).
    if ((withdrawn.analytics || withdrawn.marketing) && gtmLoaded()) {
      location.reload();
      return;
    }
    if (allowsTags(next)) loadGtm();
    window.dispatchEvent(new Event(CONSENT_SAVED_EVENT));
    setChoice(next);
    setReopened(false);
    setDetailed(false);
  }

  if (!open) return null;
  const t = COPY[lang];

  const btn =
    "font-inter text-sm md:text-base px-5 py-2.5 rounded-bl-[15px] rounded-tr-[15px] border transition-colors cursor-pointer";

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-banner-title"
      className="fixed inset-x-3 bottom-3 md:inset-x-auto md:right-6 md:bottom-6 md:max-w-[440px] z-[60] bg-union-blue text-union-white border border-union-white/20 rounded-bl-[25px] rounded-tr-[25px] p-5 md:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.25)] flex flex-col gap-4"
    >
      <p id="cookie-banner-title" className="font-fraunces font-bold text-lg md:text-xl">
        {t.title}
      </p>
      <p className="font-inter text-sm text-union-white/80 leading-relaxed">
        {t.body}{" "}
        <a href={privacyHref(lang)} className="underline underline-offset-2 hover:text-union-white">
          {PRIVACY_LINK_LABEL[lang]}
        </a>
      </p>

      {detailed && (
        <div className="flex flex-col gap-3 font-inter text-sm">
          <label className="flex items-start gap-3 opacity-70">
            <input type="checkbox" checked disabled className="mt-1 accent-[var(--accent)]" />
            <span>
              {t.necessary} <span className="text-union-white/60">— {t.necessaryNote}</span>
            </span>
          </label>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={choice.analytics}
              onChange={(e) => setChoice({ ...choice, analytics: e.target.checked })}
              className="mt-1 accent-[var(--accent)]"
            />
            <span>
              {t.analytics} <span className="text-union-white/60">— {t.analyticsNote}</span>
            </span>
          </label>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={choice.marketing}
              onChange={(e) => setChoice({ ...choice, marketing: e.target.checked })}
              className="mt-1 accent-[var(--accent)]"
            />
            <span>
              {t.marketing} <span className="text-union-white/60">— {t.marketingNote}</span>
            </span>
          </label>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => save({ analytics: true, marketing: true })}
          className={`${btn} bg-accent border-accent text-white hover:bg-union-white hover:text-union-blue hover:border-union-white`}
        >
          {t.accept}
        </button>
        <button
          type="button"
          onClick={() => save({ analytics: false, marketing: false })}
          className={`${btn} bg-transparent border-union-white/70 text-union-white hover:bg-union-white hover:text-union-blue`}
        >
          {t.reject}
        </button>
        {detailed ? (
          <button
            type="button"
            onClick={() => save(choice)}
            className={`${btn} bg-transparent border-union-white/70 text-union-white hover:bg-union-white hover:text-union-blue`}
          >
            {t.save}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setDetailed(true)}
            className={`${btn} bg-transparent border-transparent text-union-white/80 underline underline-offset-4 hover:text-union-white px-2`}
          >
            {t.customise}
          </button>
        )}
      </div>
    </div>
  );
}

/** Footer link that reopens the banner, so consent can be changed or withdrawn.
    The language comes from the page (server-rendered) rather than <html lang>,
    so the Polish label is in the HTML from the first paint (Anthony 2026-12-13). */
export function CookieSettingsLink({ lang }: { lang: "pl" | "en" }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      className="underline underline-offset-2 hover:text-union-blue cursor-pointer"
    >
      {lang === "pl" ? "Ustawienia cookies" : "Cookie settings"}
    </button>
  );
}
