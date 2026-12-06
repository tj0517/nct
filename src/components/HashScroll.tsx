"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Lands a direct visit to `/…#section` on that section (Anthony 2026-12-06:
 * Google Ads sitelinks point at #teachers, #pricing, #courses, #testimonials
 * and #contact).
 *
 * The browser starts its own (smooth — see globals.css) jump to the fragment
 * while the page is still loading, and hydration plus GSAP's ScrollTrigger
 * refresh on `load` can cut that animation short, so the visitor was left
 * anywhere between the top of the page and the section. Once the page,
 * fonts and ScrollTrigger have settled, this jumps to the section instantly,
 * and checks again a moment later for late layout shifts. It stands down as
 * soon as the visitor scrolls themselves. In-page clicks on `#…` links are
 * left to the browser.
 */
export default function HashScroll() {
  useEffect(() => {
    if (!window.location.hash) return;

    let stopped = false;
    const stop = () => {
      stopped = true;
    };
    const userEvents = ["wheel", "touchstart", "keydown", "mousedown"] as const;
    userEvents.forEach((e) => window.addEventListener(e, stop, { passive: true }));

    const jump = () => {
      if (stopped) return;
      const id = decodeURIComponent(window.location.hash.slice(1));
      const el = id ? document.getElementById(id) : null;
      el?.scrollIntoView({ behavior: "instant", block: "start" });
    };

    let timer: ReturnType<typeof setTimeout> | undefined;
    (async () => {
      if (document.readyState !== "complete") {
        await new Promise((resolve) =>
          window.addEventListener("load", resolve, { once: true })
        );
      }
      await document.fonts?.ready;
      ScrollTrigger.refresh();
      jump();
      timer = setTimeout(jump, 600);
    })();

    return () => {
      stopped = true;
      clearTimeout(timer);
      userEvents.forEach((e) => window.removeEventListener(e, stop));
    };
  }, []);

  return null;
}
