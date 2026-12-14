"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/consent";

/** Which contact channel a link opens, or null for any other link. */
function linkType(href: string): "phone" | "sms" | "email" | "messenger" | null {
  if (href.startsWith("tel:")) return "phone";
  if (href.startsWith("sms:")) return "sms";
  if (href.startsWith("mailto:")) return "email";
  if (/^https?:\/\/(m\.me|(www\.)?messenger\.com)\//.test(href)) return "messenger";
  return null;
}

/* One listener for every phone, e-mail and Messenger link on the site —
   header, floating button, contact row, footer, policy page — so a new link
   is tracked without wiring it up (Anthony 2026-12-14). Sends
   `contact_link_click` to dataLayer, only after consent (see trackEvent). */
export default function ContactLinkTracking() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      const type = linkType(href);
      if (!type) return;
      trackEvent({
        event: "contact_link_click",
        link_type: type,
        link_page: window.location.pathname,
      });
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
