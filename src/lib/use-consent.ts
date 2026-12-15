"use client";

import { useSyncExternalStore } from "react";
import { CONSENT_SAVED_EVENT, CONSENT_STORAGE_KEY, type ConsentChoice } from "@/lib/consent";

function readRaw(): string | null {
  try {
    return localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return null;
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CONSENT_SAVED_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CONSENT_SAVED_EVENT, cb);
  };
}

/**
 * The visitor's cookie choice, live: updates the moment the banner saves.
 * Null on the server, in the first client render and before any choice — so
 * anything gated on it stays off until consent is known.
 */
export function useConsent(): ConsentChoice | null {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
