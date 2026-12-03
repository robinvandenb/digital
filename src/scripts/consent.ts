/**
 * Cookie-free consent for measurement (Vercel Web Analytics, custom events, Speed Insights).
 *
 * - Nothing is loaded or sent until the visitor chooses "Ja".
 * - The choice is kept in localStorage (no cookies). If storage is unavailable, the choice
 *   only lasts for the current page.
 * - Browsers sending Global Privacy Control see the banner too, with a note; until they choose,
 *   nothing is measured (as for everyone). An explicit "Ja" overrides the browser signal.
 * - Withdrawing consent stops sending immediately, also on the current page (beforeSend).
 */
import { inject, pageview } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';

export type Consent = 'granted' | 'denied';

const KEY = 'lade-consent';
const VERSION = 1; // bump to ask everyone again, e.g. after adding a new kind of measurement
let memory: Consent | null = null;
let loaded = false;
const listeners = new Set<(consent: Consent | null) => void>();

declare global {
  interface Navigator {
    globalPrivacyControl?: boolean;
  }
}

/** True when the browser sends a Global Privacy Control signal. */
export function hasGpc(): boolean {
  return typeof navigator !== 'undefined' && navigator.globalPrivacyControl === true;
}

export function getConsent(): Consent | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const stored = JSON.parse(raw) as { v?: number; c?: Consent };
      if (stored.v === VERSION && (stored.c === 'granted' || stored.c === 'denied')) return stored.c;
    }
  } catch {
    // storage blocked or corrupt: fall back to the in-memory choice
  }
  return memory;
}

export function setConsent(consent: Consent) {
  memory = consent;
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: VERSION, c: consent, at: new Date().toISOString().slice(0, 10) }));
  } catch {
    // keep the in-memory choice
  }
  if (consent === 'granted') loadMeasurement();
  listeners.forEach((fn) => fn(consent));
}

export function onConsentChange(fn: (consent: Consent | null) => void) {
  listeners.add(fn);
}

/** Groups guide pages so analytics shows them as one route, like the framework integration does. */
function route(path: string) {
  return /^\/gids\/[^/]+$/.test(path) ? '/gids/[slug]' : path;
}

function vercelConfig(): string | undefined {
  try {
    return import.meta.env.PUBLIC_VERCEL_OBSERVABILITY_CLIENT_CONFIG as string | undefined;
  } catch {
    return undefined;
  }
}

function basePath(): string | undefined {
  try {
    return import.meta.env.PUBLIC_VERCEL_OBSERVABILITY_BASEPATH as string | undefined;
  } catch {
    return undefined;
  }
}

/** Loads Web Analytics and Speed Insights once, only after consent. */
function loadMeasurement() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const onlyWithConsent = <T,>(event: T) => (getConsent() === 'granted' ? event : null);
  const config = vercelConfig();

  inject({ framework: 'astro', disableAutoTrack: true, basePath: basePath(), beforeSend: onlyWithConsent }, config);
  pageview({ route: route(path), path });
  injectSpeedInsights(
    { framework: 'astro', basePath: basePath(), route: route(path), beforeSend: onlyWithConsent },
    config,
  );
}

// Returning visitors who already said yes: start measuring straight away.
if (getConsent() === 'granted') loadMeasurement();
