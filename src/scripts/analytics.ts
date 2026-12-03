/**
 * Custom events for Vercel Web Analytics.
 *
 * Privacy rule: events never contain anything a visitor typed (no names, emails or messages),
 * only fixed labels such as which button, which form or which predefined survey option.
 * Vercel records the page of each event itself, so events don't carry a page property.
 * Vercel Pro allows at most 2 properties per event; every event here stays within that.
 * Nothing is sent without consent (see consent.ts).
 */
import { track as vercelTrack } from '@vercel/analytics';
import { getConsent } from './consent';

type Value = string | number | boolean | null;

export function track(name: string, props?: Record<string, Value>) {
  if (typeof window === 'undefined' || getConsent() !== 'granted') return;
  // Same queue the analytics script sets up: events sent before it has loaded are kept, not dropped.
  window.va ??= (event, properties) => {
    (window.vaq ??= []).push([event, properties]);
  };
  vercelTrack(name, props);
}

/** The nearest `data-track-area` around an element, e.g. header, footer, lees-ook. */
function areaOf(el: Element) {
  return el.closest<HTMLElement>('[data-track-area]')?.dataset.trackArea ?? 'content';
}

/**
 * One click listener for the whole site:
 * - elements with `data-track="Event Name"` send that event with `label` (from data-track-label) and area;
 * - links to other sites send "Outbound Click";
 * - links to a guide send "Guide Click";
 * - other internal links send "Navigation Click".
 */
function onClick(event: MouseEvent) {
  const el = (event.target as Element | null)?.closest<HTMLElement>('[data-track], a[href]');
  if (!el) return;
  const area = areaOf(el);

  if (el.dataset.track) {
    track(el.dataset.track, { label: el.dataset.trackLabel ?? null, area });
    return;
  }
  if (!(el instanceof HTMLAnchorElement)) return;

  let url: URL;
  try {
    url = new URL(el.href, location.href);
  } catch {
    return;
  }

  if (url.origin !== location.origin) {
    track('Outbound Click', { host: url.hostname.replace(/^www\./, ''), area });
  } else if (url.pathname.startsWith('/gids/')) {
    track('Guide Click', { guide: url.pathname.slice('/gids/'.length).replace(/\/$/, ''), area });
  } else {
    const target = url.hash ? url.hash.slice(1) : url.pathname === '/' ? 'home' : url.pathname.slice(1);
    track('Navigation Click', { target, area });
  }
}

document.addEventListener('click', onClick, { capture: true });
