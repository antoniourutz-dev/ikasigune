/** Fixed internal login identifier; compatible with HitzBira's account gateway.
 * This only constructs credentials for the future authenticated transport.
 * It never creates users, grants memberships or performs network requests.
 */
export const CAMPUS_LOGIN_DOMAIN = 'hitzbira.app';
export function campusLoginEmail(input: string): string | null {
  const username = input.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9._-]{2,23}$/.test(username)
    ? username + '@' + CAMPUS_LOGIN_DOMAIN
    : null;
}
