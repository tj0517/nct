"use client";

import { useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import Button from "./Button";
import { pushDataLayer } from "@/lib/consent";
import { PRIVACY_LINK_LABEL, privacyHref } from "@/lib/privacy-policy";

export interface ContactFormDict {
  heading: string;
  namePlaceholder: string;
  emailPlaceholder: string;
  phonePlaceholder: string;
  messagePlaceholder: string;
  consent: string;
  submitCta: string;
  sendingCta: string;
  successMessage: string;
  errorMessage: string;
  /** Screen-reader names of the phone and e-mail icons in `ContactLinks`. */
  phoneLabel: string;
  emailLabel: string;
}

type Status = "idle" | "sending" | "success" | "error";

const inputClasses =
  "bg-union-white/90 rounded-bl-[25px] rounded-tr-[25px] px-5 md:px-6 py-3 md:py-4 font-inter text-base text-union-blue placeholder:text-union-blue/40 outline-none focus:bg-union-white transition-colors";

/* The enquiry form card — always a Union Blue card with white fields, so it
   reads identically on the navy homepage and the white course pages. */
export default function ContactForm({ dict }: { dict: ContactFormDict }) {
  const [consented, setConsented] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [renderedAt] = useState(() => Date.now());
  // English pages live under /en; everything else is the Polish site.
  const lang = usePathname()?.startsWith("/en") ? "en" : "pl";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          phone: data.get("phone"),
          message: data.get("message"),
          consent: consented,
          company: data.get("company"),
          startedAt: renderedAt,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) throw new Error("request_failed");

      setStatus("success");
      // For Anthony's GTM conversion tags (2026-12-06): only after the server
      // confirmed the enquiry was sent. No personal data in the event.
      pushDataLayer({
        event: "contact_form_submit",
        form_page: window.location.pathname,
      });
      form.reset();
      setConsented(false);
    } catch {
      setStatus("error");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      // The "sent" note belongs to the enquiry just sent — it goes as soon as
      // the visitor starts on the next one (Anthony 2026-12-13).
      onInput={() => setStatus((s) => (s === "success" ? "idle" : s))}
      className="bg-union-blue rounded-bl-[50px] rounded-tr-[50px] md:rounded-bl-[100px] md:rounded-tr-[100px] p-6 md:p-12 flex flex-col gap-4 md:gap-5"
    >
      {/* Honeypot — real visitors never see or fill this; a bot that does gets
          a normal-looking success with nothing sent (see route.ts). */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden">
        <label htmlFor="company">Company</label>
        <input type="text" id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <input type="text" name="name" required maxLength={100} placeholder={dict.namePlaceholder} className={inputClasses} />
      <input type="email" name="email" required maxLength={254} placeholder={dict.emailPlaceholder} className={inputClasses} />
      <input type="tel" name="phone" maxLength={30} placeholder={dict.phonePlaceholder} className={inputClasses} />

      <textarea
        name="message"
        maxLength={5000}
        placeholder={dict.messagePlaceholder}
        rows={3}
        className={`${inputClasses} resize-none`}
      />

      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={consented}
          onChange={(e) => setConsented(e.target.checked)}
          className="accent-accent w-4 h-4 mt-0.5 shrink-0"
        />
        <span className="font-inter text-sm text-union-white/80">{dict.consent}</span>
      </label>
      {/* Outside the label, so following the link never ticks the box. */}
      <a
        href={privacyHref(lang)}
        className="-mt-2 md:-mt-3 pl-7 font-inter text-xs text-union-white/60 underline underline-offset-2 hover:text-union-white self-start"
      >
        {PRIVACY_LINK_LABEL[lang]}
      </a>

      <Button
        variant="filled"
        className="!w-full !h-auto !py-4 !font-normal mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={!consented || status === "sending"}
      >
        {status === "sending" ? dict.sendingCta : dict.submitCta}
      </Button>

      {status === "success" && (
        <p role="status" className="flex items-start gap-3 font-inter text-sm text-union-white/90">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="text-success shrink-0"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="m8 12.5 2.5 2.5L16 9.5" />
          </svg>
          {dict.successMessage}
        </p>
      )}
      {status === "error" && (
        <p className="font-inter text-sm text-union-white/90">{dict.errorMessage}</p>
      )}
    </form>
  );
}
