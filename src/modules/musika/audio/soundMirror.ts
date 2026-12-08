/**
 * Serves MusikaLab's sampled instruments from our own EU storage.
 *
 * `smplr` downloads its sample banks from GitHub Pages hosts that are hard-coded in
 * the library. To avoid sending learners' (often minors') requests to third parties,
 * every request to those hosts is rewritten to the same path under SOUND_BASE_URL,
 * a public Supabase Storage bucket in Frankfurt filled by `scripts/sync-sounds.mjs`.
 * Requests are never sent to the original hosts, even if the mirror fails.
 */

const MIRRORED_HOSTS = new Set(['smpldsnds.github.io', 'gleitz.github.io', 'goldst.dev']);

export const SOUND_BASE_URL: string = (
  (import.meta.env?.VITE_SOUND_BASE_URL as string | undefined) ??
  'https://awdajwrzxceqazmaorxc.supabase.co/storage/v1/object/public/ikasigune-sounds'
).replace(/\/$/, '');

/** Returns the mirrored URL for a sample-bank URL, or the URL unchanged for any other host. */
export function toMirroredSoundUrl(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }
  if (!MIRRORED_HOSTS.has(parsed.hostname)) return url;
  return `${SOUND_BASE_URL}/${parsed.hostname}${parsed.pathname}`;
}

let installed = false;

/**
 * Wraps the global fetch once so the library's own requests go to the mirror.
 * Only URLs on MIRRORED_HOSTS are touched.
 */
export function installSoundMirror(): void {
  if (installed || typeof globalThis.fetch !== 'function') return;
  installed = true;
  const originalFetch = globalThis.fetch.bind(globalThis);
  globalThis.fetch = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url =
      typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const mirrored = toMirroredSoundUrl(url);
    if (mirrored === url) return originalFetch(input, init);
    if (typeof input === 'string' || input instanceof URL) return originalFetch(mirrored, init);
    return originalFetch(new Request(mirrored, input), init);
  };
}
