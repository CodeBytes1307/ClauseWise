/**
 * ClauseWise Auth — thin wrapper over Supabase REST API.
 * Uses fetch directly — no SDK, no build issues.
 */

const SUPABASE_URL  = 'https://chdeshaijsnxovqlfriu.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNoZGVzaGFpanNueG92cWxmcml1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU2NzQ1NDgsImV4cCI6MjA5MTI1MDU0OH0.3p4OjHXIiS9qKzaI3MJ8y8AV34DFQO66nRepPhg-Osk';

const BASE    = `${SUPABASE_URL}/auth/v1`;
const HEADERS = { 'Content-Type': 'application/json', apikey: SUPABASE_ANON };

// ─── Friendly error messages ───────────────────────────────────────────────

const ERROR_MAP = {
  'invalid login credentials':              'Incorrect email or password. Please try again.',
  'invalid password':                       'Incorrect password. Please try again.',
  'email not confirmed':                    'Please confirm your email first — check your inbox for a verification link.',
  'user already registered':               'An account with this email already exists. Sign in instead.',
  'password should be at least 6 characters': 'Password must be at least 6 characters long.',
  'unable to validate email address':       'Please enter a valid email address.',
  'signup is disabled':                     'New signups are currently disabled. Contact support.',
  'email rate limit exceeded':              'Too many attempts. Please wait a few minutes and try again.',
  'failed to fetch':                        'Connection error. Please check your internet and try again.',
  'networkerror':                           'Connection error. Please check your internet and try again.',
  'load failed':                            'Connection error. Please check your internet and try again.',
};

function friendlyError(raw) {
  const lower = (raw || '').toLowerCase();
  for (const [key, msg] of Object.entries(ERROR_MAP)) {
    if (lower.includes(key)) return msg;
  }
  return raw || 'Something went wrong. Please try again.';
}

// ─── Session helpers ───────────────────────────────────────────────────────

function saveSession(data) {
  localStorage.setItem('cw_session', JSON.stringify({
    access_token:  data.access_token,
    refresh_token: data.refresh_token || '',
    email:         data.user?.email   || '',
    user_id:       data.user?.id      || '',
    expires_at:    Date.now() + (data.expires_in || 3600) * 1000,
  }));
}

export function getSession() {
  try {
    const raw = localStorage.getItem('cw_session');
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (Date.now() > s.expires_at) { clearSession(); return null; }
    return s;
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem('cw_session');
}

// ─── Email / password auth ─────────────────────────────────────────────────

export async function signUp(email, password) {
  let data;
  try {
    const res = await fetch(`${BASE}/signup`, {
      method: 'POST',
      headers: HEADERS,
      body: JSON.stringify({ email, password }),
    });
    data = await res.json();
    if (!res.ok) throw new Error(data.msg || data.error_description || data.error || 'Sign-up failed');
  } catch (err) {
    throw new Error(friendlyError(err.message));
  }
  if (data.access_token) saveSession(data);
  return data;
}

export async function signIn(email, password) {
  let data;
  try {
    const res = await fetch(`${BASE}/token?grant_type=password`, {
      method: 'POST',
      headers: HEADERS,
      body: JSON.stringify({ email, password }),
    });
    data = await res.json();
    if (!res.ok) throw new Error(data.error_description || data.msg || data.error || 'Sign-in failed');
  } catch (err) {
    throw new Error(friendlyError(err.message));
  }
  saveSession(data);
  return data;
}

export async function signOut() {
  const session = getSession();
  if (session?.access_token) {
    fetch(`${BASE}/logout`, {
      method: 'POST',
      headers: { ...HEADERS, Authorization: `Bearer ${session.access_token}` },
    }).catch(() => {});
  }
  clearSession();
}

// ─── Google OAuth ──────────────────────────────────────────────────────────

export function signInWithGoogle() {
  // Redirects to Google → Google redirects back to Supabase → Supabase redirects
  // back to our app with #access_token=... in the URL hash.
  // Requires Google provider to be enabled in Supabase Auth → Providers → Google.
  const redirectTo = encodeURIComponent(window.location.origin);
  window.location.href = `${BASE}/authorize?provider=google&redirect_to=${redirectTo}`;
}

// Called on app mount — checks if we just returned from a Google OAuth redirect.
// Supabase appends #access_token=...&refresh_token=...&expires_in=... to the URL.
export async function handleOAuthCallback() {
  const hash = window.location.hash;
  if (!hash || !hash.includes('access_token')) return null;

  const params  = new URLSearchParams(hash.substring(1));
  const token   = params.get('access_token');
  const refresh = params.get('refresh_token');
  const expires = parseInt(params.get('expires_in') || '3600');
  if (!token) return null;

  // Clean up the ugly hash from the URL bar
  window.history.replaceState(null, '', window.location.pathname);

  // Fetch user profile to get email + user_id
  try {
    const res = await fetch(`${BASE}/user`, {
      headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${token}` },
    });
    const user = res.ok ? await res.json() : {};
    const session = {
      access_token:  token,
      refresh_token: refresh || '',
      email:         user.email   || '',
      user_id:       user.id      || '',
      expires_at:    Date.now() + expires * 1000,
    };
    localStorage.setItem('cw_session', JSON.stringify(session));
    return session;
  } catch {
    return null;
  }
}
