"use client";

import { useEffect, useRef, useState } from "react";

/* What the button must never cover (Anthony 2026-12-13): every booking CTA
   (they all point at the contact form, see lib/booking.ts) and anything in a
   form. The fixed header is left out — the button sits at the bottom. */
const KEEP_CLEAR = 'main a[href$="#contact"], form input, form textarea, form button, form label, form a';

/** Whether the button's box (plus a small margin) overlaps any of KEEP_CLEAR. */
function coversSomething(button: HTMLElement): boolean {
  const b = button.getBoundingClientRect();
  const m = 8;
  for (const el of document.querySelectorAll(KEEP_CLEAR)) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.left < b.right + m && r.right > b.left - m && r.top < b.bottom + m && r.bottom > b.top - m) {
      return true;
    }
  }
  return false;
}

/* Phones and tablets only: on a desktop a tel:/sms: link does nothing, and the
   number is in the header bar instead (Anthony 2026-10-28). While it would sit
   on top of a booking button or the contact form it fades out of the way. */
export default function PhoneFloat({
  dict,
}: {
  dict: { label: string; call: string; sms: string };
}) {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      if (!buttonRef.current) return;
      const covers = coversSomething(buttonRef.current);
      setHidden(covers);
      // Closing the call/SMS menu along with the button keeps it from floating alone.
      if (covers) setOpen(false);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);


  return (
    <div
      className={`fixed bottom-6 right-5 md:bottom-20 md:right-8 z-50 flex flex-col items-end gap-3 lg:hidden transition-opacity duration-300 ${
        hidden ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      aria-hidden={hidden || undefined}
    >
      {open && (
        <div className="flex flex-col gap-2 bg-main-bg rounded-bl-[20px] rounded-tr-[20px] border border-main/15 shadow-lg overflow-hidden">
          <a
            href="tel:+48453374984"
            className="flex items-center gap-3 px-5 py-3 font-inter text-sm text-main hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            {dict.call}
          </a>
          <a
            href="sms:+48453374984"
            className="flex items-center gap-3 px-5 py-3 font-inter text-sm text-main hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            {dict.sms}
          </a>
        </div>
      )}

      <button
        ref={buttonRef}
        tabIndex={hidden ? -1 : undefined}
        onClick={() => setOpen((v) => !v)}
        aria-label={dict.label}
        aria-expanded={open}
        className="size-14 bg-accent rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform duration-300 cursor-pointer"
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      </button>
    </div>
  );
}
