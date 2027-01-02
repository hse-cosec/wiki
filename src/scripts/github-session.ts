export const SESSION_STORAGE_KEY = 'hse-wiki-gh-session';

export function captureSessionFromHash(): string | null {
  const hash = window.location.hash;
  const match = hash.match(/^#gh_session=([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/);
  if (match) {
    const token = match[1];
    try { localStorage.setItem(SESSION_STORAGE_KEY, token); } catch { /* Private browsing */ }
    const cleanUrl = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, '', cleanUrl);
    return token;
  }
  try { return localStorage.getItem(SESSION_STORAGE_KEY); } catch { return null; }
}

export function loginWithGitHub(api: string) {
  const returnTo = location.origin + location.pathname + location.search;
  location.href = api + '/api/auth/login?returnTo=' + encodeURIComponent(returnTo);
}
