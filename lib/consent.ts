"use client";

// Lightweight cookie-consent store (no third-party CMP).
//
// The site sets NO analytics/marketing cookies of its own. The only non-essential
// processing is the embedded YouTube player, which is loaded *only* after the
// visitor consents (banner "Akceptuję", or per-video "Załaduj film"). Until then
// no connection to Google is made from the embed. The choice lives in
// localStorage; strictly-necessary technical cookies (e.g. Cloudflare security)
// are exempt from consent under the ePrivacy Directive and are not gated here.

import { useEffect, useState } from "react";

export type ConsentValue = "accepted" | "rejected";

const KEY = "cookie-consent-v1";
const CHANGE = "consent:change";
const OPEN = "consent:open";

export function getConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "accepted" || v === "rejected" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(value: ConsentValue): void {
  try {
    window.localStorage.setItem(KEY, value);
  } catch {
    /* private mode / storage disabled — honoured for this session only */
  }
  window.dispatchEvent(new CustomEvent<ConsentValue>(CHANGE, { detail: value }));
}

// Re-open the banner so the visitor can change a previous choice.
export function openConsentSettings(): void {
  window.dispatchEvent(new Event(OPEN));
}

export function onConsentChange(cb: (v: ConsentValue) => void): () => void {
  const h = (e: Event) => cb((e as CustomEvent<ConsentValue>).detail);
  window.addEventListener(CHANGE, h);
  return () => window.removeEventListener(CHANGE, h);
}

export function onConsentOpen(cb: () => void): () => void {
  window.addEventListener(OPEN, cb);
  return () => window.removeEventListener(OPEN, cb);
}

// React hook: current consent, kept in sync across components/tabs.
export function useConsent(): ConsentValue | null {
  const [value, setValue] = useState<ConsentValue | null>(null);
  useEffect(() => {
    setValue(getConsent());
    return onConsentChange(setValue);
  }, []);
  return value;
}
