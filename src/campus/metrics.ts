/**
 * Privacy-friendly usage counts and error reports, stored in IkasiGune's own
 * Supabase project in Frankfurt (EU).
 *
 * - Screen views only add 1 to a counter per day, screen and language. No user id,
 *   no device id, no cookies, nothing stored in the browser for this.
 * - Errors send the message, the file and line, the screen, the app version and
 *   the browser family. Never anything the learner typed.
 * - Only production builds send anything, and nothing is sent when the browser
 *   asks not to be tracked (Do Not Track / Global Privacy Control).
 */

const METRICS_URL: string = (
  (import.meta.env?.VITE_METRICS_URL as string | undefined) ?? 'https://awdajwrzxceqazmaorxc.supabase.co'
).replace(/\/$/, '');
// Publishable key: safe to ship in the browser. It can only call the two functions below.
const METRICS_KEY: string =
  (import.meta.env?.VITE_METRICS_KEY as string | undefined) ?? 'sb_publishable_USopGmel8SEMUckG1DoXTA_2-O0fQQk';

export const METRIC_ROUTES = ['inicio', 'panel', 'matematicas', 'musica', 'euskara'] as const;
export type MetricRoute = (typeof METRIC_ROUTES)[number];
const LANGS = ['es', 'eu', 'en'] as const;
const MAX_ERRORS_PER_PAGE = 5;

let errorsSent = 0;
let lastErrorKey = '';
let currentRoute: string = 'inicio';

export function metricsEnabled(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (!import.meta.env?.PROD) return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.doNotTrack === '1' || nav.globalPrivacyControl === true) return false;
  return Boolean(METRICS_URL && METRICS_KEY);
}

function callRpc(fn: string, body: Record<string, string>): void {
  try {
    void fetch(`${METRICS_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json', apikey: METRICS_KEY },
      body: JSON.stringify(body),
    }).catch(() => undefined);
  } catch {
    // Metrics must never break the app.
  }
}

/** Counts one view of a campus screen. */
export function trackView(route: string, lang: string): void {
  currentRoute = route;
  if (!metricsEnabled()) return;
  if (!(METRIC_ROUTES as readonly string[]).includes(route) || !(LANGS as readonly string[]).includes(lang)) return;
  callRpc('ikasigune_track_view', { p_route: route, p_lang: lang });
}

/** Coarse browser family, e.g. "chrome", "safari"; never the full user agent. */
export function browserFamily(ua: string): string {
  const s = ua.toLowerCase();
  if (s.includes('edg/')) return 'edge';
  if (s.includes('firefox/')) return 'firefox';
  if (s.includes('samsungbrowser/')) return 'samsung';
  if (s.includes('crios/') || s.includes('chrome/')) return 'chrome';
  if (s.includes('safari/')) return 'safari';
  return 'other';
}

/** Strips query strings and anything after '#' from URLs inside a message. */
export function cleanErrorText(text: string): string {
  return text.replace(/(https?:\/\/[^\s?#)]+)[?#][^\s)]*/g, '$1').slice(0, 500);
}

/** Sends one error report (at most a few per page, never the same one twice in a row). */
export function reportError(error: unknown, source = ''): void {
  if (!metricsEnabled()) return;
  const message = cleanErrorText(
    error instanceof Error ? `${error.name}: ${error.message}` : String(error ?? 'Unknown error')
  );
  const key = `${message}|${source}`;
  if (key === lastErrorKey || errorsSent >= MAX_ERRORS_PER_PAGE) return;
  lastErrorKey = key;
  errorsSent += 1;
  callRpc('ikasigune_report_error', {
    p_message: message,
    p_source: cleanErrorText(source).slice(0, 300),
    p_route: currentRoute,
    p_app_version: String(import.meta.env?.VITE_APP_VERSION ?? 'web'),
    p_browser: browserFamily(navigator.userAgent),
  });
}

/** Reports uncaught errors and rejected promises. Call once at start-up. */
export function installErrorReporting(): void {
  if (typeof window === 'undefined') return;
  window.addEventListener('error', (event) => {
    const where = event.filename ? `${event.filename}:${event.lineno}:${event.colno}` : '';
    reportError(event.error ?? event.message, where);
  });
  window.addEventListener('unhandledrejection', (event) => {
    reportError(event.reason, 'unhandledrejection');
  });
}
