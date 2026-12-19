"use client";

// Zapamiętujemy tylko wybór w banerze. Odtworzenie pojedynczego materiału go nie zmienia.
import { useSyncExternalStore } from "react";

export type ConsentValue = "accepted" | "rejected";

const KEY = "cookie-consent-v1";
const CHANGE = "consent:change";
const OPEN = "consent:open";
let tabChoice: ConsentValue | null = null;

export function getConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null;
  if (tabChoice) return tabChoice;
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
    tabChoice = null;
  } catch {
    // Po zablokowaniu zapisu respektujemy również odmowę do końca życia karty.
    tabChoice = value;
  }
  window.dispatchEvent(new CustomEvent<ConsentValue>(CHANGE, { detail: value }));
}

// Re-open the banner so the visitor can change a previous choice.
export function openConsentSettings(): void {
  window.dispatchEvent(new Event(OPEN));
}

export function onConsentChange(cb: (v: ConsentValue | null) => void): () => void {
  const h = (e: Event) => cb((e as CustomEvent<ConsentValue>).detail);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) cb(getConsent());
  };
  window.addEventListener(CHANGE, h);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE, h);
    window.removeEventListener("storage", onStorage);
  };
}

export function onConsentOpen(cb: () => void): () => void {
  window.addEventListener(OPEN, cb);
  return () => window.removeEventListener(OPEN, cb);
}

export function useConsent(): ConsentValue | null {
  return useSyncExternalStore(onConsentChange, getConsent, () => null);
}
